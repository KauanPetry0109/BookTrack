import { Link } from 'react-router-dom'
import { ArrowRight, BookCheck, BookMarked, BookOpen, Bookmark, Sparkles } from 'lucide-react'
import { useBooks } from '../hooks/useBooks.js'
import { useToast } from '../components/common/Toast.jsx'
import BookGrid from '../components/books/BookGrid.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import { getProgress } from '../utils/bookHelpers.js'

function StatisticsCard({ icon: Icon, label, value, note, tone }) {
  return <article className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={19} strokeWidth={1.8} /></div><div className="stat-copy"><span>{label}</span><strong>{value}</strong><small>{note}</small></div></article>
}

export default function Dashboard() {
  const { books, settings, updateBook } = useBooks()
  const notify = useToast()
  const reading = books.filter((book) => book.status === 'reading')
  const completed = books.filter((book) => book.status === 'completed')
  const wishlist = books.filter((book) => book.status === 'want-to-read')
  const favorites = books.filter((book) => book.favorite)
  const averageProgress = books.length ? Math.round(books.reduce((sum, book) => sum + getProgress(book), 0) / books.length) : 0
  const recent = [...books].sort((a, b) => new Date(b.addedAt) - new Date(a.addedAt)).slice(0, 4)
  const toggleFavorite = async (book) => {
    try {
      await updateBook(book.id, { favorite: !book.favorite })
      notify(book.favorite ? 'Livro removido dos favoritos.' : 'Livro adicionado aos favoritos.')
    } catch (error) {
      notify(error.message, 'info')
    }
  }

  return <div className="page-stack dashboard-page">
    <section className="welcome-panel"><div><span className="eyebrow"><Sparkles size={14} /> SEU CANTINHO DE LEITURA</span><h1>Olá, {settings.name || 'Leitor'}.</h1><p>Uma boa história sempre encontra espaço na rotina.</p><Link className="button button-light" to="/explorar">Encontrar um livro <ArrowRight size={16} /></Link></div><div className="welcome-art" aria-hidden="true"><div className="art-book art-book-one" /><div className="art-book art-book-two" /><div className="art-orbit" /></div></section>
    <section className="section-block"><div className="section-heading"><div><span className="eyebrow">EM NÚMEROS</span><h2>Sua jornada até aqui</h2></div></div>
      <div className="stats-grid"><StatisticsCard icon={BookOpen} label="Na biblioteca" value={books.length} note="livros no total" tone="forest"/><StatisticsCard icon={BookCheck} label="Concluídos" value={completed.length} note="histórias vividas" tone="amber"/><StatisticsCard icon={BookMarked} label="Em andamento" value={reading.length} note="leituras abertas" tone="sage"/><StatisticsCard icon={Bookmark} label="Quero ler" value={wishlist.length} note="na sua lista" tone="clay"/></div>
    </section>
    <section className="dashboard-progress"><div className="progress-intro"><span className="eyebrow">RITMO DE LEITURA</span><h2>Um passo por página.</h2><p>Seu progresso médio considera todos os livros da biblioteca.</p></div><div className="progress-ring" style={{ '--progress': `${averageProgress}%` }}><div><strong>{averageProgress}%</strong><span>em média</span></div></div><div className="progress-summary"><strong>{completed.length} <span>{completed.length === 1 ? 'livro concluído' : 'livros concluídos'}</span></strong><span>{books.length ? 'Cada página conta.' : 'Sua primeira leitura começa quando quiser.'}</span></div></section>
    <section className="section-block"><div className="section-heading"><div><span className="eyebrow">CONTINUE DE ONDE PAROU</span><h2>Lendo agora</h2></div><Link to="/biblioteca" className="text-link">Ver biblioteca <ArrowRight size={15} /></Link></div>
      {reading.length ? <BookGrid books={reading.slice(0, 4)} onFavorite={toggleFavorite}/> : <EmptyState title="Nenhuma leitura em andamento" description="Quando começar um livro, ele aparece aqui para você acompanhar o progresso." action={<Link to="/biblioteca" className="button button-outline">Abrir biblioteca</Link>} />}
    </section>
    <section className="section-block"><div className="section-heading"><div><span className="eyebrow">RECÉM-CHEGADOS</span><h2>Adicionados recentemente</h2></div>{books.length > 0 && <Link to="/biblioteca" className="text-link">Ver todos <ArrowRight size={15} /></Link>}</div>
      {recent.length ? <BookGrid books={recent} onFavorite={toggleFavorite}/> : <EmptyState title="Sua estante começa aqui" description="Pesquise no catálogo e guarde os livros que chamarem sua atenção." action={<Link to="/explorar" className="button button-primary">Explorar livros <ArrowRight size={15} /></Link>} />}
    </section>
    {favorites.length > 0 && <section className="section-block"><div className="section-heading"><div><span className="eyebrow">GUARDADOS COM CARINHO</span><h2>Seus favoritos</h2></div><Link to="/favoritos" className="text-link">Ver favoritos <ArrowRight size={15} /></Link></div><BookGrid books={favorites.slice(0, 4)} onFavorite={toggleFavorite}/></section>}
  </div>
}
