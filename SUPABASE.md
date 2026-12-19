# Configuration Supabase

Le dex est public en lecture. Les modifications exigent un compte editeur et une double authentification TOTP. L'inscription publique doit rester desactivee; les comptes editeurs sont ajoutes manuellement dans Supabase.

## Mise en place

1. Cree un projet sur [Supabase](https://supabase.com/).
2. Dans **SQL Editor**, execute [`supabase/schema.sql`](./supabase/schema.sql). Si tu l'avais deja execute, relance-le pour appliquer les politiques RLS qui exigent maintenant le niveau MFA AAL2 pour toute ecriture.
3. Dans **Authentication > Users**, cree ton compte editeur avec **Add user**. N'active pas les inscriptions publiques dans les reglages d'authentification.
4. Dans **Project Settings > API**, copie l'URL du projet et la cle **publishable** (ou l'ancienne cle `anon`) dans [`JS/supabase-config.js`](./JS/supabase-config.js).
5. Publie le site en HTTPS. Au premier login, le site affiche un QR code a scanner dans Google Authenticator; saisis ensuite le code a 6 chiffres pour activer le MFA. Aux connexions suivantes, le code de l'application sera demande avant d'autoriser les modifications.

La cle publishable/anon est faite pour etre utilisee dans le navigateur. La lecture reste publique, mais les regles RLS et l'import JSON exigent une session authentifiee avec le niveau MFA AAL2. Ne place jamais la cle `service_role` dans les fichiers du site.

Conserve la cle manuelle TOTP dans un endroit securise. Si tu n'as pas scanne le QR code mais qu'un code est demande, deconnecte-toi puis supprime le facteur existant dans **Authentication > Users**, sur la fiche du compte editeur; reconnecte-toi pour obtenir un nouveau QR code. La meme reinitialisation par l'administrateur est necessaire en cas de perte de l'appareil.

Si ce navigateur contient encore d'anciennes captures locales, une proposition d'import apparaitra apres la premiere connexion lorsque la base est vide.
