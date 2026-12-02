import { useState } from 'react'
import FormularioEntrada from './components/FormularioEntrada'

export default function App() {
  const [datos, setDatos] = useState(null)

  return (
    <main className="contenedor">
      <header>
        <h1>Sólidos de revolución</h1>
        <p>Calcula el volumen y visualiza el sólido generado al girar una región plana.</p>
      </header>

      <FormularioEntrada onCalcular={setDatos} />

      {datos && (
        <section className="panel">
          <h2>Datos validados (provisional)</h2>
          <pre>{JSON.stringify(datos, null, 2)}</pre>
        </section>
      )}
    </main>
  )
}