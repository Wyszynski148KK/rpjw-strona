import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_ai_usage_action" AS ENUM('blog-draft', 'titles', 'seo-meta', 'improve', 'page-text', 'specialization', 'style-analysis');
  CREATE TYPE "public"."enum_ai_style_samples_kind" AS ENUM('post', 'specialization', 'other');
  CREATE TABLE "ai_usage" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"action" "enum_ai_usage_action" NOT NULL,
  	"user_id" integer,
  	"model" varchar NOT NULL,
  	"input_tokens" numeric DEFAULT 0 NOT NULL,
  	"output_tokens" numeric DEFAULT 0 NOT NULL,
  	"cache_read_tokens" numeric DEFAULT 0 NOT NULL,
  	"cache_write_tokens" numeric DEFAULT 0 NOT NULL,
  	"limit_tokens" numeric DEFAULT 0 NOT NULL,
  	"duration_ms" numeric NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "ai_style_samples" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"kind" "enum_ai_style_samples_kind" DEFAULT 'post' NOT NULL,
  	"post_id" integer,
  	"text" varchar,
  	"active" boolean DEFAULT true,
  	"seed_key" varchar
  );
  
  CREATE TABLE "ai_style" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"enabled" boolean DEFAULT true,
  	"learn_from_site" boolean DEFAULT true,
  	"style_description" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "ai_style_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"specializations_id" integer
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "ai_usage_id" integer;
  ALTER TABLE "ai_usage" ADD CONSTRAINT "ai_usage_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "ai_style_samples" ADD CONSTRAINT "ai_style_samples_post_id_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."posts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "ai_style_samples" ADD CONSTRAINT "ai_style_samples_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."ai_style"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ai_style_rels" ADD CONSTRAINT "ai_style_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."ai_style"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ai_style_rels" ADD CONSTRAINT "ai_style_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ai_style_rels" ADD CONSTRAINT "ai_style_rels_specializations_fk" FOREIGN KEY ("specializations_id") REFERENCES "public"."specializations"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "ai_usage_user_idx" ON "ai_usage" USING btree ("user_id");
  CREATE INDEX "ai_usage_updated_at_idx" ON "ai_usage" USING btree ("updated_at");
  CREATE INDEX "ai_usage_created_at_idx" ON "ai_usage" USING btree ("created_at");
  CREATE INDEX "ai_style_samples_order_idx" ON "ai_style_samples" USING btree ("_order");
  CREATE INDEX "ai_style_samples_parent_id_idx" ON "ai_style_samples" USING btree ("_parent_id");
  CREATE INDEX "ai_style_samples_post_idx" ON "ai_style_samples" USING btree ("post_id");
  CREATE INDEX "ai_style_rels_order_idx" ON "ai_style_rels" USING btree ("order");
  CREATE INDEX "ai_style_rels_parent_idx" ON "ai_style_rels" USING btree ("parent_id");
  CREATE INDEX "ai_style_rels_path_idx" ON "ai_style_rels" USING btree ("path");
  CREATE INDEX "ai_style_rels_pages_id_idx" ON "ai_style_rels" USING btree ("pages_id");
  CREATE INDEX "ai_style_rels_specializations_id_idx" ON "ai_style_rels" USING btree ("specializations_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_ai_usage_fk" FOREIGN KEY ("ai_usage_id") REFERENCES "public"."ai_usage"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_ai_usage_id_idx" ON "payload_locked_documents_rels" USING btree ("ai_usage_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "ai_usage" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "ai_style_samples" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "ai_style" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "ai_style_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "ai_usage" CASCADE;
  DROP TABLE "ai_style_samples" CASCADE;
  DROP TABLE "ai_style" CASCADE;
  DROP TABLE "ai_style_rels" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_ai_usage_fk";
  
  DROP INDEX "payload_locked_documents_rels_ai_usage_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "ai_usage_id";
  DROP TYPE "public"."enum_ai_usage_action";
  DROP TYPE "public"."enum_ai_style_samples_kind";`)
}
