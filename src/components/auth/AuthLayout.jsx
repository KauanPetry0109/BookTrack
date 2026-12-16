import { BookOpen, Quote } from 'lucide-react'

export default function AuthLayout({ children, subtitle }) {
  return <main className="auth-shell">
    <section className="auth-editorial">
      <div className="auth-brand"><span className="brand-mark"><BookOpen size={19} /></span><span>booktrack</span></div>
      <div className="auth-editorial-copy"><span className="eyebrow">SUA BIBLIOTECA PESSOAL</span><h1>Histórias boas merecem um lugar só delas.</h1><p>Guarde suas leituras, acompanhe cada página e encontre seu próximo livro no seu ritmo.</p></div>
      <div className="auth-book-art" aria-hidden="true"><span className="auth-book-spine auth-spine-one" /><span className="auth-book-spine auth-spine-two" /><span className="auth-book-spine auth-spine-three" /><span className="auth-book-ring" /></div>
      <div className="auth-quote"><Quote size={16} /><span>{subtitle}</span></div>
    </section>
    <section className="auth-main"><div className="auth-main-inner">{children}</div><p className="auth-local-note">Sua sessão fica salva neste navegador e seus livros ficam vinculados à conta Supabase.</p></section>
  </main>
}
