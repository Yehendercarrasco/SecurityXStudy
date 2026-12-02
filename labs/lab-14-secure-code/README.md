# Lab 14 — Secure code review

> [!KEY] En una frase
> Como responsable de seguridad de aplicaciones de una aseguradora ficticia, revisas los ocho hallazgos previos a una release: identificas la debilidad (SQL injection, XSS, SSRF, TOCTOU, deserialización insegura, secreto embebido, buffer overflow y cifrados débiles), eliges la corrección que elimina la causa raíz, emparejas cada hallazgo con su mitigación y ordenas la remediación por riesgo. **Duración:** ~50 min · **Objetivo CAS-005:** 4.2.

## Qué practicas

- Seguir un dato desde el **source** hasta el **sink** en un hallazgo SAST y en un fragmento de código.
- Distinguir la **mitigación principal** (parameterized queries, output encoding, allow listing, atomic functions, formatos de solo datos, secrets management, memory-safe functions, encryption) de las **complementarias** (least privilege, CSP, egress filtering, canaries).
- Reconocer los distractores típicos del examen: deny lists, validación en el cliente, validar después de deserializar, borrar un secreto en un commit nuevo, ASLR como "corrección".
- Emparejar cada debilidad con su mitigación del temario.
- Ordenar una cola de remediación combinando **CISA KEV**, **EPSS**, **CVSS**, exposición y datos del activo.

## Formato

12 pasos con artefactos (hallazgos SAST, fragmentos de Java, EJS, Python y C, logs del proxy de salida, resultado de secret scanning, configuración de nginx, resumen de un escaneo TLS y una cola de remediación) y cuatro tipos de tarea: selección única, selección múltiple, emparejar y ordenar. Enunciados en inglés, como en el examen; pistas y explicaciones en español.

## Conceptos previos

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
