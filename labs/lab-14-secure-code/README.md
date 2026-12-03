# Lab 14 — Secure code review

> [!KEY] En una frase
> Eres el responsable de seguridad de aplicaciones de una aseguradora ficticia y tienes delante ocho hallazgos previos a una release. Parchear el síntoma es fácil y, además, es la trampa favorita del examen: una lista negra o una validación en el cliente parecen soluciones y no lo son. Lo que se premia es arreglar la causa raíz. Al terminar sabrás identificar la debilidad (SQL injection, XSS, SSRF, TOCTOU, deserialización insegura, secreto embebido, buffer overflow y cifrados débiles), elegir la corrección que elimina esa causa, emparejar cada hallazgo con su mitigación y ordenar la remediación por riesgo. **Duración:** ~50 min · **Objetivo CAS-005:** 4.2.

## Qué practicas

- Seguirás un dato desde el **source** hasta el **sink** en un hallazgo SAST y en un fragmento de código.
- Distinguirás la **mitigación principal** (parameterized queries, output encoding, allow listing, atomic functions, formatos de solo datos, secrets management, memory-safe functions, encryption) de las **complementarias** (least privilege, CSP, egress filtering, canaries).
- Reconocerás los distractores típicos del examen: deny lists, validación en el cliente, validar después de deserializar, borrar un secreto en un commit nuevo y ASLR como "corrección".
- Emparejarás cada debilidad con su mitigación del temario.
- Ordenarás una cola de remediación combinando **CISA KEV**, **EPSS**, **CVSS**, exposición y datos del activo.

## Formato

El lab tiene 12 pasos con artefactos: hallazgos SAST, fragmentos de Java, EJS, Python y C, logs del proxy de salida, el resultado de secret scanning, la configuración de nginx, el resumen de un escaneo TLS y una cola de remediación. Hay cuatro tipos de tarea: selección única, selección múltiple, emparejar y ordenar. Los enunciados están en inglés, como en el examen, y las pistas y explicaciones en español.

## Conceptos previos

Estos apartados de la semana 11 explican cada debilidad y su arreglo; el primero fija el vocabulario de source y sink.

- [Fundamentos: source, sink y trust boundary](../../semana-11-ops-siem/teoria-vulnerabilidades.md#fundamentos)
- [Injection y consultas parametrizadas](../../semana-11-ops-siem/teoria-vulnerabilidades.md#injection)
- [XSS y output encoding](../../semana-11-ops-siem/teoria-vulnerabilidades.md#xss)
- [Confused deputy, CSRF y SSRF](../../semana-11-ops-siem/teoria-vulnerabilidades.md#deputy)
- [Memoria: overflows y deprecated functions](../../semana-11-ops-siem/teoria-vulnerabilidades.md#memoria)
- [Race conditions y TOCTOU](../../semana-11-ops-siem/teoria-vulnerabilidades.md#concurrencia)
- [Insecure deserialization](../../semana-11-ops-siem/teoria-vulnerabilidades.md#deserialization)
- [Embedded secrets y weak ciphers](../../semana-11-ops-siem/teoria-vulnerabilidades.md#config)
- [Priorizar la remediación](../../semana-11-ops-siem/teoria-vulnerabilidades.md#priorizacion)

## Abrir el lab

[Lab 14 — Secure code review](index.html)
