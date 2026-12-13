import type { Lancamento, Tipo } from './types'

export interface Filtros {
  busca: string
  categoria: string
  tipo: Tipo | ''
}

export type CampoOrdenacao = 'data' | 'valor'
export type Direcao = 'asc' | 'desc'

export interface Ordenacao {
  campo: CampoOrdenacao
  direcao: Direcao
}

export interface Pagina<T> {
  itens: T[]
  pagina: number
  totalPaginas: number
  total: number
  inicio: number
  fim: number
}

export const FILTROS_VAZIOS: Filtros = { busca: '', categoria: '', tipo: '' }

/** Remove acentos e normaliza caixa para busca. */
export function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
}

export function aplicarFiltros(lancamentos: readonly Lancamento[], filtros: Filtros): Lancamento[] {
  const termo = normalizar(filtros.busca)
  return lancamentos.filter((l) => {
    if (filtros.tipo && l.tipo !== filtros.tipo) return false
    if (filtros.categoria && l.categoria !== filtros.categoria) return false
    if (termo) {
      const alvo = normalizar(`${l.descricao} ${l.categoria}`)
      if (!alvo.includes(termo)) return false
    }
    return true
  })
}

/** Ordena sem mutar a lista original. Empates são resolvidos por data e id para estabilidade. */
export function ordenar(lancamentos: readonly Lancamento[], ordem: Ordenacao): Lancamento[] {
  const fator = ordem.direcao === 'asc' ? 1 : -1
  return [...lancamentos].sort((a, b) => {
    let cmp = ordem.campo === 'valor' ? a.valor - b.valor : a.data.localeCompare(b.data)
    if (cmp === 0) cmp = a.data.localeCompare(b.data) || a.id.localeCompare(b.id)
    return cmp * fator
  })
}

export function paginar<T>(itens: readonly T[], pagina: number, porPagina: number): Pagina<T> {
  const total = itens.length
  const totalPaginas = Math.max(1, Math.ceil(total / porPagina))
  const atual = Math.min(Math.max(1, Math.floor(pagina) || 1), totalPaginas)
  const inicio = (atual - 1) * porPagina
  const fatia = itens.slice(inicio, inicio + porPagina)
  return {
    itens: fatia,
    pagina: atual,
    totalPaginas,
    total,
    inicio: total === 0 ? 0 : inicio + 1,
    fim: inicio + fatia.length,
  }
}
