# Site pessoal de Victor Moura

Site em Astro, publicado em **https://victormoura.vercel.app**

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # gera dist/ (o primeiro build converte as fotos e leva cerca de 1 min)
```

O Node pode não estar no PATH do shell no Windows. Nesse caso, use `C:\Program Files\nodejs`.

## Branches

| Branch | Papel |
| --- | --- |
| `astro` | Produção. Um push nela publica o site na Vercel. |
| `main` | Site antigo, servido pelo GitHub Pages em victormoura22.github.io. |

Fazer merge de `astro` em `main` quebra o GitHub Pages: a `main` serve o `index.html`
da raiz, que na `astro` virou `referencia/site-antigo.html`.

## Estrutura

```
src/
├── dados/perfil.ts       nome, links, resumo e trajetória: fonte única
├── dados/conteudo.ts     listas publicadas e datas
├── folha/                a folha 3D: poses.ts (onde e como), folha.ts (movimento), webgl.ts (desenho)
├── fotos/                originais tratados; o Astro gera AVIF e WebP em vários tamanhos
├── layouts/Pagina.astro  head, menu, canvas da folha
├── components/           Barra, Linha (item de lista) e os blocos usados nos textos
├── content/              um .mdx por projeto ou nota
├── pages/
└── styles/site.css       cores, tipografia e texto corrido
```

## Como adicionar

- **Projeto ou nota:** crie um `.mdx` em `src/content/projetos/` ou `src/content/notas/`.
  O nome do arquivo vira o endereço. O modelo é `notas/exemplo-como-escrever-uma-nota.mdx`.
  `draft: true` mostra só em desenvolvimento.
- **Item da trajetória:** acrescente em `trajetoria`, em `src/dados/perfil.ts`.
- **Foto:** coloque em `src/fotos/` e use `<Picture>`. Antes, remova os metadados (o
  celular grava a localização) e borre placas legíveis.
- **Seção com a folha:** `data-pose="nome"`, com a pose definida em `src/folha/poses.ts`.

## Design (dezembro de 2026)

- Bege, creme e preto, com caramelo de destaque, escolhidos por Victor. O caramelo é cor de
  figura: não tem contraste para texto sobre bege.
- A capa é uma foto de Victor na UFAL. O piso começa a 0,894 largura do topo da foto, e
  a posição do nome depende disso (`pages/index.astro`). Outra foto pede outro número.
- Uma folha em 3D acompanha o site e troca de forma a cada seção. O canvas sobrevive à
  troca de página com `transition:persist`.
- Fonte Mona Sans variável, servida pelo próprio site. A largura muda como parte do movimento.
- Um tema só. O alternador claro/escuro do design anterior saiu.

## Pendências

- [ ] Iniciação científica com o professor Hilário Alencar, prevista para agosto de 2026:
      acrescentar à `trajetoria` quando Victor confirmar.
- [ ] Mais fotos de Victor em Sobre mim.
- [ ] Corrigir duas tabelas do relatório do Picard (abaixo) se ele for reutilizado.
- [ ] Sumário na página do Picard, que é longa.

## Decisões de conteúdo

- Não nichar em área: sem "foco em X" nem lista de interesses.
- Sem LinkedIn por ora.
- O relatório oficial prevalece sobre o site antigo quando divergem.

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

## Detalhes técnicos que custaram tempo

- **Cache do Astro 7 fica em `node_modules/.astro/`**, não em `.astro/`.
- **LaTeX em prop de componente exige `String.raw`.**
- **Nunca use `<` ou `>` dentro de atributo de componente no MDX.** O componente é
  descartado sem erro no build.
- **Datas precisam de `timeZone: 'UTC'`**, senão em Brasília sai o dia anterior.
- **Script de página:** módulo roda uma vez só. Para reagir à troca de página, use
  `astro:page-load`.
