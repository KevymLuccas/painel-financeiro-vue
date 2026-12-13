<script setup lang="ts">
import { computed } from 'vue'
import { Bar } from 'vue-chartjs'
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
  type ChartData,
  type ChartOptions,
} from 'chart.js'
import type { ResumoMensal } from '../lib/finance'
import { formatBRL, monthLabel } from '../lib/format'

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend)

const props = defineProps<{ resumo: ResumoMensal[] }>()

const compacto = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  notation: 'compact',
  maximumFractionDigits: 1,
})

const periodo = computed(() => {
  const primeiro = props.resumo[0]
  const ultimo = props.resumo[props.resumo.length - 1]
  if (!primeiro || !ultimo) return ''
  return `${props.resumo.length} meses · ${monthLabel(primeiro.mes)} a ${monthLabel(ultimo.mes)}`
})

const totalAno = computed(() =>
  props.resumo.reduce(
    (acc, m) => ({ receitas: acc.receitas + m.receitas, despesas: acc.despesas + m.despesas }),
    { receitas: 0, despesas: 0 },
  ),
)

const data = computed<ChartData<'bar'>>(() => ({
  labels: props.resumo.map((m) => monthLabel(m.mes)),
  datasets: [
    {
      label: 'Receitas',
      data: props.resumo.map((m) => m.receitas),
      backgroundColor: '#34d399',
      borderRadius: 6,
      maxBarThickness: 22,
    },
    {
      label: 'Despesas',
      data: props.resumo.map((m) => m.despesas),
      backgroundColor: '#f87171',
      borderRadius: 6,
      maxBarThickness: 22,
    },
  ],
}))

const options: ChartOptions<'bar'> = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: { mode: 'index', intersect: false },
  plugins: {
    legend: {
      position: 'bottom',
      labels: { color: '#cbd5e1', usePointStyle: true, pointStyle: 'rectRounded', padding: 16 },
    },
    tooltip: {
      backgroundColor: '#0b1020',
      borderColor: '#2a3550',
      borderWidth: 1,
      padding: 10,
      callbacks: {
        label: (ctx) => ` ${ctx.dataset.label}: ${formatBRL(Number(ctx.parsed.y))}`,
        footer: (itens) => {
          const receita = Number(itens[0]?.parsed.y ?? 0)
          const despesa = Number(itens[1]?.parsed.y ?? 0)
          return `Saldo: ${formatBRL(receita - despesa)}`
        },
      },
    },
  },
  scales: {
    x: { grid: { display: false }, ticks: { color: '#94a3b8' } },
    y: {
      beginAtZero: true,
      grid: { color: 'rgba(148, 163, 184, 0.12)' },
      border: { display: false },
      ticks: { color: '#94a3b8', callback: (v) => compacto.format(Number(v)) },
    },
  },
}
</script>

<template>
  <section class="card grafico" aria-labelledby="titulo-grafico">
    <header class="card__header">
      <div>
        <h2 id="titulo-grafico" class="card__title">Receitas x despesas</h2>
        <p class="card__subtitle">{{ periodo }}</p>
      </div>
      <dl class="grafico__totais">
        <div>
          <dt>Receitas</dt>
          <dd class="texto-receita">{{ formatBRL(totalAno.receitas) }}</dd>
        </div>
        <div>
          <dt>Despesas</dt>
          <dd class="texto-despesa">{{ formatBRL(totalAno.despesas) }}</dd>
        </div>
      </dl>
    </header>
    <div class="grafico__area">
      <Bar :data="data" :options="options" aria-label="Gráfico de barras de receitas e despesas mensais" role="img" />
    </div>
  </section>
</template>

<style scoped>
.grafico {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.grafico__area {
  position: relative;
  height: 320px;
  margin-top: 0.5rem;
}

.grafico__totais {
  display: flex;
  gap: 1.25rem;
  margin: 0;
  text-align: right;
}

.grafico__totais dt {
  font-size: 0.75rem;
  color: var(--muted);
}

.grafico__totais dd {
  margin: 0;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

@media (max-width: 520px) {
  .grafico__area {
    height: 260px;
  }
  .grafico__totais {
    text-align: left;
  }
}
</style>
