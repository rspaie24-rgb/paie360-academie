import {identity} from './auth'
import {Logout} from './account'
import './globals.css'

export const metadata = {
  title: '6Success Academy',
  description: 'Plateforme de formation à la paie et à l’administration du personnel',
}

export default async function RootLayout({ children }) {
  const me=await identity()
  return (
    <html lang="fr">
      <body>
        <header className="header">
          <div className="brand">6<span>Success</span> <small>ACADEMY</small></div>
          <nav>
            <a href="/">Accueil</a>
            
            <a href="/catalogue">Programme</a>
            <a href="/lecon/veille">Veille</a>
            {me?<><a href="/videos">Vidéos et replays</a><a href="/planning">Planning</a><a href="/documents">Documents</a><a href="/espace">Mon espace</a>
            {me.role!=='eleve'&&<a href="/equipe">{me.role==='admin'?'Administration':'Espace formateur'}</a>}
            <Logout/></>:<><a href="/inscription">Inscription</a><a href="/connexion">Connexion</a></>}
          </nav>
        </header>
        <main>{children}</main>
        <footer className="footer">
          6Success Academy • Contenus en cours de validation réglementaire
        </footer>
      </body>
    </html>
  )
}

