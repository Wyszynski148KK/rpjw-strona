import * as migration_20261208_132129_initial from './20261208_132129_initial';
import * as migration_20261210_140348_map_embed_url from './20261210_140348_map_embed_url';
import * as migration_20261212_172122_blog_cta_review_note from './20261212_172122_blog_cta_review_note';
import * as migration_20261214_102207_forms_inquiry_purge from './20261214_102207_forms_inquiry_purge';
import * as migration_20261214_112020_site_settings_reply_time from './20261214_112020_site_settings_reply_time';
import * as migration_20261217_092556_bookings_calcom from './20261217_092556_bookings_calcom';
import * as migration_20261217_144037_oferta_kirp from './20261217_144037_oferta_kirp';
import * as migration_20261218_094532_opinie_google from './20261218_094532_opinie_google';
import * as migration_20261218_105549_seo_ai_visibility from './20261218_105549_seo_ai_visibility';
import * as migration_20261220_133711_asystent_ai from './20261220_133711_asystent_ai';

export const migrations = [
  {
    up: migration_20261208_132129_initial.up,
    down: migration_20261208_132129_initial.down,
    name: '20261208_132129_initial',
  },
  {
    up: migration_20261210_140348_map_embed_url.up,
    down: migration_20261210_140348_map_embed_url.down,
    name: '20261210_140348_map_embed_url',
  },
  {
    up: migration_20261212_172122_blog_cta_review_note.up,
    down: migration_20261212_172122_blog_cta_review_note.down,
    name: '20261212_172122_blog_cta_review_note',
  },
  {
    up: migration_20261214_102207_forms_inquiry_purge.up,
    down: migration_20261214_102207_forms_inquiry_purge.down,
    name: '20261214_102207_forms_inquiry_purge',
  },
  {
    up: migration_20261214_112020_site_settings_reply_time.up,
    down: migration_20261214_112020_site_settings_reply_time.down,
    name: '20261214_112020_site_settings_reply_time',
  },
  {
    up: migration_20261217_092556_bookings_calcom.up,
    down: migration_20261217_092556_bookings_calcom.down,
    name: '20261217_092556_bookings_calcom',
  },
  {
    up: migration_20261217_144037_oferta_kirp.up,
    down: migration_20261217_144037_oferta_kirp.down,
    name: '20261217_144037_oferta_kirp',
  },
  {
    up: migration_20261218_094532_opinie_google.up,
    down: migration_20261218_094532_opinie_google.down,
    name: '20261218_094532_opinie_google',
  },
  {
    up: migration_20261218_105549_seo_ai_visibility.up,
    down: migration_20261218_105549_seo_ai_visibility.down,
    name: '20261218_105549_seo_ai_visibility',
  },
  {
    up: migration_20261220_133711_asystent_ai.up,
    down: migration_20261220_133711_asystent_ai.down,
    name: '20261220_133711_asystent_ai'
  },
];
