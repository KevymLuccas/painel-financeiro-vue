import type { Lancamento } from '../src/lib/types'

export const LANCAMENTOS: Lancamento[] = [
  { id: 'a', data: '2026-01-10', descricao: 'Fechamento do caixa', categoria: 'Vendas no balcão', tipo: 'receita', valor: 1000 },
  { id: 'b', data: '2026-01-15', descricao: 'Farinha de trigo', categoria: 'Insumos', tipo: 'despesa', valor: 400 },
  { id: 'c', data: '2026-02-03', descricao: 'Encomenda de bolo', categoria: 'Encomendas', tipo: 'receita', valor: 300.1 },
  { id: 'd', data: '2026-02-05', descricao: 'Aluguel do ponto', categoria: 'Aluguel', tipo: 'despesa', valor: 650 },
  { id: 'e', data: '2026-02-20', descricao: 'Fechamento do caixa', categoria: 'Vendas no balcão', tipo: 'receita', valor: 1500.2 },
  { id: 'f', data: '2026-02-28', descricao: 'Conta de energia elétrica', categoria: 'Energia e água', tipo: 'despesa', valor: 210.3 },
]
