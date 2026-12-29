import feed from '../data/veille.json'

export default function Watch() {
  const pending = feed.rows.filter(row => row.status === 'À SURVEILLER').length
  return <>
    <h1>Veille</h1>
    <p>{feed.rows.length} paramètres · {pending} à surveiller</p>
    {feed.checked && <p>Dernière vérification complète le {feed.checked.split('-').reverse().join('/')}</p>}
    <div className="material watch" tabIndex={0} role="region" aria-label="Tableau de veille sociale">
      <table>
        <thead><tr>{['Statut','Paramètre','Date et périmètre','Source'].map(label =>
          <th key={label} scope="col">{label}</th>)}</tr></thead>
        <tbody>{feed.rows.map(row => (
          <tr key={row.id}>
            <td><span className={row.status==='VALIDÉ'?'confirmed':'pending'}>{row.status}</span></td>
            <td>{row.item}</td>
            <td>{row.condition}{row.note && <details><summary>Précisions</summary>{row.note}</details>}</td>
            <td>{row.sources.map(source =>
              <a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer">{source.title} ↗</a>)}</td>
          </tr>
        ))}</tbody>
      </table>
    </div>
    <p className="small">Consulter les références et revalider la date d’effet avant commercialisation ou utilisation réelle.</p>
  </>
}
