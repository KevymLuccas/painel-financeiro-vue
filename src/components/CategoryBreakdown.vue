<script setup lang="ts">
import { computed } from 'vue'
import { margem, type ComposicaoMes, type IndicadoresMes, type LinhaCategoria } from '../lib/finance'
import { formatBRL, monthLabelLong } from '../lib/format'

const props = defineProps<{ composicao: ComposicaoMes; indicadores: IndicadoresMes }>()

const pct = new Intl.NumberFormat('pt-BR', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 })

interface Grupo {
  titulo: string
  tipo: 'receita' | 'despesa'
  total: number
  linhas: LinhaCategoria[]
}

const grupos = computed<Grupo[]>(() => [
  { titulo: 'Receitas', tipo: 'receita', total: props.indicadores.atual.receitas, linhas: props.composicao.receitas },
  { titulo: 'Despesas', tipo: 'despesa', total: props.indicadores.atual.despesas, linhas: props.composicao.despesas },
])

const saldo = computed(() => props.indicadores.atual.saldo)
const margemMes = computed(() => margem(props.indicadores.atual))
const mesNome = computed(() => monthLabelLong(props.indicadores.mes).split(' de ')[0])
</script>

<template>
  <section class="painel" aria-labelledby="titulo-resultado">
    <header class="painel__cabecalho">
      <h2 id="titulo-resultado" class="painel__titulo">Resultado de {{ mesNome }}</h2>
      <p class="painel__meta">Por categoria</p>
    </header>

    <table class="demo">
      <caption class="sr-only">Receitas e despesas do mês por categoria, com participação no total</caption>
      <thead class="sr-only">
        <tr>
          <th scope="col">Categoria</th>
          <th scope="col">Valor</th>
          <th scope="col">Participação</th>
        </tr>
      </thead>
      <tbody v-for="g in grupos" :key="g.tipo">
        <tr class="demo__grupo">
          <th scope="rowgroup">{{ g.titulo }}</th>
          <td class="num">{{ formatBRL(g.total) }}</td>
          <td class="num demo__pct"></td>
        </tr>
        <tr v-for="l in g.linhas" :key="l.categoria">
          <th scope="row" class="demo__categoria">{{ l.categoria }}</th>
          <td class="num">{{ formatBRL(l.valor) }}</td>
          <td class="num demo__pct">{{ pct.format(l.participacao) }}</td>
        </tr>
        <tr v-if="g.linhas.length === 0">
          <td colspan="3" class="demo__vazio">Sem lançamentos no mês</td>
        </tr>
      </tbody>
      <tfoot>
        <tr>
          <th scope="row">Saldo do mês</th>
          <td class="num" :class="saldo < 0 ? 'texto-despesa' : 'texto-receita'">{{ formatBRL(saldo) }}</td>
          <td class="num demo__pct">{{ margemMes === null ? '—' : pct.format(margemMes) }}</td>
        </tr>
      </tfoot>
    </table>
  </section>
</template>

<style scoped>
.demo {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.demo th,
.demo td {
  padding: 4px 0;
  font-weight: 400;
  text-align: left;
  vertical-align: top;
}

.demo th {
  padding-left: 16px;
}

.demo td:last-child {
  padding-right: 16px;
}

.num {
  padding-left: 12px !important;
  text-align: right !important;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.demo__pct {
  width: 64px;
  color: var(--muted);
}

.demo__grupo th,
.demo__grupo td {
  padding-top: 12px;
  font-weight: 600;
  color: var(--text);
}

.demo__grupo .demo__pct {
  font-weight: 400;
  color: var(--faint);
}

tbody + tbody .demo__grupo th,
tbody + tbody .demo__grupo td {
  border-top: 1px solid var(--border);
}

.demo__categoria {
  padding-left: 28px !important;
  color: var(--text-2);
}


.demo__vazio {
  padding-left: 28px !important;
  color: var(--muted);
}

tfoot th,
tfoot td {
  padding-top: 10px !important;
  padding-bottom: 12px !important;
  border-top: 1px solid var(--border-strong);
  font-weight: 600 !important;
}

tbody:last-of-type tr:last-child th,
tbody:last-of-type tr:last-child td {
  padding-bottom: 12px;
}
</style>
