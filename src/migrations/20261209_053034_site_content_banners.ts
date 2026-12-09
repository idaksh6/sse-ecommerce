import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "site_content_hero_slides_trust_bullets" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL
  );
  
  CREATE TABLE "site_content_hero_slides" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"is_active" boolean DEFAULT true,
  	"chip" varchar,
  	"image_id" integer NOT NULL,
  	"heading" varchar NOT NULL,
  	"heading_accent" varchar,
  	"subtitle" varchar,
  	"primary_button_label" varchar,
  	"primary_button_link" varchar,
  	"secondary_button_label" varchar,
  	"secondary_button_link" varchar
  );
  
  CREATE TABLE "site_content" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"strip_banner_image_id" integer,
  	"strip_banner_chip" varchar,
  	"strip_banner_heading" varchar,
  	"strip_banner_button_label" varchar,
  	"strip_banner_button_link" varchar,
  	"pvc_banner_image_id" integer,
  	"pvc_banner_chip" varchar,
  	"pvc_banner_heading" varchar,
  	"pvc_banner_subtitle" varchar,
  	"pvc_banner_button_label" varchar,
  	"pvc_banner_button_link" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "site_content_hero_slides_trust_bullets" ADD CONSTRAINT "site_content_hero_slides_trust_bullets_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_content_hero_slides"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_content_hero_slides" ADD CONSTRAINT "site_content_hero_slides_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_content_hero_slides" ADD CONSTRAINT "site_content_hero_slides_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_content"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_content" ADD CONSTRAINT "site_content_strip_banner_image_id_media_id_fk" FOREIGN KEY ("strip_banner_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_content" ADD CONSTRAINT "site_content_pvc_banner_image_id_media_id_fk" FOREIGN KEY ("pvc_banner_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "site_content_hero_slides_trust_bullets_order_idx" ON "site_content_hero_slides_trust_bullets" USING btree ("_order");
  CREATE INDEX "site_content_hero_slides_trust_bullets_parent_id_idx" ON "site_content_hero_slides_trust_bullets" USING btree ("_parent_id");
  CREATE INDEX "site_content_hero_slides_order_idx" ON "site_content_hero_slides" USING btree ("_order");
  CREATE INDEX "site_content_hero_slides_parent_id_idx" ON "site_content_hero_slides" USING btree ("_parent_id");
  CREATE INDEX "site_content_hero_slides_image_idx" ON "site_content_hero_slides" USING btree ("image_id");
  CREATE INDEX "site_content_strip_banner_strip_banner_image_idx" ON "site_content" USING btree ("strip_banner_image_id");
  CREATE INDEX "site_content_pvc_banner_pvc_banner_image_idx" ON "site_content" USING btree ("pvc_banner_image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "site_content_hero_slides_trust_bullets" CASCADE;
  DROP TABLE "site_content_hero_slides" CASCADE;
  DROP TABLE "site_content" CASCADE;`)
}
