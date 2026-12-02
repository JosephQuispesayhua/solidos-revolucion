import Mate from './Mate'
import { n4 } from '../utils/tex'
import { useMemo, useState } from 'react'
import { compile } from 'mathjs'
import { integrar } from '../utils/calculo'
import { PLANTILLAS, valoresIniciales } from '../utils/plantillas'
import Visor3D from './Visor3D'

export default function DisenaObjeto() {
  const [clave, setClave] = useState('vaso')
  const [valores, setValores] = useState(valoresIniciales('vaso'))
  const [error, setError] = useState('')
  const [calculo, setCalculo] = useState(null)
  const [nivel, setNivel] = useState('')

  const plantilla = PLANTILLAS[clave]

  const cambiarPlantilla = (e) => {
    const nueva = e.target.value
    setClave(nueva)
    setValores(valoresIniciales(nueva))
    setError('')
    setCalculo(null)
  }

  const cambiarValor = (id) => (e) => setValores({ ...valores, [id]: e.target.value })

  const calcular = (e) => {
    e.preventDefault()
    const p = {}
    for (const par of plantilla.params) {
      const texto = valores[par.id].trim()
      const v = Number(texto)
      if (texto === '' || !Number.isFinite(v) || v <= 0) {
        setError(`"${par.etiqueta}" debe ser un número mayor que 0 (usa punto decimal).`)
        setCalculo(null)
        return
      }
      p[par.id] = v
    }
    const mensaje = plantilla.validar ? plantilla.validar(p) : null
    if (mensaje) {
      setError(mensaje)
      setCalculo(null)
      return
    }
    try {
      const obj = plantilla.construir(p)
      const nodo = compile(obj.expr)
      const radio = (y) => {
        const v = nodo.evaluate({ x: y })
        if (typeof v !== 'number' || !Number.isFinite(v)) throw new Error('El perfil del objeto no es válido.')
        return v
      }
      const V = Math.PI * integrar((y) => radio(y) ** 2, 0, obj.H)
      setCalculo({ ...obj, V, relativo: Math.abs(V - obj.exacto) / obj.exacto })
      setNivel(String(obj.H / 2))
      setError('')
    } catch (err) {
      setError(err.message)
      setCalculo(null)
    }
  }

  const datosVisor = useMemo(
    () => (calculo ? { f: calculo.expr, g: null, a: 0, b: calculo.H, eje: 'x', k: 0 } : null),
    [calculo]
  )

  const volNivel = useMemo(() => {
    if (!calculo) return null
    const h = Number(nivel)
    if (nivel.trim() === '' || !Number.isFinite(h) || h < 0 || h > calculo.H) return null
    const nodo = compile(calculo.expr)
    return Math.PI * integrar((y) => nodo.evaluate({ x: y }) ** 2, 0, h)
  }, [calculo, nivel])

    return (
    <div className="dos-columnas">
      <div className="col-datos">
        <form className="panel" onSubmit={calcular}>
          <h2>Diseña tu objeto</h2>
          <label>
            Plantilla
            <select value={clave} onChange={cambiarPlantilla}>
              {Object.entries(PLANTILLAS).map(([k, pl]) => (
                <option key={k} value={k}>{pl.nombre}</option>
              ))}
            </select>
          </label>

          {plantilla.params.map((par) => (
            <label key={par.id}>
              {par.etiqueta}
              <input type="text" value={valores[par.id]} onChange={cambiarValor(par.id)} />
            </label>
          ))}

          {error && <p className="aviso error-calculo">✖ {error}</p>}
          <button type="submit">Calcular objeto</button>
        </form>

        {calculo && (
          <section className="panel">
            <h2>Resultado</h2>
            <p className="volumen">
              <Mate
                tex={String.raw`V \approx ${calculo.V.toFixed(2)}\,\mathrm{cm}^{3} = ${(calculo.V / 1000).toFixed(4)}\,\mathrm{L}`}
              />
            </p>
            {calculo.tex ? (
              <>
                <Mate bloque tex={`r(y) = ${calculo.tex}`} />
                <Mate
                  bloque
                  tex={String.raw`V = \pi \int_{0}^{${n4(calculo.H)}} \left[r(y)\right]^{2} dy`}
                />
              </>
            ) : (
              <pre className="eq">{`r(y) = ${calculo.expr}\nV = π ∫[0, ${calculo.H}] [r(y)]² dy`}</pre>
            )}
            <p>
              Verificación con {calculo.formula}: {calculo.exacto.toFixed(2)} cm³ (error relativo{' '}
              {(calculo.relativo * 100).toExponential(2)} %).
            </p>

            <label>
              Nivel de llenado (cm)
              <input type="text" value={nivel} onChange={(e) => setNivel(e.target.value)} />
            </label>
            {volNivel !== null ? (
              <p>
                Volumen hasta ese nivel: <strong>{volNivel.toFixed(2)} cm³</strong> ({(volNivel / 1000).toFixed(4)} L,{' '}
                {((volNivel / calculo.V) * 100).toFixed(1)} % de la capacidad).
              </p>
            ) : (
              <p className="ayuda">Ingresa un nivel entre 0 y {calculo.H} cm.</p>
            )}
          </section>
        )}
      </div>

      <aside className="col-graficos">
        {calculo ? (
          <Visor3D datos={datosVisor} pararse titulo="Vista 3D del objeto (volumen interior)" />
        ) : (
          <section className="panel vacio">
            <p>Pulsa «Calcular objeto» para ver el objeto en 3D.</p>
          </section>
        )}
      </aside>
    </div>
  )
}