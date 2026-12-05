"use client";

import { useEffect, useRef } from "react";
import styles from "./WebGLSeam.module.css";

const vertex = `#version 300 es
in vec2 p;
void main(){gl_Position=vec4(p,0.,1.);}`;
const fragment = `#version 300 es
precision highp float;
out vec4 color;
uniform vec2 uResolution;
uniform float uTime; uniform float uProgress; uniform float uVelocity;
float rand(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rand(i),rand(i+vec2(1.,0.)),f.x),mix(rand(i+vec2(0.,1.)),rand(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){return noise(p)*.57+noise(p*2.)*.28+noise(p*4.)*.15;}
void main(){
 vec2 uv=gl_FragCoord.xy/uResolution.xy;
 float y=1.0-uv.y;
 float envelope=sin(y*3.14159265);
 float n=fbm(vec2(uv.x*2.4,y*1.4-uTime*.08-uProgress*.6));
 float wave=(n-.5)*(.22+uVelocity*.14)+sin(uv.x*4.0+uTime*.35)*.035;
 float alpha=smoothstep(.08,.92,y+wave*envelope);
 float rim=alpha*(1.0-alpha)*4.0;
 float centerFocus=exp(-pow((uv.x-.5)*3.0,2.0));
 float dither=(rand(gl_FragCoord.xy)-.5)/255.0*1.8;
 alpha=clamp(alpha+dither*rim,0.0,1.0);
 vec3 finalColor=vec3(.45,.18,.05)*rim*centerFocus*.22;
 color=vec4(finalColor*alpha,alpha);
}`;

/** Decorative, viewport-paused enhancement; CSS remains the fallback. */
export function WebGLSeam() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current;
    if (!el || !window.matchMedia("(max-width: 760px)").matches) return;
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const gl = el.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true });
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
    gl.useProgram(program); gl.clearColor(0, 0, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "p"); gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const resolution = gl.getUniformLocation(program, "uResolution");
    const time = gl.getUniformLocation(program, "uTime"), progress = gl.getUniformLocation(program, "uProgress"), velocity = gl.getUniformLocation(program, "uVelocity");
    let frame = 0, visible = false, last = performance.now(), previousY = window.scrollY, speed = 0, lost = false;
    const resize = () => { const rect = el.getBoundingClientRect(); const dpr = Math.min(window.devicePixelRatio || 1, 1.5); el.width = Math.max(1, Math.round(rect.width*dpr)); el.height = Math.max(1, Math.round(rect.height*dpr)); gl.viewport(0, 0, el.width, el.height); };
    const tick = (now: number) => {
      if (!visible || lost) { frame = 0; return; }
      const dt = Math.max(1, Math.min(80, now-last)); last = now;
      const currentY = window.scrollY; const instant = Math.min(1, Math.abs(currentY-previousY)/dt/2); previousY = currentY;
      speed += (instant-speed)*(1-Math.exp(-dt/300));
      const rect = el.getBoundingClientRect(); const p = Math.max(0, Math.min(1, (innerHeight-rect.top)/(innerHeight+rect.height)));
      gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(resolution,el.width,el.height);
      gl.uniform1f(time, motionPreference.matches ? 0 : now/1000); gl.uniform1f(progress,motionPreference.matches ? .5 : p); gl.uniform1f(velocity,motionPreference.matches ? 0 : speed); gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      if (el.parentElement) el.parentElement.dataset.ready = "true";
      frame = motionPreference.matches ? 0 : requestAnimationFrame(tick);
    };
    const start = () => { if (visible && !frame && !lost) { last=performance.now(); previousY=window.scrollY; frame=requestAnimationFrame(tick); } };
    const observer = new IntersectionObserver(([entry]) => { visible=entry.isIntersecting; if (visible) start(); else if (frame) { cancelAnimationFrame(frame); frame=0; } }, {rootMargin:"100px"});
    const onLost = (event: Event) => { event.preventDefault(); lost=true; if (el.parentElement) delete el.parentElement.dataset.ready; if (frame) cancelAnimationFrame(frame); frame=0; };
    const onResize = () => { resize(); start(); };
    const onPreference = () => { if (frame) cancelAnimationFrame(frame); frame=0; start(); };
    resize(); observer.observe(el); window.addEventListener("resize",onResize); motionPreference.addEventListener("change",onPreference); el.addEventListener("webglcontextlost",onLost);
    return () => { observer.disconnect(); window.removeEventListener("resize",onResize); motionPreference.removeEventListener("change",onPreference); el.removeEventListener("webglcontextlost",onLost); if(frame) cancelAnimationFrame(frame); if (el.parentElement) delete el.parentElement.dataset.ready; gl.deleteBuffer(buffer); gl.deleteProgram(program); gl.deleteShader(vs); gl.deleteShader(fs); };
  }, []);
  return <div className={styles.seam} aria-hidden="true"><canvas ref={canvas}/></div>;
}
