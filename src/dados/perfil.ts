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
  /**
   * Descrição de perfil para a página Sobre, um parágrafo por item.
   *
   * Redigida a partir do Currículo Lattes. Ficaram de fora, a pedido do Victor:
   * o GTAG, do qual está saindo, e o grupo de geometria diferencial — este
   * porque rotularia numa área, contra a decisão de não nichar o site.
   */
  descricao: [
    'Concluí o Ensino Médio Técnico no Instituto Federal de Alagoas (IFAL). Atualmente sou bacharelando em Matemática no Instituto de Matemática da Universidade Federal de Alagoas (IM-UFAL), em Maceió.',
    'Fui monitor de Álgebra Linear no IM-UFAL em 2024.1, e concluí com conceito A o curso de verão em Análise na Reta da Universidade Federal de Santa Maria, em 2025.',
    'Este site reúne o que produzo: os projetos, com o experimento sobre o método de Picard como o mais desenvolvido até aqui, e notas de estudo.',
  ] as string[] | null,

  /** URL do Currículo Lattes. */
  lattes: 'http://lattes.cnpq.br/2376361460859138' as string | null,

  /**
   * Menção à orientação. Deixada de fora por ora: a IC começa oficialmente em
   * agosto de 2026, com o professor Hilário Alencar. Preencher quando iniciar.
   */
  orientacao: null as string | null,
} as const;

/** true quando o dado ainda não foi preenchido. */
export const pendente = (v: unknown) => v === null || v === undefined || v === '';
