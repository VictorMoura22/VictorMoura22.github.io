/**
 * Onde a folha fica em cada seção. Uma seção escolhe a sua com `data-pose="nome"`.
 *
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

/** Índices das formas, na ordem dos pesos em webgl.ts. */
const PLANO = 0;
const SELA = 1;
const ONDA = 2;
const HELICOIDE = 3;
const CATENOIDE = 4;
export const MOBIUS = 5;

/** Cada pose tem a versão de computador e a de celular. */
export const POSES: Record<string, readonly [Pose, Pose]> = {
  // Abaixo da tela: ao rolar, a folha sobe por baixo da foto.
  capa: [
    { forma: PLANO, x: 0.44, y: -2.4, z: 1, giro: [1.3, 0.2, 0.2] },
    { forma: PLANO, x: 0, y: -2.4, z: 0.88, giro: [1.3, 0.2, 0.2] },
  ],
  indice: [
    { forma: CATENOIDE, x: 0.5, y: -0.02, z: 1.1, giro: [1.1, 0.3, 0.3] },
    { forma: CATENOIDE, x: 0.52, y: -0.5, z: 0.85, giro: [1.1, 0.3, 0.3] },
  ],
  projetos: [
    { forma: CATENOIDE, x: 0.6, y: -0.06, z: 1.05, giro: [0.5, 0.2, 0.5] },
    { forma: CATENOIDE, x: 0.56, y: 0.6, z: 0.5, giro: [0.5, 0.2, 0.5] },
  ],
  notas: [
    { forma: ONDA, x: 0.72, y: 0, z: 0.86, giro: [1, -0.25, 1], escuro: true },
    { forma: ONDA, x: 0.5, y: 0.6, z: 0.46, giro: [1, -0.25, -0.4], escuro: true },
  ],
  resumo: [
    { forma: MOBIUS, x: 0.52, y: -0.04, z: 1, giro: [0.6, -0.5, 0.5] },
    { forma: MOBIUS, x: 0.1, y: 0.2, z: 0.85, giro: [0.6, -0.5, 0.5] },
  ],
  plano: [
    { forma: PLANO, x: 0.58, y: 0, z: 1, giro: [0.35, -0.5, 0.16] },
    { forma: PLANO, x: 0.1, y: 0.36, z: 0.9, giro: [0.35, -0.5, 0.16] },
  ],
  sela: [
    { forma: SELA, x: 0.58, y: 0, z: 1, giro: [0.9, 0.35, 0.5] },
    { forma: SELA, x: 0, y: 0.36, z: 0.92, giro: [0.9, 0.35, 0.5] },
  ],
  onda: [
    { forma: ONDA, x: 0.64, y: -0.04, z: 0.86, giro: [1, -0.25, -0.4] },
    { forma: ONDA, x: 0, y: 0.36, z: 0.85, giro: [1, -0.25, -0.4] },
  ],
  catenoide: [
    { forma: CATENOIDE, x: 0.58, y: 0, z: 1, giro: [0.9, 0.4, -0.35] },
    { forma: CATENOIDE, x: 0.05, y: 0.36, z: 0.82, giro: [0.9, 0.4, -0.35] },
  ],
  contato: [
    { forma: HELICOIDE, x: 0.3, y: 0.3, z: 0.92, giro: [0.2, 0.9, 1.5] },
    { forma: HELICOIDE, x: 0, y: 0.24, z: 0.98, giro: [0.2, 0.9, 1.5] },
  ],
  // Fora da tela, para páginas de leitura.
  fora: [
    { forma: ONDA, x: 2.4, y: 0, z: 0.86, giro: [1, -0.25, -0.4] },
    { forma: ONDA, x: 2.6, y: 0.36, z: 0.85, giro: [1, -0.25, -0.4] },
  ],
};
