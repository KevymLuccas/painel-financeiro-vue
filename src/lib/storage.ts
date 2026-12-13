import type { Lancamento } from './types'

export const STORAGE_KEY = 'painel-financeiro-vue:lancamentos:v1'

/** Subconjunto de `Storage` — permite testar com um objeto em memória. */
export interface ArmazenamentoChaveValor {
  getItem(chave: string): string | null
  setItem(chave: string, valor: string): void
  removeItem(chave: string): void
}

export function ehLancamento(x: unknown): x is Lancamento {
  if (typeof x !== 'object' || x === null) return false
  const l = x as Record<string, unknown>
  return (
    typeof l.id === 'string' &&
    typeof l.data === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(l.data) &&
    typeof l.descricao === 'string' &&
    typeof l.categoria === 'string' &&
    (l.tipo === 'receita' || l.tipo === 'despesa') &&
    typeof l.valor === 'number' &&
    Number.isFinite(l.valor) &&
    l.valor >= 0
  )
}

/**
 * Lê os lançamentos salvos. Retorna `null` quando não há nada salvo
 * ou quando o conteúdo está corrompido (o app então usa os dados de exemplo).
 */
export function carregarLancamentos(storage: ArmazenamentoChaveValor): Lancamento[] | null {
  try {
    const bruto = storage.getItem(STORAGE_KEY)
    if (bruto === null) return null
    const dados: unknown = JSON.parse(bruto)
    if (!Array.isArray(dados)) return null
    return dados.filter(ehLancamento)
  } catch {
    return null
  }
}

export function salvarLancamentos(storage: ArmazenamentoChaveValor, lancamentos: readonly Lancamento[]): boolean {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(lancamentos))
    return true
  } catch {
    return false
  }
}

export function limparLancamentos(storage: ArmazenamentoChaveValor): void {
  try {
    storage.removeItem(STORAGE_KEY)
  } catch {
    /* armazenamento indisponível: nada a fazer */
  }
}

export function gerarId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}
