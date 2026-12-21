import type { FieldValues, Resolver } from 'react-hook-form'

type ResolverLoader<Input extends FieldValues, Output> = () => Promise<
  Resolver<Input, unknown, Output>
>

export function lazyResolver<Input extends FieldValues, Output extends FieldValues>(
  load: ResolverLoader<Input, Output>,
): Resolver<Input, unknown, Output> {
  return async (values, context, options) => {
    const resolver = await load().catch(() => null)
    if (!resolver) return { values: values as unknown as Output, errors: {} }
    return resolver(values, context, options)
  }
}
