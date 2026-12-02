import Mate from './Mate'
import { tx } from '../utils/tex'
import { useMemo, useState } from 'react'
import { compile } from 'mathjs'

const W = 640
const M = { izq: 54, der: 20, arr: 16, abajo: 38 }
const PH_MIN = 200
const PH_MAX = 460
const PH_AJUSTAR = 360

function pasoBonito(rango, n) {
  const bruto = rango / n
  const pot = Math.pow(10, Math.floor(Math.log10(bruto)))
  const fr = bruto / pot
  return (fr < 1.5 ? 1 : fr < 3 ? 2 : fr < 7 ? 5 : 10) * pot
}

function ticksConPaso(min, max, paso) {
  const ini = Math.ceil(min / paso - 1e-9) * paso
  const out = []
  for (let v = ini; v <= max + 1e-9; v += paso) {
    out.push(Math.abs(v) < paso * 1e-9 ? 0 : v)
  }
  return out
}

const fmt = (v) => String(Number(v.toPrecision(6)))

function construir({ f, g, a, b, eje, k }, igual) {
  try {
    const nf = compile(f)
    const ng = g ? compile(g) : null
    const N = 240
    const xs = Array.from({ length: N + 1 }, (_, i) => a + ((b - a) * i) / N)
    const fy = xs.map((x) => nf.evaluate({ x }))
    const gy = xs.map((x) => (ng ? ng.evaluate({ x }) : 0))
    if ([...fy, ...gy].some((v) => typeof v !== 'number' || !Number.isFinite(v))) return null

    const vertical = eje === 'y' || eje === 'vertical'
    const c = eje === 'x' || eje === 'y' ? 0 : k

    let xmin = Math.min(a, 0)
    let xmax = Math.max(b, 0)
    let ymin = Math.min(0, ...fy, ...gy)
    let ymax = Math.max(0, ...fy, ...gy)
    if (vertical) {
      xmin = Math.min(xmin, c)
      xmax = Math.max(xmax, c)
    } else {
      ymin = Math.min(ymin, c)
      ymax = Math.max(ymax, c)
    }
    let dx = xmax - xmin || 1
    let dy = ymax - ymin || 1
    xmin -= dx * 0.06
    xmax += dx * 0.06
    ymin -= dy * 0.08
    ymax += dy * 0.08
    dx = xmax - xmin
    dy = ymax - ymin

    const pw = W - M.izq - M.der
    let ph
    let pasoX
    let pasoY

    if (igual) {
      // Escala 1:1: la altura sigue la forma de los datos y ambos ejes usan la misma escala
      ph = Math.min(PH_MAX, Math.max(PH_MIN, (pw * dy) / dx))
      const s = Math.min(pw / dx, ph / dy)
      const xr = pw / s
      const yr = ph / s
      const cx = (xmin + xmax) / 2
      const cy = (ymin + ymax) / 2
      xmin = cx - xr / 2
      xmax = cx + xr / 2
      ymin = cy - yr / 2
      ymax = cy + yr / 2
      pasoX = pasoBonito(Math.max(xr, yr), 8)
      pasoY = pasoX
    } else {
      ph = PH_AJUSTAR
      pasoX = pasoBonito(dx, 6)
      pasoY = pasoBonito(dy, 6)
    }

    const sx = (x) => M.izq + ((x - xmin) / (xmax - xmin)) * pw
    const sy = (y) => M.arr + ph - ((y - ymin) / (ymax - ymin)) * ph
    const pts = (ys) => xs.map((x, i) => `${sx(x).toFixed(2)},${sy(ys[i]).toFixed(2)}`)

    const top = fy.map((v, i) => Math.max(v, gy[i]))
    const bot = fy.map((v, i) => Math.min(v, gy[i]))

    return {
      pw,
      ph,
      H: ph + M.arr + M.abajo,
      region: [...pts(top), ...pts(bot).reverse()].join(' '),
      ptsF: pts(fy).join(' '),
      ptsG: ng ? pts(gy).join(' ') : null,
      eje: vertical
        ? { x1: sx(c), y1: M.arr, x2: sx(c), y2: M.arr + ph }
        : { x1: M.izq, y1: sy(c), x2: M.izq + pw, y2: sy(c) },
      xt: ticksConPaso(xmin, xmax, pasoX).map((v) => ({ v, p: sx(v) })),
      yt: ticksConPaso(ymin, ymax, pasoY).map((v) => ({ v, p: sy(v) })),
      x0: sx(0),
      y0: sy(0),
    }
  } catch {
    return null
  }
}

export default function Grafico2D({ datos }) {
  const [igual, setIgual] = useState(true)
  const gr = useMemo(() => construir(datos, igual), [datos, igual])
  if (!gr) return null

  const { f, g, eje, k } = datos
  const nombreEje =
    eje === 'x' ? 'eje x (y = 0)' : eje === 'y' ? 'eje y (x = 0)' : eje === 'horizontal' ? `y = ${k}` : `x = ${k}`

  return (
    <section className="panel">
      <h2>Región plana (2D)</h2>

      <div className="controles3d">
        <button
          type="button"
          className={igual ? '' : 'secundario'}
          onClick={() => setIgual(true)}
        >
          Escala 1:1
        </button>
        <button
          type="button"
          className={igual ? 'secundario' : ''}
          onClick={() => setIgual(false)}
        >
          Ajustar
        </button>
        <span className="ayuda">
          {igual ? 'Los cuadros son cuadrados (misma escala en x e y).' : 'Escala distinta en cada eje.'}
        </span>
      </div>

      <svg viewBox={`0 0 ${W} ${gr.H}`} className="grafico" role="img" aria-label="Región plana y eje de giro">
        <rect x={M.izq} y={M.arr} width={gr.pw} height={gr.ph} fill="#ffffff" stroke="	#d9ccb4" />

        {gr.xt.map((t) => (
          <g key={`x${t.v}`}>
            <line x1={t.p} y1={M.arr} x2={t.p} y2={M.arr + gr.ph} stroke="#efe7d6" />
            <text x={t.p} y={M.arr + gr.ph + 16} textAnchor="middle" fontSize="11" fill="#4b5563">
              {fmt(t.v)}
            </text>
          </g>
        ))}
        {gr.yt.map((t) => (
          <g key={`y${t.v}`}>
            <line x1={M.izq} y1={t.p} x2={M.izq + gr.pw} y2={t.p} stroke="#eef0f3" />
            <text x={M.izq - 6} y={t.p + 4} textAnchor="end" fontSize="11" fill="#4b5563">
              {fmt(t.v)}
            </text>
          </g>
        ))}

        <line x1={M.izq} y1={gr.y0} x2={M.izq + gr.pw} y2={gr.y0} stroke="#6b7280" strokeWidth="1.2" />
        <line x1={gr.x0} y1={M.arr} x2={gr.x0} y2={M.arr + gr.ph} stroke="#6b7280" strokeWidth="1.2" />
        <text x={M.izq + gr.pw - 4} y={M.arr + gr.ph + 32} textAnchor="end" fontSize="12" fill="#374151">x</text>
        <text x={14} y={M.arr + 10} fontSize="12" fill="#374151">y</text>

        <polygon points={gr.region} fill="rgba(123, 30, 46, 0.18)" stroke="none" />
        {gr.ptsG && <polyline points={gr.ptsG} fill="none" stroke="#16a34a" strokeWidth="2.2" />}
        <polyline points={gr.ptsF} fill="none" stroke="#7b1e2e" strokeWidth="2.2" />

        <line
          x1={gr.eje.x1} y1={gr.eje.y1} x2={gr.eje.x2} y2={gr.eje.y2}
          stroke="#dc2626" strokeWidth="2" strokeDasharray="7 5"
        />
      </svg>

            <div className="leyenda">
        <span><i className="muestra" style={{ background: 'rgba(123,30,46,.3)' }} /> Región</span>
        <span>
          <i className="muestra" style={{ background: '#7b1e2e' }} />
          <Mate tex={`f(x) = ${tx(f)}`} />
        </span>
        {g && (
          <span>
            <i className="muestra" style={{ background: '#4a6b3a' }} />
            <Mate tex={`g(x) = ${tx(g)}`} />
          </span>
        )}
        <span><i className="muestra" style={{ background: '#c2851a' }} /> Eje de giro: {nombreEje}</span>
      </div>
    </section>
  )
}