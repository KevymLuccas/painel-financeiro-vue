import { addMonths, round2 } from './finance'
import type { Lancamento, Tipo } from './types'

/**
 * Gera dados FICTÍCIOS de uma pequena padaria ("Padaria Exemplo").
 * Os nomes de fornecedores e clientes são inventados.
 * O gerador é determinístico: mesma semente + mesmo mês final => mesmos dados.
 */

/** PRNG simples e determinístico (mulberry32). */
export function criarAleatorio(semente: number): () => number {
  let a = semente >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function diasNoMes(mes: string): number {
  const [a, m] = mes.split('-').map(Number) as [number, number]
  return new Date(Date.UTC(a, m, 0)).getUTCDate()
}

// Sazonalidade aproximada de uma padaria de bairro (dez/jun mais fortes).
const SAZONALIDADE = [0.92, 0.9, 0.97, 1.0, 1.02, 1.08, 1.04, 0.98, 0.99, 1.03, 1.06, 1.25]

const ENCOMENDAS = [
  'Encomenda de bolo de aniversário',
  'Encomenda de salgados para festa',
  'Encomenda de pães para café da manhã corporativo',
  'Encomenda de tortas doces',
  'Encomenda de kit lanche escolar',
]

const EVENTOS = ['Coffee break para evento', 'Buffet de confraternização', 'Mesa de frios para festa']

export interface OpcoesMock {
  /** Último mês gerado (`AAAA-MM`). */
  mesFinal: string
  /** Quantidade de meses gerados. Padrão: 12. */
  meses?: number
  semente?: number
}

export function gerarDadosExemplo({ mesFinal, meses = 12, semente = 2026 }: OpcoesMock): Lancamento[] {
  const lista: Lancamento[] = []

  for (let i = meses - 1; i >= 0; i--) {
    const mes = addMonths(mesFinal, -i)
    const rnd = criarAleatorio(semente * 1000 + Number(mes.replace('-', '')))
    const entre = (min: number, max: number) => round2(min + rnd() * (max - min))
    const diaMax = diasNoMes(mes)
    const fator = SAZONALIDADE[Number(mes.slice(5)) - 1] ?? 1
    let seq = 0

    const add = (dia: number, descricao: string, categoria: string, tipo: Tipo, valor: number) => {
      const d = String(Math.min(Math.max(1, dia), diaMax)).padStart(2, '0')
      seq++
      lista.push({
        id: `exemplo-${mes}-${String(seq).padStart(2, '0')}`,
        data: `${mes}-${d}`,
        descricao,
        categoria,
        tipo,
        valor: round2(valor),
      })
    }

    // Receitas
    for (let s = 0; s < 4; s++) {
      add(7 + s * 7, `Fechamento do caixa — semana ${s + 1}`, 'Vendas no balcão', 'receita', entre(9000, 13500) * fator)
    }
    const qtdEncomendas = 2 + Math.floor(rnd() * 3)
    for (let e = 0; e < qtdEncomendas; e++) {
      const desc = ENCOMENDAS[Math.floor(rnd() * ENCOMENDAS.length)] ?? ENCOMENDAS[0]!
      add(1 + Math.floor(rnd() * diaMax), desc, 'Encomendas', 'receita', entre(280, 2400))
    }
    add(15, 'Repasse do app de delivery — 1ª quinzena', 'Delivery', 'receita', entre(1600, 3800) * fator)
    add(diaMax, 'Repasse do app de delivery — 2ª quinzena', 'Delivery', 'receita', entre(1600, 3800) * fator)
    if (rnd() > 0.35) {
      const desc = EVENTOS[Math.floor(rnd() * EVENTOS.length)] ?? EVENTOS[0]!
      add(1 + Math.floor(rnd() * diaMax), desc, 'Eventos e buffet', 'receita', entre(1200, 5200))
    }

    // Despesas
    add(5, 'Aluguel do ponto comercial', 'Aluguel', 'despesa', 6500)
    add(5, 'Folha de pagamento da equipe', 'Folha de pagamento', 'despesa', entre(17500, 18900))
    add(20, 'Adiantamento quinzenal da equipe', 'Folha de pagamento', 'despesa', entre(6800, 7400))
    add(3, 'Farinha de trigo — Moinho Exemplo', 'Insumos', 'despesa', entre(4200, 6100) * fator)
    add(12, 'Laticínios e ovos — Distribuidora Exemplo', 'Insumos', 'despesa', entre(2600, 4100) * fator)
    add(22, 'Embalagens e descartáveis — Embalagens Modelo', 'Insumos', 'despesa', entre(700, 1500))
    add(10, 'Conta de energia elétrica', 'Energia e água', 'despesa', entre(2100, 3300))
    add(10, 'Conta de água e esgoto', 'Energia e água', 'despesa', entre(380, 720))
    add(20, 'DAS — Simples Nacional', 'Impostos', 'despesa', entre(2600, 3600) * fator)
    if (rnd() > 0.4) add(1 + Math.floor(rnd() * diaMax), 'Impulsionamento em redes sociais', 'Marketing', 'despesa', entre(250, 900))
    if (rnd() > 0.6) add(1 + Math.floor(rnd() * diaMax), 'Manutenção preventiva do forno', 'Manutenção', 'despesa', entre(450, 1800))
  }

  return lista.sort((a, b) => a.data.localeCompare(b.data) || a.id.localeCompare(b.id))
}
