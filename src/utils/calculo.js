import { compile } from 'mathjs'
import { tx, mc, n4, raw } from './tex'

const PI = Math.PI

// ---------- Utilidades numéricas ----------
function evaluar(nodo, x, nombre) {
  const y = nodo.evaluate({ x })
  if (typeof y !== 'number' || !Number.isFinite(y)) {
    throw new Error(`${nombre}(x) no es real y finita en x = ${Number(x.toFixed(6))}.`)
  }
  return y
}

function muestras(a, b, n) {
  return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n)
}

// Simpson adaptativo con 16 paneles iniciales
export function integrar(f, a, b, tol = 1e-10, maxProf = 18) {
  const S = (x0, x1, fa, fm, fb) => ((x1 - x0) / 6) * (fa + 4 * fm + fb)
  const rec = (x0, x1, fa, fm, fb, todo, t, prof) => {
    const m = (x0 + x1) / 2
    const flm = f((x0 + m) / 2)
    const frm = f((m + x1) / 2)
    const izq = S(x0, m, fa, flm, fm)
    const der = S(m, x1, fm, frm, fb)
    const delta = izq + der - todo
    if (prof <= 0 || Math.abs(delta) <= 15 * t) return izq + der + delta / 15
    return rec(x0, m, fa, flm, fm, izq, t / 2, prof - 1) + rec(m, x1, fm, frm, fb, der, t / 2, prof - 1)
  }
  const paneles = 16
  const h = (b - a) / paneles
  let total = 0
  for (let i = 0; i < paneles; i++) {
    const x0 = a + i * h
    const x1 = x0 + h
    const fa = f(x0)
    const fb = f(x1)
    const fm = f((x0 + x1) / 2)
    total += rec(x0, x1, fa, fm, fb, S(x0, x1, fa, fm, fb), tol / paneles, maxProf)
  }
  return total
}

// Fracción continua: detecta p/q si x es racional con denominador pequeño
function fraccion(x, maxDen = 500, tol = 1e-9) {
  if (!Number.isFinite(x) || x < 0) return null
  if (x < tol) return { p: 0, q: 1 }
  const t = tol * Math.max(1, Math.abs(x))
  let h0 = 0, h1 = 1, k0 = 1, k1 = 0
  let b = x
  for (let i = 0; i < 40; i++) {
    const a = Math.floor(b)
    const h2 = a * h1 + h0
    const k2 = a * k1 + k0
    h0 = h1; h1 = h2; k0 = k1; k1 = k2
    if (k1 > maxDen) return null
    if (Math.abs(x - h1 / k1) < t) return { p: h1, q: k1 }
    const resto = b - a
    if (resto < 1e-12) return null
    b = 1 / resto
  }
  return null
}

function textoExacto(vSobrePi) {
  const fr = fraccion(vSobrePi)
  if (!fr) return null
  const { p, q } = fr
  if (p === 0) return '0'
  const num = p === 1 ? 'π' : `${p}π`
  return q === 1 ? num : `${num}/${q}`
}

// ---------- Utilidades de texto ----------
const menosC = (c) => (c === 0 ? '' : ` − (${c})`)
const resta = (t, bo) => (bo === '0' ? t : t === '0' ? `−(${bo})` : `(${t}) − (${bo})`)

function nombreEje(eje, k) {
  if (eje === 'x') return 'el eje x (y = 0)'
  if (eje === 'y') return 'el eje y (x = 0)'
  if (eje === 'horizontal') return `la recta y = ${k}`
  return `la recta x = ${k}`
}

// ---------- Cálculo principal ----------
export function calcularVolumen(datos) {
  const { f, g, a, b, eje, k } = datos
  const nodoF = compile(f)
  const nodoG = g ? compile(g) : null
  const fv = (x) => evaluar(nodoF, x, 'f')
  const gv = (x) => (nodoG ? evaluar(nodoG, x, 'g') : 0)
  const gTxt = g || '0'

  const horizontal = eje === 'x' || eje === 'horizontal'
  const c = eje === 'x' || eje === 'y' ? 0 : k
  const xs = muestras(a, b, 400)

  const fMayor = xs.every((x) => fv(x) >= gv(x) - 1e-9)
  const gMayor = xs.every((x) => gv(x) >= fv(x) - 1e-9)
  const ordenado = fMayor || gMayor
  const topTxt = fMayor ? f : gTxt
  const botTxt = fMayor ? gTxt : f
  const topTex = tx(topTxt)
  const botTex = tx(botTxt)
  const A = n4(a)
  const B = n4(b)
  const gRef = g ? 'g(x)' : '0'

  const pasos = [
    {
      titulo: 'Identificar la región y el eje de giro',
      texto:
        'Región limitada por y = f(x)' +
        (g ? ' y y = g(x)' : ' y el eje x (y = 0)') +
        `, para ${A} ≤ x ≤ ${B}. Eje de giro: ${nombreEje(eje, k)}.`,
      tex: [raw`f(x) = ${tx(f)}`, ...(g ? [raw`g(x) = ${tx(g)}`] : [])],
    },
  ]
  const avisos = []
  let metodo, integralTexto, integralTex, I, V

  if (horizontal) {
    // Secciones perpendiculares al eje: discos o arandelas
    const radios = (x) => {
      const u = fv(x)
      const l = gv(x)
      const top = Math.max(u, l) - c
      const bot = Math.min(u, l) - c
      const R = Math.max(Math.abs(top), Math.abs(bot))
      const r = top * bot > 0 ? Math.min(Math.abs(top), Math.abs(bot)) : 0
      return { R, r }
    }
    const integrando = (x) => {
      const { R, r } = radios(x)
      return R * R - r * r
    }
    const hayHueco = xs.some((x) => radios(x).r > 1e-9)
    metodo = hayHueco ? 'arandelas' : 'discos'

    const arriba = xs.every((x) => Math.min(fv(x), gv(x)) >= c - 1e-9)
    const abajo = xs.every((x) => Math.max(fv(x), gv(x)) <= c + 1e-9)

    let Rtxt, rtxt, Rtex, rtex
    if (ordenado && arriba) {
      Rtxt = `${topTxt}${menosC(c)}`
      rtxt = `${botTxt}${menosC(c)}`
      Rtex = `${topTex}${mc(c)}`
      rtex = `${botTex}${mc(c)}`
    } else if (ordenado && abajo) {
      Rtxt = c === 0 ? `−(${botTxt})` : `${c} − (${botTxt})`
      rtxt = c === 0 ? `−(${topTxt})` : `${c} − (${topTxt})`
      Rtex = c === 0 ? raw`-\left(${botTex}\right)` : raw`${n4(c)} - \left(${botTex}\right)`
      rtex = c === 0 ? raw`-\left(${topTex}\right)` : raw`${n4(c)} - \left(${topTex}\right)`
    } else {
      Rtxt = `máx{ |f(x)${menosC(c)}|, |g(x)${menosC(c)}| }`
      rtxt = `mín{ |f(x)${menosC(c)}|, |g(x)${menosC(c)}| } (0 si la región cruza el eje)`
      Rtex = raw`\max\left\{\left|f(x)${mc(c)}\right|,\ \left|${gRef}${mc(c)}\right|\right\}`
      rtex = raw`\min\left\{\left|f(x)${mc(c)}\right|,\ \left|${gRef}${mc(c)}\right|\right\}`
      if (!ordenado) avisos.push('Las curvas se cruzan en el intervalo; los radios se toman punto a punto.')
      else avisos.push('La región cruza el eje de giro; la sección es un disco de radio máx(|f − c|, |g − c|).')
    }

    pasos.push({
      titulo: 'Elegir el método',
      texto: hayHueco
        ? 'La región no toca el eje de giro, por lo que las secciones perpendiculares al eje son arandelas (discos con hueco): método de arandelas.'
        : 'La región toca el eje de giro, por lo que las secciones perpendiculares al eje son discos llenos: método de discos.',
    })
    pasos.push({
      titulo: hayHueco ? 'Radio exterior e interior' : 'Radio del disco',
      texto: '',
      tex: hayHueco ? [raw`R(x) = ${Rtex}`, raw`r(x) = ${rtex}`] : [raw`R(x) = ${Rtex}`],
    })
    integralTexto = hayHueco
      ? `V = π ∫[${a}, ${b}] ( (${Rtxt})² − (${rtxt})² ) dx`
      : `V = π ∫[${a}, ${b}] (${Rtxt})² dx`
    integralTex = hayHueco
      ? raw`V = \pi \int_{${A}}^{${B}} \left[ \left(${Rtex}\right)^{2} - \left(${rtex}\right)^{2} \right] dx`
      : raw`V = \pi \int_{${A}}^{${B}} \left(${Rtex}\right)^{2}\, dx`
    pasos.push({ titulo: 'Plantear la integral', texto: '', tex: [integralTex] })

    I = integrar(integrando, a, b)
    V = PI * I
    pasos.push({
      titulo: 'Evaluar la integral',
      texto: 'Integración numérica (Simpson adaptativo, error menor que 10⁻¹⁰).',
      tex: [raw`I \approx ${I.toFixed(6)}`, raw`V = \pi \cdot ${I.toFixed(6)} \approx ${V.toFixed(4)}\,\mathrm{u}^{3}`],
    })
  } else {
    // Eje vertical: capas cilíndricas
    if (c > a + 1e-12 && c < b - 1e-12) {
      throw new Error(
        `El eje de giro x = ${c} corta la región (${a} < ${c} < ${b}). En esta versión el eje vertical debe quedar a un lado de la región.`
      )
    }
    metodo = 'capas'
    const radio = (x) => Math.abs(x - c)
    const altura = (x) => Math.abs(fv(x) - gv(x))
    const integrando = (x) => radio(x) * altura(x)

    const radioTxt = a >= c ? `x${menosC(c)}` : `${c} − x`
    const alturaTxt = ordenado ? resta(topTxt, botTxt) : '|f(x) − g(x)|'
    const radioTex = a >= c ? raw`x${mc(c)}` : raw`${n4(c)} - x`
    const alturaTex = ordenado
      ? botTxt === '0'
        ? topTex
        : topTxt === '0'
          ? raw`-\left(${botTex}\right)`
          : raw`${topTex} - \left(${botTex}\right)`
      : raw`\left|f(x) - g(x)\right|`
    if (!ordenado) avisos.push('Las curvas se cruzan en el intervalo; la altura se toma como |f(x) − g(x)|.')

    pasos.push({
      titulo: 'Elegir el método',
      texto: 'Con eje de giro vertical y la región descrita como función de x, las franjas verticales son paralelas al eje: método de capas cilíndricas.',
    })
    pasos.push({
      titulo: 'Radio y altura de cada capa',
      texto: '',
      tex: [raw`\rho(x) = ${radioTex}`, raw`h(x) = ${alturaTex}`],
    })
    integralTexto = `V = 2π ∫[${a}, ${b}] (${radioTxt}) · (${alturaTxt}) dx`
    integralTex = raw`V = 2\pi \int_{${A}}^{${B}} \left(${radioTex}\right)\left(${alturaTex}\right)\, dx`
    pasos.push({ titulo: 'Plantear la integral', texto: '', tex: [integralTex] })

    I = integrar(integrando, a, b)
    V = 2 * PI * I
    pasos.push({
      titulo: 'Evaluar la integral',
      texto: 'Integración numérica (Simpson adaptativo, error menor que 10⁻¹⁰).',
      tex: [raw`I \approx ${I.toFixed(6)}`, raw`V = 2\pi \cdot ${I.toFixed(6)} \approx ${V.toFixed(4)}\,\mathrm{u}^{3}`],
    })
  }

    // Fórmula general del método (con símbolos, antes de sustituir valores)
  const formulaGeneral = {
    discos: {
      texto: 'Cada sección perpendicular al eje es un disco de radio R(x) y área πR(x)². Se suman los discos desde a hasta b.',
      tex: [
        raw`V = \pi \int_{a}^{b} \left[ R(x) \right]^{2} dx`,
        raw`R(x) = \text{distancia de la curva al eje de giro}`,
      ],
    },
    arandelas: {
      texto: 'Cada sección perpendicular al eje es una arandela: un disco de radio R(x) con un hueco de radio r(x). Su área es π(R² − r²).',
      tex: [
        raw`V = \pi \int_{a}^{b} \left( \left[ R(x) \right]^{2} - \left[ r(x) \right]^{2} \right) dx`,
        raw`R(x) = \text{radio exterior}, \qquad r(x) = \text{radio interior}`,
      ],
    },
    capas: {
      texto: 'Cada franja vertical, al girar, forma un cascarón cilíndrico de radio ρ(x), altura h(x) y espesor dx. Su volumen es 2π · ρ · h · dx.',
      tex: [
        raw`V = 2\pi \int_{a}^{b} \rho(x)\, h(x)\, dx`,
        raw`\rho(x) = \text{distancia de la franja al eje}, \qquad h(x) = \text{altura de la franja}`,
      ],
    },
  }[metodo]
  pasos.splice(2, 0, { titulo: 'Fórmula general del método', ...formulaGeneral })
  
  const exacto = textoExacto(V / PI)
  const fr = fraccion(V / PI)
  let exactoTex = null
  if (fr) {
    const num = fr.p === 1 ? raw`\pi` : raw`${fr.p}\pi`
    exactoTex = fr.p === 0 ? '0' : fr.q === 1 ? num : raw`\frac{${num}}{${fr.q}}`
  }
  const volumenTex = exactoTex
    ? raw`V = ${exactoTex}\,\mathrm{u}^{3} \approx ${V.toFixed(4)}\,\mathrm{u}^{3}`
    : raw`V \approx ${V.toFixed(4)}\,\mathrm{u}^{3}`

  pasos.push({
    titulo: 'Resultado',
    texto: '',
    tex: [volumenTex],
  })

  return { metodo, a, b, I, V, exacto, exactoTex, volumenTex, integralTexto, integralTex, pasos, avisos }
}