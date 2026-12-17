import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_page_header_buttons_type" AS ENUM('internal', 'external', 'email', 'phone');
  CREATE TYPE "public"."enum_pages_blocks_consultation_plans_plans_notes_tone" AS ENUM('warning', 'highlight', 'info');
  CREATE TYPE "public"."enum_pages_blocks_consultation_plans_plans_button_type" AS ENUM('none', 'internal', 'external', 'email', 'phone');
  CREATE TYPE "public"."enum_pages_blocks_fee_forms_items_icon" AS ENUM('chevron-down', 'chevron-left', 'chevron-right', 'arrow-right', 'arrow-up', 'check', 'plus', 'close', 'search', 'alert', 'copy', 'cookie', 'lock', 'shield', 'document', 'pen', 'phone', 'mail', 'map-pin', 'clock', 'calendar', 'calendar-check', 'video', 'office', 'card', 'message', 'price-tag', 'calculator', 'refresh', 'confidential', 'globe', 'time', 'lawsuit', 'seizure', 'spory-z-firmami-windykacyjnymi', 'spory-z-bankami', 'spory-z-firmami-pozyczkowymi', 'sprawy-cywilne-w-sadzie', 'egzekucja-komornicza', 'wpisy-krd-big-infomonitor', 'zakladanie-i-obsluga-spolek', 'umowy', 'rozwody', 'prawo-rodzinne', 'spadki', 'prawo-karne');
  CREATE TYPE "public"."enum_pages_blocks_fee_forms_items_link_type" AS ENUM('none', 'internal', 'external', 'email', 'phone');
  CREATE TYPE "public"."enum_pages_blocks_price_tables_background" AS ENUM('white', 'dark');
  CREATE TYPE "public"."enum_pages_page_header_price_card_link_type" AS ENUM('none', 'internal', 'external', 'email', 'phone');
  CREATE TYPE "public"."enum__pages_v_version_page_header_buttons_type" AS ENUM('internal', 'external', 'email', 'phone');
  CREATE TYPE "public"."enum__pages_v_blocks_consultation_plans_plans_notes_tone" AS ENUM('warning', 'highlight', 'info');
  CREATE TYPE "public"."enum__pages_v_blocks_consultation_plans_plans_button_type" AS ENUM('none', 'internal', 'external', 'email', 'phone');
  CREATE TYPE "public"."enum__pages_v_blocks_fee_forms_items_icon" AS ENUM('chevron-down', 'chevron-left', 'chevron-right', 'arrow-right', 'arrow-up', 'check', 'plus', 'close', 'search', 'alert', 'copy', 'cookie', 'lock', 'shield', 'document', 'pen', 'phone', 'mail', 'map-pin', 'clock', 'calendar', 'calendar-check', 'video', 'office', 'card', 'message', 'price-tag', 'calculator', 'refresh', 'confidential', 'globe', 'time', 'lawsuit', 'seizure', 'spory-z-firmami-windykacyjnymi', 'spory-z-bankami', 'spory-z-firmami-pozyczkowymi', 'sprawy-cywilne-w-sadzie', 'egzekucja-komornicza', 'wpisy-krd-big-infomonitor', 'zakladanie-i-obsluga-spolek', 'umowy', 'rozwody', 'prawo-rodzinne', 'spadki', 'prawo-karne');
  CREATE TYPE "public"."enum__pages_v_blocks_fee_forms_items_link_type" AS ENUM('none', 'internal', 'external', 'email', 'phone');
  CREATE TYPE "public"."enum__pages_v_blocks_price_tables_background" AS ENUM('white', 'dark');
  CREATE TYPE "public"."enum__pages_v_version_page_header_price_card_link_type" AS ENUM('none', 'internal', 'external', 'email', 'phone');
  CREATE TABLE "pages_page_header_buttons" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"type" "enum_pages_page_header_buttons_type" DEFAULT 'internal',
  	"label" varchar,
  	"url" varchar,
  	"new_tab" boolean
  );
  
  CREATE TABLE "pages_page_header_price_card_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"detail" varchar,
  	"price" varchar,
  	"price_note" varchar
  );
  
  CREATE TABLE "pages_page_header_price_card_points" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "pages_blocks_consultation_plans_plans_includes" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "pages_blocks_consultation_plans_plans_when_to_choose" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "pages_blocks_consultation_plans_plans_notes" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"tone" "enum_pages_blocks_consultation_plans_plans_notes_tone" DEFAULT 'info',
  	"text" jsonb
  );
  
  CREATE TABLE "pages_blocks_consultation_plans_plans" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"featured" boolean DEFAULT false,
  	"badge" varchar,
  	"price" varchar,
  	"price_note" varchar,
  	"button_type" "enum_pages_blocks_consultation_plans_plans_button_type" DEFAULT 'none',
  	"button_label" varchar,
  	"button_url" varchar,
  	"button_new_tab" boolean
  );
  
  CREATE TABLE "pages_blocks_consultation_plans" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"common_note" varchar,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_fee_forms_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" "enum_pages_blocks_fee_forms_items_icon",
  	"badge" varchar,
  	"title" varchar,
  	"text" varchar,
  	"audience" varchar,
  	"price" varchar,
  	"price_note" varchar,
  	"link_type" "enum_pages_blocks_fee_forms_items_link_type" DEFAULT 'none',
  	"link_label" varchar,
  	"link_url" varchar,
  	"link_new_tab" boolean
  );
  
  CREATE TABLE "pages_blocks_fee_forms" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"subtitle" varchar,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_price_tables_tables_columns" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar
  );
  
  CREATE TABLE "pages_blocks_price_tables_tables_rows_values" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar
  );
  
  CREATE TABLE "pages_blocks_price_tables_tables_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"note" varchar
  );
  
  CREATE TABLE "pages_blocks_price_tables_tables" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"footnote" varchar
  );
  
  CREATE TABLE "pages_blocks_price_tables_price_list_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"price" varchar,
  	"price_note" varchar
  );
  
  CREATE TABLE "pages_blocks_price_tables_highlights" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar
  );
  
  CREATE TABLE "pages_blocks_price_tables_info_box_options" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "pages_blocks_price_tables" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"background" "enum_pages_blocks_price_tables_background" DEFAULT 'white',
  	"eyebrow" varchar,
  	"heading" varchar,
  	"subtitle" varchar,
  	"price_list_heading" varchar,
  	"price_list_footnote" varchar,
  	"info_box_heading" varchar,
  	"info_box_text" varchar,
  	"info_box_note" varchar,
  	"info_box_example" jsonb,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_office_details" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_version_page_header_buttons" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"type" "enum__pages_v_version_page_header_buttons_type" DEFAULT 'internal',
  	"label" varchar,
  	"url" varchar,
  	"new_tab" boolean,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_version_page_header_price_card_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"detail" varchar,
  	"price" varchar,
  	"price_note" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_version_page_header_price_card_points" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_consultation_plans_plans_includes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_consultation_plans_plans_when_to_choose" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_consultation_plans_plans_notes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"tone" "enum__pages_v_blocks_consultation_plans_plans_notes_tone" DEFAULT 'info',
  	"text" jsonb,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_consultation_plans_plans" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"featured" boolean DEFAULT false,
  	"badge" varchar,
  	"price" varchar,
  	"price_note" varchar,
  	"button_type" "enum__pages_v_blocks_consultation_plans_plans_button_type" DEFAULT 'none',
  	"button_label" varchar,
  	"button_url" varchar,
  	"button_new_tab" boolean,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_consultation_plans" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"common_note" varchar,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_fee_forms_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"icon" "enum__pages_v_blocks_fee_forms_items_icon",
  	"badge" varchar,
  	"title" varchar,
  	"text" varchar,
  	"audience" varchar,
  	"price" varchar,
  	"price_note" varchar,
  	"link_type" "enum__pages_v_blocks_fee_forms_items_link_type" DEFAULT 'none',
  	"link_label" varchar,
  	"link_url" varchar,
  	"link_new_tab" boolean,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_fee_forms" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"subtitle" varchar,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_price_tables_tables_columns" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_price_tables_tables_rows_values" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_price_tables_tables_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"note" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_price_tables_tables" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"footnote" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_price_tables_price_list_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"price" varchar,
  	"price_note" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_price_tables_highlights" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_price_tables_info_box_options" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_price_tables" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"background" "enum__pages_v_blocks_price_tables_background" DEFAULT 'white',
  	"eyebrow" varchar,
  	"heading" varchar,
  	"subtitle" varchar,
  	"price_list_heading" varchar,
  	"price_list_footnote" varchar,
  	"info_box_heading" varchar,
  	"info_box_text" varchar,
  	"info_box_note" varchar,
  	"info_box_example" jsonb,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_office_details" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  ALTER TABLE "pages_blocks_text" ADD COLUMN "anchor" varchar;
  ALTER TABLE "pages_blocks_cards" ADD COLUMN "anchor" varchar;
  ALTER TABLE "pages_blocks_faq" ADD COLUMN "anchor" varchar;
  ALTER TABLE "pages_blocks_cta" ADD COLUMN "anchor" varchar;
  ALTER TABLE "pages" ADD COLUMN "page_header_price_card_label" varchar;
  ALTER TABLE "pages" ADD COLUMN "page_header_price_card_link_type" "enum_pages_page_header_price_card_link_type" DEFAULT 'none';
  ALTER TABLE "pages" ADD COLUMN "page_header_price_card_link_label" varchar;
  ALTER TABLE "pages" ADD COLUMN "page_header_price_card_link_url" varchar;
  ALTER TABLE "pages" ADD COLUMN "page_header_price_card_link_new_tab" boolean;
  ALTER TABLE "_pages_v_blocks_text" ADD COLUMN "anchor" varchar;
  ALTER TABLE "_pages_v_blocks_cards" ADD COLUMN "anchor" varchar;
  ALTER TABLE "_pages_v_blocks_faq" ADD COLUMN "anchor" varchar;
  ALTER TABLE "_pages_v_blocks_cta" ADD COLUMN "anchor" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_page_header_price_card_label" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_page_header_price_card_link_type" "enum__pages_v_version_page_header_price_card_link_type" DEFAULT 'none';
  ALTER TABLE "_pages_v" ADD COLUMN "version_page_header_price_card_link_label" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_page_header_price_card_link_url" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_page_header_price_card_link_new_tab" boolean;
  ALTER TABLE "site_settings" ADD COLUMN "show_kirp_logo" boolean DEFAULT true;
  ALTER TABLE "site_settings" ADD COLUMN "kirp_url" varchar DEFAULT 'https://kirp.pl';
  ALTER TABLE "pages_page_header_buttons" ADD CONSTRAINT "pages_page_header_buttons_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_page_header_price_card_rows" ADD CONSTRAINT "pages_page_header_price_card_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_page_header_price_card_points" ADD CONSTRAINT "pages_page_header_price_card_points_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_consultation_plans_plans_includes" ADD CONSTRAINT "pages_blocks_consultation_plans_plans_includes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_consultation_plans_plans"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_consultation_plans_plans_when_to_choose" ADD CONSTRAINT "pages_blocks_consultation_plans_plans_when_to_choos_3d28ad3a_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_consultation_plans_plans"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_consultation_plans_plans_notes" ADD CONSTRAINT "pages_blocks_consultation_plans_plans_notes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_consultation_plans_plans"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_consultation_plans_plans" ADD CONSTRAINT "pages_blocks_consultation_plans_plans_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_consultation_plans"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_consultation_plans" ADD CONSTRAINT "pages_blocks_consultation_plans_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_fee_forms_items" ADD CONSTRAINT "pages_blocks_fee_forms_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_fee_forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_fee_forms" ADD CONSTRAINT "pages_blocks_fee_forms_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_price_tables_tables_columns" ADD CONSTRAINT "pages_blocks_price_tables_tables_columns_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_price_tables_tables"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_price_tables_tables_rows_values" ADD CONSTRAINT "pages_blocks_price_tables_tables_rows_values_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_price_tables_tables_rows"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_price_tables_tables_rows" ADD CONSTRAINT "pages_blocks_price_tables_tables_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_price_tables_tables"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_price_tables_tables" ADD CONSTRAINT "pages_blocks_price_tables_tables_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_price_tables"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_price_tables_price_list_items" ADD CONSTRAINT "pages_blocks_price_tables_price_list_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_price_tables"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_price_tables_highlights" ADD CONSTRAINT "pages_blocks_price_tables_highlights_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_price_tables"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_price_tables_info_box_options" ADD CONSTRAINT "pages_blocks_price_tables_info_box_options_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_price_tables"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_price_tables" ADD CONSTRAINT "pages_blocks_price_tables_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_office_details" ADD CONSTRAINT "pages_blocks_office_details_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_version_page_header_buttons" ADD CONSTRAINT "_pages_v_version_page_header_buttons_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_version_page_header_price_card_rows" ADD CONSTRAINT "_pages_v_version_page_header_price_card_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_version_page_header_price_card_points" ADD CONSTRAINT "_pages_v_version_page_header_price_card_points_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_consultation_plans_plans_includes" ADD CONSTRAINT "_pages_v_blocks_consultation_plans_plans_includes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_consultation_plans_plans"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_consultation_plans_plans_when_to_choose" ADD CONSTRAINT "_pages_v_blocks_consultation_plans_plans_when_to_ch_ee9a2db6_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_consultation_plans_plans"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_consultation_plans_plans_notes" ADD CONSTRAINT "_pages_v_blocks_consultation_plans_plans_notes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_consultation_plans_plans"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_consultation_plans_plans" ADD CONSTRAINT "_pages_v_blocks_consultation_plans_plans_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_consultation_plans"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_consultation_plans" ADD CONSTRAINT "_pages_v_blocks_consultation_plans_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_fee_forms_items" ADD CONSTRAINT "_pages_v_blocks_fee_forms_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_fee_forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_fee_forms" ADD CONSTRAINT "_pages_v_blocks_fee_forms_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_price_tables_tables_columns" ADD CONSTRAINT "_pages_v_blocks_price_tables_tables_columns_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_price_tables_tables"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_price_tables_tables_rows_values" ADD CONSTRAINT "_pages_v_blocks_price_tables_tables_rows_values_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_price_tables_tables_rows"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_price_tables_tables_rows" ADD CONSTRAINT "_pages_v_blocks_price_tables_tables_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_price_tables_tables"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_price_tables_tables" ADD CONSTRAINT "_pages_v_blocks_price_tables_tables_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_price_tables"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_price_tables_price_list_items" ADD CONSTRAINT "_pages_v_blocks_price_tables_price_list_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_price_tables"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_price_tables_highlights" ADD CONSTRAINT "_pages_v_blocks_price_tables_highlights_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_price_tables"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_price_tables_info_box_options" ADD CONSTRAINT "_pages_v_blocks_price_tables_info_box_options_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_price_tables"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_price_tables" ADD CONSTRAINT "_pages_v_blocks_price_tables_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_office_details" ADD CONSTRAINT "_pages_v_blocks_office_details_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_page_header_buttons_order_idx" ON "pages_page_header_buttons" USING btree ("_order");
  CREATE INDEX "pages_page_header_buttons_parent_id_idx" ON "pages_page_header_buttons" USING btree ("_parent_id");
  CREATE INDEX "pages_page_header_price_card_rows_order_idx" ON "pages_page_header_price_card_rows" USING btree ("_order");
  CREATE INDEX "pages_page_header_price_card_rows_parent_id_idx" ON "pages_page_header_price_card_rows" USING btree ("_parent_id");
  CREATE INDEX "pages_page_header_price_card_points_order_idx" ON "pages_page_header_price_card_points" USING btree ("_order");
  CREATE INDEX "pages_page_header_price_card_points_parent_id_idx" ON "pages_page_header_price_card_points" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_consultation_plans_plans_includes_order_idx" ON "pages_blocks_consultation_plans_plans_includes" USING btree ("_order");
  CREATE INDEX "pages_blocks_consultation_plans_plans_includes_parent_id_idx" ON "pages_blocks_consultation_plans_plans_includes" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_consultation_plans_plans_when_to_choose_order_idx" ON "pages_blocks_consultation_plans_plans_when_to_choose" USING btree ("_order");
  CREATE INDEX "pages_blocks_consultation_plans_plans_when_to_choo_fbbf8d34_idx" ON "pages_blocks_consultation_plans_plans_when_to_choose" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_consultation_plans_plans_notes_order_idx" ON "pages_blocks_consultation_plans_plans_notes" USING btree ("_order");
  CREATE INDEX "pages_blocks_consultation_plans_plans_notes_parent_id_idx" ON "pages_blocks_consultation_plans_plans_notes" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_consultation_plans_plans_order_idx" ON "pages_blocks_consultation_plans_plans" USING btree ("_order");
  CREATE INDEX "pages_blocks_consultation_plans_plans_parent_id_idx" ON "pages_blocks_consultation_plans_plans" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_consultation_plans_order_idx" ON "pages_blocks_consultation_plans" USING btree ("_order");
  CREATE INDEX "pages_blocks_consultation_plans_parent_id_idx" ON "pages_blocks_consultation_plans" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_consultation_plans_path_idx" ON "pages_blocks_consultation_plans" USING btree ("_path");
  CREATE INDEX "pages_blocks_fee_forms_items_order_idx" ON "pages_blocks_fee_forms_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_fee_forms_items_parent_id_idx" ON "pages_blocks_fee_forms_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_fee_forms_order_idx" ON "pages_blocks_fee_forms" USING btree ("_order");
  CREATE INDEX "pages_blocks_fee_forms_parent_id_idx" ON "pages_blocks_fee_forms" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_fee_forms_path_idx" ON "pages_blocks_fee_forms" USING btree ("_path");
  CREATE INDEX "pages_blocks_price_tables_tables_columns_order_idx" ON "pages_blocks_price_tables_tables_columns" USING btree ("_order");
  CREATE INDEX "pages_blocks_price_tables_tables_columns_parent_id_idx" ON "pages_blocks_price_tables_tables_columns" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_price_tables_tables_rows_values_order_idx" ON "pages_blocks_price_tables_tables_rows_values" USING btree ("_order");
  CREATE INDEX "pages_blocks_price_tables_tables_rows_values_parent_id_idx" ON "pages_blocks_price_tables_tables_rows_values" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_price_tables_tables_rows_order_idx" ON "pages_blocks_price_tables_tables_rows" USING btree ("_order");
  CREATE INDEX "pages_blocks_price_tables_tables_rows_parent_id_idx" ON "pages_blocks_price_tables_tables_rows" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_price_tables_tables_order_idx" ON "pages_blocks_price_tables_tables" USING btree ("_order");
  CREATE INDEX "pages_blocks_price_tables_tables_parent_id_idx" ON "pages_blocks_price_tables_tables" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_price_tables_price_list_items_order_idx" ON "pages_blocks_price_tables_price_list_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_price_tables_price_list_items_parent_id_idx" ON "pages_blocks_price_tables_price_list_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_price_tables_highlights_order_idx" ON "pages_blocks_price_tables_highlights" USING btree ("_order");
  CREATE INDEX "pages_blocks_price_tables_highlights_parent_id_idx" ON "pages_blocks_price_tables_highlights" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_price_tables_info_box_options_order_idx" ON "pages_blocks_price_tables_info_box_options" USING btree ("_order");
  CREATE INDEX "pages_blocks_price_tables_info_box_options_parent_id_idx" ON "pages_blocks_price_tables_info_box_options" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_price_tables_order_idx" ON "pages_blocks_price_tables" USING btree ("_order");
  CREATE INDEX "pages_blocks_price_tables_parent_id_idx" ON "pages_blocks_price_tables" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_price_tables_path_idx" ON "pages_blocks_price_tables" USING btree ("_path");
  CREATE INDEX "pages_blocks_office_details_order_idx" ON "pages_blocks_office_details" USING btree ("_order");
  CREATE INDEX "pages_blocks_office_details_parent_id_idx" ON "pages_blocks_office_details" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_office_details_path_idx" ON "pages_blocks_office_details" USING btree ("_path");
  CREATE INDEX "_pages_v_version_page_header_buttons_order_idx" ON "_pages_v_version_page_header_buttons" USING btree ("_order");
  CREATE INDEX "_pages_v_version_page_header_buttons_parent_id_idx" ON "_pages_v_version_page_header_buttons" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_version_page_header_price_card_rows_order_idx" ON "_pages_v_version_page_header_price_card_rows" USING btree ("_order");
  CREATE INDEX "_pages_v_version_page_header_price_card_rows_parent_id_idx" ON "_pages_v_version_page_header_price_card_rows" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_version_page_header_price_card_points_order_idx" ON "_pages_v_version_page_header_price_card_points" USING btree ("_order");
  CREATE INDEX "_pages_v_version_page_header_price_card_points_parent_id_idx" ON "_pages_v_version_page_header_price_card_points" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_consultation_plans_plans_includes_order_idx" ON "_pages_v_blocks_consultation_plans_plans_includes" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_consultation_plans_plans_includes_parent_id_idx" ON "_pages_v_blocks_consultation_plans_plans_includes" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_consultation_plans_plans_when_to_c_72ac4748_idx" ON "_pages_v_blocks_consultation_plans_plans_when_to_choose" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_consultation_plans_plans_when_to_c_34173f08_idx" ON "_pages_v_blocks_consultation_plans_plans_when_to_choose" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_consultation_plans_plans_notes_order_idx" ON "_pages_v_blocks_consultation_plans_plans_notes" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_consultation_plans_plans_notes_parent_id_idx" ON "_pages_v_blocks_consultation_plans_plans_notes" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_consultation_plans_plans_order_idx" ON "_pages_v_blocks_consultation_plans_plans" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_consultation_plans_plans_parent_id_idx" ON "_pages_v_blocks_consultation_plans_plans" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_consultation_plans_order_idx" ON "_pages_v_blocks_consultation_plans" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_consultation_plans_parent_id_idx" ON "_pages_v_blocks_consultation_plans" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_consultation_plans_path_idx" ON "_pages_v_blocks_consultation_plans" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_fee_forms_items_order_idx" ON "_pages_v_blocks_fee_forms_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_fee_forms_items_parent_id_idx" ON "_pages_v_blocks_fee_forms_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_fee_forms_order_idx" ON "_pages_v_blocks_fee_forms" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_fee_forms_parent_id_idx" ON "_pages_v_blocks_fee_forms" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_fee_forms_path_idx" ON "_pages_v_blocks_fee_forms" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_price_tables_tables_columns_order_idx" ON "_pages_v_blocks_price_tables_tables_columns" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_price_tables_tables_columns_parent_id_idx" ON "_pages_v_blocks_price_tables_tables_columns" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_price_tables_tables_rows_values_order_idx" ON "_pages_v_blocks_price_tables_tables_rows_values" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_price_tables_tables_rows_values_parent_id_idx" ON "_pages_v_blocks_price_tables_tables_rows_values" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_price_tables_tables_rows_order_idx" ON "_pages_v_blocks_price_tables_tables_rows" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_price_tables_tables_rows_parent_id_idx" ON "_pages_v_blocks_price_tables_tables_rows" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_price_tables_tables_order_idx" ON "_pages_v_blocks_price_tables_tables" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_price_tables_tables_parent_id_idx" ON "_pages_v_blocks_price_tables_tables" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_price_tables_price_list_items_order_idx" ON "_pages_v_blocks_price_tables_price_list_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_price_tables_price_list_items_parent_id_idx" ON "_pages_v_blocks_price_tables_price_list_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_price_tables_highlights_order_idx" ON "_pages_v_blocks_price_tables_highlights" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_price_tables_highlights_parent_id_idx" ON "_pages_v_blocks_price_tables_highlights" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_price_tables_info_box_options_order_idx" ON "_pages_v_blocks_price_tables_info_box_options" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_price_tables_info_box_options_parent_id_idx" ON "_pages_v_blocks_price_tables_info_box_options" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_price_tables_order_idx" ON "_pages_v_blocks_price_tables" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_price_tables_parent_id_idx" ON "_pages_v_blocks_price_tables" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_price_tables_path_idx" ON "_pages_v_blocks_price_tables" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_office_details_order_idx" ON "_pages_v_blocks_office_details" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_office_details_parent_id_idx" ON "_pages_v_blocks_office_details" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_office_details_path_idx" ON "_pages_v_blocks_office_details" USING btree ("_path");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pages_page_header_buttons" CASCADE;
  DROP TABLE "pages_page_header_price_card_rows" CASCADE;
  DROP TABLE "pages_page_header_price_card_points" CASCADE;
  DROP TABLE "pages_blocks_consultation_plans_plans_includes" CASCADE;
  DROP TABLE "pages_blocks_consultation_plans_plans_when_to_choose" CASCADE;
  DROP TABLE "pages_blocks_consultation_plans_plans_notes" CASCADE;
  DROP TABLE "pages_blocks_consultation_plans_plans" CASCADE;
  DROP TABLE "pages_blocks_consultation_plans" CASCADE;
  DROP TABLE "pages_blocks_fee_forms_items" CASCADE;
  DROP TABLE "pages_blocks_fee_forms" CASCADE;
  DROP TABLE "pages_blocks_price_tables_tables_columns" CASCADE;
  DROP TABLE "pages_blocks_price_tables_tables_rows_values" CASCADE;
  DROP TABLE "pages_blocks_price_tables_tables_rows" CASCADE;
  DROP TABLE "pages_blocks_price_tables_tables" CASCADE;
  DROP TABLE "pages_blocks_price_tables_price_list_items" CASCADE;
  DROP TABLE "pages_blocks_price_tables_highlights" CASCADE;
  DROP TABLE "pages_blocks_price_tables_info_box_options" CASCADE;
  DROP TABLE "pages_blocks_price_tables" CASCADE;
  DROP TABLE "pages_blocks_office_details" CASCADE;
  DROP TABLE "_pages_v_version_page_header_buttons" CASCADE;
  DROP TABLE "_pages_v_version_page_header_price_card_rows" CASCADE;
  DROP TABLE "_pages_v_version_page_header_price_card_points" CASCADE;
  DROP TABLE "_pages_v_blocks_consultation_plans_plans_includes" CASCADE;
  DROP TABLE "_pages_v_blocks_consultation_plans_plans_when_to_choose" CASCADE;
  DROP TABLE "_pages_v_blocks_consultation_plans_plans_notes" CASCADE;
  DROP TABLE "_pages_v_blocks_consultation_plans_plans" CASCADE;
  DROP TABLE "_pages_v_blocks_consultation_plans" CASCADE;
  DROP TABLE "_pages_v_blocks_fee_forms_items" CASCADE;
  DROP TABLE "_pages_v_blocks_fee_forms" CASCADE;
  DROP TABLE "_pages_v_blocks_price_tables_tables_columns" CASCADE;
  DROP TABLE "_pages_v_blocks_price_tables_tables_rows_values" CASCADE;
  DROP TABLE "_pages_v_blocks_price_tables_tables_rows" CASCADE;
  DROP TABLE "_pages_v_blocks_price_tables_tables" CASCADE;
  DROP TABLE "_pages_v_blocks_price_tables_price_list_items" CASCADE;
  DROP TABLE "_pages_v_blocks_price_tables_highlights" CASCADE;
  DROP TABLE "_pages_v_blocks_price_tables_info_box_options" CASCADE;
  DROP TABLE "_pages_v_blocks_price_tables" CASCADE;
  DROP TABLE "_pages_v_blocks_office_details" CASCADE;
  ALTER TABLE "pages_blocks_text" DROP COLUMN "anchor";
  ALTER TABLE "pages_blocks_cards" DROP COLUMN "anchor";
  ALTER TABLE "pages_blocks_faq" DROP COLUMN "anchor";
  ALTER TABLE "pages_blocks_cta" DROP COLUMN "anchor";
  ALTER TABLE "pages" DROP COLUMN "page_header_price_card_label";
  ALTER TABLE "pages" DROP COLUMN "page_header_price_card_link_type";
  ALTER TABLE "pages" DROP COLUMN "page_header_price_card_link_label";
  ALTER TABLE "pages" DROP COLUMN "page_header_price_card_link_url";
  ALTER TABLE "pages" DROP COLUMN "page_header_price_card_link_new_tab";
  ALTER TABLE "_pages_v_blocks_text" DROP COLUMN "anchor";
  ALTER TABLE "_pages_v_blocks_cards" DROP COLUMN "anchor";
  ALTER TABLE "_pages_v_blocks_faq" DROP COLUMN "anchor";
  ALTER TABLE "_pages_v_blocks_cta" DROP COLUMN "anchor";
  ALTER TABLE "_pages_v" DROP COLUMN "version_page_header_price_card_label";
  ALTER TABLE "_pages_v" DROP COLUMN "version_page_header_price_card_link_type";
  ALTER TABLE "_pages_v" DROP COLUMN "version_page_header_price_card_link_label";
  ALTER TABLE "_pages_v" DROP COLUMN "version_page_header_price_card_link_url";
  ALTER TABLE "_pages_v" DROP COLUMN "version_page_header_price_card_link_new_tab";
  ALTER TABLE "site_settings" DROP COLUMN "show_kirp_logo";
  ALTER TABLE "site_settings" DROP COLUMN "kirp_url";
  DROP TYPE "public"."enum_pages_page_header_buttons_type";
  DROP TYPE "public"."enum_pages_blocks_consultation_plans_plans_notes_tone";
  DROP TYPE "public"."enum_pages_blocks_consultation_plans_plans_button_type";
  DROP TYPE "public"."enum_pages_blocks_fee_forms_items_icon";
  DROP TYPE "public"."enum_pages_blocks_fee_forms_items_link_type";
  DROP TYPE "public"."enum_pages_blocks_price_tables_background";
  DROP TYPE "public"."enum_pages_page_header_price_card_link_type";
  DROP TYPE "public"."enum__pages_v_version_page_header_buttons_type";
  DROP TYPE "public"."enum__pages_v_blocks_consultation_plans_plans_notes_tone";
  DROP TYPE "public"."enum__pages_v_blocks_consultation_plans_plans_button_type";
  DROP TYPE "public"."enum__pages_v_blocks_fee_forms_items_icon";
  DROP TYPE "public"."enum__pages_v_blocks_fee_forms_items_link_type";
  DROP TYPE "public"."enum__pages_v_blocks_price_tables_background";
  DROP TYPE "public"."enum__pages_v_version_page_header_price_card_link_type";`)
}
