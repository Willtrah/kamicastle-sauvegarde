// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { CouchesVivantes } from './CouchesVivantes';

vi.mock('../../components/CosmosCanvas', () => ({ CosmosCanvas: () => <canvas data-testid="cosmos"/> }));
vi.mock('../../components/FondCinema', () => ({ FondCinema: () => <video/> }));
vi.mock('../../components/FrostCursorWake', () => ({ FrostCursorWake: () => <canvas data-testid="sillage"/> }));
vi.mock('../../components/FrostDendrites', () => ({ FrostDendrites: ({ freezing }: { freezing: boolean }) => <canvas data-testid="gel" data-growing={freezing}/> }));
vi.mock('../../components/NexusCanvas', () => ({ NexusCanvas: () => <canvas/> }));
vi.mock('../../components/EdenSakuraCanvas', () => ({ EdenSakuraCanvas: () => <canvas/> }));
afterEach(cleanup);
const props = { ambiance: 'glace' as const, pause: false, dark: true, gel: true, ouvertureNexus: false, etiquettes: [] };

describe('immersion au premier plan', () => {
  it('ne confine plus le gel et le sillage dans le contexte du paysage sous les fiches', () => {
    const { container, getByTestId } = render(<CouchesVivantes {...props}/>);
    const paysage = container.querySelector('.couches-vivantes')!;
    expect(paysage.contains(container.querySelector('video'))).toBe(true);
    expect(paysage.contains(getByTestId('gel'))).toBe(false);
    expect(paysage.contains(getByTestId('sillage'))).toBe(false);
    expect(paysage.contains(container.querySelector('.kaguya-frost-overlay'))).toBe(false);
  });
  it('consomme une entrée interrompue par la pause et attend une vraie nouvelle entrée pour regeler', () => {
    const { rerender, queryByTestId, getByTestId } = render(<CouchesVivantes {...props}/>);
    expect(getByTestId('gel').dataset.growing).toBe('true');
    rerender(<CouchesVivantes {...props} pause/>);
    expect(queryByTestId('gel')).toBeNull();
    rerender(<CouchesVivantes {...props}/>);
    expect(getByTestId('gel').dataset.growing).toBe('false');
    rerender(<CouchesVivantes {...props} gel={false}/>);
    rerender(<CouchesVivantes {...props}/>);
    expect(getByTestId('gel').dataset.growing).toBe('true');
  });
  it('ne remonte pas le canvas de givre quand la croissance se termine', () => {
    const { rerender, getByTestId } = render(<CouchesVivantes {...props}/>);
    const toile = getByTestId('gel');
    rerender(<CouchesVivantes {...props} gel={false}/>);
    expect(getByTestId('gel')).toBe(toile);
  });
  it('retire aussi les effets du premier plan pour le portail et pour Bureau', () => {
    const { container, rerender } = render(<CouchesVivantes {...props} suspendu/>);
    expect(container.childElementCount).toBe(0);
    rerender(<CouchesVivantes {...props} ambiance="bureau"/>);
    expect(container.childElementCount).toBe(0);
  });
});
