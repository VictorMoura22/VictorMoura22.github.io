# Site pessoal — Victor Moura

Site em Astro, publicado em **https://victormoura.vercel.app**

Migração do site de página única (`portfolio.html` / `index.html`, HTML+CSS+JS puro)
para um site extensível, onde cada projeto e cada nota é um arquivo de conteúdo.

---

## Como trabalhar no site

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # gera dist/
```

O Node fica em `C:\Program Files\nodejs` e pode não estar no PATH do shell —
nesse caso use o caminho completo ou adicione ao PATH da sessão.

**Publicar:** `git push origin astro`. A Vercel reconstrói e publica sozinha em
menos de um minuto. Não há processo rodando em segundo plano; a Vercel é a única
peça automatizada.

**Verificar se um deploy subiu:** procure algo que só exista na versão nova. Já
houve falso positivo aqui — procurei "IM-UFAL" e a string já existia no texto
antigo, então o teste passou antes do deploy terminar.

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
├── dados/perfil.ts              # nome, email, links — FONTE ÚNICA
├── layouts/BaseLayout.astro     # head, nav, footer, KaTeX, View Transitions, tema
├── components/
│   ├── animacoes/
│   │   ├── base.ts              # ciclo de vida comum + regiões livres
│   │   ├── Animacao.astro       # registro: nome do frontmatter → componente
│   │   ├── CampoVetorial.astro  # projeto Picard
│   │   ├── PranchaHome.astro    # home: 4 figuras numa composição
│   │   ├── Construcao.astro     # Sobre: régua e compasso
│   │   ├── Grafo.astro          # Contato: arestas se desenhando
│   │   └── EscritaPapel.astro   # Notas: símbolos aparecendo
│   ├── TemaToggle.astro         # alterna papel / lousa
│   ├── Card.astro               # hover triplo
│   ├── Filterable.astro         # busca + tags ao vivo
│   ├── Stagger.astro            # entrada em sequência; modo "escrita"
│   ├── FormulaBox.astro         # fórmula com rótulo (KaTeX no build)
│   ├── ErrorTable.astro         # tabela numérica, tons good/mid/bad/floor
│   ├── CodeBlock.astro          # código com Shiki nos dois temas + download
│   ├── Figura.astro             # imagem com legenda e dimensões explícitas
│   ├── SectionHeader.astro
│   ├── Nav.astro · Footer.astro
│   └── Pendente.astro           # marcador que só aparece em dev
├── content/
│   ├── projetos/picard.mdx      # 215 fórmulas, 16 tabelas, 5 códigos, 8 figuras
│   └── notas/                   # cada nota é um .mdx
├── pages/
└── styles/tokens.css            # paleta, temas, escala tipográfica

public/figuras/                  # 8 figuras do relatório
public/pdfs/                     # relatório de Picard
referencia/site-antigo.html      # o site original, preservado
```

---

## Paleta e temas

**Paleta: Euclides de Byrne (1847)** — a edição dos *Elementos* em que Oliver
Byrne trocou as letras dos diagramas por figuras coloridas. Escolhida porque é
raríssima na web, é historicamente matemática, e porque **três cores de figura
resolvem um problema real**: com um único acento, as cinco animações do site
ficariam todas da mesma cor.

| Papel | Tinta | Vermelhão | Cobalto | Verde | Ouro |
| --- | --- | --- | --- | --- | --- |
| `#f4efe4` | `#1a1714` | `#a8362a` | `#24487e` | `#0f6540` | `#7d5f0d` |

O **cobalto** é o acento de interface (links, foco, item ativo). O **ouro** é
reservado à matemática — caixas de fórmula, numeração de seção, legendas — onde
funciona como superfície e não como traço fino. Vermelhão e verde são cores de
dado e de figura.

**Por que verde no lugar da mostarda, e não do vermelhão:** medindo a separação
de matiz, o par fraco da tríade original é vermelhão (6°) e mostarda (44°), só
38° de distância — em traço fino e translúcido os dois se confundiriam. Trocar a
mostarda leva o mínimo a 62° com a distribuição mais equilibrada (148/62/150).

**Dois temas:** papel (claro, padrão) e lousa (escuro), no botão da nav. Os
tokens têm os mesmos nomes nos dois; só os valores mudam. Papel é o padrão porque
texto matemático longo se lê melhor no claro — a página do Picard tem 215
fórmulas e 31 telas.

> **Nunca escreva cor fixa num componente.** Ela não trocaria de tema. Todas as
> cores do site são token, inclusive bordas de botão e fundos de hover.

Todas as combinações de texto foram medidas e passam WCAG AA nos dois temas.

---

## Animações

Uma por contexto, e cada uma significa algo:

| Página | Animação | Cor | Por quê |
| --- | --- | --- | --- |
| Home | Prancha de 4 figuras | todas | Como as pranchas dos livros do séc. XIX |
| Projeto Picard | Campo vetorial do Objetivo 5 | cobalto | Quem lê sobre Picard tem atrás o campo do próprio trabalho |
| Sobre | Construção com régua e compasso | grafite + cobalto | Proposição I.1 dos *Elementos*, que o Byrne desenhou |
| Contato | Grafo com arestas se desenhando | verde | A página é sobre ligação, e grafo é a matemática da ligação |
| Notas | Símbolos e trechos aparecendo | grafite + vermelhão | Ar de caderno sendo escrito |
| Listagem de projetos | nenhuma | — | — |

As quatro figuras da prancha da home: **triângulo de Sierpiński** (via triângulo
de Pascal módulo 2 — $\binom{n}{k}$ é ímpar exatamente quando `k & (n−k) == 0`),
**quadrado comutativo**, **curva de Lissajous** e **senoide viajante**.

**Como declarar:** no frontmatter de um projeto ou nota, `animacao: campo-vetorial`.
O nome tem de existir no registro em `components/animacoes/Animacao.astro`. Nome
ausente ou desconhecido não renderiza nada — página sem animação é estado válido.
As notas usam `escrita-papel` por padrão. A prancha da home é usada direto em
`index.astro`, sem passar pelo registro.

**Opacidade:** token `--anim-alfa`, 0,60 no claro e 0,48 no escuro. Medido: a
0,30 o contraste do traço dava 1,55 e as figuras quase não se viam; nesses
valores fica em torno de 2,6–3,0, visível como figura e muito longe do texto,
que tem 15,6.

**Legibilidade:** garantida por **layout**, não por máscara. Cada animação
conhece as caixas de texto e as regiões livres em volta delas, e só desenha onde
há espaço. Exceção deliberada: a construção do Sobre fica atrás do texto, a
pedido do Victor.

---

## Como adicionar conteúdo

Crie um `.mdx` em `src/content/projetos/` ou `src/content/notas/`. O nome do
arquivo vira a URL. Veja `notas/exemplo-como-escrever-uma-nota.mdx` (rascunho)
para o formato — cabeçalho, LaTeX, tabelas e código.

`draft: true` no cabeçalho esconde do site publicado e **não gera página**, mas
mostra em dev.

---

## Pendências

- [ ] **`orientacao` em `src/dados/perfil.ts`** — a IC começa em agosto de 2026,
      com o professor Hilário Alencar. Preencher quando iniciar. Enquanto for
      `null`, a seção não aparece no site e em dev aparece um marcador.
- [ ] **Corrigir duas tabelas do relatório** (ver abaixo) se ele for reutilizado,
      submetido ou impresso.
- [ ] **Versões otimizadas dos códigos**, em arquivos separados — os originais
      ficam intocados porque o relatório os documenta. EDO1–3 são $O(NL^2)$ com
      laços Python puros. Ficam no repo `experimento-picard`.
- [ ] **Animações temáticas das notas** — Möbius em wireframe, esfera de Riemann
      com projeção estereográfica. A infraestrutura já existe; faz sentido
      construir junto com a nota que vai usá-las.
- [ ] **Sumário da página do Picard** — 22.700px de altura, 31 telas, 8 seções e
      18 subseções, sem navegação interna.
- [ ] **Domínio próprio** — opcional. `victormoura.com`, `.com.br` e `.dev` estão
      ocupados por terceiros; `.math` não existe como TLD. O endereço
      `victormoura.vercel.app` é gratuito e adequado.
- [ ] **GitHub Pages** — decidir se migra para `victormoura22.github.io` (ver o
      aviso sobre branches) ou se desativa.

---

## Verificação dos códigos EDO1–5

Réplicas fiéis dos cinco códigos foram executadas e comparadas com os valores
publicados: **46 de 46 valores conferem exatamente.**

| Código | Resultado |
| --- | --- |
| EDO1 | 7/7 erros + as 7 cotas $4/n!$ |
| EDO2 | 12/12 (trapézio e retângulo) |
| EDO3 | 12/12 |
| EDO4 | sem tabela publicada; roda e converge (99 → 4,8×10⁻³) |
| EDO5 | 8/8, com L = 30001 |

**Os códigos estão corretos.** Os dois problemas encontrados são de documentação.

### Duas correções que o relatório precisa

1. **Tabela 9: $N_{\max}(10^{-12}) = 16$, não 17.** O relatório se contradizia —
   Tabela 9 (p. 20) dizia 17, Tabela 13 (p. 26) dizia 16. Com $\delta^* = 1$
   valem $M = C = 4$ e $C\varepsilon^* = 1$, logo a cota é $4/n!$. Como
   $4/15! = 3{,}06 \times 10^{-12}$ **não** é menor que $10^{-12}$ e
   $4/16! = 1{,}91 \times 10^{-13}$ é, o mínimo é **16**. Os outros cinco valores
   da Tabela 9 conferem com o cálculo, o que indica typo isolado.

2. **Tabela 10: EDO5 usa L = 30001, não 20001.** Rodando o código com os dois
   valores e comparando com a tabela de erros publicada: com 30001 os oito
   valores batem exatamente; com 20001 os três últimos divergem (n=10 dá
   1,38e−08 contra 1,49e−08 publicado; n=12 dá 2,13e−09 contra 9,98e−10; n=14 dá
   2,04e−09 contra 9,09e−10). O código é a fonte dos resultados.

3. **`EDO4_v2.py` não existe no GitHub.** O relatório rotula o Listing 4 assim,
   mas o `EDO4.py` do repositório **é** a versão incremental. Os links de
   download apontam corretamente para `EDO4.py`.

---

## Decisões tomadas (não reabrir sem motivo)

- **Não nichar em área.** Sem "foco em X", sem lista de interesses. Os projetos
  falam por si. Preserva liberdade para o site crescer. Por isso o GTAG e o grupo
  de geometria diferencial ficaram fora do texto do Sobre.
- **Home enxuta.** Nome, linha do curso, navegação, um destaque discreto. Sem
  frase de boas-vindas.
- **Sem LinkedIn** por ora.
- **Uma animação por contexto**, não decoração espalhada.
- **Legibilidade acima da animação** — com a exceção deliberada do Sobre.
- **Relatório oficial prevalece** sobre o site antigo em caso de divergência, mas
  conflitos são sinalizados, não resolvidos por conta. Quando há evidência
  decisiva (cálculo ou execução do código), ela decide.

---

## Detalhes técnicos que custaram tempo

Registrados para não se redescobrir.

**Astro e MDX**

- **Cache de conteúdo do Astro 7 fica em `node_modules/.astro/`**, não em
  `.astro/`. Apagar só o segundo não limpa nada.
- **LaTeX em prop de componente exige `String.raw`.** Em atributo HTML simples,
  `\\gamma` fica literal e o KaTeX recebe quebra de linha em vez de comando.
- **Nunca use `<` ou `>` dentro de atributo de componente no MDX.** O parser
  quebra a chamada silenciosamente: o componente é descartado e sobra a tag HTML
  crua, sem as props, e o build passa sem erro. Escreva por extenso.
- **Rascunho precisa ser filtrado no `getStaticPaths`**, não só nas listagens.
  Sem isso gera página acessível pela URL e entra no sitemap.
- **A regra de estilo de uma página não alcança o elemento de um componente**
  (escopos diferentes). Por isso a grade responsiva vive dentro do `Stagger`.
- **Datas precisam de `timeZone: 'UTC'`** no `Intl.DateTimeFormat`. O frontmatter
  gera meia-noite UTC e, sem isso, o horário de Brasília mostra o dia anterior.

**Animações**

- **Montar no topo do módulo não funciona.** Módulo ES é avaliado uma única vez,
  então nas navegações do ClientRouter o canvas era novo e nada o inicializava —
  a animação sumia até um F5. Use `iniciar()` de `base.ts`, que registra
  `astro:page-load` e marca o elemento para não montar duas vezes.
- **Nada de limiar fixo de layout.** Dois ramos com limiar ("margem acima de
  150px ou faixa acima de 130px") criaram uma zona morta: numa janela onde a
  margem media 94px e a faixa 29px, nenhum qualificava e a prancha não desenhava.
  Derive tudo da geometria medida.
- **Máscara CSS com buraco sobre o texto falha no mobile.** O buraco é derivado
  da caixa do texto, e no mobile o texto ocupa 100% da largura e 88% da altura:
  ele cobria o canvas inteiro. Garantia por layout não tem esse modo de falha.
- **Excluir o contêiner inteiro também falha no mobile**, porque ele ocupa a
  largura toda: 0 de 400 posições eram aceitas na escrita das notas. Excluir
  bloco por bloco deixa 94 de 400.
- **Quem reserva faixa tem de reservar primeiro.** A senoide e as figuras
  disputavam a mesma região livre no mobile e se sobrepunham.
- **O campo vetorial do Objetivo 5 é ressonante** — a frequência da forçante
  iguala a natural, daí o fator $(1-t)$ da solução exata. O avanço de `t` precisa
  ficar no regime adiabático, senão as trajetórias ganham amplitude e fogem da
  tela: 54 de 200 partículas escapavam em 13 s.
- **Órbitas fechadas não devem morrer na borda.** Quem sai pelo topo torna a
  descer; matar na borda cria partículas surgindo do nada.

**Cores**

- **Cores das tabelas de erro precisam do prefixo `.err-table td`.** Sem isso,
  `.err-table td { color }` vence `.good/.mid/.bad` por especificidade e tudo sai
  cinza. Esse bug existia no site publicado antigo.
- **Dois contrastes reprovavam em AA e foram corrigidos:** o dourado dos links
  (`#b8921c`, contraste 2,69) e o verde das tabelas (`#16a34a`, 3,02).
- **A pauta do papel e a entrelinha do texto têm de ser o mesmo valor**
  (`--pauta-passo`), senão as linhas atravessam as palavras.
- **Azul acinzentado sobre fundo escuro** é a estética padrão de ferramenta de
  dev. Foi testado como acento e descartado: trocava um clichê por outro.

---

*39 commits na branch `astro`. Última atualização deste resumo: julho de 2026.*
