"use client";
import { useEffect, useRef } from "react";

const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;
const FRAG = `#version 300 es
precision highp float;
uniform vec2 res; uniform float t; uniform vec3 a,b,c; out vec4 o;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float r=0.,w=.5; for(int i=0;i<5;i++){ r+=w*n(p); p=mat2(1.6,1.2,-1.2,1.6)*p+3.1; w*=.5; } return r; }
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
  vec3 nrm=normalize(vec3(dFdx(f)*res.y*.35,dFdy(f)*res.y*.35,1.));
  float s=pow(max(dot(nrm,normalize(vec3(-.45,.6,.75))),0.),36.);
  k+=s*.32;
  o=vec4(k,1.);
}`;
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

/** Течна смола с WebGL. Спира извън екрана, а при намалено движение рисува един кадър. */
export function ResinCanvas({ colors, className = "" }: { colors: [string, string, string]; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const target = useRef(colors.flatMap(rgb));
  const kick = useRef<() => void>(() => {});

  const [a, b, c] = colors;
  useEffect(() => { target.current = [a, b, c].flatMap(rgb); kick.current(); }, [a, b, c]);

  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext("webgl2", { antialias: false, powerPreference: "low-power" });
    if (!gl) return;
    const prog = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (k: string) => gl.getUniformLocation(prog, k);
    const [uRes, uT, uA, uB, uC] = [u("res"), u("t"), u("a"), u("b"), u("c")];
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const now = [...target.current];
    let raf = 0, last = 0, clock = 14, visible = false;

    const draw = () => {
      for (let i = 0; i < 9; i++) now[i] += (target.current[i] - now[i]) * (still.matches ? 1 : 0.07);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uT, clock);
      gl.uniform3f(uA, now[0], now[1], now[2]);
      gl.uniform3f(uB, now[3], now[4], now[5]);
      gl.uniform3f(uC, now[6], now[7], now[8]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (ms: number) => {
      raf = requestAnimationFrame(loop);
      if (ms - last < 32) return; // до 30 кадъра в секунда
      clock += Math.min(0.1, (ms - last) / 1000);
      last = ms;
      draw();
    };
    const update = () => {
      cancelAnimationFrame(raf);
      if (!visible) return;
      if (still.matches) draw(); else raf = requestAnimationFrame(loop);
    };
    kick.current = update;
    const size = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      const k = Math.min(1, 900 / Math.max(width, height, 1));
      canvas.width = Math.max(1, Math.round(width * k));
      canvas.height = Math.max(1, Math.round(height * k));
      draw();
    });
    size.observe(canvas);
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; update(); });
    seen.observe(canvas);
    still.addEventListener("change", update);
    return () => { cancelAnimationFrame(raf); size.disconnect(); seen.disconnect(); still.removeEventListener("change", update); kick.current = () => {}; };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={className} style={{ background: `radial-gradient(circle at 70% 40%, ${b}, ${a} 45%, #020305 85%)` }} />;
}
