import { Route, Routes } from 'react-router-dom'
import MainLayout from './components/layout/MainLayout.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Explore from './pages/Explore.jsx'
import Library from './pages/Library.jsx'
import BookPage from './pages/BookPage.jsx'
import Favorites from './pages/Favorites.jsx'
import Settings from './pages/Settings.jsx'
import NotFound from './pages/NotFound.jsx'

export default function App() {
  return <Routes><Route element={<MainLayout />}>
    <Route path="/" element={<Dashboard />} />
    <Route path="/explorar" element={<Explore />} />
    <Route path="/biblioteca" element={<Library />} />
    <Route path="/livro/:id" element={<BookPage />} />
    <Route path="/favoritos" element={<Favorites />} />
    <Route path="/configuracoes" element={<Settings />} />
    <Route path="*" element={<NotFound />} />
  </Route></Routes>
}
