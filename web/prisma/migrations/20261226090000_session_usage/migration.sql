-- Session usage: the permanent record of what every session used (tokens, talk time).
-- One row per session. It has no foreign keys on purpose: deleting a flow, a user or a
-- session (or, later, expiring a transcript) leaves the tokens counted. The database writes
-- it itself (trigger below) whenever a session row is saved, so every writer is covered:
-- the voice backend's upsert, the dashboard's Test tab and any repair script.
CREATE TABLE "session_usage" (
    "session_id" TEXT NOT NULL,
    "flow_id" TEXT,
    "user_id" TEXT,
    "flow_name" TEXT,
    "type" TEXT NOT NULL,
    "start_time" TIMESTAMP(3) NOT NULL,
    "end_time" TIMESTAMP(3) NOT NULL,
    "connected_seconds" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "human_tokens" INTEGER NOT NULL DEFAULT 0,
    "ai_tokens" INTEGER NOT NULL DEFAULT 0,
    "source" TEXT NOT NULL DEFAULT 'session',
    "meta" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "session_usage_pkey" PRIMARY KEY ("session_id")
);

CREATE INDEX "session_usage_user_id_start_time_idx" ON "session_usage"("user_id", "start_time");

CREATE INDEX "session_usage_flow_id_start_time_idx" ON "session_usage"("flow_id", "start_time");

-- Keys a flow had before (rotated, or replaced when the flow was deleted). Only saving a
-- session may use one, so a chat that started under the old key is still filed under its flow.
CREATE TABLE "flow_key_history" (
    "api_key" TEXT NOT NULL,
    "flow_id" TEXT NOT NULL,
    "retired_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "flow_key_history_pkey" PRIMARY KEY ("api_key")
);

CREATE INDEX "flow_key_history_flow_id_idx" ON "flow_key_history"("flow_id");

ALTER TABLE "flow_key_history" ADD CONSTRAINT "flow_key_history_flow_id_fkey" FOREIGN KEY ("flow_id") REFERENCES "flows"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Every save of a session (insert or update) updates its usage row. Tokens and talk time
-- only ever grow here: a later, emptier save cannot lower what was recorded.
CREATE FUNCTION "record_session_usage"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO "session_usage" AS u ("session_id", "flow_id", "user_id", "flow_name", "type", "start_time", "end_time",
                                    "connected_seconds", "human_tokens", "ai_tokens", "updated_at")
  SELECT NEW."sessionId", NEW."flow_id", f."user_id", f."flow_name", NEW."type", NEW."startTime", NEW."endTime",
         COALESCE(NEW."totalConnectedTime", 0), COALESCE(NEW."humanTokens", 0), COALESCE(NEW."aiTokens", 0), timezone('UTC', now())
  FROM (SELECT 1) AS one LEFT JOIN "flows" f ON f."id" = NEW."flow_id"
  ON CONFLICT ("session_id") DO UPDATE SET
    "flow_id" = COALESCE(EXCLUDED."flow_id", u."flow_id"),
    "user_id" = COALESCE(EXCLUDED."user_id", u."user_id"),
    "flow_name" = COALESCE(EXCLUDED."flow_name", u."flow_name"),
    "type" = EXCLUDED."type",
    "start_time" = LEAST(u."start_time", EXCLUDED."start_time"),
    "end_time" = GREATEST(u."end_time", EXCLUDED."end_time"),
    "connected_seconds" = GREATEST(u."connected_seconds", EXCLUDED."connected_seconds"),
    "human_tokens" = GREATEST(u."human_tokens", EXCLUDED."human_tokens"),
    "ai_tokens" = GREATEST(u."ai_tokens", EXCLUDED."ai_tokens"),
    "updated_at" = EXCLUDED."updated_at";
  RETURN NULL;
END $$;

CREATE TRIGGER "sessions_record_usage" AFTER INSERT OR UPDATE ON "sessions"
  FOR EACH ROW EXECUTE FUNCTION "record_session_usage"();

-- A flow's key changes (rotation, or the new random key a deleted flow gets): keep the old one.
CREATE FUNCTION "remember_flow_key"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF OLD."api_key" IS DISTINCT FROM NEW."api_key" THEN
    INSERT INTO "flow_key_history" ("api_key", "flow_id") VALUES (OLD."api_key", OLD."id")
    ON CONFLICT ("api_key") DO NOTHING;
  END IF;
  RETURN NULL;
END $$;

CREATE TRIGGER "flows_remember_key" AFTER UPDATE OF "api_key" ON "flows"
  FOR EACH ROW EXECUTE FUNCTION "remember_flow_key"();

-- Every session already stored gets its usage row now.
INSERT INTO "session_usage" ("session_id", "flow_id", "user_id", "flow_name", "type", "start_time", "end_time",
                             "connected_seconds", "human_tokens", "ai_tokens", "created_at", "updated_at")
SELECT s."sessionId", s."flow_id", f."user_id", f."flow_name", s."type", s."startTime", s."endTime",
       COALESCE(s."totalConnectedTime", 0), COALESCE(s."humanTokens", 0), COALESCE(s."aiTokens", 0), s."createdAt", timezone('UTC', now())
FROM "sessions" s LEFT JOIN "flows" f ON f."id" = s."flow_id"
ON CONFLICT ("session_id") DO NOTHING;
