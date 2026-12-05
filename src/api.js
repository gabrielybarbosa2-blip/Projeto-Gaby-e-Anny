const API_URL = 'http://localhost:3000/api/v1/consultas'

async function requisicao(endpoint = '', opcoes = {}) {
  const resposta = await fetch(`${API_URL}${endpoint}`, {
    ...opcoes,
    headers: {
      'Content-Type': 'application/json',
      ...opcoes.headers,
    },
  })

  if (!resposta.ok) {
    let mensagem = `Erro na requisicao: ${resposta.status}`

    try {
      const erro = await resposta.json()
      mensagem = erro.message || mensagem
    } catch {
      // Mantem a mensagem HTTP padrao.
    }

    throw new Error(mensagem)
  }

  if (resposta.status === 204) {
    return null
  }

  return resposta.json()
}

function adaptarConsulta(consulta) {
  return {
    ...consulta,
    id: String(consulta.id),
    data: String(consulta.data).slice(0, 10),
    status: consulta.status || 'Agendada',
    modalidade: consulta.modalidade || 'Online',
  }
}

export async function listarConsultas({ signal } = {}) {
  const resposta = await requisicao('?page=1&limit=100&sort=-data', {
    signal,
  })

  return resposta.data.map(adaptarConsulta)
}

export async function criarConsulta(consulta) {
  const resposta = await requisicao('', {
    method: 'POST',
    body: JSON.stringify(consulta),
  })

  return adaptarConsulta(resposta)
}

export async function atualizarConsulta(id, consulta) {
  const resposta = await requisicao(`/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(consulta),
  })

  return adaptarConsulta(resposta)
}

export async function removerConsulta(id) {
  return requisicao(`/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}
