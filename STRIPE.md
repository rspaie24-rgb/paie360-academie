# 6Success Academy — Plan Stripe

Le planificateur Stripe a retenu un parcours web hébergé. La page Paiements et factures est réservée à l’administration. Les essais depuis le site restent désactivés. Les demandes d’inscription, les devis et les accès élèves suivent leur parcours actuel.

Les deux tables et la fonction stripe-test ont été déployées dans le projet Supabase de l’Académie. Ne pas réappliquer la migration sur ce projet. Une session Checkout fictive de 1 € a été créée directement dans le compte de test via le connecteur Stripe, sans règlement. Cet essai ne valide pas encore la chaîne complète depuis le site.

## Choisir le parcours de vente

| Offre | Parcours proposé | Décision avant ouverture |
|---|---|---|
| Formation adulte, autonome ou en classe virtuelle | Paiement unique avec Checkout après validation du dossier | Définir tarif et conditions d’accès pour chaque format |
| Accompagnement application ou SaaS sur mesure | Devis manuel puis facture Stripe avec page de paiement hébergée | Valider le périmètre, le montant et l’échéance |
| Accompagnement continu ou formation par abonnement | Checkout mensuel et portail client | Valider renouvellement et résiliation. Un paiement en plusieurs fois avec une date de fin exige un échéancier distinct |

L’euro est proposé pour les essais. Aucun prix public n’est fixé. Le prototype crée uniquement des brouillons sans envoi automatique, avec une échéance indicative de 30 jours. La [page de facture hébergée](https://docs.stripe.com/invoicing/hosted-invoice-page) sera à tester après autorisation de finaliser une facture fictive. Le prototype utilise les objets Customer classiques. Réévaluer Accounts v2 proposé par le planificateur avant de pérenniser le portail.

## France et clientèle internationale

Conserver Stripe Tax désactivé. Pour chaque offre, distinguer formation en direct, contenu numérique autonome et prestation personnalisée. Relever le pays de facturation, la qualité de particulier ou d’entreprise et, si pertinent, le numéro de TVA. Faire confirmer le régime applicable, les mentions de facture et les éventuelles immatriculations avant de configurer les catégories fiscales et de tester les calculs. Consulter [Service Public](https://entreprendre.service-public.gouv.fr/vosdroits/F36244) et [Stripe Tax](https://docs.stripe.com/tax).

## Préparer un essai isolé

1. Utiliser uniquement le compte de test 6SUCCESS et des clients fictifs. La [connexion MCP](https://docs.stripe.com/mcp) sert au travail de développement. L’application a besoin de ses propres identifiants.
2. Sur une instance Supabase de test avec les comptes de l’Académie, appliquer `supabase/stripe-test.sql`. Déployer avec `supabase functions deploy stripe-test --no-verify-jwt` sur cette instance. La fonction vérifie elle-même la session et le rôle administrateur ou la signature Stripe sur le corps brut.
3. Dans les secrets de la fonction, renseigner `STRIPE_TEST_KEY` (clé restreinte rk_test), `ACADEMY_ORIGIN` (origine HTTPS de la prévisualisation) et `STRIPE_TEST_WEBHOOK_SECRET` (secret de signature de la destination de test). Ne jamais mettre ces secrets dans le navigateur, le dépôt ou le chat.
4. Configurer les identifiants de prix de test en euros dans `STRIPE_TRAINING_ONCE`, `STRIPE_TRAINING_MONTHLY`, `STRIPE_COACHING_ONCE` et `STRIPE_COACHING_MONTHLY`. Activer le portail uniquement en environnement de test.
5. Diriger les événements de test vers `/functions/v1/stripe-test` sur le domaine Supabase de test. Sélectionner les événements Checkout session completed, expired, async_payment_succeeded et async_payment_failed, invoice.paid, invoice.payment_failed, invoice.voided et customer.subscription.created, updated et deleted. Les noms complets figurent dans `supabase/functions/stripe-test/core.mjs`. Vérifier la [signature](https://docs.stripe.com/webhooks/signature) et rejouer un événement pour contrôler la déduplication.
6. Dans Next.js, utiliser `STRIPE_PUBLISHABLE_KEY` de test et vérifier la cible Supabase. Une fois les prérequis réunis, définir `STRIPE_SANDBOX_ENABLED=true` dans la fonction et dans Next.js de test uniquement. Ouvrir `/stripe-test` avec un administrateur.

## Vérifications avant toute mise en service

Exécuter `node --test tests/stripe.test.mjs` puis `pnpm run build`. En environnement connecté, tester paiement accepté, refusé, différé, abandon, reprise, brouillon sans envoi, renouvellement, impayé et résiliation. Vérifier également le refus d’accès pour un élève.

Le journal de test ne délivre aucun accès. Avant la production, relier chaque dossier validé à un client et à une offre, vérifier montant, devise et état auprès de Stripe, traiter les événements reçus en double ou dans le désordre et définir les règles de remboursement et de suspension. Ne jamais ouvrir un cours sur la seule base du retour navigateur. Suivre les guides [Checkout](https://docs.stripe.com/checkout/fulfillment) et [abonnements](https://docs.stripe.com/billing/subscriptions/webhooks). Garder le suivi de présence indépendant du paiement.
