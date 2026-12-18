import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_reviews_source" AS ENUM('manual', 'google');
  CREATE TABLE "reviews" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"author" varchar NOT NULL,
  	"rating" numeric NOT NULL,
  	"text" varchar NOT NULL,
  	"date" timestamp(3) with time zone NOT NULL,
  	"review_url" varchar,
  	"visible" boolean DEFAULT true,
  	"featured" boolean DEFAULT false,
  	"source" "enum_reviews_source" DEFAULT 'manual' NOT NULL,
  	"external_id" varchar,
  	"seed_key" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "reviews_id" integer;
  ALTER TABLE "site_settings" ADD COLUMN "reviews_write_review_url" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "reviews_show_on_home" boolean DEFAULT true;
  ALTER TABLE "site_settings" ADD COLUMN "reviews_show_on_about" boolean DEFAULT false;
  ALTER TABLE "site_settings" ADD COLUMN "reviews_show_on_contact" boolean DEFAULT false;
  ALTER TABLE "site_settings" ADD COLUMN "reviews_limit" numeric DEFAULT 6;
  ALTER TABLE "site_settings" ADD COLUMN "reviews_average_rating" numeric;
  ALTER TABLE "site_settings" ADD COLUMN "reviews_review_count" numeric;
  ALTER TABLE "site_settings" ADD COLUMN "reviews_eyebrow" varchar DEFAULT 'Opinie';
  ALTER TABLE "site_settings" ADD COLUMN "reviews_heading" varchar DEFAULT 'Opinie klientów w Google';
  CREATE INDEX "reviews_date_idx" ON "reviews" USING btree ("date");
  CREATE INDEX "reviews_visible_idx" ON "reviews" USING btree ("visible");
  CREATE UNIQUE INDEX "reviews_external_id_idx" ON "reviews" USING btree ("external_id");
  CREATE INDEX "reviews_seed_key_idx" ON "reviews" USING btree ("seed_key");
  CREATE INDEX "reviews_updated_at_idx" ON "reviews" USING btree ("updated_at");
  CREATE INDEX "reviews_created_at_idx" ON "reviews" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_reviews_fk" FOREIGN KEY ("reviews_id") REFERENCES "public"."reviews"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_reviews_id_idx" ON "payload_locked_documents_rels" USING btree ("reviews_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "reviews" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "reviews" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_reviews_fk";
  
  DROP INDEX "payload_locked_documents_rels_reviews_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "reviews_id";
  ALTER TABLE "site_settings" DROP COLUMN "reviews_write_review_url";
  ALTER TABLE "site_settings" DROP COLUMN "reviews_show_on_home";
  ALTER TABLE "site_settings" DROP COLUMN "reviews_show_on_about";
  ALTER TABLE "site_settings" DROP COLUMN "reviews_show_on_contact";
  ALTER TABLE "site_settings" DROP COLUMN "reviews_limit";
  ALTER TABLE "site_settings" DROP COLUMN "reviews_average_rating";
  ALTER TABLE "site_settings" DROP COLUMN "reviews_review_count";
  ALTER TABLE "site_settings" DROP COLUMN "reviews_eyebrow";
  ALTER TABLE "site_settings" DROP COLUMN "reviews_heading";
  DROP TYPE "public"."enum_reviews_source";`)
}
