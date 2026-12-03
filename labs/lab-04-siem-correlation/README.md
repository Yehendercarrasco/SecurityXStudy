# Lab 04 — SOC shift: correlate or drown

> [!KEY] De qué va
> Entras a un turno de SOC en el que la cola de alertas no para de crecer. Antes de perseguir ninguna alerta, tienes que saber si puedes fiarte de lo que te muestra el SIEM, porque una fuente que se calla no genera alertas y eso es peor que el ruido. En el examen esto se pregunta como PBQ: te dan datos y te piden decidir. Al terminar sabrás comprobar que la telemetría es fiable, construir y probar una regla de correlación, ajustar una regla ruidosa sin crear puntos ciegos, priorizar la cola con los factores oficiales, evaluar una desviación de comportamiento y elegir las métricas que le interesan al CISO. Escenario y preguntas en inglés; retroalimentación en español.
> **Objetivo CAS-005:** 4.1 (Given a scenario, analyze data to enable monitoring and response activities) · **Duración:** ~55 min · **13 pasos**

- [Abrir el lab](index.html)

## Qué practicas

Esta tabla es el recorrido del turno, paso a paso, con el tipo de tarea y el concepto que se evalúa en cada uno.

| Paso | Tarea | Tipo | Concepto |
|---|---|---|---|
| 1 | Leer el panel de salud de fuentes | multi | Non-reporting devices, parsing, duplication |
| 2 | El firewall "demasiado tranquilo" | single | Event parsing y false negatives |
| 3 | Contar eventos únicos en una exportación | input | Event duplication y deduplicación |
| 4 | El controlador de dominio que se calló | single | Non-reporting device y log tampering (1102, 4719) |
| 5 | Ordenar la lógica de una regla | order | Correlación: join key, ventana, secuencia |
| 6 | Ejecutar la regla sobre los datos | single | Secuencia frente a recuentos |
| 7 | Password spraying | single | Elegir la clave de unión correcta |
| 8 | Ajustar una regla ruidosa | multi | Tuning sin crear false negatives |
| 9 | Priorizar la cola | match | Criticality, impact, asset type, residual risk, data classification |
| 10 | Alerta de malware 1116 + 1118 | single | Alertas de malware: detectado no es remediado |
| 11 | Calcular un z-score | input | Behavior baselines y UEBA |
| 12 | Widgets para el CISO | multi | Reporting, métricas y dashboards |
| 13 | Validar antes del traspaso | single | Alert failures y validación de detecciones |

## Conceptos previos

Estos apartados de la semana 11 cubren lo que necesitas para no perderte en el turno.

- [El SIEM de punta a punta](../../semana-11-ops-siem/teoria.md#pipeline): parsing, duplicados, dispositivos que no reportan y retención.
- [Correlación](../../semana-11-ops-siem/teoria.md#correlacion) y [líneas base](../../semana-11-ops-siem/teoria.md#baselines).
- [Tuning sin quedarte ciego](../../semana-11-ops-siem/teoria.md#fp-fn) y [factores de priorización](../../semana-11-ops-siem/teoria.md#priorizacion).
- [Reporting y métricas](../../semana-11-ops-siem/teoria.md#reporting).

## Cómo sacarle partido

- Lee los artefactos como en el examen, porque la respuesta casi siempre está en un detalle: una columna, una hora o un Event ID.
- Antes de mirar la pista, di en voz alta qué eslabón del pipeline está fallando.
- Tu objetivo es **≥ 85 %**, y conviene repetir el lab una semana después sin pistas.
