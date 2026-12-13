import { describe, expect, it } from 'vitest'
import { formatBRL, formatDate, formatPercent, monthKey, monthLabel, monthLabelLong, todayISO } from '../src/lib/format'

describe('formatação pt-BR', () => {
  it('formata moeda em reais', () => {
    expect(formatBRL(1234.56)).toBe('R$ 1.234,56')
    expect(formatBRL(0)).toBe('R$ 0,00')
    expect(formatBRL(-50)).toBe('-R$ 50,00')
  })

  it('formata variação percentual com sinal', () => {
    expect(formatPercent(0.125)).toBe('+12,5%')
    expect(formatPercent(-0.05)).toBe('-5,0%')
    expect(formatPercent(null)).toBe('—')
  })

  it('formata datas e meses sem depender do fuso horário', () => {
    expect(formatDate('2026-03-07')).toBe('07/03/2026')
    expect(monthKey('2026-03-07')).toBe('2026-03')
    expect(monthKey(new Date(2026, 11, 31))).toBe('2026-12')
    expect(monthLabel('2026-03')).toBe('mar/26')
    expect(monthLabelLong('2026-12')).toBe('dezembro de 2026')
    expect(todayISO(new Date(2026, 0, 5))).toBe('2026-01-05')
  })
})
