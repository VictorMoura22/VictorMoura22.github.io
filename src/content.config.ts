import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Projetos: trabalhos com página própria. Picard é o primeiro (Fase 3).
const projetos = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projetos' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    /** Rascunhos não entram no build de produção. */
    draft: z.boolean().default(false),
    /** Destacado na home. */
    featured: z.boolean().default(false),
    /** Linha de contexto curta, ex.: "Viana & Espinar, IMPA 2025". */
    contexto: z.string().optional(),
    /**
     * Animação de fundo desta página. O nome tem de existir no registro
     * em src/components/animacoes/registro.ts.
     */
    animacao: z.string().optional(),
  }),
});

// Notas: textos curtos de matemática, com LaTeX.
const notas = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/notas' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    /** Animação de fundo — ver registro das animações. */
    animacao: z.string().optional(),
  }),
});

export const collections = { projetos, notas };
