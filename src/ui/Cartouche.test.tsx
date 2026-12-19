import { render, screen, within } from '@testing-library/react';
import { Cartouche, PLATES, formatRevision } from './Cartouche';

it('liste les cinq planches du site, dans l’ordre, comme sommaire', () => {
  render(<Cartouche />);
  const nav = screen.getByRole('navigation', { name: 'planches' });
  const links = within(nav).getAllByRole('link');
  expect(links.map((a) => a.getAttribute('href'))).toEqual(['#intro', '#manifeste', '#projets', '#parcours', '#contact']);
  expect(PLATES.map((p) => p.label)).toEqual(['Intro', 'Manifeste', 'Projets', 'Parcours', 'Contact']);
});

it('commence sur la première planche (même rendu qu’au build)', () => {
  render(<Cartouche />);
  expect(screen.getByRole('link', { name: /Intro/ })).toHaveAttribute('aria-current', 'location');
  expect(screen.getByText('01 / 05')).toBeInTheDocument();
});

it('porte le nom et la vraie révision du site', () => {
  render(<Cartouche />);
  expect(screen.getByText('Alexandre Guedes')).toBeInTheDocument();
  expect(screen.getByText(/^rév\. /)).toBeInTheDocument();
});

it('formate la révision : commit court et date du build', () => {
  expect(formatRevision('9f2e0823abcd', '2026-12-19T21:10:00Z')).toBe('rév. 9f2e082 · 19.12.2026');
  expect(formatRevision('', '2026-12-19T21:10:00Z')).toBe('rév. locale · 19.12.2026');
});
