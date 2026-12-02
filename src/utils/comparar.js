import { compile } from 'mathjs'
import { integrar } from './calculo'
import { n4 } from './tex'

const NOMBRES = { discos: 'Discos', arandelas: 'Arandelas', capas: 'Capas cilíndricas' }
const TOLERANCIA = 1e-4 // diferencia relativa máxima para declarar coincidencia

function muestrear({ f, g, a, b }, N) {
  const nf = compile(f)
  const ng = g ? compile(g) : null
  const xs = Array.from({ length: N + 1 }, (_, i) => a + ((b - a) * i) / N)
  const fy = xs.map((x) => nf.evaluate({ x }))
  const gy = xs.map((x) => (ng ? ng.evaluate({ x }) : 0))
  const top = fy.map((v, i) => Math.max(v, gy[i]))
  const bot = fy.map((v, i) => Math.min(v, gy[i]))
  return { xs, top, bot }
}

// Restringe el intervalo [lo, hi] al conjunto { t : al + be*t <= 0 }
function restringir([lo, hi], al, be) {
  if (Math.abs(be) < 1e-15) {
    if (al > 0) hi = lo
  } else {
    const t0 = -al / be
    if (be > 0) hi = Math.min(hi, t0)
    else lo = Math.max(lo, t0)
  }
  return [lo, hi]
}

// Método B para eje horizontal: capas cilíndricas, V = 2π ∫ ρ · L(ρ) dρ
function capasDistanciaAlEje(xs, top, bot, c) {
  const n = xs.length - 1
  const h = xs[1] - xs[0]
  const R = new Float64Array(n + 1)
  const r = new Float64Array(n + 1)
  let rhoMax = 0
  for (let i = 0; i <= n; i++) {
    const t = top[i] - c
    const bt = bot[i] - c
    R[i] = Math.max(Math.abs(t), Math.abs(bt))
    r[i] = t * bt > 0 ? Math.min(Math.abs(t), Math.abs(bt)) : 0
    if (R[i] > rhoMax) rhoMax = R[i]
  }
  // L(ρ): longitud de { x : r(x) <= ρ <= R(x) }
  const L = (rho) => {
    let total = 0
    for (let i = 0; i < n; i++) {
      let lim = restringir([0, 1], r[i] - rho, r[i + 1] - r[i])
      if (lim[1] <= lim[0]) continue
      lim = restringir(lim, rho - R[i], -(R[i + 1] - R[i]))
      if (lim[1] > lim[0]) total += (lim[1] - lim[0]) * h
    }
    return total
  }
  const I = integrar((rho) => rho * L(rho), 0, rhoMax, 1e-6, 12)
  return { V: 2 * Math.PI * I, rhoMax }
}

// Método B para eje vertical: arandelas en y, V = ∫ A(y) dy
function arandelasEnY(xs, top, bot, c) {
  const n = xs.length - 1
  let ymin = Infinity
  let ymax = -Infinity
  for (let i = 0; i <= n; i++) {
    if (bot[i] < ymin) ymin = bot[i]
    if (top[i] > ymax) ymax = top[i]
  }
  // A(y) = área de la sección a la altura y = 2π ∫ |x − c| dx sobre las x donde la región contiene y
  const area = (y) => {
    let total = 0
    for (let i = 0; i < n; i++) {
      let lim = restringir([0, 1], bot[i] - y, bot[i + 1] - bot[i])
      if (lim[1] <= lim[0]) continue
      lim = restringir(lim, y - top[i], -(top[i + 1] - top[i]))
      if (lim[1] > lim[0]) {
        const paso = xs[i + 1] - xs[i]
        const x0 = xs[i] + lim[0] * paso
        const x1 = xs[i] + lim[1] * paso
        total += ((Math.abs(x0 - c) + Math.abs(x1 - c)) / 2) * (x1 - x0)
      }
    }
    return 2 * Math.PI * total
  }
  return { V: integrar(area, ymin, ymax, 1e-6, 12), ymin, ymax }
}

export function compararMetodos(datos, resultado) {
  const vertical = datos.eje === 'y' || datos.eje === 'vertical'
  const c = datos.eje === 'x' || datos.eje === 'y' ? 0 : datos.k
  const { xs, top, bot } = muestrear(datos, 4000)

  let B
  if (!vertical) {
    const { V, rhoMax } = capasDistanciaAlEje(xs, top, bot, c)
    B = {
      nombre: 'Capas cilíndricas (integrando en la distancia al eje)',
      integralTexto: `V = 2π ∫[0, ${rhoMax.toFixed(4)}] ρ · L(ρ) dρ`,
      integralTex: String.raw`V = 2\pi \int_{0}^{${n4(rhoMax)}} \rho \, L(\rho)\, d\rho`,
      detalle: 'ρ es la distancia al eje de giro y L(ρ) es la longitud de la región a esa distancia.',
      V,
    }
  } else {
    const { V, ymin, ymax } = arandelasEnY(xs, top, bot, c)
    B = {
      nombre: 'Discos / arandelas (integrando en y)',
      integralTexto: `V = ∫[${ymin.toFixed(4)}, ${ymax.toFixed(4)}] A(y) dy`,
      integralTex: String.raw`V = \int_{${n4(ymin)}}^{${n4(ymax)}} A(y)\, dy`,
      detalle: 'A(y) es el área de la sección perpendicular al eje a la altura y: π(R(y)² − r(y)²).',
      V,
    }
  }

  const A = {
    nombre: vertical
      ? 'Capas cilíndricas (integrando en x)'
      : `${NOMBRES[resultado.metodo]} (integrando en x)`,
    integralTexto: resultado.integralTexto,
    integralTex: resultado.integralTex,
    V: resultado.V,
  }

  const diferencia = Math.abs(A.V - B.V)
  const relativa = diferencia / Math.max(Math.abs(A.V), 1e-12)
  return { A, B, diferencia, relativa, coinciden: relativa < TOLERANCIA, tolerancia: TOLERANCIA }
}