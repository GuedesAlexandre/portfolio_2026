import { connect, initialPlay, nodeAt } from './kelpPlay';

it('commence avec le cluster et les six alvéoles, sans câble', () => {
  const s = initialPlay();
  expect(s.nodes).toEqual(['nginx', 'api', 'postgres', 'worker', 'redis', 'lb']);
  expect(s.cables).toEqual([]);
  expect(s.log.map((e) => e.name)).toEqual(['ClusterCreated', ...Array(6).fill('ContainerCreated')]);
});

it('crée un namespace en reliant deux conteneurs libres', () => {
  const s = connect(initialPlay(), 'api', 'postgres');
  expect(s.namespaces).toEqual([{ id: 'ns-1', members: ['api', 'postgres'] }]);
  expect(s.cables).toEqual([['api', 'postgres']]);
  expect(s.log.at(-1)).toMatchObject({ name: 'NamespaceCreated', detail: 'ns-1 · api ↔ postgres' });
});

it('rattache un conteneur au namespace existant', () => {
  const s = connect(connect(initialPlay(), 'api', 'postgres'), 'nginx', 'api');
  expect(s.namespaces[0].members).toContain('nginx');
  expect(s.log.at(-1)).toMatchObject({ name: 'ContainerAssignedToNamespace', detail: 'nginx → ns-1' });
});

it('numérote les namespaces suivants', () => {
  const s = connect(connect(initialPlay(), 'api', 'postgres'), 'worker', 'redis');
  expect(s.namespaces.map((n) => n.id)).toEqual(['ns-1', 'ns-2']);
});

it('refuse un câble vers soi-même ou en double', () => {
  const s = connect(initialPlay(), 'api', 'postgres');
  expect(connect(s, 'api', 'api')).toBe(s);
  expect(connect(s, 'postgres', 'api')).toBe(s);
});

it('refuse de relier deux namespaces différents', () => {
  const s = connect(connect(initialPlay(), 'api', 'postgres'), 'worker', 'redis');
  expect(connect(s, 'api', 'redis')).toBe(s);
});

it('met le load balancer UP quand il est relié à nginx, et seulement à nginx', () => {
  const s = connect(initialPlay(), 'lb', 'nginx');
  expect(s.log.slice(-2).map((e) => e.name)).toEqual(['LoadBalancerCreated', 'LoadBalancerStatusChanged']);
  expect(s.log.at(-1)?.detail).toBe('lb-front · UP');
  expect(s.lbUp).toBe(true);
  const t = initialPlay();
  expect(connect(t, 'lb', 'api')).toBe(t);
  expect(connect(t, 'redis', 'lb')).toBe(t);
});

it('les instants du journal avancent', () => {
  const s = connect(connect(initialPlay(), 'api', 'postgres'), 'nginx', 'api');
  for (let i = 1; i < s.log.length; i++) expect(s.log[i].t).toBeGreaterThan(s.log[i - 1].t);
});

it('retrouve l’alvéole sous le pointeur, à deux tailles', () => {
  for (const [w, h] of [[1000, 700], [390, 560]]) {
    expect(nodeAt(0.22 * w, 0.5 * h, w, h)).toBe('api');
    expect(nodeAt(0.5 * w, 0.95 * h, w, h)).toBeNull();
  }
});
