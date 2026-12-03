# Lab 01 — Threat model a payment API

> [!KEY] En una frase
> Imagina que una fintech (ficticia) va a lanzar su API de pagos dentro de unas semanas y te toca dirigir el taller de threat modeling antes de que salga. En el examen, este tipo de pregunta te pide razonar como diseñador y no como atacante: dónde están los límites de confianza, qué puede salir mal y qué control lo evita. Al terminar sabrás ordenar el proceso, colocar las trust boundaries, clasificar amenazas con STRIDE, priorizar con un attack tree, mapear el modelo a ATT&CK para revisar la detección y convertir una amenaza en abuse case. **Duración:** ~50 min · **Objetivo CAS-005:** 1.4.

## Qué practicas

- Seguirás el proceso de **threat modeling**: alcance y activos, DFD, amenazas, priorización, respuesta y validación.
- Reconocerás cuándo un flujo cruza una **trust boundary**, como ocurre con el webhook de un socio «de confianza».
- Clasificarás amenazas con **STRIDE per element** y asociarás cada categoría a su familia de controles.
- Priorizarás con un **attack tree**, donde una rama OR cuenta como el mínimo y una AND como la suma, y **recalcularás** el resultado tras aplicar controles.
- Mapearás comportamientos esperados a tácticas de **MITRE ATT&CK** y decidirás qué **detection gap** atender primero.
- Redactarás un **abuse case** verificable y decidirás qué cambios obligan a actualizar el modelo.

## Formato

El lab tiene 10 pasos con artefactos (notas de arquitectura, el diseño de un webhook, un attack tree y la cobertura de detección del SOC) y cinco tipos de tarea: selección única, selección múltiple, respuesta corta, emparejar y ordenar. Los enunciados están en inglés, como en el examen, y las pistas y explicaciones en español.

## Conceptos previos

Antes de empezar, repasa estos apartados de la teoría de la semana 3.

- [Threat modeling como disciplina de diseño](../../semana-03-grc-threat/teoria.md#threat-modeling)
- [Sistema existente vs en diseño](../../semana-03-grc-threat/teoria.md#aplicabilidad)
- [DFD y trust boundaries](../../semana-03-grc-threat/teoria.md#dfd)
- [STRIDE](../../semana-03-grc-threat/teoria.md#stride)
- [MITRE ATT&CK](../../semana-03-grc-threat/teoria.md#attack)
- [Abuse cases](../../semana-03-grc-threat/teoria.md#abuse-cases) y [attack trees](../../semana-03-grc-threat/teoria.md#attack-trees)

## Abrir el lab

[Lab 01 — Threat model a payment API](index.html)
