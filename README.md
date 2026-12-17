# Quadro de Refeições

Aplicação web para planejar as refeições da semana. A pessoa responde a algumas perguntas sobre orçamento, rotina e restrições, e o app monta um plano de segunda a domingo, com receitas, custo estimado e lista de compras. Foi pensada primeiro para o celular, mas também funciona bem no computador.

Tudo roda no navegador, sem servidor, sem cadastro e sem instalar nada. Os dados ficam salvos no próprio aparelho.

## Como funciona na prática

Na primeira vez, o app mostra uma tela inicial e um passo a passo de sete perguntas:

1. **Mercados:** de 1 a 3 redes (Carrefour, Atacadão, Angeloni, Brasil Atacadista, Assaí Atacadista, Pão de Açúcar).
2. **Orçamento semanal:** valor digitado em reais, com atalhos de 120, 200, 350 e 600. O app mostra o perfil do valor: Econômico (abaixo de R$ 200), Padrão (abaixo de R$ 450) ou Reforçado.
3. **Estilo de preparo:** "Faço marmitas para a semana" ou "Cozinho na hora".
4. **Refeições e pessoas:** café da manhã, almoço, lanche da tarde, jantar e lanche da noite (uma ou mais) e o número de porções por refeição, de 1 a 8.
5. **Estilos alimentares:** até 3, entre rápido e fácil, alto em proteína, comfort food saudável, favoritos da família, equilibrado, baixa caloria, amigável ao intestino e uma panela só.
6. **Alergias e restrições:** nenhuma, ou amendoim, castanhas, lácteos, trigo, soja, peixe e gergelim.
7. **Cozinha:** forno, fogão, micro-ondas e air fryer.

Depois de "Montar meu plano", uma tela de carregamento com checklist aparece por alguns segundos e o plano abre.

### Como o plano é montado

O código está em `js/planner.js`:

- Receitas com algum alérgeno marcado são descartadas. Se não sobrar nenhuma para uma refeição, o card informa que não há receita compatível.
- Só entram receitas cujos equipamentos estejam todos entre os que a pessoa marcou. Se isso eliminar tudo, o app relaxa esse filtro para não deixar a refeição vazia.
- As receitas restantes são ordenadas por uma pontuação: ganham pontos por combinar com os estilos escolhidos e perdem pontos quando o custo por porção passa do que o orçamento sugere para aquela refeição.
- No modo **marmitas**, cada refeição alterna entre apenas 2 receitas ao longo da semana. No modo **cozinho na hora**, alterna entre até 5, para ter mais variedade.
- O botão **Trocar** substitui só aquela refeição, preferindo uma receita que ainda não apareceu naquele horário na semana.

O orçamento orienta a escolha das receitas, mas não é um limite rígido: o custo exibido no topo do plano pode ficar acima ou abaixo dele.

### Telas

- **Plano:** cabeçalho com o custo estimado da semana e os mercados escolhidos, faixa de dias (Dom a Sáb) com o dia atual já selecionado e as refeições do dia em cards com custo por porção, estilo e botão Trocar. No celular, deslizar para os lados troca o dia. No computador, as setas do teclado fazem o mesmo.
- **Detalhe da receita:** ingredientes já multiplicados pelo número de pessoas, passos numerados e carboidratos, proteínas e gorduras por porção (valores estimados).
- **Cozinhar passo a passo:** tela com um passo por vez, barra de progresso, botões Anterior e Próximo e volta para os ingredientes. As setas do teclado também funcionam.
- **Compras:** lista consolidada da semana, somando ingredientes iguais, com conversão automática (g para kg, ml para L) e checkboxes para marcar o que já foi comprado.
- **Cozinha:** receitas favoritadas (coração em qualquer card ou no detalhe) no topo e, abaixo, as demais receitas do plano.

O botão voltar do navegador e a tecla Esc fecham a receita aberta.

### Custo estimado

O custo vem de um preço fixo por porção cadastrado em cada receita (`js/data.js`), multiplicado pelo número de pessoas e somado na semana. Ele não consulta preços reais. Os mercados escolhidos aparecem como etiquetas no plano, mas ainda não alteram os valores.

## Estrutura do projeto

```
.
├── index.html          # Página única; carrega o CSS e os três scripts
├── css/
│   └── styles.css      # Estilos, tema claro e layouts de celular e desktop
├── img/                # Imagens; o app procura img/logo.png
├── js/
│   ├── data.js         # Dados: mercados, refeições, estilos, alergias, equipamentos e receitas
│   ├── planner.js      # Geração do plano, troca de refeição, custo e lista de compras
│   └── app.js          # Interface, telas, eventos e persistência
└── README.md
```

A pasta `img/` guarda a logo da tela inicial, que deve se chamar `logo.png`. Se o arquivo não existir, o app mostra um 🍱 no lugar, sem quebrar. Como o Git não versiona pastas vazias, adicione a logo (ou um arquivo qualquer) antes de enviar o projeto ao repositório.

## Tecnologias

- HTML5
- CSS3 (variáveis, flexbox, grid e media queries)
- JavaScript puro (ES6), sem frameworks, bibliotecas ou etapa de build
- `localStorage` para salvar preferências, plano, favoritos e itens marcados na lista de compras (chave `marmita.v1`)
- History API, para o botão voltar do navegador fechar a receita aberta

O projeto não é um PWA: não há `manifest.json` nem service worker.

## Como rodar localmente

Não é preciso instalar nada. Baixe ou clone o repositório e abra o `index.html` no navegador.

Se preferir usar um servidor local, qualquer um serve. Com Python instalado, por exemplo, rode na pasta do projeto:

```bash
python -m http.server 8000
```

E acesse `http://localhost:8000`.

Para começar do zero, limpe os dados do site no navegador ou use o botão "Refazer preferências" no fim da tela do plano.

## Como adicionar receitas

As receitas ficam na lista `receitas` do `js/data.js`. Cada uma segue este formato:

```js
{
  id: 21,                          // número único
  n: 'Nome da receita',
  m: ['almoco', 'jantar'],         // cafe, almoco, lanche, jantar, ceia
  e: '🍲',                         // emoji exibido no card
  c: 6.5,                          // custo estimado por porção, em reais
  s: ['rapido', 'panela'],         // estilos
  a: ['trigo'],                    // alérgenos presentes
  q: ['fogao'],                    // equipamentos necessários (forno, fogao, micro, airfryer)
  i: ['Arroz|60|g'],               // ingredientes: nome|quantidade por porção|unidade (g, ml, un, cs, cc)
  p: ['Primeiro passo.'],          // passos
  nu: [50, 20, 10]                 // carboidratos, proteínas, gorduras por porção
}
```

## Próximos passos

- Usar preços reais por mercado, para que a escolha das redes mude o custo e a lista.
- Ampliar o catálogo de receitas, hoje com 20, principalmente café da manhã e lanches.
- Trocar os emojis por fotos das receitas.
- Permitir exportar ou compartilhar a lista de compras.
- Permitir ajustar as porções de cada refeição individualmente.
