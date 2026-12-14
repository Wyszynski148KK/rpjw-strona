import { defaultInquiryRetentionMonths, getInquiryRetentionMonths } from './inquiries'

describe('getInquiryRetentionMonths', () => {
  it('domyślnie 12 miesięcy, z env tylko dodatnia liczba całkowita', () => {
    expect(getInquiryRetentionMonths({})).toBe(defaultInquiryRetentionMonths)
    expect(getInquiryRetentionMonths({ INQUIRY_RETENTION_MONTHS: '24' })).toBe(24)
    expect(getInquiryRetentionMonths({ INQUIRY_RETENTION_MONTHS: '0' })).toBe(12)
    expect(getInquiryRetentionMonths({ INQUIRY_RETENTION_MONTHS: 'abc' })).toBe(12)
  })
})
