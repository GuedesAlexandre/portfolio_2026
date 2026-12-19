import { render } from '@testing-library/react';
import { Manifesto } from './Manifesto';

it('souligne ce qui compte et barre ce qu’on refuse', () => {
  const { container } = render(<Manifesto />);
  expect(container.querySelector('.manifesto-keep')).toHaveTextContent(/^encore utiles demain$/);
  expect(container.querySelector('.manifesto-strike')).toHaveTextContent(/^briller le temps d’une démo$/);
});

it('trace les deux traits une fois la phrase à l’écran', () => {
  const { container } = render(<Manifesto />);
  expect(container.querySelector('.manifesto-text')).toHaveClass('is-drawn');
});
