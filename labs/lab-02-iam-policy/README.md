# Lab 02 — Enterprise access design

> [!KEY] En pocas palabras
> Rediseñas el acceso de **Altamira Logistics** (4.200 empleados, entorno híbrido, 40 SaaS) como lo haría un arquitecto: eliges modelos de control de acceso, detectas violaciones de segregación, revisas acceso condicional y logs, eliminas secretos de las cuentas de servicio y automatizas el ciclo joiner-mover-leaver. Escenario y preguntas en inglés, retroalimentación en español.

- **Objetivos CAS-005:** 2.4 (diseño de acceso, autenticación y autorización) y 3.1 (troubleshooting de IAM).
- **Duración:** unos 45 minutos · 13 pasos · tareas de tipo single, multi, match, order e input.
- **Abrir el lab:** [index.html](index.html)

## Qué practicas

- Elegir **RBAC o ABAC** a partir de requisitos reales y reconocer la **role explosion**.
- Encontrar una violación de **separation of duties** en una matriz de asignaciones.
- Situar **PEP, PDP, PIP y PAP** en una plataforma con API gateway y OPA.
- Leer una política de **conditional access** y un sign-in log (report-only, device code phishing).
- Sustituir secretos estáticos por **gMSA**, **managed identities**, **workload identity federation** y certificados cortos; acotar una trust policy OIDC.
- Diagnosticar un **mover** con privilege creep y ordenar un proceso **leaver**.
- Eliminar **standing privileges** con JIT/PAM, reforzar la **recuperación de cuenta** y limpiar **logs** con secretos.

## Conceptos previos

- [Provisioning, JML y SCIM](../../semana-05-arch-access/teoria.md#provisioning)
- [Service accounts y workload identities](../../semana-05-arch-access/teoria.md#service-accounts)
- [Conditional access](../../semana-05-arch-access/teoria.md#conditional-access)
- [Policy decision and enforcement points](../../semana-05-arch-access/teoria.md#pdp-pep)
- [Access control models y privilegios (SoD, JIT)](../../semana-05-arch-access/teoria.md#modelos)
- [Logging and auditing](../../semana-05-arch-access/teoria.md#logging)

## Cómo sacarle partido

- [ ] Lee cada artefacto completo antes de mirar las opciones: en las PBQ la respuesta está en un detalle (un `state`, un `sub`, un rol de más).
- [ ] Usa la pista solo después de decidir; apunta en tu error log los pasos fallados y el término en inglés que te confundió.
- [ ] Repite el lab sin pistas al final de la semana: objetivo ≥ 85 %.
