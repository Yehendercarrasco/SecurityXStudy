# Lab 10 — Automate the SOC safely

> [!KEY] En una frase
> Eres el ingeniero de automatización de seguridad de una cadena de tiendas (ficticia) y revisas cada pieza antes de que llegue a producción: un script de enriquecimiento, un secreto expuesto en Git, una tarea cron desconocida, un `terraform plan`, una política YAML, el playbook SOAR de phishing, los umbrales de contención automática, un escaneo OpenSCAP y la cola de remediación. **Duración:** ~50 min · **Objetivo CAS-005:** 3.6.

## Qué practicas

- Detectar en un script de Python **credenciales incrustadas**, **TLS desactivado** e **inyección de comandos**, y responder a un secreto expuesto (**revoke and rotate**).
- Tratar una **tarea programada desconocida** como posible persistencia y cazar la equivalente en Windows (evento 4698).
- Leer un **terraform plan** (`-/+`, `0.0.0.0/0`) y saber qué bloquear con **policy as code**.
- Detectar una trampa de **tipos implícitos en YAML** y elegir la corrección.
- Ordenar un **playbook SOAR** de phishing con *human-in-the-loop*.
- Fijar umbrales de **auto-containment** a partir de métricas reales de precisión.
- Interpretar resultados **XCCDF** (`fail`, `notapplicable`, `notchecked`, código de salida de `oscap`) e identificar **CPE, XCCDF, OVAL, CVE y CVSS** en un informe.
- Calcular una **prioridad de remediación** con CVSS, EPSS, KEV y contexto del activo.

## Formato

11 pasos con artefactos (código Python, salida de gitleaks, comandos de triaje en Linux, un script de PowerShell incompleto, un plan de Terraform, YAML y su log, métricas del SOC, salida de OpenSCAP y XML de resultados, una política de priorización) y cinco tipos de tarea: selección múltiple, selección única, respuesta corta, ordenar y emparejar. Enunciados en inglés, como en el examen; pistas y explicaciones en español. Todos los nombres, IP (rangos de documentación), claves y CVE son ficticios.

## Conceptos previos

- [Automatizar con seguridad: el marco común](../../semana-09-eng-automation/teoria.md#marco)
- [Scripting: PowerShell, Bash y Python](../../semana-09-eng-automation/teoria.md#scripting)
- [Cron, scheduled tasks y event-based triggers](../../semana-09-eng-automation/teoria.md#programacion)
- [Infrastructure as code](../../semana-09-eng-automation/teoria.md#iac)
- [Configuration files: YAML, JSON, XML y TOML](../../semana-09-eng-automation/teoria.md#config-files)
- [Auto-containment](../../semana-09-eng-automation/teoria.md#auto-containment) y [SOAR](../../semana-09-eng-automation/teoria.md#soar)
- [Vulnerability scanning and reporting](../../semana-09-eng-automation/teoria.md#vuln-scanning) y [SCAP](../../semana-09-eng-automation/teoria.md#scap)

## Abrir el lab

[Lab 10 — Automate the SOC safely](index.html)
