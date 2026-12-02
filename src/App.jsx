import { useState } from 'react'
import FormularioEntrada from './components/FormularioEntrada'
import Grafico2D from './components/Grafico2D'
import Visor3D from './components/Visor3D'
import Resultados from './components/Resultados'
import ComparacionMetodos from './components/ComparacionMetodos'
import DisenaObjeto from './components/DisenaObjeto'
import { calcularVolumen } from './utils/calculo'

export default function App() {
  const [modo, setModo] = useState('calculadora')
  const [datos, setDatos] = useState(null)
  const [resultado, setResultado] = useState(null)
  const [errorCalculo, setErrorCalculo] = useState('')

  const manejarDatos = (nuevos) => {
    setDatos(nuevos)
    setErrorCalculo('')
    if (!nuevos) {
      setResultado(null)
      return
    }
    try {
      setResultado(calcularVolumen(nuevos))
    } catch (e) {
      setResultado(null)
      setErrorCalculo(e.message)
    }
  }

  return (
    <main className="contenedor">
      <header>
        <h1>Sólidos de revolución</h1>
        <p>Calcula el volumen y visualiza el sólido generado al girar una región plana.</p>
      </header>

      <nav className="pestanas">
        <button
          type="button"
          className={modo === 'calculadora' ? 'activa' : ''}
          onClick={() => setModo('calculadora')}
        >
          Calculadora
        </button>
        <button
          type="button"
          className={modo === 'objeto' ? 'activa' : ''}
          onClick={() => setModo('objeto')}
        >
          Diseña tu objeto
        </button>
      </nav>

      {modo === 'calculadora' ? (
        <>
          <FormularioEntrada onCalcular={manejarDatos} />
          {errorCalculo && <p className="aviso error-calculo">✖ {errorCalculo}</p>}
          {datos && <Grafico2D datos={datos} />}
          {datos && resultado && <Visor3D datos={datos} />}
          {resultado && <Resultados resultado={resultado} />}
          {datos && resultado && (
            <ComparacionMetodos key={JSON.stringify(datos)} datos={datos} resultado={resultado} />
          )}
        </>
      ) : (
        <DisenaObjeto />
      )}
    </main>
  )
}