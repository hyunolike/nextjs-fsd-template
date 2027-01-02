let accessToken: string | null = null;
let generation = 0;
const listeners = new Set<() => void>();
function advance() {
  generation += 1;
  for (const listener of listeners) listener();
}
/** Memory-only transport credentials. Generation changes invalidate earlier async work. */
export const tokenStorage = {
  get: () => accessToken,
  generation: () => generation,
  set(token: string) {
    accessToken = token;
    advance();
  },
  clear() {
    accessToken = null;
    advance();
  },
  replace(token: string, expected: number) {
    if (generation !== expected) return false;
    accessToken = token;
    return true;
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
