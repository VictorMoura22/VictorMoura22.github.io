/** Desenho da folha em WebGL2. Seis superfícies parametrizadas somadas por pesos, cortadas em lâminas. */

export type Cor = readonly [number, number, number];

export interface Quadro {
  /** Pesos das seis formas, posição e tamanho, na ordem de `folha.ts`. */
  estado: Float32Array;
  rotacao: number[];
  sopro: number;
  fase: number;
  frente: Cor;
  verso: Cor;
  destaque: Cor;
  sombra: Cor;
}

const VERTICE = `#version 300 es
precision highp float;
in vec2 q; uniform float w[6]; uniform vec3 pos; uniform mat3 R; uniform float asp, sopro, fase;
out vec3 n, p; out vec2 uv;
const float PI=3.14159265;
vec3 F(vec2 a){
  float u=a.x, v=a.y, U=PI*u, V=v*1.15;
  vec3 s=w[0]*vec3(1.45*u, v, .10*sin(2.2*u+v));
  s+=w[1]*vec3(1.2*u, 1.05*v, .62*(u*u-v*v));
  float k=abs(u)+.1;
  s+=w[2]*vec3(1.6*u, .85*v, .8*k*sin(1.2/k));
  // Helicoide e catenoide são isométricos: a passagem entre eles não estica a folha.
  s+=sin(w[3]*PI*.5)*.52*vec3(sinh(V)*sin(U), -sinh(V)*cos(U), U*.9);
  s+=sin(w[4]*PI*.5)*.52*vec3(cosh(V)*cos(U), cosh(V)*sin(U), V*1.1);
  float m=1.+.46*v*cos(U*.5);
  s+=w[5]*1.02*vec3(m*cos(U), m*sin(U), .46*v*sin(U*.5));
  s.z+=sopro*sin(3.*u+2.*v+fase);
  return s;
}
void main(){
  vec3 o=F(q); float e=.004;
  vec3 a=F(q+vec2(e,0))-F(q-vec2(e,0)), b=F(q+vec2(0,e))-F(q-vec2(0,e));
  vec3 c=cross(a,b); n=R*(c/max(length(c),1e-9)); p=R*o; uv=q;
  float d=4.6-p.z;
  gl_Position=vec4((p.xy*pos.z*4.6/d)*vec2(asp<1.?1.:1./asp, asp<1.?asp:1.)+pos.xy, -p.z*.2, 1);
}`;

const FRAGMENTO = `#version 300 es
precision highp float;
in vec3 n, p; in vec2 uv; uniform vec3 frente, verso, destaque, sombra; out vec4 cor;
void main(){
  float t=(uv.x*.5+.5)*46., f=fract(t), aa=fwidth(t);
  float faixa=smoothstep(0.,aa,f-.13)*smoothstep(0.,aa,.87-f);
  faixa=mix(faixa,.74,smoothstep(.45,1.1,aa));
  if(faixa<.02) discard;
  vec3 N=normalize(n); if(N.z<=0.) N=-N;
  vec3 base=mod(floor(t),6.)==2.?destaque:gl_FrontFacing?frente:verso;
  vec3 L=normalize(vec3(-.45,.8,.65)), V=normalize(vec3(-p.xy,4.6-p.z)), H=normalize(L+V);
  float luz=max(dot(N,L),0.), ceu=.5+.5*N.y;
  float brilho=pow(max(dot(N,H),0.),46.)*.38, borda=pow(1.-max(dot(N,V),0.),3.)*.18;
  float fundo=smoothstep(-1.9,.6,p.z), l=clamp((.46+.18*ceu+.58*luz)*mix(.62,1.05,fundo),0.,1.1);
  vec3 c=mix(sombra*.55+base*.12,base,l)+brilho*.8+borda*base;
  cor=vec4(c*faixa,faixa);
}`;

const COLUNAS = 320;
const LINHAS = 48;

/** Devolve a função que desenha um quadro, ou null se o navegador não tiver WebGL2. */
export function criaDesenho(canvas: HTMLCanvasElement): ((q: Quadro) => void) | null {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true });
  if (!gl) return null;

  const programa = gl.createProgram();
  for (const [tipo, fonte] of [
    [gl.VERTEX_SHADER, VERTICE],
    [gl.FRAGMENT_SHADER, FRAGMENTO],
  ] as const) {
    const shader = gl.createShader(tipo)!;
    gl.shaderSource(shader, fonte);
    gl.compileShader(shader);
    gl.attachShader(programa, shader);
  }
  gl.linkProgram(programa);
  if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) return null;
  gl.useProgram(programa);

  const vertices = new Float32Array((COLUNAS + 1) * (LINHAS + 1) * 2);
  let k = 0;
  for (let j = 0; j <= LINHAS; j++)
    for (let i = 0; i <= COLUNAS; i++) {
      vertices[k++] = (i / COLUNAS) * 2 - 1;
      vertices[k++] = (j / LINHAS) * 2 - 1;
    }

  const indices = new Uint16Array(COLUNAS * LINHAS * 6);
  k = 0;
  for (let j = 0; j < LINHAS; j++)
    for (let i = 0; i < COLUNAS; i++) {
      const a = j * (COLUNAS + 1) + i;
      const c = a + COLUNAS + 1;
      indices.set([a, a + 1, c, c, a + 1, c + 1], k);
      k += 6;
    }

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  const q = gl.getAttribLocation(programa, 'q');
  gl.enableVertexAttribArray(q);
  gl.vertexAttribPointer(q, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);

  const u = (nome: string) => gl.getUniformLocation(programa, nome);
  const U = {
    w: u('w'), pos: u('pos'), R: u('R'), asp: u('asp'), sopro: u('sopro'), fase: u('fase'),
    frente: u('frente'), verso: u('verso'), destaque: u('destaque'), sombra: u('sombra'),
  };

  return ({ estado: e, rotacao, sopro, fase, frente, verso, destaque, sombra }) => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1fv(U.w, e.subarray(0, 6));
    gl.uniform3f(U.pos, e[6], e[7], e[8] * 0.62);
    gl.uniformMatrix3fv(U.R, false, rotacao);
    gl.uniform1f(U.asp, canvas.width / canvas.height);
    gl.uniform1f(U.sopro, sopro);
    gl.uniform1f(U.fase, fase);
    gl.uniform3fv(U.frente, frente);
    gl.uniform3fv(U.verso, verso);
    gl.uniform3fv(U.destaque, destaque);
    gl.uniform3fv(U.sombra, sombra);
    gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
  };
}
