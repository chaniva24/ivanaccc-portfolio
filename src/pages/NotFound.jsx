import { Link } from 'react-router-dom'
import { Blob } from '../components/Decor.jsx'

export default function NotFound() {
  return (
    <section className="container not-found">
      <Blob color="var(--rose)" className="not-found__blob" />
      <p className="mono">error 404 // page not found</p>
      <h1 className="page-title">This path leads nowhere… yet. 🌱</h1>
      <Link to="/" className="btn btn--primary">Take me home</Link>
    </section>
  )
}
