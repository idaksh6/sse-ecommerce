import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_site_content_why_sse_items_icon" AS ENUM('local_shipping', 'verified', 'workspace_premium', 'support_agent', 'inventory_2', 'speed');
  CREATE TABLE "site_content_why_sse_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"icon" "enum_site_content_why_sse_items_icon" DEFAULT 'verified',
  	"description" varchar NOT NULL
  );
  
  ALTER TABLE "site_content" ADD COLUMN "yard_support_cta_chip" varchar;
  ALTER TABLE "site_content" ADD COLUMN "yard_support_cta_heading" varchar;
  ALTER TABLE "site_content" ADD COLUMN "yard_support_cta_subtitle" varchar;
  ALTER TABLE "site_content" ADD COLUMN "visit_yards_banner_image_id" integer;
  ALTER TABLE "site_content" ADD COLUMN "visit_yards_banner_location_label" varchar;
  ALTER TABLE "site_content" ADD COLUMN "visit_yards_banner_heading" varchar;
  ALTER TABLE "site_content" ADD COLUMN "visit_yards_banner_subtitle" varchar;
  ALTER TABLE "site_content" ADD COLUMN "why_sse_chip" varchar;
  ALTER TABLE "site_content" ADD COLUMN "why_sse_heading" varchar;
  ALTER TABLE "site_content" ADD COLUMN "why_sse_subtitle" varchar;
  ALTER TABLE "site_content" ADD COLUMN "authorized_brands_heading" varchar;
  ALTER TABLE "site_content" ADD COLUMN "authorized_brands_subtitle" varchar;
  ALTER TABLE "site_content_why_sse_items" ADD CONSTRAINT "site_content_why_sse_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_content"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "site_content_why_sse_items_order_idx" ON "site_content_why_sse_items" USING btree ("_order");
  CREATE INDEX "site_content_why_sse_items_parent_id_idx" ON "site_content_why_sse_items" USING btree ("_parent_id");
  ALTER TABLE "site_content" ADD CONSTRAINT "site_content_visit_yards_banner_image_id_media_id_fk" FOREIGN KEY ("visit_yards_banner_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "site_content_visit_yards_banner_visit_yards_banner_image_idx" ON "site_content" USING btree ("visit_yards_banner_image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_content_why_sse_items" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "site_content_why_sse_items" CASCADE;
  ALTER TABLE "site_content" DROP CONSTRAINT "site_content_visit_yards_banner_image_id_media_id_fk";
  
  DROP INDEX "site_content_visit_yards_banner_visit_yards_banner_image_idx";
  ALTER TABLE "site_content" DROP COLUMN "yard_support_cta_chip";
  ALTER TABLE "site_content" DROP COLUMN "yard_support_cta_heading";
  ALTER TABLE "site_content" DROP COLUMN "yard_support_cta_subtitle";
  ALTER TABLE "site_content" DROP COLUMN "visit_yards_banner_image_id";
  ALTER TABLE "site_content" DROP COLUMN "visit_yards_banner_location_label";
  ALTER TABLE "site_content" DROP COLUMN "visit_yards_banner_heading";
  ALTER TABLE "site_content" DROP COLUMN "visit_yards_banner_subtitle";
  ALTER TABLE "site_content" DROP COLUMN "why_sse_chip";
  ALTER TABLE "site_content" DROP COLUMN "why_sse_heading";
  ALTER TABLE "site_content" DROP COLUMN "why_sse_subtitle";
  ALTER TABLE "site_content" DROP COLUMN "authorized_brands_heading";
  ALTER TABLE "site_content" DROP COLUMN "authorized_brands_subtitle";
  DROP TYPE "public"."enum_site_content_why_sse_items_icon";`)
}
