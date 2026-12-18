import { llmsResponse } from '@/lib/payload/views/llmsResponse'
import { buildLlmsTxt } from '@/lib/seo/llms'

export function GET(): Promise<Response> {
  return llmsResponse(buildLlmsTxt)
}
