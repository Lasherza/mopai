/**
 * Runtime environment helper.
 *
 * In Kubernetes the Docker entrypoint generates /tmp/env.js which sets
 * window.__ENV__ with values from ConfigMap/Secret env vars.
 * Nginx serves /env.js from /tmp/env.js.
 *
 * Falls back to import.meta.env for local dev (where .env / Vite provides them).
 */

declare global {
  interface Window {
    __ENV__?: Record<string, string>;
  }
}

export function getEnv(key: string): string {
  return window.__ENV__?.[key] || import.meta.env[key] || '';
}
