import Link from 'next/link'
import { courses } from '../../data/content'

export default function Catalogue() {
  return (
    <div className="container">
      <h1>Catalogue des formations</h1>
      <section className="section">
        <h2>La paie de A à Z — édition 2027</h2>
        <p>44 leçons, 3 évaluations, 47 fiches de cotisations, 2 matrices, 25 ateliers et 10 bulletins détaillés.</p>
        <Link className="btn" href="/paie-2027">Fondamentaux</Link>{' '}
        <Link className="btn" href="/paie-2027?partie=approfondissements">Approfondissements V2</Link>
      </section>
      <h2>Formations V1</h2>
      <p className="sub">Parcours Débutant. Tous les modules sont en cours de validation réglementaire.</p>
      {courses.map(c => (
        <div key={c.id} className="module">
          <div>
            <h3 style={{margin:0}}>{c.title}</h3>
            <p style={{margin:'4px 0 0', color:'var(--muted)', fontSize:'14px'}}>{c.description}</p>
          </div>
          <div>
            <span className="status">{c.status}</span>
            {' '}
            <Link href={`/lecon/${c.slug}`} className="btn" style={{padding:'8px 14px', fontSize:'14px'}}>Ouvrir la leçon</Link>
          </div>
        </div>
      ))}
    </div>
  )
}
