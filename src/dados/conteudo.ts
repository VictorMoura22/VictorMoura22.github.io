import { getCollection } from 'astro:content';

/** Itens publicados, do mais novo para o mais antigo. Rascunhos só em desenvolvimento. */
export async function publicados<C extends 'projetos' | 'notas'>(colecao: C) {
  const itens = await getCollection(colecao, ({ data }) => import.meta.env.DEV || !data.draft);
  return itens.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** O frontmatter gera meia-noite UTC: sem o fuso fixo, em Brasília sairia o dia anterior. */
export const formataData = (data: Date, opcoes: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('pt-BR', { ...opcoes, timeZone: 'UTC' }).format(data);
