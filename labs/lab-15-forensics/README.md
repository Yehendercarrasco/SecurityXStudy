# Lab 15 — Forensics & timeline

> [!KEY] De qué va
> Como analista forense de un equipo de IR, preservas y analizas la evidencia de un incidente por phishing: orden de recogida, cadena de custodia, normalización de horas a UTC, cabecera de email, metadatos EXIF, marcas de tiempo MACB, reconstrucción de la línea de tiempo, integridad con hashes y fuentes de un caso de insider threat. Escenario y preguntas en inglés; retroalimentación en español.
> **Objetivo CAS-005:** 4.4 (Given a scenario, analyze data and artifacts in support of incident response activities) · **Duración:** ~50 min · **9 pasos**

- [Abrir el lab](index.html)

## Qué practicas

| Paso | Tarea | Tipo | Concepto |
|---|---|---|---|
| 1 | Qué recoger primero | order | Order of volatility (RFC 3227) |
| 2 | Registro de custodia | single | Chain of custody y huecos |
| 3 | Convertir una hora a UTC | input | Zonas horarias y horario de verano |
| 4 | Origen de un email | single | Cabeceras `Received`, SPF/DKIM/DMARC |
| 5 | Metadatos de una imagen | single | EXIF y sus límites |
| 6 | Marcas de tiempo del sistema de archivos | match | MACB y timestomping (`$SI` / `$FN`) |
| 7 | Línea de tiempo del incidente | order | Timeline reconstruction |
| 8 | Integridad con hashes | single | Verificación y copias de trabajo |
| 9 | Fuentes de un insider threat | multi | DLP, VPN/badge, acceso a datos y USB |

## Conceptos previos

- [Evidencia: order of volatility y chain of custody](../../semana-12-ops-hunting-ir/teoria.md#evidencia).
- [Host analysis y MACB](../../semana-12-ops-hunting-ir/teoria.md#host).
- [Cabeceras de email](../../semana-12-ops-hunting-ir/teoria.md#email-header) y [EXIF](../../semana-12-ops-hunting-ir/teoria.md#exif).
- [Timeline reconstruction](../../semana-12-ops-hunting-ir/teoria.md#timeline).
- [Insider threat](../../semana-12-ops-hunting-ir/teoria.md#insider).

## Cómo sacarle partido

- En los pasos 3 y 7, convierte las horas a mano: es la habilidad que más se pierde con las herramientas.
- Todos los datos son sintéticos (dominios `example`, IPs de documentación, hashes de ejemplo).
- Objetivo: **≥ 85 %**. Repite el lab una semana después sin pistas.
