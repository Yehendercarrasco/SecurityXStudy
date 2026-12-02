# Lab 01 — Threat model a payment API

> [!KEY] En una frase
> Diriges el taller de threat modeling de la nueva API de pagos de una fintech (ficticia) antes de su lanzamiento: ordenas el proceso, colocas las trust boundaries, clasificas amenazas con STRIDE, priorizas con un attack tree, eliges controles, mapeas el modelo a ATT&CK para revisar la detección y conviertes una amenaza en abuse case. **Duración:** ~50 min · **Objetivo CAS-005:** 1.4.

## Qué practicas

- Seguir el proceso de **threat modeling**: alcance y activos, DFD, amenazas, priorización, respuesta y validación.
- Reconocer cuándo un flujo cruza una **trust boundary** (el webhook de un socio «de confianza»).
- Clasificar amenazas con **STRIDE per element** y asociar cada categoría a su familia de controles.
- Priorizar con un **attack tree** (OR = mínimo, AND = suma) y **recalcular** tras aplicar controles.
- Mapear comportamientos esperados a tácticas de **MITRE ATT&CK** y priorizar un **detection gap**.
- Redactar un **abuse case** verificable y decidir qué cambios obligan a actualizar el modelo.

## Formato

10 pasos con artefactos (notas de arquitectura, diseño de un webhook, un attack tree, la cobertura de detección del SOC) y cinco tipos de tarea: selección única, selección múltiple, respuesta corta, emparejar y ordenar. Enunciados en inglés, como en el examen; pistas y explicaciones en español.

## Conceptos previos

- [Threat modeling como disciplina de diseño](../../semana-03-grc-threat/teoria.md#threat-modeling)
- [Sistema existente vs en diseño](../../semana-03-grc-threat/teoria.md#aplicabilidad)
- [DFD y trust boundaries](../../semana-03-grc-threat/teoria.md#dfd)
- [STRIDE](../../semana-03-grc-threat/teoria.md#stride)
- [MITRE ATT&CK](../../semana-03-grc-threat/teoria.md#attack)
- [Abuse cases](../../semana-03-grc-threat/teoria.md#abuse-cases) y [attack trees](../../semana-03-grc-threat/teoria.md#attack-trees)

## Abrir el lab

[Lab 01 — Threat model a payment API](index.html)
