export type FormErros = { [index: string]: string }

export const hasErrors = (errors: FormErros) => Object.keys(errors).length > 0