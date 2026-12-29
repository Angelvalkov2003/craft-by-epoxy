// Рисува течната смола извън главната нишка: създаването на WebGL контекст и
// компилирането на шейдъра отнемат до секунди и иначе биха замразили страницата.
const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;
const FRAG = `#version 300 es
precision highp float;
uniform vec2 res; uniform float t; uniform vec3 a,b,c; out vec4 o;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float r=0.,w=.5; for(int i=0;i<4;i++){ r+=w*n(p); p=mat2(1.6,1.2,-1.2,1.6)*p+3.1; w*=.5; } return r; }
void main(){
  vec2 u=gl_FragCoord.xy/min(res.x,res.y)*1.7;
  vec2 q=vec2(fbm(u+t*.05),fbm(u+vec2(5.2,1.3)-t*.04));
  vec2 r=vec2(fbm(u+3.2*q+vec2(1.7,9.2)+t*.06),fbm(u+3.2*q+vec2(8.3,2.8)-t*.05));
  float f=fbm(u+3.*r);
  vec3 k=mix(a,b,smoothstep(.25,.62,f));
  k=mix(k,c,smoothstep(.52,.8,f)*smoothstep(.3,.7,r.x));
  k=mix(k,vec3(.008,.012,.02),smoothstep(.5,.72,q.y)*.92);
  float vein=pow(1.-min(1.,abs(f-.47)*15.),3.);
  k+=vein*vec3(.55,.63,.68)*.42;
  vec2 g=vec2(dFdx(f),dFdy(f))*res.y*.16;
  float calm=1.-smoothstep(.5,1.6,length(g));
  float s=pow(max(dot(normalize(vec3(g,1.)),normalize(vec3(-.45,.6,.75))),0.),18.);
  k+=s*.2*calm;
  o=vec4(k,1.);
}`;

export type ResinMessage = { canvas?: OffscreenCanvas; size?: [number, number]; colors?: number[]; visible?: boolean; still?: boolean };

let canvas: OffscreenCanvas | null = null;
let gl: WebGL2RenderingContext | null = null;
let uniforms: (WebGLUniformLocation | null)[] = [];
let target: number[] = [], now: number[] = [];
let visible = false, still = false, raf = 0, last = 0, clock = 14;

function setup() {
  gl = canvas!.getContext("webgl2", { antialias: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: true });
  if (!gl) return;
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { gl = null; return; }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  uniforms = ["res", "t", "a", "b", "c"].map((k) => gl!.getUniformLocation(prog, k));
}

function draw(dt: number) {
  if (!gl || !canvas) return;
  const k = still ? 1 : 1 - Math.exp(-dt * 2.6);
  now = target.map((v, i) => (now[i] ?? v) + (v - (now[i] ?? v)) * k);
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.uniform2f(uniforms[0], canvas.width, canvas.height);
  gl.uniform1f(uniforms[1], clock);
  for (let i = 0; i < 3; i++) gl.uniform3f(uniforms[i + 2], now[i * 3], now[i * 3 + 1], now[i * 3 + 2]);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

function loop(ms: number) {
  raf = requestAnimationFrame(loop);
  if (ms - last < 32) return; // до 30 кадъра в секунда
  const dt = (ms - last) / 1000;
  last = ms;
  clock += Math.min(0.1, dt);
  draw(dt);
}

addEventListener("message", ({ data }: MessageEvent<ResinMessage>) => {
  if (data.colors) target = data.colors;
  if (data.still !== undefined) still = data.still;
  if (data.visible !== undefined) visible = data.visible;
  if (data.canvas) { canvas = data.canvas; setup(); }
  if (data.size && canvas) [canvas.width, canvas.height] = data.size;
  cancelAnimationFrame(raf);
  if (!gl) return;
  if (visible && !still) raf = requestAnimationFrame(loop);
  else if (data.size || data.colors || visible) draw(0);
  if (data.canvas) postMessage("ready");
});
