// 11-dic-2026 · Contenido por PROBLEMÁTICA de la plantilla v8 (misma página, mismo diseño).
// v9 = general (la de «/», agotamiento + varias señales) · v10 = cabello, uñas y cansancio · v11 = cansancio y ánimo.
// Reglas que vienen de la v8: «usted», sin emojis, tiroides = glándula (nunca mariposa), garantía 90 días (nunca
// frasco gratis), sin «paga al recibir» en la página, sin promesas de curar ni de hacer crecer el pelo.

export type Par = { parte: string; img: string };
export type Historia = { id: string; titulo: string; nombre: string; cita: string; pares: Par[]; avatar: string };
export type SintomaIc = "gota" | "cinta" | "barriga" | "bateria" | "niebla" | "frio" | "pelo" | "una" | "luna" | "animo" | "piel" | "escalera";

export type TemaCfg = {
  slug: "v9" | "v10" | "v11";
  nombre: string;
  angulos: Record<string, { h1: string; acento: string; sub: string; hero: { src: string; alt: string } }>;
  anguloDefault: string;
  heroResto: { src: string; alt: string }[];
  ugc: { file: string; poster: string; titulo: string }[];
  ugcInicio: string;
  historias: Historia[];
  historiasInicio: string;
  historiasKicker: string;
  parteTxt: Record<string, string>;
  /** Fragmentos para escoger de MENSAJES_REALES (mensajes literales de clientas), en ese orden. */
  mensajes: string[];
  dolor: { antes: string; acento: string };
  sintomas: [SintomaIc, string, string][];
  sintomasOk: string;
  sintomasSoft0: string;
  sintomasSoft1: string;
  causa: { h2: string; paso3Tit: string; paso3Txt: string; tshQ: string; tshTxt: string };
  programaMenu: { titulo: string; linea: string };
  cmpFila2: string;
  /** Encabezado de la 2.ª columna de la comparación (lo que ya probó). */
  cmpCol2: string;
  cmpH2: string;
  /** «MI TIROIDES no es …» al final de la fórmula. */
  formulaNoEs: string;
  cuentaAtras: string;
  tratamientoCambios: string;
  timeline: { cuando: string; titulo: string; linea: string; img: string }[];
  faqResultados: string;
  urgencia: { h2: string; antes: string; fuerte: string; despues: string };
  cierreEtapas: [string, string, string];
};

const H = (base: string, id: string, partes: string[]) => partes.map((p) => ({ parte: p, img: `/v8/${base}/${id}-${p}.webp` }));

// Historias de inflamación de la v8 (se reusan en la general).
const HIS_HINCHAZON: Historia[] = [
  { id: "rosa", titulo: "Los ojos ya no amanecen hinchados.", nombre: "Rosa, 55 · Barranquilla", cita: "Con este calor vivía hinchada de la cara a los pies. Hoy me miro al espejo y por fin me reconozco.", pares: H("historias", "rosa", ["cara", "tobillos"]), avatar: "/v8/historias/av-rosa.webp" },
  { id: "gladys", titulo: "No es sueño. Es retención.", nombre: "Gladys, 51 · Medellín", cita: "Amanecía con la cara y los párpados hinchados. Hoy me miro y me veo descansada.", pares: H("historias", "gladys", ["cara"]), avatar: "/v8/historias/av-gladys.webp" },
  { id: "lina", titulo: "Menos hinchazón. Más energía.", nombre: "Lina, 58 · Tunja", cita: "Se me bajó la inflamación de la cara y volví a rendir todo el día, sin dejar mi pastilla.", pares: H("historias", "lina", ["cara"]), avatar: "/v8/historias/av-lina.webp" },
];

const HIS_CABELLO: Historia[] = [
  { id: "marlene", titulo: "Del puñado en la mano a dos pelitos.", nombre: "Marlene, 52 · Manizales", cita: "Me bañaba llorando: salía con el pelo enredado en los dedos. Hoy el desagüe queda limpio y las uñas ya no se me parten.", pares: H("historias-cab", "marlene", ["raya", "unas"]), avatar: "/v8/historias-cab/av-marlene.webp" },
  { id: "esperanza", titulo: "Ya no me da miedo peinarme.", nombre: "Esperanza, 57 · Bogotá", cita: "Me peinaba en la ducha y me quedaba un mechón en la mano. Hoy salen dos o tres pelitos.", pares: H("historias-cab", "esperanza", ["raya"]), avatar: "/v8/historias-cab/av-esperanza.webp" },
  { id: "nubia", titulo: "Se me partían con solo lavar la loza.", nombre: "Nubia, 49 · Neiva", cita: "Tenía las uñas en capas y me daba pena dar la mano. A los dos meses me crecen parejas y duras.", pares: H("historias-cab", "nubia", ["unas"]), avatar: "/v8/historias-cab/av-nubia.webp" },
  { id: "patricia", titulo: "Mi peluquera lo notó primero.", nombre: "Patricia, 54 · Cúcuta", cita: "«¿Qué se está echando?», me preguntó. Ya no dejo pelo en la capa y las uñas me aguantan el oficio.", pares: H("historias-cab", "patricia", ["raya", "unas"]), avatar: "/v8/historias-cab/av-patricia.webp" },
  { id: "amparo", titulo: "Dejé de esconder las manos.", nombre: "Amparo, 60 · Ibagué", cita: "Las uñas se me abrían en capas y se me partían con todo. A las seis semanas ya me las pude pintar.", pares: H("historias-cab", "amparo", ["unas"]), avatar: "/v8/historias-cab/av-amparo.webp" },
  { id: "luz", titulo: "Pensé que era el champú.", nombre: "Luz Marina, 46 · Armenia", cita: "Cambié tres veces de champú y nada. Era mi tiroides. Hoy la almohada amanece limpia.", pares: H("historias-cab", "luz", ["raya"]), avatar: "/v8/historias-cab/av-luz.webp" },
];

const HIS_ENERGIA: Historia[] = [
  { id: "olga", titulo: "Ya no me apago a las 3.", nombre: "Olga, 56 · Bucaramanga", cita: "A las tres de la tarde tenía que acostarme. Hoy llego con ganas hasta la noche y hasta salgo a caminar.", pares: H("historias-ene", "olga", ["cara", "tarde"]), avatar: "/v8/historias-ene/av-olga.webp" },
  { id: "martha", titulo: "Dormía 8 horas y amanecía rendida.", nombre: "Martha, 53 · Cali", cita: "Me levantaba como si no hubiera dormido. Hoy abro los ojos antes de la alarma y con ánimo.", pares: H("historias-ene", "martha", ["cara", "tarde"]), avatar: "/v8/historias-ene/av-martha.webp" },
  { id: "beatriz", titulo: "Mi familia dice que volví.", nombre: "Beatriz, 59 · Medellín", cita: "Vivía sin ganas de nada, ni de salir con mis nietos. Hoy soy la que organiza el almuerzo del domingo.", pares: H("historias-ene", "beatriz", ["cara"]), avatar: "/v8/historias-ene/av-beatriz.webp" },
  { id: "yolanda", titulo: "Duermo de un solo tirón.", nombre: "Yolanda, 50 · Pasto", cita: "Me despertaba a las 4 de la mañana y no volvía a dormir. Ahora duermo de corrido y amanezco despejada.", pares: H("historias-ene", "yolanda", ["cara"]), avatar: "/v8/historias-ene/av-yolanda.webp" },
  { id: "cecilia", titulo: "Se me olvidaba todo.", nombre: "Cecilia, 61 · Barranquilla", cita: "Andaba como en una nube, dejaba la olla en el fogón. Hoy me concentro y rindo como antes.", pares: H("historias-ene", "cecilia", ["cara"]), avatar: "/v8/historias-ene/av-cecilia.webp" },
  { id: "gloria", titulo: "Adiós a la siesta obligada.", nombre: "Gloria, 48 · Villavicencio", cita: "Después del almuerzo caía rendida en el sofá. Ahora sigo con mi día y llego con energía a la noche.", pares: H("historias-ene", "gloria", ["cara", "tarde"]), avatar: "/v8/historias-ene/av-gloria.webp" },
];

const PROGRAMA_GEN = { titulo: "Su menú para recuperar la energía, hecho para usted", linea: "Qué desayunar, almorzar y cenar con lo que ya compra en la plaza. Lo armamos con sus respuestas y le llega a su WhatsApp." };

export const TEMAS: Record<"general" | "cabello" | "energia", TemaCfg> = {
  // ─────────────────────────── v9 · GENERAL («/»: agotamiento + varias señales) ───────────────────────────
  general: {
    slug: "v9",
    nombre: "general",
    angulos: {
      senales: {
        h1: "Cansada, hinchada y con el pelo cayéndose: es su tiroides.",
        acento: "es su tiroides.",
        sub: "Cuando la tiroides está lenta, todo se apaga a la vez: la energía, el cabello, las uñas y el ánimo. MI TIROIDES le da los 6 nutrientes que su tiroides necesita para volver a trabajar.",
        hero: { src: "/v8/hero-temas/gen-control.webp", alt: "¿Le pasa esto? Señales de tiroides lenta" },
      },
      pastilla: {
        h1: "Tomar la pastilla y seguir agotada no es normal.",
        acento: "no es normal.",
        sub: "Su pastilla repone la hormona, pero no le da a su tiroides lo que necesita para usarla. MI TIROIDES se lo da: 6 nutrientes en 2 cápsulas al día, junto a su pastilla.",
        hero: { src: "/v8/hero-temas/gen-control.webp", alt: "¿Le pasa esto? Señales de tiroides lenta" },
      },
    },
    anguloDefault: "senales",
    heroResto: [
      { src: "/v8/hero-temas/gen-control.webp", alt: "¿Lleva años cansada pensando que es la edad? Frío, cansancio, caída del cabello y uñas que se parten" },
      { src: "/v8/hero-temas/gen-senales.webp", alt: "4 señales, una sola causa: cansancio, cabello, uñas e hinchazón" },
      { src: "/v8/hero/c2-hormonas.webp", alt: "Las hormonas tapan el síntoma, MI TIROIDES repara la causa" },
      { src: "/v8/hero/c2-formula.webp", alt: "La fórmula: selenio, zinc, L-tirosina, B12, D3 y yodo" },
      { src: "/v8/hero/c5-energia.webp", alt: "Su energía vuelve paso a paso" },
      { src: "/v8/hero/c3-resultados.webp", alt: "Resultados reales: +32.000 pedidos despachados, 2 frascos 90 días $129.900" },
    ],
    ugc: [
      { file: "/v8/ugc/gen-06-cuatro-cajas.mp4", poster: "/v8/ugc/gen-06-cuatro-cajas.jpg", titulo: "Clienta real · 1" },
      { file: "/v8/ugc/gen-03-sostiene.mp4", poster: "/v8/ugc/gen-03-sostiene.jpg", titulo: "Clienta real · 2" },
      { file: "/v8/ugc/gen-01-sostiene-2.mp4", poster: "/v8/ugc/gen-01-sostiene-2.jpg", titulo: "Clienta real · 3" },
      { file: "/v8/ugc/gen-08-mismo-sitio.mp4", poster: "/v8/ugc/gen-08-mismo-sitio.jpg", titulo: "Clienta real · 4" },
      { file: "/v8/ugc/gen-07-ya-no-soy.mp4", poster: "/v8/ugc/gen-07-ya-no-soy.jpg", titulo: "Clienta real · 5" },
      { file: "/v8/ugc/gen-05-una-sola-causa.mp4", poster: "/v8/ugc/gen-05-una-sola-causa.jpg", titulo: "Clienta real · 6" },
      { file: "/v8/ugc/gen-04-lo-que-le-falta.mp4", poster: "/v8/ugc/gen-04-lo-que-le-falta.jpg", titulo: "Clienta real · 7" },
      { file: "/v8/ugc/gen-02-no-es-normal.mp4", poster: "/v8/ugc/gen-02-no-es-normal.jpg", titulo: "Clienta real · 8" },
    ],
    ugcInicio: "gen-08-mismo-sitio",
    historias: [HIS_CABELLO[0], HIS_ENERGIA[0], HIS_CABELLO[2], HIS_ENERGIA[1], HIS_CABELLO[3], HIS_ENERGIA[2], HIS_HINCHAZON[0], HIS_HINCHAZON[1]],
    historiasInicio: "marlene",
    historiasKicker: "Tiroides lenta",
    parteTxt: { cara: "Cara", tobillos: "Tobillos", barriga: "Barriga", raya: "Cabello", unas: "Uñas", tarde: "3 p. m." },
    mensajes: ["a montones", "menos bolsas abajo", "el pelo menos se me cae", "el cabello ya no se cae igual", "estar pendiente de cómo", "mi cabello no se me ha caído", "ha ido disminuyendo", "mis uñas a dejar de quebrarse", "Sobre todo era la baja de energía", "Este es mi segundo tratamiento"],
    dolor: { antes: "Duerme, come bien, se toma su pastilla juiciosa…", acento: "y aun así vive agotada." },
    sintomas: [
      ["bateria", "Cansancio constante", "Al mediodía ya no puede más."],
      ["pelo", "Se le cae el pelo", "En la ducha, en el cepillo, en la almohada."],
      ["una", "Uñas que se parten", "Débiles, en capas, no le crecen."],
      ["gota", "Se siente hinchada", "Cara y párpados inflamados al despertar."],
      ["niebla", "Mente nublada", "Olvida cosas y le cuesta concentrarse."],
      ["frio", "Frío constante", "Manos y pies fríos con buen clima."],
    ],
    sintomasOk: "Es muy probable que sea su tiroides pidiendo ayuda,",
    sintomasSoft0: "Si se identifica con 2 o más, no son achaques sueltos: es su tiroides.",
    sintomasSoft1: "Revise las demás: con 2 o más, es muy probable que sea su tiroides.",
    causa: {
      h2: "Con pastilla y todo, sigue agotada — y esta es la razón",
      paso3Tit: "Sin ellos, el cuerpo frena",
      paso3Txt: "Se cansa, se le cae el pelo, las uñas se parten y se inflama… aunque se tome la pastilla juiciosa.",
      tshQ: "“Mi examen sale normal… y yo sigo agotada.”",
      tshTxt: "Su examen dice que hay hormona. <b>No dice si a su cuerpo le alcanzan el selenio, el zinc y el yodo para usarla.</b> Por eso nadie le encuentra nada, y usted sigue igual.",
    },
    programaMenu: PROGRAMA_GEN,
    cmpFila2: "Ataca la causa: energía, cabello y uñas a la vez",
    cmpCol2: "Tés y diuréticos",
    cmpH2: "¿Por qué no un té o un multivitamínico?",
    formulaNoEs: "magia ni un diurético",
    cuentaAtras: "En 60 días puede seguir igual de agotada, con el pelo cayéndose…",
    tratamientoCambios: "cambios reales en energía, cabello, uñas e hinchazón.",
    timeline: [
      { cuando: "Día 1", titulo: "2 cápsulas con el desayuno", linea: "Junto con su pastilla de siempre.", img: "/v8/timeline/t1.webp" },
      { cuando: "Semana 2-4", titulo: "Vuelve la energía", linea: "Menos cansancio en la tarde.", img: "/v8/timeline/t2.webp" },
      { cuando: "Semana 6-8", titulo: "Se nota por fuera", linea: "Menos caída del pelo, uñas más firmes, cara deshinchada.", img: "/v8/timeline-temas/gen-t3.webp" },
      { cuando: "Mes 3", titulo: "El cambio se queda", linea: "Energía estable y se siente usted otra vez.", img: "/v8/timeline/t4.webp" },
    ],
    faqResultados: "La mayoría de clientas reporta más energía entre la 4ª y 6ª semana. Los cambios en cabello, uñas, hinchazón y ánimo se ven con más claridad entre el 2º y 3er mes. Por eso lo presentamos como un tratamiento de 3 meses.",
    urgencia: { h2: "¿Cuánto vale otra semana sintiéndose agotada?", antes: "Lleva meses preguntándose si esto va a pasar solo. Pero la tiroides no se regula sola cuando está lenta y faltan nutrientes específicos. ", fuerte: "Cada día que pospone es otro día sin energía", despues: ", otro puñado de pelo en la ducha, otro día sintiéndose apagada." },
    cierreEtapas: ["La energía se nota primero", "El cabello y las uñas se notan después", "Cambios firmes"],
  },

  // ─────────────────────────── v10 · CABELLO, UÑAS Y CANSANCIO ───────────────────────────
  cabello: {
    slug: "v10",
    nombre: "cabello",
    angulos: {
      cabello: {
        h1: "Si se le cae el pelo a puñados, su tiroides le está pidiendo ayuda.",
        acento: "su tiroides le está pidiendo ayuda.",
        sub: "No es el champú ni la edad: con la tiroides lenta, el cuerpo deja de alimentar el cabello y las uñas. MI TIROIDES le da los 6 nutrientes que su tiroides necesita para volver a trabajar.",
        hero: { src: "/v8/hero-temas/cab-control.webp", alt: "¿Le pasa esto? Señales de tiroides lenta" },
      },
      unas: {
        h1: "Uñas que se parten y pelo sin fuerza no son normales.",
        acento: "no son normales.",
        sub: "Son señales de una tiroides lenta a la que le faltan nutrientes. MI TIROIDES se los da: 6 nutrientes en 2 cápsulas al día, junto a su pastilla.",
        hero: { src: "/v8/hero-temas/cab-control.webp", alt: "¿Lleva años viendo pelo en el cepillo pensando que es la edad?" },
      },
    },
    anguloDefault: "cabello",
    heroResto: [
      { src: "/v8/hero-temas/cab-control.webp", alt: "¿Lleva años viendo pelo en el cepillo pensando que es la edad?" },
      { src: "/v8/hero-temas/cab-antes-despues.webp", alt: "4 mujeres: cabello y uñas, antes y después a los 90 días" },
      { src: "/v8/hero/c2-hormonas.webp", alt: "Las hormonas tapan el síntoma, MI TIROIDES repara la causa" },
      { src: "/v8/hero/c2-formula.webp", alt: "La fórmula: selenio, zinc, L-tirosina, B12, D3 y yodo" },
      { src: "/v8/hero-temas/cab-etapas.webp", alt: "Su cabello y sus uñas, paso a paso" },
      { src: "/v8/hero-temas/cab-resultados.webp", alt: "Resultados reales: +32.000 pedidos despachados, 2 frascos 90 días $129.900" },
    ],
    ugc: [
      { file: "/v8/ugc/cab-04-comentarios-cabello.mp4", poster: "/v8/ugc/cab-04-comentarios-cabello.jpg", titulo: "Clienta real · 1" },
      { file: "/v8/ugc/cab-08-la-raya.mp4", poster: "/v8/ugc/cab-08-la-raya.jpg", titulo: "Clienta real · 2" },
      { file: "/v8/ugc/cab-06-peluquera.mp4", poster: "/v8/ugc/cab-06-peluquera.jpg", titulo: "Clienta real · 3" },
      { file: "/v8/ugc/cab-01-alguien-mas.mp4", poster: "/v8/ugc/cab-01-alguien-mas.jpg", titulo: "Clienta real · 4" },
      { file: "/v8/ugc/cab-07-mi-medica.mp4", poster: "/v8/ugc/cab-07-mi-medica.jpg", titulo: "Clienta real · 5" },
      { file: "/v8/ugc/cab-02-las-unas.mp4", poster: "/v8/ugc/cab-02-las-unas.jpg", titulo: "Clienta real · 6" },
      { file: "/v8/ugc/cab-05-comentarios-v4.mp4", poster: "/v8/ugc/cab-05-comentarios-v4.jpg", titulo: "Clienta real · 7" },
      { file: "/v8/ugc/cab-03-unas-calco.mp4", poster: "/v8/ugc/cab-03-unas-calco.jpg", titulo: "Clienta real · 8" },
    ],
    ugcInicio: "cab-01-alguien-mas",
    historias: HIS_CABELLO,
    historiasInicio: "patricia",
    historiasKicker: "Cabello y uñas por tiroides",
    parteTxt: { raya: "Cabello", unas: "Uñas" },
    mensajes: ["a montones", "el pelo menos se me cae", "el cabello ya no se cae igual", "mi cabello no se me ha caído", "Las uñas están creciendo", "ha ido disminuyendo", "mis uñas a dejar de quebrarse", "Este es mi segundo tratamiento"],
    dolor: { antes: "Cambió de champú, se toma su pastilla juiciosa, come bien…", acento: "y el pelo se le sigue cayendo." },
    sintomas: [
      ["pelo", "Se le cae el pelo", "En la ducha, en el cepillo, en la almohada."],
      ["una", "Uñas que se parten", "Débiles, en capas, no le crecen."],
      ["piel", "Piel reseca", "Talones y manos ásperos todo el tiempo."],
      ["bateria", "Cansancio constante", "Al mediodía ya no puede más."],
      ["niebla", "Mente nublada", "Olvida cosas y le cuesta concentrarse."],
      ["frio", "Frío constante", "Manos y pies fríos con buen clima."],
    ],
    sintomasOk: "Es muy probable que sea su tiroides dejando sin alimento su cabello,",
    sintomasSoft0: "Si se identifica con 2 o más, no es el champú: es su tiroides.",
    sintomasSoft1: "Revise las demás: con 2 o más, es muy probable que sea su tiroides.",
    causa: {
      h2: "Con pastilla y todo, el pelo se le sigue cayendo — y esta es la razón",
      paso3Tit: "Sin ellos, el cuerpo ahorra",
      paso3Txt: "Lo primero que deja de alimentar es lo que no es vital: el cabello y las uñas. Por eso se caen y se parten, aunque se tome la pastilla juiciosa.",
      tshQ: "“Mi examen sale normal… y el pelo se me sigue cayendo.”",
      tshTxt: "Su examen dice que hay hormona. <b>No dice si a su cuerpo le alcanzan el selenio, el zinc y el yodo para usarla.</b> Por eso nadie le encuentra nada, y el pelo se le sigue cayendo.",
    },
    programaMenu: { titulo: "Su menú para un cabello y unas uñas fuertes, hecho para usted", linea: "Qué desayunar, almorzar y cenar con lo que ya compra en la plaza. Lo armamos con sus respuestas y le llega a su WhatsApp." },
    cmpFila2: "Alimenta el cabello y las uñas desde adentro",
    cmpCol2: "Champús y tónicos",
    cmpH2: "¿Por qué no un champú o una vitamina para el pelo?",
    formulaNoEs: "magia ni un champú",
    cuentaAtras: "En 60 días puede seguir recogiendo pelo de la almohada…",
    tratamientoCambios: "cambios reales en el cabello, las uñas y la energía.",
    timeline: [
      { cuando: "Día 1", titulo: "2 cápsulas con el desayuno", linea: "Junto con su pastilla de siempre.", img: "/v8/timeline/t1.webp" },
      { cuando: "Semana 2-4", titulo: "Vuelve la energía", linea: "Menos cansancio en la tarde.", img: "/v8/timeline/t2.webp" },
      { cuando: "Semana 6-8", titulo: "Se le cae menos", linea: "El cepillo sale más limpio y las uñas dejan de partirse.", img: "/v8/timeline-temas/cab-t3.webp" },
      { cuando: "Mes 3", titulo: "El cambio se queda", linea: "Cabello con más fuerza y uñas parejas.", img: "/v8/timeline-temas/cab-t4.webp" },
    ],
    faqResultados: "Lo primero que se nota es la energía, entre la 2ª y 4ª semana. El cabello tiene su propio ritmo: la caída empieza a bajar entre la 6ª y 8ª semana y las uñas se ven más firmes al crecer. Por eso lo presentamos como un tratamiento de 3 meses.",
    urgencia: { h2: "¿Cuánto pelo más va a dejar en la ducha?", antes: "Lleva meses cambiando de champú y de remedio casero. Pero si la tiroides está lenta y faltan nutrientes, el cabello no se fortalece solo. ", fuerte: "Cada día que pospone es otro puñado de pelo", despues: " en el cepillo, otra uña partida, otro día escondiendo la raya." },
    cierreEtapas: ["La energía se nota primero", "El pelo se cae menos", "Cabello y uñas con fuerza"],
  },

  // ─────────────────────────── v11 · CANSANCIO Y ÁNIMO ───────────────────────────
  energia: {
    slug: "v11",
    nombre: "energia",
    angulos: {
      cansancio: {
        h1: "Si se levanta cansada aunque duerma ocho horas, su tiroides le está pidiendo ayuda.",
        acento: "su tiroides le está pidiendo ayuda.",
        sub: "No es la edad ni la pereza: con la tiroides lenta, el cuerpo no convierte la hormona en energía. MI TIROIDES le da los 6 nutrientes que su tiroides necesita para volver a trabajar.",
        hero: { src: "/v8/hero-temas/ene-control.webp", alt: "¿Le pasa esto? Señales de tiroides lenta" },
      },
      animo: {
        h1: "Vivir sin ganas y con la mente nublada no es normal.",
        acento: "no es normal.",
        sub: "El ánimo y la memoria también dependen de su tiroides. MI TIROIDES le da 6 nutrientes en 2 cápsulas al día, junto a su pastilla, para que la hormona trabaje.",
        hero: { src: "/v8/hero-temas/ene-control.webp", alt: "¿Lleva años cansada pensando que es la edad?" },
      },
    },
    anguloDefault: "cansancio",
    heroResto: [
      { src: "/v8/hero-temas/ene-control.webp", alt: "¿Lleva años cansada pensando que es la edad?" },
      { src: "/v8/hero-temas/ene-dia.webp", alt: "Su día antes y después: de apagarse a las 3 p. m. a llegar con ganas a la noche" },
      { src: "/v8/hero/c2-hormonas.webp", alt: "Las hormonas tapan el síntoma, MI TIROIDES repara la causa" },
      { src: "/v8/hero/c2-formula.webp", alt: "La fórmula: selenio, zinc, L-tirosina, B12, D3 y yodo" },
      { src: "/v8/hero-temas/ene-etapas.webp", alt: "Su energía y su ánimo vuelven paso a paso" },
      { src: "/v8/hero-temas/ene-resultados.webp", alt: "Resultados reales: +32.000 pedidos despachados, 2 frascos 90 días $129.900" },
    ],
    ugc: [
      { file: "/v8/ugc/ene-05-su-dia.mp4", poster: "/v8/ugc/ene-05-su-dia.jpg", titulo: "Clienta real · 1" },
      { file: "/v8/ugc/ene-02-era-la-edad.mp4", poster: "/v8/ugc/ene-02-era-la-edad.jpg", titulo: "Clienta real · 2" },
      { file: "/v8/ugc/ene-01-tres-de-la-tarde.mp4", poster: "/v8/ugc/ene-01-tres-de-la-tarde.jpg", titulo: "Clienta real · 3" },
      { file: "/v8/ugc/ene-03-cuatro-manana.mp4", poster: "/v8/ugc/ene-03-cuatro-manana.jpg", titulo: "Clienta real · 4" },
      { file: "/v8/ugc/ene-06-hago-todo-bien.mp4", poster: "/v8/ugc/ene-06-hago-todo-bien.jpg", titulo: "Clienta real · 5" },
      { file: "/v8/ugc/ene-04-la-mirada.mp4", poster: "/v8/ugc/ene-04-la-mirada.jpg", titulo: "Clienta real · 6" },
      { file: "/v8/ugc/ene-08-dos-tiroides.mp4", poster: "/v8/ugc/ene-08-dos-tiroides.jpg", titulo: "Clienta real · 7" },
      { file: "/v8/ugc/ene-07-responda-sin-pensar.mp4", poster: "/v8/ugc/ene-07-responda-sin-pensar.jpg", titulo: "Clienta real · 8" },
    ],
    ugcInicio: "ene-03-cuatro-manana",
    historias: HIS_ENERGIA,
    historiasInicio: "martha",
    historiasKicker: "Cansancio por tiroides",
    parteTxt: { cara: "Cara", tarde: "3 p. m." },
    mensajes: ["menos bolsas abajo", "estar pendiente de cómo", "Sobre todo era la baja de energía", "durmiendo como un bebé", "ha ido disminuyendo", "no siento el agotamiento físico", "En cuanto a la energía", "sí siento menos cansancio", "Este es mi segundo tratamiento"],
    dolor: { antes: "Duerme sus ocho horas, se toma su pastilla juiciosa…", acento: "y aun así amanece sin fuerzas." },
    sintomas: [
      ["bateria", "Cansancio constante", "Se levanta cansada y a las 3 p. m. ya no puede más."],
      ["luna", "Duerme mal", "Se despierta en la madrugada y no vuelve a dormir."],
      ["animo", "Sin ganas de nada", "Triste, irritable, sin ánimo para salir."],
      ["niebla", "Mente nublada", "Olvida cosas y le cuesta concentrarse."],
      ["frio", "Frío constante", "Manos y pies fríos con buen clima."],
      ["escalera", "Sin aire para nada", "Subir escaleras o hacer oficio la deja rendida."],
    ],
    sintomasOk: "Es muy probable que sea su tiroides sin combustible,",
    sintomasSoft0: "Si se identifica con 2 o más, no es la edad ni la pereza: es su tiroides.",
    sintomasSoft1: "Revise las demás: con 2 o más, es muy probable que sea su tiroides.",
    causa: {
      h2: "Con pastilla y todo, sigue sin energía — y esta es la razón",
      paso3Tit: "Sin ellos, el cuerpo frena",
      paso3Txt: "Se queda sin combustible: cansancio desde que se levanta, sueño que no repara, ánimo por el piso… aunque se tome la pastilla juiciosa.",
      tshQ: "“Mi examen sale normal… y yo sigo sin fuerzas.”",
      tshTxt: "Su examen dice que hay hormona. <b>No dice si a su cuerpo le alcanzan el selenio, el zinc y el yodo para usarla.</b> Por eso nadie le encuentra nada, y usted sigue agotada.",
    },
    programaMenu: PROGRAMA_GEN,
    cmpFila2: "Energía sin café ni bebidas energizantes",
    cmpCol2: "Café y bebidas",
    cmpH2: "¿Por qué no un café o un multivitamínico?",
    formulaNoEs: "magia ni un energizante",
    cuentaAtras: "En 60 días puede seguir apagándose a las 3 de la tarde…",
    tratamientoCambios: "cambios reales en energía, sueño y ánimo.",
    timeline: [
      { cuando: "Día 1", titulo: "2 cápsulas con el desayuno", linea: "Junto con su pastilla de siempre.", img: "/v8/timeline/t1.webp" },
      { cuando: "Semana 2-4", titulo: "Vuelve la energía", linea: "Ya no se apaga en la tarde.", img: "/v8/timeline/t2.webp" },
      { cuando: "Semana 6-8", titulo: "Duerme y piensa mejor", linea: "Sueño de corrido, cabeza despejada y mejor ánimo.", img: "/v8/timeline-temas/ene-t3.webp" },
      { cuando: "Mes 3", titulo: "El cambio se queda", linea: "Energía estable y vuelve a ser usted.", img: "/v8/timeline/t4.webp" },
    ],
    faqResultados: "La mayoría de clientas reporta más energía entre la 2ª y 4ª semana. El sueño, la concentración y el ánimo se ven con más claridad entre el 2º y 3er mes. Por eso lo presentamos como un tratamiento de 3 meses.",
    urgencia: { h2: "¿Cuánto vale otra semana viviendo sin energía?", antes: "Lleva meses diciéndose que es la edad. Pero la tiroides no se regula sola cuando está lenta y faltan nutrientes específicos. ", fuerte: "Cada día que pospone es otro día apagándose a las 3", despues: ", otra noche mal dormida, otro día sin ganas de nada." },
    cierreEtapas: ["La energía se nota primero", "Duerme mejor y le vuelve el ánimo", "Cambios firmes"],
  },
};
