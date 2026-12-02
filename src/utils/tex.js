import { parse } from 'mathjs'

export const raw = String.raw

// Número redondeado a 4 decimales, sin ceros sobrantes
export const n4 = (v) => String(Number(Number(v).toFixed(4)))

// " − c" o " + c" para restar la constante c (vacío si c = 0)
export const mc = (c) => (c === 0 ? '' : c < 0 ? ` + ${n4(-c)}` : ` - ${n4(c)}`)

// Convierte una expresión de texto (x^2, sqrt(x)/2...) a LaTeX; devuelve null si no es válida
export function txOk(expr) {
  const t = String(expr ?? '').trim()
  if (!t) return null
  try {
    return parse(t).toTex({ parenthesis: 'keep' })
  } catch {
    return null
  }
}

// Igual que txOk, pero si falla devuelve el texto plano
export function tx(expr) {
  return txOk(expr) ?? raw`\text{${String(expr).replace(/[\\{}$&#^_%~]/g, ' ')}}`
}