import type { HintId, StepId, TaskId } from "../engine/steps";

/** Textes en français. `**gras**` est permis. Une autre langue reprendra la même forme (D-3). */
export type Strings = typeof fr;

type StepText = {
  title: string;
  /** Où on est, et pourquoi c'est intéressant. */
  intro: string;
  goal: string;
  /** Complément dépliable, pour qui veut aller plus loin. */
  more: { question: string; answer: string[] };
  stamp: string;
  /** D'abord ce que le joueur vient d'accomplir, puis ce que ça amène. */
  win: string[];
};

const steps: Record<StepId, StepText> = {
  machine: {
    title: "La machine",
    intro: "Dédé est un carré tout simple, comme un pixel. Ses deux côtés sont des flèches, et quatre nombres disent où elles vont : c'est ce tableau qu'on appelle une **matrice**. Change les nombres, et Dédé change de forme.",
    goal: "Fais grandir et pivoter Dédé : amène chaque flèche sur l'étoile de sa couleur.",
    more: {
      question: "Que disent les quatre nombres ?",
      answer: [
        "Chaque flèche a deux nombres. Celui du haut dit de combien elle va vers la **droite**, celui du bas, de combien elle **monte**. Un nombre négatif va dans l'autre sens.",
        "Au départ, la corail vaut (1, 0) et la turquoise (0, 1) : un pas à droite, un pas vers le haut. Si tes maths te reviennent, ce sont les deux **vecteurs de base** du plan, et chaque colonne de la matrice dit où l'un d'eux arrive.",
        "Le plan entier suit le même mouvement que Dédé. C'est comme ça que les jeux vidéo tournent et agrandissent leurs images.",
        "Le curseur **Avant → Après** rejoue le mouvement, du plan intact au plan déformé.",
      ],
    },
    stamp: "ZOUM !",
    win: [
      "Tu viens de piloter une **matrice** ! La colonne corail, (2, 1), a envoyé un côté de Dédé 2 pas à droite et 1 vers le haut. La colonne turquoise, (−1, 2), a envoyé l'autre 1 pas à gauche et 2 vers le haut.",
      "Résultat : Dédé a pivoté, et son unique carreau en vaut maintenant 5. D'où sort ce 5 ? C'est ce que raconte le **déterminant**.",
    ],
  },
  area: {
    title: "L'aire",
    intro: "Quand une matrice déforme Dédé, combien de fois devient-il plus grand ? La réponse tient en un nombre : le **déterminant**. Au départ, Dédé couvre un seul carreau.",
    goal: "Donne à Dédé une aire de 6.",
    more: {
      question: "Pourquoi s'intéresser à l'aire ?",
      answer: [
        "Quatre nombres, c'est difficile à lire d'un coup d'œil. L'aire les résume en un seul : est-ce que cette matrice agrandit, rétrécit ou écrase ?",
        "Et la réponse vaut partout sur le plan. Un cercle, un chat ou une carte routière grandiraient autant de fois que Dédé.",
      ],
    },
    stamp: "MIAM !",
    win: [
      "Tu as réglé une matrice de **déterminant 6** : elle multiplie toutes les aires par 6, celle de Dédé comme celle de n'importe quel dessin.",
      "Est-ce la seule façon d'arriver à 6 ?",
    ],
  },
  shear: {
    title: "L'aire, penchée",
    intro: "Dédé couvre 6 carreaux. Peut-il changer de forme **sans** changer d'aire ? Essaie de faire glisser la flèche turquoise de côté.",
    goal: "Garde une aire de 6, sans aucun angle droit.",
    more: {
      question: "Comment peut-il pencher sans grandir ?",
      answer: [
        "Pense à une pile de cartes qu'on pousse de travers : elle penche, mais il y a toujours autant de cartes.",
        "C'est pour ça que des matrices bien différentes peuvent avoir le même déterminant.",
      ],
    },
    stamp: "ZWIP !",
    win: [
      "Tu as changé la matrice, mais pas son déterminant : toujours **6**. Il ne retient pas la forme de Dédé, seulement combien de fois il a grandi.",
      "Et si ce nombre tombait à zéro ?",
    ],
  },
  zero: {
    title: "Zéro",
    intro: "Une matrice peut agrandir Dédé. Peut-elle aussi le faire disparaître ? C'est le moment le plus important de l'histoire : à zéro, il se passe quelque chose d'**irréparable**.",
    goal: "Écrase Dédé, en gardant deux vraies flèches.",
    more: {
      question: "Pourquoi le zéro compte-t-il autant ?",
      answer: [
        "Déformer est une chose, revenir en arrière en est une autre. Certains codes secrets reposent là-dessus : on brouille un message avec une matrice, puis on **défait** le brouillage pour le lire.",
        "Tant que le déterminant n'est pas zéro, on peut toujours ramener le plan comme il était. À zéro, c'est fini.",
      ],
    },
    stamp: "SPLOUTCH !",
    win: [
      "**Déterminant 0** : tu as écrasé tout le plan sur une seule ligne. Glisse le curseur vers **Avant** : les étoiles A et B étaient séparées. Après, elles sont confondues, et rien ne permet de les démêler.",
      "Une clé secrète comme ça brouillerait ton message pour toujours, même pour toi.",
    ],
  },
  flip: {
    title: "L'envers",
    intro: "Juste avant zéro, Dédé est presque plat. Et juste **après** ? Pousse une flèche par-dessus l'autre, et surveille son visage.",
    goal: "Traverse le zéro et atteins −2.",
    more: {
      question: "Une aire négative, vraiment ?",
      answer: [
        "Non, une surface n'est jamais négative. Le signe moins est une information en plus : il dit que le plan a été **retourné**, comme une feuille qu'on regarde par derrière.",
        "Le déterminant dit donc deux choses à la fois : combien de fois ça grandit, et de quel côté on se trouve.",
      ],
    },
    stamp: "FLIP !",
    win: [
      "Tu as retourné le plan entier ! **Déterminant −2** : le 2 dit que les aires ont doublé, le moins dit que tout est à l'envers. D'ailleurs, le 1 de Dédé se lit maintenant comme dans un miroir.",
      "Il reste un mystère : comment trouver ce nombre sans compter les carreaux ?",
    ],
  },
  pieces: {
    title: "La formule",
    intro: "Jusqu'ici, tu regardais l'aire. Voici comment la **calculer**, avec les quatre nombres et rien d'autre. Dédé est enfermé dans une boîte, entouré de morceaux : on va les ranger pour que la place qu'il occupe devienne facile à mesurer.",
    goal: "Glisse les deux triangles qui brillent dans leur case pointillée.",
    more: {
      question: "Le jaune garde-t-il vraiment la même aire ?",
      answer: [
        "Oui. La boîte ne change pas, et les morceaux non plus : on les déplace sans les couper ni les superposer. La place qui reste a donc toujours la même aire que Dédé, même si elle change de forme.",
        "C'est une vraie démonstration, comme celles des mathématiciens. Elle tient en un dessin.",
      ],
    },
    stamp: "CLAC !",
    win: [
      "Tu viens de **démontrer** la formule ! Le jaune a gardé l'aire de Dédé, mais il se mesure maintenant sans effort : un rectangle de 3 sur 2, moins un coin de 1 sur 1.",
      "Avec n'importe quels nombres, ça donne **a × d − b × c**. À ton tour de choisir les tiens.",
    ],
  },
  numbers: {
    title: "À toi de calculer",
    intro: "Le grand rectangle multiplie les nombres d'une **diagonale** du tableau, a et d. Le coin qui manque multiplie ceux de l'autre, b et c. Change les nombres : le dessin et le calcul suivent.",
    goal: "Obtiens un déterminant de 10.",
    more: {
      question: "Et avec zéro ou des nombres négatifs ?",
      answer: [
        "Si le coin est aussi grand que le rectangle, il ne reste plus rien : c'est le déterminant **zéro**, celui qui écrase tout.",
        "La formule marche aussi avec des nombres négatifs, même si la boîte ne se dessine plus de la même façon. Dans La machine, les nombres étaient 2, −1, 1 et 2 : 2 × 2 − (−1) × 1 = 5. Voilà d'où sortaient les 5 carreaux de Dédé.",
        "Ici, les nombres sont limités pour que le dessin reste simple à lire.",
      ],
    },
    stamp: "EURÊKA !",
    win: [
      "Tu viens de calculer un **déterminant** avec la vraie formule, celle des cours d'algèbre linéaire : une diagonale multipliée, moins l'autre.",
      "Et toi, tu sais en plus ce qu'il raconte : combien de fois les aires grandissent, si tout s'écrase, et de quel côté on se trouve.",
    ],
  },
};

const tasks: Record<TaskId, string> = {
  coralOnStar: "Flèche corail sur son étoile",
  turquoiseOnStar: "Flèche turquoise sur son étoile",
  areaSix: "Aire de 6",
  noRightAngle: "Aucun angle droit",
  areaZero: "Aire de 0",
  twoArrows: "Deux vraies flèches",
  turnedOver: "Dédé à l'envers",
  minusTwo: "Déterminant de −2",
  coralPlaced: "Triangle corail dans sa case",
  turquoisePlaced: "Triangle turquoise dans sa case",
  resultTen: "Déterminant de 10",
};

/** `n` est l'aire déjà mise en forme, avec son signe. */
const hints: Record<HintId, (n: string) => string> = {
  coralDone: () => "La corail y est. À la turquoise !",
  turquoiseDone: () => "La turquoise y est. À la corail !",
  flippedEarly: () => "Oups, Dédé s'est retourné ! Ce mystère vient plus tard. Ramène-le à l'endroit.",
  areaZero: () => "Aire 0 : Dédé est tout plat !",
  areaLow: (n) => `Aire ${n}. Plus grand !`,
  areaHigh: (n) => `Aire ${n}. Un peu moins !`,
  stillSquare: () => "C'est bien 6, mais les coins sont droits. Penche-le !",
  areaLost: (n) => `Aire ${n}. Il faut revenir à 6.`,
  arrowGone: () => "Plat, oui, mais une flèche a disparu. Rends-lui une longueur !",
  almostFlat: () => "Tout près ! Aligne les deux flèches.",
  sameLine: () => "Que se passe-t-il quand les flèches pointent sur la même droite ?",
  onZero: () => "Pile à plat. Continue, traverse !",
  stillFront: (n) => `${n} : encore à l'endroit. Fais passer une flèche par-dessus l'autre.`,
  nowBack: (n) => `${n} : il est à l'envers ! Reste à viser −2.`,
  resultLow: (n) => `${n}. Il faut 10 : agrandis le rectangle, ou réduis le coin.`,
  resultHigh: (n) => `${n}. Il faut 10 : réduis le rectangle, ou agrandis le coin.`,
};

export const fr = {
  steps,
  tasks,
  taskDone: "fait",
  taskTodo: "à faire",
  hints,
  home: {
    title: "Dédé",
    subtitle: "et le nombre caché",
    lead: "Un petit carré, deux flèches, et un seul nombre qui sait tout ce qui va leur arriver : le **déterminant**.",
    start: "Entrer dans le portail",
    note: "Un didacticiel interactif en cinq scènes. On touche d'abord, la formule vient à la fin.",
  },
  motionOn: "Animations : oui",
  motionOff: "Animations : non",
  motionStop: "Arrêter les animations",
  motionPlay: "Activer les animations",
  goHome: "Accueil",
  restart: "Remettre au départ",
  skip: "Passer",
  next: "Continuer",
  progress: (n: number, total: number) => `Scène ${n} sur ${total}`,
  stage: "Le plan à déformer",
  arrows: ["Flèche corail", "Flèche turquoise"],
  arrowHelp: (name: string) => `${name}. Utilise les touches fléchées pour la déplacer.`,
  matrix: "La matrice : quatre nombres",
  /** Pour chaque nombre : ce que font ses deux boutons. */
  nudges: {
    a: ["Corail vers la gauche", "Corail vers la droite"],
    b: ["Turquoise vers la gauche", "Turquoise vers la droite"],
    c: ["Corail vers le bas", "Corail vers le haut"],
    d: ["Turquoise vers le bas", "Turquoise vers le haut"],
  },
  sheet: {
    name: "Dédé",
    size: "1 de large, 1 de haut",
    sides: (coral: string, turquoise: string) => `Côtés : ${coral} et ${turquoise}`,
    area: (n: string) => `Aire : ${n} ${n === "1" ? "carreau" : "carreaux"}`,
  },
  replay: "Rejoue la déformation",
  before: "Avant",
  after: "Après",
  scrub: "Avant et après la transformation",
  box: "La boîte de Dédé",
  pieces: {
    coral: "Triangle corail à ranger. Appuie sur Entrée pour le glisser dans sa case.",
    turquoise: "Triangle turquoise à ranger. Appuie sur Entrée pour le glisser dans sa case.",
  },
  tidy: { caption: "Range les morceaux", from: "Dédé", to: "Rangés", label: "Des morceaux autour de Dédé aux morceaux rangés" },
  equation: { label: "Le calcul", rectangle: "rectangle", corner: "coin" },
  meter: { area: "Aire", signed: "Déterminant" },
  tiles: (n: string) => `${n} carreaux couverts`,
  end: {
    lead: "Le nombre caché n'a plus de secret pour toi :",
    name: "le déterminant",
    recap: [
      ["Sa taille", "dit combien de fois les aires grandissent."],
      ["Zéro", "dit que tout est écrasé, sans retour possible."],
      ["Son signe", "dit si le plan a été retourné comme une crêpe."],
      ["Sa formule", "a × d − b × c : un rectangle, moins un coin."],
    ],
    beyond: "En 3D, il mesure des volumes. Au-delà, on ne peut plus dessiner, mais l'idée tient toujours.",
    soon: "À venir",
    next: [
      ["Le bac à sable", "Tout déformer, sans consigne."],
      ["Le cube", "Le même secret, en trois dimensions."],
      ["La clé secrète", "Brouiller un message avec une matrice, puis le retrouver."],
    ],
    again: "Rejouer",
  },
};
