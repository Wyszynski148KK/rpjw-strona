import * as migration_20261208_132129_initial from './20261208_132129_initial';
import * as migration_20261210_140348_map_embed_url from './20261210_140348_map_embed_url';

export const migrations = [
  {
    up: migration_20261208_132129_initial.up,
    down: migration_20261208_132129_initial.down,
    name: '20261208_132129_initial',
  },
  {
    up: migration_20261210_140348_map_embed_url.up,
    down: migration_20261210_140348_map_embed_url.down,
    name: '20261210_140348_map_embed_url'
  },
];
