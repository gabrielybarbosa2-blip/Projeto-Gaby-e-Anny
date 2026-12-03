
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import FormularioConsulta from './FormularioConsulta.jsx'

describe('FormularioConsulta', () => {
  it('cadastra uma consulta preenchida', async () => {
    const onCadastrar = vi.fn()

    render(<FormularioConsulta onCadastrar={onCadastrar} />)

    fireEvent.change(screen.getByPlaceholderText('Ex.: Mariana Oliveira'), {
      target: { value: 'Maria Silva' },
    })

    fireEvent.change(screen.getByPlaceholderText('Ex.: Dra. Ana Souza'), {
      target: { value: 'Ana Souza' },
    })

    fireEvent.change(screen.getByLabelText('Especialidade'), {
      target: { value: 'Psicologia' },
    })

    fireEvent.change(screen.getByLabelText('Data'), {
      target: { value: '2026-12-10' },
    })

    fireEvent.change(screen.getByLabelText('Horário'), {
      target: { value: '09:00' },
    })

    fireEvent.click(
      screen.getByRole('button', { name: /Cadastrar consulta/i })
    )

    await waitFor(() => {
      expect(onCadastrar).toHaveBeenCalledWith(
        expect.objectContaining({
          paciente: 'Maria Silva',
          profissional: 'Ana Souza',
          especialidade: 'Psicologia',
          data: '2026-12-10',
          horario: '09:00',
          status: 'Agendada',
        })
      )
    })
  })

  it('mostra erro quando o paciente contém apenas espaços', async () => {
    const onCadastrar = vi.fn()

    render(<FormularioConsulta onCadastrar={onCadastrar} />)

    fireEvent.change(screen.getByPlaceholderText('Ex.: Mariana Oliveira'), {
      target: { value: '   ' },
    })

    fireEvent.change(screen.getByPlaceholderText('Ex.: Dra. Ana Souza'), {
      target: { value: 'Ana Souza' },
    })

    fireEvent.change(screen.getByLabelText('Especialidade'), {
      target: { value: 'Psicologia' },
    })

    fireEvent.change(screen.getByLabelText('Data'), {
      target: { value: '2026-12-10' },
    })

    fireEvent.change(screen.getByLabelText('Horário'), {
      target: { value: '09:00' },
    })

    fireEvent.click(
      screen.getByRole('button', { name: /Cadastrar consulta/i })
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Informe o nome do paciente.'
    )

    expect(onCadastrar).not.toHaveBeenCalled()
  })
})
