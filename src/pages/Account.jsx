import { useState } from 'react'
import { CalendarDays, Check, LogOut, Mail, ShieldCheck, UserRound } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useBooks } from '../hooks/useBooks.js'
import { useToast } from '../components/common/Toast.jsx'
import LegacyLibraryImport from '../components/account/LegacyLibraryImport.jsx'

export default function Account() {
  const { user, books, updateProfile, logout } = useBooks()
  const [name, setName] = useState(user.name || '')
  const notify = useToast()
  const navigate = useNavigate()

  const saveName = async (event) => {
    event.preventDefault()
    try {
      if (!await updateProfile({ name })) { notify('Informe um nome para sua conta.', 'info'); return }
      notify('Nome da conta atualizado.')
    } catch (error) {
      notify(error.message, 'info')
    }
  }

  const signOut = async () => {
    try {
      await logout()
      navigate('/entrar', { replace: true })
    } catch (error) {
      notify(error.message, 'info')
    }
  }

  const createdAt = user.createdAt ? new Date(user.createdAt).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Data indisponível'

  return <div className="page-stack account-page">
    <section className="simple-page-intro"><span className="eyebrow">SEU PERFIL</span><h1>Conta e biblioteca.</h1><p>Sua conta e seus livros são sincronizados pelo Supabase.</p></section>
    <section className="account-card"><div className="account-card-top"><div className="account-avatar-large">{(user.name || 'L').trim().charAt(0).toUpperCase()}</div><div><span className="eyebrow">CONTA BOOKTRACK</span><h2>{user.name}</h2><p>{user.email}</p></div><span className="account-local-badge"><ShieldCheck size={14} /> Supabase</span></div>
      <div className="account-facts"><div><Mail size={16}/><span>E-mail</span><strong>{user.email}</strong></div><div><CalendarDays size={16}/><span>Conta criada</span><strong>{createdAt}</strong></div><div><UserRound size={16}/><span>Livros nesta conta</span><strong>{books.length}</strong></div></div>
    </section>
    <LegacyLibraryImport />
    <form className="settings-card account-edit-card" onSubmit={saveName}><div className="settings-card-icon"><UserRound size={19}/></div><div className="settings-card-content"><span className="eyebrow">PREFERÊNCIAS DA CONTA</span><h2>Nome de exibição</h2><p>Este nome aparece na saudação e no topo do BookTrack.</p><label className="field-label" htmlFor="account-name">Seu nome</label><div className="settings-name-row"><input id="account-name" value={name} maxLength={40} onChange={(event) => setName(event.target.value)} required/><button className="button button-primary" type="submit"><Check size={16}/> Salvar nome</button></div></div></form>
    <section className="account-signout"><div><span className="eyebrow">OUTRA CONTA?</span><h2>Trocar de leitor</h2><p>Sua biblioteca permanece na conta Supabase e estará disponível quando você entrar novamente.</p></div><button className="button button-outline" onClick={signOut}><LogOut size={16}/> Sair da conta</button></section>
    <p className="account-storage-note">A sessão permanece neste navegador. A política RLS do Supabase separa os livros de cada usuário.</p>
  </div>
}
