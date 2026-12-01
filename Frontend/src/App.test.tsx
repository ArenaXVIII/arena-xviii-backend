import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import App from './App'

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

describe('initial application routes', () => {
  it('redirects the root route to the login page', () => {
    renderAt('/')

    expect(screen.getByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
    expect(screen.getByLabelText('E-mail')).toBeInTheDocument()
  })

  it('shows navigation to the dashboard and events area', () => {
    renderAt('/dashboard')

    expect(screen.getByRole('link', { name: 'Painel' })).toHaveAttribute(
      'href',
      '/dashboard',
    )
    expect(screen.getByRole('link', { name: 'Eventos' })).toHaveAttribute(
      'href',
      '/events',
    )
  })

  it('shows a dashboard placeholder', () => {
    renderAt('/dashboard')

    expect(
      screen.getByRole('heading', { name: 'Painel' }),
    ).toBeInTheDocument()
  })

  it('shows an events placeholder without loading fabricated data', () => {
    renderAt('/events')

    expect(
      screen.getByRole('heading', { name: 'Eventos' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('A área de eventos será integrada em uma etapa futura.'),
    ).toBeInTheDocument()
  })

  it('shows an informational unauthorized page without a route guard', () => {
    renderAt('/unauthorized')

    expect(
      screen.getByRole('heading', { name: 'Acesso não autorizado' }),
    ).toBeInTheDocument()
  })

  it('renders the login fields and does not send credentials', () => {
    const fetchSpy = vi.fn()
    const xhrSpy = vi.spyOn(XMLHttpRequest.prototype, 'send')
    vi.stubGlobal('fetch', fetchSpy)
    renderAt('/login')

    fireEvent.submit(screen.getByRole('form', { name: 'Autenticação' }))

    expect(screen.getByLabelText('E-mail')).toHaveAttribute('type', 'email')
    expect(screen.getByLabelText('Senha')).toHaveAttribute('type', 'password')
    expect(screen.getByRole('button', { name: 'Entrar' })).toHaveAttribute(
      'type',
      'submit',
    )
    expect(screen.getByRole('status')).toHaveTextContent(
      'A autenticação será integrada em uma etapa futura.',
    )
    expect(fetchSpy).not.toHaveBeenCalled()
    expect(xhrSpy).not.toHaveBeenCalled()
  })
})
