# Lab 10 — Automate the SOC safely

> [!KEY] En una frase
> Eres el ingeniero de automatización de seguridad de una cadena de tiendas (ficticia) y nada llega a producción sin que lo revises. Automatizar multiplica la velocidad del SOC, pero también multiplica el daño de un error: un script con una credencial incrustada o un playbook que aísla servidores por un falso positivo causan más problemas que el ataque original. El examen evalúa justo ese criterio. Al terminar sabrás revisar un script de enriquecimiento, responder a un secreto expuesto en Git, tratar una tarea cron desconocida, leer un `terraform plan` y una política YAML, ordenar el playbook SOAR de phishing, fijar umbrales de contención automática, interpretar un escaneo OpenSCAP y priorizar la cola de remediación. **Duración:** ~50 min · **Objetivo CAS-005:** 3.6.

## Qué practicas

- Detectarás en un script de Python **credenciales incrustadas**, **TLS desactivado** e **inyección de comandos**, y responderás a un secreto expuesto con **revoke and rotate**.
- Tratarás una **tarea programada desconocida** como posible persistencia y cazarás la equivalente en Windows (evento 4698).
- Leerás un **terraform plan** (`-/+`, `0.0.0.0/0`) y sabrás qué bloquear con **policy as code**.
- Detectarás una trampa de **tipos implícitos en YAML** y elegirás la corrección.
- Ordenarás un **playbook SOAR** de phishing con *human-in-the-loop*.
- Fijarás umbrales de **auto-containment** a partir de métricas reales de precisión.
- Interpretarás resultados **XCCDF** (`fail`, `notapplicable`, `notchecked`, código de salida de `oscap`) e identificarás **CPE, XCCDF, OVAL, CVE y CVSS** en un informe.
- Calcularás una **prioridad de remediación** con CVSS, EPSS, KEV y contexto del activo.

## Formato

El lab tiene 11 pasos con artefactos: código Python, la salida de gitleaks, comandos de triaje en Linux, un script de PowerShell incompleto, un plan de Terraform, YAML y su log, métricas del SOC, la salida de OpenSCAP y su XML de resultados, y una política de priorización. Hay cinco tipos de tarea: selección múltiple, selección única, respuesta corta, ordenar y emparejar. Los enunciados están en inglés, como en el examen, y las pistas y explicaciones en español. Todos los nombres, IP (rangos de documentación), claves y CVE son ficticios.

## Conceptos previos

Estos apartados de la semana 9 sostienen todos los pasos, empezando por el marco común.

- [Automatizar con seguridad: el marco común](../../semana-09-eng-automation/teoria.md#marco)
- [Scripting: PowerShell, Bash y Python](../../semana-09-eng-automation/teoria.md#scripting)
- [Cron, scheduled tasks y event-based triggers](../../semana-09-eng-automation/teoria.md#programacion)
- [Infrastructure as code](../../semana-09-eng-automation/teoria.md#iac)
- [Configuration files: YAML, JSON, XML y TOML](../../semana-09-eng-automation/teoria.md#config-files)
- [Auto-containment](../../semana-09-eng-automation/teoria.md#auto-containment) y [SOAR](../../semana-09-eng-automation/teoria.md#soar)
- [Vulnerability scanning and reporting](../../semana-09-eng-automation/teoria.md#vuln-scanning) y [SCAP](../../semana-09-eng-automation/teoria.md#scap)

## Abrir el lab

[Lab 10 — Automate the SOC safely](index.html)
