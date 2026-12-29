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
          <nav aria-label="Navigation principale">
            {me && me.role!=='eleve'?<>
              <a href="/equipe">{me.role==='admin'?'Administration':'Espace formateur'}</a>
              {me.role==='admin'&&<a href="/equipe#invitation">Messagerie et invitations</a>}
              {me.role==='admin'&&<a href="/demandes">Inscriptions</a>}
              {me.role==='admin'&&<a href="/stripe-test">Paiements et factures</a>}
              <a href="/planning">Séances</a>
              <a href="/documents">Documents et présences</a>
              <a href="/videos">{me.role==='admin'?'Gérer les vidéos':'Vidéos'}</a>
              <a href="/catalogue">Aperçu des cours</a>
              <a href="/lecon/veille">Veille</a>
            </>:<>
              {me?<a href="/espace">Espace élève</a>:<a href="/">Accueil</a>}
              <a href="/catalogue">Programme</a>
              <a href="/lecon/veille">Veille</a>
              {me?<><a href="/videos">Vidéos et replays</a><a href="/planning">Mon planning</a><a href="/documents">Mes documents</a></>:<><a href="/inscription">Inscription</a><a href="/connexion">Connexion</a></>}
            </>}
            {me&&<Logout/>}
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

