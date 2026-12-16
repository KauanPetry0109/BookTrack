import { useState } from 'react'
import { ArrowRight, BookOpen, LockKeyhole } from 'lucide-react'
import { Link } from 'react-router-dom'
import AuthLayout from '../components/auth/AuthLayout.jsx'
import { useBooks } from '../hooks/useBooks.js'

export default function Register() {
  const { registerAccount } = useBooks()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setNotice('')
    if (password !== confirmation) { setError('As senhas não correspondem.'); return }
    setSubmitting(true)
    try {
      const result = await registerAccount({ name, email, password })
      if (result.requiresEmailConfirmation) setNotice('Conta criada. Confira seu e-mail para confirmar o cadastro e depois entre no BookTrack.')
    } catch (registerError) {
      setError(registerError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return <AuthLayout subtitle="Cada leitor tem uma história. Esta estante é sua.">
    <div className="auth-card-heading"><span className="auth-card-icon"><BookOpen size={20} /></span><span className="eyebrow">COMECE POR AQUI</span><h2>Crie sua conta</h2><p>Depois de entrar, você pode importar uma biblioteca existente deste navegador.</p></div>
    <form className="auth-form" onSubmit={submit}>
      <label className="field-label" htmlFor="register-name">Como podemos chamar você?<input id="register-name" type="text" autoComplete="name" maxLength={40} required value={name} onChange={(event) => setName(event.target.value)} placeholder="Seu nome" /></label>
      <label className="field-label" htmlFor="register-email">E-mail<input id="register-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="voce@exemplo.com" /></label>
      <label className="field-label" htmlFor="register-password">Senha<input id="register-password" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Pelo menos 8 caracteres" /></label>
      <label className="field-label" htmlFor="register-confirmation">Confirme sua senha<input id="register-confirmation" type="password" autoComplete="new-password" minLength={8} required value={confirmation} onChange={(event) => setConfirmation(event.target.value)} placeholder="Digite a senha novamente" /></label>
      {error && <p className="auth-error" role="alert">{error}</p>}
      {notice && <p className="auth-success" role="status">{notice}</p>}
      <button className="button button-primary auth-submit" type="submit" disabled={submitting}>{submitting ? 'Criando conta...' : 'Criar conta'} {!submitting && <ArrowRight size={16} />}</button>
    </form>
    <p className="auth-switch">Já tem uma conta? <Link to="/entrar">Entrar</Link></p>
    <div className="auth-security"><LockKeyhole size={14} /><span>A autenticação e a sessão são gerenciadas pelo Supabase.</span></div>
  </AuthLayout>
}
