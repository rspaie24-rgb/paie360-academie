import Link from 'next/link'

const sections = [
  ['Fondamentaux', 'fondamentaux'],
  ['Évaluations', 'fondamentaux', 'evaluations'],
  ['Approfondissements', 'approfondissements'],
  ['Cotisations', 'approfondissements', 'cotis'],
  ['Matrices', 'approfondissements', 'matrix'],
  ['Ateliers', 'approfondissements', 'ateliers'],
  ['Profils', 'approfondissements', 'profiles'],
  ['Bulletins', 'approfondissements', 'bulletins'],
]

export default async function Formation({ searchParams }) {
  const { partie } = await searchParams
  const active = sections.find(s => (s[2] || s[1]) === partie) || sections[0]
  const [titre, fichier, ancre] = active
  const url = '/paie/' + fichier + '.html' + (ancre ? '#' + ancre : '')
  return (
    <section className="reader">
      <div className="chapters" aria-label="Parcours Paie 2027">
        {sections.map(s => (
          <Link key={s[0]} href={'/paie-2027?partie=' + (s[2] || s[1])}
            aria-current={s === active ? 'page' : undefined}>{s[0]}</Link>
        ))}
      </div>
      <div className="documents">
        <strong>PDF</strong>
        {['Manuel', 'Cotisations', 'Ateliers', 'Bulletins'].map(name =>
          <a key={name} target="_blank" rel="noopener" href={'/paie/' + name.toLowerCase() + '.pdf'}>{name}</a>
        )}
        <a href={url} target="_blank" rel="noopener">Ouvrir en pleine page ↗</a>
      </div>
      <iframe title={titre} src={url} />
    </section>
  )
}
