import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_enquiry_rate_limits_kind" AS ENUM('mobile', 'ip');
  CREATE TABLE "enquiry_rate_limits" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key_hash" varchar NOT NULL,
  	"kind" "enum_enquiry_rate_limits_kind" NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "enquiry_rate_limits_id" integer;
  CREATE INDEX "enquiry_rate_limits_key_hash_idx" ON "enquiry_rate_limits" USING btree ("key_hash");
  CREATE INDEX "enquiry_rate_limits_kind_idx" ON "enquiry_rate_limits" USING btree ("kind");
  CREATE INDEX "enquiry_rate_limits_updated_at_idx" ON "enquiry_rate_limits" USING btree ("updated_at");
  CREATE INDEX "enquiry_rate_limits_created_at_idx" ON "enquiry_rate_limits" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_enquiry_rate_limits_fk" FOREIGN KEY ("enquiry_rate_limits_id") REFERENCES "public"."enquiry_rate_limits"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_enquiry_rate_limits_id_idx" ON "payload_locked_documents_rels" USING btree ("enquiry_rate_limits_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "enquiry_rate_limits" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "enquiry_rate_limits" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_enquiry_rate_limits_fk";
  
  DROP INDEX "payload_locked_documents_rels_enquiry_rate_limits_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "enquiry_rate_limits_id";
  DROP TYPE "public"."enum_enquiry_rate_limits_kind";`)
}
