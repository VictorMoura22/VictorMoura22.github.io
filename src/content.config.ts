import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const comum = {
  title: z.string(),
  description: z.string(),
  date: z.coerce.date(),
  /** Rascunho aparece em `npm run dev` e não é publicado. */
  draft: z.boolean().default(false),
};

const projetos = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projetos' }),
  schema: z.object({
    ...comum,
    /** Área, em poucas palavras. Aparece na lista. */
    area: z.string(),
    /** Fonte ou contexto, ex.: "Viana & Espinar, IMPA 2025". */
    contexto: z.string().optional(),
    /** Botões no topo da página: relatório, código etc. */
    links: z.array(z.object({ texto: z.string(), url: z.string() })).default([]),
  }),
});

const notas = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/notas' }),
  schema: z.object(comum),
});

export const collections = { projetos, notas };
