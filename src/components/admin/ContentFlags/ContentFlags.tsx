export type ContentFlagsProps = {
  needsReview?: boolean | null
  aiGenerated?: boolean | null
  aiVerified?: boolean | null
}

export function ContentFlags({ needsReview, aiGenerated, aiVerified }: ContentFlagsProps) {
  return (
    <>
      {aiGenerated && !aiVerified ? (
        <>
          {' '}
          <span className="pill p-wait">AI – do sprawdzenia</span>
        </>
      ) : null}
      {needsReview ? (
        <>
          {' '}
          <span className="pill p-wait">Do weryfikacji</span>
        </>
      ) : null}
    </>
  )
}
