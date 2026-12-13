<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { gerarCSV, nomeArquivoCSV } from '../lib/csv'
import { calcularTotais } from '../lib/finance'
import {
  aplicarFiltros,
  ordenar,
  paginar,
  type CampoOrdenacao,
  type Filtros,
  type Ordenacao,
} from '../lib/filters'
import { formatBRL, formatDate } from '../lib/format'
import { CATEGORIAS, TODAS_CATEGORIAS, type Lancamento } from '../lib/types'

const props = defineProps<{ lancamentos: Lancamento[] }>()
const emit = defineEmits<{ remover: [id: string] }>()

const POR_PAGINA_OPCOES = [10, 20, 50]

const filtros = reactive<Filtros>({ busca: '', categoria: '', tipo: '' })
const ordem = reactive<Ordenacao>({ campo: 'data', direcao: 'desc' })
const pagina = ref(1)
const porPagina = ref(10)

const categoriasVisiveis = computed(() => (filtros.tipo ? CATEGORIAS[filtros.tipo] : TODAS_CATEGORIAS))

const filtrados = computed(() => ordenar(aplicarFiltros(props.lancamentos, filtros), ordem))
const resultado = computed(() => paginar(filtrados.value, pagina.value, porPagina.value))
const totaisFiltrados = computed(() => calcularTotais(filtrados.value))
const temFiltro = computed(() => Boolean(filtros.busca || filtros.categoria || filtros.tipo))

watch([filtros, porPagina], () => (pagina.value = 1))
watch(
  () => filtros.tipo,
  (tipo) => {
    if (tipo && filtros.categoria && !CATEGORIAS[tipo].includes(filtros.categoria)) filtros.categoria = ''
  },
)

function alternarOrdem(campo: CampoOrdenacao) {
  if (ordem.campo === campo) ordem.direcao = ordem.direcao === 'asc' ? 'desc' : 'asc'
  else Object.assign(ordem, { campo, direcao: 'desc' })
}

function ariaSort(campo: CampoOrdenacao) {
  if (ordem.campo !== campo) return 'none'
  return ordem.direcao === 'asc' ? 'ascending' : 'descending'
}

function limparFiltros() {
  Object.assign(filtros, { busca: '', categoria: '', tipo: '' })
}

function exportarCSV() {
  // BOM para o Excel reconhecer UTF-8 (acentos).
  const blob = new Blob(['﻿', gerarCSV(filtrados.value)], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nomeArquivoCSV()
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

function confirmarRemocao(l: Lancamento) {
  if (window.confirm(`Remover "${l.descricao}" (${formatDate(l.data)})?`)) emit('remover', l.id)
}
</script>

<template>
  <section class="painel tabela" aria-labelledby="titulo-tabela">
    <header class="painel__cabecalho">
      <div class="tabela__titulo">
        <h2 id="titulo-tabela" class="painel__titulo">Lançamentos</h2>
        <p class="painel__meta tabular">
          {{ resultado.total }} de {{ lancamentos.length }} · saldo filtrado
          <strong :class="totaisFiltrados.saldo < 0 ? 'texto-despesa' : 'texto-receita'">
            {{ formatBRL(totaisFiltrados.saldo) }}
          </strong>
        </p>
      </div>
      <button type="button" class="btn" :disabled="resultado.total === 0" @click="exportarCSV">
        <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M8 2v8m0 0L5 7m3 3 3-3M3 12.5h10" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        Exportar CSV
      </button>
    </header>

    <div class="filtros" role="search">
      <div class="filtros__busca">
        <label for="t-busca" class="sr-only">Buscar</label>
        <svg class="filtros__lupa" width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" stroke-width="1.4" />
          <path d="M10.5 10.5 14 14" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
        </svg>
        <input id="t-busca" v-model="filtros.busca" type="search" placeholder="Buscar por descrição ou categoria" />
      </div>
      <div class="filtros__campo">
        <label for="t-tipo">Tipo</label>
        <select id="t-tipo" v-model="filtros.tipo">
          <option value="">Todos</option>
          <option value="receita">Receitas</option>
          <option value="despesa">Despesas</option>
        </select>
      </div>
      <div class="filtros__campo">
        <label for="t-categoria">Categoria</label>
        <select id="t-categoria" v-model="filtros.categoria">
          <option value="">Todas</option>
          <option v-for="c in categoriasVisiveis" :key="c" :value="c">{{ c }}</option>
        </select>
      </div>
      <button v-if="temFiltro" type="button" class="btn-texto filtros__limpar" @click="limparFiltros">
        Limpar filtros
      </button>
    </div>

    <div class="tabela__wrap">
      <table>
        <thead>
          <tr>
            <th scope="col" class="col-data" :aria-sort="ariaSort('data')">
              <button type="button" class="ordenar" :class="{ ativa: ordem.campo === 'data' }" @click="alternarOrdem('data')">
                Data
                <span class="seta" aria-hidden="true">
                  {{ ordem.campo === 'data' && ordem.direcao === 'asc' ? '↑' : '↓' }}
                </span>
              </button>
            </th>
            <th scope="col">Descrição</th>
            <th scope="col">Categoria</th>
            <th scope="col" class="num" :aria-sort="ariaSort('valor')">
              <button type="button" class="ordenar" :class="{ ativa: ordem.campo === 'valor' }" @click="alternarOrdem('valor')">
                <span class="seta" aria-hidden="true">
                  {{ ordem.campo === 'valor' && ordem.direcao === 'asc' ? '↑' : '↓' }}
                </span>
                Valor
              </button>
            </th>
            <th scope="col" class="col-acoes"><span class="sr-only">Ações</span></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="l in resultado.itens" :key="l.id">
            <td data-label="Data" class="col-data nowrap tabular">{{ formatDate(l.data) }}</td>
            <td data-label="Descrição" class="descricao">{{ l.descricao }}</td>
            <td data-label="Categoria" class="categoria">{{ l.categoria }}</td>
            <td data-label="Valor" class="num nowrap valor" :class="l.tipo === 'receita' ? 'texto-receita' : ''">
              {{ l.tipo === 'despesa' ? '−' : '+' }}{{ formatBRL(l.valor) }}
            </td>
            <td class="acoes">
              <button
                type="button"
                class="btn-icone"
                :aria-label="`Remover ${l.descricao}`"
                title="Remover"
                @click="confirmarRemocao(l)"
              >
                <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </button>
            </td>
          </tr>
          <tr v-if="resultado.total === 0" class="linha-vazia">
            <td colspan="5" class="vazio">Nenhum lançamento encontrado com esses filtros.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <footer class="paginacao">
      <p class="paginacao__info tabular">
        <template v-if="resultado.total > 0">
          {{ resultado.inicio }}–{{ resultado.fim }} de {{ resultado.total }}
        </template>
      </p>
      <div class="paginacao__controles">
        <label class="paginacao__tamanho">
          <span>Por página</span>
          <select v-model.number="porPagina">
            <option v-for="n in POR_PAGINA_OPCOES" :key="n" :value="n">{{ n }}</option>
          </select>
        </label>
        <span class="paginacao__atual tabular">Página {{ resultado.pagina }} de {{ resultado.totalPaginas }}</span>
        <div class="paginacao__setas">
          <button
            type="button"
            class="btn btn--quadrado"
            :disabled="resultado.pagina <= 1"
            aria-label="Página anterior"
            @click="pagina = resultado.pagina - 1"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M10 3.5 5.5 8l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
          <button
            type="button"
            class="btn btn--quadrado"
            :disabled="resultado.pagina >= resultado.totalPaginas"
            aria-label="Próxima página"
            @click="pagina = resultado.pagina + 1"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M6 3.5 10.5 8 6 12.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </div>
      </div>
    </footer>
  </section>
</template>

<style scoped>
.tabela__titulo {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 2px 12px;
}

.tabela__titulo strong {
  font-weight: 500;
}

/* Barra de filtros */
.filtros {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 16px;
  padding: 10px 16px;
  border-bottom: 1px solid var(--border);
  background: var(--surface-sunken);
}

.filtros__busca {
  position: relative;
  flex: 1 1 260px;
  max-width: 360px;
}

.filtros__lupa {
  position: absolute;
  top: 9px;
  left: 10px;
  color: var(--faint);
  pointer-events: none;
}

.filtros__busca input {
  padding-left: 30px;
}

.filtros__campo {
  display: flex;
  align-items: center;
  gap: 8px;
}

.filtros__campo label {
  color: var(--muted);
  font-size: 12.5px;
}

.filtros__campo select {
  width: auto;
  min-width: 120px;
}

.filtros__campo:last-of-type select {
  min-width: 170px;
}

.filtros__limpar {
  margin-left: auto;
}

/* Tabela */
.tabela__wrap {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

th,
td {
  height: 34px;
  padding: 0 16px;
  text-align: left;
  border-bottom: 1px solid var(--border);
}

th + th,
td + td {
  padding-left: 8px;
}

thead th {
  height: 32px;
  color: var(--muted);
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
  background: var(--surface);
  border-bottom-color: var(--border-strong);
}

tbody tr:hover td {
  background: var(--surface-sunken);
}

.num {
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.nowrap {
  white-space: nowrap;
}

.col-data {
  width: 104px;
  color: var(--text-2);
}

.descricao {
  min-width: 14rem;
  color: var(--text);
}

.categoria {
  color: var(--muted);
  white-space: nowrap;
}

.valor {
  font-weight: 500;
}

.ordenar {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  cursor: pointer;
}

.ordenar:hover,
.ordenar.ativa {
  color: var(--text);
}

.ordenar:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.seta {
  width: 0.7em;
  color: var(--faint);
}

.ordenar.ativa .seta {
  color: var(--text);
}

.col-acoes,
.acoes {
  width: 44px;
  padding-left: 0 !important;
  padding-right: 8px;
  text-align: right;
}

.btn-icone {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  background: none;
  color: var(--faint);
  cursor: pointer;
}

.btn-icone:hover {
  color: var(--neg);
  border-color: var(--border);
  background: var(--surface);
}

.vazio {
  height: 96px;
  text-align: center;
  color: var(--muted);
}

/* Paginação */
.paginacao {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px 16px;
  padding: 8px 16px;
}

.paginacao__info {
  margin: 0;
  color: var(--muted);
  font-size: 12.5px;
}

.paginacao__controles {
  display: flex;
  align-items: center;
  gap: 16px;
}

.paginacao__tamanho {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--muted);
  font-size: 12.5px;
}

.paginacao__tamanho select {
  width: auto;
  height: 28px;
  padding: 0 26px 0 8px;
}

.paginacao__atual {
  color: var(--text-2);
  font-size: 12.5px;
}

.paginacao__setas {
  display: flex;
  gap: 4px;
}

.paginacao__setas .btn {
  width: 28px;
  height: 28px;
}

@media (max-width: 760px) {
  .filtros__busca {
    flex-basis: 100%;
    max-width: none;
  }
  .filtros__campo {
    flex: 1 1 140px;
  }
  .filtros__campo select,
  .filtros__campo:last-of-type select {
    flex: 1;
    min-width: 0;
  }
  .filtros__limpar {
    margin-left: 0;
  }
}

/* Em telas pequenas, cada linha vira um item de extrato: descrição e valor em cima, data e categoria embaixo. */
@media (max-width: 640px) {
  thead {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
  }

  table,
  tbody {
    display: block;
  }

  tbody tr {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto 34px;
    grid-template-areas:
      'desc desc valor acoes'
      'data cat cat acoes';
    align-items: center;
    column-gap: 8px;
    padding: 10px 8px 10px 16px;
    border-bottom: 1px solid var(--border);
  }

  tbody tr.linha-vazia {
    display: block;
    padding: 0;
  }

  tbody tr:hover td {
    background: none;
  }

  td,
  td + td {
    height: auto;
    padding: 0;
    border: 0;
  }

  .descricao {
    grid-area: desc;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .valor {
    grid-area: valor;
  }

  .col-data {
    grid-area: data;
    width: auto;
    color: var(--muted);
    font-size: 12px;
  }

  .categoria {
    grid-area: cat;
    overflow: hidden;
    text-overflow: ellipsis;
    font-size: 12px;
  }

  .categoria::before {
    content: '·';
    margin-right: 8px;
    color: var(--faint);
  }

  .acoes {
    grid-area: acoes;
    width: auto;
    padding: 0 !important;
  }

  .vazio {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0 16px;
  }

  .paginacao {
    justify-content: center;
  }

  .paginacao__info {
    display: none;
  }
}
</style>