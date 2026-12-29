import {redirect} from 'next/navigation'
import {requireMember} from '../auth'
import Lab from './lab'
export default async function Page(){
 const me=await requireMember()
 if(me.role!=='admin')redirect(me.role==='eleve'?'/espace':'/equipe')
 const enabled=process.env.STRIPE_SANDBOX_ENABLED==='true'&&process.env.STRIPE_PUBLISHABLE_KEY?.startsWith('pk_test_')
 return <div className="container">
  <a href="/equipe">← Administration</a>
  <h1>Paiements et factures</h1>
  <div className="metrics">
   <div>Environnement<strong>Test uniquement</strong></div>
   <div>Encaissements réels<strong>Désactivés</strong></div>
   <div>TVA automatique<strong>Désactivée</strong></div>
  </div>
  <p>Les inscriptions restent manuelles. Aucun essai ne donne accès aux cours.</p>
  {enabled?<Lab/>:<section className="unit">
   <h2>Connexion de l’Académie à Stripe en attente</h2>
   <p>Pour lancer les essais depuis cette page, il reste à configurer la clé restreinte de test, la signature des événements et les tarifs fictifs sur le serveur.</p>
   <p>Vous pouvez déjà consulter les opérations dans Stripe. Sélectionnez l’environnement de test 6SUCCESS.</p>
  </section>}
  <h2>Consulter les données de test dans Stripe</h2>
  {[
   ['payments','Paiements','Vérifier les règlements ponctuels et les tentatives refusées.'],
   ['subscriptions','Abonnements','Consulter les échéances mensuelles et les résiliations.'],
   ['invoices','Factures','Retrouver les brouillons et les factures de test.']
  ].map(([path,title,description])=><div key={path} className="row">
   <div><strong>{title}</strong><br/>{description}</div>
   <a href={'https://dashboard.stripe.com/test/'+path} target="_blank" rel="noopener noreferrer">Ouvrir dans Stripe ↗</a>
  </div>)}
 </div>
}
