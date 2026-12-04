import { useEffect, useRef, type CSSProperties } from 'react';
import type { OffreAnalysee, Statut } from '../../../shared/types';
import { LIBELLE_CONTRAT, LIBELLE_SPECIALITE, LIBELLE_STATUT, LIBELLE_TELETRAVAIL } from '../../../shared/types';
export const dateLisible=(s:string|null)=>s?new Date(s).toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'}):'Non précisée';

// Reflet optique contenu au bord. Pas de rotation des textes ni de RAF permanent.
function useReflet(){
 const ref=useRef<HTMLElement>(null);
 useEffect(()=>{const el=ref.current;if(!el)return;const media=matchMedia('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)');let rect:DOMRect|null=null,raf=0,x=50,tx=50;
 const stop=()=>{cancelAnimationFrame(raf);raf=0;rect=null;el.removeAttribute('data-light');el.style.removeProperty('--light');};
 const tick=()=>{raf=0;if(!media.matches||document.hidden){stop();return;}x+=(tx-x)*.12;el.style.setProperty('--light',`${x}%`);if(Math.abs(tx-x)>.05)raf=requestAnimationFrame(tick);};
 const move=(e:PointerEvent)=>{if(!media.matches||e.pointerType==='touch')return;rect??=el.getBoundingClientRect();tx=Math.max(0,Math.min(100,(e.clientX-rect.left)/rect.width*100));el.dataset.light='true';if(!raf)raf=requestAnimationFrame(tick);};
 const visibility=()=>{if(document.hidden)stop();};
 el.addEventListener('pointermove',move,{passive:true});el.addEventListener('pointerleave',stop,{passive:true});el.addEventListener('pointercancel',stop);window.addEventListener('resize',stop);window.addEventListener('scroll',stop,{passive:true});document.addEventListener('visibilitychange',visibility);media.addEventListener('change',stop);
 return()=>{stop();el.removeEventListener('pointermove',move);el.removeEventListener('pointerleave',stop);el.removeEventListener('pointercancel',stop);window.removeEventListener('resize',stop);window.removeEventListener('scroll',stop);document.removeEventListener('visibilitychange',visibility);media.removeEventListener('change',stop);};
 },[]);return ref;
}
export function Score({offre}:{offre:OffreAnalysee}){const a=offre.analyse;return <div className={`score-block ${a.poseCle?'is-key':''}`} role="group" aria-label={`${a.score} % de correspondance`}><div className="score-line"><span className="pct"><b>{a.score}</b><span>%</span></span><span className="score-caption">Correspondance</span></div><div className="frames" aria-hidden="true">{Array.from({length:24},(_,i)=><i style={{'--i':i} as CSSProperties} key={i} className={i<a.framesSur24?'on':''}/>)}</div></div>;}
export function OffreCarte({offre:o,statut,nouveau,vedette=false,onStatut}:{offre:OffreAnalysee;statut:Statut;nouveau:boolean;vedette?:boolean;onStatut?:(s:Statut)=>void}){
 const ref=useReflet(),spec=o.analyse.specialitePrincipale,lien=`#offre/${encodeURIComponent(o.id)}`,saved=statut==='a_regarder';
 return <article ref={ref} className={`offer-panel ${spec??'hors'} ${vedette?'featured':''}`}>
  <div className="offer-number" aria-hidden="true"><svg viewBox="0 0 42 42" fill="none"><circle cx="21" cy="21" r="17"/><path d={spec==='cut_out_2d'?'M12 14h17v14H12zM17 10v22':spec==='video_mapping'?'m12 29 9-19 9 19ZM21 10v19':'m11 26 10-15 10 15M11 26h20M17 18h8'}/></svg></div>
  <div className="offer-ident"><div className="card-top"><span className="specialite">{spec?LIBELLE_SPECIALITE[spec]:'Autre spécialité'}</span>{nouveau&&<span className="new-label">Nouvelle</span>}{o.origine==='exemple'&&<span className="sample-label">Exemple</span>}</div><h3><a href={lien}>{o.titre.replace(/^\[EXEMPLE\]\s*/i,'')}</a></h3><p className="company">{o.entreprise.replace(/\s*\(fictif\)/gi,'')}</p><div className="metadata"><span>{[o.lieu.ville,o.lieu.pays].filter(Boolean).join(', ')||'Lieu à préciser'}</span><span>{LIBELLE_CONTRAT[o.contrat]}</span><span>{LIBELLE_TELETRAVAIL[o.teletravail]}</span></div><p className="fit-line"><span>CV</span>{o.analyse.pointsForts.slice(1,3).join(' / ')||o.analyse.pointsForts[0]||'Consulter les critères de correspondance'}</p>{o.analyse.manques[0]&&<p className="gap-line"><span>À vérifier</span>{o.analyse.manques[0].message}</p>}<p className="provenance">{o.sources.map(s=>s.nom).join(' · ')}<span>Publication : {dateLisible(o.datePublication)}</span></p></div>
  <Score offre={o}/><div className="offer-actions"><a className="open-offer" href={lien} aria-label={`Comprendre le score : ${o.titre.replace(/^\[EXEMPLE\]\s*/i,'')}`}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>{onStatut&&<button type="button" className="save-offer" onClick={()=>onStatut(saved?'nouvelle':'a_regarder')} aria-label={saved?'Retirer de ma sélection':'Garder dans ma sélection'} aria-pressed={saved}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4Z"/></svg></button>}{statut!=='nouvelle'&&<small>{LIBELLE_STATUT[statut]}</small>}</div>
 </article>;
}
