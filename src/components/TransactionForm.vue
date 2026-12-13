<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import { formatBRL, todayISO } from '../lib/format'
import { CATEGORIAS, type NovoLancamento } from '../lib/types'
import { validarLancamento, type ErrosFormulario, type FormularioLancamento } from '../lib/validation'

const emit = defineEmits<{ adicionar: [lancamento: NovoLancamento] }>()

function formularioVazio(): FormularioLancamento {
  return { data: todayISO(), descricao: '', categoria: '', tipo: 'receita', valor: '' }
}

const form = reactive<FormularioLancamento>(formularioVazio())
const erros = ref<ErrosFormulario>({})
const mensagem = ref('')
let timer: ReturnType<typeof setTimeout> | undefined

// Ao trocar o tipo, limpa a categoria se ela não pertencer ao novo tipo.
watch(
  () => form.tipo,
  (tipo) => {
    if (tipo && form.categoria && !CATEGORIAS[tipo].includes(form.categoria)) form.categoria = ''
  },
)

function enviar() {
  const resultado = validarLancamento(form)
  if (!resultado.ok) {
    erros.value = resultado.erros
    mensagem.value = ''
    return
  }
  emit('adicionar', resultado.lancamento)
  const { tipo, valor } = resultado.lancamento
  mensagem.value = `${tipo === 'receita' ? 'Receita' : 'Despesa'} de ${formatBRL(valor)} adicionada.`
  erros.value = {}
  Object.assign(form, { ...formularioVazio(), tipo: form.tipo, data: form.data })
  clearTimeout(timer)
  timer = setTimeout(() => (mensagem.value = ''), 4000)
}
</script>

<template>
  <section class="painel formulario" aria-labelledby="titulo-form">
    <header class="painel__cabecalho">
      <h2 id="titulo-form" class="painel__titulo">Novo lançamento</h2>
      <p class="painel__meta">Salvo neste navegador</p>
    </header>

    <form class="painel__corpo" novalidate @submit.prevent="enviar">
      <fieldset class="segmentado">
        <legend class="sr-only">Tipo</legend>
        <label :class="{ ativo: form.tipo === 'receita' }" class="segmentado__opcao">
          <input v-model="form.tipo" type="radio" name="tipo" value="receita" />
          Receita
        </label>
        <label :class="{ ativo: form.tipo === 'despesa' }" class="segmentado__opcao">
          <input v-model="form.tipo" type="radio" name="tipo" value="despesa" />
          Despesa
        </label>
      </fieldset>
      <p v-if="erros.tipo" class="erro">{{ erros.tipo }}</p>

      <div class="campo">
        <label for="f-descricao">Descrição</label>
        <input
          id="f-descricao"
          v-model="form.descricao"
          type="text"
          maxlength="80"
          placeholder="Ex.: Encomenda de bolo"
          :aria-invalid="Boolean(erros.descricao)"
          aria-describedby="e-descricao"
        />
        <p v-if="erros.descricao" id="e-descricao" class="erro">{{ erros.descricao }}</p>
      </div>

      <div class="linha">
        <div class="campo">
          <label for="f-valor">Valor</label>
          <div class="moeda">
            <span class="moeda__prefixo" aria-hidden="true">R$</span>
            <input
              id="f-valor"
              v-model="form.valor"
              type="text"
              inputmode="decimal"
              placeholder="0,00"
              :aria-invalid="Boolean(erros.valor)"
              aria-describedby="e-valor"
            />
          </div>
          <p v-if="erros.valor" id="e-valor" class="erro">{{ erros.valor }}</p>
        </div>
        <div class="campo">
          <label for="f-data">Data</label>
          <input
            id="f-data"
            v-model="form.data"
            type="date"
            :aria-invalid="Boolean(erros.data)"
            aria-describedby="e-data"
          />
          <p v-if="erros.data" id="e-data" class="erro">{{ erros.data }}</p>
        </div>
      </div>

      <div class="campo">
        <label for="f-categoria">Categoria</label>
        <select
          id="f-categoria"
          v-model="form.categoria"
          :aria-invalid="Boolean(erros.categoria)"
          aria-describedby="e-categoria"
        >
          <option value="" disabled>Selecione…</option>
          <option v-for="c in form.tipo ? CATEGORIAS[form.tipo] : []" :key="c" :value="c">{{ c }}</option>
        </select>
        <p v-if="erros.categoria" id="e-categoria" class="erro">{{ erros.categoria }}</p>
      </div>

      <div class="rodape">
        <p class="sucesso" role="status" aria-live="polite">{{ mensagem }}</p>
        <button type="submit" class="btn btn--primario">Adicionar lançamento</button>
      </div>
    </form>
  </section>
</template>

<style scoped>
form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.linha {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.segmentado {
  display: grid;
  grid-template-columns: 1fr 1fr;
  margin: 0;
  padding: 0;
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  overflow: hidden;
}

.segmentado__opcao {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 30px;
  font-size: 13px;
  font-weight: 500;
  color: var(--muted);
  background: var(--surface-sunken);
  cursor: pointer;
  transition: background 0.12s, color 0.12s;
}

.segmentado__opcao + .segmentado__opcao {
  border-left: 1px solid var(--border-strong);
}

.segmentado__opcao:hover {
  color: var(--text);
}

.segmentado__opcao.ativo {
  color: var(--text);
  background: var(--surface);
  box-shadow: inset 0 -2px 0 var(--text);
}

.segmentado__opcao input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  pointer-events: none;
}

.segmentado__opcao:has(input:focus-visible) {
  outline: 2px solid var(--accent);
  outline-offset: -2px;
}

.moeda {
  position: relative;
}

.moeda__prefixo {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 10px;
  display: flex;
  align-items: center;
  color: var(--muted);
  font-size: 13px;
  pointer-events: none;
}

.moeda input {
  padding-left: 32px;
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.rodape {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-top: 4px;
  padding-top: 12px;
  border-top: 1px solid var(--border);
}

.sucesso {
  margin: 0;
  color: var(--pos);
  font-size: 12.5px;
  line-height: 1.3;
}

@media (max-width: 380px) {
  .linha {
    grid-template-columns: 1fr;
  }
}
</style>