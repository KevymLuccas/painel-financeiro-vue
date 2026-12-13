import { CATEGORIAS, type NovoLancamento, type Tipo } from './types'

export interface FormularioLancamento {
  data: string
  descricao: string
  categoria: string
  tipo: Tipo | ''
  /** Texto digitado pelo usuário, aceita `1.234,56`, `1234,56` ou `1234.56`. */
  valor: string
}

export type ErrosFormulario = Partial<Record<keyof FormularioLancamento, string>>

export type ResultadoValidacao =
  | { ok: true; lancamento: NovoLancamento }
  | { ok: false; erros: ErrosFormulario }

export const VALOR_MAXIMO = 10_000_000

/** Converte texto em número no padrão brasileiro. Retorna `NaN` se inválido. */
export function parseValorBR(texto: string): number {
  const limpo = texto.replace(/[R$\s]/g, '')
  if (!limpo) return Number.NaN
  let normalizado = limpo
  if (limpo.includes(',')) {
    // "1.234,56" => "1234.56"
    normalizado = limpo.replace(/\./g, '').replace(',', '.')
  } else if (/^\d{1,3}(\.\d{3})+$/.test(limpo)) {
    // "1.250" => milhar, não decimal
    normalizado = limpo.replace(/\./g, '')
  }
  if (!/^\d+(\.\d{1,2})?$/.test(normalizado)) return Number.NaN
  return Number(normalizado)
}

function dataValida(iso: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false
  const [a, m, d] = iso.split('-').map(Number) as [number, number, number]
  const dt = new Date(Date.UTC(a, m - 1, d))
  return dt.getUTCFullYear() === a && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d && a >= 2000
}

export function validarLancamento(form: FormularioLancamento): ResultadoValidacao {
  const erros: ErrosFormulario = {}
  const descricao = form.descricao.trim()

  if (!dataValida(form.data)) erros.data = 'Informe uma data válida.'

  if (descricao.length < 3) erros.descricao = 'A descrição precisa ter pelo menos 3 caracteres.'
  else if (descricao.length > 80) erros.descricao = 'Use no máximo 80 caracteres.'

  if (form.tipo !== 'receita' && form.tipo !== 'despesa') erros.tipo = 'Escolha receita ou despesa.'

  if (!form.categoria) erros.categoria = 'Escolha uma categoria.'
  else if (form.tipo && !CATEGORIAS[form.tipo].includes(form.categoria)) {
    erros.categoria = 'Categoria não corresponde ao tipo escolhido.'
  }

  const valor = parseValorBR(form.valor)
  if (Number.isNaN(valor)) erros.valor = 'Informe um valor numérico, ex.: 1.250,90.'
  else if (valor <= 0) erros.valor = 'O valor deve ser maior que zero.'
  else if (valor > VALOR_MAXIMO) erros.valor = 'Valor acima do limite permitido.'

  if (Object.keys(erros).length > 0) return { ok: false, erros }

  return {
    ok: true,
    lancamento: {
      data: form.data,
      descricao,
      categoria: form.categoria,
      tipo: form.tipo as Tipo,
      valor,
    },
  }
}
