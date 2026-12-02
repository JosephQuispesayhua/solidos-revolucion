import { useState } from 'react'
import { compararMetodos } from '../utils/comparar'
import Mate from './Mate'

export default function ComparacionMetodos({ datos, resultado }) {
  const [comp, setComp] = useState(null)
  const [error, setError] = useState('')

  const comparar = () => {
    setError('')
    try {
      setComp(compararMetodos(datos, resultado))
    } catch (e) {
      setComp(null)
      setError(e.message)
    }
  }

  return (
    <section className="panel">
      <h2>Comparación de métodos</h2>
      <p className="ayuda">
        Resuelve el mismo sólido con un segundo método y verifica que ambos den el mismo volumen.
      </p>
      <button type="button" onClick={comparar}>Comparar métodos</button>

      {error && <p className="aviso error-calculo">✖ {error}</p>}

      {comp && (
        <>
          <div className="comparacion">
            {[['A', comp.A], ['B', comp.B]].map(([letra, m]) => (
              <div className="tarjeta" key={letra}>
                <h3>Método {letra}: {m.nombre}</h3>
                {m.integralTex ? (
                  <Mate bloque tex={m.integralTex} />
                ) : (
                  <pre className="eq">{m.integralTexto}</pre>
                )}
                {m.detalle && <p className="ayuda">{m.detalle}</p>}
                <p className="volumen-mini">
                  <Mate tex={String.raw`V \approx ${m.V.toFixed(4)}\,\mathrm{u}^{3}`} />
                </p>
              </div>
            ))}
          </div>

          <p className={`veredicto ${comp.coinciden ? 'ok' : 'mal'}`}>
            {comp.coinciden ? '✓ Ambos métodos coinciden' : '✗ Los métodos no coinciden'}
            {' — '}diferencia = {comp.diferencia.toExponential(2)} u³ (error relativo{' '}
            {(comp.relativa * 100).toExponential(2)} %; tolerancia {(comp.tolerancia * 100).toFixed(2)} %)
          </p>
        </>
      )}
    </section>
  )
}