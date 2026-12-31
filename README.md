# Lala's bday

Petit jeu pixel art à installer sur l'écran d'accueil (PWA). HTML, CSS et JavaScript, sans build.

- `contenu.js` : tous les textes. C'est le seul fichier à modifier.
- `pixels.js` : décors et personnages dessinés en Canvas.
- `son.js` : musique d'ambiance et bruitages synthétisés, lecture des deux morceaux.
- `musique/` : les morceaux de l'enveloppe et du poème, verrouillés (`.bin`, lisibles avec le lien privé), et deux morceaux de secours (`.m4a`).
- `polices/` : polices libres (OFL). Tout fonctionne sans connexion.
- `app.js` : enchaînement des scènes.
- `versions.py` : à lancer avant chaque publication (`python3 versions.py`), pour que les téléphones prennent tous les nouveaux fichiers d'un coup.

Test local : `python3 -m http.server 8761`, puis http://localhost:8761
