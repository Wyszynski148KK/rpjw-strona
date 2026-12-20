import { createCommand } from '@payloadcms/richtext-lexical/lexical'

import type { LexicalCommand } from '@payloadcms/richtext-lexical/lexical'

export const OPEN_AI_TEXT_COMMAND: LexicalCommand<undefined> = createCommand('OPEN_AI_TEXT_COMMAND')
