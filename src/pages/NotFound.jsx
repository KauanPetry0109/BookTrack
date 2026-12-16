import { Link } from 'react-router-dom'
import EmptyState from '../components/common/EmptyState.jsx'

export default function NotFound() {
  return <div className="page-stack"><EmptyState title="Esta página não existe" description="Talvez o endereço tenha mudado." action={<Link to="/" className="button button-primary">Ir para o início</Link>} /></div>
}
