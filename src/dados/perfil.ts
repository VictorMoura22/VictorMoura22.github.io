/**
 * Dados de perfil, num só lugar.
 *
 * Os campos com `null` são os que faltam o Victor escrever. Eles NÃO aparecem
 * no site publicado: cada página omite a seção quando o dado é null, e em
 * desenvolvimento mostra um marcador de pendência no lugar. Assim o site pode
 * ir ao ar sem placeholders vazando, e há um único ponto para preencher depois.
 *
 * Para preencher: troque o null pelo texto ou pela URL. Nada mais precisa mudar.
 */

export const perfil = {
  nome: 'Victor Gabriel Santos de Moura',
  nomeCurto: 'Victor Moura',
  curso: 'Bacharelado em Matemática',
  instituicao: 'Instituto de Matemática, UFAL',
  cidade: 'Maceió',
  linhaCurso: 'Bacharelando em Matemática — UFAL',

  email: 'victor.moura@ctec.ufal.br',
  github: 'https://github.com/VictorMoura22',

  // ── Pendentes ────────────────────────────────────────────
  /** Descrição de perfil para a página Sobre. Alguns parágrafos. */
  descricao: null as string[] | null,

  /** URL do Currículo Lattes. */
  lattes: null as string | null,

  /** Menção à orientação: nome e vínculo. Texto do próprio Victor. */
  orientacao: null as string | null,
} as const;

/** true quando o dado ainda não foi preenchido. */
export const pendente = (v: unknown) => v === null || v === undefined || v === '';
