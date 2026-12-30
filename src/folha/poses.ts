/**
 * Onde a folha fica em cada seção. Uma seção escolhe a sua com `data-pose="nome"`.
 *
 * forma: índice em FORMAS (-1 = a que a pessoa escolheu nos botões)
 * x, y:  posição, de -1 a 1; z: tamanho; giro: radianos nos três eixos
 */
export interface Pose {
  forma: number;
  x: number;
  y: number;
  z: number;
  giro: readonly [number, number, number];
  /** Seção de fundo escuro: a frente da folha fica clara. */
  escuro?: boolean;
}

export const FORMAS = [
  { nome: 'Plano', texto: 'Curvatura zero em todo ponto.' },
  { nome: 'Sela', texto: 'Sobe numa direção e desce na outra: z = x² − y².' },
  { nome: 'Onda', texto: 'x · sen(1/x) oscila cada vez mais rápido perto do zero, sem deixar de ser contínua.' },
  { nome: 'Helicoide', texto: 'Uma reta que gira enquanto sobe. Vira o catenoide sem esticar nem rasgar.' },
  { nome: 'Catenoide', texto: 'A forma da película de sabão entre dois anéis. Vira o helicoide sem esticar nem rasgar.' },
  { nome: 'Möbius', texto: 'Uma meia-volta antes de colar as pontas, e a folha passa a ter um lado só.' },
] as const;

export const MOBIUS = 5;

/** Plano, sela e onda são largos: na forma escolhida ficam menores e de lado. */
export const GIRO_ABERTAS = [[0.35, -0.5, 0.16], [0.9, 0.35, 0.5], [1, -0.25, -0.4]] as const;

/** Cada pose tem a versão de computador e a de celular. */
export const POSES: Record<string, readonly [Pose, Pose]> = {
  // Abaixo da tela: ao rolar, a folha sobe do piso da foto.
  capa: [
    { forma: 0, x: 0.44, y: -2.4, z: 1, giro: [1.3, 0.2, 0.2], escuro: true },
    { forma: 0, x: 0, y: -2.4, z: 0.88, giro: [1.3, 0.2, 0.2], escuro: true },
  ],
  formas: [
    { forma: -1, x: 0.44, y: -0.04, z: 1.02, giro: [0.75, 0.35, 0.2], escuro: true },
    { forma: -1, x: 0, y: 0.12, z: 0.88, giro: [0.75, 0.35, 0.2], escuro: true },
  ],
  indice: [
    { forma: 4, x: 0.5, y: -0.02, z: 1.1, giro: [1.1, 0.3, 0.3] },
    { forma: 4, x: 0.52, y: -0.5, z: 0.85, giro: [1.1, 0.3, 0.3] },
  ],
  projetos: [
    { forma: 4, x: 0.6, y: -0.06, z: 1.05, giro: [0.5, 0.2, 0.5] },
    { forma: 4, x: 0.56, y: 0.6, z: 0.5, giro: [0.5, 0.2, 0.5] },
  ],
  notas: [
    { forma: 2, x: 0.72, y: 0, z: 0.86, giro: [1, -0.25, 1], escuro: true },
    { forma: 2, x: 0.5, y: 0.6, z: 0.46, giro: [1, -0.25, -0.4], escuro: true },
  ],
  resumo: [
    { forma: MOBIUS, x: 0.52, y: -0.04, z: 1, giro: [0.6, -0.5, 0.5] },
    { forma: MOBIUS, x: 0.1, y: 0.2, z: 0.85, giro: [0.6, -0.5, 0.5] },
  ],
  plano: [
    { forma: 0, x: 0.58, y: 0, z: 1, giro: [0.35, -0.5, 0.16] },
    { forma: 0, x: 0.1, y: 0.36, z: 0.9, giro: [0.35, -0.5, 0.16] },
  ],
  sela: [
    { forma: 1, x: 0.58, y: 0, z: 1, giro: [0.9, 0.35, 0.5] },
    { forma: 1, x: 0, y: 0.36, z: 0.92, giro: [0.9, 0.35, 0.5] },
  ],
  onda: [
    { forma: 2, x: 0.64, y: -0.04, z: 0.86, giro: [1, -0.25, -0.4] },
    { forma: 2, x: 0, y: 0.36, z: 0.85, giro: [1, -0.25, -0.4] },
  ],
  contato: [
    { forma: 3, x: 0.3, y: 0.3, z: 0.92, giro: [0.2, 0.9, 1.5] },
    { forma: 3, x: 0, y: 0.24, z: 0.98, giro: [0.2, 0.9, 1.5] },
  ],
  // Fora da tela, para páginas de leitura.
  fora: [
    { forma: 2, x: 2.4, y: 0, z: 0.86, giro: [1, -0.25, -0.4] },
    { forma: 2, x: 2.6, y: 0.36, z: 0.85, giro: [1, -0.25, -0.4] },
  ],
};
