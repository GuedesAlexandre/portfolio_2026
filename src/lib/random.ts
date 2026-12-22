/** Pseudo-aléatoire déterministe dans [0, 1[ : même indice, même valeur. */
export const rnd = (i: number) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
