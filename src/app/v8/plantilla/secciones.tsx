"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { MENSAJES_REALES } from "./mensajes-reales";

// ===== 2) Mensajes reales de clientas, como captura de WhatsApp (11-dic: UI fiel a WhatsApp actual) =====
function menosMin(h: string, m: number) {
  const r = /(\d+):(\d+)\s*(a|p)/.exec(h);
  if (!r) return h;
  let hh = +r[1], mm = +r[2] - m;
  if (mm < 0) { mm += 60; hh = hh === 1 ? 12 : hh - 1; }
  return `${hh}:${String(mm).padStart(2, "0")} ${r[3]}. m.`;
}
const FECHA_TXT = (f: string) => {
  const [, mo, d] = f.split("-").map(Number);
  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  return `${d} de ${MESES[mo - 1]}`;
};
const Svg = ({ d, w = 20 }: { d: ReactNode; w?: number }) => (
  <svg viewBox="0 0 24 24" width={w} height={w} aria-hidden="true">{d}</svg>
);
const DobleCheck = () => (
  <svg viewBox="0 0 18 11" width="16" height="11" aria-hidden="true" className="wa-chk"><path d="M1 6l3 3L11 2M7 9l1 0.8L15.5 2" fill="none" stroke="#53bdeb" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

// 11-dic · fotos de perfil variadas e inventadas (no son las de las clientas): cara, familia, mascota, religiosa o sin foto.
const PERFILES: (string | null)[] = ["cara1", null, "fam1", "perro", "cara2", "rel1", null, "flor", "cara3", "fam2", null, "gato", "cara4", "rel2", null, "fam3", "cara5", null];

export function MensajesSlider({ filtros }: { filtros?: string[] } = {}) {
  const LISTA = filtros
    ? filtros.map((f) => MENSAJES_REALES.find((m) => m.texto.includes(f))).filter((m): m is (typeof MENSAJES_REALES)[number] => !!m)
    : MENSAJES_REALES;
  return (
    <section className="sx-sec sx-green" id="mensajes" aria-label="Mensajes de clientas">
      <div className="wa-head">
        <div className="wa-kick"><span className="wa-live" aria-hidden="true" />Lo están contando</div>
      </div>
      <div className="wa-track">
        {LISTA.map((m, i) => (
          <figure key={m.conv4 + m.hora} className="wa-phone wa2">
            <div className="wa2-status"><span>{m.hora.replace(/\s*(a|p)\. m\./, "")}</span><span className="wa2-sys"><i /><i /><i /><b /></span></div>
            <div className="wa2-bar">
              <span className="wa2-back"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M20 12H5M11 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
              <span className="wa2-av" aria-hidden="true">{PERFILES[i % PERFILES.length] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="wa2-av-img" src={`/v8/perfiles/${PERFILES[i % PERFILES.length]}.webp`} alt="" loading="lazy" />
              ) : (<svg viewBox="0 0 24 24"><circle cx="12" cy="9" r="4.2" /><path d="M3.5 21c1.2-4.4 4.6-6.6 8.5-6.6s7.3 2.2 8.5 6.6" /></svg>)}</span>
              <div className="wa2-who"><b>{m.nombre}</b><small>en línea</small></div>
              <span className="wa2-ics">
                <Svg d={<><rect x="2.5" y="6.5" width="13" height="11" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.7" /><path d="M15.5 10.5 21 7.5v9l-5.5-3" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /></>} />
                <Svg d={<path d="M6.5 3.5h3l1.5 4-2 1.3a11 11 0 0 0 6.2 6.2l1.3-2 4 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />} />
                <Svg w={18} d={<><circle cx="12" cy="5" r="1.7" fill="currentColor" /><circle cx="12" cy="12" r="1.7" fill="currentColor" /><circle cx="12" cy="19" r="1.7" fill="currentColor" /></>} />
              </span>
            </div>
            <div className="wa2-bg">
              <span className="wa2-fecha">{FECHA_TXT(m.fecha)}</span>
              <div className="wa2-out">
                <p>Hola {m.nombre}, ¿cómo le ha ido con MI TIROIDES?</p>
                <span className="wa2-meta">{menosMin(m.hora, 3)} <DobleCheck /></span>
              </div>
              <div className="wa2-in">
                <p>{m.texto}</p>
                <span className="wa2-meta">{m.hora}</span>
              </div>
            </div>
            <div className="wa2-input">
              <span className="wa2-field">
                <Svg w={19} d={<><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M8.5 14c1 1.3 2.1 2 3.5 2s2.5-.7 3.5-2" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /><circle cx="9.3" cy="10" r="1" fill="currentColor" /><circle cx="14.7" cy="10" r="1" fill="currentColor" /></>} />
                <em>Mensaje</em>
                <Svg w={18} d={<path d="M16.5 7.5 9 15a2.5 2.5 0 0 1-3.5-3.5L13 4a4 4 0 0 1 5.7 5.7l-7.6 7.6a5.5 5.5 0 0 1-7.8-7.8L10 3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />} />
                <Svg w={18} d={<><path d="M4 8h3l1.5-2.5h7L17 8h3v11H4z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /><circle cx="12" cy="13" r="3.3" fill="none" stroke="currentColor" strokeWidth="1.6" /></>} />
              </span>
              <span className="wa2-mic"><Svg w={18} d={<><rect x="9" y="3" width="6" height="11" rx="3" fill="#fff" /><path d="M6 11a6 6 0 0 0 12 0M12 17v4" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" /></>} /></span>
            </div>
          </figure>
        ))}
      </div>
      <div className="wa-swipe">→ Desliza para ver más</div>
    </section>
  );
}

// ===== 3) Historias antes/después (11-dic): las clientas dieron permiso para recrear sus fotos
// con IA y pulir sus frases. 1 a 3 pares por clienta (cara, tobillos, barriga), cada una en una casa de su ciudad.
type Parte = string;
const PARTE_TXT_DEF: Record<string, string> = { cara: "Cara", tobillos: "Tobillos", barriga: "Barriga" };
const H = (id: string, partes: Parte[]) => partes.map((p) => ({ parte: p, img: `/v8/historias/${id}-${p}.webp` }));
type HistoriaT = { id: string; titulo: string; nombre: string; cita: string; pares: { parte: Parte; img: string }[]; avatar: string };
export const HISTORIAS: HistoriaT[] = [
  { id: "lina", titulo: "Menos hinchazón. Más energía.", nombre: "Lina, 58 · Tunja", cita: "Se me bajó la inflamación de la cara y volví a rendir todo el día, sin dejar mi pastilla.", pares: H("lina", ["cara"]), avatar: "/v8/historias/av-lina.webp" },
  { id: "johana", titulo: "La ropa me volvió a cerrar.", nombre: "Johana, 44 · Bucaramanga", cita: "Menos inflamación en la cara y en el estómago. Mi familia lo notó antes que yo.", pares: H("johana", ["cara", "barriga"]), avatar: "/v8/historias/av-johana.webp" },
  { id: "gladys", titulo: "No es sueño. Es retención.", nombre: "Gladys, 51 · Medellín", cita: "Amanecía con la cara y los párpados hinchados. Hoy me miro y me veo descansada.", pares: H("gladys", ["cara", "tobillos"]), avatar: "/v8/historias/av-gladys.webp" },
  { id: "rosa", titulo: "Los ojos ya no amanecen hinchados.", nombre: "Rosa, 55 · Barranquilla", cita: "Con este calor vivía hinchada de la cara a los pies. Hoy me miro al espejo y por fin me reconozco.", pares: H("rosa", ["cara", "barriga", "tobillos"]), avatar: "/v8/historias/av-rosa.webp" },
  { id: "ivonne", titulo: "De hinchada a con ganas.", nombre: "Ivonne, 50 · Villavicencio", cita: "Amanecía hinchada y sin fuerzas: la cara, la barriga, los pies. Hoy me levanto con ganas.", pares: H("ivonne", ["cara", "barriga", "tobillos"]), avatar: "/v8/historias/av-ivonne.webp" },
  { id: "carmenza", titulo: "No eran los años. Era retención.", nombre: "Carmenza, 56 · Bogotá", cita: "Me decían que eran los años. A las 6 semanas se me desinflamaron los ojos y los tobillos.", pares: H("carmenza", ["cara", "tobillos"]), avatar: "/v8/historias/av-carmenza.webp" },
  { id: "laura", titulo: "Ya no vivo inflamada.", nombre: "Laura, 47 · Pereira", cita: "Me siento menos inflamada, el estómago ya no se me infla y ya no vivo cansada.", pares: H("laura", ["cara", "barriga"]), avatar: "/v8/historias/av-laura.webp" },
  { id: "elva", titulo: "Livianita otra vez.", nombre: "Elva, 62 · Cali", cita: "Me siento deshinchada: los dedos de las manos y de los pies, livianos. Estoy feliz.", pares: H("elva", ["cara", "tobillos"]), avatar: "/v8/historias/av-elva.webp" },
];

const HIST_INICIO = "rosa"; // la más persuasiva (cara + barriga + tobillos) arranca centrada

export function HistoriasTrack({ historias = HISTORIAS, inicio = HIST_INICIO, kicker = "Hinchazón por tiroides", parteTxt = PARTE_TXT_DEF }: { historias?: HistoriaT[]; inicio?: string; kicker?: string; parteTxt?: Record<string, string> } = {}) {
  const PARTE_TXT = parteTxt;
  const ref = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(0);
  const goTo = (i: number, smooth = true) => {
    const t = ref.current;
    if (!t) return;
    const n = Math.max(0, Math.min(historias.length - 1, i));
    const c = t.children[n] as HTMLElement | undefined;
    if (c) t.scrollTo({ left: c.offsetLeft - (t.clientWidth - c.clientWidth) / 2, behavior: smooth ? "smooth" : "auto" });
  };
  useEffect(() => {
    const k = historias.findIndex((h) => h.id === inicio);
    if (k >= 0) { goTo(k, false); setIdx(k); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const onScroll = () => {
    const t = ref.current;
    if (!t) return;
    const mid = t.scrollLeft + t.clientWidth / 2;
    let best = 0, bestD = Infinity;
    Array.from(t.children).forEach((c, k) => {
      const el = c as HTMLElement;
      const d = Math.abs(el.offsetLeft + el.clientWidth / 2 - mid);
      if (d < bestD) { bestD = d; best = k; }
    });
    if (best !== idx) setIdx(best);
  };
  return (
    <div className="hi-wrap">
      <div className="hi-track hi-track-in hi-center" ref={ref} onScroll={onScroll}>
        {historias.map((h, i) => (
          <article key={h.id} className={`hi-card hi-ad${idx === i ? " is-active" : ""}`} onClick={() => { if (idx !== i) goTo(i); }}>
            <div className="hi-ad-head">
              <span className="hi-ad-kicker">{kicker}</span>
              <strong className="hi-ad-tit">{h.titulo}</strong>
            </div>
            <div className={`hi-ad-pares n${h.pares.length}`}>
              {h.pares.map((p) => (
                <figure key={p.parte} className={`hi-par p-${p.parte}`}>
                  <img src={p.img} alt={`${h.nombre}: ${(PARTE_TXT[p.parte] ?? p.parte).toLowerCase()}, día 1 y día 90`} loading="lazy" />
                  {h.pares.length > 1 && <span className="hi-parte">{PARTE_TXT[p.parte]}</span>}
                  <span className="hi-dia l">Día 1</span>
                  <span className="hi-dia r">Día 90</span>
                </figure>
              ))}
            </div>
            <div className="hi-body">
              <span className="hi-stars" aria-label="5 estrellas">★★★★★</span>
              <blockquote>“{h.cita}”</blockquote>
              <b className="hi-name">{h.nombre}</b>
            </div>
          </article>
        ))}
      </div>
      <div className="hi-ctrl">
        <button type="button" className="hi-nav" onClick={() => goTo(idx - 1)} disabled={idx === 0} aria-label="Anterior">‹</button>
        <button type="button" className="hi-nav" onClick={() => goTo(idx + 1)} disabled={idx === historias.length - 1} aria-label="Siguiente">›</button>
      </div>
    </div>
  );
}

