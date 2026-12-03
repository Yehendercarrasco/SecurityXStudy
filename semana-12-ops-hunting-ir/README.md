# Semana 12 — Threat hunting, inteligencia de amenazas y análisis para la respuesta a incidentes (Threat hunting, threat intelligence & incident response analysis)

> [!KEY] Esta semana
> Esta semana aprendes a **cazar** amenazas a partir de hipótesis, a evaluar y compartir inteligencia (**STIX/TAXII**, **TLP**) y a convertirla en detecciones (**Sigma, YARA, RITA, Snort**). También aprendes a analizar un incidente abierto dentro del ciclo de NIST SP 800-61: evidencia, malware, memoria, disco, red, host, metadatos, línea de tiempo y causa raíz. En el examen te tocará elegir la acción **FIRST** o **BEST** sin destruir evidencia y sin alertar al atacante, y eso es justo lo que vas a practicar. Calcula unas 10 h.

> [!TIP] Repaso exprés
> ¿Te falta base para esta semana? La tienes resumida en la [Semana 00 · Nivelación](../semana-00-nivelacion/README.md): [CySA+ · IoC, inteligencia y frameworks](../semana-00-nivelacion/teoria-cysa-plus.md#cy-ioc) · [CySA+ · threat hunting](../semana-00-nivelacion/teoria-cysa-plus.md#cy-hunting) · [CySA+ · análisis de malware](../semana-00-nivelacion/teoria-cysa-plus.md#cy-malware) · [CySA+ · respuesta a incidentes](../semana-00-nivelacion/teoria-cysa-plus.md#cy-ir) · [PenTest+ · purple teaming](../semana-00-nivelacion/teoria-pentest-plus.md#pt-purple).

## Objetivos CAS-005

- **4.3** *Given a scenario, apply threat-hunting and threat intelligence concepts.* — Dado un escenario, aplica conceptos de caza de amenazas e inteligencia de amenazas.
- **4.4** *Given a scenario, analyze data and artifacts in support of incident response activities.* — Dado un escenario, analiza datos y artefactos en apoyo de las actividades de respuesta a incidentes.

## Plan de estudio

| Sesión | Qué hacer | Duración |
|---|---|---|
| 1 | Teoría [§0–§3](teoria.md#fundamentos): hunting, fuentes internas y externas, fiabilidad y TLP + diagrama del hunting loop | 60 min |
| 2 | Teoría [§4–§8](teoria.md#contrainteligencia): OPSEC, TIPs, STIX/TAXII, lenguajes de reglas y [Pyramid of Pain](teoria.md#ioa-ttp) | 80 min |
| 3 | [Lab 05 — Detection engineering review](../labs/lab-05-sigma-rules/index.html) | 55 min |
| 4 | Teoría [§9–§13](teoria.md#ciclo-ir): ciclo NIST 800-61, evidencia, malware, reverse engineering y almacenamiento | 80 min |
| 5 | Teoría [§14–§19](teoria.md#red): red, host, metadatos, JTAG, recuperación de datos y [timeline](teoria.md#timeline) | 80 min |
| 6 | [Lab 15 — Forensics & timeline](../labs/lab-15-forensics/index.html) | 55 min |
| 7 | [Lab 06 — Ransomware incident tabletop](../labs/lab-06-incident-response/index.html) | 50 min |
| 8 | Teoría [§20–§24](teoria.md#rca): RCA, ejercicios, threat response y CWPP, insider threat, decisiones + resumen en inglés | 40 min |
| 9 | Práctica [4.3](../evaluaciones/practica.html?obj=4.3) y [4.4](../evaluaciones/practica.html?obj=4.4) | 50 min |
| 10 | [Evaluación del dominio 4](../evaluaciones/eval-dominio-4.html) y repaso de errores | 50 min |

## Materiales

- Teoría: [teoria.md](teoria.md) — anclas útiles: [threat hunting](teoria.md#threat-hunting), [fiabilidad y TLP](teoria.md#fiabilidad), [STIX y TAXII](teoria.md#stix-taxii), [reglas](teoria.md#reglas), [evidencia](teoria.md#evidencia), [timeline](teoria.md#timeline), [RCA](teoria.md#rca).
- Labs: [Lab 05 — Detection engineering review](../labs/lab-05-sigma-rules/index.html) · [Lab 06 — Ransomware incident tabletop](../labs/lab-06-incident-response/index.html) · [Lab 15 — Forensics & timeline](../labs/lab-15-forensics/index.html)
- Preguntas: [Práctica 4.3](../evaluaciones/practica.html?obj=4.3) · [Práctica 4.4](../evaluaciones/practica.html?obj=4.4)
- Evaluación: [Dominio 4](../evaluaciones/eval-dominio-4.html)
- Repaso: [repaso.html](../evaluaciones/repaso.html)

## Autoevaluación

> [!QUIZ] ¿Qué lenguaje de reglas inspecciona logs, cuál archivos y memoria, cuál paquetes y cuál logs de Zeek?
> **Sigma** inspecciona logs (en cualquier SIEM), **YARA** inspecciona archivos y memoria, **Snort/Suricata** inspeccionan paquetes y **RITA** analiza logs de Zeek para detectar beaconing. Una regla Sigma se convierte con un backend a la consulta de tu SIEM.

> [!QUIZ] ¿Cuál es la diferencia entre STIX y TAXII?
> **STIX** es el formato: JSON con objetos y relaciones (indicator, malware, relationship, sighting). **TAXII** es el transporte: una API REST sobre HTTPS con API roots y collections.

> [!QUIZ] Un servidor sospechoso sigue encendido y con el disco cifrado. ¿Qué capturas primero y por qué?
> Capturas primero la **memoria** (y las conexiones y los procesos), por el *order of volatility* (RFC 3227): se pierde al apagar y contiene la clave del cifrado y el código inyectado. Después haces la imagen del disco, con su hash y la cadena de custodia.

> [!QUIZ] Los eventos de varios sistemas aparecen desordenados en la timeline. ¿Qué haces?
> **Normalizas todas las marcas de tiempo a UTC**, teniendo en cuenta la zona horaria, el horario de verano y el clock skew, y verificas el NTP. Después construyes la super timeline con Plaso.

> [!QUIZ] En una cabecera de email, ¿dónde está el servidor de origen?
> En el **Received más bajo**, porque las cabeceras Received se leen de abajo arriba. El campo `From:` es falsificable, y por eso se comprueba con SPF, DKIM y DMARC.

> [!QUIZ] ¿Por qué un root cause analysis no termina en "el usuario hizo clic"?
> Porque busca el **control o proceso que falló** (con 5 Whys o fishbone), es *blameless* y produce acciones correctivas con responsable y fecha.

## Checklist

- [ ] Has leído la teoría y entiendes los diagramas (hunting loop, Pyramid of Pain, order of volatility, timeline)
- [ ] Has completado el Lab 05 con ≥ 85 %
- [ ] Has completado el Lab 15 con ≥ 85 %
- [ ] Has completado el Lab 06 con ≥ 85 %
- [ ] Has hecho la práctica de 4.3 y 4.4 con ≥ 80 %
- [ ] Has hecho la evaluación del dominio 4 y revisado tus errores
- [ ] Has anotado en tu error log 10 términos nuevos del glosario
