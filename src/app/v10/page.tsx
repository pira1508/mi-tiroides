"use client";
// 11-dic-2026 · /v10 = plantilla v8 adaptada a la problemática «cabello» (contenido en v8/plantilla/tema.ts).
import { Plantilla } from "../v8/plantilla/plantilla";
import { TEMAS } from "../v8/plantilla/tema";

export default function Page() {
  return <Plantilla tema={TEMAS.cabello} />;
}
