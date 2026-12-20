import { render } from '@testing-library/react';
import { RedThread } from './RedThread';

const reduce = (on: boolean) => vi.stubGlobal('matchMedia', (q: string) => ({ matches: on && q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} }));
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

function Page() {
  return (
    <div className="site">
      <span data-thread="" data-testid="a" />
      <span data-thread="underline" data-testid="b" />
      <RedThread />
    </div>
  );
}

const rects: Record<string, Partial<DOMRect>> = {
  a: { left: 100, right: 100, top: 0, bottom: 200 },
  b: { left: 300, right: 500, top: 400, bottom: 400 },
};

beforeEach(() => {
  vi.stubGlobal('innerWidth', 1440);
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    return { left: 0, right: 0, top: 0, bottom: 0, width: 0, height: 0, ...rects[(this as HTMLElement).dataset.testid ?? ''] } as DOMRect;
  });
});

it('relie les ancres de la page par un seul tracé à angles droits', () => {
  reduce(true);
  const { container } = render(<Page />);
  expect(container.querySelector('.red-thread path')!.getAttribute('d')).toBe('M100 0V400H500');
});

it('en mouvement réduit, le fil est déjà entièrement tracé, point final compris', () => {
  reduce(true);
  const { container } = render(<Page />);
  expect(container.querySelector('.red-thread path')!.getAttribute('stroke-dashoffset')).toBe('0');
  expect(container.querySelector('.red-thread .thread-end')).toHaveClass('is-shown');
});

it('ne gêne ni les lecteurs d’écran ni la souris', () => {
  reduce(false);
  const { container } = render(<Page />);
  expect(container.querySelector('.red-thread')).toHaveAttribute('aria-hidden', 'true');
});
