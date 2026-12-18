import { llmsResponse } from '@/lib/payload/views/llmsResponse'
import { buildLlmsFullTxt } from '@/lib/seo/llms'

export function GET(): Promise<Response> {
  return llmsResponse(buildLlmsFullTxt)
}
