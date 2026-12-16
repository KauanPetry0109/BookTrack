import { NavLink, useLocation } from 'react-router-dom'
import { BookOpen, Compass, Heart, LibraryBig, Settings, X } from 'lucide-react'

const links = [
  { to: '/', label: 'Visão geral', icon: BookOpen, end: true },
  { to: '/explorar', label: 'Explorar', icon: Compass },
  { to: '/biblioteca', label: 'Minha biblioteca', icon: LibraryBig },
  { to: '/favoritos', label: 'Favoritos', icon: Heart },
]

export default function Sidebar({ open, onClose }) {
  const { pathname } = useLocation()
  return <>
    {open && <button className="sidebar-scrim" aria-label="Fechar menu" onClick={onClose} />}
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <div className="brand-row"><div className="brand-mark"><BookOpen size={19} /></div><span className="brand-name">booktrack</span>
        <button className="icon-button sidebar-close" aria-label="Fechar menu" onClick={onClose}><X size={19} /></button></div>
      <p className="sidebar-caption">ESPAÇO PESSOAL</p>
      <nav className="side-nav" aria-label="Navegação principal">
        {links.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end} onClick={onClose} className={({ isActive }) => `nav-link ${isActive || (to === '/biblioteca' && pathname.startsWith('/livro/')) ? 'active' : ''}`}>
          <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
        </NavLink>)}
      </nav>
      <div className="sidebar-bottom"><div className="sidebar-note"><span className="note-mark">“</span><p>Um livro é um sonho que você segura nas mãos.</p><small>— Neil Gaiman</small></div>
        <NavLink to="/configuracoes" onClick={onClose} className={({ isActive }) => `nav-link settings-link ${isActive ? 'active' : ''}`}><Settings size={18} /><span>Configurações</span></NavLink>
        <div className="sidebar-version">BOOKTRACK <span>•</span> 1.0.0</div>
      </div>
    </aside>
  </>
}
