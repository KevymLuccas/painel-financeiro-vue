export type Tipo = 'receita' | 'despesa'

export interface Lancamento {
  id: string
  /** Data no formato ISO `AAAA-MM-DD`. */
  data: string
  descricao: string
  categoria: string
  tipo: Tipo
  /** Valor positivo em reais (o sinal vem do `tipo`). */
  valor: number
}

export type NovoLancamento = Omit<Lancamento, 'id'>

export const CATEGORIAS: Record<Tipo, readonly string[]> = {
  receita: ['Vendas no balcão', 'Encomendas', 'Delivery', 'Eventos e buffet'],
  despesa: [
    'Insumos',
    'Aluguel',
    'Folha de pagamento',
    'Energia e água',
    'Marketing',
    'Manutenção',
    'Impostos',
  ],
}

export const TODAS_CATEGORIAS: readonly string[] = [...CATEGORIAS.receita, ...CATEGORIAS.despesa]
