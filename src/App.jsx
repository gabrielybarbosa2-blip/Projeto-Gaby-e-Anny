
import { useCallback, useEffect, useMemo, useState } from 'react'
import './App.css'
import FormularioConsulta from './components/FormularioConsulta.jsx'
import ListaConsultas from './components/ListaConsultas.jsx'
import {
  atualizarConsulta,
  criarConsulta,
  listarConsultas,
  removerConsulta,
} from './api.js'
import { filtrarConsultas } from './utils/consultas.js'

function App() {
  const [consultas, setConsultas] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [busca, setBusca] = useState('')
  const [consultaEditando, setConsultaEditando] = useState(null)

  const carregarConsultas = useCallback(async (signal) => {
    try {
      const dados = await listarConsultas(signal)
      setConsultas(dados)
      setErro('')
    } catch (e) {
      if (e.name !== 'AbortError') {
        setErro(e.message || 'Não foi possível carregar as consultas.')
      }
    } finally {
      if (!signal?.aborted) {
        setCarregando(false)
      }
    }
  }, [])

   useEffect(() => {
    const controlador = new AbortController()

    queueMicrotask(() => {
      if (!controlador.signal.aborted) {
        carregarConsultas(controlador.signal)
      }
    })

    return () => controlador.abort()
  }, [carregarConsultas])

  const consultasFiltradas = useMemo(
    () => filtrarConsultas(consultas, busca),
    [consultas, busca]
  )

  async function salvarConsulta(dados) {
    setSalvando(true)
    setErro('')
    setMensagem('')

    try {
      if (consultaEditando) {
        const atualizada = await atualizarConsulta(
          consultaEditando.id,
          dados
        )

        setConsultas((atuais) =>
          atuais.map((consulta) =>
            String(consulta.id) === String(consultaEditando.id)
              ? atualizada
              : consulta
          )
        )

        setMensagem('Consulta atualizada com sucesso.')
        setConsultaEditando(null)
      } else {
        const nova = await criarConsulta(dados)
        setConsultas((atuais) => [nova, ...atuais])
        setMensagem('Consulta cadastrada com sucesso.')
      }
    } catch (e) {
      setErro(e.message || 'Não foi possível salvar a consulta.')
    } finally {
      setSalvando(false)
    }
  }

  async function excluirConsulta(consulta) {
    const confirmar = window.confirm(
      `Deseja excluir a consulta de ${consulta.paciente}?`
    )

    if (!confirmar) return

    const anteriores = consultas

    setConsultas((atuais) =>
      atuais.filter(
        (item) => String(item.id) !== String(consulta.id)
      )
    )

    setMensagem('')
    setErro('')

    try {
      await removerConsulta(consulta.id)
      setMensagem('Consulta excluída com sucesso.')

      if (String(consultaEditando?.id) === String(consulta.id)) {
        setConsultaEditando(null)
      }
    } catch (e) {
      setConsultas(anteriores)
      setErro(
        e.message ||
          'Não foi possível excluir a consulta. A lista foi restaurada.'
      )
    }
  }

  const hoje = new Date()
  const dataHoje = [
    hoje.getFullYear(),
    String(hoje.getMonth() + 1).padStart(2, '0'),
    String(hoje.getDate()).padStart(2, '0'),
  ].join('-')

  const totalHoje = consultas.filter(
    (consulta) => consulta.data === dataHoje
  ).length

  const confirmadas = consultas.filter(
    (consulta) => consulta.status === 'Confirmada'
  ).length

  const pendentes = consultas.filter(
    (consulta) => consulta.status === 'Aguardando'
  ).length

  return (
    <div className="aplicacao">
      <aside className="barra-lateral">
        <div className="marca">
          <div className="marca-icone">
            m<span>+</span>
          </div>
          <div>
            <strong>MenteSã</strong>
            <small>GESTÃO CLÍNICA</small>
          </div>
        </div>

        <div className="menu-titulo">MENU PRINCIPAL</div>

        <nav className="menu">
          <a href="#inicio" className="menu-item menu-ativo">
            <span>▦</span> Visão geral
          </a>
          <a href="#consultas" className="menu-item">
            <span>▤</span> Consultas
          </a>
          <a href="#formulario" className="menu-item">
            <span>＋</span> Novo agendamento
          </a>
        </nav>

        <div className="lateral-ajuda">
          <div className="ajuda-icone">♡</div>
          <strong>Cuidar começa com organização.</strong>
          <p>
            Uma rotina mais leve para profissionais e pacientes.
          </p>
        </div>

        <div className="perfil">
          <div className="perfil-avatar">GS</div>
          <div>
            <strong>Gestão MenteSã</strong>
            <small>Administrador</small>
          </div>
          <span className="perfil-pontos">•••</span>
        </div>
      </aside>

      <main className="conteudo" id="inicio">
        <header className="topo">
          <div className="caminho">
            Início <span>/</span> <strong>Visão geral</strong>
          </div>

          <div className="topo-direita">
            <span className="sinal-online">
              <i /> Sistema de demonstração
            </span>
            <div className="topo-avatar">GS</div>
          </div>
        </header>

        <section className="boas-vindas">
          <div>
            <span className="etiqueta">
              GESTÃO DE ATENDIMENTOS
            </span>
            <h1>
              Olá, seja bem-vinda! <span>✦</span>
            </h1>
            <p>
              Organize os atendimentos e acompanhe a agenda da
              clínica em um só lugar.
            </p>
          </div>

          <a
            className="botao-principal link-botao"
            href="#formulario"
          >
            ＋ Nova consulta
          </a>
        </section>

        <section
          className="indicadores"
          aria-label="Resumo das consultas"
        >
          <article className="indicador">
            <div className="indicador-topo">
              <span>Total de consultas</span>
              <span className="indicador-icone roxo">▤</span>
            </div>
            <strong>{consultas.length}</strong>
            <small>Consultas cadastradas</small>
          </article>

          <article className="indicador">
            <div className="indicador-topo">
              <span>Confirmadas</span>
              <span className="indicador-icone verde">✓</span>
            </div>
            <strong>{confirmadas}</strong>
            <small>Atendimentos confirmados</small>
          </article>

          <article className="indicador">
            <div className="indicador-topo">
              <span>Aguardando</span>
              <span className="indicador-icone amarelo">◷</span>
            </div>
            <strong>{pendentes}</strong>
            <small>Precisam de confirmação</small>
          </article>

          <article className="indicador">
            <div className="indicador-topo">
              <span>Consultas de hoje</span>
              <span className="indicador-icone azul">⌑</span>
            </div>
            <strong>{totalHoje}</strong>
            <small>Na agenda de hoje</small>
          </article>
        </section>

        {mensagem && (
          <div className="aviso aviso-sucesso" role="status">
            <span>✓</span>
            {mensagem}
            <button
              onClick={() => setMensagem('')}
              aria-label="Fechar mensagem"
            >
              ×
            </button>
          </div>
        )}

        {erro && (
          <div className="aviso aviso-erro" role="alert">
            <span>!</span>
            {erro}
            <button
              onClick={() => setErro('')}
              aria-label="Fechar erro"
            >
              ×
            </button>
          </div>
        )}

        <section className="painel" id="consultas">
          <div className="painel-cabecalho">
            <div>
              <span className="etiqueta">ACOMPANHAMENTO</span>
              <h2>Agenda de consultas</h2>
              <p>
                Visualize e gerencie os atendimentos cadastrados.
              </p>
            </div>

            <div className="contador">
              {consultasFiltradas.length}{' '}
              {consultasFiltradas.length === 1
                ? 'consulta'
                : 'consultas'}
            </div>
          </div>

          <div className="ferramentas">
            <label className="campo-busca">
              <span>⌕</span>
              <input
                aria-label="Buscar consultas"
                value={busca}
                onChange={(evento) =>
                  setBusca(evento.target.value)
                }
                placeholder="Buscar por paciente, profissional ou especialidade..."
              />

              {busca && (
                <button
                  onClick={() => setBusca('')}
                  aria-label="Limpar busca"
                >
                  ×
                </button>
              )}
            </label>

            <button
              className="botao-secundario"
              onClick={() => carregarConsultas()}
            >
              ↻ Atualizar lista
            </button>
          </div>

          <ListaConsultas
            consultas={consultasFiltradas}
            carregando={carregando}
            erro={erro && consultas.length === 0 ? erro : ''}
            aoEditar={(consulta) => {
              setConsultaEditando(consulta)
              setMensagem('')
              document
                .getElementById('formulario')
                ?.scrollIntoView({ behavior: 'smooth' })
            }}
            aoExcluir={excluirConsulta}
            tentarNovamente={() => carregarConsultas()}
          />
        </section>

        <section
          className="painel painel-formulario"
          id="formulario"
        >
          <FormularioConsulta
            key={consultaEditando?.id ?? 'nova'}
            consulta={consultaEditando}
            aoSalvar={salvarConsulta}
            aoCancelar={() => setConsultaEditando(null)}
            salvando={salvando}
          />
        </section>

        <footer className="rodape">
          <span>© 2026 MenteSã · Projeto acadêmico PTAC4</span>
          <span>
            Feito para apoiar o cuidado com mais organização{' '}
            <b>♡</b>
          </span>
        </footer>
      </main>
    </div>
  )
}

export default App
