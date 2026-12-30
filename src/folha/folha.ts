/**
 * A folha: um canvas só, que continua vivo entre as páginas (transition:persist)
 * e vai da pose de uma seção à da seguinte conforme a rolagem. Só desenha
 * enquanto algo se mexe.
 */
import { FORMAS, GIRO_ABERTAS, MOBIUS, POSES, type Pose } from './poses';
import { criaDesenho, type Cor } from './webgl';

const canvas = document.querySelector<HTMLCanvasElement>('#folha')!;
const desenha = criaDesenho(canvas);
const calmo = matchMedia('(prefers-reduced-motion: reduce)');
const largo = matchMedia('(min-width: 761px)');

const css = getComputedStyle(document.documentElement);
const cor = (token: string): Cor => {
  const h = css.getPropertyValue(token).trim();
  return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as unknown as Cor;
};
const CORES = {
  frente: cor('--folha'),
  frenteNoEscuro: cor('--folha-clara'),
  caramelo: cor('--caramelo'),
  sombra: cor('--preto'),
};

// 0–5 pesos das formas, 6–8 posição e tamanho, 9–11 giro, 12 fundo escuro
const alvo = new Float32Array(13);
const estado = new Float32Array(13);
const arraste = [0, 0];

let secoes: HTMLElement[] = [];
let meios: number[] = [];
let escolhida = MOBIUS;
let sopro = 0;
let fase = 0;
let ultimoY = 0;
let ultimoQuadro = 0;
let rodando = false;
let ponteiro: { x: number; y: number; secao: HTMLElement } | null = null;

const mistura = (a: number, b: number, t: number) => a + (b - a) * t;
const misturaCor = (a: Cor, b: Cor, t: number) =>
  a.map((c, i) => mistura(c, b[i], t)) as unknown as Cor;

function poseDe(secao: HTMLElement): Pose {
  const pose = (POSES[secao.dataset.pose!] ?? POSES.fora)[largo.matches ? 0 : 1];
  if (pose.forma >= 0) return pose;
  const aberta = GIRO_ABERTAS[escolhida];
  return aberta
    ? { ...pose, forma: escolhida, z: pose.z * 0.84, giro: aberta }
    : { ...pose, forma: escolhida };
}

function mede() {
  const densidade = Math.min(devicePixelRatio, largo.matches ? 2 : 1.75);
  canvas.width = canvas.clientWidth * densidade;
  canvas.height = canvas.clientHeight * densidade;
  // Em seção muito longa vale o começo dela, senão a troca levaria a página toda.
  meios = secoes.map((s) => s.offsetTop + Math.min(s.offsetHeight, innerHeight * 1.4) / 2);
  acorda();
}

function mira() {
  const y = scrollY + innerHeight / 2;
  let i = 0;
  while (i < secoes.length - 2 && y > meios[i + 1]) i++;
  const j = Math.min(i + 1, secoes.length - 1);
  const a = poseDe(secoes[i]);
  const b = poseDe(secoes[j]);

  // Parada perto do meio de cada seção, transição suave entre elas
  const bruto = (y - meios[i]) / (meios[j] - meios[i] || 1);
  const s = Math.max(0, Math.min(1, (bruto - 0.18) / 0.64));
  const t = s * s * (3 - 2 * s);

  for (let k = 0; k < 6; k++) alvo[k] = mistura(+(a.forma === k), +(b.forma === k), t);
  alvo[6] = mistura(a.x, b.x, t);
  alvo[7] = mistura(a.y, b.y, t);
  alvo[8] = mistura(a.z, b.z, t);
  for (let k = 0; k < 3; k++) alvo[9 + k] = mistura(a.giro[k], b.giro[k], t);
  alvo[12] = mistura(+!!a.escuro, +!!b.escuro, t);

  // No celular a folha sobe com a seção e some no meio da troca, para nunca cobrir o texto
  if (!largo.matches) alvo[7] += (mistura(y - meios[i], y - meios[j], t) * 2) / innerHeight;
  canvas.style.opacity = String(largo.matches ? 1 : 1 - Math.sin(Math.PI * t));
}

/** Matriz de rotação, por colunas. */
function rotacao(x: number, y: number, z: number) {
  const [a, b, c, d, e, f] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y), Math.cos(z), Math.sin(z)];
  return [c * e, a * f + b * d * e, b * f - a * d * e, -c * f, a * e - b * d * f, b * e + a * d * f, d, -b * c, a * c];
}

function quadro(agora: number) {
  // O horário do primeiro quadro pode ser anterior ao de acorda(): nunca deixar dt negativo
  const dt = Math.max(0, Math.min(0.05, (agora - ultimoQuadro) / 1000));
  ultimoQuadro = agora;
  mira();

  const k = calmo.matches ? 1 : 1 - Math.exp(-dt * 6.5);
  let movimento = 0;
  for (let i = 0; i < alvo.length; i++) {
    const d = alvo[i] - estado[i];
    estado[i] += d * k;
    movimento += Math.abs(d);
  }

  const velocidade = scrollY - ultimoY;
  ultimoY = scrollY;
  if (!calmo.matches) {
    sopro += (Math.max(-0.16, Math.min(0.16, velocidade * 0.0035)) - sopro) * (1 - Math.exp(-dt * 5));
    fase += dt * 5;
  }
  if (!ponteiro) for (const i of [0, 1]) arraste[i] *= Math.exp(-dt * 1.1);
  movimento += Math.abs(sopro) + Math.abs(arraste[0]) + Math.abs(arraste[1]);

  const frente = misturaCor(CORES.frente, CORES.frenteNoEscuro, estado[12]);
  desenha!({
    estado,
    rotacao: rotacao(estado[9] + arraste[1], estado[10] + arraste[0], estado[11]),
    sopro,
    fase,
    frente,
    verso: misturaCor(CORES.caramelo, frente, estado[MOBIUS]), // a faixa de Möbius tem um lado só
    destaque: CORES.caramelo,
    sombra: CORES.sombra,
  });

  rodando = !!ponteiro || movimento > 0.002;
  if (rodando) requestAnimationFrame(quadro);
}

function acorda() {
  if (rodando || !secoes.length) return;
  rodando = true;
  ultimoQuadro = performance.now();
  requestAnimationFrame(quadro);
}

function montaBotoes() {
  const grupo = document.querySelector('[data-formas]');
  if (!grupo) return;
  const texto = document.querySelector('[data-forma-texto]')!;
  const botoes = [...grupo.querySelectorAll('button')];
  const escolhe = (i: number) => {
    escolhida = i;
    texto.textContent = FORMAS[i].texto;
    botoes.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    acorda();
  };
  botoes.forEach((b, i) => b.addEventListener('click', () => escolhe(i)));
  escolhe(escolhida);
}

function arrasta() {
  document.addEventListener('pointerdown', (e) => {
    const el = e.target as Element;
    const secao = el.closest<HTMLElement>('[data-pose]:not([data-pose="fora"])');
    if (!secao || e.button || el.closest('a, button')) return;
    ponteiro = { x: e.clientX, y: e.clientY, secao };
    secao.setPointerCapture(e.pointerId);
    secao.classList.add('pega');
    acorda();
  });
  document.addEventListener('pointermove', (e) => {
    if (!ponteiro) return;
    arraste[0] += (e.clientX - ponteiro.x) * 0.008;
    arraste[1] = Math.max(-1.4, Math.min(1.4, arraste[1] + (e.clientY - ponteiro.y) * 0.006));
    ponteiro.x = e.clientX;
    ponteiro.y = e.clientY;
  });
  const solta = () => {
    if (!ponteiro) return;
    ponteiro.secao.classList.remove('pega');
    arraste[0] %= Math.PI * 2;
    ponteiro = null;
  };
  document.addEventListener('pointerup', solta);
  document.addEventListener('pointercancel', solta);
}

if (desenha) {
  const observador = new ResizeObserver(mede);
  addEventListener('scroll', acorda, { passive: true });
  addEventListener('resize', mede);
  arrasta();

  let primeira = true;
  // Dispara na primeira carga e a cada troca de página do ClientRouter
  document.addEventListener('astro:page-load', () => {
    secoes = [...document.querySelectorAll<HTMLElement>('[data-pose]')];
    ultimoY = scrollY;
    observador.disconnect();
    observador.observe(document.querySelector('main')!);
    montaBotoes();
    mede();
    if (primeira && !calmo.matches) {
      // Na primeira visita a folha chega plana e se torce
      mira();
      estado.set(alvo);
      estado.fill(0, 0, 6);
      estado[0] = 1;
    }
    primeira = false;
  });
}
