# ContaCerta — Guia da identidade pixel

Orientações para aplicar no app a nova direção visual, baseada nos dois boards enviados
(`Brand_Board_Pixel_Art_da_ContaCerta` e `Guia_Visual_Pixel_da_ContaCerta`).

Esta direção **substitui** a identidade "maré" (verde petróleo + âmbar) e a logo da carteira
e dos CC. Os protótipos e documentos antigos (`conta-certa-direcao-visual.md`, as pranchas do
canvas) ficam como histórico.

---

## 1. O que os boards definem

**Marca**
- Nome em fonte pixel: "Conta" em verde escuro, "Certa" em verde mais claro (board 1) ou
  em placa escura com um check ao lado (board 2).
- Slogans: *"Suas finanças, sempre em dia!"* e *"Planeje. Controle. Conquiste."*
- Fundo claro, esverdeado, com cartões escuros de destaque.

**Mascote:** uma criatura verde redonda com uma folhinha na cabeça, em estilo pixel.
Expressões nos boards:

| Board | Expressões |
|---|---|
| 1 | Feliz (com moeda), Pensando, Comemorando, Dormindo |
| 2 | Animado, Pensando, Organizando (com prancheta), Conquista, Descansando |

**Elementos de interface**
- Botão principal (preenchido, com "+"), botão secundário (contorno) e botões quadrados
  de ícone (casa, gráfico, alvo, engrenagem).
- Chips de status com ícone: **Pago**, **Pendente**, **Vencido/Atenção**.
- Card do saldo: "Saldo previsto no fim do mês", seta de tendência, selo "Resultado
  positivo!" e dois números lado a lado (Receitas e Despesas).
- Card "Contas do mês" com barra de progresso ("6 de 10 pagas") e checklist.
- Ilustrações de apoio: moeda com cifrão, cédula, baú do tesouro, árvore e grama.

**O que já combina com o app:** o "saldo previsto no fim do mês" é o nosso número de
Previsão, e o checklist com barra de pagas é exatamente o centro do app.

---

## 2. Decisões antes de começar

1. **Duas paletas diferentes nos boards.** Os valores variam um pouco entre as imagens.
   Este guia fixa **uma só** (seção 3), baseada no board 2, que tem mais contraste.
2. **"ContaCerta AI" (chat do board 2) fica fora.** Um assistente que responde dúvidas
   exige servidor ou API externa e enviaria dados financeiros para fora do aparelho.
   Isso contradiz o app 100% offline e local. Se quiser o clima do balão do mascote,
   use **dicas por regra, offline** (seção 7), sem chat.
3. **Falta uma expressão do mascote para o lado ruim:** mês no vermelho, conta vencida.
   Nenhum dos boards tem um "preocupado". Precisa ser criada (seção 5).
4. **Os boards são imagens geradas, com bordas suavizadas.** Não dá para recortar o
   mascote deles e usar no app. Precisamos de sprites de verdade (seção 5.3).
5. **Originalidade e direitos do mascote.** Arte gerada por IA pode ter proteção
   autoral incerta, e o desenho (criatura verde com folha na cabeça) lembra personagens
   conhecidos de jogos. Antes de investir, vale um ilustrador refinar o desenho e
   você confirmar que pode registrar e usar a marca.
6. **Termos:** os boards usam "Receitas"; o app usa "Entradas". Recomendo manter
   **Entradas e Despesas**, para não confundir quem já usa.
7. **Tema:** os boards são claros. O app hoje é escuro. Manter os dois, com o **claro
   como padrão** (seção 3.2).

---

## 3. Tokens de design

Os contrastes abaixo foram calculados (mínimo para texto normal: 4.5).

### 3.1 Paleta base (vem dos boards)

| Token | Hex | Uso |
|---|---|---|
| `pixel-ink` | `#0F2D26` | Texto principal, bordas, fundo escuro |
| `pixel-deep` | `#145A52` | Cabeçalho, botão principal, cards escuros |
| `pixel-green` | `#1F7A5E` | Valores positivos, ícones, detalhes |
| `pixel-mint` | `#6EE7B7` | **Só preenchimentos**: barra de progresso, brilhos, destaque sobre fundo escuro |
| `pixel-foam` | `#E8F5EE` | Fundo claro |
| `pixel-white` | `#FFFFFF` | Superfície dos cards no tema claro |
| `coin` | `#F5B82E` | Moeda (aproximado dos boards) |

Atenção: `#6EE7B7` sobre fundo claro tem contraste **1,36**. Nunca usar como cor de texto
no tema claro.

### 3.2 Temas

| Papel | Claro (padrão) | Escuro |
|---|---|---|
| Fundo | `#E8F5EE` | `#0F2D26` |
| Superfície | `#FFFFFF` | `#145A52` |
| Texto | `#0F2D26` (13,15 sobre o fundo) | `#E8F5EE` (13,15) |
| Texto secundário | `#3E6B5F` | `#A7F3D0` (11,5) |
| Positivo / previsto | `#1F7A5E` (4,68) | `#6EE7B7` (9,68) |
| Despesa | `#B42318` (5,86) | `#FF8A7A` (6,44) |
| Borda pixel | `#0F2D26` | `#6EE7B7` |

Regras de cor do produto (mantidas): **saldo em preto/tinta**, **despesas em vermelho**,
**lançamentos futuros em verde**. No escuro, não usar `#D92D20` em texto (contraste 3,05).

### 3.3 Status (valores sugeridos, não aparecem nos boards)

| Status | Fundo | Texto | Contraste |
|---|---|---|---|
| Pago | `#D7F5E3` | `#146C43` | 5,55 |
| Pendente | `#FFF1C9` | `#8A5A00` | 5,27 |
| Vencido / Atenção | `#FDE3E0` | `#B42318` | 5,40 |

Todo chip leva **ícone + texto**, como nos boards, para não depender só da cor.
Adicionar também **"Vence hoje"** e **"Vence amanhã"** (usar o estilo Pendente).

### 3.4 Tipografia

| Papel | Fonte | Observação |
|---|---|---|
| Logo, splash, números de celebração | **Press Start 2P** | Muito larga; usar só em textos curtos e em múltiplos de 8 px |
| Títulos de tela, rótulos, botões | **Pixelify Sans** | Mais legível; foi a escolhida para o dia a dia |
| Corpo e **valores em R$** | Fonte atual (Bricolage Grotesque) ou Inter | Com `font-variant-numeric: tabular-nums` |

Motivo: fonte pixel em valores financeiros prejudica a leitura e a conferência de
centavos. Os próprios boards usam fonte comum nos números do celular.

As duas fontes pixel estão disponíveis em `@fontsource` com licença OFL-1.1. No Next.js,
`next/font/google` baixa a fonte no build e a serve do próprio domínio, então funciona
no app estático e offline.

### 3.5 Grade, bordas e sombras

- Unidade de "pixel" da interface: **4 px**. Espaçamentos em múltiplos de 4.
- **Sem `border-radius`.** Os cantos são cortados em degrau (técnica abaixo).
- Borda de **4 px** em cards e botões, **2 px** em chips e campos.
- Sombra dura, sem desfoque: `4px 4px 0 var(--sombra)`.
- Imagens pixel: `image-rendering: pixelated`, sempre em escala inteira (×2, ×3, ×4).

---

## 4. Componentes

### 4.1 Caixa pixel (base de cards, botões e campos)

Cantos em degrau feitos com sombras, sem imagem:

```css
.pixel-box {
  margin: 4px; /* espaço para a borda não ser cortada */
  background: var(--superficie);
  box-shadow:
    0 -4px 0 0 var(--borda),
    0 4px 0 0 var(--borda),
    -4px 0 0 0 var(--borda),
    4px 0 0 0 var(--borda);
}
.pixel-box--sombra {
  box-shadow:
    0 -4px 0 0 var(--borda), 0 4px 0 0 var(--borda),
    -4px 0 0 0 var(--borda), 4px 0 0 0 var(--borda),
    8px 8px 0 0 rgba(15, 45, 38, 0.25);
}
```

### 4.2 Lista de componentes

| Componente | Comportamento |
|---|---|
| `BotaoPixel` principal | Fundo `pixel-deep`, texto `pixel-foam`, ícone "+" opcional. Pressionado: desce 4 px e some a sombra. Altura mínima 48 px |
| `BotaoPixel` secundário | Fundo da superfície, borda 4 px, texto `pixel-ink` |
| `BotaoIcone` | Quadrado 48×48 com ícone centralizado (casa, gráfico, alvo, engrenagem) |
| `ChipStatus` | Pago / Pendente / Vencido / Vence hoje, com ícone + texto |
| `CardSaldo` | Escuro (`pixel-deep`), "Saldo previsto no fim do mês", valor grande, seta de tendência, selo de resultado, e Entradas × Despesas lado a lado |
| `BarraProgresso` | Trilho claro e preenchimento `pixel-mint`, em blocos (segmentos de 4 px). Texto "6 de 10 pagas" |
| `ItemChecklist` | Caixa de marcar quadrada de 28 px com check pixel, nome, valor à direita. Paga: texto riscado e check cheio |
| `Cabecalho` | Mascote 32 px + "ContaCerta" + engrenagem |
| `CampoValor` | Mesma caixa pixel, valor em fonte legível |

### 4.3 Ícones

Usar a biblioteca **`pixelarticons`** (licença MIT, grade 24×24, SVG e componentes React)
no lugar dos ícones do `lucide-react`. Mapear: casa → Mês, gráfico → Meses, alvo → Metas
ou Simular, engrenagem → Ajustes, "+" → Adicionar, check, lixeira, lápis, download e upload.
A moeda com cifrão é um sprite próprio (seção 5.3), não um ícone da biblioteca.

### 4.4 Navegação inferior

Manter as 5 abas atuais (Mês, Adicionar, Meses, Simular, Ajustes). Adicionar fica no
centro como botão principal em destaque. Aba ativa: fundo `pixel-mint` e borda grossa;
inativa: só o ícone com rótulo.

---

## 5. Mascote

### 5.1 Estados e onde aparecem

| Estado | Quando |
|---|---|
| **Feliz** (com moeda) | Cabeçalho, lançamento salvo, saldo positivo |
| **Animado** (braços para cima) | Boas-vindas e fim do cadastro |
| **Organizando** (prancheta) | Tela Mês, checklist, importar extrato |
| **Pensando** | Simular, cálculos, simulação "posso comprar isso?" |
| **Conquista / Comemorando** | Todas as contas do mês pagas, meta atingida |
| **Descansando / Dormindo** | Mês sem lançamentos (tela vazia) |
| **Preocupado** *(a criar)* | Mês no vermelho, conta vencida, previsão negativa |

### 5.2 Regras de uso

- No máximo **1 mascote por tela**, em tamanho pequeno (32 a 64 px), exceto telas vazias
  e boas-vindas.
- **Nunca comemorar com saldo negativo.** Nesses casos usar o Preocupado, com texto
  calmo e objetivo, sem culpa.
- Animação simples: 2 quadros com `steps()` em CSS, em loop lento. Com
  `prefers-reduced-motion`, ficar parado no primeiro quadro.
- O mascote não substitui informação: todo estado precisa ter texto equivalente.
- Sugestão: dar um **nome** ao mascote. Ajuda na marca e nas mensagens.

### 5.3 Sprites (o que precisa ser produzido)

Pedir ao ilustrador, ou gerar com IA e depois limpar à mão:

- **Grade fixa de 64×64 px** para o mascote, cores indexadas (uma paleta pequena, de
  6 a 8 cores), **sem suavização** e fundo transparente.
- Uma folha com cada estado da seção 5.1, 2 quadros por estado.
- Moeda 16×16 (cifrão), cédula 24×16, baú do tesouro, árvore e grama para ilustrações.
- Entregar em **PNG** (ou WebP sem perdas) em 1×. O app escala em inteiros.
- Cabeça do mascote em **16×16** e **32×32** para favicon e cabeçalho, desenhada à
  parte, não reduzida da versão grande.

---

## 6. Telas

| Tela | O que muda |
|---|---|
| **Mês** | Cabeçalho com mascote; `CardSaldo` com Previsão; Entradas e Despesas; barra "X de Y pagas"; checklist em `ItemChecklist`; mascote Organizando no vazio |
| **Adicionar** | Campos em caixa pixel; "Pagou com" em três botões quadrados (Pix, Boleto, Cartão); parcelas só se for cartão; salvar com mascote Feliz |
| **Meses** | Barras em blocos pixel; mês negativo com borda vermelha e o mascote Preocupado no topo |
| **Simular** | Mascote Pensando; resultados em cards pixel; plano com barra em blocos |
| **Metas** | Baú do tesouro que "enche" conforme o progresso; Conquista ao atingir |
| **Ajustes** | Cartões, tema, backup; bloco de backup com o baú como ilustração |
| **Splash e cadastro** | Mascote Animado, logo pixel e slogan |

---

## 7. Texto e tom

Amigável, curto e direto, com no máximo uma frase de apoio. Exemplos:

| Situação | Mensagem |
|---|---|
| Mês no azul | "Tudo certo por aqui! Seu mês fecha com R$ X de sobra." |
| Tudo pago | "Conquista! Todas as contas do mês estão pagas." |
| Mês no vermelho | "Atenção: o mês fecha R$ X abaixo. Veja o que dá para ajustar." |
| Conta vencida | "A conta Internet venceu há 2 dias." |
| Sem lançamentos | "Nada por aqui ainda. Que tal começar pela primeira conta?" |
| Backup antigo | "Faz tempo que você não exporta um backup." |

Dicas do mascote devem sair de **regras locais** (por exemplo, "faltam 3 contas",
"seu mês melhora em Janeiro"), sem chamar nenhum serviço externo.

---

## 8. Identidade e arquivos para o PWA

- **Logo principal:** "ContaCerta" em fonte pixel + mascote.
- **Ícone do app:** cabeça do mascote sobre quadrado `#145A52` com borda pixel. Para o
  ícone *maskable*, manter o desenho dentro de 60% centrais.
- **Favicon:** a cabeça em 16×16 e 32×32, desenhada à mão em grade.
- Exportar com **vizinho mais próximo** (sem suavizar): `icon-192.png`, `icon-512.png`,
  `icon-maskable-512.png`, `apple-touch-icon.png`, `favicon.ico`.
- `theme_color` do manifest: `#145A52`. `background_color`: `#E8F5EE`.
- Atualizar o `LEIA-ME` dos ícones antigos e remover os arquivos da logo anterior.

---

## 9. Acessibilidade e desempenho

- Contrastes da seção 3; nenhum texto em `#6EE7B7` sobre fundo claro.
- Alvos de toque de no mínimo 44 px (botões de ícone com 48).
- Nome acessível em todo botão só com ícone; o mascote usa `alt=""` quando decorativo.
- Sprites pequenos em PNG, pré-carregados pelo service worker para funcionar offline.
- Carregar só os pesos de fonte usados; `font-display: swap`.
- Respeitar `prefers-reduced-motion` em toda animação de sprite.

---

## 10. Plano de implementação

1. **Tokens e fontes:** variáveis CSS dos dois temas, Pixelify Sans e Press Start 2P via
   `next/font`, classes de caixa pixel.
2. **Componentes base:** botões, chips, checklist, barra de progresso, card de saldo,
   campos. Trocar `lucide-react` por `pixelarticons`.
3. **Telas na ordem:** Mês, Adicionar, Meses, Simular, Ajustes, depois Metas.
4. **Mascote:** componente `<Mascote estado="feliz" tamanho={48} />` com os sprites e a
   animação de 2 quadros. Começar com os estados que já têm arte e deixar o Preocupado
   por último.
5. **Marca e PWA:** logo, ícones, favicon, splash e manifest.
6. **Revisão:** contraste, modo escuro, `prefers-reduced-motion`, teste offline e
   Lighthouse.

### Critérios de aceite

- [ ] Nenhuma tela usa `border-radius`; os cantos são em degrau.
- [ ] Todo valor em R$ usa fonte legível com números tabulares.
- [ ] Os dois temas passam nos contrastes da seção 3.
- [ ] Nenhum estado de celebração aparece com saldo negativo.
- [ ] Sprites nítidos (sem borrão) em todos os tamanhos de tela.
- [ ] O app continua funcionando 100% offline e sem chamadas externas, sem chat com IA.
- [ ] Ícones do PWA gerados a partir do novo mascote.

---

## 11. Pendências

- Definir o **nome do mascote**.
- Criar a expressão **Preocupado**.
- Confirmar a **paleta final** (seção 3) e os valores de status.
- Produzir os **sprites reais** (seção 5.3) e revisar originalidade e direitos do desenho.
- Decidir se o tema escuro entra já no primeiro lançamento ou depois.
