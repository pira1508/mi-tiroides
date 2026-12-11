"use client";
// 11-dic · «¿Le suena familiar?» como test tocable con íconos propios (sin emojis)
// y «La causa» como diagrama de 3 pasos. Estilo: línea esmeralda en círculo verde claro.
import { useState, type ReactNode } from "react";

// 11-dic · en la explicación van NOTICIAS en español (más fáciles de leer que un estudio).
const NOTICIAS = {
  selenio: { url: "https://www.infobae.com/salud/2026/06/26/hipotiroidismo-y-enfermedad-de-hashimoto-que-alimentos-incorporar-y-cuales-limitar-segun-la-ciencia/", medio: "Infobae" },
  zinc: { url: "https://www.lanacion.com.ar/lifestyle/cuidado-cuerpo-belleza/los-5-nutrientes-indispensables-para-tener-una-tiroides-sana-nid27052024/", medio: "La Nación" },
  yodo: { url: "https://www.infobae.com/salud/2026/11/18/cual-es-el-rol-del-yodo-en-el-organismo-y-por-que-es-clave-en-el-funcionamiento-de-la-tiroides/", medio: "Infobae" },
};

function Ic({ children }: { children: ReactNode }) {
  return (
    <span className="st-ic" aria-hidden="true">
      <svg viewBox="0 0 24 24">{children}</svg>
    </span>
  );
}

const ICONOS: Record<string, ReactNode> = {
  gota: <><path d="M12 3.5c3.2 4 5.5 7 5.5 10a5.5 5.5 0 0 1-11 0c0-3 2.3-6 5.5-10z" /><path d="M9.3 14.2a2.8 2.8 0 0 0 2.2 2.6" /></>,
  cinta: <><rect x="3" y="8" width="18" height="8" rx="2" /><path d="M7 8v3M10.5 8v4.5M14 8v3M17.5 8v4.5" /></>,
  barriga: <><path d="M6.5 3.5h11l1.2 17h-5l-1.7-9.5-1.7 9.5h-5z" /><path d="M6.3 7h11.4" /><circle cx="12" cy="5.3" r=".6" /></>,
  bateria: <><rect x="3" y="7.5" width="16" height="9" rx="2" /><path d="M21 10.5v3" /><path d="M6 10.5v3" strokeWidth="2.6" /></>,
  niebla: <><path d="M7 15.5a4.5 4.5 0 1 1 1.2-8.8A5 5 0 0 1 17.5 9a3.3 3.3 0 0 1-.5 6.5z" /><path d="M5 19h9M15.5 19H19" /></>,
  frio: <><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9" /><path d="M10 4.5l2 1.8 2-1.8M10 19.5l2-1.8 2 1.8" /></>,
};

const SINTOMAS: [keyof typeof ICONOS, string, string][] = [
  ["gota", "Retiene líquido", "Cara y párpados hinchados al despertar."],
  ["cinta", "El cuerpo no baja", "Come igual y el peso no se mueve."],
  ["barriga", "Barriga inflada", "La ropa le aprieta cada vez más."],
  ["bateria", "Cansancio constante", "Al mediodía ya no puede más."],
  ["niebla", "Mente nublada", "Olvida cosas y le cuesta concentrarse."],
  ["frio", "Frío constante", "Manos y pies fríos con buen clima."],
];

export function SintomasTest() {
  const [marcados, setMarcados] = useState<boolean[]>(() => SINTOMAS.map(() => false));
  const n = marcados.filter(Boolean).length;
  const total = SINTOMAS.length;
  const toggle = (i: number) => setMarcados((m) => m.map((v, k) => (k === i ? !v : v)));
  const irCausa = () => document.getElementById("causa")?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div className="st-wrap">
      <p className="st-instr">Toque las que le pasan</p>
      <div className="st-lista" role="group" aria-label="Síntomas">
        {SINTOMAS.map(([ic, t, d], i) => (
          <button key={t} type="button" className={`st-item${marcados[i] ? " on" : ""}`} aria-pressed={marcados[i]} onClick={() => toggle(i)}>
            <Ic>{ICONOS[ic]}</Ic>
            <span className="st-txt"><strong>{t}</strong><span>{d}</span></span>
            <span className="st-check" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d="M6 12.5l4 4 8-9" /></svg>
            </span>
          </button>
        ))}
      </div>
      <div className={`st-resultado${n >= 2 ? " ok" : ""}`} aria-live="polite">
        <div className="st-segs" aria-hidden="true">{marcados.map((m, k) => <i key={k} className={k < n ? "on" : ""} />)}</div>
        <div className="st-cuenta"><b>{n} de {total}</b> síntomas</div>
        {n >= 2 ? (
          <>
            <p className="st-msg">
              <strong>Es muy probable que sea su tiroides reteniendo líquido,</strong> aunque su examen diga «normal». No es pereza ni falta de disciplina.
            </p>
            <button type="button" className="st-cta" onClick={irCausa}>Ver por qué pasa y cómo se trata →</button>
          </>
        ) : (
          <p className="st-msg st-msg-soft">
            {n === 0 ? "Si se identifica con 2 o más, no es falta de disciplina: es su tiroides." : "Revise las demás: con 2 o más, es muy probable que sea su tiroides."}
          </p>
        )}
      </div>
    </div>
  );
}

export function CausaDiagrama() {
  return (
    <div className="cz-wrap">
      <ol className="cz-pasos">
        <li className="cz-paso">
          <Ic><rect x="3" y="8.5" width="18" height="7" rx="3.5" transform="rotate(-35 12 12)" /><path d="M9.6 8.6l4.8 6.8" /></Ic>
          <div>
            <span className="cz-num">Paso 1</span>
            <strong>Su pastilla le repone la hormona</strong>
            <p>Le da la T4: la hormona «guardada», que todavía no sirve tal cual.</p>
          </div>
        </li>
        <li className="cz-paso cz-roto">
          <Ic><path d="M9 7.5l-2.2-2.2a3.2 3.2 0 0 0-4.5 4.5l2.7 2.7a3.2 3.2 0 0 0 4.5 0" /><path d="M15 16.5l2.2 2.2a3.2 3.2 0 0 0 4.5-4.5l-2.7-2.7a3.2 3.2 0 0 0-4.5 0" /><path d="M13.5 6V3.5M17 8.5l1.8-1.8M10.5 18v2.5M7 15.5l-1.8 1.8" /></Ic>
          <div>
            <span className="cz-num">Paso 2 · aquí se rompe</span>
            <strong>Para usarla, su cuerpo la convierte en T3</strong>
            <p>Para esa conversión necesita nutrientes que los años y el estrés le gastan:</p>
            <div className="cz-chips">
              <a href={NOTICIAS.selenio.url} target="_blank" rel="noopener noreferrer">Selenio <small>· {NOTICIAS.selenio.medio}</small></a>
              <a href={NOTICIAS.zinc.url} target="_blank" rel="noopener noreferrer">Zinc <small>· {NOTICIAS.zinc.medio}</small></a>
              <a href={NOTICIAS.yodo.url} target="_blank" rel="noopener noreferrer">Yodo <small>· {NOTICIAS.yodo.medio}</small></a>
              <span className="cz-falta">↑ Esto es lo que le falta</span>
            </div>
          </div>
        </li>
        <li className="cz-paso">
          <Ic><path d="M12 3.5c3.2 4 5.5 7 5.5 10a5.5 5.5 0 0 1-11 0c0-3 2.3-6 5.5-10z" /></Ic>
          <div>
            <span className="cz-num">Paso 3</span>
            <strong>Sin ellos, el cuerpo frena</strong>
            <p>Retiene líquido, se inflama y vive cansada… aunque se tome la pastilla juiciosa.</p>
          </div>
        </li>
      </ol>
      <div className="cz-solucion">
        <Ic><path d="M5 12.5l4.5 4.5L19 7.5" /></Ic>
        <p><strong>MI TIROIDES le pone esos nutrientes</strong> para que la hormona que ya toma pueda trabajar. Va con su pastilla, no la reemplaza.</p>
      </div>
      <div className="cz-tsh">
        <span className="cz-tsh-q">“Mi examen sale normal… y yo sigo hinchada.”</span>
        <p>Su examen dice que hay hormona. <b>No dice si a su cuerpo le alcanzan el selenio, el zinc y el yodo para usarla.</b> Por eso nadie le encuentra nada, y usted sigue igual.</p>
      </div>
      <p className="cz-fuente">Toque cada nutriente para leer la noticia.</p>
    </div>
  );
}
