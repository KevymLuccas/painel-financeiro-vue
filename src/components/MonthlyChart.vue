<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Bar } from 'vue-chartjs'
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  LinearScale,
  Tooltip,
  type ChartData,
  type ChartOptions,
} from 'chart.js'
import type { ResumoMensal } from '../lib/finance'
import { formatBRL, monthLabel } from '../lib/format'

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip)

const props = defineProps<{ resumo: ResumoMensal[] }>()

const CORES = {
  receita: '#2b4a8b',
  receitaAnterior: '#9aa8c8',
  despesa: '#a8a69c',
  despesaAnterior: '#d8d6ce',
  grade: '#eeede8',
  eixo: '#8a897f',
  texto: '#1b1b18',
}

const FONTE = "'IBM Plex Sans', system-ui, -apple-system, 'Segoe UI', sans-serif"

ChartJS.defaults.font.family = FONTE

// O canvas não redesenha sozinho quando a fonte da página termina de carregar.
const versao = ref(0)
onMounted(() => {
  if (!document.fonts) return
  Promise.all([document.fonts.load("400 11px 'IBM Plex Sans'"), document.fonts.load("600 12px 'IBM Plex Sans'")])
    .then(() => versao.value++)
    .catch(() => undefined)
})

const compacto = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 0 })

const periodo = computed(() => {
  const primeiro = props.resumo[0]
  const ultimo = props.resumo[props.resumo.length - 1]
  if (!primeiro || !ultimo) return ''
  return `${monthLabel(primeiro.mes)} a ${monthLabel(ultimo.mes)}`
})

const totais = computed(() => {
  const t = props.resumo.reduce(
    (acc, m) => ({ receitas: acc.receitas + m.receitas, despesas: acc.despesas + m.despesas }),
    { receitas: 0, despesas: 0 },
  )
  return { ...t, saldo: t.receitas - t.despesas }
})

/** O mês de referência (última barra) fica em tom cheio; os anteriores, atenuados. */
const ultimo = computed(() => props.resumo.length - 1)
const tom = (atual: string, anterior: string) => props.resumo.map((_, i) => (i === ultimo.value ? atual : anterior))

const data = computed<ChartData<'bar'>>(() => ({
  labels: props.resumo.map((m) => monthLabel(m.mes)),
  datasets: [
    {
      label: 'Receitas',
      data: props.resumo.map((m) => m.receitas),
      backgroundColor: tom(CORES.receita, CORES.receitaAnterior),
      borderRadius: 1,
      maxBarThickness: 16,
      categoryPercentage: 0.62,
      barPercentage: 0.88,
    },
    {
      label: 'Despesas',
      data: props.resumo.map((m) => m.despesas),
      backgroundColor: tom(CORES.despesa, CORES.despesaAnterior),
      borderRadius: 1,
      maxBarThickness: 16,
      categoryPercentage: 0.62,
      barPercentage: 0.88,
    },
  ],
}))

const options: ChartOptions<'bar'> = {
  responsive: true,
  maintainAspectRatio: false,
  animation: { duration: 250 },
  interaction: { mode: 'index', intersect: false },
  layout: { padding: { top: 4 } },
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#ffffff',
      titleColor: CORES.texto,
      bodyColor: '#4a4a44',
      footerColor: CORES.texto,
      borderColor: '#cfcec6',
      borderWidth: 1,
      cornerRadius: 4,
      padding: 10,
      boxWidth: 8,
      boxHeight: 8,
      boxPadding: 4,
      titleFont: { family: FONTE, size: 12, weight: 600 },
      bodyFont: { family: FONTE, size: 12 },
      footerFont: { family: FONTE, size: 12, weight: 600 },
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
    x: {
      grid: { display: false },
      border: { color: '#cfcec6' },
      ticks: {
        maxRotation: 0,
        autoSkipPadding: 10,
        color: (ctx) => (ctx.index === ultimo.value ? CORES.texto : CORES.eixo),
        font: (ctx) => ({ family: FONTE, size: 11, weight: ctx.index === ultimo.value ? 600 : 400 }),
      },
    },
    y: {
      beginAtZero: true,
      grid: { color: CORES.grade },
      border: { display: false },
      ticks: {
        color: CORES.eixo,
        font: { family: FONTE, size: 11 },
        maxTicksLimit: 5,
        padding: 8,
        callback: (v) => compacto.format(Number(v)),
      },
    },
  },
}
</script>

<template>
  <section class="painel grafico" aria-labelledby="titulo-grafico">
    <header class="painel__cabecalho">
      <div class="grafico__titulo">
        <h2 id="titulo-grafico" class="painel__titulo">Receitas e despesas por mês</h2>
        <p class="painel__meta">{{ periodo }}</p>
      </div>
      <dl class="grafico__totais">
        <div>
          <dt><span class="amostra amostra--receita" aria-hidden="true"></span>Receitas</dt>
          <dd>{{ formatBRL(totais.receitas) }}</dd>
        </div>
        <div>
          <dt><span class="amostra amostra--despesa" aria-hidden="true"></span>Despesas</dt>
          <dd>{{ formatBRL(totais.despesas) }}</dd>
        </div>
        <div>
          <dt>Saldo no período</dt>
          <dd :class="totais.saldo < 0 ? 'texto-despesa' : ''">{{ formatBRL(totais.saldo) }}</dd>
        </div>
      </dl>
    </header>
    <div class="grafico__area">
      <Bar :key="versao" :data="data" :options="options" aria-label="Gráfico de barras de receitas e despesas mensais" role="img" />
    </div>
  </section>
</template>

<style scoped>
.grafico__titulo {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 2px 12px;
}

.grafico__area {
  position: relative;
  height: 216px;
  padding: 12px 12px 8px 4px;
}

.grafico__totais {
  display: flex;
  gap: 24px;
  margin: 0;
}

.grafico__totais div {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.grafico__totais dt {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--muted);
  font-size: 12.5px;
}

.grafico__totais dd {
  margin: 0;
  font-size: 13px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.amostra {
  width: 8px;
  height: 8px;
  border-radius: 1px;
}

.amostra--receita {
  background: #2b4a8b;
}

.amostra--despesa {
  background: #a8a69c;
}

@media (max-width: 640px) {
  .grafico__area {
    height: 200px;
  }
  .grafico__totais {
    flex-direction: column;
    gap: 2px;
    width: 100%;
  }
  .grafico__totais div {
    justify-content: space-between;
  }
}
</style>
