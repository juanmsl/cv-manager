function parse(v: string | undefined) {
  const m = /^v?(\d+)\.(\d+)(?:\.(\d+))?/.exec(v ?? '');
  return m ? m.slice(1).map((n) => Number(n || 0)) : null;
}

/** ¿`a` es una versión posterior a `b`? Falso si alguna no se puede leer. */
export function newer(a: string | undefined, b: string | undefined) {
  const x = parse(a);
  const y = parse(b);
  if (!x || !y) return false;
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i];
  return false;
}
