import Mate from './Mate'
import { txOk } from '../utils/tex'
import { useState } from 'react'
import { validarDatos } from '../utils/validar'

const EJEMPLOS = {
  'Ejemplo 1 (discos)': { f: 'x^2', usarG: false, g: '', a: '0', b: '2', eje: 'x', k: '0' },
  'Ejemplo 2 (arandelas)': { f: 'x', usarG: true, g: 'x^2', a: '0', b: '1', eje: 'x', k: '0' },
  'Ejemplo 3 (capas)': { f: 'x^2', usarG: false, g: '', a: '0', b: '2', eje: 'y', k: '0' },
}

export default function FormularioEntrada({ onCalcular }) {
  const [form, setForm] = useState(EJEMPLOS['Ejemplo 1 (discos)'])
  const [errores, setErrores] = useState({})
  const [avisos, setAvisos] = useState([])

  const cambiar = (campo) => (e) => {
    const valor = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setForm({ ...form, [campo]: valor })
  }

  const cargarEjemplo = (nombre) => {
    setForm(EJEMPLOS[nombre])
    setErrores({})
    setAvisos([])
    onCalcular(null)
  }

  const enviar = (e) => {
    e.preventDefault()
    const r = validarDatos(form)
    setErrores(r.errores)
    setAvisos(r.avisos)
    onCalcular(r.ok ? r.datos : null)
  }

  const necesitaK = form.eje === 'horizontal' || form.eje === 'vertical'
  const texF = txOk(form.f)
  const texG = form.usarG ? txOk(form.g) : null

  return (
    <form className="panel" onSubmit={enviar}>
      <h2>Datos del problema</h2>

      <div className="ejemplos">
        <span>Cargar ejemplo:</span>
        {Object.keys(EJEMPLOS).map((nombre) => (
          <button type="button" key={nombre} className="secundario" onClick={() => cargarEjemplo(nombre)}>
            {nombre}
          </button>
        ))}
      </div>

      <label>
        f(x) =
        <input type="text" value={form.f} onChange={cambiar('f')} placeholder="x^2" />
        {texF && (
          <span className="previa">
            <Mate tex={`f(x) = ${texF}`} />
          </span>
        )}
        {errores.f && <span className="error">{errores.f}</span>}
      </label>

      <label className="check">
        <input type="checkbox" checked={form.usarG} onChange={cambiar('usarG')} />
        Región entre dos curvas (usar también g(x))
      </label>

      {form.usarG && (
        <label>
          g(x) =
          <input type="text" value={form.g} onChange={cambiar('g')} placeholder="x^2" />
          {texG && (
            <span className="previa">
              <Mate tex={`g(x) = ${texG}`} />
            </span>
          )}
          {errores.g && <span className="error">{errores.g}</span>}
        </label>
      )}

      <div className="fila">
        <label>
          Límite a
          <input type="text" value={form.a} onChange={cambiar('a')} />
          {errores.a && <span className="error">{errores.a}</span>}
        </label>
        <label>
          Límite b
          <input type="text" value={form.b} onChange={cambiar('b')} />
          {errores.b && <span className="error">{errores.b}</span>}
        </label>
      </div>

      <div className="fila">
        <label>
          Eje de giro
          <select value={form.eje} onChange={cambiar('eje')}>
            <option value="x">Eje x (y = 0)</option>
            <option value="y">Eje y (x = 0)</option>
            <option value="horizontal">Recta horizontal y = k</option>
            <option value="vertical">Recta vertical x = k</option>
          </select>
        </label>
        {necesitaK && (
          <label>
            Valor de k
            <input type="text" value={form.k} onChange={cambiar('k')} />
            {errores.k && <span className="error">{errores.k}</span>}
          </label>
        )}
      </div>

      <p className="ayuda">
        Escribe con la variable x. Ejemplos: <code>x^2</code>, <code>sqrt(x)</code>, <code>sin(x)</code>,{' '}
        <code>exp(x)</code>, <code>log(x)</code> (logaritmo natural). Los límites aceptan <code>pi</code>, por ejemplo{' '}
        <code>pi/2</code>.
      </p>

      {avisos.map((aviso) => (
        <p key={aviso} className="aviso">⚠ {aviso}</p>
      ))}

      <button type="submit">Calcular volumen</button>
    </form>
  )
}