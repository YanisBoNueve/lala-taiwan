// ============================================================
//  TOUS LES TEXTES DE L'APP SONT ICI. C'est le seul fichier à modifier.
// ============================================================
window.CONTENU = {
  prenom: "Lala",
  expediteur: "Ex",

  // === NOTIFICATION ===
  notification: "Bon anniversaire. J'ai trois choses pour toi. Ouvre, ça ne mord pas.",

  // === VENDEUSE DE BUBBLE TEA ===
  vendeuse: {
    accueil: "Bonsoir ! Un bubble tea ? Cadeau de la maison. Il paraît que c'est ton anniversaire.",
    choix: [
      { label: "Sucre à 100 %", reponse: "Voilà. Trois mois de Japon, et toujours aucune modération." },
      { label: "Sucre à 30 %, je suis raisonnable", reponse: "Je t'ai mis 100 % quand même. C'est ton anniversaire." },
    ],
    fin: "Rentre vite, ton téléphone va bientôt sonner. Ne me demande pas comment je le sais.",
  },

  // === ONGLET 1 : LE CASIER ===
  casier: {
    date: [2027, 1, 9],
    dateTexte: "Samedi 9 janvier",
    indices: [
      "Ils sont deux là-dedans. L'un vit vite, l'autre aime se répéter.",
      "Je ne les ai pas confiés à la Poste. Il y a des limites à la confiance.",
      "Prévois tes deux mains, et un peu de place chez toi.",
    ],
  },

  // === ONGLET 2 : L'INVITATION ===
  invitation: {
    date: [2027, 10, 29],
    blague: "Oui, c'est dans longtemps. Mais ne m'oblige pas à y aller avec un autre date.",
    reflechir: ["Je réfléchis", "Toujours pas ?", "J'ai déjà les places, hein", "Bon. Je demande à ma mère ?"],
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
