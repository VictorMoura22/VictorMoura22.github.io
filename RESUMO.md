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
├── layouts/BaseLayout.astro # head, nav, footer, KaTeX, View Transitions
├── components/
│   ├── VectorField.astro    # campo vetorial da home (elemento-assinatura)
│   ├── Card.astro           # hover triplo
│   ├── Filterable.astro     # busca + tags ao vivo
│   ├── Stagger.astro        # entrada em sequência
│   ├── FormulaBox.astro     # fórmula com rótulo (KaTeX no build)
│   ├── ErrorTable.astro     # tabela numérica com tons good/mid/bad/floor
│   ├── CodeBlock.astro      # código com Shiki + download
│   ├── SectionHeader.astro
│   └── Pendente.astro       # marcador que só aparece em dev
├── content/
│   ├── projetos/picard.mdx  # 215 fórmulas, 16 tabelas, 5 códigos
│   └── notas/               # cada nota é um .mdx
├── pages/
└── styles/tokens.css        # paleta e escala tipográfica

public/pdfs/                 # relatório de Picard
referencia/site-antigo.html  # o site original, preservado
```

**Para adicionar conteúdo:** crie um `.mdx` em `src/content/projetos/` ou
`src/content/notas/`. O nome do arquivo vira a URL. Veja
`notas/exemplo-como-escrever-uma-nota.mdx` (marcado como rascunho) para o
formato — cabeçalho, LaTeX, tabelas e código.

`draft: true` no cabeçalho esconde do site publicado, mas mostra em dev.

---

## Pendências

### Conteúdo — só o Victor pode escrever

Tudo em **`src/dados/perfil.ts`**, trocando o `null` pelo valor:

- [ ] `descricao` — texto de perfil da página Sobre
- [ ] `lattes` — URL do Currículo Lattes
- [ ] `orientacao` — nome e vínculo do orientador

Enquanto forem `null`, as seções não aparecem no site publicado, e em dev
aparece um marcador dizendo o que falta. Nada de placeholder vaza para o ar.

### Divergências numéricas no Picard — precisam de decisão

1. **N_max(10⁻¹²) = 17 ou 16?** O relatório se contradiz: a Tabela 9 (p. 20) diz
   17 e a Tabela 13 (p. 26) diz 16, para a mesma quantidade (EDO4, F = x²,
   δ\* = 1, ε\* = 0,25). O site antigo reproduz as duas. `picard.mdx` migrou
   ambas fielmente, então a página hoje mostra os dois valores.
   Isso é cálculo analítico da recorrência — dá para verificar por conta.

2. **EDO5.py: L = 30001 ou 20001?** O código no repositório `experimento-picard`
   usa `L = 30001`. O relatório (Tabela 10) e o site antigo dizem `L = 20001`.
   A página usa 20001 (o relatório prevalece), mas o código é o que de fato
   produziu os resultados — pode ser o relatório que está defasado.

3. **`EDO4_v2.py` não existe no GitHub** *(resolvido, registrado)*. O relatório
   rotula o Listing 4 assim, mas o `EDO4.py` do repositório **é** a versão
   incremental. Os links de download apontam corretamente para `EDO4.py`.

### Outras

- [ ] **21 figuras do relatório** — não incluídas. Estão em
      `experimento-picard/Experimento-Picard/Figuras/`. O site antigo também não
      as tinha. Os gráficos de erro em escala log são o argumento visual mais
      forte do trabalho.
- [ ] **Revisão geral dos códigos EDO1–5**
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
- **Elemento-assinatura:** campo vetorial do Objetivo 5 no fundo da home.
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
