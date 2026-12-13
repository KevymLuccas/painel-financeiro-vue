import { computed, ref, watch } from 'vue'
import { monthKey } from '../lib/format'
import { gerarDadosExemplo } from '../lib/mockData'
import { carregarLancamentos, gerarId, salvarLancamentos } from '../lib/storage'
import type { Lancamento, NovoLancamento } from '../lib/types'

function storageDisponivel(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null
  } catch {
    return null
  }
}

function dadosExemplo(): Lancamento[] {
  return gerarDadosExemplo({ mesFinal: monthKey(new Date()) })
}

/** Estado dos lançamentos, persistido no `localStorage`. */
export function useLancamentos() {
  const storage = storageDisponivel()
  const lancamentos = ref<Lancamento[]>((storage && carregarLancamentos(storage)) ?? dadosExemplo())
  const persistido = ref(true)

  watch(
    lancamentos,
    (lista) => {
      persistido.value = storage ? salvarLancamentos(storage, lista) : false
    },
    { deep: true, immediate: true },
  )

  function adicionar(novo: NovoLancamento): Lancamento {
    const lancamento: Lancamento = { id: gerarId(), ...novo }
    lancamentos.value = [...lancamentos.value, lancamento]
    return lancamento
  }

  function remover(id: string): void {
    lancamentos.value = lancamentos.value.filter((l) => l.id !== id)
  }

  function restaurarExemplo(): void {
    lancamentos.value = dadosExemplo()
  }

  const total = computed(() => lancamentos.value.length)

  return { lancamentos, total, persistido, adicionar, remover, restaurarExemplo }
}
