# Deferred Items — Phase 01 v2 (out-of-scope discoveries)

Descubrimientos registrados durante la ejecución que NO se arreglan en este plan (fuera de alcance / no bloquean).

## 2026-12-22 — 01-02 (Task 2, npm install -D vite-plugin-pwa)

- **[out-of-scope] npm audit: 4 vulnerabilities moderadas** en dependencias transitivas del ecosistema workbox/npm registry (advisories del registry, no introducidas por código propio). Fix posible solo cambiando/pineando versiones de tooling — decisión de mantenimiento posterior, no bloquea build ni suite (43·5·0).
- **[out-of-scope] npm warn deprecated: glob@11.1.0** (transitivo de workbox-build). Aviso de deprecación del registry; sin impacto funcional.

Ambos son ruido de registro npm sobre deps transitivas — el plan eligió vite-plugin-pwa 2.0.0 explícitamente (V2-TOOL, decisión bloqueada del PRD).
