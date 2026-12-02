# Lab 06 — Ransomware incident tabletop

> [!KEY] De qué va
> Un ejercicio de mesa (**tabletop**) jugado como un incidente real de ransomware en un proveedor sanitario ficticio: cada paso es un *inject*. Haces el triage de una ráfaga de alertas, delimitas el alcance, ordenas contención, preservación de evidencia, erradicación y recuperación, eliges la evidencia volátil a capturar, gestionas legal y comunicaciones, recuperas desde backups inmutables verificados, redactas la causa raíz y propones mejoras. Escenario y preguntas en inglés; retroalimentación en español.
> **Objetivo CAS-005:** 4.4 (Given a scenario, analyze data and artifacts in support of incident response activities) · **Duración:** ~45 min · **8 pasos**

- [Abrir el lab](index.html)

## Qué practicas

| Paso | Tarea | Tipo | Concepto |
|---|---|---|---|
| 1 | Triage de una ráfaga de alertas | single | Detection & analysis: declarar el incidente |
| 2 | Contar hosts únicos | input | Scoping y IoC sweep |
| 3 | Ordenar las fases de respuesta | order | Contener, preservar, erradicar, recuperar |
| 4 | Evidencia volátil antes de apagar | multi | Order of volatility y RAM |
| 5 | Legal y comunicaciones | single | Plazos de notificación, portavoz único |
| 6 | Fuente de recuperación | single | Backups inmutables y verificados |
| 7 | Causa raíz | single | RCA, 5 Whys, gobernanza de excepciones |
| 8 | Lecciones aprendidas | multi | Acciones correctivas medibles |

## Conceptos previos

- [El ciclo de respuesta NIST SP 800-61](../../semana-12-ops-hunting-ir/teoria.md#ciclo-ir).
- [Evidencia: order of volatility y chain of custody](../../semana-12-ops-hunting-ir/teoria.md#evidencia) y [almacenamiento volátil](../../semana-12-ops-hunting-ir/teoria.md#almacenamiento).
- [Threat response](../../semana-12-ops-hunting-ir/teoria.md#threat-response).
- [Root cause analysis](../../semana-12-ops-hunting-ir/teoria.md#rca) y [ejercicios de preparación](../../semana-12-ops-hunting-ir/teoria.md#ejercicios).

## Cómo sacarle partido

- Antes de elegir, di en voz alta en qué fase del ciclo estás y qué evidencia podrías destruir.
- Todos los datos son sintéticos (IPs de documentación, hashes de ejemplo).
- Objetivo: **≥ 85 %**. Repite el lab una semana después sin pistas.
