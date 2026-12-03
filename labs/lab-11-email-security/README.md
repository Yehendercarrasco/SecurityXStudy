# Lab 11 — Email authentication troubleshooting

> [!KEY] En una frase
> Eres el ingeniero de seguridad de correo de un comercio online (ficticio). Desde que DMARC pasó a `p=quarantine`, los boletines de la tienda acaban en spam, y marketing quiere que lo apagues. El correo es el vector de entrada más frecuente de los ataques reales, así que el examen espera que sepas endurecerlo sin romper el correo legítimo. Al terminar sabrás leer cabeceras, registros DNS e informes, corregir SPF, alinear DKIM y el return-path del proveedor, llevar el dominio a `p=reject` sin perder correo legítimo y elegir los controles para dominios parecidos y contratos confidenciales. **Duración:** ~50 min · **Objetivo CAS-005:** 3.3.

## Qué practicas

- Leerás **Authentication-Results** y las cabeceras **Received** de abajo arriba.
- Entenderás por qué **DMARC falla aunque SPF y DKIM pasen**: la **alineación** con el From visible.
- Diagnosticarás un **SPF con permerror**: dos registros y más de **10 consultas DNS**, contando las anidadas.
- Alinearás un proveedor de envío con **custom DKIM** y **custom return-path**.
- Verificarás un **selector DKIM** con `dig` y detectarás un error típico de consola DNS.
- Leerás un **informe agregado (rua)** y desplegarás DMARC por etapas (`none` → `quarantine` → `reject`).
- Responderás a un **dominio parecido (lookalike)** y al BEC con controles humanos y de proceso.
- Elegirás entre **S/MIME** y **TLS/MTA-STS**, y reconocerás qué valida cada registro DNS de correo.

## Formato

El lab tiene 12 pasos con artefactos realistas: cabeceras completas de un mensaje, consultas `dig` de TXT y CNAME, registros SPF anidados y un informe agregado DMARC en XML. Hay cinco tipos de tarea: selección única, selección múltiple, respuesta corta, ordenar y emparejar. Los enunciados están en inglés, como en el examen, y las pistas, explicaciones y debriefs en español.

## Conceptos previos

Estos apartados de la semana 8 explican cada mecanismo de autenticación que vas a diagnosticar.

- [Dos remitentes en cada correo (envelope vs From)](../../semana-08-eng-network-hw/teoria.md#email-sobres)
- [SPF](../../semana-08-eng-network-hw/teoria.md#spf) · [DKIM](../../semana-08-eng-network-hw/teoria.md#dkim) · [DMARC](../../semana-08-eng-network-hw/teoria.md#dmarc)
- [Leer las cabeceras](../../semana-08-eng-network-hw/teoria.md#email-headers)
- [S/MIME vs TLS](../../semana-08-eng-network-hw/teoria.md#smime)

## Abrir el lab

[Lab 11 — Email authentication troubleshooting](index.html)
