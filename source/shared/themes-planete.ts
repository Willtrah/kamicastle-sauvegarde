/**
 * Thèmes de la Planète Kami : relier un mot de la demande à ce qu'on lit vraiment dans les annonces.
 *
 * « chevalier » n'est écrit dans aucune annonce, mais « dragons », « sorciers » ou « histoire » le sont :
 * la planète cherche ces indices et dit lesquels elle a trouvés. Rien n'est inventé : un indice compte
 * seulement s'il est écrit dans l'annonce.
 *
 * Écriture compacte :
 * - `mots` : ce qu'on peut taper (séparés par « | », « * » = toute fin de mot) ;
 * - `indices` : « motif:poids:libellé ». Le poids dit la force de l'indice : 1 = au cœur du thème,
 *   0,3 = indice faible qui ne suffit pas seul. Le libellé est ce qu'affiche la carte.
 * Les motifs sont comparés mot à mot, sans accents ni majuscules (même règle que le moteur de score).
 */

export interface Indice { motif: string; poids: number; libelle: string }
export interface Theme {
  cle: string;
  /** Pour la phrase « je cherche du côté … » */
  libelle: string;
  mots: string[];
  indices: Indice[];
}

function theme(cle: string, libelle: string, mots: string, indices: string): Theme {
  return {
    cle,
    libelle,
    mots: mots.split('|').map(m => m.trim()).filter(Boolean),
    indices: indices.split('|').map(s => s.trim()).filter(Boolean).map(s => {
      const [motif = '', poids = '1', lib] = s.split(':');
      return { motif, poids: Number(poids), libelle: lib ?? motif.replace(/\*$/, '') };
    }),
  };
}

export const THEMES: Theme[] = [
  theme('medieval-fantasy', 'médiéval et fantasy',
    'chevalier*|knight*|médiéval*|medieval*|moyen âge|moyen-âge|moyenâgeux|moyenâgeuse|château|châteaux|castle*|épée*|sword*|armure*|armor*|armour*|' +
    'dragon*|fantasy|fantaisie|heroic fantasy|dark fantasy|high fantasy|fantastique*|sorcier*|sorcière*|wizard*|witch*|magicien*|magie|magique*|magic*|mage|mages|' +
    'elfe*|elf|elves|nain|nains|dwarf*|orc|orcs|orque*|troll*|quête*|quest*|légende*|legend*|royaume*|kingdom*|roi|reine|princesse*|princess*|prince|' +
    'donjon*|dungeon*|rpg|jeu de rôle|jeux de rôle|jdr|mmorpg|trône*|throne*|viking*|guerrier*|guerrière*|warrior*|épique*|epic|' +
    'conte de fées|contes de fées|fairy tale*|féerique*|fée|fées|licorne*|unicorn*|mythologie*|mythology|mythique*|' +
    'game of thrones|seigneur des anneaux|lord of the rings|harry potter|zelda|witcher|donjons et dragons|dungeons and dragons',
    'medieval*:1:médiéval|moyen age:1:Moyen Âge|middle ages:1:Moyen Âge|knight*:1:chevaliers|chevalier*:1:chevaliers|' +
    'castle*:0.9:château|chateau*:0.9:château|sword*:0.9:épées|epee*:0.9:épées|armor*:0.8:armures|armour*:0.8:armures|armure*:0.8:armures|' +
    'throne*:0.8:trône|trone*:0.8:trône|game of thrones:1:Game of Thrones|dragon*:0.8:dragons|fantasy:0.9:fantasy|fantastique*:0.5:fantastique|' +
    'wizard*:0.7:sorciers|sorcier*:0.7:sorciers|sorciere*:0.7:sorcières|witch*:0.6:sorcières|magic*:0.6:magie|magie:0.6:magie|magique*:0.6:magie|' +
    'spell:0.6:sorts|spells:0.6:sorts|spellcast*:0.6:sorts|sortilege*:0.6:sortilèges|elf:0.7:elfes|elves:0.7:elfes|elfe*:0.7:elfes|orc:0.7:orcs|orcs:0.7:orcs|orque*:0.7:orques|dwarf*:0.6:nains|' +
    'troll*:0.5:trolls|quest:0.5:quêtes|quests:0.5:quêtes|questline*:0.5:quêtes|quete*:0.5:quêtes|legend*:0.5:légendes|legende*:0.5:légendes|myth*:0.5:mythologie|' +
    'kingdom*:0.7:royaume|royaume*:0.7:royaume|empire*:0.5:empires|epic:0.4:épique|epique*:0.4:épique|battle*:0.4:batailles|bataille*:0.4:batailles|' +
    'warrior*:0.6:guerriers|guerrier*:0.6:guerriers|war:0.3:guerre|wars:0.3:guerres|guerre*:0.3:guerre|combat*:0.3:combats|' +
    'weapon*:0.4:armes|arme:0.4:armes|armes:0.4:armes|ancient:0.3:Antiquité|histor*:0.4:histoire|' +
    'rpg:0.8:RPG|mmorpg:0.8:RPG|jeu de role:0.8:jeu de rôle|role playing:0.8:jeu de rôle|dungeon*:0.8:donjons|donjon*:0.8:donjons|' +
    'viking*:0.7:vikings|hero:0.3:héros|heroes:0.3:héros|heros:0.3:héros|heroic*:0.5:héroïque|monster*:0.3:monstres|monstre*:0.3:monstres|' +
    'vampire*:0.3:vampires|potion*:0.5:potions|tavern*:0.6:taverne|taverne*:0.6:taverne|forge:0.4:forge|' +
    'princess*:0.5:princesses|princesse*:0.5:princesses|fairy*:0.5:fées|feerique*:0.5:féerique|conte de fees:0.6:contes|contes de fees:0.6:contes|' +
    'unicorn*:0.5:licornes|licorne*:0.5:licornes|harry potter:0.7:Harry Potter'),

  theme('japon-manga', 'manga et japanime',
    'manga*|japanime|japanimation|animé japonais|animés japonais|anime japonais|japon|japonais*|japan*|shonen|shōnen|shounen|shojo|shōjo|shoujo|seinen|' +
    'chibi|otaku|samouraï*|samourai*|samurai*|ninja*|wakfu|dofus|ankama|ghibli|studio ghibli|miyazaki|naruto|one piece|dragon ball|pokémon|pokemon|isekai|webtoon*',
    'manga*:1:manga|anime:0.4:anime|anime style:1:style anime|anime inspired:1:style anime|japanime*:1:japanime|japanimation:1:japanime|' +
    'japan*:0.6:Japon|japon*:0.6:Japon|shonen:1:shōnen|shounen:1:shōnen|shojo:1:shōjo|seinen:1:seinen|chibi:0.8:chibi|kawaii:0.8:kawaii|' +
    'samurai*:0.6:samouraïs|samourai*:0.6:samouraïs|ninja*:0.5:ninjas|wakfu:1:Wakfu|dofus:1:Dofus|ankama:1:Ankama|ghibli:1:Ghibli|' +
    'cel shading:0.5:cel shading|cel shaded:0.5:cel shading|webtoon*:0.6:webtoon|isekai:1:isekai|mangaka:1:mangaka'),

  theme('jeunesse', 'jeunesse',
    'enfant*|jeunesse|kids|kid|children|child|préscolaire*|prescolaire*|preschool*|pre-school|petits|tout-petits|tout petits|bébé*|baby|babies|toddler*|' +
    'maternelle|famille*|family|families|familial*|jeune public|young audience*|comptine*|nursery rhyme*|cocomelon|peppa pig|bluey',
    'kids:1:enfants|kid:0.7:enfants|children*:1:enfants|childrens:1:enfants|enfant*:1:enfants|jeunesse:1:jeunesse|preschool*:1:préscolaire|' +
    'pre school:1:préscolaire|prescolaire*:1:préscolaire|toddler*:1:tout-petits|tout petits:1:tout-petits|baby:0.7:bébés|babies:0.7:bébés|bebe*:0.7:bébés|' +
    'nursery:0.8:comptines|comptine*:0.8:comptines|family:0.5:famille|families:0.5:famille|famille*:0.5:famille|familial*:0.5:famille|' +
    'young audience*:1:jeune public|jeune public:1:jeune public|young viewers:1:jeune public|cocomelon:0.8:CoComelon|blippi:0.8:Blippi|' +
    'little baby bum:0.8:Little Baby Bum|oddbods:0.8:Oddbods'),

  theme('humour', 'humour',
    'humour|humor|humoristique*|drôle*|drole*|comique*|comédie*|comedie*|comedy|comedic|funny|rigolo*|rigolote*|marrant*|gag|gags|absurde*|' +
    'décalé*|decale*|satire*|satirique*|parodie*|burlesque|slapstick|loufoque*',
    'humour:1:humour|humor*:1:humour|humoristique*:1:humour|comedy:1:comédie|comedic*:1:comédie|comedie*:1:comédie|comique*:1:comique|' +
    'funny:0.8:drôle|drole*:0.8:drôle|gag:0.7:gags|gags:0.7:gags|joke*:0.7:blagues|blague*:0.7:blagues|absurd*:0.6:absurde|satir*:0.7:satire|' +
    'parod*:0.7:parodie|slapstick:1:slapstick|burlesque*:0.8:burlesque|loufoque*:0.8:loufoque|impertinent*:0.5:impertinent|' +
    'humour noir:1:humour noir|dark humor:1:humour noir|dark humour:1:humour noir|whimsical:0.5:fantaisie|cartoony:0.7:cartoon|cartoon*:0.4:cartoon|fun:0.2:fun'),

  theme('adulte', 'animation pour adultes',
    'adulte*|adult|adults|mature|pour adultes',
    'adult*:1:public adulte|mature:0.6:public adulte|humour noir:0.5:humour noir|dark humor:0.5:humour noir|dark humour:0.5:humour noir|' +
    'satir*:0.4:satire|late night:0.5:fin de soirée'),

  theme('sombre-horreur', 'horreur et ambiances sombres',
    'horreur|horror|horrifique*|sombre*|dark|gothique*|gothic|glauque*|effrayant*|flippant*|peur|creepy|spooky|halloween|zombie*|vampire*|' +
    'fantôme*|fantome*|ghost*|macabre|épouvante|epouvante|thriller*',
    'horror:1:horreur|horreur:1:horreur|horrifique*:1:horreur|dark:0.4:sombre|sombre*:0.5:sombre|gothi*:0.8:gothique|creep*:0.7:inquiétant|' +
    'spooky:0.8:frissons|halloween:0.8:Halloween|zombie*:0.8:zombies|vampire*:0.8:vampires|ghost*:0.7:fantômes|fantome*:0.7:fantômes|' +
    'monster*:0.5:monstres|monstre*:0.5:monstres|blood:0.5:sang|macabre:0.8:macabre|asylum:0.6:asile|epouvante*:1:épouvante|thriller*:0.6:thriller'),

  theme('science-fiction', 'science-fiction',
    'science fiction|science-fiction|sf|sci fi|sci-fi|scifi|espace|space|spatial*|robot*|futur|futurs|futuriste*|futuristic|cyberpunk|steampunk|' +
    'mecha|mechas|vaisseau*|spaceship*|alien*|extraterrestre*|galaxie*|galaxy|cosmos|cosmique*|cosmic|androïde*|androide*|cyborg*|' +
    'star wars|star trek|dystopie*|dystopia*|post apo*|post-apo*|apocalypse',
    'science fiction:1:science-fiction|sci fi:1:science-fiction|scifi:1:science-fiction|space:0.4:espace|spaceship*:1:vaisseaux|' +
    'robot*:0.8:robots|futur:0.5:futur|futuristic:0.8:futuriste|futuriste*:0.8:futuriste|cyberpunk:1:cyberpunk|steampunk:1:steampunk|' +
    'mecha:0.8:mecha|mechas:0.8:mecha|alien*:0.6:aliens|extraterrestre*:0.8:extraterrestres|galax*:0.8:galaxie|cosmic:0.6:cosmique|' +
    'cosmique*:0.6:cosmique|androide*:0.8:androïdes|cyborg*:0.8:cyborgs|dystop*:0.8:dystopie|post apocalyptic:1:post-apocalyptique|' +
    'apocalyp*:0.6:apocalypse|star wars:1:Star Wars|star trek:1:Star Trek'),

  theme('nature-animaux', 'nature et animaux',
    'animal|animaux|animals|animalier*|nature|forêt*|foret*|forest*|océan*|ocean*|mer|sea|plage*|beach*|écologie*|ecologie*|écolo*|ecolo*|climat*|' +
    'plante*|fleur*|flower*|jardin*|garden*|ferme|fermes|farm*|oiseau*|bird*|chat|chats|chaton*|cat|cats|chien*|dog|dogs|poisson*|fish|' +
    'dinosaure*|dinosaur*|dino|dinos|insecte*|insect*|wildlife|savane|jungle*|montagne*|mountain*',
    'animal*:1:animaux|animaux:1:animaux|wildlife:1:faune|nature:0.7:nature|forest*:0.8:forêt|foret*:0.8:forêt|ocean*:0.8:océan|sea:0.5:mer|' +
    'mer:0.3:mer|surf:0.6:surf|surfing:0.6:surf|surfer*:0.6:surf|beach*:0.6:plage|plage*:0.6:plage|ecolog*:0.8:écologie|climate change:0.8:climat|garden*:0.6:jardin|' +
    'jardin*:0.6:jardin|farm*:0.5:ferme|ferme:0.5:ferme|bird*:0.7:oiseaux|oiseau*:0.7:oiseaux|dinosaur*:1:dinosaures|dinosaure*:1:dinosaures|' +
    'insect*:0.7:insectes|jungle*:0.7:jungle|dog:0.6:chiens|dogs:0.6:chiens|chien*:0.6:chiens|cat:0.4:chats|cats:0.4:chats|' +
    'flower*:0.6:fleurs|fleur*:0.6:fleurs|plante*:0.6:plantes|mountain*:0.5:montagne|montagne*:0.5:montagne'),

  theme('musique', 'musique',
    'musique*|music|musical*|musicale*|musicien*|chanson*|song*|rythme*|rhythm*|danse*|dance*|dancing|karaoké|karaoke|comédie musicale|' +
    'opéra|opera|rock|rap|hip hop|hip-hop|jazz|électro|electro',
    'music*:1:musique|musique*:1:musique|musical*:1:musique|song*:0.8:chansons|chanson*:0.8:chansons|rhythm*:0.5:rythme|rythm*:0.5:rythme|' +
    'danc*:0.6:danse|danse*:0.6:danse|beat sync:0.8:synchro musicale|concert:0.6:concerts|concerts:0.6:concerts|opera:0.7:opéra|operas:0.7:opéra|rock:0.4:rock|jazz:0.6:jazz|' +
    'hip hop:0.6:hip-hop|electro:0.5:électro'),

  theme('histoire-patrimoine', 'histoire et patrimoine',
    'histoire|historique*|history|historical|historically|historien*|patrimoine*|heritage|musée*|musee*|museum*|monument*|archéologie*|' +
    'archeologie*|archéo*|archeo*|antiquité*|antiquite*|antique*|égypte*|egypte*|pharaon*|grèce antique|grece antique|romain*|rome antique|' +
    'gaulois*|napoléon|napoleon|renaissance|cathédrale*|cathedrale*|église*|eglise*|abbaye*|guerre mondiale|préhistoire*|prehistoire*',
    'histor*:1:histoire|heritage:0.8:patrimoine|patrimoine*:1:patrimoine|museum*:0.8:musées|musee*:0.8:musées|monument*:0.8:monuments|' +
    'archaeolog*:1:archéologie|archeolog*:1:archéologie|ancient:0.6:Antiquité|antiquit*:0.8:Antiquité|world war:0.7:guerres mondiales|' +
    'guerre mondiale:0.7:guerres mondiales|medieval*:0.7:Moyen Âge|moyen age:0.7:Moyen Âge|middle ages:0.7:Moyen Âge|renaissance:0.5:Renaissance|' +
    'cathedral*:0.8:cathédrales|cathedrale*:0.8:cathédrales|castle*:0.5:châteaux|chateau*:0.5:châteaux|egypt*:0.7:Égypte|egypte*:0.7:Égypte|' +
    'pharao*:0.7:pharaons|pharaon*:0.7:pharaons|greece:0.5:Grèce|grece:0.5:Grèce|roman empire:0.8:Empire romain|empire romain:0.8:Empire romain|' +
    'prehisto*:0.8:préhistoire|prehistor*:0.8:préhistoire'),

  theme('educatif', 'éducatif et vulgarisation',
    'éducatif*|educatif*|éducation*|education*|educational|pédagogique*|pedagogique*|pédago*|pedago*|vulgarisation|vulgariser|documentaire*|' +
    'documentary|documentaries|explainer*|e-learning|elearning|science|sciences|scientifique*|apprendre',
    'educational:1:éducatif|educatif*:1:éducatif|edutainment:1:éducatif|ludo educatif*:1:éducatif|pedagog*:1:pédagogique|vulgaris*:1:vulgarisation|documentar*:1:documentaire|documentaire*:1:documentaire|' +
    'explainer*:1:vidéos explicatives|e learning:1:e-learning|elearning:1:e-learning|science:0.3:sciences|sciences:0.3:sciences|scientifi*:0.3:sciences|' +
    'tutorial*:0.6:tutoriels|tutoriel*:0.6:tutoriels|learn*:0.3:apprendre|apprendre:0.3:apprendre'),

  theme('jeu-casual', 'jeux mobiles et casual',
    'mobile|mobiles|casual|hyper casual|hypercasual|midcore|puzzle*|match 3|match3|idle|gacha|casino*|slot|slots|machine à sous|machines à sous|' +
    'tycoon*|free to play|free-to-play|f2p|stratégie*|strategie*|strategy|tower defense|smartphone*',
    'mobile:0.7:mobile|casual:0.8:casual|hyper casual:1:hyper-casual|hypercasual:1:hyper-casual|midcore:0.8:midcore|puzzle*:0.7:puzzle|' +
    'match 3:0.8:match-3|idle:0.5:idle|gacha:1:gacha|casino*:0.7:casino|slot:0.6:machines à sous|slots:0.6:machines à sous|tycoon*:0.7:tycoon|' +
    'free to play:0.8:free-to-play|f2p:0.8:free-to-play|strategy game*:0.8:stratégie|jeu de strategie:0.8:stratégie|jeux de strategie:0.8:stratégie|strategie:0.4:stratégie|strategy:0.3:stratégie|merge:0.4:merge|live ops:0.5:live ops|liveops:0.5:live ops|' +
    'ios:0.4:iOS|android:0.4:Android'),

  theme('sport', 'sport',
    'sport*|foot|football|soccer|basket*|tennis|rugby|vélo|velo|cyclisme|racing|course automobile|moto|motos|ski|jeux olympiques|olympique*|' +
    'olympics|fitness|esport*|e-sport*',
    'sport*:1:sport|football:1:football|soccer:1:football|basketball:1:basket|tennis:1:tennis|rugby:1:rugby|racing:0.8:course|' +
    'olymp*:0.8:jeux Olympiques|esport*:0.8:e-sport|fitness:0.6:fitness|top eleven:0.8:Top Eleven'),

  theme('poetique', 'poésie et cinéma d’auteur',
    'poésie|poesie|poétique*|poetique*|poetic|poetry|poème*|poeme*|cinéma d auteur|film d auteur|films d auteur|art et essai|contemplatif*|' +
    'intimiste*|onirique*|rêve|reve|rêves|reves|dream*|court-métrage*|court métrage*|courts-métrages|courts métrages|short film*|' +
    'expérimental*|experimental*',
    'poe*:0.8:poésie|poetique*:1:poésie|onir*:0.8:onirique|dream:0.3:rêve|dreams:0.3:rêve|dreamy:0.5:rêve|dreamlike:0.6:rêve|reve:0.5:rêve|short film*:0.8:courts métrages|' +
    'court metrage*:0.8:courts métrages|courts metrages:0.8:courts métrages|experimental*:0.7:expérimental|auteur:0.5:cinéma d’auteur|' +
    'art et essai:0.8:art et essai|contemplati*:0.8:contemplatif|intimist*:0.8:intimiste|tendresse:0.4:tendresse|festival*:0.4:festivals|' +
    'annecy:0.5:Annecy'),

  theme('mignon', 'mignon et coloré',
    'mignon*|mignonne*|cute|kawaii|kawai|kawaï|adorable*|cosy|cozy|coloré*|colore*|colorful|colourful|pastel*|feel good|feel-good|choupi*|tout doux',
    'cute*:1:mignon|kawaii:1:kawaii|chibi:0.8:chibi|adorable*:0.8:adorable|mignon*:1:mignon|cozy:0.8:cosy|cosy:0.8:cosy|wholesome:0.8:bienveillant|' +
    'pastel*:0.8:pastel|colorful:0.6:coloré|colourful:0.6:coloré|feel good:0.7:feel-good|tendresse:0.4:tendresse|whimsical:0.6:fantaisie|' +
    'playful:0.5:ludique|cartoon*:0.4:cartoon|kids:0.3:enfants|preschool*:0.3:préscolaire'),

  theme('aventure', 'aventure',
    'aventure*|adventure*|pirate*|explorateur*|exploratrice*|exploration|trésor*|tresor*|treasure*|voyage*|île|ile|îles|iles|island*|' +
    'western*|cowboy*|far west',
    'adventur*:1:aventure|aventur*:1:aventure|pirate*:0.9:pirates|explor*:0.2:exploration|treasure*:0.8:trésors|tresor*:0.8:trésors|' +
    'journey*:0.2:voyage|voyage*:0.4:voyage|western movie*:0.8:western|far west:0.8:western|cowboy*:0.8:cowboys|island*:0.2:îles'),

  theme('immersif-vr', 'immersif et réalité virtuelle',
    'vr|réalité virtuelle|realite virtuelle|virtual reality|réalité augmentée|realite augmentee|augmented reality|réalité mixte|realite mixte|' +
    'mixed reality|xr|metaverse|métavers|metavers|360|dôme|dome|planétarium|planetarium|interactif*|interactive|interactivité|interactivite',
    'vr:1:VR|virtual reality:1:VR|realite virtuelle:1:VR|augmented reality:1:réalité augmentée|realite augmentee:1:réalité augmentée|' +
    'xr:1:XR|mixed reality:1:réalité mixte|metaverse:0.8:métavers|360:0.6:360°|dome:0.6:dôme|domes:0.6:dôme|planetarium*:1:planétarium|' +
    'interacti*:0.4:interactif|immersi*:0.7:immersif|installation*:0.5:installations'),

  theme('style-dessine', 'styles dessinés et peints',
    'aquarelle*|watercolor*|watercolour*|peinture*|painterly|gouache*|pixel art|pixel|pixels|rétro|retro|vintage|noir et blanc|rotoscopie|' +
    'rotoscoping|crayonné*|crayonne*|fusain|encre|encres|linogravure|gravure*|fait main|dessiné à la main|hand drawn|hand-drawn',
    'watercolo*:1:aquarelle|aquarelle*:1:aquarelle|painterly:1:rendu peint|paint*:0.4:peinture|peinture*:0.5:peinture|gouache*:1:gouache|' +
    'pixel art:1:pixel art|pixel*:0.4:pixel|retro:0.8:rétro|vintage:0.8:vintage|noir et blanc:1:noir et blanc|black and white:1:noir et blanc|' +
    'rotoscop*:1:rotoscopie|ink:0.4:encre|encre*:0.5:encre|charcoal:0.8:fusain|fusain:0.8:fusain|hand drawn:0.8:dessiné main|' +
    'hand painted:0.8:peint main|dessine a la main:0.8:dessiné main|texture*:0.4:textures'),
];

export const THEME_PAR_CLE = new Map(THEMES.map(t => [t.cle, t]));
