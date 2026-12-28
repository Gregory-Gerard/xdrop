<div align="center">
    <img src="https://user-images.githubusercontent.com/56580353/123561797-d3a2b500-d7aa-11eb-928b-8adb1b89e51d.png">
    <p>https://xdrop.fr/</p>
</div>

# xDrop

Application de transfert de fichiers (ou de texte), rapide, simple, sans inscription et sans publicité. Elle simplifie surtout le transfert de fichiers personnels cross-device (entre un ordinateur et un téléphone par exemple)

## Comment ça marche ?

Cliquez sur « Choisir des fichiers » ou ouvrez le menu à droite du bouton pour ajouter un dossier. Vous pouvez aussi déposer des fichiers et des dossiers dans la fenêtre de xDrop ou y coller des fichiers.

Votre navigateur crée un ZIP par dossier avant l’envoi. Chaque ZIP conserve l’arborescence et compte pour un seul fichier. Pour inclure les dossiers vides, utilisez le glisser-déposer.

Après l’envoi, vous avez une heure pour récupérer vos fichiers sur n’importe quel appareil avec un code à 6 caractères (par exemple `K7M-4XP`). Vous pouvez le saisir en minuscules et sans tiret.

À partir de deux fichiers, « Tout télécharger » les regroupe dans un ZIP à mesure que le navigateur les reçoit. Le message reste hors du ZIP. Vous pouvez aussi télécharger chaque fichier séparément.

## Mais encore ?

- Limite à 10 GB par envoi
- Auto-suppression sous 1 heure (le but étant de se transférer des fichiers à soi-même ou encore dans l'open-space)
- Et c'est tout. Vous envoyez des fichiers et vous les récupérez, facilement.

## Développement avec Laravel Sail

Sur un nouveau clone, avec Docker, Composer et PHP 8.4.1 minimum, lancez ces commandes.

```sh
cp .env.example .env
composer install
./vendor/bin/sail up -d --wait
./vendor/bin/sail artisan key:generate
./vendor/bin/sail artisan migrate
./vendor/bin/sail npm ci
./vendor/bin/sail npm run build
```

Ouvrez [xDrop](http://localhost:8000). Par défaut, Sail stocke les fichiers en local. Lancez `./vendor/bin/sail artisan schedule:work` pour supprimer les transferts expirés et les envois abandonnés.

Utilisez `./vendor/bin/sail npm run dev` pour le hot reload de React. Inertia relie les routes Laravel aux pages React dans `resources/js/pages/`. Le front utilise TypeScript, Tailwind et shadcn avec Base UI (preset `b1D0eCA4`).

Jusqu’à 50 Mo inclus, le navigateur envoie le fichier en un seul PUT signé. Au-delà, il le découpe en morceaux de 16 Mo. Il envoie jusqu’à trois requêtes en parallèle. En cas de coupure, laissez l’onglet ouvert. Seuls les morceaux manquants repartent au retour du réseau. Les URL d’envoi expirent après deux heures.

Avec Scaleway, configurez le disque `s3` et `AWS_ENDPOINT`. Dans les règles CORS du bucket privé, autorisez `GET` et `PUT` pour l’origine exacte de l’application avec les en-têtes `Content-Type` et `X-Requested-With`. Le service worker de « Tout télécharger » nécessite HTTPS ou localhost.

Avant une PR, vérifiez le typage, le lint et le formatage avec `./vendor/bin/sail npm run typecheck`, `./vendor/bin/sail npm run lint` et `./vendor/bin/sail npm run format:check`. Côté PHP, lancez `./vendor/bin/sail pint --test` et `./vendor/bin/sail test`. Arrêtez les conteneurs avec `./vendor/bin/sail down`.
