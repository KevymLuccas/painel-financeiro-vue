import { describe, expect, it } from 'vitest'
import { agruparPorMes } from '../src/lib/finance'
import { gerarDadosExemplo } from '../src/lib/mockData'
import { STORAGE_KEY, carregarLancamentos, ehLancamento, salvarLancamentos, type ArmazenamentoChaveValor } from '../src/lib/storage'
import { CATEGORIAS } from '../src/lib/types'
import { LANCAMENTOS } from './fixtures'

function memoria(): ArmazenamentoChaveValor & { dados: Map<string, string> } {
  const dados = new Map<string, string>()
  return {
    dados,
    getItem: (k) => dados.get(k) ?? null,
    setItem: (k, v) => void dados.set(k, v),
    removeItem: (k) => void dados.delete(k),
  }
}

describe('gerarDadosExemplo', () => {
  const dados = gerarDadosExemplo({ mesFinal: '2026-12' })

  it('é determinístico e cobre 12 meses', () => {
    expect(gerarDadosExemplo({ mesFinal: '2026-12' })).toEqual(dados)
    const resumo = agruparPorMes(dados, '2026-12', 12)
    expect(resumo[0]?.mes).toBe('2026-01')
    expect(resumo.every((m) => m.receitas > 0 && m.despesas > 0)).toBe(true)
  })

  it('gera lançamentos válidos, com ids únicos e categorias coerentes com o tipo', () => {
    expect(dados.every(ehLancamento)).toBe(true)
    expect(new Set(dados.map((l) => l.id)).size).toBe(dados.length)
    expect(dados.every((l) => CATEGORIAS[l.tipo].includes(l.categoria))).toBe(true)
  })
})

describe('storage', () => {
  it('salva e carrega os lançamentos', () => {
    const s = memoria()
    expect(carregarLancamentos(s)).toBeNull()
    expect(salvarLancamentos(s, LANCAMENTOS)).toBe(true)
    expect(carregarLancamentos(s)).toEqual(LANCAMENTOS)
  })

  it('ignora conteúdo corrompido e descarta itens inválidos', () => {
    const s = memoria()
    s.setItem(STORAGE_KEY, '{não é json')
    expect(carregarLancamentos(s)).toBeNull()

    s.setItem(STORAGE_KEY, JSON.stringify([LANCAMENTOS[0], { id: 1, valor: 'x' }]))
    expect(carregarLancamentos(s)).toEqual([LANCAMENTOS[0]])
  })

  it('retorna false quando o armazenamento falha (ex.: cota excedida)', () => {
    const s = memoria()
    s.setItem = () => {
      throw new Error('QuotaExceededError')
    }
    expect(salvarLancamentos(s, LANCAMENTOS)).toBe(false)
  })
})
