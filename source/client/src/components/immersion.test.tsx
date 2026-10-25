// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { FondCinema, reglerPauseAmbiance } from './FondCinema';
import { useMatiereCarte } from './useMatiereCarte';

class Preference extends EventTarget {
  matches = false;
  changer(value: boolean) { this.matches = value; this.dispatchEvent(new Event('change')); }
}
const reduit = new Preference();
const pointeur = new Preference();
const connexion = Object.assign(new EventTarget(), { saveData: false });
let cache = false;
let prochaineFrame = 0;
const frames = new Map<number, FrameRequestCallback>();

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  reduit.matches = false; pointeur.matches = true; connexion.saveData = false; cache = false;
  frames.clear(); prochaineFrame = 0;
  vi.stubGlobal('matchMedia', (query: string) => query.includes('reduced-motion') ? reduit : pointeur);
  vi.spyOn(document, 'hidden', 'get').mockImplementation(() => cache);
  Object.defineProperty(navigator, 'connection', { configurable: true, value: connexion });
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => undefined);
  vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => undefined);
  vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => { frames.set(++prochaineFrame, fn); return prochaineFrame; });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id));
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
});
afterEach(() => {
  cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals();
  Reflect.deleteProperty(navigator, 'connection');
});

function attendreChargement() { act(() => { vi.advanceTimersByTime(1500); }); }
function visibilite(hidden: boolean) { act(() => { cache = hidden; document.dispatchEvent(new Event('visibilitychange')); }); }
function frame(t: number) {
  const courant = [...frames.values()]; frames.clear();
  act(() => { courant.forEach(fn => fn(t)); });
}

describe('Décor vidéo : sobriété et repli', () => {
  it('affiche le poster avant de télécharger, puis lit une vidéo muette', () => {
    const { container } = render(<FondCinema dark/>);
    const video = container.querySelector('video')!;
    expect(video.hasAttribute('src')).toBe(false);
    expect(video.poster).toContain('kami-jardin.webp');
    attendreChargement();
    expect(video.src).toContain('kami-jardin.mp4');
    expect(video.muted).toBe(true);
    fireEvent.canPlay(video);
    expect(video.play).toHaveBeenCalledTimes(1);
    fireEvent.playing(video);
    expect(video.classList.contains('est-pret')).toBe(true);
  });
  it.each(['reduit','economiseur'] as const)('ne télécharge pas quand %s est actif, y compris après un changement à chaud', (mode) => {
    if (mode === 'reduit') reduit.matches = true; else connexion.saveData = true;
    const { container } = render(<FondCinema dark/>);
    const video = container.querySelector('video')!;
    attendreChargement();
    expect(video.hasAttribute('src')).toBe(false);
    act(() => { reduit.changer(false); connexion.saveData = false; connexion.dispatchEvent(new Event('change')); });
    attendreChargement();
    expect(video.hasAttribute('src')).toBe(true);
    act(() => { if (mode === 'reduit') reduit.changer(true); else { connexion.saveData = true; connexion.dispatchEvent(new Event('change')); } });
    expect(video.hasAttribute('src')).toBe(false);
    expect(video.pause).toHaveBeenCalled();
  });
  it('arrête la lecture masquée, bloque un playing tardif et garde la pause volontaire au retour', () => {
    const { container } = render(<FondCinema dark/>);
    const video = container.querySelector('video')!;
    attendreChargement();
    visibilite(true);
    vi.mocked(video.play).mockClear(); vi.mocked(video.pause).mockClear();
    fireEvent.canPlay(video); fireEvent.playing(video);
    expect(video.play).not.toHaveBeenCalled(); expect(video.pause).toHaveBeenCalled();
    act(() => reglerPauseAmbiance(true));
    visibilite(false);
    expect(video.play).not.toHaveBeenCalled();
    act(() => reglerPauseAmbiance(false));
    expect(video.play).toHaveBeenCalledTimes(1);
  });
  it('revient au poster après erreur et permet de changer de dimension', () => {
    const { container, rerender } = render(<FondCinema dark/>);
    attendreChargement();
    fireEvent.error(container.querySelector('video')!);
    expect(container.querySelector('video')!.hasAttribute('src')).toBe(false);
    expect(container.querySelector('video')!.className).toBe('');
    rerender(<FondCinema dark dimension="glace"/>);
    attendreChargement();
    expect(container.querySelector('video')!.src).toContain('kami-glace.mp4');
  });
  it('ne laisse aucun délai de téléchargement au démontage', () => {
    const { unmount } = render(<FondCinema dark/>);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});

function Carte() {
  const { elRef, glRef } = useMatiereCarte();
  return <article ref={elRef}><div ref={glRef}/></article>;
}
function mouvement(el: Element) {
  const event = new Event('pointermove');
  Object.assign(event, { pointerType:'mouse', clientX:80, clientY:20 });
  fireEvent(el, event);
}
describe('Matière des cartes : aucune boucle permanente', () => {
  it('lit une seule fois la géométrie et arrête réellement le RAF après convergence', () => {
    const { container } = render(<Carte/>);
    const el = container.querySelector('article')!;
    const mesure = vi.spyOn(el,'getBoundingClientRect').mockReturnValue(new DOMRect(0,0,100,100));
    mouvement(el); mouvement(el); frame(17); mouvement(el);
    expect(mesure).toHaveBeenCalledTimes(1);
    for(let i=2;i<100;i++) frame(i*17);
    expect(frames.size).toBe(0); expect(el.style.willChange).toBe('');
    expect(el.style.transform).toContain('perspective');
    fireEvent.pointerLeave(el);
    expect(el.style.transform).toBe('');
  });
  it('neutralise immédiatement le reflet si la préférence change ou si l’onglet est masqué', () => {
    const { container } = render(<Carte/>);
    const el = container.querySelector('article')!;
    mouvement(el); frame(17);
    act(() => reduit.changer(true));
    expect(frames.size).toBe(0); expect(el.style.transform).toBe('');
    mouvement(el); expect(frames.size).toBe(0);
    act(() => reduit.changer(false)); mouvement(el); frame(34);
    visibilite(true);
    expect(frames.size).toBe(0); expect(el.style.transform).toBe('');
  });
  it('ne lance aucune frame sur un pointeur tactile', () => {
    pointeur.matches = false;
    const { container } = render(<Carte/>);
    mouvement(container.querySelector('article')!);
    expect(frames.size).toBe(0);
  });
});
