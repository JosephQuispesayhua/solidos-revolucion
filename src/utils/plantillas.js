import { n4 } from './tex'
export const PLANTILLAS = {
  vaso: {
    nombre: 'Vaso (tronco de cono)',
    params: [
      { id: 'H', etiqueta: 'Altura (cm)', valor: 10 },
      { id: 'r1', etiqueta: 'Radio de la base (cm)', valor: 2 },
      { id: 'r2', etiqueta: 'Radio del borde (cm)', valor: 4 },
    ],
    construir: (p) => ({
      expr: `${p.r1} + (${p.r2} - ${p.r1}) * x / ${p.H}`,
      H: p.H,
      tex: String.raw`${n4(p.r1)} + \frac{${n4(p.r2)} - ${n4(p.r1)}}{${n4(p.H)}}\, y`,
      exacto: ((Math.PI * p.H) / 3) * (p.r1 ** 2 + p.r1 * p.r2 + p.r2 ** 2),
      formula: 'la fórmula del tronco de cono πh/3 · (R² + R·r + r²)',
    }),
  },

  copa: {
    nombre: 'Copa (cuenco semiesférico)',
    params: [{ id: 'R', etiqueta: 'Radio del cuenco (cm)', valor: 4 }],
    construir: (p) => ({
      expr: `sqrt(max(0, ${p.R}^2 - (${p.R} - x)^2))`,
      H: p.R,
      tex: String.raw`\sqrt{${n4(p.R)}^{2} - \left(${n4(p.R)} - y\right)^{2}}`,
      exacto: (2 * Math.PI * p.R ** 3) / 3,
      formula: 'la fórmula de la semiesfera 2πR³/3',
    }),
  },

  botella: {
    nombre: 'Botella (cuerpo, hombro y cuello)',
    params: [
      { id: 'H', etiqueta: 'Altura total (cm)', valor: 30 },
      { id: 'rb', etiqueta: 'Radio del cuerpo (cm)', valor: 3.5 },
      { id: 'h1', etiqueta: 'Altura donde termina el cuerpo (cm)', valor: 18 },
      { id: 'h2', etiqueta: 'Altura donde termina el hombro (cm)', valor: 22 },
      { id: 'rn', etiqueta: 'Radio del cuello (cm)', valor: 1.5 },
    ],
    validar: (p) =>
      p.h1 < p.h2 && p.h2 < p.H ? null : 'Debe cumplirse: fin del cuerpo < fin del hombro < altura total.',
    construir: (p) => ({
      expr: `x < ${p.h1} ? ${p.rb} : (x < ${p.h2} ? ${p.rb} + (${p.rn} - ${p.rb}) * (x - ${p.h1}) / (${p.h2} - ${p.h1}) : ${p.rn})`,
      H: p.H,
      exacto:
        Math.PI * p.rb ** 2 * p.h1 +
        ((Math.PI * (p.h2 - p.h1)) / 3) * (p.rb ** 2 + p.rb * p.rn + p.rn ** 2) +
        Math.PI * p.rn ** 2 * (p.H - p.h2),
      formula: 'la suma de cilindro + tronco de cono + cilindro',
    }),
  },
}

export const valoresIniciales = (clave) =>
  Object.fromEntries(PLANTILLAS[clave].params.map((par) => [par.id, String(par.valor)]))