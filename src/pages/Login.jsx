import { useState } from 'react'
import { ArrowRight, BookOpen, LockKeyhole } from 'lucide-react'
import { Link } from 'react-router-dom'
import AuthLayout from '../components/auth/AuthLayout.jsx'
import { useBooks } from '../hooks/useBooks.js'

export default function Login() {
  const { loginAccount, authError } = useBooks()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await loginAccount({ email, password })
    } catch (loginError) {
      setError(loginError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return <AuthLayout subtitle="Um livro é um sonho que você segura nas mãos.">
    <div className="auth-card-heading"><span className="auth-card-icon"><BookOpen size={20} /></span><span className="eyebrow">BEM-VINDO DE VOLTA</span><h2>Entre na sua conta</h2><p>Acesse sua estante e continue de onde parou.</p></div>
    <form className="auth-form" onSubmit={submit}>
      <label className="field-label" htmlFor="login-email">E-mail<input id="login-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="voce@exemplo.com" /></label>
      <label className="field-label" htmlFor="login-password">Senha<input id="login-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Sua senha" /></label>
      {(error || authError) && <p className="auth-error" role="alert">{error || authError}</p>}
      <button className="button button-primary auth-submit" type="submit" disabled={submitting}>{submitting ? 'Entrando...' : 'Entrar'} {!submitting && <ArrowRight size={16} />}</button>
    </form>
    <p className="auth-switch">Ainda não tem conta? <Link to="/cadastro">Criar minha conta</Link></p>
    <div className="auth-security"><LockKeyhole size={14} /><span>A sessão fica salva neste navegador. Para sair, use a opção no perfil da conta.</span></div>
  </AuthLayout>
}
