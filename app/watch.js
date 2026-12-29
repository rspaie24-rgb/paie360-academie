import feed from '../data/veille.json'

const date = value => value.split('-').reverse().join('/')
export default function Watch({archive}) {
  return <>
    <div className="kicker">PAIE ET DROIT SOCIAL · FRANCE</div>
    <h1>Veille</h1>
    <p>Dernière vérification le {date(feed.checked)} · Suivi quotidien par IA</p>
    <p className="sub">Les synthèses renvoient aux publications officielles. Vérifiez le champ d’application du texte avant de modifier une paie.</p>
    {feed.entries.map(item => (
      <article className="unit" key={item.url + item.title}>
        <span className="tag">{item.status}</span>
        <h2>{item.title}</h2>
        <small>Publication du {date(item.published)} · {item.effective ? 'Date d’effet du texte : '+date(item.effective) : 'Date d’effet à confirmer'}</small>
        <p>{item.summary}</p>
        <div className="box"><strong>Contrôle en paie</strong><br/>{item.action}</div>
        <a href={item.url} target="_blank" rel="noopener noreferrer">{item.source} ↗</a>
      </article>
    ))}
    <details className="unit">
      <summary>Archive pédagogique du 29 décembre 2026</summary>
      <p>Ce tableau historique est conservé dans sa version initiale. Il ne reflète pas les modifications ultérieures.</p>
      <div className="material" dangerouslySetInnerHTML={{__html:archive}}/>
    </details>
  </>
}
