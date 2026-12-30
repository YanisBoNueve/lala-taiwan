// ============================================================
//  TOUS LES TEXTES DE L'APP SONT ICI. C'est le seul fichier à modifier.
// ============================================================
window.CONTENU = {
  titre: "Les cadeaux de Lala",
  prenom: "Lala",
  expediteur: "Ex",

  // === NOTIFICATION ===
  notification: "bon anniversaire oui oui ouvre moi ça",

  // === VENDEUSE DE BUBBLE TEA ===
  vendeuse: {
    accueil: "Bonsoir ! Un bubble tea ? Cadeau de la maison. Il paraît que c'est ton anniversaire.",
    choix: [
      { label: "Sucre à 100 %", reponse: "Voilà. Trois mois de Japon, et toujours aucune modération." },
      { label: "Sucre à 30 %, je suis raisonnable", reponse: "Je t'ai mis 100 % quand même. C'est ton anniversaire." },
    ],
    fin: "Rentre vite, ton téléphone va bientôt sonner. Ne me demande pas comment je le sais hehe😏...",
  },

  // === CE QUE LALA SE DIT EN MARCHANT ===
  pensees: {
    anniversaire: "En même temps c'est mon anniv donc logique ??",
  },

  // === LE CHAT ===
  chat: {
    caresser: "Caresser le chat",
    continuer: "Continuer la marche",
    quitter: "Quitter et terminer la marche",
    envies: { front: "Sur le front.", oreilleG: "Derrière l'oreille. Celle-là.", oreilleD: "L'autre oreille.", joueG: "La joue. Doucement.", joueD: "L'autre joue.", menton: "Sous le menton." },
    nez: "Pas le nez.",
    pattes: "Les pattes, c'est privé.",
    ventre: "Le ventre est un piège.",
    fin: "Il ronronne si fort que le trottoir vibre.",
  },

  // === ONGLET 1 : LE CASIER ===
  casier: {
    date: [2027, 1, 9],
    dateTexte: "Samedi 9 janvier",
    // Message affiché avant le jour J.
    important: "Le 9 janvier, tu recevras une notif. Ce jour-là, reviens sur cet onglet : les infos sur le lieu pour récupérer tes deux cadeaux seront ajoutées ici.",
    // À REMPLIR POUR LE JOUR J. Rien ne s'affiche dans l'app avant le 9 janvier.
    lieu: "",
    heure: "",
    precision: "",
    indices: [
      "Ils sont deux là-dedans. L'un vit vite, l'autre aime se répéter.",
      "Je ne les ai pas confiés à la Poste. Il y a des limites à la confiance.",
      "Prévois tes deux mains, et un peu de place chez toi.",
    ],
  },

  // === ONGLET 2 : L'INVITATION ===
  invitation: {
    date: [2027, 10, 29],
    blague: "En vrai c'est dans longtemps mais me préviens pas la veille, flemme d'y aller avec un autre date",
    sousTitre: ["deux gogoles", "qui se marchent dessus"],
    // Le bouton s'échappe à chaque appui. Première phrase : à sa place de base. La dernière reste.
    reflechir: ["Je réfléchis", "Hop, la réflexion terminée", "J'y vais vraiment avec un autre date ??"],
  },

  // === MUSIQUES ===
  // Fichiers audio enregistrés dans l'app : ils marchent sans connexion. "debut" est en secondes.
  musiques: {
    enveloppe: { fichier: "musique/enveloppe.m4a", debut: 0 },
    poeme: { fichier: "musique/poeme.m4a", debut: 0 },
  },

  // === ONGLET 3 : LA POÉSIE ===
  // Une ligne = un vers. Une ligne vide = un saut de strophe.
  poesie: `Tu as laissé trois mois de toi au Japon,
Taïwan t'attend, la valise est ouverte.
Moi, je suis resté compter les saisons
dans une ville un peu plus déserte.

On dit que le temps range les choses.
Le mien a tout laissé traîner :
ton rire, nos films, et quelques pauses
où je n'ai pas su te parler.

Je ne demande rien de grand ce soir,
juste une année qui te caresse,
et qu'on te garde une place dans le noir
quand un film commence et que rien ne presse.

Bon anniversaire, Lala.`,
  signature: "Ex",
};
