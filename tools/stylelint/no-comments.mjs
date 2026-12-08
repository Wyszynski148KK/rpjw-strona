import stylelint from 'stylelint'

const {
  createPlugin,
  utils: { report, ruleMessages, validateOptions },
} = stylelint

const ruleName = 'rpjw/no-comments'

const messages = ruleMessages(ruleName, {
  rejected: 'Komentarze w CSS są niedozwolone – nazwy klas mają tłumaczyć kod',
})

const ruleFunction = (primary) => (root, result) => {
  const validOptions = validateOptions(result, ruleName, { actual: primary, possible: [true] })

  if (!validOptions) return

  root.walkComments((comment) => {
    report({ ruleName, result, node: comment, message: messages.rejected })
  })
}

ruleFunction.ruleName = ruleName
ruleFunction.messages = messages

export default createPlugin(ruleName, ruleFunction)
