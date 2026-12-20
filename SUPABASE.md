# Configuration Supabase

Le site est un Living Dex personnel avec un seul compte proprietaire. Les captures restent consultables publiquement; seules les modifications du compte proprietaire, apres validation du MFA TOTP, sont autorisees. Les inscriptions publiques doivent rester desactivees.

## Installation et retour au stockage personnel

1. Dans **Authentication > Users**, cree ton compte Supabase si ce n'est pas deja fait.
2. Fais une sauvegarde de la base avant la migration. Dans **SQL Editor**, execute [`supabase/schema.sql`](./supabase/schema.sql). Le script convertit les captures du modele multi-joueurs au format historique, une ligne par Pokemon, conserve les donnees du proprietaire, supprime les pseudos publics et bloque l'edition par les autres comptes Auth.
3. La migration identifie le proprietaire depuis l'unique profil existant. S'il y a plusieurs profils ou des captures appartenant a plusieurs joueurs, le script s'arrete sans convertir ni supprimer les captures; il faudra resoudre ces proprietaires explicitement avant de le relancer.
4. Dans **Project Settings > API**, configure l'URL du projet et la cle **publishable** (ou l'ancienne cle `anon`) dans [`JS/supabase-config.js`](./JS/supabase-config.js).
5. Publie le site en HTTPS. A la premiere connexion, configure Google Authenticator avec le QR code; les connexions suivantes exigent le code TOTP avant toute modification.

Le proprietaire du dex est conserve dans le schema prive Supabase et initialise une seule fois par le script. Les autres comptes Auth ne peuvent pas modifier les captures, meme s'ils existent encore dans le projet. La lecture est publique. Ne place jamais la cle `service_role` dans les fichiers du site.

L'onglet **Profil** permet toujours au proprietaire de modifier son adresse e-mail et son mot de passe, et de reinitialiser le MFA. Le changement d'adresse peut necessiter une confirmation e-mail Supabase. Une reinitialisation MFA supprime le facteur TOTP et deconnecte le compte.

Si ce navigateur contient encore d'anciennes captures locales, l'application proposera de les importer dans la base lorsque celle-ci est vide.

## Importer l'export CSV des captures

Le fichier [`migrations/shiny-csv-import.json`](./migrations/shiny-csv-import.json) contient les captures de l'export CSV converties au format d'import de l'application. Il regroupe les doublons par espèce en conservant la ligne avec le plus de champs renseignés, puis la plus récente en cas d'égalité. Le surnom, le lieu, l'usage du Charme chromatique ainsi que la date et l'heure sont conservés.

1. Exécute de nouveau `supabase/schema.sql` afin d'ajouter les colonnes `nickname`, `location`, `shiny_charm` et `obtained_time`, puis déploie la version à jour du site.
2. Connecte-toi au compte propriétaire et valide la double authentification.
3. Exporte d'abord le dex actuel pour en garder une sauvegarde, puis utilise **Importer** et sélectionne `migrations/shiny-csv-import.json`. L'import remplace les entrées en base par celles du fichier.

Les captures et ces métadonnées sont consultables publiquement conformément aux règles actuelles de lecture du dex.
