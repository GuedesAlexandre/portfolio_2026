/** Kelp jouable : le visiteur tire ses câbles, et les règles de Kelp produisent les mêmes événements que l'appli. */
import { kelpLayout, NODES, type KelpView } from './kelpScene';
import type { KelpEvent } from './kelpTimeline';

export type KelpState = {
  nodes: string[];
  cables: [string, string][];
  namespaces: { id: string; members: string[] }[];
  log: KelpEvent[];
  lbUp: boolean;
};

const LB = 'lb';
const STEP = 0.7;

/** Le cluster et les six conteneurs sont posés ; aucun câble. */
export function initialPlay(): KelpState {
  const log: KelpEvent[] = [{ t: 0.4, name: 'ClusterCreated', detail: 'cluster-local' }];
  NODES.forEach((n, i) => log.push({ t: 0.9 + i * 0.5, name: 'ContainerCreated', detail: n.id }));
  return { nodes: NODES.map((n) => n.id), cables: [], namespaces: [], log, lbUp: false };
}

/**
 * Tire un câble de `a` à `b`. Renvoie le même état (référence identique) si le câble est refusé :
 * vers soi-même, en double, entre deux namespaces différents, ou load balancer relié à autre chose que nginx.
 */
export function connect(s: KelpState, a: string, b: string): KelpState {
  if (a === b || !s.nodes.includes(a) || !s.nodes.includes(b)) return s;
  if (s.cables.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) return s;
  let t = (s.log.at(-1)?.t ?? 0) + STEP;
  const ev = (name: string, detail: string): KelpEvent => { const e = { t, name, detail }; t += STEP; return e; };
  const cables: [string, string][] = [...s.cables, [a, b]];

  if (a === LB || b === LB) {
    const other = a === LB ? b : a;
    if (other !== 'nginx') return s;
    return { ...s, cables, lbUp: true, log: [...s.log, ev('LoadBalancerCreated', 'lb-front → nginx'), ev('LoadBalancerStatusChanged', 'lb-front · UP')] };
  }

  const nsOf = (id: string) => s.namespaces.find((n) => n.members.includes(id));
  const na = nsOf(a), nb = nsOf(b);
  if (na && nb) return na === nb ? { ...s, cables } : s;
  if (!na && !nb) {
    const id = `ns-${s.namespaces.length + 1}`;
    return { ...s, cables, namespaces: [...s.namespaces, { id, members: [a, b] }], log: [...s.log, ev('NamespaceCreated', `${id} · ${a} ↔ ${b}`)] };
  }
  const host = (na ?? nb)!, joiner = na ? b : a;
  return {
    ...s, cables,
    namespaces: s.namespaces.map((n) => (n === host ? { ...n, members: [...n.members, joiner] } : n)),
    log: [...s.log, ev('ContainerAssignedToNamespace', `${joiner} → ${host.id}`)],
  };
}

/** L'alvéole sous le point (x, y) d'une planche w × h, ou null. */
export function nodeAt(x: number, y: number, w: number, h: number): string | null {
  const { r, pos } = kelpLayout(w, h);
  let best: string | null = null, bestD = r * 1.05;
  for (const id of Object.keys(pos)) {
    const d = Math.hypot(pos[id].x - x, pos[id].y - y);
    if (d <= bestD) { best = id; bestD = d; }
  }
  return best;
}

/** Vue à dessiner pour une partie (même rendu que la replay). */
export function playView(s: KelpState, clock: number, drag: KelpView['drag'] = null, selected: string | null = null): KelpView {
  return {
    clock, fade: 1, cluster: 1, drag, selected,
    namespaces: s.namespaces.map((n) => ({ id: n.id, alpha: 1, members: n.members })),
    cables: s.cables.map(([a, b], i) => ({ a, b, p: 1, cursor: false, traffic: clock * 0.45 + i * 0.37 })),
    nodes: s.nodes.map((id) => ({ id, scale: 1, up: id === LB ? s.lbUp : true })),
    log: s.log,
  };
}
