import { describe, expect, it } from 'vitest'
import { FILTROS_VAZIOS, aplicarFiltros, normalizar, ordenar, paginar } from '../src/lib/filters'
import { LANCAMENTOS } from './fixtures'

describe('aplicarFiltros', () => {
  it('sem filtros retorna todos os lançamentos', () => {
    expect(aplicarFiltros(LANCAMENTOS, FILTROS_VAZIOS)).toHaveLength(LANCAMENTOS.length)
  })

  it('busca ignora acentos e maiúsculas, em descrição e categoria', () => {
    const porDescricao = aplicarFiltros(LANCAMENTOS, { ...FILTROS_VAZIOS, busca: 'ELETRICA' })
    expect(porDescricao.map((l) => l.id)).toEqual(['f'])

    const porCategoria = aplicarFiltros(LANCAMENTOS, { ...FILTROS_VAZIOS, busca: 'balcao' })
    expect(porCategoria.map((l) => l.id)).toEqual(['a', 'e'])
  })

  it('combina tipo, categoria e busca', () => {
    expect(aplicarFiltros(LANCAMENTOS, { ...FILTROS_VAZIOS, tipo: 'despesa' })).toHaveLength(3)
    const r = aplicarFiltros(LANCAMENTOS, { busca: 'caixa', categoria: 'Vendas no balcão', tipo: 'receita' })
    expect(r.map((l) => l.id)).toEqual(['a', 'e'])
    expect(aplicarFiltros(LANCAMENTOS, { busca: 'caixa', categoria: '', tipo: 'despesa' })).toEqual([])
  })
})

describe('normalizar', () => {
  it('remove acentos e espaços nas pontas', () => {
    expect(normalizar('  Manutenção ÁGUA ')).toBe('manutencao agua')
  })
})

describe('ordenar', () => {
  it('ordena por valor e por data nas duas direções, sem mutar a entrada', () => {
    const copia = [...LANCAMENTOS]
    expect(ordenar(LANCAMENTOS, { campo: 'valor', direcao: 'desc' })[0]?.id).toBe('e')
    expect(ordenar(LANCAMENTOS, { campo: 'valor', direcao: 'asc' })[0]?.id).toBe('f')
    expect(ordenar(LANCAMENTOS, { campo: 'data', direcao: 'desc' }).map((l) => l.id)).toEqual([
      'f',
      'e',
      'd',
      'c',
      'b',
      'a',
    ])
    expect(LANCAMENTOS).toEqual(copia)
  })
})

describe('paginar', () => {
  const itens = Array.from({ length: 23 }, (_, i) => i + 1)

  it('fatia a página pedida e informa o intervalo exibido', () => {
    const p = paginar(itens, 3, 10)
    expect(p.itens).toEqual([21, 22, 23])
    expect(p).toMatchObject({ pagina: 3, totalPaginas: 3, total: 23, inicio: 21, fim: 23 })
  })

  it('limita páginas fora do intervalo e lida com lista vazia', () => {
    expect(paginar(itens, 99, 10).pagina).toBe(3)
    expect(paginar(itens, 0, 10).pagina).toBe(1)
    expect(paginar([], 1, 10)).toMatchObject({ itens: [], pagina: 1, totalPaginas: 1, total: 0, inicio: 0, fim: 0 })
  })
})
