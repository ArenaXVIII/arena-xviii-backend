import { useState, type FormEvent } from 'react'

export function LoginPage() {
  const [status, setStatus] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus('A autenticação será integrada em uma etapa futura.')
  }

  return (
    <section className="app-container--narrow page-panel">
      <h1>Entrar</h1>
      <p>Informe suas credenciais para acessar o sistema.</p>

      <form aria-label="Autenticação" className="login-form" onSubmit={handleSubmit}>
        <label htmlFor="email">
          E-mail
          <input
            autoComplete="username"
            id="email"
            name="email"
            type="email"
          />
        </label>

        <label htmlFor="password">
          Senha
          <input
            autoComplete="current-password"
            id="password"
            name="password"
            type="password"
          />
        </label>

        <button type="submit">Entrar</button>
        {status && <p role="status">{status}</p>}
      </form>
    </section>
  )
}
