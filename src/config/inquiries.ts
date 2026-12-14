export const defaultInquiryRetentionMonths = 12

export function getInquiryRetentionMonths(
  env: Record<string, string | undefined> = process.env,
): number {
  const value = Number(env.INQUIRY_RETENTION_MONTHS)
  return Number.isInteger(value) && value > 0 ? value : defaultInquiryRetentionMonths
}
