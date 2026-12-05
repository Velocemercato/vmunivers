# VM AUTO STUDIO — V1
Prototype isolé, sans dépendance payante ni modification de l'accueil. Servir le dépôt avec `python3 -m http.server 8101` et ouvrir /auto-studio/. Ne pas utiliser pour des données sensibles : stockage local, pas d'authentification serveur, pas de secrets. Le dépôt est public.
## Réalisé
Interface mobile, file de dossiers, dédoublonnage par titre et format, liste des éléments manquants, export JSON. Sept assertions de logique ont été exécutées sur les fonctions avant commit ; le navigateur et le déploiement n'ont pas été testés.
## À intégrer avant production
1. Authentification serveur et stockage privé persistant.
2. Agent éditorial : recherche sourcée, script, métadonnées et contrôle originalité. Les déclarations de droits ne constituent pas une preuve.
3. Rendu vidéo : vérifier quota, licence et disponibilité du moteur TTS et de rendu ; plafond de dépense supplémentaire zéro, aucun achat automatique.
4. Publication : adaptateur officiel YouTube / Metricool côté serveur ; utiliser uniquement un média final vérifié, droits validés, clé d'idempotence, statut confirmé par la plateforme ; ne jamais publier deux fois. Pas de clé dans le navigateur ou GitHub.
5. Tests bout en bout avec vidéo non répertoriée, puis publication publique contrôlée ; conserver la chaîne existante et les tâches JT en activité.
6. Catalogue de produits numériques originaux, sans marque tierce non autorisée ; validation des prix et engagements commerciaux avant vente.
Aucune intégration réelle de rendu, publication ou vente n'est active dans cette V1. La page n'est pas privée par authentification ; noindex n'est pas une protection. Ne pas déployer sur le site public sans protection appropriée.
