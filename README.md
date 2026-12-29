# Chilko TV Remote

Télécommande web tactile pour Chilko TV sur iPhone, plus générateur de profil WebClip iOS.

## Connexion

La télécommande fonctionne au mieux à l’adresse `/remote/index.html` servie par l’application Windows. Scannez le QR affiché sur le téléviseur; l’adresse et le jeton d’association sont alors renseignés automatiquement. Sinon, entrez l’IP LAN du PC et utilisez le jeton d’association de la session.

Le PC et l’iPhone doivent être sur le **même Wi-Fi** (ou le même partage de connexion). Autorisez le port **8787** du serveur Chilko TV dans le pare-feu Windows sur les réseaux privés.

GitHub Pages sert la page HTTPS; après saisie de l’adresse IPv4 du PC et du jeton affiché à l’écran, le bouton **Connecter** ouvre le point d’accès HTTP local du PC. Ce changement d’origine permet au WebSocket local de fonctionner sans tenter une connexion `ws://` bloquée depuis une page HTTPS. Le PC doit être allumé et accessible sur le réseau.

La télécommande comprend aussi un pavé directionnel qui envoie des événements clavier au lecteur actif, des commandes média, le lancement direct des plateformes et un champ de saisie de texte pour la recherche active. Les raccourcis affichent les favicons téléchargés et versionnés dans `assets/logos/`.

## Profil iPhone

Le générateur utilise directement l’URL GitHub Pages du projet :

```powershell
npm run profile
```

L’URL actuelle est `https://chillebosslofficiel-ctrl.github.io/chilko-tv-remote/`; le script accepte aussi un remplacement avec la variable `CHILKO_REMOTE_URL` ou un argument direct. Le profil `chilko-tv-remote.mobileconfig` installe un WebClip plein écran nommé **Chilko TV Remote**. Si `icon.png` est présent, il est incorporé en base64. Les deux UUID sont générés de nouveau à chaque génération.

Dans VS Code, utilisez les tâches **Chilko Remote: Générer le profil mobileconfig** et **Chilko Remote: Tester en local**. La tâche de test sert la page statique sur le port 4173; la connexion à la télécommande nécessite néanmoins l’application Windows sur le port 8787.

## Licence

MIT — voir [LICENSE](LICENSE).

## Version et contrôles

Version actuelle de la télécommande : `1.0.1`.

Le mode TV propose PWR, Guide, Menu, Info, CH+/−, VOL+/−, Muet, pistes, couleurs, applications et saisie de recherche. Le bouton **Manette** bascule vers le D-pad et les boutons A/B/X/Y reliés aux commandes réelles du PC.
