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

export interface Cena {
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
    desenhar(ctx!, { w, h, t: instante, alfa, cor, vao: vaoDoTexto() });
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
