"use client";
// 11-dic · Fórmula estilo marca premium: UNA cápsula al centro, fondo minimalista,
// flechas que salen de la cápsula hacia cada nutriente (con su misma foto de la ficha).
// Al tocar un nutriente se abre la ficha de siempre (onPick).
import { useEffect, useRef, useState } from "react";

type Item = { n: string; d: string; foto: string; corto?: string };

// Coordenadas en un lienzo de 360 x 440 (se escala al ancho real).
const VB_W = 360;
const VB_H = 520;
const NODOS = [
  { x: 64, y: 78, sx: 151, sy: 205 },
  { x: 296, y: 78, sx: 209, sy: 205 },
  { x: 58, y: 262, sx: 149, sy: 262 },
  { x: 302, y: 262, sx: 211, sy: 262 },
  { x: 64, y: 446, sx: 151, sy: 319 },
  { x: 296, y: 446, sx: 209, sy: 319 },
];
// Orden visual: izquierda/derecha por filas → selenio, yodo, zinc, tirosina, b12, d3
const R_FOTO = 44;

function camino(i: number) {
  const { x, y, sx, sy } = NODOS[i];
  const izq = x < VB_W / 2;
  const ex = izq ? x + R_FOTO + 6 : x - R_FOTO - 6;
  const cx = izq ? sx - 34 : sx + 34;
  return `M${sx},${sy} C${cx},${sy} ${(cx + ex) / 2},${y} ${ex},${y}`;
}

export function CapsulaPremium({ items, onPick, noEs = "magia ni un diurético" }: { items: Item[]; onPick: (i: number) => void; noEs?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visto, setVisto] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") { setVisto(true); return; }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setVisto(true); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section className="fp-sec" id="formula" aria-label="La fórmula">
      <div id="ingredientes" />
      <div className="container">
        <div className="eyebrow fp-eyebrow">La fórmula</div>
        <h2 className="h2 fp-h2">Lo que lleva cada cápsula</h2>
        <p className="fp-sub"><b>Toque cada ingrediente</b> y vea para qué sirve.</p>
      </div>
      <div ref={ref} className={`fp-stage${visto ? " in" : ""}`}>
        <svg className="fp-lines" viewBox={`0 0 ${VB_W} ${VB_H}`} aria-hidden="true">
          <defs>
            <marker id="fp-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M1 1 L9 5 L1 9" fill="none" stroke="#2f6b48" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </marker>
          </defs>
          {NODOS.map((_, i) => (
            <path key={i} d={camino(i)} className="fp-path" style={{ animationDelay: `${0.15 + i * 0.08}s` }} markerEnd="url(#fp-arrow)" />
          ))}
        </svg>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="fp-capsula" src="/v8/capsula/capsula-limpia2.webp" alt="Cápsula de MI TIROIDES" draggable={false} loading="lazy" decoding="async" />
        {items.slice(0, 6).map((it, i) => {
          const p = NODOS[i];
          return (
            <button key={it.n} type="button" className="fp-node"
              style={{ left: `${(p.x / VB_W) * 100}%`, top: `${(p.y / VB_H) * 100}%`, animationDelay: `${0.35 + i * 0.08}s` }}
              onClick={() => onPick(i)} aria-label={`${it.n} ${it.d}: ver ficha`}>
              <span className={`fp-foto${i === 0 ? " fp-pulse" : ""}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={it.foto} alt="" loading="lazy" />
              </span>
              <span className="fp-mas" aria-hidden="true">+</span>
              <b>{it.n}</b>
              <small>{it.d}</small>
              {it.corto && <em className="fp-corto">{it.corto}</em>}
            </button>
          );
        })}
      </div>
      <p className="fp-cierre"><strong>MI TIROIDES no es {noEs}.</strong> Es el combustible que a su tiroides le falta para trabajar.</p>
      <p className="fp-pie">Cápsula vegetal · Sin azúcar · Sin colorantes · Vegano</p>
    </section>
  );
}
