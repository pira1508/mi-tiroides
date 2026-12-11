"use client";
// 11-dic-2026 · /v11 = plantilla v8 adaptada a la problemática «energia» (contenido en v8/plantilla/tema.ts).
import { Plantilla } from "../v8/plantilla/plantilla";
import { TEMAS } from "../v8/plantilla/tema";

export default function Page() {
  return <Plantilla tema={TEMAS.energia} />;
}
