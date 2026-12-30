# Inventaire fonctionnel — parcours publics et patients

Source examinée `.worktrees/reouverture-janvier-2027/`. Les chemins ci-dessous sont relatifs à ce worktree. Priorité P1 pour les parcours essentiels à préserver, P2 pour les contenus et services à maintenir ou à arbitrer. Inventaire par lecture du code uniquement.

## Site public

| Fonction | Routes et preuves | Conditions et conservation |
|---|---|---|
| Accueil | `src/pages/index.astro`, `src/components/home/` | P1. Présentation, domaines, processus, qualifications, tarifs et FAQ, accès à la réservation. Sections et ancres à conserver lors de la refonte. |
| Présentation | `/a-propos/`, `src/pages/a-propos.astro` | P1. Présentation de la praticienne et fil d’Ariane. |
| Prestations | `/services/` et sous-pages thérapie individuelle, de couple, familiale, anxiété Montpellier, troubles alimentaires, `src/pages/services/` | P1. Pages spécialisées et accès depuis le site, conserver les URL et le référencement local ou prévoir des redirections. |
| Articles | `/blog/`, `/blog/[slug]/`, `src/pages/blog/`, `src/content/blog/` | P2. Liste et fiches issues des contenus de collection. Préserver les liens existants. |
| Contact | `/contact/`, `src/pages/contact.astro`, `src/components/contact/`, `src/pages/api/contact.ts` | P1. Coordonnées, carte, lien de réservation et formulaire. POST valide les données, limite à 3 requêtes par IP en 10 minutes et envoie un courriel avec adresse de réponse du visiteur. |
| Informations et erreurs | `/mentions-legales/`, `/confidentialite/`, `/cgv/`, `/accessibilite/`, `src/pages/` et `404.astro` | P1. Maintenir les pages légales, la confidentialité, l’accessibilité et une page d’erreur. |

## Réservation et suivi

| Fonction | Routes et preuves | Conditions et conservation |
|---|---|---|
| Ouverture des demandes | `/rendez-vous/`, `src/pages/rendez-vous.astro`, `src/config/booking.config.ts` | P1. `BOOKING_OPEN = true` dans le worktree examiné. Si désactivé, carte de pause et contact, retrait de l’action de réservation des données structurées et réponse 503 au POST public avant tout effet de bord. La disponibilité et la saisie administrative restent indépendantes. |
| Formulaire | `src/components/booking/BookingWizard.tsx`, `src/hooks/useBooking.ts` | P1. Type individuel, couple ou famille, mode cabinet ou vidéo, durée 60 ou 90 minutes, créneau, coordonnées et motif, récapitulatif puis accusé de réception. |
| Disponibilités | `GET /api/availability/`, `src/pages/api/availability.ts`, `src/lib/appointment-eligibility.ts` | P1. Mode et durée obligatoires, portée publique utilisée par le formulaire. Créneaux selon calendrier, règles de présence et conflits. Cabinet mercredi et jeudi, vidéo lundi, mardi et vendredi selon la présentation publique. |
| Demande | `POST /api/appointments/`, `src/pages/api/appointments/index.ts` | P1. Validation des coordonnées et du motif, délai minimal d’une heure, horaires ouvrés, mode admissible, conflits et marges. Limite de 5 requêtes par IP en 15 minutes. Prix calculé côté serveur, création au statut en attente, courriels au patient et à la praticienne. Une demande ne vaut pas confirmation. |
| Report proposé | `/rdv/accepter-report/?id=…&token=…`, `src/pages/rdv/accepter-report.astro`, `src/pages/api/appointments/[id].ts`, `src/lib/secure-links.ts` | P1. Lien signé lié au rendez-vous et au créneau proposé, contrôle UUID, existence, validité, statut et expiration. Acceptation publique par jeton, protection contre la réutilisation concurrente. Autres actions de modification réservées à une session administrative. |
| Retour de parcours | `/rdv/merci/`, `src/pages/rdv/merci.astro` | P1. Messages selon la source de retour, demande confirmée, paiement en attente ou confirmé. Paramètres facultatifs de récapitulatif. Préserver les variantes et les liens déjà envoyés. |
| Paiement vidéo | `src/pages/api/stripe-webhook.ts`, `src/lib/stripe.ts`, `src/lib/credits.ts` | P1. Prépaiement vidéo, notification Stripe et rapprochement avec le rendez-vous. Présentiel réglé sur place. Les avoirs internes peuvent couvrir une séance vidéo sans nouveau paiement. |
| Invitations | `/api/calendar/invite/[id]/`, `src/pages/api/calendar/invite/[id].ts`, `src/lib/google-calendar.ts` | P1. Invitation calendrier liée au rendez-vous, conserver les liens et la gestion du calendrier lors de la confirmation et du report. |
| Courriels | `src/emails/`, `src/lib/resend.ts`, `src/lib/notifications.ts` | P1. Accusés de réception, demandes à la praticienne, confirmations, reports et paiement. Maintenir les liens signés et les messages en français. |
| Réponse à un avis | `/api/send-review-email/`, `src/pages/api/send-review-email.ts` | P2. Fonction d’envoi à conserver sous réserve des contrôles existants. |
| Supervision | `/api/health/`, `src/pages/api/health.ts` | P1 technique. Point de contrôle de disponibilité à préserver avec les intégrations. |

## Points de vigilance

- Les pages publiques sont principalement statiques. Les API et la page d’acceptation du report sont rendues côté serveur.
- Les URL appelées depuis le navigateur suivent la convention de barre oblique finale.
- Les états de paiement et de confirmation sont distincts. Un paiement reçu peut aussi provenir d’un avoir interne.
- Les intégrations reposent sur la base de données, Google Calendar, Stripe et l’envoi de courriels. Le comportement réel des services externes n’a pas été vérifié ici.
