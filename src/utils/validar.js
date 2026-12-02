import { compile, evaluate } from 'mathjs'

function numero(texto, nombre) {
  const t = String(texto).trim()
  if (!t) throw new Error(`${nombre} no puede estar vacío.`)
  let v
  try {
    v = evaluate(t)
  } catch {
    throw new Error(`${nombre} no es una expresión válida.`)
  }
  if (typeof v !== 'number' || !Number.isFinite(v)) {
    throw new Error(`${nombre} debe ser un número real.`)
  }
  return v
}

function compilarFuncion(texto, nombre) {
  const t = texto.trim()
  if (!t) throw new Error(`${nombre}(x) no puede estar vacía.`)
  try {
    return compile(t)
  } catch (e) {
    throw new Error(`No se pudo interpretar ${nombre}(x): ${e.message}`)
  }
}

function evaluarEn(nodo, x, nombre) {
  let y
  try {
    y = nodo.evaluate({ x })
  } catch (e) {
    throw new Error(`${nombre}(x): solo puede usar la variable x (${e.message}).`)
  }
  if (typeof y !== 'number' || !Number.isFinite(y)) {
    throw new Error(
      `${nombre}(x) no es un número real finito en x = ${Number(x.toFixed(4))}.`
    )
  }
  return y
}

export function validarDatos(form) {
  const errores = {}
  const avisos = []
  let a, b
  let k = 0
  let nodoF = null
  let nodoG = null

  try { a = numero(form.a, 'El límite a') } catch (e) { errores.a = e.message }
  try { b = numero(form.b, 'El límite b') } catch (e) { errores.b = e.message }
  if (a !== undefined && b !== undefined && a >= b) errores.b = 'Debe cumplirse a < b.'

  try { nodoF = compilarFuncion(form.f, 'f') } catch (e) { errores.f = e.message }
  if (form.usarG) {
    try { nodoG = compilarFuncion(form.g, 'g') } catch (e) { errores.g = e.message }
  }

  if (form.eje === 'horizontal' || form.eje === 'vertical') {
    try { k = numero(form.k, 'El valor de k') } catch (e) { errores.k = e.message }
  }

  if (a !== undefined && b !== undefined && !errores.a && !errores.b) {
    const N = 40
    const xs = Array.from({ length: N + 1 }, (_, i) => a + ((b - a) * i) / N)

    if (nodoF && !errores.f) {
      try { xs.forEach((x) => evaluarEn(nodoF, x, 'f')) } catch (e) { errores.f = e.message }
    }
    if (nodoG && !errores.g) {
      try { xs.forEach((x) => evaluarEn(nodoG, x, 'g')) } catch (e) { errores.g = e.message }
    }

    if (nodoF && nodoG && !errores.f && !errores.g) {
      const mal = xs.some((x) => evaluarEn(nodoG, x, 'g') > evaluarEn(nodoF, x, 'f') + 1e-9)
      if (mal) {
        avisos.push(
          'En parte del intervalo g(x) es mayor que f(x). Se espera f(x) ≥ g(x); revisa el orden o si las curvas se cruzan.'
        )
      }
    }
    if (nodoF && !nodoG && !errores.f) {
      if (xs.some((x) => evaluarEn(nodoF, x, 'f') < 0)) {
        avisos.push('f(x) toma valores negativos en el intervalo: parte de la región queda debajo del eje x.')
      }
    }
  }

  const ok = Object.keys(errores).length === 0
  const datos = ok
    ? {
        f: form.f.trim(),
        g: form.usarG ? form.g.trim() : null,
        a,
        b,
        eje: form.eje,
        k,
      }
    : null

  return { ok, errores, avisos, datos }
}