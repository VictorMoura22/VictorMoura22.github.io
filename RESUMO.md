# Site pessoal — Victor Moura

Site em Astro, publicado em **https://victormoura.vercel.app**

Migração do site de página única (`portfolio.html`/`index.html`, HTML+CSS+JS puro)
para um site extensível, onde cada projeto e cada nota é um arquivo de conteúdo.

---

## Como trabalhar no site

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # gera dist/
```

O Node fica em `C:\Program Files\nodejs` e pode não estar no PATH do shell —
nesse caso, use o caminho completo ou adicione ao PATH da sessão.

**Verificar se um deploy subiu:** procure algo que só exista na versão nova. Já
aconteceu um falso positivo aqui — procurei "IM-UFAL" e a string já existia no
texto antigo, então o teste passou antes do deploy terminar.

**Publicar:** `git push origin astro`. A Vercel reconstrói e publica sozinha em
menos de um minuto. Não há processo rodando em segundo plano; a Vercel é a única
peça automatizada.

---

## Branches — atenção

| Branch | Papel |
| --- | --- |
| `astro` | **O site atual.** Todo o trabalho acontece aqui. É a branch de produção na Vercel. |
| `main` | O site antigo, ainda servido pelo GitHub Pages em victormoura22.github.io. **Intocada.** |

> **Cuidado:** fazer merge de `astro` em `main` **quebra o GitHub Pages**. A `main`
> serve o `index.html` da raiz, e na `astro` esse arquivo virou
> `referencia/site-antigo.html` — a raiz ficaria sem index. Se um dia quiser
> migrar o Pages, isso precisa ser feito deliberadamente, não por merge.

---

## Estrutura

```
src/
├── dados/perfil.ts          # nome, email, links — FONTE ÚNICA
├── layouts/BaseLayout.astro # head, nav, footer, KaTeX, View Transitions, tema
├── components/
│   ├── animacoes/
│   │   ├── Animacao.astro       # resolve o nome do frontmatter -> componente
│   │   ├── CampoVetorial.astro  # fundo da página do Picard
│   │   └── PranchaHome.astro    # 4 figuras numa composição, na home
│   ├── TemaToggle.astro     # alterna papel/lousa
│   ├── Card.astro           # hover triplo
│   ├── Filterable.astro     # busca + tags ao vivo
│   ├── Stagger.astro        # entrada em sequência
│   ├── FormulaBox.astro     # fórmula com rótulo (KaTeX no build)
│   ├── ErrorTable.astro     # tabela numérica com tons good/mid/bad/floor
│   ├── CodeBlock.astro      # código com Shiki + download
│   ├── SectionHeader.astro
│   ├── Figura.astro         # imagem com legenda e dimensões explícitas
│   └── Pendente.astro       # marcador que só aparece em dev
├── content/
│   ├── projetos/picard.mdx  # 215 fórmulas, 16 tabelas, 5 códigos
│   └── notas/               # cada nota é um .mdx
├── pages/
└── styles/tokens.css        # paleta e escala tipográfica

public/pdfs/                 # relatório de Picard
referencia/site-antigo.html  # o site original, preservado
```

**Animação de fundo:** declare no frontmatter, `animacao: campo-vetorial`. O nome
tem de existir no registro em `components/animacoes/Animacao.astro`. Ausente ou
desconhecido não renderiza nada — página sem animação é estado válido.

**Temas:** papel (claro, padrão) e lousa (escuro), no botão da nav. Os tokens têm
os mesmos nomes nos dois; só os valores mudam. Nunca escreva cor fixa num
componente: ela não trocaria de tema.

**Paleta:** Euclides de Byrne (1847). Creme quente, tinta quase preta, e três
cores de figura — vermelhão, cobalto, verde. O dourado é só da matemática
(caixas de fórmula, numeração de seção, legendas), onde funciona como superfície
e não como traço fino.

**Para adicionar conteúdo:** crie um `.mdx` em `src/content/projetos/` ou
`src/content/notas/`. O nome do arquivo vira a URL. Veja
`notas/exemplo-como-escrever-uma-nota.mdx` (marcado como rascunho) para o
formato — cabeçalho, LaTeX, tabelas e código.

`draft: true` no cabeçalho esconde do site publicado, mas mostra em dev.

---

## Pendências

### Conteúdo — só o Victor pode escrever

Em **`src/dados/perfil.ts`**:

- [x] `descricao` — redigida a partir do Lattes. Sem o GTAG (saindo do grupo) e
      sem o grupo de geometria diferencial (rotularia numa área, contra a
      decisão de não nichar).
- [x] `lattes` — preenchido.
- [ ] `orientacao` — **a IC começa em agosto de 2026, com o professor Hilário
      Alencar.** Preencher quando iniciar.

Enquanto forem `null`, as seções não aparecem no site publicado, e em dev
aparece um marcador dizendo o que falta. Nada de placeholder vaza para o ar.

### Divergências numéricas no Picard — RESOLVIDAS

As três foram decididas por evidência, não por escolha. **O relatório precisa de
correção nos dois primeiros pontos** se for reutilizado ou submetido.

1. **N_max(10⁻¹²) = 16.** O relatório se contradizia: Tabela 9 (p. 20) dizia 17,
   Tabela 13 (p. 26) dizia 16. Com δ\* = 1 temos M = C = 4 e Cε\* = 1, então a
   cota é 4/n!. Verificação: 4/15! = 3,06e−12 (não < 1e−12) e
   4/16! = 1,91e−13 (< 1e−12). Logo o mínimo é **16**. Os outros cinco valores da
   Tabela 9 batem com o cálculo — só o último é typo. A página usa 16.
   → **Corrigir a Tabela 9 do relatório.**

2. **EDO5.py: L = 30001.** O relatório (Tabela 10) e o site antigo diziam 20001.
   Rodando o código com os dois valores e comparando com a tabela de erros
   publicada: com L = 30001 os 8 valores batem exatamente; com L = 20001 os três
   últimos divergem (n=10: 1,38e−08 contra 1,49e−08 publicado; n=12: 2,13e−09
   contra 9,98e−10; n=14: 2,04e−09 contra 9,09e−10). O código é o que produziu os
   resultados. A página usa 30001.
   → **Corrigir a Tabela 10 do relatório.**

3. **`EDO4_v2.py` não existe no GitHub.** O relatório rotula o Listing 4 assim,
   mas o `EDO4.py` do repositório **é** a versão incremental. Os links de
   download apontam corretamente para `EDO4.py`. Só o nome no relatório está
   defasado.

### Outras

- [x] **Figuras do relatório** — oito incluídas, as de maior peso argumentativo,
      em `public/figuras/`. As outras treze seguem em
      `experimento-picard/Experimento-Picard/Figuras/` se algum dia fizerem falta.
- [ ] **Versões otimizadas dos códigos**, em arquivos separados (os originais
      ficam intocados porque o relatório os documenta). EDO1–3 são O(NL²) com
      laços Python puros. Ficam no repo `experimento-picard`.
- [ ] **Animações temáticas das notas** — Möbius em wireframe, esfera de Riemann
      com projeção estereográfica. A infraestrutura já existe; falta escrever as
      notas que as usariam.
- [ ] **Domínio próprio** — opcional. `victormoura.com`, `.com.br` e `.dev` estão
      ocupados por terceiros. `.math` não existe como TLD.
- [ ] **GitHub Pages** — decidir se migra para `victormoura22.github.io` (ver o
      aviso sobre branches acima) ou se desativa.

---

## Decisões tomadas (não reabrir sem motivo)

- **Não nichar em área.** Sem "foco em X", sem lista de interesses. Os projetos
  falam por si. Preserva liberdade para o site crescer.
- **Home enxuta.** Nome, linha do curso, navegação. Sem frase de boas-vindas.
- **Sem LinkedIn** por ora.
- **Uma animação por contexto.** O campo vetorial do Objetivo 5 vive na página
  do Picard, onde significa algo; a home tem a prancha de quatro figuras; as
  notas têm papel pautado como superfície e podem ter animação temática própria.
  Sobre e Contato ficam quietas de propósito.
- **Legibilidade acima da animação.** Nenhuma figura atrás de texto: garantia
  por layout (a figura pula o vão) e por máscara (buraco derivado da caixa
  medida). As duas juntas, não uma ou outra.
- **Relatório oficial prevalece** sobre o site antigo em caso de divergência —
  mas conflitos são sinalizados, não resolvidos por conta.

---

## Detalhes técnicos que custaram tempo

Registrados para não se redescobrir:

- **O campo vetorial é ressonante.** A frequência da forçante iguala a natural
  (daí o fator (1−t) da solução exata), então as trajetórias ganham amplitude e
  fogem da tela. O avanço de `t` precisa ficar no regime adiabático (`T_LENTO`
  pequeno face a `PASSO`) para as órbitas permanecerem quase fechadas.
- **LaTeX em prop de componente exige `String.raw`.** Em atributo HTML simples,
  `\\gamma` fica literal e o KaTeX recebe quebra de linha em vez de comando.
- **Nunca use `<` ou `>` dentro de atributo de componente no MDX.** O parser
  quebra a chamada silenciosamente: o componente é descartado e sobra a tag HTML
  crua, sem as props. Aconteceu em duas legendas de figura que continham
  "t > 0 e t < 0" — as imagens perderam `width`, `height` e `loading`, e o build
  passou sem erro. Escreva por extenso ("os lados positivo e negativo de t").
- **Cores da ErrorTable precisam do prefixo `.err-table td`.** Sem isso,
  `.err-table td { color }` vence `.good` por especificidade e tudo sai cinza.
  Esse bug existe no site antigo publicado.
- **Datas precisam de `timeZone: 'UTC'`** no `Intl.DateTimeFormat`. O frontmatter
  gera meia-noite UTC e, sem isso, o horário de Brasília mostra o dia anterior.
- **Rascunho precisa ser filtrado no `getStaticPaths`**, não só nas listagens.
  Sem isso, gera página acessível pela URL e entra no sitemap.
- **O cache de conteúdo do Astro 7 fica em `node_modules/.astro/`**, não em
  `.astro/`. Apagar só o segundo não limpa nada.
- **A regra de estilo de uma página não alcança o elemento de um componente**
  (escopos diferentes). Por isso a grade responsiva vive dentro do `Stagger`.
- **O campo vetorial do Objetivo 5 é ressonante** — a frequência da forçante
  iguala a natural, daí o fator (1−t) da solução exata. O avanço de `t` precisa
  ficar no regime adiabático, senão as trajetórias ganham amplitude e fogem da
  tela: 54 de 200 partículas escapavam em 13 s.
- **Máscara de legibilidade:** o raio do buraco tem de ser
  (meia-caixa + folga) / parada-do-gradiente. Com uma fração fixa o buraco sai
  menor que o texto — media 38% da altura contra os 45% necessários.
- **A pauta do papel e a entrelinha do texto têm de ser o mesmo valor**
  (`--pauta-passo`), senão as linhas atravessam as palavras.
