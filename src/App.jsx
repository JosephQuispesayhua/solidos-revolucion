import { useState } from 'react'
import FormularioEntrada from './components/FormularioEntrada'
import Grafico2D from './components/Grafico2D'
import Visor3D from './components/Visor3D'
import Resultados from './components/Resultados'
import ComparacionMetodos from './components/ComparacionMetodos'
import DisenaObjeto from './components/DisenaObjeto'
import { calcularVolumen } from './utils/calculo'

function Vacio({ texto }) {
  return (
    <section className="panel vacio">
      <p>{texto}</p>
    </section>
  )
}

export default function App() {
  const [modo, setModo] = useState('calculadora')
  const [vista, setVista] = useState('2d')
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
    <>
      <header className="cabecera">
        <div className="interior">
          <h1>Sólidos de revolución</h1>
          <p>Calcula el volumen y visualiza el sólido generado al girar una región plana.</p>
        </div>
      </header>

      <main className="contenedor">
        <nav className="pestanas">
          <button type="button" className={modo === 'calculadora' ? 'activa' : ''} onClick={() => setModo('calculadora')}>
            Calculadora
          </button>
          <button type="button" className={modo === 'objeto' ? 'activa' : ''} onClick={() => setModo('objeto')}>
            Diseña tu objeto
          </button>
        </nav>

        {modo === 'calculadora' ? (
          <div className="dos-columnas">
            <div className="col-datos">
              <FormularioEntrada onCalcular={manejarDatos} />
              {errorCalculo && <p className="aviso error-calculo">✖ {errorCalculo}</p>}
              {resultado && <Resultados resultado={resultado} />}
              {datos && resultado && (
                <ComparacionMetodos key={JSON.stringify(datos)} datos={datos} resultado={resultado} />
              )}
            </div>

            <aside className="col-graficos">
              <nav className="pestanas">
                <button type="button" className={vista === '2d' ? 'activa' : ''} onClick={() => setVista('2d')}>
                  Región 2D
                </button>
                <button type="button" className={vista === '3d' ? 'activa' : ''} onClick={() => setVista('3d')}>
                  Sólido 3D
                </button>
              </nav>

              {vista === '2d' &&
                (datos ? (
                  <Grafico2D datos={datos} />
                ) : (
                  <Vacio texto="Pulsa «Calcular volumen» para ver la región plana." />
                ))}
              {vista === '3d' &&
                (datos && resultado ? (
                  <Visor3D datos={datos} />
                ) : (
                  <Vacio texto="El sólido 3D aparece cuando el cálculo es válido." />
                ))}
            </aside>
          </div>
        ) : (
          <DisenaObjeto />
        )}
      </main>
    </>
  )
}