"use client";
// 11-dic-2026 · CHECKOUT en página propia (Andrés): reemplaza la ventana emergente de la v8.
// La oferta se elige en la página (?c=1|2|3) y aquí se confirma; «Cambiar» abre las 3 filas.
// Pago: en línea con descuento (Wompi, link del CRM) o al recibir.

import { useEffect, useRef, useState } from "react";
import "../v6b-plus/v6b-plus.css";
import "./checkout.css";
import { DEPARTAMENTOS, NOMBRES_DEPARTAMENTOS } from "../../colombia";
import { leerTracking, useCapturarTrackingOnMount } from "../../_use-tracking";
import {
  sanitizarTelefonoCO, esCelularCOValido, formatearTelefono, AUTOSAVE_KEY, OFERTA_INFO,
  LineIc, PLANES, DESC_LINEA, rangoLlegada, type Cantidad, type FormDraft,
} from "../comun";
import { HISTORIAS } from "../v6b-plus/secciones";
import { TEMAS } from "../plantilla/tema";

// 11-dic-2026: el checkout sirve a v8, v9, v10 y v11; la página de origen llega en ?l= (atribución + volver).
const LANDINGS_CHECKOUT = ["v8", "v9", "v10", "v11"];
let VARIANT = "v8";

// 11-dic · testimonios en carrusel horizontal (como las historias de la página), avanza solo cada 4 s
// 12-dic (simulacro): el checkout de v9/v10/v11 mostraba testimonios de hinchazón de la v8. Ahora usa las historias de la página de origen.
function testimoniosDe(l: string) {
  const t = Object.values(TEMAS).find((x) => x.slug === l);
  return t ? t.historias : HISTORIAS;
}
function TestiTrack({ landing }: { landing: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const pausa = useRef(false);
  useEffect(() => {
    const t = setInterval(() => {
      const el = ref.current;
      if (!el || pausa.current) return;
      const card = el.querySelector<HTMLElement>(".ckt-card");
      const paso = card ? card.offsetWidth + 10 : el.clientWidth;
      const fin = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
      el.scrollTo({ left: fin ? 0 : el.scrollLeft + paso, behavior: "smooth" });
    }, 4000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="ckt" aria-label="Lo que dicen nuestras clientas">
      <div className="ckt-track" ref={ref}
        onTouchStart={() => { pausa.current = true; }} onTouchEnd={() => { setTimeout(() => { pausa.current = false; }, 6000); }}
        onMouseEnter={() => { pausa.current = true; }} onMouseLeave={() => { pausa.current = false; }}>
        {testimoniosDe(landing).map((h) => (
          <figure key={h.id} className="ckt-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={h.avatar} alt="" loading="lazy" />
            <figcaption>
              <span className="ck-stars sm" aria-hidden="true">★★★★★</span>
              <q>{h.cita}</q>
              <small>{h.nombre} · <span className="ck-verif"><LineIc n="check" /> Compra verificada</span></small>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
const DIAS: Record<Cantidad, string> = { "1": "45", "2": "90", "3": "135" };
const WA = "573237451763";

export default function Checkout() {
  useCapturarTrackingOnMount();
  const [landingOrigen, setLandingOrigen] = useState("v8");
  const [cantidad, setCantidad] = useState<Cantidad>("2");
  const [cambiar, setCambiar] = useState(false);
  const [verResumen, setVerResumen] = useState(false);
  const [pagoLinea, setPagoLinea] = useState(false);
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [direccion, setDireccion] = useState("");
  const [referencia, setReferencia] = useState("");
  const [depto, setDepto] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [ciudadInput, setCiudadInput] = useState("");
  const [ciudadFocus, setCiudadFocus] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<{ id: string; total: number; pagoUrl: string | null } | null>(null);
  const abandonTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const iniciado = useRef(false);

  const plan = PLANES[cantidad];
  const desc = pagoLinea ? DESC_LINEA[cantidad] : 0;
  const total = plan.precio - desc;

  // Oferta elegida en la página + borrador guardado + píxel de inicio de checkout
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const l = sp.get("l");
    if (l && LANDINGS_CHECKOUT.includes(l)) { VARIANT = l; setLandingOrigen(l); }
    const c = sp.get("c");
    const cant: Cantidad = c === "1" || c === "2" || c === "3" ? c : "2";
    setCantidad(cant);
    try {
      const raw = localStorage.getItem(AUTOSAVE_KEY);
      if (raw) {
        const d: FormDraft = JSON.parse(raw);
        if (d.ts && Date.now() - d.ts < 24 * 60 * 60 * 1000) {
          if (d.nombre) setNombre(d.nombre);
          if (d.telefono) setTelefono(d.telefono);
          if (d.direccion) setDireccion(d.direccion);
          if (d.referencia) setReferencia(d.referencia);
          if (d.departamento) setDepto(d.departamento);
          if (d.ciudad) { setCiudad(d.ciudad); setCiudadInput(d.ciudad); }
        }
      }
    } catch {}
    if (iniciado.current) return;
    iniciado.current = true;
    const value = PLANES[cant].precio;
    window.fbq?.("track", "InitiateCheckout", { value, currency: "COP", content_ids: [`mi-tiroides-${cant}-frascos`], content_type: "product", num_items: PLANES[cant].frascos });
    window.gtag?.("event", "begin_checkout", { value, currency: "COP" });
    window.ttq?.track("InitiateCheckout", { value, currency: "COP", content_id: `mi-tiroides-${cant}-frascos`, content_type: "product", content_name: PLANES[cant].label, quantity: PLANES[cant].frascos });
    fetch("/api/track", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ tipo: "open_form" }) }).catch(() => {});
  }, []);

  // Autoguardado + aviso al bot si lo deja a medias (igual que la ventana anterior)
  useEffect(() => {
    if (ok) return;
    if (!nombre && !telefono && !direccion) return;
    const draft: FormDraft = { nombre, telefono, direccion, referencia, departamento: depto, ciudad, cantidad, ts: Date.now() };
    try { localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(draft)); } catch {}
    if (abandonTimer.current) clearTimeout(abandonTimer.current);
    if (esCelularCOValido(telefono) && nombre.trim().length >= 2) {
      abandonTimer.current = setTimeout(() => {
        try {
          const blob = new Blob([JSON.stringify({
            tipo: "abandono_form", nombre: nombre.trim(), telefono: sanitizarTelefonoCO(telefono),
            departamento: depto || null, ciudad: ciudad || null, direccion: direccion || null,
            cantidad, variant: VARIANT, total: PLANES[cantidad].precio, ts: new Date().toISOString(), ...leerTracking(),
          })], { type: "application/json" });
          navigator.sendBeacon?.("/api/pedido", blob);
        } catch {}
      }, 8000);
    }
    return () => { if (abandonTimer.current) clearTimeout(abandonTimer.current); };
  }, [ok, nombre, telefono, direccion, referencia, depto, ciudad, cantidad]);

  const ciudadMatcheaDepto = !!depto && !!ciudad &&
    (DEPARTAMENTOS[depto] || []).some((c) => c.toLowerCase().trim() === ciudad.toLowerCase().trim());
  const nombreCompleto = nombre.trim().length >= 3;
  const formValido = esCelularCOValido(telefono) && nombreCompleto && direccion.trim().length >= 8 &&
    !!depto && !!ciudad && ciudadMatcheaDepto && referencia.trim().length >= 5;

  // 11-dic: tocó «Hable con Camila». Si ya dejó WhatsApp y nombre, el pedido a medias llega YA al CRM
  // (preliminar para que Camila la rescate aunque no envíe el mensaje) y se cuenta el clic.
  function dudaCamila() {
    fetch("/api/track", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ tipo: "checkout_camila", variant: VARIANT }), keepalive: true }).catch(() => {});
    if (esCelularCOValido(telefono) && nombre.trim().length >= 2) {
      try {
        navigator.sendBeacon?.("/api/pedido", new Blob([JSON.stringify({
          tipo: "abandono_form", nombre: nombre.trim(), telefono: sanitizarTelefonoCO(telefono),
          departamento: depto || null, ciudad: ciudad || null, direccion: direccion || null,
          cantidad, variant: VARIANT, total: PLANES[cantidad].precio, ts: new Date().toISOString(), ...leerTracking(),
        })], { type: "application/json" }));
      } catch {}
    }
  }

  function volver() {
    if (document.referrer && new URL(document.referrer).origin === window.location.origin) window.history.back();
    else window.location.href = `/${VARIANT}`;
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    if (!esCelularCOValido(telefono)) return setError("Necesitamos su celular de Colombia (10 dígitos, empieza en 3).");
    if (!nombreCompleto) return setError("Escriba su nombre.");
    if (!depto || !ciudad) return setError("Seleccione su departamento y su ciudad.");
    if (!ciudadMatcheaDepto) return setError("Elija la ciudad de la lista del departamento. Si no aparece, escríbanos por WhatsApp.");
    if (direccion.trim().length < 8) return setError("Escriba su dirección completa.");
    if (referencia.trim().length < 5) return setError("Escriba el barrio y un punto de referencia para que el mensajero la encuentre.");

    setEnviando(true);
    const empresa = ((e.currentTarget as HTMLFormElement)?.querySelector("input[name='empresa']") as HTMLInputElement | null)?.value || "";
    const formLoadedAt = typeof performance !== "undefined" && performance.timeOrigin ? Math.round(performance.timeOrigin) : Date.now();
    const data = {
      nombre: nombre.trim(), telefono: sanitizarTelefonoCO(telefono), departamento: depto, ciudad,
      referencia: referencia.trim(), direccion: direccion.trim(), cantidad, variant: VARIANT,
      total: plan.precio, pago_anticipado: pagoLinea, empresa, formLoadedAt, ...leerTracking(),
    };
    const ids = { content_ids: [`mi-tiroides-${cantidad}-frascos`], content_name: plan.label };
    window.fbq?.("track", "Lead", { value: plan.precio, currency: "COP", ...ids });
    window.gtag?.("event", "generate_lead", { value: plan.precio, currency: "COP" });
    window.ttq?.track("SubmitForm", { value: plan.precio, currency: "COP", content_id: ids.content_ids[0], content_name: plan.label });

    let pedidoId = `MIT-${Date.now().toString(36).toUpperCase()}`;
    let registro = false;
    let linkPago: string | null = null;
    try {
      const res = await fetch("/api/pedido", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data), keepalive: true });
      if (res.ok) {
        registro = true;
        let valido = false;
        try {
          const j = await res.json();
          if (j?.id) pedidoId = j.id;
          valido = j?.valido === true;
          if (pagoLinea && typeof j?.pago_url === "string" && j.pago_url.startsWith("https://checkout.wompi.co/")) linkPago = j.pago_url;
        } catch {}
        const fp = `${data.telefono}-${cantidad}`;
        let yaDisparado = false;
        try {
          const last = JSON.parse(localStorage.getItem("mit_last_purchase") || "null");
          yaDisparado = !!last && last.fp === fp && Date.now() - last.ts < 10 * 60 * 1000;
        } catch {}
        if (valido && !yaDisparado) {
          window.fbq?.("track", "Purchase", { value: plan.precio, currency: "COP", content_ids: ids.content_ids, content_type: "product", num_items: plan.frascos }, { eventID: pedidoId });
          window.gtag?.("event", "purchase", { value: plan.precio, currency: "COP", transaction_id: pedidoId });
          window.ttq?.track("CompletePayment", { value: plan.precio, currency: "COP", content_id: ids.content_ids[0], content_type: "product", content_name: plan.label, quantity: plan.frascos }, { event_id: pedidoId });
          try { localStorage.setItem("mit_last_purchase", JSON.stringify({ fp, ts: Date.now() })); } catch {}
        }
      } else {
        navigator.sendBeacon?.("/api/pedido", new Blob([JSON.stringify(data)], { type: "application/json" }));
        registro = true;
      }
    } catch {
      try { navigator.sendBeacon?.("/api/pedido", new Blob([JSON.stringify(data)], { type: "application/json" })); registro = true; } catch {}
    }
    setEnviando(false);
    if (!registro) return setError("No pudimos registrar su pedido. Intente de nuevo o escríbanos por WhatsApp.");
    try { localStorage.removeItem(AUTOSAVE_KEY); } catch {}
    setOk({ id: pedidoId, total: linkPago ? total : plan.precio, pagoUrl: linkPago });
    window.scrollTo({ top: 0 });
    if (linkPago) setTimeout(() => { window.location.href = linkPago as string; }, 1600);
  }

  // ── Resumen del pedido (columna derecha en computador, desplegable arriba en celular) ──
  const resumen = (
    <div className="ckp-res">
      <div className="ckp-res-item">
        <span className="ckp-res-img">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/img/bundle-${cantidad}.webp`} alt="" />
          <i>{plan.frascos}</i>
        </span>
        <span className="ckp-res-txt">
          <b>MI TIROIDES Avanzado</b>
          <small>{plan.frascos} {plan.frascos === 1 ? "frasco" : "frascos"} · {DIAS[cantidad]} días</small>
          {!ok && <button type="button" className="ckp-cambiar" onClick={() => setCambiar((v) => !v)}>{cambiar ? "Listo" : "Cambiar"}</button>}
        </span>
        <span className="ckp-res-precio">
          {plan.original > plan.precio && <s>${plan.original.toLocaleString("es-CO")}</s>}
          <b>${plan.precio.toLocaleString("es-CO")}</b>
        </span>
      </div>

      {cambiar && !ok && (
        <div className="ck-planes" role="radiogroup" aria-label="Su tratamiento">
          {(Object.keys(PLANES) as Cantidad[]).map((k) => {
            const p = PLANES[k];
            const sel = cantidad === k;
            return (
              <button type="button" key={k} role="radio" aria-checked={sel} className={`ck-plan${sel ? " on" : ""}`} onClick={() => { setCantidad(k); setCambiar(false); }}>
                {k === "2" && <span className="of3-tag">La más elegida</span>}
                {k === "3" && <span className="of3-tag gold">Mejor precio</span>}
                <span className="of3-radio" aria-hidden="true" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/img/bundle-${k}.webp`} alt="" />
                <span className="ck-plan-txt">
                  <b>{p.frascos} {p.frascos === 1 ? "frasco" : "frascos"}</b>
                  <small>{DIAS[k]} días · ${OFERTA_INFO[k].dia}/día</small>
                </span>
                <span className="ck-plan-precio">
                  <strong>${p.precio.toLocaleString("es-CO")}</strong>
                  {p.original > p.precio && <s>${p.original.toLocaleString("es-CO")}</s>}
                </span>
              </button>
            );
          })}
        </div>
      )}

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

      <div className="ckp-cuentas">
        <div><span>Subtotal</span><span>{plan.original > plan.precio ? <s>${plan.original.toLocaleString("es-CO")}</s> : `$${plan.precio.toLocaleString("es-CO")}`}</span></div>
        {plan.original > plan.precio && <div className="ck-ahorro"><span>Su ahorro</span><span>−${(plan.original - plan.precio).toLocaleString("es-CO")}</span></div>}
        {desc > 0 && !ok && <div className="ck-ahorro"><span>Pago en línea</span><span>−${desc.toLocaleString("es-CO")}</span></div>}
        <div><span>Envío</span><span className="ck-gratis">Gratis</span></div>
        <div className="ckp-total"><span>Total</span><span><small>COP</small> ${(ok ? ok.total : total).toLocaleString("es-CO")}</span></div>
      </div>
      <p className="ck-llega"><LineIc n="camion" /> Le llega {rangoLlegada()}</p>
    </div>
  );

  return (
    <div className="v6b-plus-root ckp">
      <header className="ckp-top">
        <div className="ckp-top-in">
          <button type="button" className="ckp-volver" onClick={volver} aria-label="Volver a la página">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
          <span className="ckp-logo">MI TIROIDES</span>
          <span className="ckp-seguro"><LineIc n="candado" /> Pago seguro</span>
        </div>
      </header>

      {/* Resumen desplegable (celular) */}
      <button type="button" className="ckp-toggle" onClick={() => setVerResumen((v) => !v)} aria-expanded={verResumen}>
        <span><LineIc n="tarjeta" /> {verResumen ? "Ocultar" : "Ver"} resumen del pedido <em>{verResumen ? "▴" : "▾"}</em></span>
        <b>${(ok ? ok.total : total).toLocaleString("es-CO")}</b>
      </button>
      <div className={`ckp-res-movil${verResumen ? " abierto" : ""}`}>{resumen}</div>
      {!ok && <div className="ckp-promo"><LineIc n="tarjeta" /> Pague en línea y ahorre <b>${DESC_LINEA[cantidad].toLocaleString("es-CO")}</b> · Envío gratis</div>}

      <div className="ckp-grid">
        <main className="ckp-main">
          {ok ? (
            <div className="ckp-ok">
              <div className="ck-ok"><LineIc n="check" /></div>
              <h1>¡Pedido recibido!</h1>
              <p className="ckp-ok-id">Pedido <b>{ok.id}</b> · ${ok.total.toLocaleString("es-CO")}</p>
              {ok.pagoUrl ? (
                <div className="ck-pagar-ya">
                  <p>La estamos llevando al <b>pago seguro de Wompi</b> (Nequi, PSE, Bancolombia o tarjeta).</p>
                  <a className="btn btn-block ck-cta" href={ok.pagoUrl}>
                    Pagar ${ok.total.toLocaleString("es-CO")} ahora
                    <span>Ya tiene su descuento de ${DESC_LINEA[cantidad].toLocaleString("es-CO")}</span>
                  </a>
                  <small>El link también le llega a su WhatsApp.</small>
                </div>
              ) : (
                <p>Le escribimos por WhatsApp en las próximas horas para confirmar la dirección y la fecha de entrega.</p>
              )}
              <ol className="ckp-pasos-ok">
                <li><LineIc n="chat" /><span><b>Hoy</b> le escribimos por WhatsApp para confirmar.</span></li>
                <li><LineIc n="camion" /><span><b>{rangoLlegada().replace("entre el", "Entre el")}</b> le llega a su casa, con envío gratis.</span></li>
                <li><LineIc n="tel" /><span><b>Con su pedido</b> empieza su acompañamiento con Camila.</span></li>
              </ol>
              <a className="ck-ayuda" href={`https://wa.me/${WA}?text=${encodeURIComponent(`Hola, acabo de hacer mi pedido ${ok.id} de MI TIROIDES.`)}`} target="_blank" rel="noopener noreferrer">
                <LineIc n="chat" /> Escríbanos por WhatsApp
              </a>
            </div>
          ) : (
            <>
              <form className="modal-form ck-form" onSubmit={onSubmit} noValidate>
                <input type="text" name="empresa" defaultValue="" tabIndex={-1} autoComplete="off" aria-hidden="true"
                  style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0, pointerEvents: "none" }} />

                <h2 className="ckp-h">Entrega</h2>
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
                  <span className="modal-label">Nombre <em>*</em></span>
                  <div className="modal-input-icon">
                    <LineIc n="persona" />
                    <input name="nombre" required placeholder="Laura Pérez" autoComplete="name" value={nombre} onChange={(e) => setNombre(e.target.value)} />
                  </div>
                </label>
                <div className="ckp-2col">
                  <label>
                    <span className="modal-label">Departamento <em>*</em></span>
                    <div className="modal-input-icon">
                      <LineIc n="mapa" />
                      <select required value={depto} onChange={(e) => { setDepto(e.target.value); setCiudad(""); setCiudadInput(""); }}>
                        <option value="">Seleccione</option>
                        {NOMBRES_DEPARTAMENTOS.map((d) => (<option key={d} value={d}>{d}</option>))}
                      </select>
                    </div>
                  </label>
                  <label style={{ position: "relative" }}>
                    <span className="modal-label">Ciudad o municipio <em>*</em></span>
                    <div className="modal-input-icon">
                      <LineIc n="ciudad" />
                      <input type="text" required placeholder={depto ? "Escriba su ciudad…" : "Primero el departamento"} disabled={!depto}
                        autoComplete="address-level2" value={ciudadInput}
                        onChange={(e) => { setCiudadInput(e.target.value); setCiudad(e.target.value); setCiudadFocus(true); }}
                        onFocus={() => setCiudadFocus(true)} onClick={() => setCiudadFocus(true)} onBlur={() => setTimeout(() => setCiudadFocus(false), 150)} />
                    </div>
                    {/* 12-dic-2026 (Andrés): San Andrés, Amazonas (Leticia) y Tumaco no se despachan: flete de $43-50k. */}
                    {depto && (DEPARTAMENTOS[depto] || []).length === 0 && (
                      <small className="ck-sin-cobertura">Por ahora no estamos haciendo envíos a {depto} porque el transporte sale muy costoso. Mil disculpas.</small>
                    )}
                    {depto === "Nariño" && /tumaco/i.test(ciudadInput) && (
                      <small className="ck-sin-cobertura">Por ahora no estamos haciendo envíos a Tumaco porque el transporte sale muy costoso. Mil disculpas.</small>
                    )}
                    {depto && ciudadFocus && (() => {
                      const q = ciudadInput.trim().toLowerCase();
                      const ops = (DEPARTAMENTOS[depto] || []).filter((c) => !q || c.toLowerCase().includes(q));
                      if (ops.length === 0) return null;
                      return (
                        <div className="ck-sugerencias">
                          {ops.slice(0, 12).map((c) => (
                            <button key={c} type="button" onMouseDown={(ev) => { ev.preventDefault(); setCiudad(c); setCiudadInput(c); setCiudadFocus(false); }}>{c}</button>
                          ))}
                        </div>
                      );
                    })()}
                  </label>
                </div>
                <label>
                  <span className="modal-label">Dirección completa <em>*</em></span>
                  <div className="modal-input-icon">
                    <LineIc n="pin" />
                    <input name="direccion" required placeholder="Calle 122 #87-29 Apto 1302" autoComplete="street-address" value={direccion} onChange={(e) => setDireccion(e.target.value)} />
                  </div>
                </label>
                <label>
                  <span className="modal-label">Barrio y punto de referencia <em>*</em></span>
                  <div className="modal-input-icon">
                    <LineIc n="brujula" />
                    <input name="referencia" required placeholder="Ej: Barrio Cedritos, frente al ARA" value={referencia} onChange={(e) => setReferencia(e.target.value)} />
                  </div>
                  <small>Así el mensajero la encuentra a la primera</small>
                </label>


                <h2 className="ckp-h">Pago</h2>
                <p className="ckp-sub"><LineIc n="candado" /> Todas las transacciones son seguras.</p>
                <div className="ckp-pagos" role="radiogroup" aria-label="Método de pago">
                  <div className={`ckp-po${pagoLinea ? " on" : ""}`}>
                    <button type="button" role="radio" aria-checked={pagoLinea} className="ckp-po-h" onClick={() => setPagoLinea(true)}>
                      <span className="of3-radio" aria-hidden="true" />
                      <span className="ckp-po-t">Pago en línea <em>Ahorre ${DESC_LINEA[cantidad].toLocaleString("es-CO")}</em></span>
                      <span className="ckp-po-logos" aria-hidden="true"><i>Nequi</i><i>PSE</i><i>VISA</i></span>
                    </button>
                    {pagoLinea && (
                      <div className="ckp-po-b">
                        Al confirmar la llevamos al pago seguro de <b>Wompi (Bancolombia)</b>: Nequi, PSE, Bancolombia o tarjeta. Paga <b>${total.toLocaleString("es-CO")}</b> en vez de ${plan.precio.toLocaleString("es-CO")}.
                      </div>
                    )}
                  </div>
                  <div className={`ckp-po${!pagoLinea ? " on" : ""}`}>
                    <button type="button" role="radio" aria-checked={!pagoLinea} className="ckp-po-h" onClick={() => setPagoLinea(false)}>
                      <span className="of3-radio" aria-hidden="true" />
                      <span className="ckp-po-t">Pagar al recibir</span>
                      <span className="ckp-po-logos" aria-hidden="true"><i>Efectivo</i></span>
                    </button>
                    {!pagoLinea && (
                      <div className="ckp-po-b">Paga <b>${plan.precio.toLocaleString("es-CO")}</b> en efectivo cuando le llegue. Le escribimos por WhatsApp para coordinar.</div>
                    )}
                  </div>
                </div>

                {error && <div className="ck-error">{error}</div>}

                <button className="btn btn-block modal-confirm ck-cta" type="submit" disabled={enviando || !formValido}
                  title={!formValido ? "Complete todos los campos para continuar" : undefined}>
                  {enviando ? "Enviando…" : pagoLinea
                    ? <>Pagar ahora · ${total.toLocaleString("es-CO")}</>
                    : <>Confirmar pedido · ${plan.precio.toLocaleString("es-CO")}</>}
                </button>
                <p className="ck-garantia"><LineIc n="escudo" /> <span><b>Pruébelo 90 días.</b> Si no nota el cambio, le devolvemos el valor del último frasco sin abrir. Envío gratis, llega en 4 a 7 días.</span></p>

                <TestiTrack landing={landingOrigen} />

                <a className="ckp-camila" onClick={dudaCamila} href={`https://wa.me/${WA}?text=${encodeURIComponent(`Hola Camila, estoy en la página de pago de MI TIROIDES y tengo una duda (${plan.frascos} ${plan.frascos === 1 ? "frasco" : "frascos"})`)}`} target="_blank" rel="noopener noreferrer">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/v8/av-camila.webp" alt="" />
                  <span><b>¿Tiene dudas? Hable con Camila</b><small>Asesora de MI TIROIDES · responde por WhatsApp</small></span>
                  <LineIc n="chat" />
                </a>
              </form>
            </>
          )}
        </main>
        <aside className="ckp-aside">{resumen}</aside>
      </div>

      <footer className="ckp-pie">
        MI TIROIDES Avanzado · Hecho en Colombia · Registro INVIMA
      </footer>
    </div>
  );
}
