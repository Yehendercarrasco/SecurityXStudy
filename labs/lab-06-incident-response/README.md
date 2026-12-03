# Lab 06 — Ransomware incident tabletop

> [!KEY] De qué va
> Son las tres de la mañana y suena el teléfono: en un proveedor sanitario ficticio, decenas de equipos acaban de empezar a cifrar archivos. Este lab es un ejercicio de mesa (**tabletop**) en el que juegas ese incidente de ransomware, y cada paso es un *inject*, es decir, un hecho nuevo que te obliga a decidir. En el examen se evalúa que sepas el orden correcto y el porqué: si apagas un equipo demasiado pronto, destruyes la evidencia que necesitas. Al terminar sabrás hacer el triage de una ráfaga de alertas, delimitar el alcance, ordenar contención, preservación de evidencia, erradicación y recuperación, elegir la evidencia volátil que capturar, gestionar legal y comunicaciones, recuperar desde backups inmutables verificados, redactar la causa raíz y proponer mejoras. Escenario y preguntas en inglés; retroalimentación en español.
> **Objetivo CAS-005:** 4.4 (Given a scenario, analyze data and artifacts in support of incident response activities) · **Duración:** ~45 min · **8 pasos**

- [Abrir el lab](index.html)

## Qué practicas

Esta tabla sigue el incidente de principio a fin; cada fila es una decisión que tomarías en la vida real.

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

Antes de jugar el ejercicio, asegúrate de manejar el ciclo de respuesta y la evidencia.

- [El ciclo de respuesta NIST SP 800-61](../../semana-12-ops-hunting-ir/teoria.md#ciclo-ir).
- [Evidencia: order of volatility y chain of custody](../../semana-12-ops-hunting-ir/teoria.md#evidencia) y [almacenamiento volátil](../../semana-12-ops-hunting-ir/teoria.md#almacenamiento).
- [Threat response](../../semana-12-ops-hunting-ir/teoria.md#threat-response).
- [Root cause analysis](../../semana-12-ops-hunting-ir/teoria.md#rca) y [ejercicios de preparación](../../semana-12-ops-hunting-ir/teoria.md#ejercicios).

## Cómo sacarle partido

- Antes de elegir, di en voz alta en qué fase del ciclo estás y qué evidencia podrías destruir con tu decisión.
- Todos los datos son sintéticos: IPs de documentación y hashes de ejemplo.
- Tu objetivo es **≥ 85 %**, y conviene repetir el lab una semana después sin pistas.
