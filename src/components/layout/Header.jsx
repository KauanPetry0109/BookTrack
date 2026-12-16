import { useLocation } from 'react-router-dom'
import { Menu } from 'lucide-react'
import { useBooks } from '../../hooks/useBooks.js'

const titles = {
  '/': ['Visão geral', 'Seu espaço de leitura, em um só lugar.'],
  '/explorar': ['Explorar livros', 'Descubra sua próxima leitura.'],
  '/biblioteca': ['Minha biblioteca', 'Sua coleção, organizada do seu jeito.'],
  '/favoritos': ['Favoritos', 'Os livros que você quer guardar por perto.'],
  '/configuracoes': ['Configurações', 'Personalize sua experiência no BookTrack.'],
}

export default function Header({ onMenuClick }) {
  const { pathname } = useLocation()
  const { settings } = useBooks()
  const title = pathname.startsWith('/livro/') ? ['Detalhes do livro', 'Acompanhe esta leitura de perto.'] : titles[pathname] || titles['/']
  const initial = (settings.name || 'L').trim().charAt(0).toUpperCase()
  return <header className="topbar">
    <button className="icon-button menu-trigger" aria-label="Abrir menu" onClick={onMenuClick}><Menu size={21} /></button>
    <div className="topbar-heading"><span>{title[0]}</span><small>{title[1]}</small></div>
    <div className="topbar-user"><span className="user-avatar" aria-hidden="true">{initial}</span><span className="user-name">{settings.name || 'Leitor'}</span></div>
  </header>
}
