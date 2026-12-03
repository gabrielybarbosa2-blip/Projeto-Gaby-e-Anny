
import { useState } from 'react'
import { validarConsulta } from '../utils/consultas.js'

const formularioInicial = {
  paciente: '',
  profissional: '',
  especialidade: '',
  data: '',
  horario: '',
  modalidade: 'Online',
}

function FormularioConsulta({
  consulta,
  aoSalvar,
  aoCancelar,
  salvando = false,
  onCadastrar,
  consultaEditando,
  onSalvarEdicao,
  onCancelarEdicao,
}) {
  const consultaAtual = consulta ?? consultaEditando
  const editando = Boolean(consultaAtual)

  const [formulario, setFormulario] = useState(() => ({
    ...formularioInicial,
    ...(consultaAtual || {}),
  }))

  const [erro, setErro] = useState('')

  function atualizarCampo(evento) {
    const { name, value } = evento.target

    setFormulario((atual) => ({
      ...atual,
      [name]: value,
    }))
  }

  async function enviarFormulario(evento) {
    evento.preventDefault()

    try {
      validarConsulta(formulario)

      const dadosConsulta = {
        ...formulario,
        status: consultaAtual?.status || 'Aguardando',
      }

      if (editando) {
        if (onSalvarEdicao) {
          await onSalvarEdicao({
            ...consultaAtual,
            ...dadosConsulta,
          })
        } else if (aoSalvar) {
          await aoSalvar(dadosConsulta)
        }
      } else if (onCadastrar) {
        await onCadastrar({
          ...formulario,
          status: 'Agendada',
        })
      } else if (aoSalvar) {
        await aoSalvar(dadosConsulta)
      }

      setErro('')

      if (!editando) {
        setFormulario({ ...formularioInicial })
      }
    } catch (erroValidacao) {
      setErro(
        erroValidacao.message ||
          'Não foi possível salvar a consulta.'
      )
    }
  }

  function cancelarEdicao() {
    setFormulario({ ...formularioInicial })
    setErro('')

    if (onCancelarEdicao) {
      onCancelarEdicao()
    } else if (aoCancelar) {
      aoCancelar()
    }
  }

  return (
    <form className="form-consulta" onSubmit={enviarFormulario}>
      <div className="titulo-formulario">
        <span className="subtitulo">
          {editando ? 'EDITANDO AGENDAMENTO' : 'NOVO AGENDAMENTO'}
        </span>

        <h2>
          {editando ? 'Editar consulta ♡' : 'Cadastrar consulta ♡'}
        </h2>

        <p>
          {editando
            ? 'Altere os dados e salve suas modificações.'
            : 'Preencha os dados para organizar sua consulta.'}
        </p>
      </div>

      <div className="campos-formulario">
        <label>
          Nome do paciente
          <input
            name="paciente"
            value={formulario.paciente}
            onChange={atualizarCampo}
            placeholder="Ex.: Mariana Oliveira"
            required
          />
        </label>

        <label>
          Nome do profissional
          <input
            name="profissional"
            value={formulario.profissional}
            onChange={atualizarCampo}
            placeholder="Ex.: Dra. Ana Souza"
            required
          />
        </label>

        <label>
          Especialidade
          <select
            name="especialidade"
            value={formulario.especialidade}
            onChange={atualizarCampo}
            required
          >
            <option value="">Selecione</option>
            <option value="Psicologia">Psicologia</option>
            <option value="Nutrição">Nutrição</option>
          </select>
        </label>

        <label>
          Data
          <input
            type="date"
            name="data"
            value={formulario.data}
            onChange={atualizarCampo}
            required
          />
        </label>

        <label>
          Horário
          <input
            type="time"
            name="horario"
            value={formulario.horario}
            onChange={atualizarCampo}
            required
          />
        </label>

        <label>
          Modalidade
          <select
            name="modalidade"
            value={formulario.modalidade}
            onChange={atualizarCampo}
          >
            <option value="Online">Online</option>
            <option value="Presencial">Presencial</option>
          </select>
        </label>
      </div>

      {erro && (
        <p className="erro-formulario" role="alert">
          {erro}
        </p>
      )}

      <div className="acoes-formulario">
        <button
          className="botao-principal"
          type="submit"
          disabled={salvando}
        >
          {salvando
            ? 'Salvando...'
            : editando
              ? 'Salvar alterações ♡'
              : 'Cadastrar consulta ♡'}
        </button>

        {editando && (
          <button
            className="botao-cancelar"
            type="button"
            onClick={cancelarEdicao}
            disabled={salvando}
          >
            Cancelar
          </button>
        )}
      </div>
    </form>
  )
}

export default FormularioConsulta
