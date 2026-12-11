"use client";

import { useEffect, useState } from "react";

// Lenguaje simple. Cifras verificadas en PubMed (consulta 10-dic-2026).
// Son estudios de cada ingrediente. Ninguno evaluó MI TIROIDES como producto.
const PM = (id: string) => `https://pubmed.ncbi.nlm.nih.gov/${id}/`;
// 11-dic · Andrés: que la clienta pueda LEER la fuente → enlace principal en español,
// el estudio original (inglés) queda como enlace secundario.
const MLP = (n: string) => `https://medlineplus.gov/spanish/ency/article/${n}.htm`;
export const ES: Record<string, { url: string; fuente: string }> = {
  selenio: { url: "https://www.elsevier.es/es-revista-endocrinologia-diabetes-nutricion-13-articulo-selenium-supplementation-in-patients-with-S2530016419301168", fuente: "Estudio SETI · Endocrinología, Diabetes y Nutrición" },
  zinc: { url: MLP("002416"), fuente: "MedlinePlus en español (NIH)" },
  yodo: { url: MLP("002421"), fuente: "MedlinePlus en español (NIH)" },
  b12: { url: MLP("002403"), fuente: "MedlinePlus en español (NIH)" },
  d3: { url: MLP("002405"), fuente: "MedlinePlus en español (NIH)" },
};

// ===== 1) Ciencia como gancho: problema de ella -> visual -> prueba honesta =====
function Puntos({ de, total, color }: { de: number; total: number; color: string }) {
  return (
    <div className="cb2-dots" role="img" aria-label={`${de} de cada ${total}`}>
      {Array.from({ length: total }).map((_, i) => (
        <span key={i} className={i < de ? "on" : ""} style={i < de ? { background: color } : undefined} />
      ))}
    </div>
  );
}

export function CienciaBento() {
  return (
    <section className="cb2-sec" id="ciencia" aria-label="Lo que dice la ciencia">
      <div className="container">
        <div className="eyebrow" style={{ color: "#8a6a1f" }}>Lo que dice la ciencia</div>
        <h2 className="h2 cb2-h2">¿Tomas tu pastilla y aun así te sientes igual?</h2>
        <p className="cb2-lead">Hay razones medidas. Aquí están, con las cifras tal cual salieron en los estudios.</p>

        <div className="cb2-grid">
          <article className="cb2-card">
            <span className="cb2-kick">Cansancio</span>
            <h3>¿Tomas tu pastilla y sigues cansada?</h3>
            <Puntos de={1} total={4} color="#1f3d2b" />
            <p className="cb2-proof"><b>Cerca de 1 de cada 4</b> personas con hipotiroidismo tiene la vitamina B12 baja. La B12 baja puede sumar cansancio.</p>
            <span className="cb2-srcs"><a className="cb2-src" href={ES.b12.url} target="_blank" rel="noopener noreferrer">Leer en español →</a><a className="cb2-src-en" href={PM("36909313")} target="_blank" rel="noopener noreferrer">Estudio original (inglés)</a></span>
          </article>

          <article className="cb2-card">
            <span className="cb2-kick">Defensas de la tiroides</span>
            <h3>¿Tu tiroides sigue bajo ataque aunque tu examen salga “normal”?</h3>
            <div className="cb2-big"><b>29</b><span>estudios con 2.358 personas</span></div>
            <p className="cb2-proof">En esos estudios, el <b>selenio bajó los anticuerpos</b> que atacan la tiroides.</p>
            <span className="cb2-srcs"><a className="cb2-src" href={ES.selenio.url} target="_blank" rel="noopener noreferrer">Leer en español →</a><a className="cb2-src-en" href={PM("38243784")} target="_blank" rel="noopener noreferrer">Estudio original (inglés)</a></span>
          </article>

          <article className="cb2-card">
            <span className="cb2-kick">Yodo</span>
            <h3>Más yodo no es más protección.</h3>
            <div className="cb2-bars" aria-label="13 de cada 1.000 con mucho yodo, 2 de cada 1.000 con poco yodo">
              <div><span>Mucho yodo</span><i style={{ width: "100%" }} /><b>13</b></div>
              <div><span>Poco yodo</span><i style={{ width: "15%" }} /><b>2</b></div>
              <small>personas de cada 1.000 con tiroiditis, en un estudio de 5 años con 3.018 personas.</small>
            </div>
            <span className="cb2-srcs"><a className="cb2-src" href={ES.yodo.url} target="_blank" rel="noopener noreferrer">Leer en español →</a><a className="cb2-src-en" href={PM("16807415")} target="_blank" rel="noopener noreferrer">Estudio original (inglés)</a></span>
          </article>

          <article className="cb2-card">
            <span className="cb2-kick">Constancia</span>
            <h3>Esto se decide en meses, no en días.</h3>
            <div className="cb2-months" aria-label="La vitamina D actuó después de 3 meses">
              <span>Mes 1</span><span>Mes 2</span><span className="on">Mes 3</span>
            </div>
            <p className="cb2-proof">En <b>8 estudios con 652 personas con Hashimoto</b>, la vitamina D bajó los anticuerpos cuando se tomó más de 3 meses.</p>
            <span className="cb2-srcs"><a className="cb2-src" href={ES.d3.url} target="_blank" rel="noopener noreferrer">Leer en español →</a><a className="cb2-src-en" href={PM("34871506")} target="_blank" rel="noopener noreferrer">Estudio original (inglés)</a></span>
          </article>
        </div>

        <p className="cb2-foot">Los estudios miden cada ingrediente, no MI TIROIDES como producto. Algunos son pequeños o de corto plazo, y hay revisiones que dicen que falta evidencia sobre los síntomas. Va con tu levotiroxina y no la reemplaza: habla con tu médico antes de cambiar tu tratamiento.</p>
      </div>
    </section>
  );
}

// ===== 2) Cápsula real + ingredientes en órbita. Al tocar uno: los demás se ocultan,
// el elegido se pone junto a la cápsula y se abre su ficha. =====
type Ing = {
  key: string; n: string; d: string; foto: string; hook: string;
  que: string; sintomas: { ico: string; t: string }[]; conLevo: string;
  dato: { num: string; frase: string };
  url: string | null; fuente: string;
};

const ING: Ing[] = [
  {
    key: "selenio", n: "Selenio", d: "200 mcg", foto: "/v2/img/p10-ingrediente-selenio.webp",
    hook: "La llave que tu pastilla necesita para funcionar.",
    que: "Ayuda a las enzimas que convierten la hormona de tu pastilla (T4) en la que tu cuerpo usa (T3).",
    sintomas: [{ ico: "⚡", t: "Cansancio" }, { ico: "🙂", t: "Ánimo" }, { ico: "🛡️", t: "Defensas" }],
    conLevo: "Tu pastilla pone la hormona T4. El selenio apoya que tu cuerpo la convierta en T3. La levotiroxina no trae selenio.",
    dato: { num: "29 estudios", frase: "con 2.358 personas: el selenio bajó los anticuerpos que atacan la tiroides." },
    url: PM("38243784"), fuente: "Huwiler 2024 · Thyroid",
  },
  {
    key: "yodo", n: "Yodo", d: "150 mcg", foto: "/v2/img/p11-ingrediente-yodo.webp",
    hook: "El material con el que tu tiroides fabrica sus hormonas, en su dosis justa.",
    que: "Es el material con el que la tiroides fabrica sus hormonas. 150 mcg es la dosis diaria de referencia de la OMS.",
    sintomas: [{ ico: "⚡", t: "Cansancio" }, { ico: "❄️", t: "Frío" }],
    conLevo: "Dosis de referencia, no más. Con Hashimoto, mucho yodo puede empeorar la glándula.",
    dato: { num: "13 vs 2 de cada 1.000", frase: "con tiroiditis, con mucho yodo frente a poco yodo (5 años, 3.018 personas)." },
    url: PM("16807415"), fuente: "Teng 2006 · NEJM",
  },
  {
    key: "zinc", n: "Zinc", d: "15 mg", foto: "/v2/img/p12-ingrediente-zinc.webp",
    hook: "El mineral que ayuda a que la hormona se use bien.",
    que: "Participa en la conversión de T4 en T3 y en la producción de hormona tiroidea.",
    sintomas: [{ ico: "⚡", t: "Cansancio" }, { ico: "💇", t: "Cabello" }],
    conLevo: "Los minerales pueden bajar la absorción de la levotiroxina. Sepáralos como indique tu médico.",
    dato: { num: "40 niños", frase: "en 12 semanas: no bajó los anticuerpos, pero necesitaron menos levotiroxina." },
    url: PM("38154030"), fuente: "Sivakumar 2024 · JPEM",
  },
  {
    key: "tirosina", n: "L-tirosina", d: "500 mg", foto: "/img/ing-tirosina.webp",
    hook: "El bloque con el que tu cuerpo arma sus propias hormonas.",
    que: "Es el aminoácido con el que tu cuerpo arma sus hormonas tiroideas (T3 y T4).",
    sintomas: [{ ico: "🙂", t: "Ánimo" }, { ico: "🧠", t: "Concentración" }],
    conLevo: "La pastilla aporta T4. La tirosina es la base con la que tu cuerpo arma sus propias hormonas.",
    dato: { num: "24 veces", frase: "más que la dosis de MI TIROIDES en los estudios con tirosina. No hay estudio con nuestra dosis." },
    url: null, fuente: "Estudio de referencia, 2007",
  },
  {
    key: "b12", n: "Vitamina B12", d: "500 mcg", foto: "/img/ing-b12.webp",
    hook: "La energía de tus células, la que suele estar baja con hipotiroidismo.",
    que: "Ayuda a producir energía en las células y cuida los nervios.",
    sintomas: [{ ico: "⚡", t: "Cansancio" }, { ico: "🙂", t: "Ánimo" }, { ico: "🌫️", t: "Niebla mental" }],
    conLevo: "En hipotiroidismo es frecuente tener B12 baja. Tu médico puede medirla con un examen de sangre.",
    dato: { num: "1 de cada 4", frase: "personas con hipotiroidismo tiene la B12 baja (27 %, revisión de estudios)." },
    url: PM("36909313"), fuente: "Benites-Zapata 2023 · Front Endocrinol",
  },
  {
    key: "d3", n: "Vitamina D3", d: "2000 UI", foto: "/img/ing-d3.webp",
    hook: "El nutriente que tu tratamiento necesita con constancia.",
    que: "Regula el sistema de defensas y participa en el ánimo y la energía.",
    sintomas: [{ ico: "🙂", t: "Ánimo" }, { ico: "⚡", t: "Cansancio" }],
    conLevo: "En Hashimoto, los estudios con más de 3 meses de vitamina D encontraron menos anticuerpos.",
    dato: { num: "3 meses", frase: "de vitamina D: en 8 estudios con 652 personas con Hashimoto, bajó los anticuerpos después de ese tiempo." },
    url: PM("34871506"), fuente: "Zhang 2021 · J Int Med Res",
  },
];

// Posiciones en órbita (grados). Al elegir uno, va a la derecha de la cápsula.
const ANG = [-90, -30, 30, 90, 150, 210];
const R = 150;

export function IngredientesCapsula({ onPick, id = "ingredientes-capsula", titulo = "Lo que lleva cada cápsula", sub = "Toca un ingrediente y mira para qué sirve." }: { onPick?: (index: number) => void; id?: string; titulo?: string; sub?: string } = {}) {
  const [sel, setSel] = useState<number | null>(null);
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia) setReduce(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  // Escape cierra la ficha (accesibilidad)
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setSel(null); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  const pos = (i: number) => {
    if (sel === i) return { x: 130, y: 0 };
    const a = (ANG[i] * Math.PI) / 180;
    return { x: Math.cos(a) * R, y: Math.sin(a) * R };
  };
  const ing = sel !== null ? ING[sel] : null;

  // Infografía estilo Resilia: fondo esmeralda, cápsulas reales al centro, 6 ingredientes alrededor con línea punteada.
  const META: Record<string, { sym: string; fn: string; lado: "l" | "r"; fila: number }> = {
    selenio: { sym: "Se", fn: "activa tu hormona", lado: "l", fila: 0 },
    yodo: { sym: "I", fn: "materia prima de la tiroides", lado: "r", fila: 0 },
    zinc: { sym: "Zn", fn: "ayuda a convertir T4 en T3", lado: "l", fila: 1 },
    tirosina: { sym: "Tyr", fn: "base de tus hormonas", lado: "r", fila: 1 },
    b12: { sym: "B12", fn: "contra el cansancio", lado: "l", fila: 2 },
    d3: { sym: "D3", fn: "defensas y ánimo", lado: "r", fila: 2 },
  };

  return (
    <section className="cp-sec cpx-sec" id={id} aria-label="Ingredientes">
      <div className="container">
        <h2 className="h2 cpx-h2">{titulo}</h2>
        <p className="cpx-sub">{sub}</p>
      </div>

      <div className={`cpx-stage${sel !== null ? " has-sel" : ""}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="cpx-pila" src="/v8/capsula/pila-capsulas.webp" alt="Cápsulas de MI TIROIDES" draggable={false} />
        {ING.map((it, i) => {
          const m = META[it.key];
          const active = sel === i;
          const hidden = sel !== null && !active;
          return (
            <button key={it.key} type="button"
              className={`cpx-node cpx-${m.lado} cpx-f${m.fila}${active ? " on" : ""}${hidden ? " hide" : ""}`}
              style={{ transition: reduce ? "none" : undefined }}
              aria-pressed={active} aria-label={`${it.n} ${it.d}: ${m.fn}`}
              onClick={() => (onPick ? onPick(i) : setSel(active ? null : i))}>
              <span className="cpx-ic">{m.sym}</span>
              <span className="cpx-txt"><b>{it.n} {it.d}</b><small>{m.fn}</small></span>
              <span className="cpx-line" aria-hidden />
            </button>
          );
        })}
      </div>

      {ing && (
        <div className="cp-detail" key={ing.key} role="dialog" aria-label={`Ficha de ${ing.n}`}>
          <div className="cp-detail-h">
            <div><b>{ing.n}</b> <span>{ing.d} por cápsula</span></div>
            <button type="button" className="cp-back" onClick={() => setSel(null)}>← Volver</button>
          </div>
          <p className="cp-hook-big">{ing.hook}</p>
          <p className="cp-q"><b>Qué hace:</b> {ing.que}</p>
          <div className="cp-ico-row" aria-label="Lo que busca apoyar">
            {ing.sintomas.map((s) => (
              <span key={s.t} className="cp-ico"><i aria-hidden>{s.ico}</i>{s.t}</span>
            ))}
          </div>
          <p className="cp-q"><b>Por qué con tu levotiroxina:</b> {ing.conLevo}</p>
          <div className="cp-study">
            <div className="cp-study-num">{ing.dato.num}</div>
            <p>{ing.dato.frase}</p>
            {ing.url ? (
              <>
                {ES[ing.key] && <a href={ES[ing.key].url} target="_blank" rel="noopener noreferrer">Leer en español · {ES[ing.key].fuente} →</a>}
                <a className="cp-src-en" href={ing.url} target="_blank" rel="noopener noreferrer">Estudio original (inglés) · {ing.fuente}</a>
              </>
            ) : (
              <span className="cp-nota">{ing.fuente}</span>
            )}
          </div>
        </div>
      )}
      {!ing && !onPick && <p className="cp-hint">Toca un ingrediente para ver su ficha.</p>}
    </section>
  );
}
