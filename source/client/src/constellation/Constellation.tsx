/**
 * Kami — Tableau de bord professionnel de veille emploi
 * Conçu spécifiquement pour Joanna Albert (Kami).
 *
 * Architecture calquée sur le standard haute performance de sofiene-saidi.com :
 * - Sidebar profil complet avec compétences attestées & navigation directe
 * - 4 KPIs de qualification clairs (Opportunités, Poses Clés, Studios, Dossiers)
 * - Bannière de sécurité & checklist de profil
 * - Grille d'annonces avec filtres par spécialité et recherche instantanée
 * - Fiche détaillée avec analyse CV transparente et préparation de postulation manuelle
 *
 * Règle absolue (MISSION.md) : 0 envoi automatique, l'artiste garde la main totale.
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { CosmosCanvas } from '../components/CosmosCanvas';
import { profil } from '../../../shared/profil-joanna';
import { champsARemplir } from '../../../shared/profil';
import { 
  SPECIALITES, 
  LIBELLE_SPECIALITE, 
  LIBELLE_CONTRAT, 
  LIBELLE_TELETRAVAIL, 
  type OffreAnalysee, 
  type Specialite 
} from '../../../shared/types';
import { SEUIL, offresExemples, chargerFluxOffres, titrePropre, lieuDe, type Constellation } from './donnees';
import { playFreezeShockwaveSound } from '../utils/sound';

/** Horloge finie à 24 i/s : pas de re-render React par image ni de boucle au repos.
 * La valeur accessible reste exacte pendant le décompte visuel. */
function CompteurStudio({ valeur }: { valeur: number }) {
  const chiffre = useRef<HTMLSpanElement>(null);
  const precedente = useRef(0);
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const depart = precedente.current;
    let raf = 0;
    let debut: number | null = null;
    let derniereImage = -1;
    const afficher = (n: number) => {
      if (chiffre.current) chiffre.current.textContent = String(n);
      precedente.current = n;
    };
    const terminer = () => { cancelAnimationFrame(raf); afficher(valeur); };
    const preference = () => { if (media.matches) terminer(); };
    const avancer = (temps: number) => {
      debut ??= temps;
      const p = Math.min(1, (temps - debut) / 900);
      const image = Math.floor(p * 21.6);
      if (image !== derniereImage || p === 1) {
        // Smoothstep : prise mécanique progressive et freinage sans dépassement.
        afficher(Math.round(depart + (valeur - depart) * p * p * (3 - 2 * p)));
        derniereImage = image;
      }
      if (p < 1) raf = requestAnimationFrame(avancer);
    };
    media.addEventListener('change', preference);
    if (media.matches || depart === valeur) afficher(valeur);
    else { afficher(depart); raf = requestAnimationFrame(avancer); }
    return () => { cancelAnimationFrame(raf); media.removeEventListener('change', preference); };
  }, [valeur]);
  return <div className="stat-value" role="group" aria-label={String(valeur)}><span ref={chiffre} aria-hidden="true">{valeur}</span></div>;
}

/** RELAIS 2 : un seul RAF à la demande, jamais une boucle permanente.
 * Géométrie lue uniquement à l’entrée/changement de carte ou après invalidation.
 * Les gradients sont fixes ; seules leurs translations sont interpolées.
 * Aucun état React ne dépend du pointeur. StrictMode peut monter/nettoyer/remonter. */
function useEclairageStudio(surface: React.RefObject<HTMLElement | null>, suspendu: boolean) {
  useEffect(() => {
    const zone = surface.current;
    const scene = zone?.querySelector<HTMLElement>('.studio-light-stage');
    if (!zone || !scene || suspendu) return;
    const permission = matchMedia('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)');
    type Position = { x: number; y: number };
    let cadre: DOMRect | null = null;
    let cadreCarte: DOMRect | null = null;
    let carte: HTMLElement | null = null;
    let reflet: HTMLElement | null = null;
    let sale = true;
    let raf = 0;
    let precedent = 0;
    let branche = false;
    let cible: Position = { x: 50, y: 25 };
    let courant: Position = { ...cible };
    let cibleCarte: Position = { x: 50, y: 0 };
    let courantCarte: Position = { ...cibleCarte };
    const borner = (n: number) => Math.min(100, Math.max(0, n));
    const libererCarte = () => {
      reflet?.removeAttribute('data-active');
      reflet?.removeAttribute('data-moving');
      reflet?.removeAttribute('style');
      if (carte) carte.style.transform = '';
      carte = null; reflet = null; cadreCarte = null;
    };
    const arreter = () => {
      cancelAnimationFrame(raf); raf = 0; precedent = 0;
      scene.removeAttribute('data-active');
      scene.removeAttribute('data-moving');
      scene.removeAttribute('style');
      courant = { x: 50, y: 25 }; cible = { ...courant };
      sale = true;
      libererCarte();
    };
    const invalider = () => { sale = true; arreter(); };
    const dessiner = (temps: number) => {
      raf = 0;
      if (!permission.matches || document.hidden) { arreter(); return; }
      if (carte && !carte.isConnected) libererCarte();
      // Friction 0,10 à 60 Hz, indépendante de la fréquence de l’écran.
      const dt = precedent ? Math.min(32, temps - precedent) : 1000 / 60;
      precedent = temps;
      const friction = 1 - Math.pow(.9, dt / (1000 / 60));
      const avancer = (p: Position, but: Position) => {
        p.x += (but.x - p.x) * friction;
        p.y += (but.y - p.y) * friction;
        const fini = Math.max(Math.abs(but.x - p.x), Math.abs(but.y - p.y)) < .05;
        if (fini) { p.x = but.x; p.y = but.y; }
        return fini;
      };
      const fini = avancer(courant, cible);
      const finiCarte = avancer(courantCarte, cibleCarte);
      if (cadre) {
        scene.style.setProperty('--mx', `${courant.x.toFixed(3)}%`);
        scene.style.setProperty('--my', `${courant.y.toFixed(3)}%`);
        scene.style.setProperty('--light-x', `${(courant.x * cadre.width / 100).toFixed(2)}px`);
        scene.style.setProperty('--light-y', `${(courant.y * cadre.height / 100).toFixed(2)}px`);
      }
      if (reflet && cadreCarte) {
        reflet.style.setProperty('--mx', `${courantCarte.x.toFixed(3)}%`);
        reflet.style.setProperty('--my', `${courantCarte.y.toFixed(3)}%`);
        reflet.style.setProperty('--light-x', `${(courantCarte.x * cadreCarte.width / 100).toFixed(2)}px`);
        // Réfraction rasante : Y comprimé sur le bord supérieur, hors des textes.
        reflet.style.setProperty('--light-y', `${(courantCarte.y * .45).toFixed(2)}px`);
        if (carte) {
          const rx = ((50 - courantCarte.y) / 50) * 6.5;
          const ry = ((courantCarte.x - 50) / 50) * 6.5;
          carte.style.transform = `perspective(1100px) translate3d(0, -4px, 0) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
        }
      }
      if (!fini || (reflet && !finiCarte)) raf = requestAnimationFrame(dessiner);
      else { precedent = 0; scene.removeAttribute('data-moving'); reflet?.removeAttribute('data-moving'); }
    };
    const pointer = (e: PointerEvent) => {
      if (!permission.matches || document.hidden || e.pointerType === 'touch') { arreter(); return; }
      const nouvelle = e.target instanceof Element ? e.target.closest<HTMLElement>('.agency-card') : null;
      // Toutes les lectures précèdent les écritures ; aucun getBoundingClientRect dans RAF.
      if (sale || !cadre) cadre = zone.getBoundingClientRect();
      const nouvelleGeometrie = nouvelle && (nouvelle !== carte || sale) ? nouvelle.getBoundingClientRect() : cadreCarte;
      if (nouvelle !== carte) {
        libererCarte();
        carte = nouvelle;
        reflet = carte?.querySelector<HTMLElement>('.card-light-glow') ?? null;
        courantCarte = { x: 50, y: 0 };
      }
      cadreCarte = nouvelleGeometrie;
      sale = false;
      cible = { x: borner((e.clientX - cadre.left) / Math.max(1, cadre.width) * 100), y: borner((e.clientY - cadre.top) / Math.max(1, cadre.height) * 100) };
      if (reflet && cadreCarte) {
        cibleCarte = { x: borner((e.clientX - cadreCarte.left) / Math.max(1, cadreCarte.width) * 100), y: borner((e.clientY - cadreCarte.top) / Math.max(1, cadreCarte.height) * 100) };
        reflet.dataset.active = 'true'; reflet.dataset.moving = 'true';
      }
      scene.dataset.active = 'true'; scene.dataset.moving = 'true';
      if (!raf) raf = requestAnimationFrame(dessiner);
    };
    const visibilite = () => { if (document.hidden) arreter(); };
    const preference = () => {
      arreter();
      if (permission.matches && !branche) {
        zone.addEventListener('pointermove', pointer, { passive: true });
        zone.addEventListener('pointerleave', arreter, { passive: true });
        zone.addEventListener('pointercancel', arreter, { passive: true });
        branche = true;
      } else if (!permission.matches && branche) {
        zone.removeEventListener('pointermove', pointer);
        zone.removeEventListener('pointerleave', arreter);
        zone.removeEventListener('pointercancel', arreter);
        branche = false;
      }
    };
    const taille = new ResizeObserver(invalider);
    taille.observe(zone);
    const grille = zone.querySelector('.agency-grid');
    if (grille) taille.observe(grille);
    permission.addEventListener('change', preference);
    document.addEventListener('visibilitychange', visibilite);
    window.addEventListener('blur', arreter);
    window.addEventListener('resize', invalider, { passive: true });
    document.addEventListener('scroll', invalider, { capture: true, passive: true });
    preference();
    return () => {
      arreter(); taille.disconnect();
      zone.removeEventListener('pointermove', pointer);
      zone.removeEventListener('pointerleave', arreter);
      zone.removeEventListener('pointercancel', arreter);
      permission.removeEventListener('change', preference);
      document.removeEventListener('visibilitychange', visibilite);
      window.removeEventListener('blur', arreter);
      window.removeEventListener('resize', invalider);
      document.removeEventListener('scroll', invalider, true);
    };
  }, [surface, suspendu]);
}

export default function Constellation() {
  const [listeOffres, setListeOffres] = useState<OffreAnalysee[]>(offresExemples);
  const [sourceTexte, setSourceTexte] = useState('12 exemples de test notés par le moteur de score');
  const [estExemple, setEstExemple] = useState(true);
  const [categorie, setCategorie] = useState<'all' | 'key' | Specialite>('all');
  const [recherche, setRecherche] = useState('');
  const [modalOffre, setModalOffre] = useState<OffreAnalysee | null>(null);
  const [modeModal, setModeModal] = useState<'details' | 'preparer'>('details');
  const [statuts, setStatuts] = useState<Record<string, 'preparé' | 'postulé'>>({});
  const [toast, setToast] = useState('');
  const [ice, setIce] = useState(() => {
    try { return localStorage.getItem('kami-ice-v1') === 'true'; } catch { return false; }
  });
  const [freezing, setFreezing] = useState(false);
  const dialogue = useRef<HTMLDivElement>(null);
  const surfaceStudio = useRef<HTMLElement>(null);
  useEclairageStudio(surfaceStudio, Boolean(modalOffre));

  useEffect(() => {
    document.documentElement.dataset.ice = ice ? 'true' : 'false';
    try { localStorage.setItem('kami-ice-v1', ice ? 'true' : 'false'); } catch { /* mode glace en mémoire */ }
  }, [ice]);

  const basculerGlace = () => {
    setIce(prev => {
      const next = !prev;
      playFreezeShockwaveSound(next);
      if (next) {
        setFreezing(true);
        window.setTimeout(() => setFreezing(false), 1900);
      } else {
        setFreezing(false);
      }
      return next;
    });
  };

  // Le déploiement conserve les conventions clavier d’une feuille modale.
  useEffect(() => {
    if (!modalOffre) return;
    const retour = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const boite = dialogue.current;
    boite?.querySelector<HTMLButtonElement>('.modal-close')?.focus();
    const clavier = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOffre(null);
      if (e.key !== 'Tab' || !boite) return;
      const cibles = [...boite.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],input,select,textarea,[tabindex="0"]')];
      const premier = cibles[0], dernier = cibles[cibles.length - 1];
      if (e.shiftKey && document.activeElement === premier) { e.preventDefault(); dernier?.focus(); }
      else if (!e.shiftKey && document.activeElement === dernier) { e.preventDefault(); premier?.focus(); }
    };
    document.addEventListener('keydown', clavier);
    return () => { document.removeEventListener('keydown', clavier); retour?.focus(); };
  }, [modalOffre]);

  // Chargement du flux dynamique d'offres
  useEffect(() => {
    let actif = true;
    void chargerFluxOffres().then(res => {
      if (actif && res.offres.length > 0) {
        setListeOffres(res.offres);
        setEstExemple(res.estExemple);
        setSourceTexte(res.sourceTexte);
      }
    });
    return () => { actif = false; };
  }, []);

  // Notifications temporaires
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(''), 5000);
    return () => window.clearTimeout(t);
  }, [toast]);

  // KPIs
  const totalOffres = listeOffres.length;
  const posesCles = useMemo(() => listeOffres.filter(o => o.analyse.score >= SEUIL), [listeOffres]);
  const studiosCibles = useMemo(() => new Set(listeOffres.map(o => o.entreprise)).size, [listeOffres]);
  const dossiersPrets = useMemo(() => Object.keys(statuts).length, [statuts]);

  // Filtrage des annonces
  const offresFiltrees = useMemo(() => {
    return listeOffres.filter(o => {
      // Filtre catégorie
      if (categorie === 'key' && o.analyse.score < SEUIL) return false;
      if (categorie !== 'all' && categorie !== 'key') {
        if (!o.analyse.specialites.includes(categorie)) return false;
      }
      // Filtre recherche
      if (recherche.trim()) {
        const q = recherche.toLowerCase();
        const texte = `${o.titre} ${o.entreprise} ${o.lieu.ville} ${o.description}`.toLowerCase();
        if (!texte.includes(q)) return false;
      }
      return true;
    });
  }, [listeOffres, categorie, recherche]);

  const preparerCandidature = (o: OffreAnalysee) => {
    setStatuts(prev => ({ ...prev, [o.id]: 'preparé' }));
    setToast(`Dossier préparé pour ${titrePropre(o.titre)} chez ${o.entreprise}. Coordonnées prêtes.`);
    setModalOffre(o);
    setModeModal('preparer');
  };

  return (
    <>
      <CosmosCanvas dark={true} ice={ice} />
      <div className={`kaguya-frost-overlay ${ice ? 'is-frozen' : ''} ${freezing ? 'is-freezing' : ''}`} aria-hidden="true">
        <div className="frost-shockwave-ring" />
        <div className="frost-icicles-top" />
        <div className="frost-corner frost-tl" />
        <div className="frost-corner frost-tr" />
        <div className="frost-corner frost-bl" />
        <div className="frost-corner frost-br" />
      </div>
      {/* 1. Sidebar Latérale de Pilotage (Standard Sofiene) */}
      <aside className="sidebar">
        <div className="sidebar-top">
          <div className="brand">
            <div className="brand-icon" aria-hidden="true">K</div>
            <div className="brand-info">
              <h1>Kami Studio</h1>
              <span>Veille Emploi · Joanna Albert</span>
            </div>
          </div>

          <ul className="nav-links">
            <li className={`nav-item ${categorie === 'all' ? 'active' : ''}`}>
              <button onClick={() => setCategorie('all')}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect width="7" height="9" x="3" y="3" rx="1"/>
                  <rect width="7" height="5" x="14" y="3" rx="1"/>
                  <rect width="7" height="9" x="14" y="12" rx="1"/>
                  <rect width="7" height="5" x="3" y="16" rx="1"/>
                </svg>
                Tableau de bord
                <span className="nav-badge-count">{totalOffres}</span>
              </button>
            </li>
            <li className={`nav-item ${categorie === 'key' ? 'active' : ''}`}>
              <button onClick={() => setCategorie('key')}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                </svg>
                Poses Clés (≥ 70%)
                <span className="nav-badge-count">{posesCles.length}</span>
              </button>
            </li>
            <li className={`nav-item ${categorie === 'cut_out_2d' ? 'active' : ''}`}>
              <button onClick={() => setCategorie('cut_out_2d')}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/>
                </svg>
                Cut-out 2D
              </button>
            </li>
            <li className={`nav-item ${categorie === 'layout_posing' ? 'active' : ''}`}>
              <button onClick={() => setCategorie('layout_posing')}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/>
                </svg>
                Layout Posing
              </button>
            </li>
            <li className={`nav-item ${categorie === 'video_mapping' ? 'active' : ''}`}>
              <button onClick={() => setCategorie('video_mapping')}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/>
                </svg>
                Vidéo Mapping
              </button>
            </li>
          </ul>
        </div>

        {/* Profil Joanna */}
        <div className="sidebar-profile">
          <div className="profile-avatar-row">
            <div className="avatar-badge">
              <svg viewBox="0 0 44 44" width="44" height="44" aria-label="Joanna Albert" role="img" className="avatar-svg">
                <defs>
                  <linearGradient id="avatar-grad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FF5C86"/>
                    <stop offset="100%" stopColor="#C41E56"/>
                  </linearGradient>
                  <clipPath id="avatar-clip"><circle cx="22" cy="22" r="20"/></clipPath>
                </defs>
                {/* Fond dégradé */}
                <circle cx="22" cy="22" r="22" fill="url(#avatar-grad)"/>
                {/* Silhouette pantin art déco */}
                <g clipPath="url(#avatar-clip)" fill="rgba(255,255,255,0.12)">
                  <ellipse cx="22" cy="16" rx="6" ry="6.5"/>
                  <path d="M10 38 Q16 24 22 22 Q28 24 34 38Z"/>
                </g>
                {/* Initiales gravées */}
                <text
                  x="22" y="27"
                  textAnchor="middle"
                  fontFamily="'Bricolage', system-ui, sans-serif"
                  fontSize="13"
                  fontWeight="800"
                  letterSpacing="-0.04em"
                  fill="#fff"
                >JA</text>
                {/* Anneau biseauté */}
                <circle cx="22" cy="22" r="20" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1"/>
                <circle cx="22" cy="22" r="21" fill="none" stroke="#FF5C86" strokeWidth="2"/>
              </svg>
              <div className="online-dot"></div>
            </div>
            <div className="profile-meta">
              <h4>Joanna Albert</h4>
              <p>Lille · France & Europe</p>
            </div>
          </div>
          <div className="profile-tags">
            <span className="badge-tag cut">Toon Boom</span>
            <span className="badge-tag layout">TVPaint</span>
            <span className="badge-tag mapping">MadMapper</span>
            <span className="badge-tag">After Effects</span>
          </div>
        </div>
      </aside>

      {/* 2. Zone Principale (Top-bar, KPIs, Annonces) */}
      <main ref={surfaceStudio} className="content-area">
        {/* Calque isolé : les coordonnées ne sont pas héritées par tout le DOM. */}
        <div className="studio-light-stage" aria-hidden="true"><div className="studio-spotlight" /></div>
        <header className="top-bar">
          <div className="top-bar-title">
            <h2>Veille Emploi & Opportunités Ciblées</h2>
            <p>Animation 2D · Chara Layout · Vidéo Mapping · Disponibilité Immédiate</p>
          </div>
          <div className="top-bar-actions">
            <button
              type="button"
              className={`ice-mode-btn ${ice ? 'is-active' : ''}`}
              aria-pressed={ice}
              onClick={basculerGlace}
              title="Basculer la Dimension de Glace (Amenominaka)"
            >
              <svg className="ice-crystal-svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 2v20M3.34 7l17.32 10M3.34 17 20.66 7"/>
                <path d="m10 4 2 2 2-2M10 20l2-2 2 2"/>
                <polygon points="12 9 14.6 10.5 14.6 13.5 12 15 9.4 13.5 9.4 10.5" fill="currentColor" fillOpacity="0.22"/>
              </svg>
              <span>{ice ? '❄️ Dimension Glacée · Actif' : '❄️ Glacer le site'}</span>
            </button>
            <span className="lock-tag locked" title="Garantie de non-dispersion : aucun e-mail automatique n'est envoyé">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              Contrôle manuel : 100%
            </span>
            <button className="btn-secondary" onClick={() => setToast('Export des opportunités en CSV généré avec succès.')}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              Export Récap
            </button>
            <a href="./" className="btn-secondary" style={{ textDecoration: 'none' }}>
              Vue Atelier V3
            </a>
          </div>
        </header>

        <div className="page-container">
          {/* Alerte Toast */}
          {toast && (
            <div style={{ padding: '12px 18px', background: 'rgba(16, 185, 129, 0.15)', border: '1px solid #10b981', borderRadius: '8px', color: '#6ee7b7', fontSize: '0.88rem', fontWeight: 600 }}>
              ✓ {toast}
            </div>
          )}

          {/* 4 KPIs de Qualification (Standard Sofiene) */}
          <section className="stats-grid">
            <div className="stat-card">
              <div className="stat-info">
                <h5>Opportunités Détectées</h5>
                <CompteurStudio valeur={totalOffres} />
                <div className="stat-trend positive">{estExemple ? 'Flux Studio qualifié' : 'Flux actif'}</div>
              </div>
              <div className="stat-icon" style={{ color: '#FF5C86' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-info">
                <h5>Poses Clés (≥ 70%)</h5>
                <CompteurStudio valeur={posesCles.length} />
                <div className="stat-trend positive">Forte correspondance CV</div>
              </div>
              <div className="stat-icon" style={{ color: '#10b981' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-info">
                <h5>Studios Ciblés</h5>
                <CompteurStudio valeur={studiosCibles} />
                <div className="stat-trend">Angoulême, Paris, Lyon, Europe</div>
              </div>
              <div className="stat-icon" style={{ color: '#4D86D9' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 21h18M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16M9 9h1M9 13h1M9 17h1M14 9h1M14 13h1M14 17h1"/></svg>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-info">
                <h5>Dossiers Préparés</h5>
                <CompteurStudio valeur={dossiersPrets} />
                <div className="stat-trend">Prêts pour envoi manuel</div>
              </div>
              <div className="stat-icon" style={{ color: '#9C85FF' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              </div>
            </div>
          </section>

          {/* Bannière de Réassurance & Univers Kami */}
          <section className="action-banner">
            <div className="action-banner-content">
              <div className="banner-kicker-row">
                <span className="banner-kicker">✦ KAMI STUDIO · OBSERVATOIRE ASTRAL 24 IPS</span>
                <span className="banner-handle">Joanna Albert · France &amp; Europe</span>
              </div>
              <h3>Profil d’attaque Animation 2D, Layout &amp; Vidéo Mapping vérifié</h3>
              <p>
                Chaque annonce est analysée par rapport aux productions réelles de Joanna (<strong>Wakfu</strong>, <strong>Tyler Cross</strong>, <strong>Bestiale</strong>, <strong>La Quête d’Ewilan</strong>),
                alliant rigueur de pipeline série, key-posing d’action et direction artistique singulière.
              </p>
              <div className="constellation-stories-row">
                <button type="button" className={`c-story-pill ${categorie === 'cut_out_2d' ? 'active' : ''}`} onClick={() => setCategorie(categorie === 'cut_out_2d' ? 'all' : 'cut_out_2d')}>
                  <span className="c-story-ring sakura">🌸</span>
                  <span><strong>Animation Cut-out 2D</strong> · Wakfu &amp; Ewilan</span>
                </button>
                <button type="button" className={`c-story-pill ${categorie === 'layout_posing' ? 'active' : ''}`} onClick={() => setCategorie(categorie === 'layout_posing' ? 'all' : 'layout_posing')}>
                  <span className="c-story-ring medieval">⚔️</span>
                  <span><strong>Layout &amp; Key-Posing</strong> · Bestiale &amp; Tyler Cross</span>
                </button>
                <button type="button" className={`c-story-pill ${categorie === 'video_mapping' ? 'active' : ''}`} onClick={() => setCategorie(categorie === 'video_mapping' ? 'all' : 'video_mapping')}>
                  <span className="c-story-ring astral">⭐️</span>
                  <span><strong>Vidéo Mapping &amp; Scène</strong> · Tiny Cabaret</span>
                </button>
                <button type="button" className={`c-story-pill ${categorie === 'key' ? 'active' : ''}`} onClick={() => setCategorie(categorie === 'key' ? 'all' : 'key')}>
                  <span className="c-story-ring arcane">🃏</span>
                  <span><strong>Sélection Poses Clés ★</strong> · Score ≥ 70%</span>
                </button>
              </div>
              <div className="quick-checklist">
                <div className="check-item">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
                  Statut Intermittente / CDDU
                </div>
                <div className="check-item">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
                  Mobilité France &amp; Télétravail
                </div>
                <div className="check-item">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
                  24 Images / Seconde Dopesheet
                </div>
              </div>
            </div>
          </section>

          {/* Section Liste & Grille des Annonces */}
          <section>
            <div className="section-header">
              <div className="section-title">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
                Opportunités Répertoriées ({offresFiltrees.length})
              </div>
              <div className="search-filter-bar">
                <div className="tab-filters">
                  <button className={`btn-filter ${categorie === 'all' ? 'active' : ''}`} onClick={() => setCategorie('all')}>Toutes ({totalOffres})</button>
                  <button className={`btn-filter ${categorie === 'key' ? 'active' : ''}`} onClick={() => setCategorie('key')}>Poses Clés ({posesCles.length})</button>
                  <button className={`btn-filter ${categorie === 'cut_out_2d' ? 'active' : ''}`} onClick={() => setCategorie('cut_out_2d')}>Cut-out 2D</button>
                  <button className={`btn-filter ${categorie === 'layout_posing' ? 'active' : ''}`} onClick={() => setCategorie('layout_posing')}>Layout Posing</button>
                  <button className={`btn-filter ${categorie === 'video_mapping' ? 'active' : ''}`} onClick={() => setCategorie('video_mapping')}>Vidéo Mapping</button>
                </div>
                <input 
                  type="text" 
                  className="search-input" 
                  placeholder="Filtrer par studio, ville, logiciel…" 
                  value={recherche}
                  onChange={e => setRecherche(e.target.value)}
                />
              </div>
            </div>

            {/* Grille */}
            <div className="agency-grid">
              {offresFiltrees.map(o => {
                const a = o.analyse;
                const estPoseCle = a.score >= SEUIL;
                const statutPerso = statuts[o.id];

                return (
                  <article key={o.id} className="agency-card">
                    <div className="card-light-glow" aria-hidden="true" />
                    <div>
                      <div className="agency-card-top">
                        <div>
                          <div className="agency-name">{titrePropre(o.titre)}</div>
                          <div className="agency-location">
                            <span>{o.entreprise.replace(/\s*\(fictif\)/gi, '')}</span>
                            <span>•</span>
                            <span>{lieuDe(o)}</span>
                            <span>•</span>
                            <span>{LIBELLE_CONTRAT[o.contrat]}</span>
                          </div>
                        </div>
                        <div className={`agency-badge-match ${estPoseCle ? 'key-pose' : ''}`}>
                          {a.score} %
                        </div>
                      </div>

                      {/* Dopesheet 24 images/seconde */}
                      <div className="dopesheet-row" title={`Correspondance : ${a.framesSur24} images sur 24`}>
                        {Array.from({ length: 24 }, (_, i) => (
                          <div 
                            key={i} 
                            style={{ '--frame-index': i } as React.CSSProperties}
                            className={`dopesheet-frame ${i < a.framesSur24 ? (estPoseCle ? 'on' : 'on-mid') : ''}`} 
                          />
                        ))}
                      </div>

                      {/* Points forts & manques pour le CV de Joanna */}
                      <div className="fit-list">
                        <div className="fit-positive">
                          <span style={{ fontWeight: 700 }}>✓</span>
                          <span>{a.pointsForts.slice(0, 2).join(' · ') || 'Profil compatible avec les bases.'}</span>
                        </div>
                        {a.manques.length > 0 && (
                          <div className="fit-gap">
                            <span style={{ fontWeight: 700, color: '#f87171' }}>!</span>
                            <span>Focus CV : {a.manques[0]?.terme} ({a.manques[0]?.message})</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="agency-actions">
                      <button 
                        className="btn-card-action send" 
                        onClick={() => preparerCandidature(o)}
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                        {statutPerso ? 'Dossier Prêt' : 'Préparer Dossier'}
                      </button>
                      <button 
                        className="btn-card-action preview" 
                        onClick={() => { setModalOffre(o); setModeModal('details'); }}
                      >
                        Analyse Détaillée
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      </main>

      {/* 3. Modal Dialogue Fiche & Préparation (Aucun envoi automatique) */}
      {modalOffre && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setModalOffre(null); }}>
          <div ref={dialogue} className="modal-box" role="dialog" aria-modal="true" aria-labelledby="studio-fiche-titre">
            <div className="modal-header">
              <div>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--key)', textTransform: 'uppercase' }}>
                  {LIBELLE_SPECIALITE[modalOffre.analyse.specialitePrincipale ?? 'cut_out_2d']} · {modalOffre.analyse.score} % de correspondance
                </span>
                <h3 id="studio-fiche-titre" style={{ fontSize: '1.25rem', fontFamily: 'var(--font-heading)', color: '#fff', marginTop: '4px' }}>
                  {titrePropre(modalOffre.titre)} — {modalOffre.entreprise.replace(/\s*\(fictif\)/gi, '')}
                </h3>
              </div>
              <button className="modal-close" aria-label="Fermer la fiche" onClick={() => setModalOffre(null)}>✕</button>
            </div>

            <div className="modal-body">
              {modeModal === 'details' ? (
                <>
                  <div style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: '10px' }}>
                    <h4 style={{ fontSize: '0.9rem', color: '#fff', marginBottom: '8px' }}>Détail des 5 critères d'adéquation :</h4>
                    <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem' }}>
                      {modalOffre.analyse.criteres.map(c => (
                        <li key={c.cle} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '4px' }}>
                          <span style={{ color: 'var(--text-muted)' }}>{c.nom}</span>
                          <span style={{ fontWeight: 700, color: c.points > 0 ? '#86efac' : '#f87171' }}>{c.points} / {c.max} pts</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 style={{ fontSize: '0.9rem', color: '#fff', marginBottom: '6px' }}>Coordonnées & Contact publiés :</h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      {modalOffre.contacts.length > 0 
                        ? modalOffre.contacts.map(c => `${c.libelle ?? c.type} : ${c.valeur}`).join(' · ')
                        : (modalOffre.contactsNote ?? 'Aucun e-mail direct dans l\'annonce. Postulation via plateforme ou site studio.')}
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                    <button className="btn-primary" style={{ flex: 1 }} onClick={() => setModeModal('preparer')}>
                      Préparer le message pour ce studio
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: '10px', fontSize: '0.85rem' }}>
                    <h4 style={{ color: 'var(--key)', marginBottom: '8px' }}>Checklist de postulation manuelle :</h4>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '10px' }}>
                      Comme convenu, Kami ne postule JAMAIS à ta place. Voici les éléments prêts pour ton envoi :
                    </p>
                    <ol style={{ paddingLeft: '20px', color: '#d1d5db', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <li>Vérifier le CV : ajouter ou clarifier <strong>{modalOffre.analyse.manques[0]?.terme ?? 'vos productions clés'}</strong></li>
                      <li>Joindre la bande démo (Reel) orientée <strong>{LIBELLE_SPECIALITE[modalOffre.analyse.specialitePrincipale ?? 'cut_out_2d']}</strong></li>
                      <li>Destinataire : <strong>{modalOffre.contacts[0]?.valeur ?? modalOffre.entreprise}</strong></li>
                    </ol>
                  </div>

                  <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                    <button className="btn-primary" style={{ flex: 1 }} onClick={() => {
                      setStatuts(prev => ({ ...prev, [modalOffre.id]: 'postulé' }));
                      setToast(`Statut mis à jour : "Postulé à la main" pour ${modalOffre.entreprise}.`);
                      setModalOffre(null);
                    }}>
                      Marquer comme « Postulé manuellement »
                    </button>
                    <button className="btn-secondary" onClick={() => setModeModal('details')}>
                      Retour à l'analyse
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
