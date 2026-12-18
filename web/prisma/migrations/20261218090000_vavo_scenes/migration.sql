-- VAvo scenes each person has seen. Only adds a table.
CREATE TABLE "vavo_scenes" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "scene_id" TEXT NOT NULL,
    "seen_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "vavo_scenes_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "vavo_scenes_user_id_scene_id_key" ON "vavo_scenes"("user_id", "scene_id");

ALTER TABLE "vavo_scenes" ADD CONSTRAINT "vavo_scenes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
