# Lab 05 — Detection engineering review

> [!KEY] De qué va
> Un equipo ha escrito reglas de detección contra una campaña de phishing ficticia (INVOICEKIT) y te piden revisarlas antes de ponerlas en producción. Una regla con un error lógico no avisa de que falla: simplemente nunca dispara, y el equipo cree estar protegido. Por eso el examen insiste en que sepas leer reglas como lo haría un intérprete. Al terminar sabrás encontrar errores en reglas **Sigma**, **YARA** y **Snort**, decidir qué lenguaje inspecciona qué dato, entender cómo se comparte la inteligencia (**STIX/TAXII**), priorizar indicadores con la **Pyramid of Pain**, valorar una fuente con el **Admiralty code** y decidir qué hace un cazador con un hallazgo. Escenario y preguntas en inglés; retroalimentación en español.
> **Objetivo CAS-005:** 4.3 (Given a scenario, apply threat-hunting and threat intelligence concepts) · **Duración:** ~50 min · **8 pasos**

- [Abrir el lab](index.html)

## Qué practicas

Cada fila de esta tabla es un paso del lab, con la habilidad concreta que se pone a prueba.

| Paso | Tarea | Tipo | Concepto |
|---|---|---|---|
| 1 | Una regla Sigma que nunca dispara | single | Modifiers (`contains`) y falsos negativos |
| 2 | Qué dato inspecciona cada lenguaje | match | Sigma, YARA, Snort/Suricata y RITA |
| 3 | Una regla YARA demasiado amplia | multi | Cadenas únicas y validación contra goodware |
| 4 | La regla Snort que no alerta | single | Firmas sobre HTTP frente a TLS; SNI y JA3/JA4 |
| 5 | STIX o TAXII | single | Formato frente a transporte |
| 6 | Priorizar indicadores | order | Pyramid of Pain |
| 7 | Fiabilidad de una fuente | single | Admiralty code y TLP |
| 8 | Siguiente paso de una caza | single | Hipótesis, pivoting y paso a IR |

## Conceptos previos

Repasa estos apartados de la semana 12 antes de abrir el lab.

- [Threat hunting](../../semana-12-ops-hunting-ir/teoria.md#threat-hunting) y [fiabilidad de las fuentes](../../semana-12-ops-hunting-ir/teoria.md#fiabilidad).
- [STIX y TAXII](../../semana-12-ops-hunting-ir/teoria.md#stix-taxii).
- [Sigma](../../semana-12-ops-hunting-ir/teoria.md#sigma), [YARA](../../semana-12-ops-hunting-ir/teoria.md#yara), [RITA](../../semana-12-ops-hunting-ir/teoria.md#rita) y [Snort](../../semana-12-ops-hunting-ir/teoria.md#snort).
- [Pyramid of Pain](../../semana-12-ops-hunting-ir/teoria.md#ioa-ttp).

## Cómo sacarle partido

- Lee cada regla como un intérprete y pregúntate qué dato necesita, qué compara exactamente y qué pasaría con un evento real.
- Todos los datos son sintéticos: dominios `example`, IPs de documentación y hashes de ejemplo.
- Tu objetivo es **≥ 85 %**, y conviene repetir el lab una semana después sin pistas.
