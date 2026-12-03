# Lab 15 — Forensics & timeline

> [!KEY] De qué va
> Un empleado ha caído en un phishing y tú eres la persona del equipo de IR que debe contar, con pruebas, qué pasó y cuándo. Una evidencia mal recogida, con la cadena de custodia rota o con las horas sin normalizar, pierde su valor y puede hundir un caso legal. Por eso el examen insiste en el método. Al terminar sabrás preservar y analizar evidencia: el orden de recogida, la cadena de custodia, la normalización de horas a UTC, la cabecera de email, los metadatos EXIF, las marcas de tiempo MACB, la reconstrucción de la línea de tiempo, la integridad con hashes y las fuentes de un caso de insider threat. Escenario y preguntas en inglés; retroalimentación en español.
> **Objetivo CAS-005:** 4.4 (Given a scenario, analyze data and artifacts in support of incident response activities) · **Duración:** ~50 min · **9 pasos**

- [Abrir el lab](index.html)

## Qué practicas

La tabla recorre el caso en el orden en que lo trabajarías: primero recoger y custodiar, después analizar y, por último, reconstruir.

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

Estos apartados de la semana 12 cubren la evidencia y las fuentes que vas a analizar.

- [Evidencia: order of volatility y chain of custody](../../semana-12-ops-hunting-ir/teoria.md#evidencia).
- [Host analysis y MACB](../../semana-12-ops-hunting-ir/teoria.md#host).
- [Cabeceras de email](../../semana-12-ops-hunting-ir/teoria.md#email-header) y [EXIF](../../semana-12-ops-hunting-ir/teoria.md#exif).
- [Timeline reconstruction](../../semana-12-ops-hunting-ir/teoria.md#timeline).
- [Insider threat](../../semana-12-ops-hunting-ir/teoria.md#insider).

## Cómo sacarle partido

- En los pasos 3 y 7, convierte las horas a mano, porque es la habilidad que más se pierde cuando dependes de las herramientas.
- Todos los datos son sintéticos: dominios `example`, IPs de documentación y hashes de ejemplo.
- Tu objetivo es **≥ 85 %**, y conviene repetir el lab una semana después sin pistas.
