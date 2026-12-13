import { describe, expect, it } from 'vitest'
import {
  addMonths,
  agruparPorMes,
  calcularTotais,
  composicaoPorCategoria,
  indicadoresDoMes,
  margem,
  mesesDisponiveis,
  variacao,
} from '../src/lib/finance'
import { LANCAMENTOS } from './fixtures'

describe('calcularTotais', () => {
  it('soma receitas, despesas, saldo e ticket médio sem erro de ponto flutuante', () => {
    const fev = LANCAMENTOS.filter((l) => l.data.startsWith('2026-02'))
    const t = calcularTotais(fev)
    expect(t.receitas).toBe(1800.3)
    expect(t.despesas).toBe(860.3)
    expect(t.saldo).toBe(940)
    expect(t.qtdReceitas).toBe(2)
    expect(t.ticketMedio).toBe(900.15)
  })

  it('retorna zeros para lista vazia (ticket médio sem divisão por zero)', () => {
    expect(calcularTotais([])).toEqual({ receitas: 0, despesas: 0, saldo: 0, qtdReceitas: 0, ticketMedio: 0 })
  })
})

describe('addMonths', () => {
  it('avança e recua atravessando a virada do ano', () => {
    expect(addMonths('2026-12', 1)).toBe('2027-01')
    expect(addMonths('2026-01', -1)).toBe('2025-12')
    expect(addMonths('2026-03', -14)).toBe('2025-01')
    expect(addMonths('2026-05', 0)).toBe('2026-05')
  })
})

describe('variacao', () => {
  it('calcula variação relativa e retorna null sem base de comparação', () => {
    expect(variacao(150, 100)).toBeCloseTo(0.5)
    expect(variacao(50, 100)).toBeCloseTo(-0.5)
    expect(variacao(10, 0)).toBeNull()
  })

  it('usa o módulo da base quando o valor anterior é negativo', () => {
    // Saldo foi de -100 para +100: melhora de 200%.
    expect(variacao(100, -100)).toBeCloseTo(2)
  })
})

describe('agruparPorMes', () => {
  it('gera N meses consecutivos terminando no mês final, preenchendo meses vazios', () => {
    const resumo = agruparPorMes(LANCAMENTOS, '2026-03', 4)
    expect(resumo.map((r) => r.mes)).toEqual(['2025-12', '2026-01', '2026-02', '2026-03'])
    expect(resumo[0]).toEqual({ mes: '2025-12', receitas: 0, despesas: 0, saldo: 0 })
    expect(resumo[1]).toEqual({ mes: '2026-01', receitas: 1000, despesas: 400, saldo: 600 })
    expect(resumo[2]?.saldo).toBe(940)
  })

  it('ignora lançamentos fora da janela', () => {
    const resumo = agruparPorMes(LANCAMENTOS, '2026-01', 1)
    expect(resumo).toHaveLength(1)
    expect(resumo[0]?.receitas).toBe(1000)
  })
})

describe('indicadoresDoMes', () => {
  it('compara o mês com o anterior', () => {
    const k = indicadoresDoMes(LANCAMENTOS, '2026-02')
    expect(k.mesAnterior).toBe('2026-01')
    expect(k.atual.receitas).toBe(1800.3)
    expect(k.anterior.receitas).toBe(1000)
    expect(k.variacao.receitas).toBeCloseTo(0.8003)
    expect(k.variacao.despesas).toBeCloseTo(860.3 / 400 - 1)
    expect(k.variacao.ticketMedio).toBeCloseTo(-0.09985)
  })
})

describe('margem', () => {
  it('divide o saldo pelas receitas e retorna null sem receita', () => {
    expect(margem({ receitas: 1800.3, saldo: 940 })).toBeCloseTo(0.52214)
    expect(margem({ receitas: 0, saldo: -50 })).toBeNull()
  })
})

describe('composicaoPorCategoria', () => {
  it('agrupa o mês por categoria, ordena do maior para o menor e calcula a participação', () => {
    const c = composicaoPorCategoria(LANCAMENTOS, '2026-02')
    expect(c.receitas.map((l) => l.categoria)).toEqual(['Vendas no balcão', 'Encomendas'])
    expect(c.receitas[0]?.valor).toBe(1500.2)
    expect(c.receitas[0]?.participacao).toBeCloseTo(1500.2 / 1800.3)
    expect(c.despesas.map((l) => [l.categoria, l.valor])).toEqual([
      ['Aluguel', 650],
      ['Energia e água', 210.3],
    ])
    const soma = c.despesas.reduce((acc, l) => acc + l.participacao, 0)
    expect(soma).toBeCloseTo(1)
  })

  it('retorna listas vazias para mês sem lançamentos', () => {
    expect(composicaoPorCategoria(LANCAMENTOS, '2025-07')).toEqual({ receitas: [], despesas: [] })
  })
})

describe('mesesDisponiveis', () => {
  it('lista meses únicos do mais recente para o mais antigo', () => {
    expect(mesesDisponiveis(LANCAMENTOS)).toEqual(['2026-02', '2026-01'])
  })
})
