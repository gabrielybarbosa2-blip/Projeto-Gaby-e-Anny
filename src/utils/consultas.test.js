
import { describe, expect, it } from 'vitest'
import { filtrarConsultas, validarConsulta } from './consultas.js'

const consultaExemplo = {
  paciente: 'Maria Silva',
  profissional: 'Ana Souza',
  especialidade: 'Psicologia',
  data: '2026-12-10',
  horario: '09:00',
}

describe('validarConsulta', () => {
  it('aceita uma consulta preenchida', () => {
    expect(validarConsulta(consultaExemplo)).toBe(true)
  })

  it('rejeita paciente vazio', () => {
    expect(() =>
      validarConsulta({ ...consultaExemplo, paciente: '' })
    ).toThrow('Informe o nome do paciente.')
  })

  it('rejeita profissional vazio', () => {
    expect(() =>
      validarConsulta({ ...consultaExemplo, profissional: '' })
    ).toThrow('Informe o nome do profissional.')
  })
})

describe('filtrarConsultas', () => {
  const consultas = [
    consultaExemplo,
    {
      ...consultaExemplo,
      paciente: 'João Santos',
      especialidade: 'Nutrição',
    },
  ]

  it('filtra consultas pelo nome do paciente', () => {
    expect(filtrarConsultas(consultas, 'Maria')).toHaveLength(1)
  })

  it('retorna todas as consultas quando a busca está vazia', () => {
    expect(filtrarConsultas(consultas, '')).toHaveLength(2)
  })
})
