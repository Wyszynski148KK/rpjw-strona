import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_payload_jobs_log_task_slug" ADD VALUE 'pingIndexNow' BEFORE 'schedulePublish';
  ALTER TYPE "public"."enum_payload_jobs_task_slug" ADD VALUE 'pingIndexNow' BEFORE 'schedulePublish';
  ALTER TABLE "site_settings" ALTER COLUMN "default_seo_title_template" SET DEFAULT '%s | Jerzy Wyszyński – radca prawny';
  ALTER TABLE "posts" ADD COLUMN "content_updated_at" timestamp(3) with time zone;
  ALTER TABLE "_posts_v" ADD COLUMN "version_content_updated_at" timestamp(3) with time zone;
  ALTER TABLE "site_settings" ADD COLUMN "ai_visibility_allow_search_bots" boolean DEFAULT true;
  ALTER TABLE "site_settings" ADD COLUMN "ai_visibility_allow_training_bots" boolean DEFAULT true;
  ALTER TABLE "site_settings" ADD COLUMN "ai_visibility_llms_txt_enabled" boolean DEFAULT true;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload_jobs_log" ALTER COLUMN "task_slug" SET DATA TYPE text;
  DROP TYPE "public"."enum_payload_jobs_log_task_slug";
  CREATE TYPE "public"."enum_payload_jobs_log_task_slug" AS ENUM('inline', 'purgeOldInquiries', 'schedulePublish');
  ALTER TABLE "payload_jobs_log" ALTER COLUMN "task_slug" SET DATA TYPE "public"."enum_payload_jobs_log_task_slug" USING "task_slug"::"public"."enum_payload_jobs_log_task_slug";
  ALTER TABLE "payload_jobs" ALTER COLUMN "task_slug" SET DATA TYPE text;
  DROP TYPE "public"."enum_payload_jobs_task_slug";
  CREATE TYPE "public"."enum_payload_jobs_task_slug" AS ENUM('inline', 'purgeOldInquiries', 'schedulePublish');
  ALTER TABLE "payload_jobs" ALTER COLUMN "task_slug" SET DATA TYPE "public"."enum_payload_jobs_task_slug" USING "task_slug"::"public"."enum_payload_jobs_task_slug";
  ALTER TABLE "site_settings" ALTER COLUMN "default_seo_title_template" SET DEFAULT '%s | Radca prawny Katowice – Jerzy Wyszyński';
  ALTER TABLE "posts" DROP COLUMN "content_updated_at";
  ALTER TABLE "_posts_v" DROP COLUMN "version_content_updated_at";
  ALTER TABLE "site_settings" DROP COLUMN "ai_visibility_allow_search_bots";
  ALTER TABLE "site_settings" DROP COLUMN "ai_visibility_allow_training_bots";
  ALTER TABLE "site_settings" DROP COLUMN "ai_visibility_llms_txt_enabled";`)
}
