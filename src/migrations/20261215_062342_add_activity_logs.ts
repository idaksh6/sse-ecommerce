import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_activity_logs_action" AS ENUM('create', 'update', 'delete');
  CREATE TABLE "activity_logs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"action" "enum_activity_logs_action" NOT NULL,
  	"collection_name" varchar NOT NULL,
  	"document_id" varchar,
  	"summary" varchar NOT NULL,
  	"actor" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "activity_logs_id" integer;
  CREATE INDEX "activity_logs_action_idx" ON "activity_logs" USING btree ("action");
  CREATE INDEX "activity_logs_collection_name_idx" ON "activity_logs" USING btree ("collection_name");
  CREATE INDEX "activity_logs_document_id_idx" ON "activity_logs" USING btree ("document_id");
  CREATE INDEX "activity_logs_actor_idx" ON "activity_logs" USING btree ("actor");
  CREATE INDEX "activity_logs_updated_at_idx" ON "activity_logs" USING btree ("updated_at");
  CREATE INDEX "activity_logs_created_at_idx" ON "activity_logs" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_activity_logs_fk" FOREIGN KEY ("activity_logs_id") REFERENCES "public"."activity_logs"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_activity_logs_id_idx" ON "payload_locked_documents_rels" USING btree ("activity_logs_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "activity_logs" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "activity_logs" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_activity_logs_fk";
  
  DROP INDEX "payload_locked_documents_rels_activity_logs_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "activity_logs_id";
  DROP TYPE "public"."enum_activity_logs_action";`)
}
