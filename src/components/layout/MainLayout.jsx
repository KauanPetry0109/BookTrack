import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar.jsx'
import Header from './Header.jsx'

export default function MainLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  return <div className="app-shell"><Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
    <div className="main-column"><Header onMenuClick={() => setMenuOpen(true)} /><main className="page-content"><Outlet /></main>
      <footer className="site-footer"><span>Feito para acompanhar boas histórias.</span><span>© {new Date().getFullYear()} BookTrack</span></footer>
    </div></div>
}
