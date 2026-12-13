import { describe, expect, it } from 'vitest'
import { escaparCampo, gerarCSV, nomeArquivoCSV, valorCSV } from '../src/lib/csv'
import { LANCAMENTOS } from './fixtures'

describe('gerarCSV', () => {
  it('gera cabeçalho e linhas com separador ";" e vírgula decimal', () => {
    const csv = gerarCSV(LANCAMENTOS.slice(0, 2))
    const linhas = csv.split('\r\n')
    expect(linhas).toEqual([
      'Data;Descrição;Categoria;Tipo;Valor (R$)',
      '10/01/2026;Fechamento do caixa;Vendas no balcão;Receita;1000,00',
      '15/01/2026;Farinha de trigo;Insumos;Despesa;-400,00',
    ])
  })

  it('retorna só o cabeçalho quando não há lançamentos', () => {
    expect(gerarCSV([])).toBe('Data;Descrição;Categoria;Tipo;Valor (R$)')
  })
})

describe('escaparCampo', () => {
  it('envolve em aspas campos com separador, aspas ou quebra de linha', () => {
    expect(escaparCampo('Pão; leite')).toBe('"Pão; leite"')
    expect(escaparCampo('Bolo "especial"')).toBe('"Bolo ""especial"""')
    expect(escaparCampo('linha 1\nlinha 2')).toBe('"linha 1\nlinha 2"')
    expect(escaparCampo('Simples')).toBe('Simples')
  })

  it('neutraliza injeção de fórmula em planilhas', () => {
    expect(escaparCampo('=SOMA(A1:A2)')).toBe("'=SOMA(A1:A2)")
    expect(escaparCampo('@cmd')).toBe("'@cmd")
  })
})

describe('valorCSV / nomeArquivoCSV', () => {
  it('formata valores com duas casas e vírgula', () => {
    expect(valorCSV(1234.5)).toBe('1234,50')
    expect(valorCSV(0.1 + 0.2)).toBe('0,30')
  })

  it('gera nome de arquivo com a data', () => {
    expect(nomeArquivoCSV(new Date(2026, 2, 7))).toBe('lancamentos-2026-03-07.csv')
  })
})
