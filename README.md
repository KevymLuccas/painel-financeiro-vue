# Painel Financeiro

Painel de **fluxo de caixa** para pequenos negócios, feito com **Vue 3 + TypeScript + Vite**.
O projeto simula a rotina financeira da *Padaria Exemplo*, uma empresa fictícia: indicadores do mês,
gráfico de receitas x despesas, tabela de lançamentos com filtros e exportação para CSV.

> Todos os nomes, valores e lançamentos são **fictícios** e gerados localmente. Não há back-end:
> os dados ficam salvos apenas no `localStorage` do seu navegador.

**[▶ Demo ao vivo](https://kevymluccas.github.io/painel-financeiro-vue/)**

[![Captura de tela do Painel Financeiro](docs/painel.png)](https://kevymluccas.github.io/painel-financeiro-vue/)

![Vue 3](https://img.shields.io/badge/Vue-3-42b883?logo=vuedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![Chart.js](https://img.shields.io/badge/Chart.js-4-ff6384?logo=chartdotjs&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-testado-6e9f18?logo=vitest&logoColor=white)
![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-blue)

## Funcionalidades

- **Indicadores do mês**: receitas, despesas, saldo, margem e ticket médio, com a variação em relação
  ao mês anterior e o valor de comparação (verde quando melhora, vermelho quando piora; em despesas,
  subir é ruim; a margem varia em pontos percentuais).
- **Mês de referência** selecionável no topo da página.
- **Gráfico mensal** de receitas x despesas dos últimos 12 meses, com o mês de referência em destaque
  e saldo no tooltip.
- **Resultado do mês por categoria**: receitas e despesas agrupadas, com participação de cada categoria
  e saldo/margem no rodapé.
- **Tabela de lançamentos** com busca (ignora acentos e maiúsculas), filtro por categoria e por tipo
  (receita/despesa), ordenação por data ou valor e paginação (10, 20 ou 50 por página).
- **Novo lançamento** com validação (data, descrição, categoria compatível com o tipo e valor no
  formato brasileiro, como `1.250,90`), salvo no `localStorage`.
- **Remover lançamentos** e **restaurar dados de exemplo** a qualquer momento.
- **Exportar CSV** da tabela filtrada: separador `;`, vírgula decimal e UTF-8 com BOM, para abrir
  direto no Excel/LibreOffice em português. Campos são protegidos contra injeção de fórmulas.
- **Visual sóbrio de software financeiro**: tema claro, uma única cor de destaque, verde e vermelho só
  para sinal de valor, números com algarismos tabulares alinhados à direita e fonte IBM Plex Sans
  empacotada no build (sem chamadas a serviços externos).
- Layout **responsivo**: no celular a tabela vira um extrato (descrição e valor em cima, data e
  categoria embaixo). Valores formatados com `Intl.NumberFormat('pt-BR')`.

## Stack

| Camada       | Tecnologia                                   |
| ------------ | -------------------------------------------- |
| Interface    | Vue 3 (Composition API, `<script setup>`)    |
| Linguagem    | TypeScript (modo `strict`)                   |
| Build        | Vite                                         |
| Gráficos     | Chart.js via vue-chartjs                     |
| Testes       | Vitest                                       |
| Deploy       | GitHub Actions + GitHub Pages                |

## Como rodar

Pré-requisito: Node.js 20.19+ (ou 22.12+).

```bash
npm install      # instala as dependências
npm run dev      # servidor de desenvolvimento em http://localhost:5173/painel-financeiro-vue/
npm test         # roda os testes unitários (Vitest)
npm run build    # checagem de tipos + build de produção em dist/
npm run preview  # serve o build localmente
```

## Estrutura do projeto

```
painel-financeiro-vue/
├── .github/workflows/deploy.yml   # CI: testes, build e deploy no GitHub Pages
├── public/favicon.svg
├── src/
│   ├── components/
│   │   ├── CategoryBreakdown.vue  # resultado do mês por categoria
│   │   ├── KpiCards.vue           # faixa de indicadores do mês
│   │   ├── MonthlyChart.vue       # gráfico receitas x despesas (12 meses)
│   │   ├── TransactionForm.vue    # formulário de novo lançamento
│   │   └── TransactionTable.vue   # tabela com busca, filtros, ordenação, paginação e CSV
│   ├── composables/
│   │   └── useLancamentos.ts      # estado + persistência no localStorage
│   ├── lib/                       # regras de negócio em TypeScript puro (sem Vue)
│   │   ├── csv.ts                 # geração do CSV
│   │   ├── filters.ts             # busca, filtros, ordenação e paginação
│   │   ├── finance.ts             # totais, agrupamento mensal, variações, margem e categorias
│   │   ├── format.ts              # moeda, percentual, datas e meses em pt-BR
│   │   ├── mockData.ts            # gerador determinístico de dados fictícios
│   │   ├── storage.ts             # leitura/escrita segura no localStorage
│   │   ├── types.ts               # tipos e categorias
│   │   └── validation.ts          # validação do formulário
│   ├── App.vue
│   ├── main.ts
│   └── style.css
├── tests/                         # testes unitários das regras em src/lib
├── index.html
├── vite.config.ts
└── package.json
```

As regras de negócio ficam isoladas em `src/lib`, sem dependência do Vue. Assim são fáceis de
testar e de reaproveitar. Os valores são somados em centavos inteiros para evitar erros de
arredondamento de ponto flutuante.

## Deploy

A cada push na branch `main`, o workflow em `.github/workflows/deploy.yml` roda `npm ci`,
`npm test` e `npm run build` e publica a pasta `dist/` no GitHub Pages. Para ativar, em
**Settings → Pages** do repositório, escolha **Source: GitHub Actions**.

O `base` do Vite está configurado como `/painel-financeiro-vue/`. Se você publicar com outro nome
de repositório, ajuste esse valor em `vite.config.ts`.

## Autor

**Kevym Luccas**, da Fantom Tecnologias.
Portfólio: [fantomstore.com.br/kevymluccas](https://fantomstore.com.br/kevymluccas)

## Licença

Distribuído sob a licença [MIT](LICENSE).
