"use client";
// 11-dic · piezas compartidas entre la página /v8 y el checkout /v8/checkout (precios, íconos, form).
import type { ReactNode } from "react";

// === Helpers de formulario ===
export function sanitizarTelefonoCO(raw: string): string {
  let d = (raw || "").replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("57")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("57")) d = d.slice(2);
  return d;
}
export function esCelularCOValido(raw: string): boolean {
  const d = sanitizarTelefonoCO(raw);
  return /^3\d{9}$/.test(d);
}
export function formatearTelefono(raw: string): string {
  const d = sanitizarTelefonoCO(raw).slice(0, 10);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0,3)} ${d.slice(3)}`;
  return `${d.slice(0,3)} ${d.slice(3,6)} ${d.slice(6)}`;
}

export const AUTOSAVE_KEY = "mit_form_autosave_v1";

// CIFRAS DE DESPACHO · CRM 10-dic-2026 (pedidos MT Colombia desde mayo, estados despachados).
// Cambiar aquí si Andrés da una cifra histórica mayor (ventas previas al CRM).
export const DESPACHOS = {
  pedidos: "+32.000",
  frascos: "+21.000",
  clientas: "10.282",
  municipios: "910",
  corte: "10-dic-2026",
};

// Oferta de la primera pantalla: costo por día, resultado esperado y beneficios por paquete (Andrés 10-dic).
// Plazos según la regla: energía y sueño semanas 2-4 · hinchazón y cabello 6-8 · cambios firmes mes 3.
export const OFERTA_INFO: Record<"1" | "2" | "3", { dia: string; ahorro?: string; kicker: string; titulo: string; etapas: number; programa: boolean; extra?: string }> = {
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

export const LI_PATHS: Record<string, ReactNode> = {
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

export function LineIc({ n, className = "li-ic" }: { n: string; className?: string }) {
  return <span className={className} aria-hidden="true"><svg viewBox="0 0 24 24">{LI_PATHS[n]}</svg></span>;
}

export type FormDraft = {
  nombre?: string;
  telefono?: string;
  direccion?: string;
  referencia?: string;
  departamento?: string;
  ciudad?: string;
  cantidad?: string;
  ts?: number;
};

export const PLANES = {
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

export type Cantidad = keyof typeof PLANES;

// 11-dic · descuento por pagar en línea en el carrito (números redondos, decisión de Andrés)
export const DESC_LINEA: Record<string, number> = { "1": 5000, "2": 10000, "3": 10000 };

// 11-dic · fecha estimada de llegada (4 a 7 días) para el carrito
export function rangoLlegada() {
  const f = (d: number) => {
    const x = new Date(); x.setDate(x.getDate() + d);
    const dia = x.toLocaleDateString("es-CO", { weekday: "short" }).replace(".", "");
    return { txt: `${dia} ${x.getDate()}`, mes: x.toLocaleDateString("es-CO", { month: "short" }).replace(".", "") };
  };
  const a = f(4), b = f(7);
  return a.mes === b.mes ? `entre el ${a.txt} y el ${b.txt} de ${b.mes}` : `entre el ${a.txt} de ${a.mes} y el ${b.txt} de ${b.mes}`;
}

