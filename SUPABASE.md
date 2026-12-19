# Configuration Supabase

Le site comporte un annuaire public de joueurs. Chaque profil affiche un pseudo public et son Living Dex. Chaque joueur ne peut modifier que ses propres captures et doit valider la double authentification TOTP. L'inscription publique reste desactivee; les comptes sont ajoutes manuellement dans Supabase.

## Mise en place

1. Cree un projet sur [Supabase](https://supabase.com/).
2. Dans **Authentication > Users**, cree d'abord ton compte avec **Add user**. N'active pas les inscriptions publiques.
3. Dans **SQL Editor**, execute [`supabase/schema.sql`](./supabase/schema.sql). Il met a niveau la table existante sans supprimer les captures; si elle contient des captures et qu'un seul compte Auth existe, il les attribue a ce compte. Execute cette migration avant de creer les comptes des autres joueurs.
4. Dans **Project Settings > API**, copie l'URL du projet et la cle **publishable** (ou l'ancienne cle `anon`) dans [`JS/supabase-config.js`](./JS/supabase-config.js).
5. Publie le site en HTTPS. Au premier login, chaque joueur choisit un pseudo public et configure Google Authenticator avec le QR code; ensuite son code sera demande a chaque connexion avant toute modification.
6. Pour inviter un joueur, cree son utilisateur dans **Authentication > Users**. Il se connectera avec les identifiants que tu lui fournis, validera son MFA et choisira son pseudo. Les visiteurs peuvent ensuite le trouver dans l'annuaire.

La cle publishable/anon est faite pour etre utilisee dans le navigateur. La lecture des profils et des dex est publique; les regles RLS exigent que toute ecriture soit authentifiee, limitee au joueur proprietaire et validee en MFA AAL2. Ne place jamais la cle `service_role` dans les fichiers du site.

Une fois connecte avec le MFA, l'onglet **Profil** permet de modifier le pseudo, l'adresse e-mail de connexion et le mot de passe. Le changement d'e-mail peut necessiter une confirmation envoyee par Supabase. L'action de reinitialisation du MFA supprime le facteur TOTP et deconnecte le joueur; a la prochaine connexion, il pourra scanner un nouveau QR code.

Conserve la cle manuelle TOTP dans un endroit securise. Si tu n'as pas scanne le QR code mais qu'un code est demande, deconnecte-toi puis supprime le facteur existant dans **Authentication > Users**, sur la fiche du compte joueur; reconnecte-toi pour obtenir un nouveau QR code. La meme reinitialisation par l'administrateur est necessaire en cas de perte de l'appareil.

Si ce navigateur contient encore d'anciennes captures locales, une proposition d'import apparaitra apres la premiere connexion lorsque la base est vide.
