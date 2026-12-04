
const API_URL = 'https://jsonplaceholder.typicode.com'

async function requisicao(endpoint, opcoes = {}) {
  const resposta = await fetch(`${API_URL}${endpoint}`, {
    ...opcoes,
    headers: {
      'Content-Type': 'application/json',
      ...opcoes.headers,
    },
  })

  if (!resposta.ok) {
    throw new Error(`Erro na requisição: ${resposta.status}`)
  }

  if (resposta.status === 204) {
    return null
  }

  return resposta.json()
}

// Transforma as publicações da API em consultas de demonstração.
function adaptarConsulta(publicacao, indice) {
  const hoje = new Date()
  hoje.setDate(hoje.getDate() + (indice % 7))

  const data = [
    hoje.getFullYear(),
    String(hoje.getMonth() + 1).padStart(2, '0'),
    String(hoje.getDate()).padStart(2, '0'),
  ].join('-')

  const horarios = ['09:00', '10:30', '13:00', '14:30', '16:00']

  return {
    id: publicacao.id,
    paciente: `Paciente ${publicacao.id}`,
    profissional: `Profissional ${publicacao.userId}`,
    especialidade:
      publicacao.userId % 2 === 0 ? 'Nutrição' : 'Psicologia',
    data,
    horario: horarios[indice % horarios.length],
    modalidade: indice % 2 === 0 ? 'Online' : 'Presencial',
    status: indice % 3 === 0 ? 'Confirmada' : 'Aguardando',
  }
}

export async function listarConsultas({ signal } = {}) {
  const publicacoes = await requisicao('/posts?_limit=10', {
    signal,
  })

  return publicacoes.map((publicacao, indice) =>
    adaptarConsulta(publicacao, indice)
  )
}

export async function criarConsulta(consulta) {
  const resposta = await requisicao('/posts', {
    method: 'POST',
    body: JSON.stringify(consulta),
  })

  return {
    ...consulta,
    id: resposta.id,
  }
}

export async function atualizarConsulta(id, consulta) {
  try {
    await requisicao(`/posts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(consulta),
    })
  } catch (erro) {
    // Aceita a edição na interface se a API retornar 404.
    if (!String(erro.message).includes('404')) {
      throw erro
    }
  }

  return {
    ...consulta,
    id,
  }
}

export function removerConsulta(id) {
  return requisicao(`/posts/${id}`, {
    method: 'DELETE',
  })
}
