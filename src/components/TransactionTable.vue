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
  <section class="card tabela" aria-labelledby="titulo-tabela">
    <header class="card__header">
      <div>
        <h2 id="titulo-tabela" class="card__title">Lançamentos</h2>
        <p class="card__subtitle">
          {{ resultado.total }} de {{ lancamentos.length }} lançamentos ·
          saldo filtrado
          <strong :class="totaisFiltrados.saldo < 0 ? 'texto-despesa' : 'texto-receita'">
            {{ formatBRL(totaisFiltrados.saldo) }}
          </strong>
        </p>
      </div>
      <button type="button" class="btn" :disabled="resultado.total === 0" @click="exportarCSV">
        <span aria-hidden="true">⤓</span> Exportar CSV
      </button>
    </header>

    <div class="filtros" role="search">
      <div class="campo filtros__busca">
        <label for="t-busca">Buscar</label>
        <input id="t-busca" v-model="filtros.busca" type="search" placeholder="Descrição ou categoria…" />
      </div>
      <div class="campo">
        <label for="t-tipo">Tipo</label>
        <select id="t-tipo" v-model="filtros.tipo">
          <option value="">Todos</option>
          <option value="receita">Receitas</option>
          <option value="despesa">Despesas</option>
        </select>
      </div>
      <div class="campo">
        <label for="t-categoria">Categoria</label>
        <select id="t-categoria" v-model="filtros.categoria">
          <option value="">Todas</option>
          <option v-for="c in categoriasVisiveis" :key="c" :value="c">{{ c }}</option>
        </select>
      </div>
      <button v-if="temFiltro" type="button" class="btn btn--fantasma filtros__limpar" @click="limparFiltros">
        Limpar filtros
      </button>
    </div>

    <div class="tabela__wrap">
      <table>
        <thead>
          <tr>
            <th scope="col" :aria-sort="ariaSort('data')">
              <button type="button" class="ordenar" @click="alternarOrdem('data')">
                Data
                <span class="seta" :class="{ ativa: ordem.campo === 'data' }" aria-hidden="true">
                  {{ ordem.campo === 'data' && ordem.direcao === 'asc' ? '↑' : '↓' }}
                </span>
              </button>
            </th>
            <th scope="col">Descrição</th>
            <th scope="col">Categoria</th>
            <th scope="col" class="num" :aria-sort="ariaSort('valor')">
              <button type="button" class="ordenar" @click="alternarOrdem('valor')">
                Valor
                <span class="seta" :class="{ ativa: ordem.campo === 'valor' }" aria-hidden="true">
                  {{ ordem.campo === 'valor' && ordem.direcao === 'asc' ? '↑' : '↓' }}
                </span>
              </button>
            </th>
            <th scope="col"><span class="sr-only">Ações</span></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="l in resultado.itens" :key="l.id">
            <td data-label="Data" class="nowrap">{{ formatDate(l.data) }}</td>
            <td data-label="Descrição" class="descricao">{{ l.descricao }}</td>
            <td data-label="Categoria">
              <span class="tag" :class="`tag--${l.tipo}`">{{ l.categoria }}</span>
            </td>
            <td data-label="Valor" class="num nowrap" :class="l.tipo === 'receita' ? 'texto-receita' : 'texto-despesa'">
              {{ l.tipo === 'despesa' ? '−' : '+' }} {{ formatBRL(l.valor) }}
            </td>
            <td class="acoes">
              <button
                type="button"
                class="btn-icone"
                :aria-label="`Remover ${l.descricao}`"
                title="Remover"
                @click="confirmarRemocao(l)"
              >
                ✕
              </button>
            </td>
          </tr>
          <tr v-if="resultado.total === 0">
            <td colspan="5" class="vazio">Nenhum lançamento encontrado com esses filtros.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <footer class="paginacao">
      <p class="paginacao__info">
        <template v-if="resultado.total > 0">
          Mostrando {{ resultado.inicio }}–{{ resultado.fim }} de {{ resultado.total }}
        </template>
      </p>
      <div class="paginacao__controles">
        <label class="paginacao__tamanho">
          <span>Por página</span>
          <select v-model.number="porPagina">
            <option v-for="n in POR_PAGINA_OPCOES" :key="n" :value="n">{{ n }}</option>
          </select>
        </label>
        <button
          type="button"
          class="btn"
          :disabled="resultado.pagina <= 1"
          aria-label="Página anterior"
          @click="pagina = resultado.pagina - 1"
        >
          ‹
        </button>
        <span class="paginacao__atual">{{ resultado.pagina }} / {{ resultado.totalPaginas }}</span>
        <button
          type="button"
          class="btn"
          :disabled="resultado.pagina >= resultado.totalPaginas"
          aria-label="Próxima página"
          @click="pagina = resultado.pagina + 1"
        >
          ›
        </button>
      </div>
    </footer>
  </section>
</template>

<style scoped>
.filtros {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr auto;
  gap: 0.75rem;
  align-items: end;
  margin-bottom: 1rem;
}

.filtros__limpar {
  align-self: end;
}

.tabela__wrap {
  overflow-x: auto;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;
}

th,
td {
  padding: 0.7rem 0.85rem;
  text-align: left;
  border-bottom: 1px solid var(--border);
}

th {
  background: var(--surface-2);
  color: var(--muted);
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  white-space: nowrap;
}

tbody tr:last-child td {
  border-bottom: none;
}

tbody tr:hover td {
  background: color-mix(in srgb, var(--surface-2) 55%, transparent);
}

.num {
  text-align: right;
  font-variant-numeric: tabular-nums;
}

th.num .ordenar {
  margin-left: auto;
}

.nowrap {
  white-space: nowrap;
}

.descricao {
  min-width: 14rem;
}

.ordenar {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  letter-spacing: inherit;
  text-transform: inherit;
  cursor: pointer;
}

.ordenar:hover {
  color: var(--text);
}

.seta {
  opacity: 0.35;
}

.seta.ativa {
  opacity: 1;
  color: var(--accent);
}

.tag {
  display: inline-block;
  padding: 0.15rem 0.55rem;
  border-radius: 999px;
  font-size: 0.78rem;
  white-space: nowrap;
}

.tag--receita {
  color: var(--green);
  background: color-mix(in srgb, var(--green) 12%, transparent);
}

.tag--despesa {
  color: var(--red);
  background: color-mix(in srgb, var(--red) 12%, transparent);
}

.acoes {
  width: 1%;
  text-align: right;
}

.btn-icone {
  width: 2rem;
  height: 2rem;
  border: 1px solid transparent;
  border-radius: 6px;
  background: none;
  color: var(--muted);
  cursor: pointer;
}

.btn-icone:hover,
.btn-icone:focus-visible {
  color: var(--red);
  border-color: var(--border);
}

.vazio {
  padding: 2rem;
  text-align: center;
  color: var(--muted);
}

.paginacao {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  margin-top: 1rem;
}

.paginacao__info {
  margin: 0;
  color: var(--muted);
  font-size: 0.875rem;
}

.paginacao__controles {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.paginacao__tamanho {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  margin-right: 0.5rem;
  color: var(--muted);
  font-size: 0.85rem;
}

.paginacao__tamanho select {
  width: auto;
  padding: 0.35rem 1.8rem 0.35rem 0.5rem;
}

.paginacao__atual {
  min-width: 4rem;
  text-align: center;
  font-variant-numeric: tabular-nums;
}

@media (max-width: 860px) {
  .filtros {
    grid-template-columns: 1fr 1fr;
  }
  .filtros__busca {
    grid-column: 1 / -1;
  }
}

/* Em telas pequenas, cada linha vira um cartão. */
@media (max-width: 640px) {
  .tabela__wrap {
    border: 0;
    overflow: visible;
  }

  thead {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
  }

  table,
  tbody,
  tr,
  td {
    display: block;
    width: 100%;
  }

  tbody tr {
    position: relative;
    margin-bottom: 0.75rem;
    padding: 0.5rem 0;
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    background: var(--surface-2);
  }

  tbody tr:hover td {
    background: none;
  }

  td {
    display: flex;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.35rem 0.85rem;
    border: 0;
    text-align: right;
  }

  td[data-label]::before {
    content: attr(data-label);
    color: var(--muted);
    font-size: 0.8rem;
    text-align: left;
  }

  .descricao {
    min-width: 0;
  }

  .acoes {
    position: absolute;
    top: 0.25rem;
    right: 0.25rem;
    width: auto;
    padding: 0;
  }

  td[data-label='Data'] {
    padding-right: 2.75rem;
  }

  .vazio {
    justify-content: center;
  }

  .paginacao {
    justify-content: center;
  }
}
</style>
