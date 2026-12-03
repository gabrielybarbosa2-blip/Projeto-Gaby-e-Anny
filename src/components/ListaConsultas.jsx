
function ListaConsultas({
  consultas,
  carregando,
  erro,
  aoEditar,
  aoExcluir,
  tentarNovamente,
}) {
  if (carregando) {
    return <p className="estado-lista">Carregando consultas...</p>
  }

  if (erro) {
    return (
      <div className="estado-lista">
        <p>{erro}</p>
        <button className="botao-secundario" onClick={tentarNovamente}>
          Tentar novamente
        </button>
      </div>
    )
  }

  if (consultas.length === 0) {
    return (
      <p className="estado-lista">
        Nenhuma consulta encontrada. Cadastre uma nova consulta ou altere a busca.
      </p>
    )
  }

  return (
    <div className="lista-consultas">
      {consultas.map((consulta) => (
        <article className="consulta-card" key={consulta.id}>
          <div className="consulta-informacoes">
            <h3>{consulta.paciente}</h3>
            <p>
              <strong>Profissional:</strong> {consulta.profissional}
            </p>
            <p>
              <strong>Especialidade:</strong> {consulta.especialidade}
            </p>
            <p>
              <strong>Data:</strong> {consulta.data} · {consulta.horario}
            </p>
            <p>
              <strong>Modalidade:</strong> {consulta.modalidade}
            </p>
            <span
              className={`status status-${String(consulta.status || '')
                .toLowerCase()
                .replace(/\s+/g, '-')}`}
            >
              {consulta.status}
            </span>
          </div>

          <div className="consulta-acoes">
            <button
              type="button"
              className="botao-secundario"
              onClick={() => aoEditar(consulta)}
            >
              Editar
            </button>
            <button
              type="button"
              className="botao-excluir"
              onClick={() => aoExcluir(consulta)}
            >
              Excluir
            </button>
          </div>
        </article>
      ))}
    </div>
  )
}

export default ListaConsultas
