import './globals.css'

export const metadata = {
  title: '6Success Academy',
  description: 'Plateforme de formation à la paie et à l’administration du personnel',
}

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>
        <header className="header">
          <div className="brand">6<span>Success</span> <small>ACADEMY</small></div>
          <nav>
            <a href="/">Accueil</a>
            <a href="/paie-2027">Paie 2027</a>
            <a href="/catalogue">Formations</a>
            <a href="/actualites">Actualités</a>
            <a href="/espace">Mon espace</a>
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
