"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import "./v6b-plus.css";
import { CapsulaPremium } from "./capsula-premium";
import { MensajesSlider, HistoriasTrack, HISTORIAS } from "./secciones";
import { SintomasTest, CausaDiagrama } from "./sintomas";
import { RESENAS_V8 } from "../resenas-data";
import { DEPARTAMENTOS, NOMBRES_DEPARTAMENTOS } from "../../colombia";
import { leerTracking, useCapturarTrackingOnMount } from "../../_use-tracking";

// === Helpers de formulario ===
function sanitizarTelefonoCO(raw: string): string {
  let d = (raw || "").replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("57")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("57")) d = d.slice(2);
  return d;
}
function esCelularCOValido(raw: string): boolean {
  const d = sanitizarTelefonoCO(raw);
  return /^3\d{9}$/.test(d);
}
function formatearTelefono(raw: string): string {
  const d = sanitizarTelefonoCO(raw).slice(0, 10);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0,3)} ${d.slice(3)}`;
  return `${d.slice(0,3)} ${d.slice(3,6)} ${d.slice(6)}`;
}

const AUTOSAVE_KEY = "mit_form_autosave_v1";

// CIFRAS DE DESPACHO · CRM 10-dic-2026 (pedidos MT Colombia desde mayo, estados despachados).
// Cambiar aquí si Andrés da una cifra histórica mayor (ventas previas al CRM).
const DESPACHOS = {
  pedidos: "+32.000",
  frascos: "+21.000",
  clientas: "10.282",
  municipios: "910",
  corte: "10-dic-2026",
};

// Oferta de la primera pantalla: costo por día, resultado esperado y beneficios por paquete (Andrés 10-dic).
// Plazos según la regla: energía y sueño semanas 2-4 · hinchazón y cabello 6-8 · cambios firmes mes 3.
const OFERTA_INFO: Record<"1" | "2" | "3", { dia: string; ahorro?: string; kicker: string; titulo: string; etapas: number; programa: boolean; extra?: string }> = {
  "1": {
    dia: "1.998",
    kicker: "Con 1 frasco · 45 días",
    titulo: "Nota los primeros cambios… y se queda a mitad de camino.",
    etapas: 1,
    programa: false,
  },
  "2": {
    dia: "1.443",
    ahorro: "$49.900",
    kicker: "Su tratamiento completo · 90 días",
    titulo: "Energía y cara deshinchada en 90 días.",
    etapas: 3,
    programa: true,
  },
  "3": {
    dia: "1.259",
    ahorro: "$99.800",
    kicker: "Tratamiento completo + 45 días más",
    titulo: "El cambio de los 90 días, y tiempo para que se quede.",
    etapas: 3,
    programa: true,
    extra: "No se queda sin cápsulas justo cuando empieza a notar el cambio.",
  },
};
// 11-dic · íconos de línea de la marca (reemplazan emojis en la oferta)
const LI_PATHS: Record<string, ReactNode> = {
  rayo: <path d="M13 3 5 13.5h6L10 21l8-11h-6z" />,
  gota: <path d="M12 3.5c3.2 4 5.5 7 5.5 10a5.5 5.5 0 0 1-11 0c0-3 2.3-6 5.5-10z" />,
  hoja: <><path d="M5 19c0-8 5-13.5 14-14-.5 9-6 14-14 14z" /><path d="M5 19 13 11" /></>,
  tel: <path d="M6.5 3.5h3l1.5 4-2 1.3a11 11 0 0 0 6.2 6.2l1.3-2 4 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2z" />,
  chat: <><path d="M4 18.5V7a2.5 2.5 0 0 1 2.5-2.5h11A2.5 2.5 0 0 1 20 7v7a2.5 2.5 0 0 1-2.5 2.5H8z" /><path d="M8.5 10h7M8.5 13h4.5" /></>,
  escudo: <><path d="M12 3l7 3v5.5c0 4.3-3 7.6-7 9.5-4-1.9-7-5.2-7-9.5V6z" /><path d="M8.8 12.2l2.2 2.2 4.2-4.4" /></>,
  camion: <><path d="M3 7h11v9H3z" /><path d="M14 10h4l3 3v3h-7" /><circle cx="7" cy="17.5" r="1.8" /><circle cx="17.5" cy="17.5" r="1.8" /></>,
  grafica: <><path d="M4 20h16" /><path d="M7 16v-4M12 16V8M17 16v-7" /></>,
  persona: <><circle cx="12" cy="8" r="3.8" /><path d="M4.5 20.5c.8-4 3.8-6.2 7.5-6.2s6.7 2.2 7.5 6.2" /></>,
  pin: <><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.4" /></>,
  mapa: <><path d="M3.5 6.5l5.5-2 6 2 5.5-2v13l-5.5 2-6-2-5.5 2z" /><path d="M9 4.5v13M15 6.5v13" /></>,
  ciudad: <><path d="M4 20.5V9l5-3v14.5M9 20.5V4h7v16.5M16 10h4v10.5M3 20.5h18" /><path d="M11.5 8h2M11.5 11.5h2M11.5 15h2" /></>,
  brujula: <><circle cx="12" cy="12" r="8.5" /><path d="M15.5 8.5l-2 5-5 2 2-5z" /></>,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  candado: <><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></>,
  tarjeta: <><rect x="3" y="5.5" width="18" height="13" rx="2" /><path d="M3 10h18M7 15h3" /></>,
  billete: <><rect x="3" y="6.5" width="18" height="11" rx="2" /><circle cx="12" cy="12" r="2.5" /><path d="M6.5 9.5v5M17.5 9.5v5" /></>,
  sello: <><circle cx="12" cy="10" r="6" /><path d="M9.5 10l1.8 1.8 3.4-3.6M8.5 15.2 7 21l5-2.5 5 2.5-1.5-5.8" /></>,
  plato: <><circle cx="12" cy="12.5" r="7.5" /><circle cx="12" cy="12.5" r="4" /><path d="M3 4v5M5 4v5M4 9v11M20.5 4c-1.5 1-2 3-2 5h2v11" /></>,
};
function DobleCheckAzul() {
  return <svg viewBox="0 0 18 11" width="16" height="11" aria-hidden="true" style={{ display: "inline-block", verticalAlign: "-1px" }}><path d="M1 6l3 3L11 2M7 9l1 .8L15.5 2" fill="none" stroke="#53bdeb" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
function LineIc({ n, className = "li-ic" }: { n: string; className?: string }) {
  return <span className={className} aria-hidden="true"><svg viewBox="0 0 24 24">{LI_PATHS[n]}</svg></span>;
}
const ETAPAS_OFERTA = [
  { cuando: "Semana 2-4", que: "Menos cansancio", ic: "rayo" },
  { cuando: "Semana 6-8", que: "Menos hinchazón", ic: "gota" },
  { cuando: "Mes 3", que: "Cambio firme", ic: "hoja" },
];
type FormDraft = {
  nombre?: string;
  telefono?: string;
  direccion?: string;
  referencia?: string;
  departamento?: string;
  ciudad?: string;
  cantidad?: string;
  ts?: number;
};

// Fisher-Yates shuffle determinístico por seed
function shuffleWithSeed<T>(array: readonly T[], seed: number): T[] {
  const result = [...array];
  let s = seed;
  const rng = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Primer slide del carrusel = hero DISEÑADO que hace message-match con cada ad (por ?angle).
// Avatar mujeres 45-55 (hinchazón/gordura por hipotiroidismo). 4 ángulos = los 4 ads:
// agua (ES AGUA NO ES USTED) · pastilla (SU PASTILLA NO TRABAJA SOLA) · secreto (EL SECRETO) · esponja (LA ESPONJA).
// 4 heroes diseñados message-match (Higgsfield nano_banana_pro, crema/verde/dorado + frasco real).
const HERO_MUJER: Record<"agua" | "pastilla" | "secreto" | "esponja", { src: string; alt: string }> = {
  agua: { src: "/v8/hero/c5-agua.webp", alt: "No engordó, se inflamó: es agua, no grasa — es su tiroides" },
  pastilla: { src: "/v8/hero/c2-pastilla.webp", alt: "Su pastilla no trabaja sola: le faltan nutrientes que su tiroides necesita" },
  secreto: { src: "/v8/hero/c2-secreto.webp", alt: "El secreto de su barriga: es la glándula que casi nadie revisa" },
  esponja: { src: "/v8/hero/c2-esponja.webp", alt: "Su cuerpo guarda agua como una esponja: así se desinflama" },
};

// Slides neutrales diseñados (sirven al avatar 45-55).
// Los dos primeros son antes/después de SÍNTOMA de retención (cara y anillo),
// que es justo la tesis de v6: "es agua, no grasa". Van de primeros porque
// son la prueba más fuerte del ángulo.
// 🔴 COMPLIANCE META: nunca antes/después de peso ni de cuerpo — solo síntoma.
const HERO_RESTO = [
  // Ronda 7 · imágenes originales v6b rehechas en alta calidad (pearl + esmeralda), KIE gpt_image_2, 10-dic.
  { src: "/v8/hero/c2-retencion.webp", alt: "4 mujeres, 4 señales de retención: antes y después a los 90 días" },
  { src: "/v8/hero/c2-hormonas.webp", alt: "Las hormonas tapan el síntoma, MI TIROIDES repara la causa" },
  { src: "/v8/hero/c2-formula.webp", alt: "La fórmula: selenio, zinc, L-tirosina, B12, D3 y yodo" },
  { src: "/v8/hero/c5-energia.webp", alt: "Tu energía vuelve paso a paso" },
  { src: "/v8/hero/c3-resultados.webp", alt: "Resultados reales: +32.000 pedidos despachados, 2 frascos 90 días $129.900" },
];

const SIN_CARA = [
  {
    src: "/img/sincara-1.webp",
    titulo: "7:00 a.m. · Con el desayuno",
    momento: "Día 1",
    caption: "2 cápsulas con el primer alimento del día. El selenio y el zinc se absorben mejor con grasas saludables.",
  },
  {
    src: "/img/sincara-2.webp",
    titulo: "La toma diaria",
    momento: "Cada mañana",
    caption: "1 sola toma al día. Sin recordatorios extra, sin pastilleros complicados — un solo frasco para todo.",
  },
  {
    src: "/img/sincara-3.webp",
    titulo: "Lleva el frasco contigo",
    momento: "Si sales temprano",
    caption: "Cabe en la cartera. Si te vas a la oficina antes de desayunar, te las tomas allá con un café.",
  },
  {
    src: "/img/sincara-4.webp",
    titulo: "Domingo en familia",
    momento: "Semanas 2-4",
    caption: "Empieza el cambio: te despiertas con menos pesadez, las mañanas dejan de ser una lucha.",
  },
  {
    src: "/img/sincara-5.webp",
    titulo: "Marca tu progreso",
    momento: "Semanas 6-8",
    caption: "Energía estable durante el día. Menos siesta de las 3pm. Empieza a notar el estómago menos inflado.",
  },
  {
    src: "/img/sincara-6.webp",
    titulo: "Cierra tu día",
    momento: "Mes 3",
    caption: "Duermes mejor. La hinchazón al despertar se va. Tu metabolismo y tu humor empiezan a sostenerse solos.",
  },
];

function Mark({ v }: { v: string }) {
  if (v === "yes") return <span className="mark mark-yes" aria-label="Sí">✓</span>;
  if (v === "no") return <span className="mark mark-no" aria-label="No">✕</span>;
  return <span className="mark mark-mid" aria-label="Parcial">~</span>;
}

type Ingrediente = {
  n: string;
  noticia?: { url: string; medio: string; titulo: string };
  corto?: string;
  ayuda?: string;
  d: string;
  resumen: string;
  foto: string;
  porQue: string;
  evidencia: string[];
  fuentes: string;
};

const INGREDIENTES: Ingrediente[] = [
  {
    n: "Selenio",
    noticia: { url: "https://www.infobae.com/salud/2026/06/26/hipotiroidismo-y-enfermedad-de-hashimoto-que-alimentos-incorporar-y-cuales-limitar-segun-la-ciencia/", medio: "Infobae", titulo: "Hipotiroidismo y Hashimoto: qué alimentos incorporar, según la ciencia" },
    corto: "Repone lo que el estrés gasta",
    ayuda: "Repone lo que el estrés le drena cada día.",
    d: "200 mcg",
    resumen: "El nutriente con más evidencia para Hashimoto.",
    foto: "/img/ing-selenio.webp",
    porQue:
      "El selenio forma parte de las enzimas glutation-peroxidasa que protegen a la tiroides del daño oxidativo. En Hashimoto la inflamación crónica daña la glándula y el selenio es el escudo natural que la defiende.",
    evidencia: [
      "Meta-análisis 2024 (21 estudios, 1.610 pacientes): reduce anticuerpos TPO de manera significativa.",
      "Pacientes con Hashimoto suelen tener niveles bajos de selenio en sangre.",
      "Forma óptima: L-selenometionina, ~90% de absorción intestinal.",
    ],
    fuentes: "Fuentes naturales: nueces de Brasil, atún, sardinas, huevo.",
  },
  {
    n: "Yodo",
    noticia: { url: "https://www.infobae.com/salud/2026/11/18/cual-es-el-rol-del-yodo-en-el-organismo-y-por-que-es-clave-en-el-funcionamiento-de-la-tiroides/", medio: "Infobae", titulo: "Por qué el yodo es clave en el funcionamiento de la tiroides" },
    corto: "Repone sus reservas",
    ayuda: "Repone las reservas que se gastan cuando vive en alerta.",
    d: "150 mcg",
    resumen: "Sí trae yodo — la materia prima de T3 y T4 (muchos importados vienen sin él).",
    foto: "/img/ing-yodo.webp",
    porQue:
      "Sin yodo, la tiroides no puede fabricar las hormonas T3 y T4. La OMS recomienda 150 mcg/día. Pero ojo: en Hashimoto, dosis muy altas empeoran el cuadro — por eso usamos solo la dosis fisiológica segura.",
    evidencia: [
      "OMS recomienda 150 mcg/día para adultos.",
      "Dosis muy altas (>300 mcg) pueden empeorar Hashimoto.",
      "Forma óptima: yoduro de potasio, biodisponibilidad alta.",
    ],
    fuentes: "Fuentes naturales: sal yodada, pescado, algas.",
  },
  {
    n: "Zinc",
    noticia: { url: "https://www.lanacion.com.ar/lifestyle/cuidado-cuerpo-belleza/los-5-nutrientes-indispensables-para-tener-una-tiroides-sana-nid27052024/", medio: "La Nación", titulo: "Los 5 nutrientes indispensables para tener una tiroides sana" },
    corto: "Ayuda a usar la hormona",
    ayuda: "Repone lo que el estrés le drena y ayuda a que su cuerpo use la hormona.",
    d: "15 mg",
    resumen: "Activa la conversión de T4 en T3.",
    foto: "/img/ing-zinc.webp",
    porQue:
      "T4 es la hormona inactiva; T3 es la activa que da energía. La conversión depende de la enzima deiodinasa que necesita zinc. Sin zinc suficiente, tu cuerpo tiene T4 pero no la puede usar.",
    evidencia: [
      "Mejora la conversión periférica de T4 a T3.",
      "Sinergia comprobada con selenio.",
      "Forma óptima: zinc L-metionina o zinc glicinato (mejor absorción).",
    ],
    fuentes: "Fuentes naturales: ostras, carne roja, semillas de calabaza.",
  },
  {
    n: "L-Tirosina",
    noticia: { url: "https://www.infobae.com/salud/2018/05/25/hipo-e-hipertiroidismo-cuales-son-los-seis-nutrientes-esenciales-para-su-buen-funcionamiento/", medio: "Infobae", titulo: "Los seis nutrientes esenciales para el buen funcionamiento de la tiroides" },
    corto: "Materia prima de la hormona",
    ayuda: "Es la materia prima de la hormona tiroidea, clave cuando vive con estrés.",
    d: "500 mg",
    resumen: "El aminoácido precursor de las hormonas tiroideas.",
    foto: "/img/ing-tirosina.webp",
    porQue:
      "T3 y T4 se construyen literalmente uniendo yodo a una molécula de tirosina. Si no tienes suficiente tirosina, tu tiroides no tiene los ladrillos para fabricar hormonas.",
    evidencia: [
      "Aminoácido precursor directo de T3 y T4.",
      "Bien tolerada en dosis de 500 mg/día.",
      "Mejora también la dopamina — relacionada con el ánimo y la concentración.",
    ],
    fuentes: "Fuentes naturales: huevos, lácteos, pollo, almendras.",
  },
  {
    n: "Vitamina B12",
    noticia: { url: "https://www.semana.com/vida-moderna/articulo/hipotiroidismo-estas-son-las-mejores-vitaminas-para-combatir-la-enfermedad/202147/", medio: "Semana", titulo: "Hipotiroidismo: estas son las mejores vitaminas" },
    corto: "Contra el cansancio",
    ayuda: "Ayuda contra el cansancio de todos los días.",
    d: "500 mcg",
    resumen: "Combate la fatiga característica del hipotiroidismo.",
    foto: "/img/ing-b12.webp",
    porQue:
      "Hasta el 40% de pacientes con hipotiroidismo tiene deficiencia de B12. Esta vitamina es clave para producir energía celular y para el sistema nervioso. Su deficiencia explica gran parte del cansancio crónico.",
    evidencia: [
      "Hasta 40% de pacientes hipotiroideos están deficientes.",
      "Mejora la fatiga, niebla mental y ánimo.",
      "Forma óptima: metilcobalamina (forma activa, no requiere conversión).",
    ],
    fuentes: "Fuentes naturales: carne, pescado, huevo, lácteos.",
  },
  {
    n: "Vitamina D3",
    noticia: { url: "https://cnnespanol.cnn.com/2022/01/28/vitamina-d-aceite-pescado-prevenir-enfermedades-autoinmunes-trax/amp", medio: "CNN en Español", titulo: "La vitamina D puede ayudar a prevenir enfermedades autoinmunes" },
    corto: "Estabiliza el ánimo",
    ayuda: "Ayuda a estabilizar el ánimo y sus defensas.",
    d: "2000 UI",
    resumen: "El 70% de mujeres colombianas tiene niveles bajos.",
    foto: "/img/ing-d3.webp",
    porQue:
      "La D3 modula el sistema inmune. En enfermedades autoinmunes como Hashimoto, niveles óptimos de D3 reducen la actividad de los anticuerpos contra la tiroides. Además mejora ánimo y energía.",
    evidencia: [
      "70.6% de mujeres colombianas 18-49 tienen niveles subóptimos.",
      "Meta-análisis: la suplementación reduce anticuerpos TPO en Hashimoto.",
      "Forma óptima: colecalciferol (D3) — más eficaz que ergocalciferol (D2).",
    ],
    fuentes: "Fuentes naturales: sol del mediodía 15 min, salmón, sardinas.",
  },
];

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    gtag?: (...args: unknown[]) => void;
    ttq?: { track: (name: string, params?: Record<string, unknown>, options?: Record<string, unknown>) => void; page: () => void };
  }
}

const PLANES = {
  "1": {
    dias: "45 DÍAS",
    frascos: 1,
    label: "1 Frasco",
    precio: 89900,
    original: 89900,
    perDia: 2000,
    tag: null as null | { texto: string; gold?: boolean },
  },
  "2": {
    dias: "90 DÍAS · TRATAMIENTO COMPLETO",
    frascos: 2,
    label: "2 Frascos",
    precio: 129900,
    original: 179800,
    perDia: 1443,
    tag: null as null | { texto: string; gold?: boolean },
  },
  "3": {
    dias: "135 DÍAS · 4,5 MESES",
    frascos: 3,
    label: "3 Frascos",
    precio: 169900,
    original: 269700,
    perDia: 1259,
    tag: null as null | { texto: string; gold?: boolean },
  },
} as const;

type Cantidad = keyof typeof PLANES;

const TESTI_CORTOS = [
  {
    foto: "/img/cliente-patricia.webp",
    nombre: "Patricia",
    edad: 52,
    ciudad: "Bogotá",
    texto:
      "Comía igual de siempre y el cuerpo no bajaba. No era grasa, era agua. Al segundo mes me desinflamé y la ropa me volvió a cerrar.",
  },
  {
    foto: "/img/cliente-marcela.webp",
    nombre: "Marcela",
    edad: 49,
    ciudad: "Cali",
    texto:
      "Llevaba años con la levotiroxina y seguía hinchada y cansada. Con MI TIROIDES, que va con mi pastilla, por fin dejé de amanecer con la cara hinchada.",
  },
  {
    foto: "/img/cliente-rosa.webp",
    nombre: "Rosa",
    edad: 55,
    ciudad: "Barranquilla",
    texto:
      "Me decían que era falta de disciplina. Era mi tiroides lenta reteniendo líquido. En unas semanas volví a sentirme liviana y con energía.",
  },
  {
    foto: "/img/cliente-elena.webp",
    nombre: "Elena",
    edad: 47,
    ciudad: "Medellín",
    texto:
      "Vivía pesada, con la barriga inflada y sin fuerzas. Al mes se me bajó la hinchazón del estómago y dejé la siesta de las 3 p. m.",
  },
];

const TESTI_LARGOS = [
  {
    foto: "/img/cliente-patricia.webp",
    nombre: "Patricia Gómez",
    rol: "Ama de casa · 52 · Bogotá",
    texto:
      "Yo juraba que era grasa de tanto encierro. Comía lo mismo de siempre y el cuerpo seguía inflado. Desde la 4ta semana con MI TIROIDES se me bajó la hinchazón y la ropa me volvió a cerrar sin dietas locas. No era falta de disciplina, era el agua que retenía.",
    tag: "Es agua, no grasa",
  },
  {
    foto: "/img/cliente-marcela.webp",
    nombre: "Marcela Ríos",
    rol: "Secretaria · 49 · Cali",
    texto:
      "Tomo mi levotiroxina hace años y aun así vivía hinchada y sin fuerzas. Mi médica me dijo que la pastilla repone la hormona pero no le da a la tiroides los nutrientes que necesita. MI TIROIDES va con mi pastilla, no la reemplaza, y por fin dejé de amanecer con la cara hinchada.",
    tag: "Va con mi pastilla",
  },
  {
    foto: "/img/cliente-rosa.webp",
    nombre: "Rosa Meza",
    rol: "Comerciante · 55 · Barranquilla",
    texto:
      "Toda la vida me dijeron 'coma menos, camine más'. Nadie me revisó la tiroides. Cuando entendí que estaba lenta y por eso retenía líquido, todo cuadró. Con MI TIROIDES en el segundo mes me sentí liviana por primera vez en años.",
    tag: "El secreto que nadie le dijo",
  },
  {
    foto: "/img/cliente-elena.webp",
    nombre: "Elena Valencia",
    rol: "Modista · 47 · Medellín",
    texto:
      "Amanecía como una esponja: hinchada, pesada y con la mente nublada. Me costaba hasta acordarme de las cosas. Con MI TIROIDES fui soltando el líquido, se me desinfló el estómago y la cabeza se me despejó.",
    tag: "Vivía hinchada",
  },
  {
    foto: "/img/cliente-diana.webp",
    nombre: "Diana Cárdenas",
    rol: "Enfermera · 51 · Bucaramanga",
    texto:
      "Yo era la típica que decía 'eso no sirve'. Mi hermana me regaló un frasco. Al mes me desperté sin la cara hinchada por primera vez en años y con energía para el turno completo. Ya voy por mi tercer frasco.",
    tag: "Escéptica convertida",
  },
  {
    foto: "/img/cliente-juliana.webp",
    nombre: "Juliana Portilla",
    rol: "Docente pensionada · 58 · Pasto",
    texto:
      "Después de la menopausia el cuerpo se me apagó: frío, cansancio y el estómago siempre inflado. Mi endocrinóloga aprobó complementar con selenio y yodo. MI TIROIDES los tiene todos en una cápsula y me devolvió la energía.",
    tag: "Energía recuperada",
  },
  {
    foto: "/img/cliente-lina.webp",
    nombre: "Lina Ospina",
    rol: "Auxiliar contable · 45 · Manizales",
    texto:
      "Trabajo sentada todo el día y llegaba a la casa sin fuerzas, con las piernas hinchadas. Mi doctora me habló de la tiroides. Con MI TIROIDES se me bajó la hinchazón de las piernas y volví a caminar sin sentirme pesada.",
    tag: "Menos hinchazón",
  },
];

// Título en dos tonos: la segunda parte va en serif itálica verde (mismo lenguaje del slide «Hinchazón por tiroides»).
const H1_ACENTO: Record<"agua" | "pastilla" | "secreto" | "esponja", string> = {
  agua: "su tiroides le está pidiendo ayuda.",
  pastilla: "no es normal.",
  secreto: "tiene una causa.",
  esponja: "no es normal.",
};
function TituloHero({ texto, acento }: { texto: string; acento: string }) {
  const i = texto.lastIndexOf(acento);
  if (i < 0) return <>{texto}</>;
  return (<>{texto.slice(0, i)}<span className="vp-h1-acc">{acento}</span></>);
}
const ANGULOS: Record<"agua" | "pastilla" | "secreto" | "esponja", { h1: string; sub: string }> = {
  agua: {
    h1: "Si su cuerpo no baja con dieta, su tiroides le está pidiendo ayuda.",
    sub: "No es falta de disciplina: con la tiroides lenta, el cuerpo guarda agua y se inflama. MI TIROIDES le da los 6 nutrientes que su tiroides necesita para soltarla y recuperar su energía.",
  },
  pastilla: {
    h1: "Tomar la pastilla y seguir hinchada no es normal.",
    sub: "Su pastilla repone la hormona, pero no le da a su tiroides lo que necesita para funcionar. MI TIROIDES se lo da: 6 nutrientes en 2 cápsulas al día, junto a su pastilla.",
  },
  secreto: {
    h1: "La barriga que no baja con nada tiene una causa.",
    sub: "No es floja ni comió de más: su tiroides está lenta y su cuerpo guarda líquido. MI TIROIDES le da los 6 nutrientes para que vuelva a trabajar y usted vuelva a sentirse liviana.",
  },
  esponja: {
    h1: "Amanecer hinchada todos los días no es normal.",
    sub: "Con la tiroides lenta, el cuerpo guarda líquido como una esponja. MI TIROIDES le da los 6 nutrientes que su tiroides necesita para soltarlo: menos hinchazón, más energía.",
  },
};


// UGC: clips reales (solo UGC puro). Vacío hasta que el equipo envíe masters que pasen el filtro.
// Orden por pedidos (manifest de v2/video: u2 217, u3 145, u4 144, u7 119, u8 111). Los últimos cuatro no tienen cifra verificada.
const UGC_CLIPS: { file: string; poster: string; titulo: string }[] = [
  { file: "/v8/ugc/ugc-01-comentarios-v1.mp4", poster: "/v8/ugc/ugc-01-comentarios-v1.jpg", titulo: "Clienta real · 1" },
  { file: "/v8/ugc/ugc-02-comentarios-v3.mp4", poster: "/v8/ugc/ugc-02-comentarios-v3.jpg", titulo: "Clienta real · 2" },
  { file: "/v8/ugc/ugc-03-ugc-carmen.mp4", poster: "/v8/ugc/ugc-03-ugc-carmen.jpg", titulo: "Clienta real · 3" },
  { file: "/v8/ugc/ugc-04-papada.mp4", poster: "/v8/ugc/ugc-04-papada.jpg", titulo: "Clienta real · 4" },
  { file: "/v8/ugc/ugc-05-la-verdad.mp4", poster: "/v8/ugc/ugc-05-la-verdad.jpg", titulo: "Clienta real · 5" },
  { file: "/v8/ugc/ugc-06-volvieron-a-pedir.mp4", poster: "/v8/ugc/ugc-06-volvieron-a-pedir.jpg", titulo: "Clienta real · 6" },
  { file: "/v8/ugc/ugc-07-72-horas-vocera.mp4", poster: "/v8/ugc/ugc-07-72-horas-vocera.jpg", titulo: "Clienta real · 7" },
  { file: "/v8/ugc/ugc-08-yo-tambien.mp4", poster: "/v8/ugc/ugc-08-yo-tambien.jpg", titulo: "Clienta real · 8" },
];

function UgcTrack() {
  const refs = useRef<(HTMLVideoElement | null)[]>([]);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [playing, setPlaying] = useState<number | null>(null);
  const [idx, setIdx] = useState(0);
  const stop = (k: number) => { const o = refs.current[k]; if (o) { o.pause(); o.currentTime = 0; } };
  const tap = (i: number) => {
    const v = refs.current[i];
    if (!v) return;
    if (playing === i) { v.pause(); setPlaying(null); return; }
    refs.current.forEach((_, k) => { if (k !== i) stop(k); });
    v.muted = false;
    v.currentTime = 0;
    v.play().then(() => setPlaying(i)).catch(() => setPlaying(null));
  };
  const goTo = (i: number, smooth = true) => {
    const t = trackRef.current;
    if (!t) return;
    const n = Math.max(0, Math.min(UGC_CLIPS.length - 1, i));
    const card = t.children[n] as HTMLElement | undefined;
    if (card) t.scrollTo({ left: card.offsetLeft - (t.clientWidth - card.clientWidth) / 2, behavior: smooth ? "smooth" : "auto" });
  };
  // 11-dic · arranca centrado en el más persuasivo (PAPADA: mejor CPA de la cuenta), con videos a ambos lados.
  useEffect(() => {
    const k = UGC_CLIPS.findIndex((c) => c.file.includes("papada"));
    if (k > 0) { goTo(k, false); setIdx(k); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Enfoque: la tarjeta centrada es la activa. Si sale de foco, se pausa y reinicia.
  const onScroll = () => {
    const t = trackRef.current;
    if (!t) return;
    const mid = t.scrollLeft + t.clientWidth / 2;
    let best = 0, bestD = Infinity;
    Array.from(t.children).forEach((c, k) => {
      const el = c as HTMLElement;
      const d = Math.abs(el.offsetLeft + el.clientWidth / 2 - mid);
      if (d < bestD) { bestD = d; best = k; }
    });
    if (best !== idx) {
      setIdx(best);
      if (playing !== null && playing !== best) { stop(playing); setPlaying(null); }
    }
  };
  return (
    <div className="vs-wrap">
      <div className="vs-track" ref={trackRef} onScroll={onScroll} aria-label="Videos de clientas, uno a la vez">
        {UGC_CLIPS.map((v, i) => (
          <figure key={v.file} className={`vs-card${playing === i ? " is-on" : ""}${idx === i ? " is-active" : ""}`}>
            <button type="button" className="vs-hit" onClick={() => { if (idx !== i) goTo(i); tap(i); }}
              aria-label={`${v.titulo}: tocar para ver con sonido`}>
              <video ref={(el) => { refs.current[i] = el; }} src={v.file} poster={v.poster} preload="none" playsInline
                onEnded={() => setPlaying(null)} />
              <span className="vs-play" aria-hidden>
                <svg viewBox="0 0 24 24" width="26" height="26"><path d="M8 5v14l11-7z" fill="currentColor" /></svg>
              </span>
              <span className="vs-cap">{playing === i ? "Toca para pausar" : "Toca para ver con sonido"}</span>
            </button>
          </figure>
        ))}
      </div>
      <div className="vs-ctrl">
        <button type="button" className="vs-nav" onClick={() => goTo(idx - 1)} disabled={idx === 0} aria-label="Video anterior">‹</button>
        <div className="vs-dots" role="tablist" aria-label="Elegir video">
          {UGC_CLIPS.map((_, i) => (
            <button key={i} type="button" role="tab" aria-selected={idx === i} aria-label={`Video ${i + 1}`}
              className={`vs-dot${idx === i ? " on" : ""}`} onClick={() => goTo(i)} />
          ))}
        </div>
        <button type="button" className="vs-nav" onClick={() => goTo(idx + 1)} disabled={idx === UGC_CLIPS.length - 1} aria-label="Video siguiente">›</button>
      </div>
      <div className="vs-count">{String(idx + 1).padStart(2, "0")} / {String(UGC_CLIPS.length).padStart(2, "0")}</div>
    </div>
  );
}

// 11-dic · descuento por pagar en línea en el carrito (números redondos, decisión de Andrés)
const DESC_LINEA: Record<string, number> = { "1": 5000, "2": 10000, "3": 10000 };

// 11-dic · fecha estimada de llegada (4 a 7 días) para el carrito
function rangoLlegada() {
  const f = (d: number) => {
    const x = new Date(); x.setDate(x.getDate() + d);
    const dia = x.toLocaleDateString("es-CO", { weekday: "short" }).replace(".", "");
    return { txt: `${dia} ${x.getDate()}`, mes: x.toLocaleDateString("es-CO", { month: "short" }).replace(".", "") };
  };
  const a = f(4), b = f(7);
  return a.mes === b.mes ? `entre el ${a.txt} y el ${b.txt} de ${b.mes}` : `entre el ${a.txt} de ${a.mes} y el ${b.txt} de ${b.mes}`;
}

export default function Page() {
  useCapturarTrackingOnMount();
  const [cantidad, setCantidad] = useState<Cantidad>("2");
  const [enviando, setEnviando] = useState(false);
  const [ok, setOk] = useState(false);
  const [pedidoConfirmado, setPedidoConfirmado] = useState<{ id: string; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [heroIdx, setHeroIdx] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [pagoLinea, setPagoLinea] = useState(false);
  const [pagoUrl, setPagoUrl] = useState<string | null>(null);
  const [ingActivo, setIngActivo] = useState<Ingrediente | null>(null);
  const [depto, setDepto] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [angulo, setAngulo] = useState<"agua" | "pastilla" | "secreto" | "esponja">("agua");
  useEffect(() => {
    const a = new URLSearchParams(window.location.search).get("angle");
    if (a === "agua" || a === "pastilla" || a === "secreto" || a === "esponja") {
      setAngulo(a);
      setHeroIdx(0);
    }
  }, []);
  // El primer slide siempre es el hero del ángulo activo; detrás van los neutrales.
  const heroImages = [HERO_MUJER[angulo], ...HERO_RESTO];
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [direccion, setDireccion] = useState("");
  const [referencia, setReferencia] = useState("");
  const [ciudadInput, setCiudadInput] = useState("");
  const [ciudadFocus, setCiudadFocus] = useState(false);
  const abandonTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Seed aleatoria — se inicia en el primer render del cliente (lazy init)
  // Lazy init garantiza que se ejecute UNA vez al montar y que el shuffle se aplique antes del paint
  const [seedBase, setSeedBase] = useState<number>(1);
  useEffect(() => { setSeedBase(Math.floor(Math.random() * 100000) + 1); }, []);

  // Avatar stack: shuffle base de testi cortos
  const avatarStackShuffled = useMemo(
    () => shuffleWithSeed(TESTI_CORTOS, seedBase + 7919),
    [seedBase],
  );

  // Testi cortos: shuffle pero forzando que la PRIMERA sea distinta a la primera del avatar stack
  const testiCortosShuffled = useMemo(() => {
    const shuffled = shuffleWithSeed(TESTI_CORTOS, seedBase + 1);
    const firstAvatar = avatarStackShuffled[0]?.foto;
    if (shuffled[0]?.foto === firstAvatar && shuffled.length > 1) {
      return [...shuffled.slice(1), shuffled[0]];
    }
    return shuffled;
  }, [seedBase, avatarStackShuffled]);

  // Testi largos: shuffle forzando que la PRIMERA sea distinta a las anteriores
  const testiLargosShuffled = useMemo(() => {
    const shuffled = shuffleWithSeed(TESTI_LARGOS, seedBase + 31337);
    const usadas = new Set([
      avatarStackShuffled[0]?.foto,
      testiCortosShuffled[0]?.foto,
    ]);
    if (usadas.has(shuffled[0]?.foto)) {
      const idxLibre = shuffled.findIndex((t) => !usadas.has(t.foto));
      if (idxLibre > 0) {
        const reordered = [...shuffled];
        const [item] = reordered.splice(idxLibre, 1);
        reordered.unshift(item);
        return reordered;
      }
    }
    return shuffled;
  }, [seedBase, avatarStackShuffled, testiCortosShuffled]);

  // Track view (1 vez por pageload)
  useEffect(() => {
    fetch("/api/track", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ tipo: "view" }),
    }).catch(() => {});
  }, []);

  // === Fix #4: Restore desde localStorage al abrir el modal ===
  useEffect(() => {
    if (!modalOpen) return;
    try {
      const raw = localStorage.getItem(AUTOSAVE_KEY);
      if (!raw) return;
      const d: FormDraft = JSON.parse(raw);
      if (d.ts && Date.now() - d.ts < 24 * 60 * 60 * 1000) {
        if (d.nombre) setNombre(d.nombre);
        if (d.telefono) setTelefono(d.telefono);
        if (d.direccion) setDireccion(d.direccion);
        if (d.referencia) setReferencia(d.referencia);
        if (d.departamento) setDepto(d.departamento);
        if (d.ciudad) { setCiudad(d.ciudad); setCiudadInput(d.ciudad); }
      }
    } catch {}
  }, [modalOpen]);

  // === Fix #4: Autosave + ping al bot para recuperación ===
  useEffect(() => {
    if (!modalOpen) return;
    if (!nombre && !telefono && !direccion) return;
    const draft: FormDraft = {
      nombre, telefono, direccion, referencia,
      departamento: depto, ciudad, cantidad, ts: Date.now(),
    };
    try { localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(draft)); } catch {}

    if (abandonTimer.current) clearTimeout(abandonTimer.current);
    if (esCelularCOValido(telefono) && nombre.trim().length >= 2) {
      abandonTimer.current = setTimeout(() => {
        const tel = sanitizarTelefonoCO(telefono);
        try {
          // BUG FIX 2026-06-16: el beacon NO incluía el tracking (utm_source,
          // fbclid, ttclid, etc.) de sessionStorage. Por eso 135 preliminares
          // del mes quedaron como "Sin atribuir" en el pipeline aunque venían
          // de Meta/TikTok. Ahora se incluye explícitamente el tracking.
          const tracking = leerTracking();
          const blob = new Blob([JSON.stringify({
            tipo: "abandono_form",
            nombre: nombre.trim(),
            telefono: tel,
            departamento: depto || null,
            ciudad: ciudad || null,
            direccion: direccion || null,
            cantidad,
            variant: "v8",
            total: PLANES[cantidad].precio,
            ts: new Date().toISOString(),
            ...tracking,  // utm_source, utm_campaign, utm_content, utm_medium, fbclid, ttclid, referrer
          })], { type: "application/json" });
          navigator.sendBeacon?.("/api/pedido", blob);
        } catch {}
      }, 8000);
    }
    return () => {
      if (abandonTimer.current) clearTimeout(abandonTimer.current);
    };
  }, [modalOpen, nombre, telefono, direccion, referencia, depto, ciudad, cantidad]);

  function openModal() {
    setOk(false);
    setError(null);
    setModalOpen(true);
    // Meta Pixel: usuario inició proceso de compra (abrió modal)
    const value = PLANES[cantidad].precio;
    window.fbq?.("track", "InitiateCheckout", {
      value,
      currency: "COP",
      content_ids: [`mi-tiroides-${cantidad}-frascos`],
      content_type: "product",
      num_items: PLANES[cantidad].frascos,
    });
    window.gtag?.("event", "begin_checkout", { value, currency: "COP" });
    // TikTok Pixel: inicio de checkout
    window.ttq?.track("InitiateCheckout", {
      value,
      currency: "COP",
      content_id: `mi-tiroides-${cantidad}-frascos`,
      content_type: "product",
      content_name: PLANES[cantidad].label,
      quantity: PLANES[cantidad].frascos,
    });
    // Track apertura de form
    fetch("/api/track", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ tipo: "open_form" }),
    }).catch(() => {});
  }
  function closeModal() {
    setModalOpen(false);
  }

  function trackLead(value: number) {
    window.fbq?.("track", "Lead", {
      value,
      currency: "COP",
      content_ids: [`mi-tiroides-${cantidad}-frascos`],
      content_name: PLANES[cantidad].label,
    });
    window.gtag?.("event", "generate_lead", { value, currency: "COP" });
    // TikTok Pixel: submit form
    window.ttq?.track("SubmitForm", {
      value,
      currency: "COP",
      content_id: `mi-tiroides-${cantidad}-frascos`,
      content_name: PLANES[cantidad].label,
    });
  }
  function trackPurchase(value: number, eventId: string) {
    window.fbq?.("track", "Purchase", {
      value,
      currency: "COP",
      content_ids: [`mi-tiroides-${cantidad}-frascos`],
      content_type: "product",
      num_items: PLANES[cantidad].frascos,
    }, { eventID: eventId });
    window.gtag?.("event", "purchase", { value, currency: "COP", transaction_id: eventId });
    // TikTok Pixel: pago completado (event_id para dedup con Events API server-side)
    window.ttq?.track("CompletePayment", {
      value,
      currency: "COP",
      content_id: `mi-tiroides-${cantidad}-frascos`,
      content_type: "product",
      content_name: PLANES[cantidad].label,
      quantity: PLANES[cantidad].frascos,
    }, { event_id: eventId });
  }

  // Validación COMPUTADA en tiempo real — usada para deshabilitar el botón
  // hasta que TODOS los campos estén OK. Esto evita que el cliente envíe
  // el form con ciudad vacía / depto vacío / ciudad que no matchea con la
  // lista oficial del depto seleccionado.
  // La misma lógica se ejecuta en onSubmit como doble seguridad.
  const ciudadMatcheaDepto = !!depto && !!ciudad &&
    (DEPARTAMENTOS[depto] || []).some(
      (c) => c.toLowerCase().trim() === ciudad.toLowerCase().trim()
    );

  const formValido =
    esCelularCOValido(telefono) &&
    nombre.trim().length >= 3 &&
    direccion.trim().length >= 8 &&
    !!depto &&
    !!ciudad &&
    ciudadMatcheaDepto &&
    referencia.trim().length >= 5;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!esCelularCOValido(telefono)) {
      setError("Necesitamos tu celular Colombia (10 dígitos empezando en 3).");
      return;
    }
    if (!nombre.trim() || nombre.trim().length < 3) {
      setError("Escribe tu nombre completo.");
      return;
    }
    if (!direccion.trim() || direccion.trim().length < 8) {
      setError("Escribe tu dirección completa.");
      return;
    }
    if (!depto || !ciudad) {
      setError("Selecciona tu departamento y ciudad.");
      return;
    }
    if (!ciudadMatcheaDepto) {
      setError("La ciudad debe seleccionarse del listado del departamento. Si no aparece, escríbenos al WhatsApp.");
      return;
    }
    if (!referencia.trim() || referencia.trim().length < 5) {
      setError("Escribe el barrio y un punto de referencia para que el repartidor te encuentre.");
      return;
    }

    setEnviando(true);

    const telSanitizado = sanitizarTelefonoCO(telefono);
    // anti-fraude: honeypot (leído del form) + time-to-submit (desde carga de página)
    const empresaHoneypot = ((e.currentTarget as HTMLFormElement)?.querySelector("input[name='empresa']") as HTMLInputElement | null)?.value || "";
    const formLoadedAt = typeof performance !== "undefined" && performance.timeOrigin ? Math.round(performance.timeOrigin) : Date.now();
    const tracking = leerTracking();
    const data = {
      nombre: nombre.trim(),
      telefono: telSanitizado,
      departamento: depto,
      ciudad,
      referencia: referencia.trim(),
      direccion: direccion.trim(),
      cantidad,
      variant: "v8",
      total: PLANES[cantidad as Cantidad].precio,
      pago_anticipado: pagoLinea,
      empresa: empresaHoneypot,
      formLoadedAt,
      ...tracking,
    };
    const plan = PLANES[cantidad];
    const total = plan.precio;

    const fingerprint = `${data.telefono}-${cantidad}`;
    const lastKey = "mit_last_purchase";
    let alreadyFired = false;
    try {
      const raw = localStorage.getItem(lastKey);
      if (raw) {
        const last = JSON.parse(raw);
        if (last.fp === fingerprint && Date.now() - last.ts < 10 * 60 * 1000) {
          alreadyFired = true;
        }
      }
    } catch {}

    trackLead(total);

    let pedidoId = `MIT-${Date.now().toString(36).toUpperCase()}`;
    let registroOk = false;
    let linkPago: string | null = null;

    try {
      const res = await fetch("/api/pedido", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(data),
        keepalive: true,
      });
      if (res.ok) {
        let backendValido = false;
        try {
          const j = await res.clone().json();
          if (j?.id) pedidoId = j.id;
          // 11-dic: eligió pagar en línea → el CRM devuelve el link de Wompi con el descuento
          if (pagoLinea && typeof j?.pago_url === "string" && j.pago_url.startsWith("https://checkout.wompi.co/")) {
            linkPago = j.pago_url;
          }
          // Backend marca valido=true solo cuando ciudad+depto están en lista oficial
          backendValido = j?.valido === true;
        } catch {}
        registroOk = true;
        // Pixel Purchase SOLO si backend valida ciudad (evita mandar data sucia a Meta)
        if (!alreadyFired && backendValido) {
          trackPurchase(total, pedidoId);
          try { localStorage.setItem(lastKey, JSON.stringify({ fp: fingerprint, ts: Date.now() })); } catch {}
        }
      } else {
        try {
          const blob = new Blob([JSON.stringify(data)], { type: "application/json" });
          navigator.sendBeacon?.("/api/pedido", blob);
          registroOk = true;
        } catch {}
      }
    } catch {
      try {
        const blob = new Blob([JSON.stringify(data)], { type: "application/json" });
        navigator.sendBeacon?.("/api/pedido", blob);
        registroOk = true;
      } catch {}
    }

    if (registroOk) {
      try { localStorage.removeItem(AUTOSAVE_KEY); } catch {}
      setPedidoConfirmado({ id: pedidoId, total: linkPago ? total - DESC_LINEA[cantidad] : total });
      setPagoUrl(linkPago);
      setOk(true);
      if (linkPago) setTimeout(() => { window.location.href = linkPago as string; }, 1600);
    } else {
      setError("No pudimos registrar tu pedido. Intenta de nuevo o escríbenos por WhatsApp.");
    }
    setEnviando(false);
  }

  const plan = PLANES[cantidad];

  // 11-dic · el bloque de oferta se usa arriba y en la oferta de abajo (mismo diseño)
  const ofertaUI = (
    <>
            {/* 11-dic · oferta en filas (estilo Resilia/Plenara): fila completa, precio a la derecha, la elegida se abre con lo que incluye */}
            <div className="of3" role="radiogroup" aria-label="Elija su tratamiento">
              <div className="of3-kick">Elija su tratamiento</div>
              {(Object.keys(PLANES) as Cantidad[]).map((k) => {
                const p = PLANES[k];
                const sel = cantidad === k;
                const cu = Math.round(p.precio / p.frascos);
                return (
                  <div key={k} className={`of3-row${sel ? " on" : ""}${k === "2" ? " top" : ""}`}>
                    <button type="button" role="radio" aria-checked={sel} className="of3-main" onClick={() => setCantidad(k)}>
                      {k === "2" && <span className="of3-tag">La más elegida</span>}
                      {k === "3" && <span className="of3-tag gold">Mejor precio</span>}
                      <span className="of3-radio" aria-hidden="true" />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img className="of3-img" src={`/img/bundle-${k}.webp`} alt="" />
                      <span className="of3-txt">
                        <b>{p.frascos} {p.frascos === 1 ? "frasco" : "frascos"}</b>
                        <small>{p.frascos === 1 ? "45 días" : p.frascos === 2 ? "90 días" : "135 días"}{p.frascos > 1 && <> · ${cu.toLocaleString("es-CO")} c/u</>}</small>
                        <em>{k === "1" ? "Para probar" : k === "2" ? "Su tratamiento completo" : "Tratamiento + 45 días más"}</em>
                      </span>
                      <span className="of3-precio">
                        <strong>${p.precio.toLocaleString("es-CO")}</strong>
                        {p.original > p.precio && <s>${p.original.toLocaleString("es-CO")}</s>}
                        {p.original > p.precio && <span className="of3-ahorro">Ahorra ${(p.original - p.precio).toLocaleString("es-CO")}</span>}
                      </span>
                    </button>
                    {sel && (
                      <div className="of3-inc">
                        <span className="of3-inc-k">{OFERTA_INFO[k].programa ? "Además se lleva" : "Incluido"}</span>
                        {OFERTA_INFO[k].programa ? (
                          <ul>
                            <li className="of3-plan">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src="/v8/programa/plan-nevera.webp" alt="" />
                              <span><b>Su menú para desinflamarse, hecho para usted</b>Qué desayunar, almorzar y cenar con lo que ya compra en la plaza. Lo armamos con sus respuestas y le llega a su WhatsApp.</span>
                            </li>
                            <li><LineIc n="tel" /><span><b>Camila la llama</b> en las semanas 2, 6 y 12 para ver cómo va</span></li>
                            <li><LineIc n="chat" /><span><b>Acompañamiento por WhatsApp</b> los 90 días</span></li>
                          </ul>
                        ) : (
                          <ul>
                            <li><LineIc n="chat" /><span><b>Acompañamiento por WhatsApp</b> los 45 días</span></li>
                          </ul>
                        )}
                        {k === "1" && (
                          <button type="button" className="of3-up" onClick={() => setCantidad("2")}>Por $40.000 más: 90 días completos + plan y llamadas →</button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {PLANES[cantidad].original > PLANES[cantidad].precio ? (
              <p className="of3-resumen"><b>Ahorra ${(PLANES[cantidad].original - PLANES[cantidad].precio).toLocaleString("es-CO")}</b> en este pedido · le sale a <b>${OFERTA_INFO[cantidad].dia} al día</b></p>
            ) : (
              <p className="of3-resumen">Le sale a <b>${OFERTA_INFO[cantidad].dia} al día</b></p>
            )}
            <button className="btn btn-block v6b-cta of3-cta" onClick={openModal}>
              Pedir mis {PLANES[cantidad].frascos} {PLANES[cantidad].frascos === 1 ? "frasco" : "frascos"} · ${PLANES[cantidad].precio.toLocaleString("es-CO")}
              <span>Envío gratis · llega en 4 a 7 días</span>
            </button>
    </>
  );

  return (
    <div className="v6b-plus-root">
      {/* MARQUEE */}
      <div className="marquee">
        <div className="marquee-track">
          {Array.from({ length: 12 }).map((_, i) => (
            <span key={i}>✦ Envío gratis en tu primer pedido &nbsp;&nbsp; ✦ Garantía de 90 días &nbsp;&nbsp;</span>
          ))}
        </div>
      </div>

      {/* NAV */}
      <nav className="nav">
        <div className="nav-inner">
          <div className="nav-logo">MI TIROIDES</div>
          <div className="nav-links">
            <a href="#ingredientes">Ingredientes</a>
            <a href="#testimonios">Testimonios</a>
            <a href="#faq">Preguntas</a>
          </div>
          <button className="nav-cta" onClick={openModal}>Pedir ahora</button>
        </div>
      </nav>

      {/* HERO */}
      <section>
        <div className="container hero v6b-hero">
          <div className="vp-hero-top">
            <h1 className="h1"><TituloHero texto={ANGULOS[angulo].h1} acento={H1_ACENTO[angulo]} /></h1>
          </div>
          <div className="vp-hero-rating">
            <div className="rating-row">
              <span className="stars">★★★★★</span>
              <span><strong>{DESPACHOS.pedidos} pedidos de mujeres</strong> en {DESPACHOS.municipios} municipios de Colombia</span>
            </div>
          </div>
          <div className="v6b-hero-media">
            <div
              className="hero-img"
              onTouchStart={(e) => { (e.currentTarget as HTMLDivElement).dataset.x = String(e.touches[0].clientX); }}
              onTouchEnd={(e) => {
                const x0 = Number((e.currentTarget as HTMLDivElement).dataset.x || 0);
                const dx = e.changedTouches[0].clientX - x0;
                if (Math.abs(dx) > 40) {
                  const n = heroImages.length;
                  setHeroIdx((heroIdx + (dx < 0 ? 1 : -1) + n) % n);
                }
              }}
            >
              <Image
                src={heroImages[heroIdx].src}
                alt={heroImages[heroIdx].alt}
                width={1000}
                height={1000}
                priority
                unoptimized
                key={heroImages[heroIdx].src}
              />
              <button
                type="button"
                className="vp-hero-nav vp-hero-prev"
                aria-label="Imagen anterior"
                onClick={() => setHeroIdx((heroIdx - 1 + heroImages.length) % heroImages.length)}
              >
                <span aria-hidden="true">‹</span>
              </button>
              <button
                type="button"
                className="vp-hero-nav vp-hero-next"
                aria-label="Imagen siguiente"
                onClick={() => setHeroIdx((heroIdx + 1) % heroImages.length)}
              >
                <span aria-hidden="true">›</span>
              </button>
              <div className="vp-hero-dots" aria-hidden="true">
                {heroImages.map((img, i) => (
                  <span key={img.src} className={i === heroIdx ? "on" : ""} />
                ))}
              </div>
            </div>
            <div className="hero-thumbs">
              {heroImages.map((img, i) => (
                <button
                  key={img.src}
                  type="button"
                  onClick={() => setHeroIdx(i)}
                  className={`hero-thumb ${i === heroIdx ? "active" : ""}`}
                  aria-label={img.alt}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.src} alt={img.alt} width={120} height={120} />
                </button>
              ))}
            </div>
          </div>
          <div>
            <h1 className="h1 vp-h1-desk"><TituloHero texto={ANGULOS[angulo].h1} acento={H1_ACENTO[angulo]} /></h1>
            <div className="rating-row vp-h1-desk">
              <span className="stars">★★★★★</span>
              <span><strong>{DESPACHOS.pedidos} pedidos de mujeres</strong> en {DESPACHOS.municipios} municipios de Colombia</span>
            </div>
            <p className="v6b-sub vp-sub" style={{ margin: "0 0 12px" }}>{ANGULOS[angulo].sub}</p>
            {/* V6B · OFERTA EN LA PRIMERA PANTALLA (3-oct-2026): escalera 1/2/3 visible,
                garantía 90 días desde la entrega, objeción de la pastilla al lado del botón. */}
            {ofertaUI}
            <ul className="vp-assure">
              <li>
                <span className="vp-as-ic" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><rect x="3" y="8.5" width="18" height="7" rx="3.5" transform="rotate(-35 12 12)" /><path d="M9.6 8.6l4.8 6.8" /></svg>
                </span>
                <span><b>Va con su pastilla</b>, no la reemplaza</span>
              </li>
              <li>
                <span className="vp-as-ic" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="M3 7h11v9H3z" /><path d="M14 10h4l3 3v3h-7" /><circle cx="7" cy="17.5" r="1.8" /><circle cx="17.5" cy="17.5" r="1.8" /></svg>
                </span>
                <span><b>Llega en 4 a 7 días</b> · le escribimos por WhatsApp para coordinar</span>
              </li>
              <li>
                <span className="vp-as-ic" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="M12 3l7 3v5.5c0 4.3-3 7.6-7 9.5-4-1.9-7-5.2-7-9.5V6z" /><path d="M8.8 12.2l2.2 2.2 4.2-4.4" /></svg>
                </span>
                <span><b>Registro INVIMA</b> · vegano · sin gluten</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* MINI TESTIMONIOS */}
      {/* UGC · video en formato historia. Solo UGC real: sin doctora, sin bata, sin clínica, sin CGI */}
      <section className="vp-ugc" aria-label="Clientas en video">
        <div className="container">
          <div className="eyebrow" style={{ color: "#c9a14a" }}>Historias en video</div>
          <h2 className="h2 vp-h2-light">Clientas contando con sus palabras</h2>
        </div>
        <UgcTrack />
      </section>
      <section className="section-tight section-beige" id="testimonios">
        <div className="container">
          <div className="eyebrow">¿Qué dicen nuestras clientas?</div>
          <div className="review-strip">
            <div className="avatar-stack">
              {HISTORIAS.slice(0, 4).map((h) => (
                <div key={h.id} className="avatar avatar-photo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={h.avatar} alt={h.nombre} width={80} height={80} />
                </div>
              ))}
            </div>
            <div style={{ fontSize: 14, color: "var(--gris)" }}>
              <strong style={{ color: "var(--tinta)" }}>{DESPACHOS.pedidos} pedidos de mujeres</strong>
              <div>Garantía de 90 días</div>
            </div>
          </div>

          <HistoriasTrack />
          <p className="hi-nota-legal">Historias de clientas reales, contadas con su autorización. Fotos recreadas. Los resultados varían en cada persona.</p>
        </div>
      </section>

      {/* DOLOR / TE SUENA FAMILIAR */}
      <section className="section">
        <div className="container">
          <div className="eyebrow">¿Le suena familiar?</div>
          <h2 className="h2 st-h2">Come bien, se toma su pastilla juiciosa, camina… <span className="vp-h1-acc">y aun así vive hinchada.</span></h2>
          <SintomasTest />
        </div>
      </section>

      {/* ESTRÉS → TIROIDES — gancho científico */}
      <section className="section section-beige" id="causa">
        <div className="container">
          <div className="eyebrow">La causa que casi nadie le explica</div>
          <h2 className="h2">Con pastilla y todo, sigue hinchada — y esta es la razón</h2>
          <CausaDiagrama />

        </div>
      </section>

      {/* FÓRMULA · 11-dic: una cápsula premium, flechas a cada nutriente; cada uno abre su ficha */}
      <CapsulaPremium items={INGREDIENTES} onPick={(k) => setIngActivo(INGREDIENTES[k])} />

      {/* COMPARATIVA - tabla horizontal */}
      <section className="section section-beige">
        <div className="container">
          <div className="eyebrow">Ya intentaste lo demás</div>
          <h2 className="h2">¿Por qué no un té o un multivitamínico?</h2>
          <p className="lead">Porque ninguno está hecho para una tiroides lenta que toma Eutirox. Compare:</p>

          <div className="cmp-wrap cmp-v2">
            <table className="cmp-tbl">
              <colgroup><col className="cmp-c-feat" /><col className="cmp-c-mt" /><col /><col /><col /></colgroup>
              <thead>
                <tr>
                  <th scope="col"></th>
                  <th scope="col" className="cmp-hl">
                    <span className="cmp-reco">Recomendado</span>
                    <Image src="/img/bundle-1.webp" alt="" width={40} height={40} />
                    <span>MI TIROIDES</span>
                    <span className="cmp-dia">$1.443/día</span>
                  </th>
                  <th scope="col">
                    <span className="cmp-svg" aria-hidden><svg viewBox="0 0 24 24"><path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" /><path d="M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16" /><path d="M8 3.5c-.8 1 .8 2 0 3M12 3.5c-.8 1 .8 2 0 3" /></svg></span>
                    <span>Tés y diuréticos</span>
                  </th>
                  <th scope="col">
                    <span className="cmp-svg" aria-hidden><svg viewBox="0 0 24 24"><rect x="6" y="7.5" width="12" height="13" rx="2.5" /><path d="M7.5 3.5h9v4h-9z" /><path d="M10 14h4M12 12v4" /></svg></span>
                    <span>Vitaminas de farmacia</span>
                  </th>
                  <th scope="col">
                    <span className="cmp-svg" aria-hidden><svg viewBox="0 0 24 24"><path d="M3.5 8 12 4l8.5 4v8L12 20l-8.5-4z" /><path d="M3.5 8 12 12l8.5-4M12 12v8" /></svg></span>
                    <span>Importado</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Hecho para quien toma Eutirox", "yes", "no", "no", "mid"],
                  ["Deshincha sin ponerla a orinar todo el día", "yes", "no", "no", "mid"],
                  ["Selenio, zinc y yodo en dosis para tiroides", "yes", "no", "mid", "yes"],
                  ["Llega en 4 a 7 días, sin aduana", "yes", "yes", "yes", "no"],
                  ["Registro INVIMA", "yes", "mid", "yes", "no"],
                  ["Asesora por WhatsApp los 90 días", "yes", "no", "no", "no"],
                  ["Plan de alimentación personalizado", "yes", "no", "no", "no"],
                  ["Garantía de 90 días", "yes", "no", "no", "no"],
                ].map(([feat, a, b, c, d]) => (
                  <tr key={feat as string}>
                    <th scope="row">{feat}</th>
                    <td className="cmp-hl"><Mark v={a as string} /></td>
                    <td><Mark v={b as string} /></td>
                    <td><Mark v={c as string} /></td>
                    <td><Mark v={d as string} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button type="button" className="btn btn-block cmp-cta" onClick={openModal}>Pedir ahora · MI TIROIDES</button>

          <p style={{ textAlign: "center", color: "var(--gris)", marginTop: 14, fontSize: 12 }}>
            * MI TIROIDES no reemplaza tu medicamento. Lo complementa con los nutrientes que le falta aportar.
          </p>

          {/* Mini-gancho post-tabla: pivotea de comparación a urgencia */}
          <div
            style={{
              maxWidth: 620,
              margin: "20px auto 0",
              textAlign: "center",
              padding: "16px 20px",
              background: "rgba(31, 61, 43, .06)",
              borderRadius: 10,
              fontSize: 15,
              lineHeight: 1.6,
              color: "#1f3d2b",
            }}
          >
            En 60 días puede seguir amaneciendo con la cara hinchada y sin fuerzas para el día…
            o no. <strong>La diferencia empieza con lo que decida hoy.</strong>
          </div>
        </div>
      </section>

      <MensajesSlider />

      {/* CIFRAS REALES · reemplaza el "respaldo médico" y la encuesta inventados (3-oct-2026).
          Fuente: CRM (pedidos cobrados mi_tiroides+shopify desde 8-may-2026). Actualizar cada mes. */}
      <section className="section">
        <div className="container">
          <div className="eyebrow">Cifras reales, no encuestas</div>
          <h2 className="h2">Lo que dicen nuestros despachos</h2>
          <div className="stats-grid">
            {[
              [DESPACHOS.pedidos, "pedidos despachados"],
              [DESPACHOS.municipios, "municipios de Colombia"],
              ["90 días", "de garantía"],
              ["100 %", "hecho en Colombia"],
            ].map(([n, t]) => (
              <div key={n} className="stat-card">
                <div className="stat-num">{n}</div>
                <p>{t}</p>
              </div>
            ))}
          </div>
          <p style={{ textAlign: "center", color: "var(--gris)", marginTop: 22, fontSize: 12 }}>
            Datos de nuestro sistema de pedidos.
          </p>
        </div>
      </section>

      {/* TRATAMIENTO 3 MESES */}
      <section className="section section-verde">
        <div className="container-sm" style={{ textAlign: "center" }}>
          <div className="eyebrow">Importante</div>
          <h2 className="h2">Esto es un tratamiento, no una pastilla milagrosa</h2>
          <p className="lead" style={{ color: "#d6cdb3" }}>
            Su tiroides tarda en recibir, asimilar y reflejar los nutrientes en sus síntomas.
            Por eso recomendamos un <strong style={{ color: "#fff" }}>mínimo de 3 meses continuos</strong> para ver
            cambios reales en energía, hinchazón y peso.
          </p>
          <p style={{ color: "#d6cdb3", marginTop: 12 }}>
            Las clientas que abandonan al primer mes no ven resultados.
            <br />
            <strong style={{ color: "#fff" }}>Las que completan los 3 meses, sí.</strong>
          </p>
        </div>
      </section>

      {/* QUÉ ESPERAR · línea de tiempo única, justo antes de la oferta (10-dic) */}
      <section className="section section-beige" id="que-esperar">
        <div className="container">
          <div className="eyebrow">Qué esperar, semana a semana</div>
          <h2 className="h2">Así se nota el cambio</h2>
          <p className="lead tl2-lead">Los cambios llegan por etapas, no de un día para otro.</p>
          <ol className="tl2">
            {[
              { cuando: "Día 1", titulo: "2 cápsulas con el desayuno", linea: "Junto con su pastilla de siempre.", img: "/v8/timeline/t1.webp" },
              { cuando: "Semana 2-4", titulo: "Vuelve la energía", linea: "Menos cansancio en la tarde.", img: "/v8/timeline/t2.webp" },
              { cuando: "Semana 6-8", titulo: "Se deshincha", linea: "Cara, barriga y pies. La ropa vuelve a cerrar.", img: "/v8/timeline/t3.webp" },
              { cuando: "Mes 3", titulo: "El cambio se queda", linea: "Energía estable y cuerpo liviano.", img: "/v8/timeline/t4.webp" },
            ].map((t, k) => (
              <li key={t.cuando} className={`tl2-item${k === 3 ? " meta" : ""}`}>
                <span className="tl2-dot" aria-hidden="true">{k + 1}</span>
                <div className="tl2-card">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={t.img} alt="" loading="lazy" />
                  <div className="tl2-body">
                    <span className="tl2-cuando">{t.cuando}</span>
                    <strong>{t.titulo}</strong>
                    <p>{t.linea}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
          <div className="ritual-cierre">
            <strong>¿Y si me olvido un día?</strong> No pasa nada. La suplementación tiroidea funciona por acumulación. Retoma al día siguiente con tu desayuno.
          </div>
        </div>
      </section>

      {/* ancla invisible para <a href="#comprar"> en la nav */}

      {/* PROGRAMA 90 DÍAS CONTIGO · 11-dic: se muestra cómo se vive (chat) + qué incluye (2x2) */}
      <section className="section section-beige" id="programa">
        <div className="container-sm">
          <div className="eyebrow" style={{ color: "#7a5a16" }}>Programa 90 días Contigo</div>
          <h2 className="h2 as-h2">No está sola en su tratamiento.</h2>
          <p className="as-lead">Con 1 frasco, la acompañamos por WhatsApp sus 45 días. <strong>Con 2 frascos o más, son los 90 días completos</strong>, con su plan de alimentación y las llamadas de Camila.</p>

          <figure className="wa-phone wa2 pg-phone" aria-label="Ejemplo del acompañamiento por WhatsApp">
            <div className="wa2-status"><span>4:41</span><span className="wa2-sys"><i /><i /><i /><b /></span></div>
            <div className="wa2-bar">
              <span className="wa2-back"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M20 12H5M11 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
              <span className="wa2-av pg-av-foto" aria-hidden="true">{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/v8/av-camila.webp" alt="" /></span>
              <div className="wa2-who"><b>Camila · MI TIROIDES</b><small>en línea</small></div>
              <span className="wa2-ics">
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="2.5" y="6.5" width="13" height="11" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.7" /><path d="M15.5 10.5 21 7.5v9l-5.5-3" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /></svg>
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6.5 3.5h3l1.5 4-2 1.3a11 11 0 0 0 6.2 6.2l1.3-2 4 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /></svg>
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="5" r="1.7" fill="currentColor" /><circle cx="12" cy="12" r="1.7" fill="currentColor" /><circle cx="12" cy="19" r="1.7" fill="currentColor" /></svg>
              </span>
            </div>
            <div className="wa2-bg">
              <span className="wa2-fecha">lun, 24 de nov.</span>
              <div className="wa2-in"><p>Hola Marta, soy Camila de MI TIROIDES. Con las respuestas de su encuesta le armé su plan de alimentación:</p><span className="wa2-meta">9:02 a. m.</span></div>
              <div className="wa2-in pg-doc2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/v8/programa/mockup-pdf.webp" alt="" />
                <div className="pg-doc2-row">
                  <span className="pg-pdf">PDF</span>
                  <span className="pg-doc-t"><b>Plan-90-dias-Marta.pdf</b><small>12 páginas • 2 MB • pdf</small></span>
                </div>
                <span className="wa2-meta">9:02 a. m.</span>
              </div>
              <div className="wa2-out"><p>Qué belleza, gracias Camila 🙏</p><span className="wa2-meta">9:15 a. m. <DobleCheckAzul /></span></div>
              <span className="wa2-fecha">lun, 8 de dic.</span>
              <div className="wa2-in pg-call2">
                <span className="pg-call-ic"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6.5 3.5h3l1.5 4-2 1.3a11 11 0 0 0 6.2 6.2l1.3-2 4 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2z" fill="currentColor" /></svg></span>
                <span><b>Llamada de voz</b><small>8 min</small></span>
                <span className="wa2-meta">4:31 p. m.</span>
              </div>
              <div className="wa2-out"><p>Ya no me da sueño en la tarde, gracias por estar pendiente</p><span className="wa2-meta">4:40 p. m. <DobleCheckAzul /></span></div>
            </div>
            <div className="wa2-input">
              <span className="wa2-field"><em>Mensaje</em></span>
              <span className="wa2-mic"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="#fff" /><path d="M6 11a6 6 0 0 0 12 0M12 17v4" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" /></svg></span>
            </div>
          </figure>
          <p className="pg-ejemplo">Así se ve su acompañamiento (ejemplo).</p>

          <div className="as-grid">
            {[
              { i: "plato", t: "Plan de alimentación", d: "Un PDF hecho con su encuesta: comida colombiana, fácil y barata.", tag: "Con 2+ frascos" },
              { i: "tel", t: "Llamadas de Camila", d: "En las semanas 2, 6 y 12 para revisar cómo va.", tag: "Con 2+ frascos" },
              { i: "grafica", t: "Seguimiento por WhatsApp", d: "Le escribimos cada 7 a 14 días." },
              { i: "chat", t: "Resuelva sus dudas", d: "¿Con café? ¿Con levotiroxina? Le respondemos." },
            ].map((it) => (
              <div key={it.t} className="as-item">
                {it.tag && <span className="as-tag">{it.tag}</span>}
                <LineIc n={it.i} className="li-ic as-ic" />
                <strong>{it.t}</strong>
                <span>{it.d}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* OFERTA · 1 / 2 / 3 frascos (spec 10-dic §11) */}
      <section className="vp-offer" id="oferta-premium">
        <div className="container">
          <div className="eyebrow" style={{ color: "#c9a14a" }}>Tratamiento de 90 días</div>
          <h2 className="h2" style={{ marginBottom: 8 }}>Tu tratamiento de 90 días son 2 frascos</h2>
          <p className="vp-sub">Con 1 frasco le alcanza para 45 días. Con 2, cubre los 90 días y el programa de acompañamiento va incluido.</p>
          {ofertaUI}

          <div className="vp-garantia-banner">
            <div className="vp-gb-txt">
              <span className="vp-gb-tag">90 días de garantía</span>
              <strong className="vp-gb-tit">Pruébelo. El riesgo es nuestro.</strong>
              <p className="vp-gb-sub">Si a los 3 meses no nota el cambio, le devolvemos el valor del último frasco sin abrir. Solo nos escribe por WhatsApp.</p>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="vp-gb-img" src="/v8/capsula/frasco-recorte.webp" alt="Frasco de MI TIROIDES Avanzado" loading="lazy" />
          </div>

          <ul className="vp-trust2">
            <li><span className="vp-luz" aria-hidden="true" /><b>Registro INVIMA</b></li>
            <li><span className="vp-luz" aria-hidden="true" /><b>Hecho en Colombia</b></li>
            <li><span className="vp-luz" aria-hidden="true" /><b>Envío gratis</b><span>4 a 7 días</span></li>
            <li><span className="vp-luz" aria-hidden="true" /><b>Garantía</b><span>90 días</span></li>
          </ul>
        </div>
      </section>
      <span id="comprar" />

      {/* FAQ */}
      <section className="section section-beige" id="faq">
        <div className="container-sm">
          <div className="eyebrow">Preguntas frecuentes</div>
          <h2 className="h2">Resolvemos tus dudas</h2>

          <div className="faq">
            <details>
              <summary>¿Es otro de esos suplementos de TikTok?</summary>
              <p>
                No. MI TIROIDES tiene <strong>registro INVIMA</strong>, se fabrica en Colombia bajo Buenas
                Prácticas y tiene <strong>garantía de 90 días</strong>. Las condiciones están en «¿Cómo funciona la garantía de 90 días?».
              </p>
            </details>
            <details>
              <summary>¿Qué lo diferencia de un multivitamínico?</summary>
              <p>
                Un multivitamínico reparte un poco de todo. Este trae <strong>dosis específicas para la
                tiroides</strong> —selenio 200 mcg, yodo, zinc y L-tirosina— pensadas para
                <strong> activar tu hormona T3</strong>, no para “nutrir en general”.
              </p>
            </details>
            <details>
              <summary>¿Lo puedo tomar con mi Eutirox / levotiroxina?</summary>
              <p>
                Sí. <strong>Apoya, no reemplaza.</strong> Toma tu pastilla en ayunas y MI TIROIDES con el
                desayuno, para que no se interfieran. Muchas de nuestras clientas están en levotiroxina +
                MI TIROIDES. Ante cualquier duda, consulta a tu médico.
              </p>
            </details>
            <details>
              <summary>En Rappi hay suplementos de $40.000, ¿por qué este?</summary>
              <p>
                Porque no es lo mismo. Aquí pagas por una <strong>fórmula específica con dosis que sí
                sirven</strong> (yodo + selenio juntos), más el <strong>acompañamiento de Camila por
                WhatsApp</strong> y la <strong>garantía</strong>. Un genérico barato rara vez
                trae eso.
              </p>
            </details>
            <details>
              <summary>¿Cuándo veo resultados?</summary>
              <p>
                La mayoría de clientas reporta más energía entre la 4ª y 6ª semana. Los cambios en
                hinchazón, peso y ánimo se ven con más claridad entre el 2º y 3er mes. Por eso lo
                presentamos como un tratamiento de 3 meses.
              </p>
            </details>
            <details>
              <summary>¿Sirve si mi problema es más estrés que tiroides?</summary>
              <p>
                Sí — y de hecho ahí es donde más se nota. El estrés crónico drena el selenio, zinc, B12
                y magnesio que tu tiroides necesita para producir T3 activa. MI TIROIDES repone esos
                nutrientes y le da a tu cuerpo el soporte para salir del modo supervivencia. No es un
                ansiolítico, pero rompe el círculo de “estrés → tiroides agotada → más cansancio → más
                estrés”. Combínalo con sueño y respiración para resultados más rápidos.
              </p>
            </details>
            <details>
              <summary>¿Tiene efectos secundarios?</summary>
              <p>
                La fórmula usa dosis fisiológicas seguras. Si tienes una condición renal, hepática o
                estás embarazada, consulta con tu médico antes de comenzar. No mezcla con
                ashwagandha (no incluida por precaución regulatoria).
              </p>
            </details>
            <details>
              <summary>¿Es una suscripción?</summary>
              <p>
                No. Es una compra única. Tú decides cuándo volver a pedir. Sin cargos automáticos.
                Envío gratis a toda Colombia: llega a tu puerta en 4 a 7 días.
              </p>
            </details>
            <details>
              <summary>¿Cómo funciona la garantía de 90 días?</summary>
              <p>Si tomas Mi Tiroides como te indicamos (2 cápsulas al día, con el desayuno) y dentro de los 90 días desde que lo recibiste no notas cambios, nos escribes por WhatsApp. Una asesora te confirma la solicitud y te indica cómo devolver el último frasco que no hayas abierto. Te reintegramos el valor de ese frasco por transferencia o Nequi. No aplica si ya abriste ese frasco o si no lo tomaste como se indica. Los frascos anteriores ya usados no se devuelven.</p>
            </details>
            <details>
              <summary>¿Tiene registro INVIMA?</summary>
              <p>
                Sí. MI TIROIDES Avanzado cuenta con registro INVIMA y se fabrica en Colombia bajo
                Buenas Prácticas de Manufactura.
              </p>
            </details>
            <details>
              <summary>¿Cómo se toma?</summary>
              <p>
                2 cápsulas al día con las comidas. Cada frasco trae 90 cápsulas — alcanza para 45 días.
                Para resultados óptimos: 2 frascos = 90 días = el tratamiento completo de 3 meses.
              </p>
            </details>
            <details>
              <summary>¿Sirve para hombres?</summary>
              <p>
                Sí. La disfunción tiroidea afecta más a mujeres, pero los hombres con hipotiroidismo
                también se benefician — los nutrientes son los mismos.
              </p>
            </details>
          </div>
        </div>
      </section>

      {/* GANCHO URGENCIA — el costo del no actuar */}
      <section className="section section-beige">
        <div className="container-sm">
          <div
            style={{
              background: "#fff",
              border: "2px solid #b85a1e",
              borderRadius: 14,
              padding: "28px 24px",
              textAlign: "center",
            }}
          >
            <div
              style={{
                color: "#b85a1e",
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: 2,
                marginBottom: 10,
              }}
            >
              UN MOMENTO ANTES DE SEGUIR
            </div>
            <h2 className="h2" style={{ marginBottom: 14, fontSize: 26 }}>
              ¿Cuánto vale otra semana sintiéndose hinchada y agotada?
            </h2>
            <p style={{ color: "var(--tinta)", fontSize: 16, lineHeight: 1.7, margin: 0 }}>
              Lleva meses preguntándose si esto va a pasar solo. Pero la
              tiroides no se regula sola cuando está lenta y faltan
              nutrientes específicos. <strong>Cada día que pospone es otro día
              reteniendo líquido</strong>, otro día amaneciendo hinchada, otro
              día con el cuerpo pesado que no la deja moverse.
              <br /><br />
              <strong style={{ color: "#1f3d2b" }}>
                $89.900 hoy &nbsp;vs&nbsp; otro mes igual a este.
              </strong>{" "}
              Esa es la decisión real.
            </p>
          </div>
        </div>
      </section>

      {/* CIERRE */}
      <section className="section section-verde">
        <div className="container-sm" style={{ textAlign: "center" }}>
          <h2 className="h2">¿Lista para empezar su tratamiento?</h2>
          <p style={{ color: "#d6cdb3", marginBottom: 26 }}>
            {DESPACHOS.pedidos} pedidos despachados. Envío gratis a toda Colombia.
          </p>
          <div style={{ maxWidth: 560, margin: "0 auto 28px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
              <div style={{ background: "rgba(255,255,255,.08)", borderRadius: 12, padding: "12px 8px" }}><strong style={{ display: "block", color: "#fff", fontSize: 15 }}>Semanas 2-4</strong><span style={{ color: "#d6cdb3", fontSize: 13, lineHeight: 1.35 }}>La energía se nota primero</span></div>
              <div style={{ background: "rgba(255,255,255,.08)", borderRadius: 12, padding: "12px 8px" }}><strong style={{ display: "block", color: "#fff", fontSize: 15 }}>Semanas 6-8</strong><span style={{ color: "#d6cdb3", fontSize: 13, lineHeight: 1.35 }}>La hinchazón empieza a bajar</span></div>
              <div style={{ background: "rgba(255,255,255,.08)", borderRadius: 12, padding: "12px 8px" }}><strong style={{ display: "block", color: "#fff", fontSize: 15 }}>Mes 3</strong><span style={{ color: "#d6cdb3", fontSize: 13, lineHeight: 1.35 }}>Cambios firmes</span></div>
            </div>
            <p style={{ color: "#d6cdb3", fontSize: 14, marginTop: 14 }}>Garantía de 90 días: si a los 3 meses no notas el cambio, te devolvemos el valor del último frasco sin abrir.</p>
          </div>
          <button className="btn btn-light" onClick={openModal}>
            Sí, quiero empezar mi cambio HOY →
          </button>
          <p style={{ color: "#d6cdb3", marginTop: 16, fontSize: 14, fontStyle: "italic" }}>
            Envío gratis · Llega en 4 a 7 días
          </p>
        </div>
      </section>

      <div className="vtop-wrap">
        <button type="button" className="vtop" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" /></svg>
          Volver arriba
        </button>
      </div>

      <footer className="site-footer">
        <div className="container">
          MI TIROIDES Avanzado · Hecho en Colombia · Registro INVIMA
          <br />
          Este producto no reemplaza el tratamiento médico. Consulta a tu profesional de salud.
        </div>
      </footer>

      {/* CTA flotante en mobile */}
      <button className="cta-float" onClick={openModal}>
        Pedir ahora
      </button>

      {/* MODAL INGREDIENTE */}
      {ingActivo && (
        <div className="modal-overlay" onClick={() => setIngActivo(null)} role="dialog" aria-modal="true">
          <div className="modal modal-ing" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setIngActivo(null)} aria-label="Cerrar">×</button>
            <div className="modal-ing-foto">
              <Image src={ingActivo.foto} alt={ingActivo.n} width={800} height={500} />
            </div>
            <div className="modal-ing-body">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
                <h3 style={{ margin: 0, color: "var(--verde)", fontSize: 26 }}>{ingActivo.n}</h3>
                <span style={{ color: "var(--dorado)", fontWeight: 800 }}>{ingActivo.d}</span>
              </div>
              <p style={{ color: "var(--gris)", margin: "0 0 16px", fontSize: 15 }}>
                <strong style={{ color: "var(--tinta)" }}>{ingActivo.resumen}</strong>
              </p>
              {ingActivo.ayuda && <p className="ing-ayuda"><b>Cómo la ayuda:</b> {ingActivo.ayuda}</p>}
              {ingActivo.noticia && (
                <a className="ing-noticia" href={ingActivo.noticia.url} target="_blank" rel="noopener noreferrer">
                  <span className="ing-noticia-k">Lo dice la prensa · {ingActivo.noticia.medio}</span>
                  <span className="ing-noticia-t">{ingActivo.noticia.titulo} →</span>
                </a>
              )}
              <h4 style={{ margin: "16px 0 6px", color: "var(--verde)" }}>¿Por qué se usa contra la tiroides?</h4>
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6 }}>{ingActivo.porQue}</p>
              <h4 style={{ margin: "18px 0 6px", color: "var(--verde)" }}>Evidencia</h4>
              <ul style={{ paddingLeft: 18, margin: 0, fontSize: 14, lineHeight: 1.6, color: "var(--gris)" }}>
                {ingActivo.evidencia.map((e) => (
                  <li key={e} style={{ marginBottom: 4 }}>{e}</li>
                ))}
              </ul>
              <p style={{ marginTop: 18, fontSize: 13, color: "var(--gris)", fontStyle: "italic" }}>
                {ingActivo.fuentes}
              </p>
              <button className="btn btn-block" style={{ marginTop: 18 }} onClick={() => { setIngActivo(null); openModal(); }}>
                Pedir mi tratamiento →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* V6B · BARRA PEGAJOSA (solo móvil, ver globals.css) */}
      {!modalOpen && (
        <div className="v6b-sticky">
          <div className="v6b-sticky-info">
            <strong>{PLANES[cantidad].label} · {PLANES[cantidad].original > PLANES[cantidad].precio && <s className="vp-sticky-antes">${PLANES[cantidad].original.toLocaleString("es-CO")}</s>} ${PLANES[cantidad].precio.toLocaleString("es-CO")}</strong>
            Envío gratis
          </div>
          <button className="btn" onClick={openModal}>Pedir ahora</button>
        </div>
      )}
      <div className="v6b-spacer" />

      {/* MODAL DE COMPRA */}
      {modalOpen && (
        <div className="modal-overlay" onClick={closeModal} role="dialog" aria-modal="true">
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={closeModal} aria-label="Cerrar">×</button>

            <div className="modal-head ck-head">
              <div className="modal-logo">
                <strong>MI TIROIDES</strong>
                <span>Su pedido</span>
              </div>
              {!ok && (
                <div className="ck-rating">
                  <span className="ck-avs" aria-hidden="true">
                    {["rosa", "gladys", "lina", "carmenza"].map((n) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img key={n} src={`/v8/historias/av-${n}.webp`} alt="" />
                    ))}
                  </span>
                  <span className="ck-stars" aria-label="4,8 de 5 estrellas">★★★★★</span>
                  <span className="ck-rating-t"><b>4,8</b> · {DESPACHOS.pedidos} pedidos</span>
                </div>
              )}
            </div>

            {ok && pedidoConfirmado ? (
              <div className="modal-success" style={{ textAlign: "center", padding: "8px 0" }}>
                <div className="ck-ok"><LineIc n="check" /></div>
                <h3 style={{ margin: "0 0 8px", color: "#1f3d2b" }}>
                  ¡Pedido recibido!
                </h3>
                {pagoUrl ? (
                  <div className="ck-pagar-ya">
                    <p>Lo estamos llevando al <b>pago seguro de Wompi</b> (Nequi, PSE, Bancolombia o tarjeta).</p>
                    <a className="btn btn-block ck-cta" href={pagoUrl}>
                      Pagar ${pedidoConfirmado.total.toLocaleString("es-CO")} ahora
                      <span>Ya tiene su descuento de ${DESC_LINEA[cantidad].toLocaleString("es-CO")}</span>
                    </a>
                    <small>El link también le llega a su WhatsApp.</small>
                  </div>
                ) : (
                  <p style={{ color: "var(--gris)", margin: "0 0 14px", lineHeight: 1.5 }}>
                    Le escribimos por WhatsApp en las próximas horas para confirmar la dirección y la fecha de entrega.
                  </p>
                )}
                <div
                  style={{
                    background: "rgba(31, 61, 43, 0.06)",
                    borderRadius: 10,
                    padding: "12px 14px",
                    margin: "0 0 16px",
                    fontSize: 14,
                    lineHeight: 1.6,
                    color: "#1f3d2b",
                    textAlign: "left",
                  }}
                >
                  <div>
                    <strong>Número de pedido:</strong>{" "}
                    <code style={{ fontFamily: "monospace" }}>{pedidoConfirmado.id}</code>
                  </div>
                  <div>
                    <strong>Total del pedido:</strong>{" "}
                    ${pedidoConfirmado.total.toLocaleString("es-CO")} COP
                  </div>
                </div>
                <p style={{ fontSize: 13, color: "var(--gris)", margin: "0 0 14px" }}>
                  ¿Quiere adelantar la confirmación? Escríbanos por WhatsApp con su número de pedido.
                </p>
                <a
                  className="btn btn-block"
                  href={`https://wa.me/573237451763?text=${encodeURIComponent(
                    `¡Hola! Soy ${nombre || 'una clienta nueva'} y acabo de hacer mi pedido en MI TIROIDES.\n\n` +
                    `- ${cantidad} frasco${cantidad !== '1' ? 's' : ''}\n` +
                    `- $${pedidoConfirmado.total.toLocaleString('es-CO')}\n` +
                    (ciudad ? `- ${ciudad}\n` : '') +
                    (direccion ? `- ${direccion}\n` : '') +
                    `\nQuiero confirmar mi pedido.`,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ textDecoration: "none", marginBottom: 10 }}
                >
                  Confirmar por WhatsApp (opcional)
                </a>
                <button className="btn btn-ghost btn-block" onClick={closeModal}>
                  Listo, cerrar
                </button>
              </div>
            ) : (
              <>
                {/* 11-dic · carrito alineado con la página: filas, regalo según plan, usted, íconos de línea */}
                <div className="ck-planes" role="radiogroup" aria-label="Su tratamiento">
                  {(Object.keys(PLANES) as Cantidad[]).map((k) => {
                    const p = PLANES[k];
                    const sel = cantidad === k;
                    return (
                      <button type="button" key={k} role="radio" aria-checked={sel} className={`ck-plan${sel ? " on" : ""}`} onClick={() => setCantidad(k)}>
                        {k === "2" && <span className="of3-tag">La más elegida</span>}
                        {k === "3" && <span className="of3-tag gold">Mejor precio</span>}
                        <span className="of3-radio" aria-hidden="true" />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={`/img/bundle-${k}.webp`} alt="" />
                        <span className="ck-plan-txt">
                          <b>{p.frascos} {p.frascos === 1 ? "frasco" : "frascos"}</b>
                          <small>{p.frascos === 1 ? "45" : p.frascos === 2 ? "90" : "135"} días · ${OFERTA_INFO[k].dia}/día</small>
                        </span>
                        <span className="ck-plan-precio">
                          <strong>${p.precio.toLocaleString("es-CO")}</strong>
                          {p.original > p.precio && <s>${p.original.toLocaleString("es-CO")}</s>}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* REGALO según el plan (igual que la página) */}
                <div className={`ck-regalo${OFERTA_INFO[cantidad].programa ? "" : " uno"}`}>
                  {OFERTA_INFO[cantidad].programa ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src="/v8/programa/plan-nevera.webp" alt="" />
                      <div>
                        <span className="ck-regalo-k">Incluido · Programa 90 días Contigo</span>
                        <ul>
                          <li><LineIc n="plato" /> Su menú para desinflamarse, hecho para usted</li>
                          <li><LineIc n="tel" /> Camila la llama en las semanas 2, 6 y 12</li>
                          <li><LineIc n="chat" /> Acompañamiento por WhatsApp los 90 días</li>
                        </ul>
                      </div>
                    </>
                  ) : (
                    <div>
                      <span className="ck-regalo-k">Incluido</span>
                      <ul><li><LineIc n="chat" /> Acompañamiento por WhatsApp los 45 días</li></ul>
                    </div>
                  )}
                </div>

                {/* DATOS */}
                <div className="modal-section-title ck-tit">¿A dónde se lo enviamos?</div>
                <form className="modal-form ck-form" onSubmit={onSubmit} noValidate>
                  {/* honeypot anti-bot — oculto a humanos; los bots lo llenan y quedan marcados */}
                  <input type="text" name="empresa" defaultValue="" tabIndex={-1} autoComplete="off" aria-hidden="true"
                    style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0, pointerEvents: "none" }} />
                  <label>
                    <span className="modal-label">WhatsApp <em>*</em></span>
                    <div className="modal-input-icon">
                      <LineIc n="tel" />
                      <input name="telefono" required placeholder="311 389 2990" inputMode="tel" autoComplete="tel-national"
                        value={telefono} onChange={(e) => setTelefono(formatearTelefono(e.target.value))} />
                    </div>
                    <small>Aquí le llega la guía de su pedido y su acompañamiento</small>
                  </label>

                  <label>
                    <span className="modal-label">Nombre completo <em>*</em></span>
                    <div className="modal-input-icon">
                      <LineIc n="persona" />
                      <input name="nombre" required placeholder="Laura Pérez" autoComplete="name"
                        value={nombre} onChange={(e) => setNombre(e.target.value)} />
                    </div>
                  </label>

                  <label>
                    <span className="modal-label">Departamento <em>*</em></span>
                    <div className="modal-input-icon">
                      <LineIc n="mapa" />
                      <select required value={depto}
                        onChange={(e) => { setDepto(e.target.value); setCiudad(""); setCiudadInput(""); }}>
                        <option value="">Seleccione su departamento</option>
                        {NOMBRES_DEPARTAMENTOS.map((d) => (<option key={d} value={d}>{d}</option>))}
                      </select>
                    </div>
                  </label>

                  <label style={{ position: "relative" }}>
                    <span className="modal-label">Ciudad o municipio <em>*</em></span>
                    <div className="modal-input-icon">
                      <LineIc n="ciudad" />
                      <input type="text" required placeholder={depto ? "Escriba su ciudad…" : "Primero elija el departamento"}
                        disabled={!depto} autoComplete="address-level2" value={ciudadInput}
                        onChange={(e) => { setCiudadInput(e.target.value); setCiudad(e.target.value); setCiudadFocus(true); }}
                        onFocus={() => setCiudadFocus(true)}
                        onBlur={() => setTimeout(() => setCiudadFocus(false), 150)} />
                    </div>
                    {depto && ciudadFocus && (() => {
                      const opciones = DEPARTAMENTOS[depto] || [];
                      const q = ciudadInput.trim().toLowerCase();
                      const filtradas = q ? opciones.filter((c) => c.toLowerCase().includes(q)) : opciones;
                      if (filtradas.length === 0) return null;
                      return (
                        <div className="ck-sugerencias">
                          {filtradas.slice(0, 12).map((c) => (
                            <button key={c} type="button"
                              onMouseDown={(e) => { e.preventDefault(); setCiudad(c); setCiudadInput(c); setCiudadFocus(false); }}>
                              {c}
                            </button>
                          ))}
                        </div>
                      );
                    })()}
                  </label>

                  <label>
                    <span className="modal-label">Dirección completa <em>*</em></span>
                    <div className="modal-input-icon">
                      <LineIc n="pin" />
                      <input name="direccion" required placeholder="Calle 122 #87-29 Apto 1302" autoComplete="street-address"
                        value={direccion} onChange={(e) => setDireccion(e.target.value)} />
                    </div>
                  </label>

                  <label>
                    <span className="modal-label">Barrio y punto de referencia <em>*</em></span>
                    <div className="modal-input-icon">
                      <LineIc n="brujula" />
                      <input name="referencia" required placeholder="Ej: Barrio Cedritos, frente al ARA"
                        value={referencia} onChange={(e) => setReferencia(e.target.value)} />
                    </div>
                    <small>Así el mensajero la encuentra a la primera</small>
                  </label>

                  {/* ORDER BUMP: 1 frasco más por $40.000 */}
                  {cantidad !== "3" && (
                    <label className="ck-bump">
                      <input type="checkbox" checked={false} onChange={(e) => { if (e.target.checked) setCantidad(cantidad === "1" ? "2" : "3"); }} />
                      <span>
                        <strong>Agregue 1 frasco más por solo $40.000</strong>
                        <small>{cantidad === "1"
                          ? "Pasa a 90 días y recibe el Programa 90 días Contigo: su menú y las llamadas de Camila."
                          : "Pasa a 135 días: el tratamiento completo + 45 días más. Le sale a $1.259 al día."}</small>
                      </span>
                    </label>
                  )}

                  {/* MÉTODO DE PAGO (11-dic): pagar en línea con descuento o pagar al recibir */}
                  <div className="ck-pago" role="radiogroup" aria-label="Método de pago">
                    <div className="ck-pago-tit">¿Cómo prefiere pagar?</div>
                    <button type="button" role="radio" aria-checked={pagoLinea} className={`ck-pago-op${pagoLinea ? " on" : ""}`} onClick={() => setPagoLinea(true)}>
                      <span className="of3-radio" aria-hidden="true" />
                      <span className="ck-pago-txt">
                        <b>Pagar en línea</b>
                        <small>Nequi · PSE · Bancolombia · Tarjeta</small>
                      </span>
                      <span className="ck-pago-desc">Ahorre ${DESC_LINEA[cantidad].toLocaleString("es-CO")}</span>
                    </button>
                    <button type="button" role="radio" aria-checked={!pagoLinea} className={`ck-pago-op${!pagoLinea ? " on" : ""}`} onClick={() => setPagoLinea(false)}>
                      <span className="of3-radio" aria-hidden="true" />
                      <span className="ck-pago-txt">
                        <b>Pagar al recibir</b>
                        <small>En efectivo, cuando le llegue</small>
                      </span>
                    </button>
                    {pagoLinea && (
                      <p className="ck-pago-nota"><LineIc n="candado" /> Al confirmar la llevamos al pago seguro de Wompi (Bancolombia). No le pedimos datos por chat.</p>
                    )}
                  </div>

                  {/* RESUMEN */}
                  <div className="modal-summary ck-summary">
                    <div className="modal-summary-row">
                      <span>{plan.frascos} {plan.frascos === 1 ? "frasco" : "frascos"} · {plan.frascos === 1 ? "45" : plan.frascos === 2 ? "90" : "135"} días</span>
                      <span>{plan.original > plan.precio ? <s>${plan.original.toLocaleString("es-CO")}</s> : `$${plan.precio.toLocaleString("es-CO")}`}</span>
                    </div>
                    {plan.original > plan.precio && (
                      <div className="modal-summary-row ck-ahorro">
                        <span>Su ahorro</span>
                        <span>−${(plan.original - plan.precio).toLocaleString("es-CO")}</span>
                      </div>
                    )}
                    {pagoLinea && (
                      <div className="modal-summary-row ck-ahorro">
                        <span>Pago en línea</span>
                        <span>−${DESC_LINEA[cantidad].toLocaleString("es-CO")}</span>
                      </div>
                    )}
                    <div className="modal-summary-row">
                      <span>Envío</span>
                      <span className="ck-gratis">Gratis</span>
                    </div>
                    <div className="modal-summary-divider" />
                    <div className="modal-summary-row total">
                      <span>Total</span>
                      <strong>${(plan.precio - (pagoLinea ? DESC_LINEA[cantidad] : 0)).toLocaleString("es-CO")}</strong>
                    </div>
                    <p className="ck-llega"><LineIc n="camion" /> Le llega {rangoLlegada()}</p>
                  </div>

                  <figure className="ck-testi">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/v8/historias/av-gladys.webp" alt="" />
                    <figcaption>
                      <span className="ck-stars sm" aria-hidden="true">★★★★★</span>
                      <q>Amanecía con la cara y los párpados hinchados. Hoy me miro y me veo descansada.</q>
                      <small>Gladys, 51 · Medellín · <span className="ck-verif"><LineIc n="check" /> Compra verificada</span></small>
                    </figcaption>
                  </figure>

                  <label className="ck-compromiso">
                    <input type="checkbox" defaultChecked />
                    <span>Estaré pendiente para recibirlo en los próximos 4 a 7 días.</span>
                  </label>

                  {error && <div className="ck-error">{error}</div>}

                  <button className="btn btn-block modal-confirm ck-cta" type="submit" disabled={enviando || !formValido}
                    title={!formValido ? "Complete todos los campos para continuar" : undefined}>
                    {enviando ? "Enviando…" : (
                      <>
                        {pagoLinea
                          ? <>Ir a pagar · ${(plan.precio - DESC_LINEA[cantidad]).toLocaleString("es-CO")}<span>Pago seguro · envío gratis</span></>
                          : <>Confirmar pedido · ${plan.precio.toLocaleString("es-CO")}<span>Envío gratis · le escribimos por WhatsApp</span></>}
                      </>
                    )}
                  </button>
                  <p className="ck-garantia"><LineIc n="escudo" /> <span><b>Pruébelo 90 días.</b> Si no nota el cambio, le devolvemos el valor del último frasco sin abrir.</span></p>
                  <div className="ck-sellos">
                    <span><LineIc n="candado" /><b>Compra segura</b>Datos protegidos</span>
                    <span><LineIc n="sello" /><b>Registro INVIMA</b>Hecho en Colombia</span>
                    <span><LineIc n="camion" /><b>Envío gratis</b>4 a 7 días</span>
                  </div>
                  <div className="ck-medios" aria-label="Medios de pago">
                    <span>Nequi</span><span>PSE</span><span>Bancolombia</span><span>Visa</span><span>Mastercard</span><span>Efectivo</span>
                  </div>
                  <a className="ck-ayuda" href="https://wa.me/573237451763?text=Hola%2C%20tengo%20una%20duda%20con%20mi%20pedido%20de%20MI%20TIROIDES" target="_blank" rel="noopener noreferrer">
                    <LineIc n="chat" /> ¿Dudas? Escríbanos por WhatsApp
                  </a>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
