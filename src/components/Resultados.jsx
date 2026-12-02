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
        V ≈ {resultado.V.toFixed(4)} u³
        {resultado.exacto && <span className="exacto"> = {resultado.exacto}</span>}
      </p>

      <h3>Procedimiento</h3>
      <ol className="pasos">
        {resultado.pasos.map((paso) => (
          <li key={paso.titulo}>
            <strong>{paso.titulo}</strong>
            <pre className="paso-texto">{paso.texto}</pre>
          </li>
        ))}
      </ol>
    </section>
  )
}