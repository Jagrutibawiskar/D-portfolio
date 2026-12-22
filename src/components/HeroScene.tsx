"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

const vert = /* glsl */ `
uniform float uTime; uniform float uScroll; uniform vec2 uMouse;
attribute float aRand;
varying float vAlpha; varying float vRand;
// cheap 3D noise
vec3 hash(vec3 p){ p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6))); return -1.+2.*fract(sin(p)*43758.5453); }
float noise(vec3 p){ vec3 i=floor(p); vec3 f=fract(p); vec3 u=f*f*(3.-2.*f);
  return mix(mix(mix(dot(hash(i),f),dot(hash(i+vec3(1,0,0)),f-vec3(1,0,0)),u.x),mix(dot(hash(i+vec3(0,1,0)),f-vec3(0,1,0)),dot(hash(i+vec3(1,1,0)),f-vec3(1,1,0)),u.x),u.y),
             mix(mix(dot(hash(i+vec3(0,0,1)),f-vec3(0,0,1)),dot(hash(i+vec3(1,0,1)),f-vec3(1,0,1)),u.x),mix(dot(hash(i+vec3(0,1,1)),f-vec3(0,1,1)),dot(hash(i+vec3(1,1,1)),f-vec3(1,1,1)),u.x),u.y),u.z); }
void main(){
  vec3 p = position;
  float n = noise(p*1.4 + uTime*0.25);
  p *= 1.0 + n*0.35 + uScroll*1.6*aRand;
  p.xy += uMouse*0.25*aRand;
  vec4 mv = modelViewMatrix*vec4(p,1.);
  gl_PointSize = (2.2 + aRand*3.5) * (8. / -mv.z);
  gl_Position = projectionMatrix*mv;
  vRand = aRand;
  vAlpha = (0.35 + 0.65*aRand) * (1.0 - uScroll*0.8);
}`;
const frag = /* glsl */ `
varying float vAlpha; varying float vRand;
void main(){
  float d = length(gl_PointCoord-0.5);
  if(d>0.5) discard;
  vec3 col = mix(vec3(0.49,0.23,0.93), vec3(0.98,0.45,0.52), vRand);
  col = mix(col, vec3(0.98,0.57,0.24), smoothstep(0.75,1.0,vRand));
  vec3 gold = mix(col, vec3(1.0,0.92,0.98), smoothstep(0.5,0.0,d)*0.6);
  gl_FragColor = vec4(gold, vAlpha*smoothstep(0.5,0.1,d));
}`;

export default function HeroScene() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return; // no WebGL: CSS gradient fallback stays visible
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 0, 7);

    const mobile = window.innerWidth < 768;
    const COUNT = mobile ? 6000 : 14000;
    const pos = new Float32Array(COUNT * 3);
    const rnd = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      // fibonacci sphere + slight thickness
      const y = 1 - (i / (COUNT - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = i * 2.39996323;
      const rad = 2 * (0.92 + Math.random() * 0.16);
      pos.set([Math.cos(th) * r * rad, y * rad, Math.sin(th) * r * rad], i * 3);
      rnd[i] = Math.random();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aRand", new THREE.BufferAttribute(rnd, 1));
    const uniforms = { uTime: { value: 0 }, uScroll: { value: 0 }, uMouse: { value: new THREE.Vector2() } };
    const mat = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const points = new THREE.Points(geo, mat);
    scene.add(points);

    // Orbiting gold rings
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xc026d3, transparent: true, opacity: 0.35 });
    const rings = [3.0, 3.5, 4.1].map((r, i) => {
      const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.006, 8, 200), ringMat);
      m.rotation.set(Math.PI / 2 + i * 0.35, i * 0.5, 0);
      scene.add(m);
      return m;
    });

    const group = new THREE.Group();
    scene.add(group);
    group.add(points, ...rings);

    const resize = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = w < 768 ? 9 : 7;
      group.position.x = w < 900 ? 0 : 1.6;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener("resize", resize);

    const mouse = new THREE.Vector2();
    const onMouse = (e: PointerEvent) => mouse.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    window.addEventListener("pointermove", onMouse);

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);

    const clock = new THREE.Clock();
    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      const t = clock.getElapsedTime();
      uniforms.uTime.value = reduced ? 0 : t;
      uniforms.uMouse.value.lerp(mouse, 0.05);
      uniforms.uScroll.value = Math.min(scrollY / innerHeight, 1);
      group.rotation.y = t * 0.08 + uniforms.uMouse.value.x * 0.3;
      group.rotation.x = uniforms.uMouse.value.y * 0.2;
      rings.forEach((r, i) => (r.rotation.z = t * (0.1 + i * 0.05) * (i % 2 ? -1 : 1)));
      renderer.render(scene, camera);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMouse);
      geo.dispose(); mat.dispose(); ringMat.dispose();
      rings.forEach((r) => r.geometry.dispose());
      renderer.dispose();
    };
  }, []);
  return <canvas ref={ref} className="hero__gl" aria-hidden="true" />;
}
