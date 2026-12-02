# Lab 11 — Email authentication troubleshooting

> [!KEY] En una frase
> Eres el ingeniero de seguridad de correo de un comercio online (ficticio) cuyos boletines acaban en spam desde que DMARC pasó a `p=quarantine`: lees cabeceras, registros DNS e informes, corriges SPF, alineas DKIM y el return-path del proveedor, llevas el dominio a `p=reject` sin perder correo legítimo y eliges los controles para dominios parecidos y contratos confidenciales. **Duración:** ~50 min · **Objetivo CAS-005:** 3.3.

## Qué practicas

- Leer **Authentication-Results** y las cabeceras **Received** de abajo arriba.
- Entender por qué **DMARC falla aunque SPF y DKIM pasen**: la **alineación** con el From visible.
- Diagnosticar un **SPF con permerror**: dos registros y más de **10 consultas DNS**, contando las anidadas.
- Alinear un proveedor de envío con **custom DKIM** y **custom return-path**.
- Verificar un **selector DKIM** con `dig` y detectar un error típico de consola DNS.
- Leer un **informe agregado (rua)** y desplegar DMARC por etapas (`none` → `quarantine` → `reject`).
- Responder a un **dominio parecido (lookalike)** y al BEC con controles humanos y de proceso.
- Elegir entre **S/MIME** y **TLS/MTA-STS**, y reconocer qué valida cada registro DNS de correo.

## Formato

12 pasos con artefactos realistas: cabeceras completas de un mensaje, consultas `dig` de TXT y CNAME, registros SPF anidados y un informe agregado DMARC en XML. Cinco tipos de tarea: selección única, selección múltiple, respuesta corta, ordenar y emparejar. Enunciados en inglés, como en el examen; pistas, explicaciones y debriefs en español.

## Conceptos previos

- [Dos remitentes en cada correo (envelope vs From)](../../semana-08-eng-network-hw/teoria.md#email-sobres)
- [SPF](../../semana-08-eng-network-hw/teoria.md#spf) · [DKIM](../../semana-08-eng-network-hw/teoria.md#dkim) · [DMARC](../../semana-08-eng-network-hw/teoria.md#dmarc)
- [Leer las cabeceras](../../semana-08-eng-network-hw/teoria.md#email-headers)
- [S/MIME vs TLS](../../semana-08-eng-network-hw/teoria.md#smime)

## Abrir el lab

[Lab 11 — Email authentication troubleshooting](index.html)
