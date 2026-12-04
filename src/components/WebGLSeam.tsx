"use client";

import { useEffect, useRef } from "react";
import styles from "./WebGLSeam.module.css";

const vertex = `#version 300 es
in vec2 p; out vec2 uv;
void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const fragment = `#version 300 es
precision mediump float;
in vec2 uv; out vec4 color;
uniform float uTime; uniform float uProgress; uniform float uVelocity;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
void main(){
 vec2 q=uv; float t=uTime*.09;
 float n=noise(q*vec2(3.8,2.4)+vec2(t,-t))*.65+noise(q*vec2(8.,5.)-vec2(t*.6,t))*.35;
 float wave=(n-.5)*(.18+min(abs(uVelocity),1.)*.06)+sin(q.x*8.+t)*.025;
 float edge=.54+wave+(uProgress-.5)*.07;
 float dark=smoothstep(edge-.18,edge+.18,1.-q.y);
 vec3 warm=mix(vec3(.84,.18,.10),vec3(.50,.13,.23),q.x);
 warm=mix(warm,vec3(1.,.48,.17),smoothstep(.48,1.,q.y)*.45);
 float bleed=exp(-pow((q.x-.5)*3.2,2.))*exp(-pow((q.y-.34)*3.5,2.))*.12;
 vec3 col=mix(warm,vec3(.012,.006,.008),dark)+vec3(1.,.33,.08)*bleed;
 col+=(hash(gl_FragCoord.xy)-.5)*.018;
 float alpha=smoothstep(0.,.25,q.y)*smoothstep(0.,.25,1.-q.y)*.88;
 color=vec4(col,alpha);
}`;

/** Decorative, viewport-paused enhancement; CSS remains the fallback. */
export function WebGLSeam() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current;
    if (!el || !window.matchMedia("(max-width: 760px) and (prefers-reduced-motion: no-preference)").matches) return;
    const gl = el.getContext("webgl2", { alpha: true, premultipliedAlpha: false, antialias: false });
    if (!gl) return;
    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source); gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) { gl.deleteShader(shader); return null; }
      return shader;
    };
    const vs = compile(gl.VERTEX_SHADER, vertex), fs = compile(gl.FRAGMENT_SHADER, fragment);
    if (!vs || !fs) { if (vs) gl.deleteShader(vs); if (fs) gl.deleteShader(fs); return; }
    const program = gl.createProgram(), buffer = gl.createBuffer();
    if (!program || !buffer) { gl.deleteShader(vs); gl.deleteShader(fs); if (program) gl.deleteProgram(program); if (buffer) gl.deleteBuffer(buffer); return; }
    gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { gl.deleteShader(vs); gl.deleteShader(fs); gl.deleteProgram(program); gl.deleteBuffer(buffer); return; }
    gl.useProgram(program); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "p"); gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const time = gl.getUniformLocation(program, "uTime"), progress = gl.getUniformLocation(program, "uProgress"), velocity = gl.getUniformLocation(program, "uVelocity");
    let frame = 0, visible = false, last = performance.now(), previousY = window.scrollY, speed = 0, lost = false;
    const resize = () => { const rect = el.getBoundingClientRect(); const dpr = Math.min(window.devicePixelRatio || 1, 1.5); el.width = Math.max(1, Math.round(rect.width*dpr)); el.height = Math.max(1, Math.round(rect.height*dpr)); gl.viewport(0, 0, el.width, el.height); };
    const tick = (now: number) => {
      if (!visible || lost) { frame = 0; return; }
      const dt = Math.max(1, Math.min(80, now-last)); last = now;
      const currentY = window.scrollY; const instant = Math.min(1, Math.abs(currentY-previousY)/dt/2); previousY = currentY;
      speed += (instant-speed)*(1-Math.exp(-dt/300));
      const rect = el.getBoundingClientRect(); const p = Math.max(0, Math.min(1, (innerHeight-rect.top)/(innerHeight+rect.height)));
      gl.uniform1f(time, now/1000); gl.uniform1f(progress,p); gl.uniform1f(velocity,speed); gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      el.dataset.ready = "true"; frame = requestAnimationFrame(tick);
    };
    const start = () => { if (visible && !frame && !lost) { last=performance.now(); previousY=window.scrollY; frame=requestAnimationFrame(tick); } };
    const observer = new IntersectionObserver(([entry]) => { visible=entry.isIntersecting; if (visible) start(); else if (frame) { cancelAnimationFrame(frame); frame=0; } }, {rootMargin:"100px"});
    const onLost = (event: Event) => { event.preventDefault(); lost=true; delete el.dataset.ready; if (frame) cancelAnimationFrame(frame); frame=0; };
    resize(); observer.observe(el); window.addEventListener("resize",resize); el.addEventListener("webglcontextlost",onLost);
    return () => { observer.disconnect(); window.removeEventListener("resize",resize); el.removeEventListener("webglcontextlost",onLost); if(frame) cancelAnimationFrame(frame); delete el.dataset.ready; gl.deleteBuffer(buffer); gl.deleteProgram(program); gl.deleteShader(vs); gl.deleteShader(fs); };
  }, []);
  return <div className={styles.seam} aria-hidden="true"><canvas ref={canvas}/></div>;
}
