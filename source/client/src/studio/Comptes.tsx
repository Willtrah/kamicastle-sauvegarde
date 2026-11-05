/**
 * Mes comptes emploi : brancher les comptes de Joanna (Indeed, HelloWork, LinkedIn, France Travail…) sur la veille.
 * Le site ne se connecte jamais à un compte avec un mot de passe (interdit par ces sites et par AGENTS.md) : il lit
 * les alertes e-mail que ces comptes envoient, transférées vers alertes@kamicastle.art. France Travail et Adzuna
 * ont en plus une API officielle et gratuite, avec des clés gardées sur le serveur. Enfin, un robot sur l'ordinateur de
 * Joanna (comptes déjà connectés à la main, lecture seule) envoie ce qu'il y voit à veille.php?a=importer, avec un jeton.
 */
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { creerJetonRobot, lireComptes, reglerComptes, retirerJetonRobot, type EtatComptes, type ServiceVeille } from './api';
import { useStudio } from './Studio';

const ADRESSE = 'alertes@kamicastle.art';

/** Les sites dont la veille sait lire les alertes (même liste que PLATEFORMES_ALERTES dans veille.php). */
const SITES: { id: string; nom: string; domaine: string; lien: string; note?: string }[] = [
  { id: 'francetravail', nom: 'France Travail', domaine: 'francetravail.fr', lien: 'https://candidat.francetravail.fr/offres/recherche?motsCles=animation+2D' },
  { id: 'hellowork', nom: 'HelloWork', domaine: 'hellowork.com', lien: 'https://www.hellowork.com/fr-fr/emploi/recherche.html?k=animateur+2D' },
  { id: 'indeed', nom: 'Indeed', domaine: 'indeed.com', lien: 'https://fr.indeed.com/jobs?q=animateur+2D', note: 'Lue dans l’e-mail seulement : la veille ne visite jamais Indeed.' },
  { id: 'linkedin', nom: 'LinkedIn', domaine: 'linkedin.com', lien: 'https://www.linkedin.com/jobs/search/?keywords=animateur%202D', note: 'Lue dans l’e-mail seulement : la veille ne visite jamais LinkedIn.' },
  { id: 'wttj', nom: 'Welcome to the Jungle', domaine: 'welcometothejungle.com', lien: 'https://www.welcometothejungle.com/fr/jobs?query=animation%202D' },
  { id: 'apec', nom: 'Apec', domaine: 'apec.fr', lien: 'https://www.apec.fr/' },
  { id: 'cadremploi', nom: 'Cadremploi', domaine: 'cadremploi.fr', lien: 'https://www.cadremploi.fr/' },
  { id: 'meteojob', nom: 'Meteojob', domaine: 'meteojob.com', lien: 'https://www.meteojob.com/' },
  { id: 'jobteaser', nom: 'JobTeaser', domaine: 'jobteaser.com', lien: 'https://www.jobteaser.com/' },
  { id: 'jooble', nom: 'Jooble', domaine: 'jooble.org', lien: 'https://fr.jooble.org/SearchResult?ukw=animateur%202D' },
  { id: 'monster', nom: 'Monster', domaine: 'monster.fr', lien: 'https://www.monster.fr/' },
  { id: 'profilculture', nom: 'Profilculture', domaine: 'profilculture.com', lien: 'https://www.profilculture.com/' },
  { id: 'glassdoor', nom: 'Glassdoor', domaine: 'glassdoor.fr', lien: 'https://www.glassdoor.fr/', note: 'Lue dans l’e-mail seulement : la veille ne visite jamais Glassdoor.' },
  { id: 'malt', nom: 'Malt', domaine: 'malt.fr', lien: 'https://www.malt.fr/' },
];
const DOMAINES_FILTRE = ['francetravail.fr', 'pole-emploi.fr', 'hellowork.com', 'regionsjob.com', 'indeed.com', 'indeed.fr', 'indeedemail.com', 'linkedin.com',
  'welcometothejungle.com', 'apec.fr', 'cadremploi.fr', 'meteojob.com', 'jobteaser.com', 'jooble.org', 'monster.fr', 'profilculture.com', 'glassdoor.com', 'glassdoor.fr', 'malt.fr', 'artstation.com'];
const FILTRE = `from:(${DOMAINES_FILTRE.join(' OR ')})`;
const MOTS = ['animateur 2D', 'animation 2D cut-out', 'layout posing', 'storyboard', 'motion design', 'vidéo mapping', 'régisseur vidéo', 'Toon Boom Harmony'];

const jour = (iso: string) => (iso ? new Date(iso).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '');

function Copier({ texte, nom }: { texte: string; nom: string }) {
  const [fait, setFait] = useState(false);
  return (
    <button type="button" className="btn discret" onClick={() => { void navigator.clipboard?.writeText(texte).then(() => { setFait(true); window.setTimeout(() => setFait(false), 1800); }); }} aria-label={`Copier ${nom}`}>
      {fait ? 'Copié' : 'Copier'}
    </button>
  );
}

export function TiroirComptes() {
  const { avecCle } = useStudio();
  const [etat, setEtat] = useState<EtatComptes | null>(null);
  const [relecture, setRelecture] = useState('');
  const charger = useCallback(async () => {
    const r = await avecCle(c => lireComptes(c));
    if (r.ok) setEtat(r.comptes);
  }, [avecCle]);
  useEffect(() => { void charger(); }, [charger]);

  /** Fait relire la boîte tout de suite (la veille relit aussi chaque matin). */
  const relire = async () => {
    setRelecture('La veille relit la boîte…');
    try {
      const r = await fetch(new URL('./veille/veille.php?a=rafraichir&force=1', document.baseURI), { cache: 'no-store' });
      const j: unknown = await r.json();
      const demarre = typeof j === 'object' && j !== null && (j as { demarre?: boolean }).demarre;
      setRelecture(demarre ? 'Relecture lancée : le code apparaît ici d’ici une minute.' : 'La boîte vient d’être relue : réessaie dans quelques minutes.');
      window.setTimeout(() => void charger(), 45_000);
      window.setTimeout(() => void charger(), 90_000);
    } catch {
      setRelecture('La veille ne répond pas pour l’instant.');
    }
  };

  const nbAlertes = etat ? Object.values(etat.plateformes).reduce((n, p) => n + p.nbEmails, 0) : 0;
  return (
    <div className="tiroir-contenu comptes">
      <p className="tiroir-intro">
        Le site ne se connecte jamais à tes comptes avec ton mot de passe : ces sites l’interdisent. Il lit les <strong>alertes e-mail</strong> que
        tes comptes t’envoient, transférées vers <strong>{ADRESSE}</strong>, et en fait des annonces notées comme les autres. France Travail et Adzuna
        ajoutent en plus leur API officielle, gratuite. Et le robot de ton ordinateur peut envoyer ce que tu vois dans tes comptes connectés.
      </p>
      {etat && (
        <p className="message" role="status">
          {nbAlertes > 0 ? `${nbAlertes} e-mail${nbAlertes > 1 ? 's' : ''} d’alertes lu${nbAlertes > 1 ? 's' : ''}, ${etat.stock} annonce${etat.stock > 1 ? 's' : ''} en réserve.` : 'Aucune alerte reçue pour l’instant : commence par le transfert Gmail.'}
          {etat.maj ? ` Boîte relue le ${jour(etat.maj)}.` : ''}
        </p>
      )}

      <h3 className="tiroir-sous">1. Le transfert depuis Gmail</h3>
      <ol className="comptes-etapes">
        <li>Sur Gmail (sur ordinateur, ou dans le navigateur du téléphone en « version ordinateur ») : Paramètres → Voir tous les paramètres → Transfert et POP/IMAP → Ajouter une adresse de transfert → <strong>{ADRESSE}</strong> <Copier texte={ADRESSE} nom="l’adresse" /></li>
        <li>Gmail envoie un code de confirmation à cette adresse. Touche « Relire la boîte » : le code s’affiche ici, colle-le dans Gmail.</li>
        <li>Toujours dans Gmail, colle ce filtre dans la barre de recherche, puis « Créer un filtre » → « Transférer à {ADRESSE} » :
          <code className="comptes-filtre">{FILTRE}</code> <Copier texte={FILTRE} nom="le filtre Gmail" />
        </li>
      </ol>
      <div className="evolution-actions">
        <button type="button" className="btn" onClick={() => void relire()}>Relire la boîte</button>
        <button type="button" className="btn discret" onClick={() => void charger()}>Actualiser</button>
      </div>
      {relecture && <p className="message" role="status">{relecture}</p>}
      {etat && etat.confirmations.length > 0 && (
        <ul className="comptes-codes">
          {etat.confirmations.map((c, i) => (
            <li key={i}>
              <span className="muted">{jour(c.date)} — {c.sujet}</span>
              {c.code && <span className="comptes-code"><strong>{c.code}</strong> <Copier texte={c.code} nom="le code" /></span>}
              {c.lien && <a className="btn" href={c.lien} target="_blank" rel="noopener noreferrer">Ouvrir le lien de confirmation</a>}
            </li>
          ))}
        </ul>
      )}

      <h3 className="tiroir-sous">2. Une alerte sur chaque site</h3>
      <p className="tiroir-intro">Sur chaque site, cherche avec ces mots, puis touche « Créer une alerte » (ou « Recevoir les offres par e-mail »). Une alerte par mot, c’est le mieux.</p>
      <p className="comptes-mots">{MOTS.map(m => <span key={m}>{m}</span>)} <Copier texte={MOTS.join(', ')} nom="les mots" /></p>
      <ul className="comptes-sites">
        {SITES.map(s => {
          const p = etat?.plateformes[s.id];
          return (
            <li key={s.id} className={p?.nbEmails ? 'est-branche' : ''}>
              <div>
                <strong>{s.nom}</strong>
                <span className="muted">{p?.nbEmails ? `${p.nbEmails} alerte${p.nbEmails > 1 ? 's' : ''} reçue${p.nbEmails > 1 ? 's' : ''}, la dernière le ${jour(p.dernierEmail)}` : 'Aucune alerte reçue'}</span>
                {s.note && <small>{s.note}</small>}
              </div>
              <a className="btn" href={s.lien} target="_blank" rel="noopener noreferrer">Créer l’alerte</a>
            </li>
          );
        })}
      </ul>

      <h3 className="tiroir-sous">3. Les API officielles (gratuites)</h3>
      <CleService service="francetravail" etat={etat} onEtat={setEtat}
        aide={<ol><li><strong>Fermée depuis octobre 2026 :</strong> France Travail a retiré l’API « Offres d’emploi » du catalogue libre, le temps de revoir la diffusion de ce service. Elle n’apparaît plus dans « Ajouter une API », et aucune clé ne peut fonctionner avant d’obtenir l’accès.</li><li>Pour demander l’accès : <a href="https://www.data.gouv.fr/dataservices/api-offres-demploi" target="_blank" rel="noopener noreferrer">la fiche data.gouv.fr</a> (bouton « Demander un accès ») ou le formulaire de <a href="https://francetravail.io/contact" target="_blank" rel="noopener noreferrer">francetravail.io/contact</a>.</li><li>Une fois l’accès accordé, ajoute l’API à ton application sur <a href="https://francetravail.io" target="_blank" rel="noopener noreferrer">francetravail.io</a>, puis colle ici l’identifiant client et la clé secrète.</li><li>En attendant, Adzuna ci-dessous donne des annonces en France et en Europe, tout de suite.</li></ol>} />
      <CleService service="adzuna" etat={etat} onEtat={setEtat}
        aide={<ol><li>Sur <a href="https://developer.adzuna.com" target="_blank" rel="noopener noreferrer">developer.adzuna.com</a>, inscris-toi : l’inscription donne 25 appels d’essai. L’accès complet (5 000 appels par mois, 500 par jour) est payant, 8 £ par mois.</li><li>Dans ton tableau de bord, copie l’Application ID et l’Application Key, et colle-les ici.</li><li>Le site lit au plus 16 recherches par relecture : les 25 appels d’essai suffisent pour un premier essai.</li></ol>} />
      <CleService service="careerjet" etat={etat} onEtat={setEtat}
        aide={<ol><li>Sur <a href="https://www.careerjet.com/partners/" target="_blank" rel="noopener noreferrer">careerjet.com/partners</a>, inscris-toi comme éditeur (gratuit) et ajoute ton site.</li><li>Dans « Access API », onglet « Server IP addresses », déclare l’adresse IP de ton hébergement : sans elle, Careerjet refuse les appels.</li><li>Copie la clé de l’onglet « API Key » et colle-la ici.</li></ol>} />

      <CleService service="jooble" etat={etat} onEtat={setEtat}
        aide={<ol><li>Sur <a href="https://jooble.org/api/about" target="_blank" rel="noopener noreferrer">jooble.org/api/about</a>, remplis le formulaire : la clé s’affiche tout de suite.</li><li>Une clé donne 500 requêtes au total : le site lit Jooble une fois par jour au plus (4 recherches), et garde les réponses entre-temps.</li><li>Colle la clé ici.</li></ol>} />

      <CleService service="reed" etat={etat} onEtat={setEtat}
        aide={<ol><li>Sur <a href="https://www.reed.co.uk/developers/jobseeker" target="_blank" rel="noopener noreferrer">reed.co.uk/developers/jobseeker</a>, inscris-toi avec ton prénom, ton nom et ton e-mail.</li><li>La clé arrive par mail : colle-la ici.</li></ol>} />

      <h3 className="tiroir-sous">Grands diffuseurs (payants)</h3>
      <p className="tiroir-intro">Google Jobs rassemble en quelques heures les annonces de HelloWork, Welcome to the Jungle, Indeed, LinkedIn, France Travail et des sites des studios. Google ne vend pas d’accès : DataForSEO ou SerpApi l’interrogent pour la veille. Chaque service a un plafond de dépense par mois et se met en pause à 90 %. Les liens LinkedIn, Indeed et Glassdoor sont gardés sans être visités par le serveur.</p>
      <CleService service="theirstack" etat={etat} onEtat={setEtat}
        aide={<ol><li>Sur <a href="https://app.theirstack.com/settings/api-key" target="_blank" rel="noopener noreferrer">app.theirstack.com</a>, menu Settings, puis API Key : copie la clé en entier.</li><li>Colle-la ici. TheirStack rassemble Indeed, LinkedIn, Welcome to the Jungle, HelloWork et les sites carrière ; chaque annonce rendue coûte un crédit (200 gratuits par mois, puis 1 500 pour 49 $). La veille en prend 40 au plus par passage et s’arrête à 90 % du plafond.</li></ol>} />
      <CleService service="dataforseo" etat={etat} onEtat={setEtat}
        aide={<ol><li>Sur <a href="https://app.dataforseo.com" target="_blank" rel="noopener noreferrer">app.dataforseo.com</a>, valide ton compte (bandeau « Verify your account ») puis crédite-le : une recherche de 30 annonces coûte environ 0,2 centime, plafond de la veille 5 $ par mois.</li><li>Page « API Access » : copie l’« API login » et l’« API password » (pas le mot de passe de ton compte), et colle-les ici.</li><li>Les annonces arrivent au deuxième passage de la veille : DataForSEO travaille en file d’attente.</li></ol>} />
      <CleService service="serpapi" etat={etat} onEtat={setEtat}
        aide={<ol><li>Sur <a href="https://serpapi.com/manage-api-key" target="_blank" rel="noopener noreferrer">serpapi.com</a>, page « Api Key » : copie ta clé et colle-la ici.</li><li>L’offre gratuite donne 250 recherches par mois : la veille en utilise au plus 4 par passage et s’arrête à 90 % de 240.</li></ol>} />

      <h3 className="tiroir-sous">4. Le robot de ton ordinateur</h3>
      <Robot etat={etat} onEtat={setEtat} />
    </div>
  );
}

function CleService({ service, etat, onEtat, aide }: { service: ServiceVeille; etat: EtatComptes | null; onEtat: (e: EtatComptes) => void; aide: React.ReactNode }) {
  const { avecCle } = useStudio();
  const [id, setId] = useState('');
  const [secret, setSecret] = useState('');
  const [occupe, setOccupe] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; texte: string } | null>(null);
  const info = etat?.api[service];
  const nom = service === 'francetravail' ? 'France Travail' : service === 'careerjet' ? 'Careerjet' : service === 'jooble' ? 'Jooble' : service === 'reed' ? 'Reed.co.uk'
    : service === 'dataforseo' ? 'DataForSEO' : service === 'serpapi' ? 'SerpApi' : service === 'theirstack' ? 'TheirStack' : 'Adzuna';
  const uneCle = service === 'careerjet' || service === 'jooble' || service === 'reed' || service === 'serpapi' || service === 'theirstack';
  const envoyer = async (corps: Parameters<typeof reglerComptes>[1]) => {
    setOccupe(true); setMsg(null);
    const r = await avecCle(c => reglerComptes(c, corps));
    setOccupe(false);
    if (r.ok) { onEtat(r.comptes); setId(''); setSecret(''); setMsg({ ok: true, texte: r.comptes.api[service].message || 'Fait.' }); }
    else setMsg({ ok: false, texte: (r as { message?: string }).message ?? (r.err === 'cles_format' ? 'Ces clés n’ont pas la bonne forme : colle-les sans espace.' : 'Le serveur ne répond pas. Réessaie.') });
  };
  const poser = (e: FormEvent) => { e.preventDefault(); void envoyer({ service, id: uneCle ? service : id.trim(), secret: secret.trim() }); };
  return (
    <section className="comptes-api">
      <h4>{nom}</h4>
      <p className="message" role="status">{info?.actif ? `Actif : ${uneCle ? 'clé enregistrée' : `identifiant terminant par ${info.fin}`}. ${info.message}` : 'Inactif.'}</p>
      <details className="evolution-aide"><summary>Obtenir les clés {nom}</summary>{aide}</details>
      <form className="champs" onSubmit={poser}>
        {!uneCle && <label className="champ"><span className="champ-nom">{service === 'francetravail' ? 'Identifiant client' : service === 'dataforseo' ? 'API login' : 'Application ID'}</span><input value={id} onChange={e => setId(e.target.value)} autoComplete="off" spellCheck={false} /></label>}
        <label className="champ"><span className="champ-nom">{service === 'francetravail' ? 'Clé secrète' : service === 'dataforseo' ? 'API password' : uneCle ? 'Clé API' : 'Application Key'}</span><input type="password" value={secret} onChange={e => setSecret(e.target.value)} autoComplete="off" spellCheck={false} /></label>
        <div className="evolution-actions">
          <button type="submit" className="btn primary" disabled={(!uneCle && !id.trim()) || !secret.trim() || occupe}>{occupe ? 'Vérification…' : info?.actif ? 'Remplacer les clés' : `Brancher ${nom}`}</button>
          {info?.actif && <button type="button" className="btn" disabled={occupe} onClick={() => void envoyer({ service, retirer: true })}>Retirer</button>}
        </div>
      </form>
      {msg && <p className={`message ${msg.ok ? 'bon' : 'mauvais'}`} role="status">{msg.texte}</p>}
    </section>
  );
}

const NOMS_ROBOT: Record<string, string> = Object.fromEntries(SITES.map(s => [s.id, s.nom]));
const ADRESSE_IMPORT = 'https://kamicastle.art/veille/veille.php?a=importer';
const EXEMPLE_IMPORT = `POST ${ADRESSE_IMPORT}
Authorization: Bearer <le jeton>
Content-Type: application/json

{ "site": "hellowork",
  "annonces": [ { "titre": "Animateur 2D cut-out", "lien": "https://www.hellowork.com/fr-fr/emplois/12345.html",
                  "entreprise": "Studio", "ville": "Lyon", "pays": "FR", "pub": "2026-10-27", "desc": "…" } ] }`;

/**
 * Le jeton du robot : créé ici, montré une seule fois, à coller dans le fichier .env du robot (jamais dans Git).
 * En dessous, ce que chaque site a envoyé et l'éventuel arrêt (captcha, déconnexion).
 */
function Robot({ etat, onEtat }: { etat: EtatComptes | null; onEtat: (e: EtatComptes) => void }) {
  const { avecCle } = useStudio();
  const [jeton, setJeton] = useState('');
  const [occupe, setOccupe] = useState(false);
  const [msg, setMsg] = useState('');
  const robot = etat?.robot;
  const sites = robot ? Object.entries(robot.sites).sort((a, b) => b[1].maj.localeCompare(a[1].maj)) : [];
  const creer = async () => {
    if (robot?.jeton && !window.confirm('Un nouveau jeton remplace l’ancien : le robot devra recevoir le nouveau. Continuer ?')) return;
    setOccupe(true); setMsg('');
    const r = await avecCle(c => creerJetonRobot(c));
    setOccupe(false);
    if (r.ok) { setJeton(r.jeton); onEtat(r.comptes); } else setMsg('Le serveur n’a pas pu créer le jeton. Réessaie.');
  };
  const retirer = async () => {
    setOccupe(true); setMsg('');
    const r = await avecCle(c => retirerJetonRobot(c));
    setOccupe(false);
    if (r.ok) { setJeton(''); onEtat(r.comptes); setMsg('Jeton retiré : le robot ne peut plus rien envoyer.'); } else setMsg('Le serveur ne répond pas. Réessaie.');
  };
  return (
    <section className="comptes-api comptes-robot">
      <p className="tiroir-intro">
        Un petit programme sur ton ordinateur ouvre tes comptes (déjà connectés à la main, une fois), lit les offres que tu y verrais, et les envoie ici.
        Lecture seule, une passe par jour, arrêt au premier captcha. Aucun mot de passe n’est tapé ni gardé. Le site les note et les range comme les autres.
      </p>
      <p className="message" role="status">
        {robot?.jeton ? `Jeton actif, terminant par ${robot.fin}${robot.cree ? `, créé le ${jour(robot.cree)}` : ''}.` : 'Pas encore de jeton : le robot ne peut rien envoyer.'}
      </p>
      {jeton && (
        <div className="comptes-jeton">
          <p><strong>Ton jeton, montré une seule fois :</strong> colle-le dans le fichier <code>.env</code> du robot (<code>KAMI_IMPORT_JETON=…</code>), nulle part ailleurs.</p>
          <code className="comptes-filtre">{jeton}</code> <Copier texte={jeton} nom="le jeton" />
        </div>
      )}
      <div className="evolution-actions">
        <button type="button" className="btn primary" disabled={occupe} onClick={() => void creer()}>{occupe ? 'Un instant…' : robot?.jeton ? 'Remplacer le jeton' : 'Créer le jeton du robot'}</button>
        {robot?.jeton && <button type="button" className="btn" disabled={occupe} onClick={() => void retirer()}>Retirer</button>}
      </div>
      {msg && <p className="message" role="status">{msg}</p>}
      {sites.length > 0 ? (
        <ul className="comptes-sites">
          {sites.map(([id, s]) => (
            <li key={id} className={s.arret ? '' : 'est-branche'}>
              <div>
                <strong>{NOMS_ROBOT[id] ?? id}</strong>
                <span className="muted">{s.annonces} annonce{s.annonces > 1 ? 's' : ''} gardée{s.annonces > 1 ? 's' : ''}, dernier envoi le {jour(s.maj)}</span>
                {s.arret && <small>Dernier passage arrêté : {s.arret}. Ouvre le site sur ton ordinateur et vérifie que tu es connecté.</small>}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">Le robot n’a encore rien envoyé.</p>
      )}
      <details className="evolution-aide">
        <summary>Pour celui qui installe le robot</summary>
        <p>Adresse d’envoi : <code>{ADRESSE_IMPORT}</code> <Copier texte={ADRESSE_IMPORT} nom="l’adresse d’envoi" /></p>
        <p>Sites acceptés : {Object.values(NOMS_ROBOT).join(', ')}. Chaque lien doit être sur le site annoncé. 500 annonces au plus par envoi, gardées 30 jours. Pour signaler un arrêt : <code>{'{ "site": "indeed", "arret": "captcha" }'}</code>.</p>
        <pre className="comptes-exemple">{EXEMPLE_IMPORT}</pre>
        <p>Plan complet : <code>docs/PASSATION_COMPTES_ASTRA.md</code>.</p>
      </details>
    </section>
  );
}
