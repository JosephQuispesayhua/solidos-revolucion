import { compile } from 'mathjs'

// Devuelve el perfil cerrado (rho = distancia al eje, axial = posición a lo largo del eje)
export function construirPerfil({ f, g, a, b, eje, k }, N = 200) {
  const nf = compile(f)
  const ng = g ? compile(g) : null
  const xs = Array.from({ length: N + 1 }, (_, i) => a + ((b - a) * i) / N)
  const fy = xs.map((x) => nf.evaluate({ x }))
  const gy = xs.map((x) => (ng ? ng.evaluate({ x }) : 0))

  const vertical = eje === 'y' || eje === 'vertical'
  const c = eje === 'x' || eje === 'y' ? 0 : k

  const top = fy.map((v, i) => Math.max(v, gy[i]))
  const bot = fy.map((v, i) => Math.min(v, gy[i]))

  let exterior
  let interior
  if (!vertical) {
    // Eje horizontal: rho = radios de discos/arandelas, axial = x
    const radios = (i) => {
      const t = top[i] - c
      const bt = bot[i] - c
      const R = Math.max(Math.abs(t), Math.abs(bt))
      const r = t * bt > 0 ? Math.min(Math.abs(t), Math.abs(bt)) : 0
      return [R, r]
    }
    exterior = xs.map((x, i) => [radios(i)[0], x])
    interior = xs.map((x, i) => [radios(i)[1], x])
  } else {
    // Eje vertical: rho = |x - c| (capas), axial = y
    exterior = xs.map((x, i) => [Math.abs(x - c), top[i]])
    interior = xs.map((x, i) => [Math.abs(x - c), bot[i]])
  }

  return { puntos: [...exterior, ...interior.reverse()], vertical }
}