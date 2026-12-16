import { useState } from 'react'
import { BookOpen, Info, Save, Trash2 } from 'lucide-react'
import { useBooks } from '../hooks/useBooks.js'
import { useToast } from '../components/common/Toast.jsx'
import ConfirmationModal from '../components/common/ConfirmationModal.jsx'

export default function Settings() {
  const { books, settings, updateProfile, clearBooks } = useBooks()
  const [name, setName] = useState(settings.name || '')
  const [confirmClear, setConfirmClear] = useState(false)
  const notify = useToast()

  const saveName = async (event) => {
    event.preventDefault()
    const cleanName = name.trim()
    if (!cleanName) { notify('Digite um nome para exibir no dashboard.', 'info'); return }
    try {
      await updateProfile({ name: cleanName })
      notify('Nome atualizado com sucesso.')
    } catch (error) {
      notify(error.message, 'info')
    }
  }

  const eraseLibrary = async () => {
    try {
      await clearBooks()
      setConfirmClear(false)
      notify('Sua biblioteca foi limpa.')
    } catch (error) {
      notify(error.message, 'info')
    }
  }

  return <div className="page-stack settings-page"><section className="simple-page-intro"><span className="eyebrow">PREFERÊNCIAS</span><h1>Seu espaço, do seu jeito.</h1><p>Alguns ajustes para deixar o BookTrack com a sua cara.</p></section>
    <form className="settings-card" onSubmit={saveName}><div className="settings-card-icon"><BookOpen size={19}/></div><div className="settings-card-content"><span className="eyebrow">PERFIL</span><h2>Como podemos chamar você?</h2><p>Seu nome aparece na saudação da página inicial.</p><label className="field-label" htmlFor="display-name">Nome exibido</label><div className="settings-name-row"><input id="display-name" value={name} maxLength={40} onChange={(event) => setName(event.target.value)} placeholder="Seu nome"/><button className="button button-primary" type="submit"><Save size={16}/> Salvar nome</button></div></div></form>
    <section className="settings-card"><div className="settings-card-icon muted"><Info size={19}/></div><div className="settings-card-content"><span className="eyebrow">SOBRE</span><h2>BookTrack</h2><p>Uma biblioteca pessoal para acompanhar leituras, descobrir histórias e guardar suas avaliações.</p><div className="about-meta"><span>Versão 1.0.0</span><span>React + Vite + Supabase</span><span>Biblioteca sincronizada na nuvem</span></div></div></section>
    <section className="settings-card settings-danger-card"><div className="settings-card-icon danger-muted"><Trash2 size={19}/></div><div className="settings-card-content"><span className="eyebrow">ZONA DE CUIDADO</span><h2>Limpar biblioteca</h2><p>Remove os livros e o progresso desta conta no Supabase. Seu perfil continua salvo.</p><button className="button button-danger-outline" disabled={!books.length} onClick={() => setConfirmClear(true)}><Trash2 size={16}/> Limpar {books.length ? `${books.length} ${books.length === 1 ? 'livro' : 'livros'}` : 'biblioteca'}</button></div></section>
    {confirmClear && <ConfirmationModal title="Limpar toda a biblioteca?" message={`Esta ação vai remover ${books.length} ${books.length === 1 ? 'livro' : 'livros'} da sua conta e não pode ser desfeita.`} confirmLabel="Limpar biblioteca" onCancel={() => setConfirmClear(false)} onConfirm={eraseLibrary}/>}
  </div>
}
