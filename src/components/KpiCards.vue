<script setup lang="ts">
import { computed } from 'vue'
import type { IndicadoresMes } from '../lib/finance'
import { formatBRL, formatPercent, monthLabelLong } from '../lib/format'

const props = defineProps<{ indicadores: IndicadoresMes }>()

interface Card {
  titulo: string
  valor: number
  variacao: number | null
  /** Quando `true`, aumento é ruim (ex.: despesas). */
  inverso?: boolean
  dica: string
  destaque: 'receita' | 'despesa' | 'saldo' | 'ticket'
}

const cards = computed<Card[]>(() => {
  const { atual, variacao } = props.indicadores
  return [
    { titulo: 'Receitas', valor: atual.receitas, variacao: variacao.receitas, dica: 'Entradas do mês', destaque: 'receita' },
    {
      titulo: 'Despesas',
      valor: atual.despesas,
      variacao: variacao.despesas,
      inverso: true,
      dica: 'Saídas do mês',
      destaque: 'despesa',
    },
    { titulo: 'Saldo', valor: atual.saldo, variacao: variacao.saldo, dica: 'Receitas − despesas', destaque: 'saldo' },
    {
      titulo: 'Ticket médio',
      valor: atual.ticketMedio,
      variacao: variacao.ticketMedio,
      dica: `Média de ${atual.qtdReceitas} receitas no mês`,
      destaque: 'ticket',
    },
  ]
})

function tendencia(card: Card): 'up' | 'down' | 'flat' {
  if (card.variacao === null || card.variacao === 0) return 'flat'
  return card.variacao > 0 ? 'up' : 'down'
}

function classeVariacao(card: Card): string {
  const t = tendencia(card)
  if (t === 'flat') return 'neutro'
  const bom = (t === 'up') !== Boolean(card.inverso)
  return bom ? 'positivo' : 'negativo'
}
</script>

<template>
  <section class="kpis" aria-label="Indicadores do mês">
    <article v-for="card in cards" :key="card.titulo" class="card kpi" :class="`kpi--${card.destaque}`">
      <header class="kpi__titulo">{{ card.titulo }}</header>
      <p class="kpi__valor" :class="{ 'kpi__valor--negativo': card.valor < 0 }">{{ formatBRL(card.valor) }}</p>
      <p class="kpi__rodape">
        <span class="kpi__variacao" :class="classeVariacao(card)">
          <span aria-hidden="true">{{ tendencia(card) === 'up' ? '▲' : tendencia(card) === 'down' ? '▼' : '•' }}</span>
          {{ formatPercent(card.variacao) }}
        </span>
        <span class="kpi__dica">vs. {{ monthLabelLong(indicadores.mesAnterior) }}</span>
      </p>
      <p class="kpi__sub">{{ card.dica }}</p>
    </article>
  </section>
</template>

<style scoped>
.kpis {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--gap);
}

.kpi {
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.kpi::before {
  content: '';
  position: absolute;
  inset: 0 auto 0 0;
  width: 3px;
  background: var(--kpi-cor, var(--accent));
}

.kpi--receita {
  --kpi-cor: var(--green);
}
.kpi--despesa {
  --kpi-cor: var(--red);
}
.kpi--saldo {
  --kpi-cor: var(--accent);
}
.kpi--ticket {
  --kpi-cor: var(--amber);
}

.kpi__titulo {
  color: var(--muted);
  font-size: 0.8rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.kpi__valor {
  margin: 0;
  font-size: clamp(1.3rem, 2.2vw, 1.75rem);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.kpi__valor--negativo {
  color: var(--red);
}

.kpi__rodape {
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.85rem;
}

.kpi__variacao {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.1rem 0.45rem;
  border-radius: 999px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.positivo {
  color: var(--green);
  background: color-mix(in srgb, var(--green) 14%, transparent);
}
.negativo {
  color: var(--red);
  background: color-mix(in srgb, var(--red) 14%, transparent);
}
.neutro {
  color: var(--muted);
  background: var(--surface-2);
}

.kpi__dica,
.kpi__sub {
  color: var(--muted);
}

.kpi__sub {
  margin: 0;
  font-size: 0.8rem;
}

@media (max-width: 1024px) {
  .kpis {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 520px) {
  .kpis {
    grid-template-columns: 1fr;
  }
}
</style>
