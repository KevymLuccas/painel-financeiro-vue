<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import KpiCards from './components/KpiCards.vue'
import MonthlyChart from './components/MonthlyChart.vue'
import TransactionForm from './components/TransactionForm.vue'
import TransactionTable from './components/TransactionTable.vue'
import { useLancamentos } from './composables/useLancamentos'
import { agruparPorMes, indicadoresDoMes, mesesDisponiveis } from './lib/finance'
import { monthKey, monthLabelLong } from './lib/format'
import type { NovoLancamento } from './lib/types'

const { lancamentos, persistido, adicionar, remover, restaurarExemplo } = useLancamentos()

const mesAtual = monthKey(new Date())

/** Meses selecionáveis: os que têm lançamentos + o mês corrente. */
const meses = computed(() => {
  const lista = mesesDisponiveis(lancamentos.value)
  return lista.includes(mesAtual) ? lista : [mesAtual, ...lista].sort().reverse()
})

const mesSelecionado = ref(mesAtual)
watch(meses, (lista) => {
  if (!lista.includes(mesSelecionado.value)) mesSelecionado.value = lista[0] ?? mesAtual
})

const indicadores = computed(() => indicadoresDoMes(lancamentos.value, mesSelecionado.value))
const resumoMensal = computed(() => agruparPorMes(lancamentos.value, mesSelecionado.value, 12))

function aoAdicionar(novo: NovoLancamento) {
  adicionar(novo)
}

function restaurar() {
  const ok = window.confirm(
    'Restaurar os dados de exemplo? Os lançamentos que você adicionou ou removeu serão substituídos.',
  )
  if (ok) {
    restaurarExemplo()
    mesSelecionado.value = mesAtual
  }
}
</script>

<template>
  <div class="app">
    <header class="topo">
      <div class="marca">
        <div class="marca__logo" aria-hidden="true">
          <svg viewBox="0 0 64 64" width="36" height="36">
            <rect width="64" height="64" rx="14" fill="#1b2438" />
            <rect x="12" y="34" width="9" height="18" rx="2" fill="#34d399" />
            <rect x="27" y="24" width="9" height="28" rx="2" fill="#60a5fa" />
            <rect x="42" y="14" width="9" height="38" rx="2" fill="#34d399" />
          </svg>
        </div>
        <div>
          <h1>Painel Financeiro</h1>
          <p class="marca__sub">Padaria Exemplo · fluxo de caixa</p>
        </div>
      </div>

      <div class="topo__acoes">
        <label class="campo campo--inline">
          <span>Mês de referência</span>
          <select v-model="mesSelecionado">
            <option v-for="m in meses" :key="m" :value="m">{{ monthLabelLong(m) }}</option>
          </select>
        </label>
        <button type="button" class="btn btn--fantasma" @click="restaurar">Restaurar dados de exemplo</button>
      </div>
    </header>

    <p class="aviso">
      Projeto de demonstração: todos os nomes e valores são <strong>fictícios</strong>.
      <span v-if="!persistido"> O armazenamento local está indisponível — as alterações não serão salvas.</span>
    </p>

    <main class="conteudo">
      <KpiCards :indicadores="indicadores" />

      <div class="grade">
        <MonthlyChart :resumo="resumoMensal" />
        <TransactionForm @adicionar="aoAdicionar" />
      </div>

      <TransactionTable :lancamentos="lancamentos" @remover="remover" />
    </main>

    <footer class="rodape">
      <p>
        Feito com Vue 3, TypeScript e Vite por
        <a href="https://fantomstore.com.br/kevymluccas" target="_blank" rel="noopener">Kevym Luccas</a>
        · Fantom Tecnologias
      </p>
    </footer>
  </div>
</template>

<style scoped>
.app {
  max-width: 1280px;
  margin: 0 auto;
  padding: 1.5rem clamp(0.75rem, 3vw, 2rem) 2rem;
}

.topo {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.marca {
  display: flex;
  align-items: center;
  gap: 0.85rem;
}

.marca__logo {
  display: flex;
}

h1 {
  margin: 0;
  font-size: clamp(1.3rem, 2.5vw, 1.6rem);
  letter-spacing: -0.01em;
}

.marca__sub {
  margin: 0;
  color: var(--muted);
  font-size: 0.9rem;
}

.topo__acoes {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
}

.campo--inline {
  flex-direction: row;
  align-items: center;
  gap: 0.5rem;
}

.campo--inline span {
  color: var(--muted);
  font-size: 0.85rem;
  white-space: nowrap;
}

.campo--inline select {
  width: auto;
  min-width: 11rem;
}

.aviso {
  margin: 1rem 0 1.25rem;
  padding: 0.6rem 0.9rem;
  border: 1px dashed var(--border);
  border-radius: var(--radius-sm);
  color: var(--muted);
  font-size: 0.85rem;
}

.conteudo {
  display: flex;
  flex-direction: column;
  gap: var(--gap);
}

.grade {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(280px, 1fr);
  gap: var(--gap);
}

.rodape {
  margin-top: 2rem;
  text-align: center;
  color: var(--muted);
  font-size: 0.85rem;
}

@media (max-width: 960px) {
  .grade {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 520px) {
  .topo__acoes,
  .campo--inline {
    width: 100%;
  }
  .campo--inline select {
    flex: 1;
    min-width: 0;
  }
  .topo__acoes .btn {
    width: 100%;
  }
}
</style>
