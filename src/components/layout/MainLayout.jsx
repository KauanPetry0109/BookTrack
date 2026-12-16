import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar.jsx'
import Header from './Header.jsx'
import { useBooks } from '../../hooks/useBooks.js'

export default function MainLayout() {
  const { booksError, refreshBooks } = useBooks()
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(() => window.matchMedia('(max-width: 760px)').matches)

  useEffect(() => {
    const media = window.matchMedia('(max-width: 760px)')
    const updateLayout = (event) => { setIsMobile(event.matches); setMobileMenuOpen(false) }
    media.addEventListener('change', updateLayout)
    return () => media.removeEventListener('change', updateLayout)
  }, [])

  const toggleMenu = () => {
    if (window.matchMedia('(max-width: 760px)').matches) setMobileMenuOpen((open) => !open)
    else setSidebarCollapsed((collapsed) => !collapsed)
  }

  return <div className={`app-shell ${sidebarCollapsed ? 'sidebar-is-collapsed' : ''}`}><Sidebar open={mobileMenuOpen} collapsed={sidebarCollapsed} onClose={() => setMobileMenuOpen(false)} />
    <div className="main-column"><Header onMenuClick={toggleMenu} menuExpanded={isMobile ? mobileMenuOpen : !sidebarCollapsed} />{booksError && <div className="inline-error collection-error" role="alert"><span>{booksError}</span><button onClick={() => { void refreshBooks() }}>Tentar novamente</button></div>}<main className="page-content"><Outlet /></main>
      <footer className="site-footer"><span>Feito para acompanhar boas histórias.</span><span>© {new Date().getFullYear()} BookTrack</span></footer>
    </div></div>
}
