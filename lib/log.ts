/** Server-side error logging that never includes user text or credentials. */
export function logServerError(scope: string, error: unknown): void {
  const name = error instanceof Error ? error.name : "UnknownError";
  const code =
    typeof (error as { code?: unknown })?.code === "string"
      ? (error as { code: string }).code
      : undefined;
  console.error(`[blot] ${scope} failed`, { name, code });
}
