<script setup lang="ts">
import { computed } from 'vue'
import { margem, type IndicadoresMes } from '../lib/finance'
import { formatBRL, formatPercent, monthLabel } from '../lib/format'

const props = defineProps<{ indicadores: IndicadoresMes }>()

interface Indicador {
  titulo: string
  /** Valor principal; em `percentual` é uma fração (0.25 = 25%). */
  valor: number | null
  anterior: number | null
  variacao: number | null
  formato: 'moeda' | 'percentual'
  /** Quando `true`, aumento é ruim (ex.: despesas). */
  inverso?: boolean
  nota: string
}

const pct = new Intl.NumberFormat('pt-BR', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 })

const itens = computed<Indicador[]>(() => {
  const { atual, anterior, variacao } = props.indicadores
  const margemAtual = margem(atual)
  const margemAnterior = margem(anterior)
  return [
    {
      titulo: 'Receitas',
      valor: atual.receitas,
      anterior: anterior.receitas,
      variacao: variacao.receitas,
      formato: 'moeda',
      nota: `${atual.qtdReceitas} entradas`,
    },
    {
      titulo: 'Despesas',
      valor: atual.despesas,
      anterior: anterior.despesas,
      variacao: variacao.despesas,
      formato: 'moeda',
      inverso: true,
      nota: 'Saídas do mês',
    },
    {
      titulo: 'Saldo',
      valor: atual.saldo,
      anterior: anterior.saldo,
      variacao: variacao.saldo,
      formato: 'moeda',
      nota: 'Receitas − despesas',
    },
    {
      titulo: 'Margem',
      valor: margemAtual,
      anterior: margemAnterior,
      // Em margem a diferença é em pontos percentuais, não variação relativa.
      variacao: margemAtual !== null && margemAnterior !== null ? margemAtual - margemAnterior : null,
      formato: 'percentual',
      nota: 'Saldo ÷ receitas',
    },
    {
      titulo: 'Ticket médio',
      valor: atual.ticketMedio,
      anterior: anterior.ticketMedio,
      variacao: variacao.ticketMedio,
      formato: 'moeda',
      nota: `Média por entrada`,
    },
  ]
})

function tendencia(item: Indicador): 'up' | 'down' | 'flat' {
  if (item.variacao === null || Math.abs(item.variacao) < 0.0005) return 'flat'
  return item.variacao > 0 ? 'up' : 'down'
}

function classeVariacao(item: Indicador): string {
  const t = tendencia(item)
  if (t === 'flat') return 'neutro'
  const bom = (t === 'up') !== Boolean(item.inverso)
  return bom ? 'positivo' : 'negativo'
}

/** Separa o símbolo da moeda do número para dar pesos tipográficos diferentes. */
function partesMoeda(valor: number): { sinal: string; numero: string } {
  return { sinal: valor < 0 ? '−' : '', numero: formatBRL(Math.abs(valor)).replace(/^R\$\s?/, '') }
}

function textoVariacao(item: Indicador): string {
  if (item.formato === 'percentual') {
    if (item.variacao === null) return '—'
    const pp = (item.variacao * 100).toLocaleString('pt-BR', {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
      signDisplay: 'exceptZero',
    })
    return `${pp} p.p.`
  }
  return formatPercent(item.variacao)
}

function textoAnterior(item: Indicador): string {
  if (item.anterior === null) return '—'
  return item.formato === 'percentual' ? pct.format(item.anterior) : formatBRL(item.anterior)
}
</script>

<template>
  <section class="painel kpis" aria-label="Indicadores do mês">
    <article v-for="item in itens" :key="item.titulo" class="kpi">
      <h2 class="kpi__titulo">{{ item.titulo }}</h2>

      <p v-if="item.formato === 'moeda' && item.valor !== null" class="kpi__valor">
        <span class="kpi__moeda">{{ partesMoeda(item.valor).sinal }}R$</span>{{ partesMoeda(item.valor).numero }}
      </p>
      <p v-else class="kpi__valor">{{ item.valor === null ? '—' : pct.format(item.valor) }}</p>

      <p class="kpi__comparacao">
        <span class="kpi__variacao" :class="classeVariacao(item)">
          <svg v-if="tendencia(item) !== 'flat'" width="8" height="8" viewBox="0 0 8 8" aria-hidden="true">
            <path :d="tendencia(item) === 'up' ? 'M4 1l3.5 5h-7z' : 'M4 7L.5 2h7z'" fill="currentColor" />
          </svg>
          {{ textoVariacao(item) }}
        </span>
        <span class="kpi__anterior">{{ monthLabel(indicadores.mesAnterior) }}: {{ textoAnterior(item) }}</span>
      </p>
      <p class="kpi__nota">{{ item.nota }}</p>
    </article>
  </section>
</template>

<style scoped>
.kpis {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
}

.kpi {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 14px 18px 14px;
  border-left: 1px solid var(--border);
  min-width: 0;
}

.kpi:first-child {
  border-left: 0;
}

.kpi__titulo {
  margin: 0 0 4px;
  color: var(--text-2);
  font-size: 12.5px;
  font-weight: 500;
}

.kpi__valor {
  margin: 0;
  font-size: 24px;
  font-weight: 500;
  line-height: 1.2;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.kpi__moeda {
  margin-right: 4px;
  color: var(--muted);
  font-size: 15px;
  font-weight: 400;
  letter-spacing: 0;
}

.kpi__comparacao {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 2px 10px;
  margin: 6px 0 0;
  font-size: 12.5px;
  font-variant-numeric: tabular-nums;
}

.kpi__variacao {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-weight: 500;
}

.kpi__anterior {
  color: var(--muted);
}

.kpi__nota {
  margin: 0;
  color: var(--faint);
  font-size: 12px;
}

@media (max-width: 1180px) {
  .kpis {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .kpi:nth-child(3n + 1) {
    border-left: 0;
  }
  .kpi:nth-child(n + 4) {
    border-top: 1px solid var(--border);
  }
  .kpi:nth-child(5) {
    grid-column: span 2;
  }
}

@media (max-width: 640px) {
  .kpis {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .kpi {
    padding: 12px 14px;
  }
  .kpi:nth-child(n) {
    border-left: 1px solid var(--border);
    border-top: 1px solid var(--border);
  }
  .kpi:nth-child(odd) {
    border-left: 0;
  }
  .kpi:nth-child(-n + 2) {
    border-top: 0;
  }
  .kpi:nth-child(5) {
    grid-column: 1 / -1;
  }
  .kpi__valor {
    font-size: 20px;
  }
}
</style>
