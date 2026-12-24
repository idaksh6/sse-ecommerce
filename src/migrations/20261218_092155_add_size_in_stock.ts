import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "users" ALTER COLUMN "role" DROP NOT NULL;
  ALTER TABLE "products_sizes" ADD COLUMN "in_stock" boolean DEFAULT true;
  ALTER TABLE "_products_v_version_sizes" ADD COLUMN "in_stock" boolean DEFAULT true;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "users" ALTER COLUMN "role" SET NOT NULL;
  ALTER TABLE "products_sizes" DROP COLUMN "in_stock";
  ALTER TABLE "_products_v_version_sizes" DROP COLUMN "in_stock";`)
}
