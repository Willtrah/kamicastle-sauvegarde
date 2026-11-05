/**
 * Vocabulaire du moteur de score.
 *
 * Ces listes servent à RECONNAÎTRE ce qu'une annonce demande (synonymes français/anglais).
 * Elles ne décrivent PAS Joanna : ce qu'elle possède est toujours vérifié dans
 * profil/joanna_profil.yaml grâce au champ `profil` de chaque entrée.
 */
import type { Specialite } from "../../shared/types";

/* ------------------------------------------------------------------ */
/* Spécialités                                                         */
/* ------------------------------------------------------------------ */

export interface MotsSpecialite {
  /** Termes qui désignent clairement la spécialité. */
  coeur: string[];
  /** Termes du même métier, moins précis (ex. « animateur 2D » sans « cut-out »). */
  voisins: string[];
}

export const MOTS_SPECIALITE: Record<Specialite, MotsSpecialite> = {
  cut_out_2d: {
    coeur: [
      "cut out", "cutout", "cutouts", "papier decoupe", "papiers decoupes", "animation en decoupage",
      "animation decoupage", "puppet animation", "animation de puppets", "animation puppet", "animation 2d rig*",
      "2d rigged animation", "harmony animator", "animateur harmony", "animatrice harmony",
    ],
    voisins: [
      "animateur 2d", "animatrice 2d", "animateur trice 2d", "animateur rice 2d", "2d animator", "2d animators",
      "animation 2d", "2d animation", "animateur", "animatrice", "animator", "animateurs",
    ],
  },
  layout_posing: {
    coeur: [
      "layout posing", "layout pose", "posing artist", "poseur", "poseuse", "chara layout", "character layout",
      "layout personnage", "layout personnages", "layout perso", "layout persos", "key pose artist", "pose artist",
      "posing 2d", "2d posing",
    ],
    voisins: ["layout 2d", "2d layout", "layout artist", "layouteur", "layouteuse", "layout"],
  },
  video_mapping: {
    coeur: [
      "video mapping", "videomapping", "projection mapping", "mapping video", "video projection mapping",
      "mapping architectural", "mapping monumental", "mapping",
    ],
    voisins: [
      "regie video", "regisseur video", "regisseuse video", "technicien video", "technicienne video",
      "videoprojection", "video projection", "media server", "serveur media", "technicien audiovisuel",
      "technicienne audiovisuelle", "av technician", "projectionniste", "scenographie video",
    ],
  },
};

/** Expressions qui contiennent un mot-clé sans parler du métier (retirées avant l'analyse).
 *  Les poseurs du bâtiment (« métreur poseur », « poseur de menuiseries »…) ne sont pas des poseurs d'animation. */
export const FAUX_AMIS = [
  "uv mapping", "mapping uv", "texture mapping", "tone mapping", "data mapping", "mapping de donnees",
  "metreur poseur", "monteur poseur", "menuisier poseur", "poseur menuisier", "poseur installateur",
  "poseur de menuiserie*", "poseur menuiserie*", "poseur en menuiserie*", "poseur de fenetre*", "poseur de cuisine*",
  "poseur de sol*", "poseur de carrelage", "poseur de parquet*", "poseur de canalisation*",
  // Mise en page de circuits intégrés ou de cartes électroniques : pas du layout d'animation.
  "ic layout*", "layout ic", "analog layout*", "mask layout*", "pcb layout*", "layout pcb",
];

/* ------------------------------------------------------------------ */
/* Logiciels                                                           */
/* ------------------------------------------------------------------ */

export interface EntreeLogiciel {
  nom: string;
  motifs: string[];
  /** Détection complémentaire pour les mots ambigus (ex. « illustrator » seul désigne aussi un métier). */
  aussiSi?: (texte: string) => boolean;
}

/** L'ordre compte : un motif trouvé est retiré du texte (« Toon Boom Storyboard Pro » ne compte pas comme Harmony). */
export const LOGICIELS: EntreeLogiciel[] = [
  { nom: "Toon Boom Storyboard Pro", motifs: ["toon boom storyboard pro", "storyboard pro", "storyboardpro"] },
  { nom: "Toon Boom Harmony", motifs: ["toon boom harmony", "harmony", "toon boom"] },
  { nom: "TVPaint", motifs: ["tvpaint", "tv paint"] },
  { nom: "Moho", motifs: ["moho", "anime studio pro"] },
  { nom: "Adobe Animate", motifs: ["adobe animate", "animate cc", "adobe flash"] },
  { nom: "Blender", motifs: ["blender"] },
  { nom: "After Effects", motifs: ["adobe after effects", "after effects", "aftereffects", "after effect"] },
  {
    nom: "Illustrator",
    motifs: ["adobe illustrator", "illustrator cc"],
    aussiSi: (t) => / photoshop /.test(` ${t} `) && / illustrator /.test(` ${t} `),
  },
  { nom: "Photoshop", motifs: ["adobe photoshop", "photoshop"] },
  { nom: "Krita", motifs: ["krita"] },
  { nom: "Clip Studio Paint", motifs: ["clip studio paint", "clip studio"] },
  { nom: "Procreate", motifs: ["procreate"] },
  { nom: "Spine", motifs: ["spine 2d", "esoteric spine"] },
  { nom: "Live2D", motifs: ["live2d", "live 2d"] },
  { nom: "Maya", motifs: ["autodesk maya", "maya"] },
  { nom: "3ds Max", motifs: ["3ds max", "3dsmax", "3d studio max"] },
  { nom: "Cinema 4D", motifs: ["cinema 4d", "c4d"] },
  { nom: "Nuke", motifs: ["nuke"] },
  { nom: "Premiere Pro", motifs: ["adobe premiere", "premiere pro"] },
  { nom: "DaVinci Resolve", motifs: ["davinci resolve", "davinci"] },
  { nom: "MadMapper", motifs: ["madmapper", "mad mapper"] },
  { nom: "Resolume", motifs: ["resolume arena", "resolume avenue", "resolume"] },
  { nom: "Millumin", motifs: ["millumin"] },
  { nom: "TouchDesigner", motifs: ["touchdesigner", "touch designer"] },
  { nom: "Notch", motifs: ["notch"] },
  { nom: "Watchout", motifs: ["dataton watchout", "watchout"] },
  { nom: "Isadora", motifs: ["isadora"] },
  { nom: "HeavyM", motifs: ["heavym", "heavy m"] },
  { nom: "disguise", motifs: ["disguise d3", "d3 disguise", "serveur disguise", "disguise designer"] },
  { nom: "Unreal Engine", motifs: ["unreal engine", "unreal"] },
  { nom: "Unity", motifs: ["unity 3d", "unity3d", "moteur unity"] },
  { nom: "Kitsu", motifs: ["kitsu"] },
  { nom: "ShotGrid", motifs: ["shotgrid", "shotgun", "flow production tracking"] },
];

/* ------------------------------------------------------------------ */
/* Compétences métier                                                  */
/* ------------------------------------------------------------------ */

export interface EntreeCompetence {
  libelle: string;
  /** Formulations possibles dans une annonce. */
  motifs: string[];
  /** Termes cherchés dans le profil de Joanna (compétences, formations) pour savoir si elle la possède. */
  profil: string[];
}

/** L'ordre compte aussi : les expressions longues avant les courtes (« rigging 3D » avant « rigging »). */
export const COMPETENCES: EntreeCompetence[] = [
  { libelle: "animation 3D", motifs: ["animation 3d", "3d animation", "animateur 3d", "animatrice 3d", "3d animator", "rigging 3d", "rig 3d"], profil: ["animation 3d"] },
  { libelle: "modélisation 3D", motifs: ["modelisation", "modeling", "modelling"], profil: ["modelisation"] },
  { libelle: "layout décor", motifs: ["layout decor", "layout decors", "layout de decor", "layout de decors", "background layout", "bg layout", "layout bg"], profil: ["layout decor"] },
  { libelle: "storyboard", motifs: ["storyboard", "storyboards", "story board", "storyboarder", "storyboardeur", "storyboardeuse"], profil: ["storyboard"] },
  { libelle: "acting", motifs: ["acting", "jeu d acteur", "jeu des personnages"], profil: ["acting"] },
  { libelle: "lip-sync", motifs: ["lip sync", "lipsync", "synchro labiale", "synchronisation labiale"], profil: ["lip sync"] },
  { libelle: "body mechanics", motifs: ["body mechanics", "mecanique du corps", "mecanique corporelle"], profil: ["body mechanics"] },
  { libelle: "key poses", motifs: ["key pose", "key poses", "key posing", "poses cles", "pose cle", "poses clefs"], profil: ["key posing", "key poses"] },
  { libelle: "rough", motifs: ["rough", "roughs"], profil: ["rough"] },
  { libelle: "clean", motifs: ["clean", "cleanup", "clean up", "nettoyage"], profil: ["clean"] },
  { libelle: "colorisation", motifs: ["colorisation", "mise en couleur", "coloring", "colouring", "ink and paint"], profil: ["colorisation"] },
  { libelle: "rigging 2D", motifs: ["rigging", "rig", "rigs", "riggeur", "riggeuse", "rigger", "setup personnage", "setup des personnages"], profil: ["rig*"] },
  { libelle: "deformers", motifs: ["deformer", "deformers", "deformeur", "deformeurs"], profil: ["deformers"] },
  { libelle: "puppets", motifs: ["puppet", "puppets", "pantin", "pantins"], profil: ["puppet*"] },
  { libelle: "animation de props", motifs: ["props", "accessoires", "elements secondaires"], profil: ["props"] },
  { libelle: "respect du modèle", motifs: ["on model", "respect du modele", "respect des modeles", "respecter le modele", "model sheet", "model sheets", "fidelite au modele"], profil: ["respect du modele"] },
  { libelle: "animation traditionnelle", motifs: ["animation traditionnelle", "traditional animation", "tradigital*", "2d traditionnelle", "frame by frame", "image par image"], profil: ["tradigital*"] },
  { libelle: "scènes d'action", motifs: ["scenes d action", "sequences d action", "action scenes", "action sequences", "combat", "combats", "fight scenes"], profil: ["animation d action", "scenes d action"] },
  { libelle: "mise en scène", motifs: ["mise en scene", "staging"], profil: ["mise en scene"] },
  { libelle: "character design", motifs: ["character design", "chara design", "design de personnage", "design de personnages", "design personnages"], profil: ["character design"] },
  { libelle: "design de créatures", motifs: ["creature design", "creature", "creatures"], profil: ["creatures"] },
  { libelle: "concept art", motifs: ["concept art", "developpement visuel", "visual development", "visdev"], profil: ["concept art", "developpement visuel"] },
  { libelle: "motion design", motifs: ["motion design", "motion designer", "motion graphics"], profil: ["motion design"] },
  { libelle: "beat-sync", motifs: ["beat sync", "synchro musicale", "synchronisation musicale"], profil: ["beat sync"] },
  { libelle: "puppets de foule", motifs: ["foule", "foules", "crowd"], profil: ["foule"] },
  { libelle: "production de série TV", motifs: ["serie tv", "series tv", "serie televisee", "tv series", "tv show", "serie d animation", "serie animee"], profil: ["serie"] },
  { libelle: "compositing", motifs: ["compositing", "compositeur", "compositrice"], profil: ["compositing"] },
  { libelle: "effets visuels (FX)", motifs: ["fx", "vfx", "effets speciaux", "effets visuels"], profil: ["fx"] },
  { libelle: "décors (background)", motifs: ["background painting", "background artist", "decorateur", "decoratrice", "peinture de decors"], profil: ["decor"] },
  { libelle: "programmation", motifs: ["programmation", "scripting", "python", "glsl", "creative coding"], profil: ["programmation"] },
  { libelle: "calage de vidéoprojecteurs", motifs: ["calage", "edge blending", "blending", "warping", "videoprojecteurs", "videoprojecteur"], profil: ["calage"] },
  { libelle: "réseau et protocoles (DMX, Art-Net, NDI)", motifs: ["dmx", "artnet", "art net", "ndi", "protocole osc"], profil: ["dmx"] },
  { libelle: "habilitation électrique", motifs: ["habilitation electrique"], profil: ["habilitation electrique"] },
  { libelle: "permis B", motifs: ["permis b", "permis de conduire", "driving licence", "driving license"], profil: ["permis"] },
  { libelle: "travail en hauteur", motifs: ["travail en hauteur", "nacelle", "caces"], profil: ["nacelle"] },
];

/* ------------------------------------------------------------------ */
/* Langues                                                             */
/* ------------------------------------------------------------------ */

export const LANGUES: { langue: string; motifs: string[] }[] = [
  { langue: "anglais", motifs: ["anglais", "english"] },
  { langue: "allemand", motifs: ["allemand", "german", "deutsch"] },
  { langue: "espagnol", motifs: ["espagnol", "spanish", "espanol"] },
  { langue: "néerlandais", motifs: ["neerlandais", "dutch", "nederlands", "flamand"] },
  { langue: "italien", motifs: ["italien", "italian", "italiano"] },
  { langue: "portugais", motifs: ["portugais", "portuguese"] },
  { langue: "danois", motifs: ["danois", "danish"] },
  { langue: "japonais", motifs: ["japonais", "japanese"] },
  { langue: "français", motifs: ["francais", "french"] },
];

export const NIVEAU_COURANT = ["courant", "fluent", "fluently", "bilingue", "bilingual", "natif", "native", "c1", "c2", "excellent"];
export const NIVEAU_NOTIONS = ["notions", "basique", "basic", "scolaire", "a1", "a2"];

/* ------------------------------------------------------------------ */
/* Expérience                                                          */
/* ------------------------------------------------------------------ */

export const MOTS_SENIOR = ["senior", "confirme", "confirmee", "experimente", "experimentee", "lead", "superviseur", "superviseuse", "supervisor", "chef d equipe", "head of"];
export const MOTS_JUNIOR = ["junior", "debutant", "debutante", "jeune diplome", "jeune diplomee", "premiere experience", "entry level", "graduate", "debutants acceptes"];

/* ------------------------------------------------------------------ */
/* Lieux                                                               */
/* ------------------------------------------------------------------ */

export const PAYS: Record<string, { nom: string; motifs: string[] }> = {
  FR: { nom: "France", motifs: ["france"] },
  BE: { nom: "Belgique", motifs: ["belgique", "belgium", "belgie"] },
  LU: { nom: "Luxembourg", motifs: ["luxembourg"] },
  CH: { nom: "Suisse", motifs: ["suisse", "switzerland", "schweiz"] },
  ES: { nom: "Espagne", motifs: ["espagne", "spain", "espana"] },
  PT: { nom: "Portugal", motifs: ["portugal"] },
  DE: { nom: "Allemagne", motifs: ["allemagne", "germany", "deutschland"] },
  NL: { nom: "Pays-Bas", motifs: ["pays bas", "netherlands", "nederland", "hollande"] },
  DK: { nom: "Danemark", motifs: ["danemark", "denmark", "danmark"] },
  SE: { nom: "Suède", motifs: ["suede", "sweden", "sverige"] },
  NO: { nom: "Norvège", motifs: ["norvege", "norway"] },
  FI: { nom: "Finlande", motifs: ["finlande", "finland"] },
  IE: { nom: "Irlande", motifs: ["irlande", "ireland"] },
  GB: { nom: "Royaume-Uni", motifs: ["royaume uni", "united kingdom", "uk", "angleterre", "england", "scotland", "ecosse"] },
  IT: { nom: "Italie", motifs: ["italie", "italy", "italia"] },
  AT: { nom: "Autriche", motifs: ["autriche", "austria", "osterreich"] },
  PL: { nom: "Pologne", motifs: ["pologne", "poland", "polska"] },
  CZ: { nom: "Tchéquie", motifs: ["tchequie", "republique tcheque", "czech republic", "czechia"] },
  HU: { nom: "Hongrie", motifs: ["hongrie", "hungary"] },
  SI: { nom: "Slovénie", motifs: ["slovenie", "slovenia"] },
  HR: { nom: "Croatie", motifs: ["croatie", "croatia"] },
  GR: { nom: "Grèce", motifs: ["grece", "greece"] },
  EE: { nom: "Estonie", motifs: ["estonie", "estonia"] },
  LV: { nom: "Lettonie", motifs: ["lettonie", "latvia"] },
  LT: { nom: "Lituanie", motifs: ["lituanie", "lithuania"] },
  RO: { nom: "Roumanie", motifs: ["roumanie", "romania"] },
  BG: { nom: "Bulgarie", motifs: ["bulgarie", "bulgaria"] },
  SK: { nom: "Slovaquie", motifs: ["slovaquie", "slovakia"] },
  IS: { nom: "Islande", motifs: ["islande", "iceland"] },
  MT: { nom: "Malte", motifs: ["malte", "malta"] },
  CY: { nom: "Chypre", motifs: ["chypre", "cyprus"] },
};

export const CODES_EUROPE = new Set(Object.keys(PAYS));

/** Villes fréquentes de l'animation et du spectacle vivant (détection pour l'import manuel). */
export const VILLES: { ville: string; code: string; motifs: string[] }[] = [
  ...[
    "Paris", "Lyon", "Marseille", "Toulouse", "Nantes", "Bordeaux", "Lille", "Roubaix", "Tourcoing", "Valenciennes",
    "Angoulême", "Montpellier", "Rennes", "Strasbourg", "Nice", "Annecy", "Grenoble", "Arles", "La Rochelle", "Poitiers",
    "Rouen", "Caen", "Tours", "Dijon", "Clermont-Ferrand", "Saint-Étienne", "Limoges", "Metz", "Nancy", "Reims", "Amiens",
    "Brest", "Toulon", "Avignon", "Montreuil", "Issy-les-Moulineaux", "Bourg-lès-Valence", "Orléans", "Le Mans", "Angers",
    "Perpignan", "Nîmes", "Pau", "Bayonne", "Aubervilliers", "Saint-Denis", "Boulogne-Billancourt",
  ].map((v) => ({ ville: v, code: "FR", motifs: [v] })),
  { ville: "Bruxelles", code: "BE", motifs: ["bruxelles", "brussels", "brussel"] },
  { ville: "Liège", code: "BE", motifs: ["liege"] },
  { ville: "Gand", code: "BE", motifs: ["gand", "ghent", "gent"] },
  { ville: "Anvers", code: "BE", motifs: ["anvers", "antwerp", "antwerpen"] },
  { ville: "Luxembourg", code: "LU", motifs: ["luxembourg ville"] },
  { ville: "Genève", code: "CH", motifs: ["geneve", "geneva"] },
  { ville: "Lausanne", code: "CH", motifs: ["lausanne"] },
  { ville: "Zurich", code: "CH", motifs: ["zurich"] },
  { ville: "Barcelone", code: "ES", motifs: ["barcelone", "barcelona"] },
  { ville: "Madrid", code: "ES", motifs: ["madrid"] },
  { ville: "Lisbonne", code: "PT", motifs: ["lisbonne", "lisbon", "lisboa"] },
  { ville: "Porto", code: "PT", motifs: ["porto"] },
  { ville: "Berlin", code: "DE", motifs: ["berlin"] },
  { ville: "Munich", code: "DE", motifs: ["munich", "munchen"] },
  { ville: "Hambourg", code: "DE", motifs: ["hambourg", "hamburg"] },
  { ville: "Cologne", code: "DE", motifs: ["cologne", "koln"] },
  { ville: "Stuttgart", code: "DE", motifs: ["stuttgart"] },
  { ville: "Amsterdam", code: "NL", motifs: ["amsterdam"] },
  { ville: "Rotterdam", code: "NL", motifs: ["rotterdam"] },
  { ville: "Utrecht", code: "NL", motifs: ["utrecht"] },
  { ville: "Copenhague", code: "DK", motifs: ["copenhague", "copenhagen", "kobenhavn"] },
  { ville: "Viborg", code: "DK", motifs: ["viborg"] },
  { ville: "Aarhus", code: "DK", motifs: ["aarhus"] },
  { ville: "Stockholm", code: "SE", motifs: ["stockholm"] },
  { ville: "Oslo", code: "NO", motifs: ["oslo"] },
  { ville: "Helsinki", code: "FI", motifs: ["helsinki"] },
  { ville: "Dublin", code: "IE", motifs: ["dublin"] },
  { ville: "Kilkenny", code: "IE", motifs: ["kilkenny"] },
  { ville: "Galway", code: "IE", motifs: ["galway"] },
  { ville: "Londres", code: "GB", motifs: ["londres", "london"] },
  { ville: "Bristol", code: "GB", motifs: ["bristol"] },
  { ville: "Manchester", code: "GB", motifs: ["manchester"] },
  { ville: "Rome", code: "IT", motifs: ["rome", "roma"] },
  { ville: "Milan", code: "IT", motifs: ["milan", "milano"] },
  { ville: "Turin", code: "IT", motifs: ["turin", "torino"] },
  { ville: "Varsovie", code: "PL", motifs: ["varsovie", "warsaw", "warszawa"] },
  { ville: "Cracovie", code: "PL", motifs: ["cracovie", "krakow"] },
  { ville: "Prague", code: "CZ", motifs: ["prague", "praha"] },
  { ville: "Budapest", code: "HU", motifs: ["budapest"] },
  { ville: "Vienne (Autriche)", code: "AT", motifs: ["wien", "vienna"] },
  { ville: "Ljubljana", code: "SI", motifs: ["ljubljana"] },
  { ville: "Zagreb", code: "HR", motifs: ["zagreb"] },
  { ville: "Tallinn", code: "EE", motifs: ["tallinn"] },
  { ville: "Riga", code: "LV", motifs: ["riga"] },
  { ville: "Vilnius", code: "LT", motifs: ["vilnius"] },
];

/** Correspondance nom de pays (tel qu'écrit dans le profil) vers code ISO. */
export function codePaysDepuisNom(nom: string): string | null {
  const n = ` ${nomNormalise(nom)} `;
  for (const [code, p] of Object.entries(PAYS)) if (p.motifs.some((m) => n.includes(` ${m} `))) return code;
  return null;
}

function nomNormalise(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}
