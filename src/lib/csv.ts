import { formatDate } from './format'
import type { Lancamento } from './types'

/** Separador `;` e vírgula decimal: abre corretamente no Excel/LibreOffice em pt-BR. */
export const SEPARADOR = ';'

const CABECALHO = ['Data', 'Descrição', 'Categoria', 'Tipo', 'Valor (R$)']

/** Escapa um campo CSV (RFC 4180) e neutraliza injeção de fórmulas em planilhas. */
export function escaparCampo(valor: string): string {
  let texto = valor
  if (/^[=+\-@\t\r]/.test(texto)) texto = `'${texto}`
  if (/[";\n\r]/.test(texto)) {
    return `"${texto.replace(/"/g, '""')}"`
  }
  return texto
}

/** `1234.5` => `1234,50` (sem separador de milhar, para a planilha reconhecer como número). */
export function valorCSV(valor: number): string {
  return valor.toFixed(2).replace('.', ',')
}

export function gerarCSV(lancamentos: readonly Lancamento[]): string {
  const linhas = lancamentos.map((l) =>
    [
      formatDate(l.data),
      escaparCampo(l.descricao),
      escaparCampo(l.categoria),
      l.tipo === 'receita' ? 'Receita' : 'Despesa',
      valorCSV(l.tipo === 'despesa' ? -l.valor : l.valor),
    ].join(SEPARADOR),
  )
  return [CABECALHO.join(SEPARADOR), ...linhas].join('\r\n')
}

export function nomeArquivoCSV(agora: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `lancamentos-${agora.getFullYear()}-${p(agora.getMonth() + 1)}-${p(agora.getDate())}.csv`
}
