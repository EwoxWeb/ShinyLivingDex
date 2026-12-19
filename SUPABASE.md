# Configuration Supabase

Le dex est public en lecture. Seuls les comptes authentifies peuvent modifier les captures. L'inscription publique doit rester desactivee; les comptes editeurs sont ajoutes manuellement dans Supabase.

## Mise en place

1. Cree un projet sur [Supabase](https://supabase.com/).
2. Dans **SQL Editor**, execute [`supabase/schema.sql`](./supabase/schema.sql).
3. Dans **Authentication > Users**, cree ton compte editeur avec **Add user**. N'active pas les inscriptions publiques dans les reglages d'authentification.
4. Dans **Project Settings > API**, copie l'URL du projet et la cle **publishable** (ou l'ancienne cle `anon`) dans [`JS/supabase-config.js`](./JS/supabase-config.js).
5. Publie le site en HTTPS. Les visiteurs peuvent consulter le dex; connecte-toi avec le compte cree a l'etape 3 pour le modifier.

La cle publishable/anon est faite pour etre utilisee dans le navigateur. Les regles RLS du schema autorisent la lecture publique et limitent les ecritures aux sessions authentifiees. Ne place jamais la cle `service_role` dans les fichiers du site.

Si ce navigateur contient encore d'anciennes captures locales, une proposition d'import apparaitra apres la premiere connexion lorsque la base est vide.
