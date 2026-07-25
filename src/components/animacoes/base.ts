/**
 * Ciclo de vida comum das animações de fundo.
 *
 * Toda animação precisa das mesmas coisas: canvas na resolução do dispositivo,
 * quadros limitados, versão estática para movimento reduzido, pausa fora da
 * viewport e em aba oculta, limpeza no astro:before-swap, e a opacidade de
 * traço vinda do token. Isto concentra tudo num lugar para que cada figura
 * seja só a função que desenha.
 */

export type Ctx = CanvasRenderingContext2D;

export interface Regiao {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Regiões livres em volta de um bloco de texto, da maior para a menor.
 *
 * Existe para que nenhuma animação precise de limiares fixos do tipo "se a
 * margem passar de 150px". Limiar fixo cria zona morta: numa janela onde a
 * margem media 94px e a faixa 29px, nenhuma condição passava e o desenho
 * simplesmente não acontecia.
 */
export function regioesLivres(canvas: HTMLCanvasElement, texto: Element | null, folga = 14): Regiao[] {
  const cr = canvas.getBoundingClientRect();
  const w = cr.width;
  const h = cr.height;
  if (!texto) return [{ x: 0, y: 0, w, h }];

  const r = texto.getBoundingClientRect();
  const T = {
    x: r.left - cr.left - folga,
    y: r.top - cr.top - folga,
    w: r.width + folga * 2,
    h: r.height + folga * 2,
  };

  return [
    { x: 0, y: 0, w: T.x, h },
    { x: T.x + T.w, y: 0, w: w - (T.x + T.w), h },
    { x: 0, y: 0, w, h: T.y },
    { x: 0, y: T.y + T.h, w, h: h - (T.y + T.h) },
  ]
    .filter((g) => g.w >= 60 && g.h >= 60)
    .sort((a, b) => b.w * b.h - a.w * a.h);
}

/** Divide uma região em `n` caixas quadradas ao longo do seu lado maior. */
export function fatiar(g: Regiao, n: number, maxLado = 300): Regiao[] {
  const vertical = g.h >= g.w;
  const lado = Math.min(vertical ? g.w : g.h, maxLado);
  const out: Regiao[] = [];
  for (let i = 0; i < n; i++) {
    // Distribui os centros ao longo do lado maior, com margem nas pontas.
    const f = (i + 1) / (n + 1);
    if (vertical) {
      out.push({ x: g.x + (g.w - lado) / 2, y: g.y + f * g.h - lado / 2, w: lado, h: lado });
    } else {
      out.push({ x: g.x + f * g.w - lado / 2, y: g.y + (g.h - lado) / 2, w: lado, h: lado });
    }
  }
  return out.filter((b) => b.y >= g.y - 1 && b.y + b.h <= g.y + g.h + 1);
}

export interface Cena {
  /** O próprio canvas, para quem precisa medir posições na página. */
  canvas: HTMLCanvasElement;
  /** Largura e altura em CSS px (não em pixels do dispositivo). */
  w: number;
  h: number;
  /** Segundos desde o início. */
  t: number;
  /** Opacidade base do traço, do token --anim-alfa. */
  alfa: number;
  /** Cor de um token, com reserva. */
  cor: (token: string, reserva: string) => string;
  /** Faixa horizontal do texto a proteger, em px do canvas. */
  vao?: { de: number; ate: number };
}

export interface Opcoes {
  /** Quadros por segundo. Fundo não precisa de 60. */
  fps?: number;
  /** Instante desenhado quando o movimento está reduzido. */
  instanteEstatico?: number;
  /**
   * Seletor do bloco de texto a proteger. Recebe uma máscara com buraco onde
   * o texto está, e a faixa horizontal dele chega em `cena.vao`.
   */
  proteger?: string;
}

/** Parada do gradiente da máscara: até aqui é totalmente transparente. */
const PARADA = 0.62;
const FOLGA = 28;

export function montar(canvas: HTMLCanvasElement, desenhar: (ctx: Ctx, cena: Cena) => void, opcoes: Opcoes = {}) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const { fps = 30, instanteEstatico = 6, proteger } = opcoes;

  const semMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const raiz = getComputedStyle(document.documentElement);
  const cor = (token: string, reserva: string) => raiz.getPropertyValue(token).trim() || reserva;
  const alfa = parseFloat(raiz.getPropertyValue('--anim-alfa')) || 0.6;

  let w = 0;
  let h = 0;
  let t = 0;
  let raf = 0;
  let ultimo = 0;
  let rodando = true;

  function alvoProtegido() {
    return proteger ? document.querySelector(proteger) : null;
  }

  /**
   * Máscara com buraco onde o texto está. O raio é (meia-caixa + folga)
   * dividido pela parada do gradiente: com uma fração fixa o buraco sairia
   * menor que o texto.
   */
  function ajustarMascara() {
    const alvo = alvoProtegido();
    if (!alvo) return;
    const r = alvo.getBoundingClientRect();
    const cr = canvas.getBoundingClientRect();
    if (!cr.width || !cr.height) return;
    canvas.style.setProperty('--cx', `${((r.left + r.width / 2 - cr.left) / cr.width) * 100}%`);
    canvas.style.setProperty('--cy', `${((r.top + r.height / 2 - cr.top) / cr.height) * 100}%`);
    canvas.style.setProperty('--rx', `${Math.min(150, ((r.width / 2 + FOLGA) / PARADA / cr.width) * 100)}%`);
    canvas.style.setProperty('--ry', `${Math.min(150, ((r.height / 2 + FOLGA) / PARADA / cr.height) * 100)}%`);
  }

  function vaoDoTexto() {
    const alvo = alvoProtegido();
    if (!alvo) return undefined;
    const r = alvo.getBoundingClientRect();
    const cr = canvas.getBoundingClientRect();
    return { de: r.left - cr.left - 24, ate: r.right - cr.left + 24 };
  }

  function dimensionar() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    ajustarMascara();
  }

  function pintar(instante: number) {
    ctx!.clearRect(0, 0, w, h);
    ctx!.lineCap = 'round';
    ctx!.lineJoin = 'round';
    desenhar(ctx!, { canvas, w, h, t: instante, alfa, cor, vao: vaoDoTexto() });
    ctx!.globalAlpha = 1;
  }

  function quadro(agora: number) {
    if (!rodando) return;
    raf = requestAnimationFrame(quadro);
    if (agora - ultimo < 1000 / fps) return;
    ultimo = agora;
    t += 1 / fps;
    pintar(t);
  }

  const tocar = () => {
    if (semMovimento || rodando) return;
    rodando = true;
    raf = requestAnimationFrame(quadro);
  };
  const pausar = () => {
    rodando = false;
    cancelAnimationFrame(raf);
  };

  dimensionar();
  if (semMovimento) {
    rodando = false;
    pintar(instanteEstatico);
  } else {
    raf = requestAnimationFrame(quadro);
  }

  let deb = 0;
  const aoRedimensionar = () => {
    clearTimeout(deb);
    deb = window.setTimeout(() => {
      dimensionar();
      if (semMovimento) pintar(instanteEstatico);
    }, 150);
  };
  window.addEventListener('resize', aoRedimensionar);

  const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? tocar() : pausar())), {
    threshold: 0,
  });
  io.observe(canvas);

  const aoVisibilidade = () => (document.hidden ? pausar() : tocar());
  document.addEventListener('visibilitychange', aoVisibilidade);

  document.addEventListener(
    'astro:before-swap',
    () => {
      pausar();
      io.disconnect();
      window.removeEventListener('resize', aoRedimensionar);
      document.removeEventListener('visibilitychange', aoVisibilidade);
    },
    { once: true }
  );
}

/**
 * Registra uma animação para rodar em toda carga de página, inclusive nas
 * navegações do ClientRouter.
 *
 * Existe porque chamar `montar` no topo do módulo não funciona: módulo ES é
 * avaliado uma única vez, então ao sair da página e voltar o canvas era novo
 * mas nenhum código o inicializava — a animação desaparecia até um F5. O
 * marcador no elemento evita montar duas vezes o mesmo canvas.
 */
export function iniciar(
  seletor: string,
  desenhar: (ctx: Ctx, cena: Cena) => void,
  opcoes: Opcoes = {}
) {
  const arrancar = () => {
    const canvas = document.querySelector<HTMLCanvasElement>(seletor);
    if (!canvas || canvas.dataset.montado) return;
    canvas.dataset.montado = '1';
    montar(canvas, desenhar, opcoes);
  };
  document.addEventListener('astro:page-load', arrancar);
}
