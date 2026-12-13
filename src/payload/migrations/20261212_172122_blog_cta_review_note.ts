import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "posts" ADD COLUMN "cta_heading" varchar;
  ALTER TABLE "posts" ADD COLUMN "cta_text" varchar;
  ALTER TABLE "posts" ADD COLUMN "review_note" varchar;
  ALTER TABLE "_posts_v" ADD COLUMN "version_cta_heading" varchar;
  ALTER TABLE "_posts_v" ADD COLUMN "version_cta_text" varchar;
  ALTER TABLE "_posts_v" ADD COLUMN "version_review_note" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "posts" DROP COLUMN "cta_heading";
  ALTER TABLE "posts" DROP COLUMN "cta_text";
  ALTER TABLE "posts" DROP COLUMN "review_note";
  ALTER TABLE "_posts_v" DROP COLUMN "version_cta_heading";
  ALTER TABLE "_posts_v" DROP COLUMN "version_cta_text";
  ALTER TABLE "_posts_v" DROP COLUMN "version_review_note";`)
}
