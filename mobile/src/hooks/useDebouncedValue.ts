import { useEffect, useState } from "react";

/** Devolve `value`, mas só depois de `delayMs` sem novas mudanças — usado para
 * não disparar uma requisição a cada tecla digitada num campo de busca. */
export function useDebouncedValue<T>(value: T, delayMs = 400): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timeout = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timeout);
  }, [value, delayMs]);

  return debounced;
}