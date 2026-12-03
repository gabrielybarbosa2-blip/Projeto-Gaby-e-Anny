
export function validarConsulta(consulta) {
  if (!consulta.paciente?.trim()) {
    throw new Error('Informe o nome do paciente.')
  }

  if (!consulta.profissional?.trim()) {
    throw new Error('Informe o nome do profissional.')
  }

  if (!consulta.especialidade?.trim()) {
    throw new Error('Informe a especialidade.')
  }

  if (!consulta.data) {
    throw new Error('Informe a data da consulta.')
  }

  if (!consulta.horario) {
    throw new Error('Informe o horário da consulta.')
  }

  return true
}

export function filtrarConsultas(consultas, busca) {
  const termo = String(busca ?? '').toLowerCase().trim()

  if (!termo) {
    return consultas
  }

  return consultas.filter((consulta) => {
    const paciente = String(consulta.paciente ?? '').toLowerCase()
    const profissional = String(consulta.profissional ?? '').toLowerCase()
    const especialidade = String(consulta.especialidade ?? '').toLowerCase()

    return (
      paciente.includes(termo) ||
      profissional.includes(termo) ||
      especialidade.includes(termo)
    )
  })
}
