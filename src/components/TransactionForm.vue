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
  <section class="card formulario" aria-labelledby="titulo-form">
    <header class="card__header">
      <div>
        <h2 id="titulo-form" class="card__title">Novo lançamento</h2>
        <p class="card__subtitle">Salvo no seu navegador (localStorage)</p>
      </div>
    </header>

    <form novalidate @submit.prevent="enviar">
      <fieldset class="segmentado" aria-label="Tipo">
        <label :class="{ ativo: form.tipo === 'receita' }" class="segmentado__opcao segmentado__opcao--receita">
          <input v-model="form.tipo" type="radio" name="tipo" value="receita" />
          Receita
        </label>
        <label :class="{ ativo: form.tipo === 'despesa' }" class="segmentado__opcao segmentado__opcao--despesa">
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
          <label for="f-valor">Valor (R$)</label>
          <input
            id="f-valor"
            v-model="form.valor"
            type="text"
            inputmode="decimal"
            placeholder="0,00"
            :aria-invalid="Boolean(erros.valor)"
            aria-describedby="e-valor"
          />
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

      <button type="submit" class="btn btn--primario btn--bloco">Adicionar lançamento</button>
      <p class="sucesso" role="status" aria-live="polite">{{ mensagem }}</p>
    </form>
  </section>
</template>

<style scoped>
form {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.linha {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}

.segmentado {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.25rem;
  padding: 0.25rem;
  margin: 0;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--bg);
}

.segmentado__opcao {
  position: relative;
  display: flex;
  justify-content: center;
  padding: 0.45rem;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  color: var(--muted);
  transition: background 0.15s, color 0.15s;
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
  outline-offset: 1px;
}

.segmentado__opcao--receita.ativo {
  background: color-mix(in srgb, var(--green) 18%, transparent);
  color: var(--green);
}

.segmentado__opcao--despesa.ativo {
  background: color-mix(in srgb, var(--red) 18%, transparent);
  color: var(--red);
}

.sucesso {
  min-height: 1.2em;
  margin: 0;
  color: var(--green);
  font-size: 0.875rem;
}

@media (max-width: 380px) {
  .linha {
    grid-template-columns: 1fr;
  }
}
</style>
