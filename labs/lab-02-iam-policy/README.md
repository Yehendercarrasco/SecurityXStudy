# Lab 02 — Enterprise access design

> [!KEY] En pocas palabras
> **Altamira Logistics** tiene 4.200 empleados, un entorno híbrido y 40 aplicaciones SaaS, y su acceso ha crecido sin un diseño claro. Te toca rediseñarlo como lo haría un arquitecto. Es un escenario muy típico del examen, porque casi todas las brechas reales acaban pasando por una identidad con más permisos de los que necesitaba. Al terminar sabrás elegir modelos de control de acceso, detectar violaciones de segregación, revisar acceso condicional y logs, eliminar secretos de las cuentas de servicio y automatizar el ciclo joiner-mover-leaver. Escenario y preguntas en inglés, retroalimentación en español.

- **Objetivos CAS-005:** 2.4 (diseño de acceso, autenticación y autorización) y 3.1 (troubleshooting de IAM).
- **Duración:** unos 45 minutos, con 13 pasos y tareas de tipo single, multi, match, order e input.
- **Abrir el lab:** [index.html](index.html)

## Qué practicas

- Elegirás entre **RBAC y ABAC** a partir de requisitos reales y reconocerás la **role explosion**.
- Encontrarás una violación de **separation of duties** en una matriz de asignaciones.
- Situarás **PEP, PDP, PIP y PAP** en una plataforma con API gateway y OPA.
- Leerás una política de **conditional access** y un sign-in log, con casos como report-only y device code phishing.
- Sustituirás secretos estáticos por **gMSA**, **managed identities**, **workload identity federation** y certificados cortos, y acotarás una trust policy OIDC.
- Diagnosticarás un **mover** con privilege creep y ordenarás un proceso **leaver**.
- Eliminarás **standing privileges** con JIT/PAM, reforzarás la **recuperación de cuenta** y limpiarás **logs** que contienen secretos.

## Conceptos previos

Estos apartados de la semana 5 te dan el vocabulario que el lab da por sabido.

- [Provisioning, JML y SCIM](../../semana-05-arch-access/teoria.md#provisioning)
- [Service accounts y workload identities](../../semana-05-arch-access/teoria.md#service-accounts)
- [Conditional access](../../semana-05-arch-access/teoria.md#conditional-access)
- [Policy decision and enforcement points](../../semana-05-arch-access/teoria.md#pdp-pep)
- [Access control models y privilegios (SoD, JIT)](../../semana-05-arch-access/teoria.md#modelos)
- [Logging and auditing](../../semana-05-arch-access/teoria.md#logging)

## Cómo sacarle partido

- [ ] Lee cada artefacto completo antes de mirar las opciones, porque en las PBQ la respuesta está en un detalle: un `state`, un `sub` o un rol de más.
- [ ] Usa la pista solo después de decidir, y apunta en tu error log los pasos que fallaste y el término en inglés que te confundió.
- [ ] Repite el lab sin pistas al final de la semana, con el objetivo de llegar a ≥ 85 %.
