import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import MainLayout from './components/layout/MainLayout.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Explore from './pages/Explore.jsx'
import Library from './pages/Library.jsx'
import BookPage from './pages/BookPage.jsx'
import Favorites from './pages/Favorites.jsx'
import Settings from './pages/Settings.jsx'
import Account from './pages/Account.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import NotFound from './pages/NotFound.jsx'
import { useBooks } from './hooks/useBooks.js'
import LoadingSpinner from './components/common/LoadingSpinner.jsx'

function ProtectedRoutes() {
  const { isAuthenticated, isInitializing, booksStatus } = useBooks()
  if (isInitializing || (isAuthenticated && booksStatus === 'loading')) return <LoadingSpinner label="Carregando sua conta e biblioteca..." />
  return isAuthenticated ? <Outlet /> : <Navigate to="/entrar" replace />
}

function GuestRoutes() {
  const { isAuthenticated, isInitializing } = useBooks()
  if (isInitializing) return <LoadingSpinner label="Verificando sua sessão..." />
  return isAuthenticated ? <Navigate to="/" replace /> : <Outlet />
}

export default function App() {
  return <Routes>
    <Route element={<GuestRoutes />}>
      <Route path="/entrar" element={<Login />} />
      <Route path="/cadastro" element={<Register />} />
    </Route>
    <Route element={<ProtectedRoutes />}>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/explorar" element={<Explore />} />
        <Route path="/biblioteca" element={<Library />} />
        <Route path="/livro/:id" element={<BookPage />} />
        <Route path="/favoritos" element={<Favorites />} />
        <Route path="/configuracoes" element={<Settings />} />
        <Route path="/conta" element={<Account />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Route>
  </Routes>
}
