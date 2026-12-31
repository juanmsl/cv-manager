import { useLayoutEffect, useRef } from 'react';

/** Último valor de `value`, para leerlo dentro de callbacks y efectos sin volver a crearlos. */
export function useLatest<T>(value: T) {
  const ref = useRef(value);
  useLayoutEffect(() => {
    ref.current = value;
  });
  return ref;
}
