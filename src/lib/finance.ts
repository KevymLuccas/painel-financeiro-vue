import { monthKey } from './format'
import type { Lancamento } from './types'

export interface Totais {
  receitas: number
  despesas: number
  saldo: number
  qtdReceitas: number
  ticketMedio: number
}

export interface ResumoMensal {
  mes: string
  receitas: number
  despesas: number
  saldo: number
}

export interface Variacoes {
  receitas: number | null
  despesas: number | null
  saldo: number | null
  ticketMedio: number | null
}

export interface IndicadoresMes {
  mes: string
  mesAnterior: string
  atual: Totais
  anterior: Totais
  variacao: Variacoes
}

/** Arredonda para centavos, evitando resíduos de ponto flutuante. */
export function round2(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100
}

/** Soma os lançamentos trabalhando em centavos inteiros. */
export function calcularTotais(lancamentos: readonly Lancamento[]): Totais {
  let receitasCent = 0
  let despesasCent = 0
  let qtdReceitas = 0

  for (const l of lancamentos) {
    const cent = Math.round(l.valor * 100)
    if (l.tipo === 'receita') {
      receitasCent += cent
      qtdReceitas++
    } else {
      despesasCent += cent
    }
  }

  const receitas = receitasCent / 100
  const despesas = despesasCent / 100
  return {
    receitas,
    despesas,
    saldo: (receitasCent - despesasCent) / 100,
    qtdReceitas,
    ticketMedio: qtdReceitas > 0 ? round2(receitas / qtdReceitas) : 0,
  }
}

/** Soma `n` meses a uma chave `AAAA-MM` (n pode ser negativo). */
export function addMonths(chave: string, n: number): string {
  const [ano, mes] = chave.split('-').map(Number) as [number, number]
  const total = ano * 12 + (mes - 1) + n
  const novoAno = Math.floor(total / 12)
  const novoMes = (total % 12) + 1
  return `${novoAno}-${String(novoMes).padStart(2, '0')}`
}

/** Variação relativa entre dois valores. Retorna `null` quando não há base de comparação. */
export function variacao(atual: number, anterior: number): number | null {
  if (anterior === 0) return null
  return (atual - anterior) / Math.abs(anterior)
}

export function filtrarPorMes(lancamentos: readonly Lancamento[], mes: string): Lancamento[] {
  return lancamentos.filter((l) => monthKey(l.data) === mes)
}

/**
 * Agrupa receitas e despesas por mês, retornando sempre `quantidade` meses
 * consecutivos terminando em `mesFinal` (meses sem lançamentos vêm zerados).
 */
export function agruparPorMes(
  lancamentos: readonly Lancamento[],
  mesFinal: string,
  quantidade = 12,
): ResumoMensal[] {
  const meses = Array.from({ length: quantidade }, (_, i) => addMonths(mesFinal, i - quantidade + 1))
  const porMes = new Map<string, Lancamento[]>(meses.map((m) => [m, []]))

  for (const l of lancamentos) {
    porMes.get(monthKey(l.data))?.push(l)
  }

  return meses.map((mes) => {
    const t = calcularTotais(porMes.get(mes) ?? [])
    return { mes, receitas: t.receitas, despesas: t.despesas, saldo: t.saldo }
  })
}

/** Indicadores (KPIs) do mês com variação em relação ao mês anterior. */
export function indicadoresDoMes(lancamentos: readonly Lancamento[], mes: string): IndicadoresMes {
  const mesAnterior = addMonths(mes, -1)
  const atual = calcularTotais(filtrarPorMes(lancamentos, mes))
  const anterior = calcularTotais(filtrarPorMes(lancamentos, mesAnterior))
  return {
    mes,
    mesAnterior,
    atual,
    anterior,
    variacao: {
      receitas: variacao(atual.receitas, anterior.receitas),
      despesas: variacao(atual.despesas, anterior.despesas),
      saldo: variacao(atual.saldo, anterior.saldo),
      ticketMedio: variacao(atual.ticketMedio, anterior.ticketMedio),
    },
  }
}

/** Margem do resultado sobre as receitas (0.25 = 25%). `null` quando não há receita. */
export function margem(totais: Pick<Totais, 'receitas' | 'saldo'>): number | null {
  if (totais.receitas === 0) return null
  return totais.saldo / totais.receitas
}

export interface LinhaCategoria {
  categoria: string
  valor: number
  /** Participação no total do próprio tipo (0 a 1). */
  participacao: number
}

export interface ComposicaoMes {
  receitas: LinhaCategoria[]
  despesas: LinhaCategoria[]
}

/**
 * Receitas e despesas do mês agrupadas por categoria, da maior para a menor,
 * com a participação de cada uma no total do seu tipo.
 */
export function composicaoPorCategoria(lancamentos: readonly Lancamento[], mes: string): ComposicaoMes {
  const somas = { receita: new Map<string, number>(), despesa: new Map<string, number>() }
  const totais = { receita: 0, despesa: 0 }

  for (const l of filtrarPorMes(lancamentos, mes)) {
    const cent = Math.round(l.valor * 100)
    const mapa = somas[l.tipo]
    mapa.set(l.categoria, (mapa.get(l.categoria) ?? 0) + cent)
    totais[l.tipo] += cent
  }

  const linhas = (tipo: 'receita' | 'despesa'): LinhaCategoria[] =>
    [...somas[tipo]]
      .map(([categoria, cent]) => ({
        categoria,
        valor: cent / 100,
        participacao: totais[tipo] > 0 ? cent / totais[tipo] : 0,
      }))
      .sort((a, b) => b.valor - a.valor || a.categoria.localeCompare(b.categoria, 'pt-BR'))

  return { receitas: linhas('receita'), despesas: linhas('despesa') }
}

/** Meses (AAAA-MM) que possuem lançamentos, do mais recente para o mais antigo. */
export function mesesDisponiveis(lancamentos: readonly Lancamento[]): string[] {
  return [...new Set(lancamentos.map((l) => monthKey(l.data)))].sort().reverse()
}
