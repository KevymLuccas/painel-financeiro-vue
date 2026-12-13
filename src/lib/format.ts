const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

const percent = new Intl.NumberFormat('pt-BR', {
  style: 'percent',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
  signDisplay: 'exceptZero',
})

const MESES_CURTOS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
const MESES_LONGOS = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
]

/** Formata um valor em reais, ex.: `R$ 1.234,56`. */
export function formatBRL(valor: number): string {
  // Normaliza o espaço não separável do Intl para um espaço comum.
  return brl.format(valor).replace(/ /g, ' ')
}

/** Formata uma variação (0.125 => `+12,5%`). `null` vira travessão. */
export function formatPercent(variacao: number | null): string {
  if (variacao === null || !Number.isFinite(variacao)) return '—'
  return percent.format(variacao).replace(/ /g, ' ')
}

/** `2026-03-07` => `07/03/2026` (sem passar por `Date`, evitando problemas de fuso). */
export function formatDate(iso: string): string {
  const [ano, mes, dia] = iso.split('-')
  return `${dia}/${mes}/${ano}`
}

/** Chave de mês `AAAA-MM` a partir de uma data ISO ou de um `Date`. */
export function monthKey(data: string | Date): string {
  if (typeof data === 'string') return data.slice(0, 7)
  const mes = String(data.getMonth() + 1).padStart(2, '0')
  return `${data.getFullYear()}-${mes}`
}

/** `2026-03` => `mar/26`. */
export function monthLabel(chave: string): string {
  const [ano, mes] = chave.split('-')
  return `${MESES_CURTOS[Number(mes) - 1]}/${ano?.slice(2)}`
}

/** `2026-03` => `março de 2026`. */
export function monthLabelLong(chave: string): string {
  const [ano, mes] = chave.split('-')
  return `${MESES_LONGOS[Number(mes) - 1]} de ${ano}`
}

/** Data de hoje no formato ISO local `AAAA-MM-DD`. */
export function todayISO(agora: Date = new Date()): string {
  const mes = String(agora.getMonth() + 1).padStart(2, '0')
  const dia = String(agora.getDate()).padStart(2, '0')
  return `${agora.getFullYear()}-${mes}-${dia}`
}
