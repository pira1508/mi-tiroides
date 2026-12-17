'use client'

// Columnas movibles (17-dic-2026, pedido de Andrés): en las tablas del dash se
// arrastra el encabezado de una columna y se suelta donde se quiera. El orden
// queda guardado en este navegador (localStorage) por tabla.
//
// Funciona sobre el DOM ya pintado por React: cada celda se marca con su
// posición original (data-col) y se reordena dentro de su misma fila. React
// sigue actualizando cada celda por referencia, así que los datos no se
// cruzan; un MutationObserver vuelve a aplicar el orden cuando llegan filas
// nuevas. Las filas que no tienen una celda por columna (colSpan, «cargando»,
// detalle desplegado) no se tocan.
//
// Copia de crm-hoko/lib/columnas-movibles.ts (misma pieza en los dos admins).
//
// Uso:
//   const cols = useColumnasMovibles('dash-cpa', { fijas: 1 })
//   <table ref={cols.ref}>…</table>
//   {cols.personalizado && <button onClick={cols.restablecer}>Orden original</button>}

import { useCallback, useEffect, useRef, useState } from 'react'

const PREFIJO = 'columnas-movibles:'
const ESTILO_ID = 'columnas-movibles-estilo'
const CSS = `
th[data-movible]{cursor:grab;user-select:none}
th[data-movible]:active{cursor:grabbing}
th[data-arrastrando]{opacity:.35}
th[data-soltar="antes"]{box-shadow:inset 3px 0 0 #2563eb}
th[data-soltar="despues"]{box-shadow:inset -3px 0 0 #2563eb}
`

function leer(clave: string): string[] | null {
  try {
    const v = JSON.parse(window.localStorage.getItem(PREFIJO + clave) || 'null')
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : null
  } catch {
    return null
  }
}

function guardar(clave: string, orden: string[] | null) {
  try {
    if (orden) window.localStorage.setItem(PREFIJO + clave, JSON.stringify(orden))
    else window.localStorage.removeItem(PREFIJO + clave)
  } catch {
    /* sin localStorage: el orden dura hasta recargar */
  }
}

const etiqueta = (c: Element) => (c.textContent || '').replace(/\s+/g, ' ').trim()

export function useColumnasMovibles(clave: string, opciones: { fijas?: number } = {}) {
  const fijas = opciones.fijas ?? 0
  const [tabla, setTabla] = useState<HTMLTableElement | null>(null)
  const [personalizado, setPersonalizado] = useState(false)
  const ordenRef = useRef<string[] | null>(null)
  const aplicarRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    if (!tabla) return
    if (!document.getElementById(ESTILO_ID)) {
      const s = document.createElement('style')
      s.id = ESTILO_ID
      s.textContent = CSS
      document.head.appendChild(s)
    }

    ordenRef.current = leer(clave)
    setPersonalizado(!!ordenRef.current)
    const abortar = new AbortController()
    let arrastrada: number | null = null

    const filaEncabezado = () => tabla.tHead?.rows[0] ?? null

    // Marca cada celda con su posición original. Solo filas completas: una
    // celda por columna del encabezado y sin colSpan.
    const marcar = () => {
      const enc = filaEncabezado()
      if (!enc) return
      const n = enc.cells.length
      for (const fila of Array.from(tabla.rows)) {
        if (fila.dataset.colsMarcadas) continue
        const celdas = Array.from(fila.cells)
        if (celdas.length !== n || celdas.some(c => c.colSpan > 1)) continue
        celdas.forEach((c, i) => { c.dataset.col = String(i) })
        fila.dataset.colsMarcadas = '1'
      }
    }

    // Nombres de las columnas en su orden original.
    const nombres = (): string[] => {
      const enc = filaEncabezado()
      if (!enc?.dataset.colsMarcadas) return []
      return Array.from(enc.cells)
        .sort((a, b) => Number(a.dataset.col) - Number(b.dataset.col))
        .map(etiqueta)
    }

    // Orden deseado como posiciones originales. Columnas nuevas (que no
    // estaban cuando se guardó) entran junto a su vecina original.
    const ordenDeseado = (): number[] => {
      const nom = nombres()
      const identidad = nom.map((_, i) => i)
      const guardado = ordenRef.current
      if (!guardado) return identidad
      const usados = new Set<number>()
      const res: number[] = []
      for (const n of guardado) {
        const i = nom.findIndex((x, j) => x === n && j >= fijas && !usados.has(j))
        if (i >= 0) { usados.add(i); res.push(i) }
      }
      for (let i = fijas; i < nom.length; i++) {
        if (usados.has(i)) continue
        const pos = i - 1 < fijas ? 0 : res.indexOf(i - 1) + 1
        res.splice(pos, 0, i)
      }
      return [...identidad.slice(0, fijas), ...res]
    }

    const aplicar = () => {
      marcar()
      const orden = ordenDeseado()
      if (orden.length === 0) return
      for (const fila of Array.from(tabla.rows)) {
        if (!fila.dataset.colsMarcadas) continue
        const celdas = Array.from(fila.cells)
        if (celdas.length !== orden.length) continue
        if (celdas.every((c, i) => Number(c.dataset.col) === orden[i])) continue
        const porCol = new Map(celdas.map(c => [Number(c.dataset.col), c]))
        for (const i of orden) {
          const c = porCol.get(i)
          if (c) fila.appendChild(c)
        }
      }
      prepararEncabezados()
    }
    aplicarRef.current = aplicar

    const limpiarMarcas = () => {
      filaEncabezado()?.querySelectorAll('th').forEach(th => {
        delete th.dataset.soltar
        delete th.dataset.arrastrando
      })
    }

    const mover = (desde: number, hasta: number, despues: boolean) => {
      const nom = nombres()
      const orden = ordenDeseado().filter(i => i !== desde)
      let pos = orden.indexOf(hasta) + (despues ? 1 : 0)
      if (pos < fijas) pos = fijas
      orden.splice(pos, 0, desde)
      const nuevo = orden.slice(fijas).map(i => nom[i])
      const esOriginal = orden.every((v, i) => v === i)
      ordenRef.current = esOriginal ? null : nuevo
      guardar(clave, ordenRef.current)
      setPersonalizado(!esOriginal)
      aplicar()
    }

    function prepararEncabezados() {
      const enc = filaEncabezado()
      if (!enc?.dataset.colsMarcadas) return
      for (const th of Array.from(enc.cells)) {
        const i = Number(th.dataset.col)
        if (th.dataset.col == null || i < fijas || th.dataset.movible) continue
        th.dataset.movible = '1'
        th.draggable = true
        const op = { signal: abortar.signal }
        th.addEventListener('dragstart', e => {
          arrastrada = i
          th.dataset.arrastrando = '1'
          if (e.dataTransfer) {
            e.dataTransfer.effectAllowed = 'move'
            e.dataTransfer.setData('text/plain', etiqueta(th))
          }
        }, op)
        th.addEventListener('dragover', e => {
          if (arrastrada == null || arrastrada === i) return
          e.preventDefault()
          if (e.dataTransfer) e.dataTransfer.dropEffect = 'move'
          const r = th.getBoundingClientRect()
          const lado = e.clientX > r.left + r.width / 2 ? 'despues' : 'antes'
          if (th.dataset.soltar !== lado) {
            limpiarMarcas()
            const origen = enc.querySelector<HTMLElement>(`th[data-col="${arrastrada}"]`)
            if (origen) origen.dataset.arrastrando = '1'
            th.dataset.soltar = lado
          }
        }, op)
        th.addEventListener('dragleave', () => { delete th.dataset.soltar }, op)
        th.addEventListener('drop', e => {
          e.preventDefault()
          const desde = arrastrada
          const despues = th.dataset.soltar === 'despues'
          arrastrada = null
          limpiarMarcas()
          if (desde != null && desde !== i) mover(desde, i, despues)
        }, op)
        th.addEventListener('dragend', () => { arrastrada = null; limpiarMarcas() }, op)
      }
    }

    let pendiente = false
    const obs = new MutationObserver(() => {
      if (pendiente) return
      pendiente = true
      requestAnimationFrame(() => { pendiente = false; aplicar() })
    })
    obs.observe(tabla, { childList: true, subtree: true })
    aplicar()

    return () => {
      obs.disconnect()
      abortar.abort()
      aplicarRef.current = null
      filaEncabezado()?.querySelectorAll('th').forEach(th => {
        delete th.dataset.movible
        th.draggable = false
      })
    }
  }, [tabla, clave, fijas])

  const restablecer = useCallback(() => {
    ordenRef.current = null
    guardar(clave, null)
    setPersonalizado(false)
    aplicarRef.current?.()
  }, [clave])

  return { ref: setTabla, personalizado, restablecer }
}
