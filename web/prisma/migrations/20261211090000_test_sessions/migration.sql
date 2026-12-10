-- Which sessions are tests: one table, written when a test starts, read by every dashboard page.
CREATE TABLE "test_sessions" (
    "session_id" TEXT NOT NULL,
    "flow_id" TEXT NOT NULL,
    "user_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "test_sessions_pkey" PRIMARY KEY ("session_id")
);
CREATE INDEX "test_sessions_flow_id_idx" ON "test_sessions"("flow_id");
ALTER TABLE "test_sessions" ADD CONSTRAINT "test_sessions_flow_id_fkey" FOREIGN KEY ("flow_id") REFERENCES "flows"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Tests saved before this table existed carried `extra.test`; carry them over. The old flag stays
-- (the site still running the previous build reads it); the new code ignores it.
INSERT INTO "test_sessions" ("session_id", "flow_id", "created_at")
SELECT "sessionId", "flow_id", "createdAt" FROM "sessions" WHERE "extra"->>'test' = 'true'
ON CONFLICT DO NOTHING;
