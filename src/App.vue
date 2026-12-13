<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import CategoryBreakdown from './components/CategoryBreakdown.vue'
import KpiCards from './components/KpiCards.vue'
import MonthlyChart from './components/MonthlyChart.vue'
import TransactionForm from './components/TransactionForm.vue'
import TransactionTable from './components/TransactionTable.vue'
import { useLancamentos } from './composables/useLancamentos'
import { agruparPorMes, composicaoPorCategoria, indicadoresDoMes, mesesDisponiveis } from './lib/finance'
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
const composicao = computed(() => composicaoPorCategoria(lancamentos.value, mesSelecionado.value))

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
    <header class="barra">
      <div class="barra__interno">
        <div class="marca">
          <svg class="marca__simbolo" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
            <rect width="20" height="20" rx="4" fill="currentColor" />
            <path d="M5 6.5h10M8 10h7M11 13.5h4" stroke="#fff" stroke-width="1.6" stroke-linecap="round" />
          </svg>
          <span class="marca__nome">Painel Financeiro</span>
          <span class="marca__sep" aria-hidden="true">/</span>
          <span class="marca__empresa">Padaria Exemplo</span>
        </div>

        <div class="barra__acoes">
          <span class="aviso">Demonstração: todos os nomes e valores são fictícios</span>
          <button type="button" class="btn-texto" @click="restaurar">Restaurar dados de exemplo</button>
        </div>
      </div>
    </header>

    <div class="pagina">
      <div class="cabecalho">
        <div>
          <h1>Fluxo de caixa</h1>
          <p class="cabecalho__sub">
            {{ monthLabelLong(mesSelecionado) }}, comparado a {{ monthLabelLong(indicadores.mesAnterior) }}
          </p>
        </div>
        <label class="seletor-mes">
          <span class="rotulo">Mês de referência</span>
          <select v-model="mesSelecionado">
            <option v-for="m in meses" :key="m" :value="m">{{ monthLabelLong(m) }}</option>
          </select>
        </label>
      </div>

      <p v-if="!persistido" class="alerta" role="status">
        O armazenamento local está indisponível: as alterações não serão salvas ao recarregar a página.
      </p>

      <main class="conteudo">
        <KpiCards :indicadores="indicadores" />

        <div class="grade">
          <div class="grade__principal">
            <MonthlyChart :resumo="resumoMensal" />
            <TransactionTable :lancamentos="lancamentos" @remover="remover" />
          </div>
          <aside class="grade__lateral">
            <CategoryBreakdown :composicao="composicao" :indicadores="indicadores" />
            <TransactionForm @adicionar="aoAdicionar" />
          </aside>
        </div>
      </main>

      <footer class="rodape">
        <p>
          Feito com Vue 3, TypeScript e Vite por
          <a href="https://fantomstore.com.br/kevymluccas" target="_blank" rel="noopener">Kevym Luccas</a>
          · Fantom Tecnologias
        </p>
        <p>Nomes e valores fictícios · dados salvos apenas neste navegador (localStorage)</p>
      </footer>
    </div>
  </div>
</template>

<style scoped>
.barra {
  background: var(--surface);
  border-bottom: 1px solid var(--border);
}

.barra__interno,
.pagina {
  max-width: 1440px;
  margin: 0 auto;
  padding-inline: clamp(12px, 3vw, 32px);
}

.barra__interno {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  height: 48px;
}

.marca {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  font-size: 13.5px;
  white-space: nowrap;
}

.marca__simbolo {
  flex: none;
  color: var(--text);
}

.marca__nome {
  font-weight: 600;
  letter-spacing: -0.01em;
}

.marca__sep {
  color: var(--border-strong);
}

.marca__empresa {
  color: var(--text-2);
  overflow: hidden;
  text-overflow: ellipsis;
}

.barra__acoes {
  display: flex;
  align-items: center;
  gap: 20px;
}

.aviso {
  color: var(--muted);
  font-size: 12.5px;
}

.cabecalho {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 12px 24px;
  padding: 24px 0 18px;
}

h1 {
  margin: 0;
  font-size: 22px;
  line-height: 1.2;
  letter-spacing: -0.015em;
}

.cabecalho__sub {
  margin: 4px 0 0;
  color: var(--muted);
  font-size: 13px;
}

.cabecalho__sub::first-letter {
  text-transform: uppercase;
}

.seletor-mes {
  display: flex;
  align-items: center;
  gap: 10px;
}

.seletor-mes select {
  width: auto;
  min-width: 180px;
}

.alerta {
  margin: 0 0 16px;
  padding: 8px 12px;
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  background: var(--surface);
  color: var(--text-2);
  font-size: 13px;
}

.conteudo {
  display: flex;
  flex-direction: column;
  gap: var(--gap);
}

.grade {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  gap: var(--gap);
  align-items: start;
}

.grade__principal,
.grade__lateral {
  display: flex;
  flex-direction: column;
  gap: var(--gap);
  min-width: 0;
}

.rodape {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px 24px;
  margin-top: 32px;
  padding: 16px 0 32px;
  border-top: 1px solid var(--border);
  color: var(--muted);
  font-size: 12.5px;
}

.rodape p {
  margin: 0;
}

.rodape a {
  color: var(--text-2);
}

@media (max-width: 1080px) {
  .grade {
    grid-template-columns: 1fr;
  }
  .grade__lateral {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: start;
  }
}

@media (max-width: 760px) {
  .aviso {
    display: none;
  }
  .grade__lateral {
    display: flex;
    align-items: stretch;
  }
}

@media (max-width: 520px) {
  .marca__sep,
  .marca__empresa {
    display: none;
  }
  .cabecalho {
    padding-top: 18px;
  }
  .seletor-mes {
    width: 100%;
  }
  .seletor-mes select {
    flex: 1;
    min-width: 0;
  }
}
</style>
