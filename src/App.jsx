import { useState } from 'react'
import FormularioEntrada from './components/FormularioEntrada'
import Resultados from './components/Resultados'
import { calcularVolumen } from './utils/calculo'

export default function App() {
  const [resultado, setResultado] = useState(null)
  const [errorCalculo, setErrorCalculo] = useState('')

  const manejarDatos = (datos) => {
    setErrorCalculo('')
    if (!datos) {
      setResultado(null)
      return
    }
    try {
      setResultado(calcularVolumen(datos))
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

      <FormularioEntrada onCalcular={manejarDatos} />

      {errorCalculo && <p className="aviso error-calculo">✖ {errorCalculo}</p>}
      {resultado && <Resultados resultado={resultado} />}
    </main>
  )
}