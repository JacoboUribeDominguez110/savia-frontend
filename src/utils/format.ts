interface FormatterStrategy<TInput, TOutput = string> {
  format(value: TInput): TOutput
}


class FormatterContext<TInput, TOutput = string> {
  private strategy: FormatterStrategy<TInput, TOutput>

  constructor(strategy: FormatterStrategy<TInput, TOutput>) {
    this.strategy = strategy
  }

  setStrategy(strategy: FormatterStrategy<TInput, TOutput>): void {
    this.strategy = strategy
  }

  format(value: TInput): TOutput {
    return this.strategy.format(value)
  }
}


interface DecimalNumberOptions {
  minimumFractionDigits?: number
  maximumFractionDigits?: number
}

class DecimalNumberFormatter implements FormatterStrategy<number, string> {
  private readonly intlFormatter: Intl.NumberFormat

  constructor(options: DecimalNumberOptions = {}) {
    this.intlFormatter = new Intl.NumberFormat('es-CO', {
      minimumFractionDigits: options.minimumFractionDigits ?? 2,
      maximumFractionDigits: options.maximumFractionDigits ?? 2,
    })
  }

  format(value: number): string {
    return this.intlFormatter.format(value)
  }
}


export { FormatterContext, DecimalNumberFormatter }
export type { FormatterStrategy, DecimalNumberOptions }

export const decimalFormatter = new FormatterContext(new DecimalNumberFormatter())
