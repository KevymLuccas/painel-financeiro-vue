import { describe, expect, it } from 'vitest'
import { parseValorBR, validarLancamento, type FormularioLancamento } from '../src/lib/validation'

const valido: FormularioLancamento = {
  data: '2026-03-10',
  descricao: '  Encomenda de bolo  ',
  categoria: 'Encomendas',
  tipo: 'receita',
  valor: '1.250,90',
}

describe('parseValorBR', () => {
  it('aceita formatos brasileiros e com ponto decimal', () => {
    expect(parseValorBR('1.250,90')).toBe(1250.9)
    expect(parseValorBR('R$ 99,5')).toBe(99.5)
    expect(parseValorBR('1250.90')).toBe(1250.9)
    expect(parseValorBR('300')).toBe(300)
    expect(parseValorBR('1.250')).toBe(1250)
  })

  it('rejeita textos inválidos', () => {
    expect(parseValorBR('')).toBeNaN()
    expect(parseValorBR('abc')).toBeNaN()
    expect(parseValorBR('12,345')).toBeNaN()
    expect(parseValorBR('-10')).toBeNaN()
  })
})

describe('validarLancamento', () => {
  it('aceita um formulário válido e normaliza os dados', () => {
    const r = validarLancamento(valido)
    expect(r).toEqual({
      ok: true,
      lancamento: {
        data: '2026-03-10',
        descricao: 'Encomenda de bolo',
        categoria: 'Encomendas',
        tipo: 'receita',
        valor: 1250.9,
      },
    })
  })

  it('aponta erro em cada campo inválido', () => {
    const r = validarLancamento({ data: '2026-02-30', descricao: 'ab', categoria: '', tipo: '', valor: '0' })
    expect(r.ok).toBe(false)
    if (!r.ok) {
      expect(Object.keys(r.erros).sort()).toEqual(['categoria', 'data', 'descricao', 'tipo', 'valor'])
    }
  })

  it('rejeita categoria incompatível com o tipo', () => {
    const r = validarLancamento({ ...valido, tipo: 'despesa' })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.erros.categoria).toMatch(/não corresponde/)
  })
})
