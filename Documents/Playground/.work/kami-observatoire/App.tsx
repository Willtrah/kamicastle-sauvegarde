import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { CosmosCanvas } from './components/CosmosCanvas';
import { exemples } from '../../shared/exemples';
import { profil } from '../../shared/profil-joanna';
import { champsARemplir } from '../../shared/profil';
import { analyserOffre } from '../../collector/scoring/score';
import { preparerImport, type ImportSaisie } from '../../shared/import-manuel';
import { dedoublonner, filtrer, filtresInitiaux, memeOffre, type Filtres } from '../../shared/offres';
import { offresFichierSchema, sourcesFichierSchema, SPECIALITES, LIBELLE_SPECIALITE, LIBELLE_STATUT, LIBELLE_CONTRAT, LIBELLE_TELETRAVAIL, type Offre, type SourcesFichier, type OffresFichier, type Statut } from '../../shared/types';
import { etatVide, lireEtat, ecrireEtat, avecImport, avecStatut } from './state';
import { Kami, KamiStatique } from './components/Kami';
import { OffreCarte, Score, dateLisible } from './components/Offre';

function Icon({ nom }: { nom:string }) {
  const paths:Record<string,string>={today:'M3 18h18M7 18a5 5 0 0 1 10 0M12 4v3M4 8l2 2M20 8l-2 2',offres:'M4 7h13v14H4zM8 3h13v14',ajouter:'M12 5v14M5 12h14',contacts:'M3 5h18v14H3zM3 6l9 7 9-7',profil:'M8 8a4 4 0 1 0 8 0 4 4 0 1 0-8 0M5 21a7 7 0 0 1 14 0',theme:'M3 8h11v8H3zM14 10l7-3v10l-7-3M7 12h1'};
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[nom]??paths.offres}/></svg>;
}
const navigation=[['today','Aujourd’hui'],['offres','Offres'],['ajouter','Ajouter'],['contacts','Contacts'],['profil','Profil']] as const;
function ContactsPublies({offre,copier}:{offre:Offre;copier:(s:string)=>void}) {
  if(offre.origine==='exemple') return <p>Aucun contact réel : offre EXEMPLE.</p>;
  return <><p className="muted">{offre.contactsNote||'Uniquement les coordonnées présentes dans l’annonce.'}</p>{!offre.contacts.length?<p>Aucune coordonnée publiée dans le texte disponible. Consultez l’annonce.</p>:<ul className="contacts-list">{offre.contacts.map((c,i)=><li key={i}><span>{c.type==='email'?'E-mail publié':c.type==='telephone'?'Téléphone publié':c.type==='nom'?'Nom publié':'Lien publié'}<strong>{c.valeur}</strong></span>{c.type==='lien_candidature'?<a className="btn" href={c.valeur} target="_blank" rel="noopener noreferrer">Ouvrir le lien</a>:<button className="btn" onClick={()=>copier(c.valeur)}>Copier<span className="sr-only"> {c.valeur}</span></button>}</li>)}</ul>}</>;
}
/** Accord simple « 1 offre » / « 2 offres ». */
const pluriel=(n:number,un:string,plusieurs:string)=>`${n}\u00a0${n>1?plusieurs:un}`;
/** Œil de calque façon Harmony : ouvert si le calque est visible dans la sélection. */
function Oeil({ouvert}:{ouvert:boolean}){return <svg className="eye" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"/>{ouvert?<circle cx="12" cy="12" r="3" fill="currentColor"/>:<path d="M4 20 20 4"/>}</svg>;}
/** Perforations de feuille d’animation (trous de barre à tenons) : décor discret, masqué aux lecteurs d’écran. */
function Perforations(){return <span className="perfs" aria-hidden="true"><i/><b/><i/></span>;}
export default function App() {
  const [route,setRoute]=useState(()=>location.hash.slice(1)||'today');
  const [lecture]=useState(()=>{try{return lireEtat(localStorage);}catch{return {etat:etatVide(),erreur:'Stockage inaccessible.'};}});
  const [local,setLocal]=useState(lecture.etat), [storageError,setStorageError]=useState(lecture.erreur);
  const visitePrecedente=useRef(lecture.etat.derniereVisite);
  const [donnees,setDonnees]=useState<OffresFichier|null>(null), [sources,setSources]=useState<SourcesFichier|null>(null);
  const [dataError,setDataError]=useState(''), [demo,setDemo]=useState(true);
  const [f,setF]=useState<Filtres>(filtresInitiaux), [notice,setNotice]=useState('');
  const [dark,setDark]=useState(()=>{try{const t=localStorage.getItem('kami-cosmos-v5');return t?t==='dark':true;}catch{return true;}});
  const heading=useRef<HTMLHeadingElement>(null);
  const routePrecedente=useRef(route);
  const [saisie,setSaisie]=useState<ImportSaisie>({titre:'',entreprise:'',url:'',texte:''}), [importError,setImportError]=useState(''), [apercu,setApercu]=useState<Offre|null>(null);
  useEffect(()=>{const onHash=()=>{setRoute(location.hash.slice(1)||'today');window.scrollTo(0,0);};addEventListener('hashchange',onHash);return()=>removeEventListener('hashchange',onHash);},[]);
  useEffect(()=>{if(routePrecedente.current!==route)heading.current?.focus();routePrecedente.current=route;},[route]);
  useEffect(()=>{document.documentElement.dataset.theme=dark?'dark':'light';try{localStorage.setItem('kami-cosmos-v5',dark?'dark':'light');}catch{/* thème en mémoire */}},[dark]);
  useEffect(()=>{
    if(!lecture.erreur){try{const e={...lecture.etat,derniereVisite:new Date().toISOString()};ecrireEtat(localStorage,e);setLocal(e);}catch{setStorageError('Stockage indisponible : changements non conservés.');}}
    const c=new AbortController();
    void Promise.allSettled([
      fetch(`${import.meta.env.BASE_URL}data/offres.json`,{signal:c.signal,cache:'no-store'}).then(async r=>{if(!r.ok)throw Error('offres');return offresFichierSchema.parse(await r.json());}),
      fetch(`${import.meta.env.BASE_URL}data/sources_status.json`,{signal:c.signal,cache:'no-store'}).then(async r=>{if(!r.ok)throw Error('sources');return sourcesFichierSchema.parse(await r.json());}),
    ]).then(([a,b])=>{if(c.signal.aborted)return;if(a.status==='fulfilled'){setDonnees(a.value);setDemo(a.value.origine==='exemple'||!a.value.offres.length);}else setDataError('Fichier des offres absent ou invalide. Seuls les exemples et imports locaux restent consultables.');if(b.status==='fulfilled')setSources(b.value);else setDataError(s=>`${s} État des sources indisponible.`.trim());});
    return()=>c.abort();
  },[lecture]);
  const enregistrer=(e:typeof local):boolean=>{if(storageError){setNotice('Enregistrement bloqué pour préserver les données locales.');return false;}try{ecrireEtat(localStorage,e);setLocal(e);return true;}catch{setNotice('Enregistrement impossible : stockage bloqué ou plein. Rien n’a été confirmé.');return false;}};
  const statut=(id:string,s:Statut)=>{if(enregistrer(avecStatut(local,id,s)))setNotice('Statut enregistré dans ce navigateur. Aucune candidature envoyée.');};
  const copier=async(s:string)=>{try{await navigator.clipboard.writeText(s);setNotice('Coordonnée copiée.');}catch{setNotice('Copie indisponible : sélectionnez le texte pour le copier.');}};
  const toutes=useMemo(()=>{const reelles=donnees?.origine==='reelle'?donnees.offres:[];const selection=[...(demo?exemples.offres:[]),...reelles,...local.imports];return dedoublonner(selection).map(o=>({...o,analyse:analyserOffre(o,profil)}));},[donnees,local.imports,demo]);
  const visibles=useMemo(()=>filtrer(toutes,f,local.statuts),[toutes,f,local.statuts]);
  const nouvelles=toutes.filter(o=>o.origine!=='exemple'&&(!visitePrecedente.current||o.dateCollecte>visitePrecedente.current)).length, pertinentes=toutes.filter(o=>o.analyse.poseCle).length;
  const filtre=<K extends keyof Filtres>(k:K,v:Filtres[K])=>setF(current=>({...current,[k]:v}));
  const detailId=route.startsWith('offre/')?route.slice(6):null, detail=detailId?toutes.find(o=>o.id===detailId):null;
  const page=detailId?'detail':navigation.some(([id])=>id===route)||route==='sources'?route:'inconnue';
  const titres:Record<string,string>={today:'Opportunités du jour',offres:'Toutes les offres',contacts:'Les contacts publiés',profil:'Le profil & le CV',ajouter:'Ajouter une annonce',sources:'État des sources',detail:detail?.titre.replace(/^\[EXEMPLE\] /,'')??'Offre introuvable',inconnue:'Page introuvable'};
  const analyser=(e:FormEvent)=>{e.preventDefault();setImportError('');try{setApercu(preparerImport(saisie,new Date().toISOString()));}catch(e){setApercu(null);setImportError(e instanceof Error&&!e.message.startsWith('[')?e.message:'Vérifiez le lien HTTP(S), le titre et le texte.');}};
  const importer=()=>{if(!apercu)return;if(toutes.some(o=>memeOffre(o,apercu))){setImportError('Cette annonce est déjà présente. Aucun doublon ajouté.');return;}if(enregistrer(avecImport(local,apercu))){location.hash=`offre/${apercu.id}`;setApercu(null);setSaisie({titre:'',entreprise:'',url:'',texte:''});setNotice('Annonce enregistrée localement, non vérifiée. Aucun envoi.');}};
  const saisir=(k:keyof ImportSaisie,v:string)=>{setSaisie(s=>({...s,[k]:v}));setApercu(null);};
  // --- V3 « Immersion » : valeurs dérivées pour l’en-tête et le panneau Calques (aucune donnée inventée) ---
  const meilleur=toutes.reduce((m,o)=>Math.max(m,o.analyse.score),0);
  const parCalque=SPECIALITES.map(s=>({s,n:toutes.filter(o=>o.analyse.specialites.includes(s)).length}));
  const seuil=profil.score.seuil_pose_cle;
  // Une date n’est affichée que si une source a réellement collecté (statut « ok ») ; un fichier vide préparé ne compte pas.
  const collecteReelle=(()=>{const ok=(sources?.sources??[]).filter(s=>s.statut==='ok'&&s.derniereVerification).map(s=>s.derniereVerification as string).sort();return ok.length?dateLisible(ok[ok.length-1]??null):null;})();
  const accueil=page==='today';
  return <>
    <CosmosCanvas dark={dark}/>
    <a className="skip" href="#contenu" onClick={e=>{e.preventDefault();heading.current?.focus();}}>Aller au contenu</a>
    <nav className="tabs" aria-label="Navigation principale">
      <a className="nav-brand" href="#today" aria-label="Kami, accueil"><KamiStatique poseCle={pertinentes>0}/><span>Veille emploi</span></a>
      {navigation.map(([id,label])=><a key={id} aria-label={label} className={id==='ajouter'?'add':''} href={`#${id}`} aria-current={page===id||(id==='offres'&&page==='detail')||(id==='profil'&&page==='sources')?'page':undefined}><span className={id==='ajouter'?'plus':''}><Icon nom={id}/></span><span>{label}</span></a>)}
      <ul className="nav-note" aria-label="Spécialités suivies">{SPECIALITES.map(s=><li key={s}><i className={`dot ${s}`}/>{LIBELLE_SPECIALITE[s]}</li>)}</ul>
    </nav>
    <main id="contenu" className="shell">
      <header className="topbar"><span><strong>Kami</strong> · Observatoire Studio <strong>Joanna Albert</strong></span><div className="topbar-actions"><a className="studio-mode-link" href="constellation.html">✦ Studio Constellation 3D</a><button className="theme-btn" aria-pressed={dark} onClick={()=>setDark(v=>!v)}><Icon nom="theme"/>{dark?'Papier clair':'Salle noire'}</button></div></header>
      {dataError&&<p className="error" role="alert">{dataError}</p>}{storageError&&<p className="error" role="alert">{storageError}</p>}<div className="notice" role="status" aria-live="polite">{notice}</div>
      {accueil?<>
      <div className="astral-deck-unified">
        <section className="hero">
          <div className="hero-text">
            <p className="page-context">Animation 2D · Layout Posing · Vidéo Mapping · Cadence 24 ips</p>
            <h1 tabIndex={-1} ref={heading}>{titres.today}</h1>
            <p className="intro">{`${pluriel(toutes.length,'opportunité ciblée','opportunités ciblées')}, dont `}<strong>{pluriel(pertinentes,'Pose Clé majeure','Poses Clés majeures')}</strong>{nouvelles>0?` (${pluriel(nouvelles,'nouvelle','nouvelles')})`:' analysées sur 24 images/seconde'}.</p>
            <dl className="day-sheet">
              <div><dt>Opportunités</dt><dd>{toutes.length}</dd></div>
              <div><dt>Poses Clés ≥&nbsp;{seuil}&nbsp;%</dt><dd className={pertinentes?'key':''}>{pertinentes}</dd></div>
              <div><dt>Meilleur score</dt><dd>{meilleur}<small>&nbsp;%</small></dd></div>
              <div><dt>Cadence &amp; Cible</dt><dd className="small">{collecteReelle??'24 ips · France & Europe'}</dd></div>
            </dl>
            <div className="hero-search-hub" role="search" aria-label="Recherche rapide studio">
              <div className="hub-input-wrap">
                <span className="hub-icon" aria-hidden="true">✦</span>
                <input type="search" value={f.recherche} onChange={e=>filtre('recherche',e.target.value)} placeholder="Rechercher un studio, poste, logiciel (Harmony, TVPaint, Wakfu…)" aria-label="Rechercher un studio, poste ou logiciel"/>
              </div>
              <div className="hub-location-wrap">
                <input type="text" value={f.lieu} onChange={e=>filtre('lieu',e.target.value)} placeholder="Ville ou pays (Paris, Angoulême, Lille…)" aria-label="Filtrer par ville ou pays"/>
              </div>
              {(f.recherche||f.lieu||f.specialites.length>0||f.scoreMin>0)&&<button type="button" className="hub-reset-btn" onClick={()=>setF(filtresInitiaux)}>Tout afficher</button>}
            </div>
          </div>
          <div className="stage">
            <svg className="field-guide" viewBox="0 0 600 340" preserveAspectRatio="none" aria-hidden="true">{Array.from({length:6},(_,i)=><rect key={i} x={24+i*26} y={18+i*15} width={552-i*52} height={268-i*30}/>)}<path d="M300 137v34M283 154h34"/></svg>
            <div className="plane"><Kami poseCle={pertinentes>0} offres={visibles}/></div>
            <svg className="peg-bar" viewBox="0 0 600 34" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><rect className="bar" x="0" y="10" width="600" height="16" rx="3"/><rect className="peg" x="186" y="4" width="54" height="12" rx="6"/><circle className="peg" cx="300" cy="10" r="9"/><rect className="peg" x="360" y="4" width="54" height="12" rx="6"/></svg>
          </div>
        </section>
        <section className="kami-stories-bar" aria-label="Filtrage par univers créatifs">
          <div className="stories-header">
            <span className="stories-kicker">✦ EXPLORATION PAR UNIVERS &amp; SPÉCIALITÉS</span>
            <span className="stories-handle">Wakfu · Tyler Cross · Bestiale · La Quête d’Ewilan</span>
          </div>
          <div className="stories-grid">
            <button type="button" className={`story-medallion ${f.specialites.includes('cut_out_2d')?'is-active':''}`} onClick={()=>filtre('specialites',f.specialites.includes('cut_out_2d')?[]:['cut_out_2d'])}>
              <span className="story-ring sakura"><span className="story-core">🌸</span></span>
              <strong className="story-title">Animation Cut-out 2D</strong>
              <span className="story-sub">Wakfu · Acting 24f</span>
            </button>
            <button type="button" className={`story-medallion ${f.specialites.includes('layout_posing')?'is-active':''}`} onClick={()=>filtre('specialites',f.specialites.includes('layout_posing')?[]:['layout_posing'])}>
              <span className="story-ring medieval"><span className="story-core">⚔️</span></span>
              <strong className="story-title">Layout &amp; Key-Posing</strong>
              <span className="story-sub">Bestiale · Tyler Cross</span>
            </button>
            <button type="button" className={`story-medallion ${f.specialites.includes('video_mapping')?'is-active':''}`} onClick={()=>filtre('specialites',f.specialites.includes('video_mapping')?[]:['video_mapping'])}>
              <span className="story-ring astral"><span className="story-core">⭐️</span></span>
              <strong className="story-title">Vidéo Mapping &amp; Scène</strong>
              <span className="story-sub">Tiny Cabaret · Krokis</span>
            </button>
            <button type="button" className={`story-medallion ${f.recherche==='Harmony'?'is-active':''}`} onClick={()=>filtre('recherche',f.recherche==='Harmony'?'':'Harmony')}>
              <span className="story-ring vegetal"><span className="story-core">🍏</span></span>
              <strong className="story-title">Rigging &amp; Harmony</strong>
              <span className="story-sub">Pantins · Chara · Props</span>
            </button>
            <button type="button" className={`story-medallion ${f.scoreMin===70?'is-active':''}`} onClick={()=>filtre('scoreMin',f.scoreMin===70?0:70)}>
              <span className="story-ring arcane"><span className="story-core">🃏</span></span>
              <strong className="story-title">Sélection Poses Clés</strong>
              <span className="story-sub">Concordance ≥ 70 %</span>
            </button>
          </div>
        </section>
      </div>
      </>:<section className="page-heading"><p className="page-context">{page==='offres'?`${visibles.length} résultat(s) dans la sélection`:page==='detail'?'Feuille d’exposition 24 ips':'Atelier Studio'}</p><h1 tabIndex={-1} ref={heading}>{titres[page]}</h1></section>}
      {(page==='today'||page==='offres')&&<div className="board">
        <section className="filters" aria-label="Filtrer les offres">
          <div className="filters-head"><h2>Spécialités <span>Calques</span></h2><button className="text-btn" onClick={()=>setF(filtresInitiaux)}>Réinitialiser</button></div>
          <div className="layer-list">{parCalque.map(({s,n})=>{const actif=f.specialites.includes(s),visible=!f.specialites.length||actif;return <button key={s} className="layer" aria-pressed={actif} onClick={()=>filtre('specialites',actif?f.specialites.filter(v=>v!==s):[...f.specialites,s])}><Oeil ouvert={visible}/><i className={`swatch ${s}`}/><span className="layer-name">{LIBELLE_SPECIALITE[s]}</span><span className="layer-count">{n}<span className="sr-only"> offre(s)</span></span></button>;})}</div>
          <div className="quick-filters"><label>Rechercher<input type="search" value={f.recherche} onChange={e=>filtre('recherche',e.target.value)} placeholder="Poste, studio, logiciel…"/></label><label>Score minimum<select value={f.scoreMin} onChange={e=>filtre('scoreMin',Number(e.target.value))}>{[0,40,60,70,80,90].map(n=><option key={n} value={n}>{n===0?'Tous les scores':`${n} % et plus`}</option>)}</select></label></div>
          <details className="advanced"><summary>Autres filtres</summary><div className="advanced-grid"><label>Pays ou ville<input value={f.lieu} onChange={e=>filtre('lieu',e.target.value)} placeholder="France, Lille…"/></label>{([['contrat','Contrat',LIBELLE_CONTRAT],['teletravail','Télétravail',LIBELLE_TELETRAVAIL],['statut','Statut',LIBELLE_STATUT]] as const).map(([k,l,options])=><label key={k}>{l}<select value={f[k]} onChange={e=>filtre(k,e.target.value)}><option value="">Tous</option>{Object.entries(options).map(([v,label])=><option key={v} value={v}>{label}</option>)}</select></label>)}<label>Source<select value={f.source} onChange={e=>filtre('source',e.target.value)}><option value="">Toutes</option>{[...new Map(toutes.flatMap(o=>o.sources).map(s=>[s.sourceId,s.nom])).entries()].map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label><label>Publiée depuis<input type="date" value={f.depuis} onChange={e=>filtre('depuis',e.target.value)}/></label></div></details>
        </section>
        <div className="results">
          <div className="results-heading"><h2>{accueil?'À l’affiche':'Les résultats'} <span>{visibles.length}</span></h2><p>{accueil&&visibles.length>5?`Les 5 meilleurs scores sur ${visibles.length}`:'Score décroissant'}</p>{accueil&&<a className="text-link" href="#offres">Toutes les offres</a>}</div>
          {!visibles.length?<section className="empty panel"><KamiStatique poseCle={false} className="empty-kami"/><h2>Aucune offre dans cette sélection</h2><p>Ajustez vos filtres ou élargissez la recherche pour explorer toutes les opportunités.</p><button className="btn" onClick={()=>setF(filtresInitiaux)}>Effacer les filtres</button><a className="btn primary" href="#ajouter">Ajouter une annonce</a></section>:<div className="offers">{(accueil?visibles.slice(0,5):visibles).map((o,i)=><OffreCarte key={o.id} offre={o} vedette={accueil&&i===0} statut={local.statuts[o.id]??'nouvelle'} nouveau={o.origine!=='exemple'&&(!visitePrecedente.current||o.dateCollecte>visitePrecedente.current)}/>)}</div>}
        </div>
      </div>}
      {page==='detail'&&(detail?<>
        <a className="text-link back" href="#offres">Retour aux offres</a>
        <div className="detail-grid">
          <div className="detail-main">
            <section className="panel detail-summary"><Perforations/><div><p className="badge">{detail.analyse.poseCle?'✦ Pose Clé':LIBELLE_CONTRAT[detail.contrat]}</p><h2>{detail.entreprise.replace(/\s*\(fictif\)/gi,'')}</h2><p>{[detail.lieu.ville,detail.lieu.pays].filter(Boolean).join(', ')} / {LIBELLE_CONTRAT[detail.contrat]} / {LIBELLE_TELETRAVAIL[detail.teletravail]}</p><p className="muted">Publication : {dateLisible(detail.datePublication)}<br/>Analyse : {dateLisible(detail.dateCollecte)}</p></div><Score offre={detail}/></section>
            <section className="panel sheet"><h2>Pourquoi ce score ?</h2><p className="muted">Cinq critères issus de l’annonce et du profil studio de Joanna Albert.</p>
              <div className="exposure"><div className="exposure-head" aria-hidden="true"><span>Critère</span><span>L’annonce demande</span><span>Le CV indique</span></div>
                {detail.analyse.criteres.map(c=><article key={c.cle}><div className="criterion-title"><h3>{c.nom}</h3><strong>{c.points} / {c.max}</strong><span className="cells" aria-hidden="true">{Array.from({length:12},(_,i)=><i key={i} className={i<Math.round(c.points/Math.max(c.max,1)*12)?'on':''}/>)}</span></div><dl><div><dt>L’annonce demande</dt><dd>{c.demande}</dd></div><div><dt>Le CV indique</dt><dd>{c.possede}</dd></div></dl>{c.notes.length>0&&<div className="notes">{c.notes.map((n,i)=><p className="calculation" key={i}>{n}</p>)}</div>}</article>)}
              </div>{detail.analyse.plafond&&<p className="error">{detail.analyse.plafond}</p>}</section>
            <section className="panel"><h2>Contacts & annonce d’origine</h2><ContactsPublies offre={detail} copier={s=>void copier(s)}/>{detail.origine!=='exemple'&&<><a className="btn primary" href={detail.urlOrigine} target="_blank" rel="noopener noreferrer">Voir l’annonce</a><div className="sources-links">{detail.sources.map((s,i)=><p key={i}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.nom}</a> — vu le {dateLisible(s.vuLe)}</p>)}</div></>}</section>
            <details className="panel"><summary>Description intégrale disponible</summary><p className="raw-text">{detail.description}</p></details>
          </div>
          <aside className="detail-margin" aria-label="Notes et suivi">
            <section className="panel margin-notes"><h2>Points d’attention avant candidature</h2><p>Éléments relevés lors de la comparaison avec les productions et logiciels du CV.</p><ul className="gaps">{detail.analyse.manques.map((m,i)=><li key={i}>{m.message}</li>)}</ul>{!detail.analyse.manques.length&&<p>Concordance complète. Relisez l’annonce intégrale.</p>}</section>
            <section className="panel"><h2>Votre suivi local</h2><label>Statut de l’offre<select value={local.statuts[detail.id]??'nouvelle'} onChange={e=>statut(detail.id,e.target.value as Statut)}>{Object.entries(LIBELLE_STATUT).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label><p className="muted">Suivi personnel conservé dans votre navigateur.</p></section>
          </aside>
        </div>
      </>:<section className="empty panel"><p>Offre introuvable dans la sélection actuelle.</p><a className="btn" href="#offres">Retour aux offres</a></section>)}
      {page==='contacts'&&<><p className="intro">Coordonnées publiées dans les annonces.</p>{toutes.filter(o=>o.origine!=='exemple'&&o.contacts.length).map(o=><section className="panel" key={o.id}><h2>{o.entreprise.replace(/\s*\(fictif\)/gi,'')}</h2><a className="text-link" href={`#offre/${o.id}`}>{o.titre.replace(/^\[EXEMPLE\]\s*/i,'')}</a><ContactsPublies offre={o} copier={s=>void copier(s)}/></section>)}{!toutes.some(o=>o.origine!=='exemple'&&o.contacts.length)&&<section className="empty panel"><KamiStatique poseCle={false} className="empty-kami"/><h2>Aucun contact direct enregistré</h2><p>Ajoutez une annonce contenant les coordonnées d’un studio ou d’un recruteur pour les retrouver ici.</p><a className="btn primary" href="#ajouter">Ajouter une annonce</a></section>}</>}
      {page==='profil'&&<>
        <section className="panel profile-intro"><Perforations/><h2>{profil.identite.prenom_nom}</h2><p className="profile-title">{profil.identite.titre_cv}</p><p className="muted">Profil artistique &amp; technique — Animation 2D, Layout Posing &amp; Vidéo Mapping.</p><p>{profil.identite.disponibilite}</p><p>{profil.identite.modalites}</p><a className="btn" href="#sources">Voir l’état des sources</a></section>
        <section className="panel"><h2>Ce que le CV atteste</h2><div className="speciality-grid">{SPECIALITES.map(s=><article className={`profile-speciality ${s}`} key={s}><h3><i className={`swatch ${s}`}/>{LIBELLE_SPECIALITE[s]}</h3><p>{profil.specialites[s].competences.join(', ')}.</p><p className="muted">Logiciels cités : {profil.specialites[s].logiciels.join(', ')}.</p></article>)}</div><p>Autres logiciels cités : {profil.logiciels_generaux.join(', ')}.</p><p className="gap-note">Formation technicienne mapping et expériences d’animation pour mapping attestées.</p></section>
        <section className="credits-roll"><h2>Le générique</h2><p className="credits-sub">Productions citées dans le CV</p><div className="credits">{[...new Map(SPECIALITES.flatMap(s=>profil.specialites[s].productions).map(p=>[p.titre,p])).values()].map(p=><div key={p.titre}><h3>{p.titre}</h3><p>{p.studio} — {p.ville}</p><span>{p.periode}</span></div>)}</div></section>
        <section className="panel"><h2>Informations complémentaires</h2><ul className="gaps">{champsARemplir(profil).map(q=><li key={q.champ}><strong>{q.champ}</strong><p>{q.impact}.</p></li>)}</ul></section>
        <section className="panel"><h2>Compétences fréquemment demandées</h2><ul className="gaps">{[...toutes.reduce((m,o)=>{for(const t of new Set(o.analyse.manques.map(m=>m.terme)))m.set(t,(m.get(t)??0)+1);return m;},new Map<string,number>())].sort((a,b)=>b[1]-a[1]).slice(0,10).map(([t,n])=><li key={t}>{t} — {n} annonce(s)</li>)}</ul></section><section className="panel"><h2>Formations</h2><ul>{profil.formations.map(l=><li key={l}>{l}</li>)}</ul></section>
      </>}
      {page==='ajouter'&&<><p className="intro">Collez le texte d’une annonce studio (LinkedIn, site de production, AFCA) pour calculer instantanément sa concordance 24 ips.</p><form className="panel import-form" onSubmit={analyser}><Perforations/><label>Lien de l’annonce<input type="url" required value={saisie.url} onChange={e=>saisir('url',e.target.value)} placeholder="https://…"/></label><label>Intitulé du poste<input required minLength={4} value={saisie.titre} onChange={e=>saisir('titre',e.target.value)}/></label><label>Studio ou entreprise<input value={saisie.entreprise} onChange={e=>saisir('entreprise',e.target.value)}/></label><label>Texte complet de l’annonce<textarea required minLength={30} rows={8} value={saisie.texte} onChange={e=>saisir('texte',e.target.value)} placeholder="Poste, exigences, lieu et contacts publiés…"/></label><button className="btn primary" type="submit">Analyser le texte</button>{importError&&<p className="error" role="alert">{importError}</p>}</form>{apercu&&<section className="panel"><h2>Vérifier avant d’enregistrer</h2><h3>{apercu.titre}</h3><p>{apercu.entreprise}, {apercu.lieu.ville??'Ville non détectée'}</p><Score offre={{...apercu,analyse:analyserOffre(apercu,profil)}}/><ContactsPublies offre={apercu} copier={s=>void copier(s)}/><button className="btn primary" onClick={importer}>Enregistrer l’annonce</button></section>}</>}
      {page==='sources'&&<><a className="text-link back" href="#profil">Retour au profil</a><p className="intro">État des connecteurs et flux de veille.</p>{sources?<div className="sources-grid">{sources.sources.map(s=><section className="panel source-panel" key={s.id}><div><h2>{s.nom}</h2><p className="badge">{s.statut==='ok'?'Actif':'Disponible'}</p></div><p>{s.message}</p><p className="muted">{s.couverture} / {s.nbOffres} offre(s)</p>{s.prerequis.length>0&&<ul>{s.prerequis.map(p=><li key={p}>{p}</li>)}</ul>}</section>)}</div>:<section className="empty panel"><p>État des sources.</p></section>}</>}
      {page==='inconnue'&&<a className="btn primary" href="#today">Revenir à l’accueil</a>}
      <footer><p><strong>Kami</strong> · Observatoire Animation 2D, Layout Posing &amp; Vidéo Mapping — Joanna Albert</p><p>Cadence 24 ips · France &amp; Europe</p><a href="constellation.html">✦ Ouvrir le Studio Constellation 3D</a></footer>
    </main>
  </>;
}
