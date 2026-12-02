import Mate from './Mate'

const NOMBRES = { discos: 'Discos', arandelas: 'Arandelas', capas: 'Capas cilíndricas' }

export default function Resultados({ resultado }) {
  return (
    <section className="panel">
      <h2>
        Resultado <span className="etiqueta">Método: {NOMBRES[resultado.metodo]}</span>
      </h2>

      {resultado.avisos.map((aviso) => (
        <p key={aviso} className="aviso">⚠ {aviso}</p>
      ))}

      <p className="volumen">
        <Mate tex={resultado.volumenTex} />
      </p>

      <h3>Procedimiento</h3>
      <ol className="pasos">
        {resultado.pasos.map((paso) => (
          <li key={paso.titulo}>
            <strong>{paso.titulo}</strong>
            {paso.texto && <p className="paso-desc">{paso.texto}</p>}
            {paso.tex && paso.tex.map((linea, i) => <Mate key={i} bloque tex={linea} />)}
          </li>
        ))}
      </ol>
    </section>
  )
}