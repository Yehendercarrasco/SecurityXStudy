# Semana 09 — Automatización de la seguridad (Security automation)

> [!KEY] Esta semana
> Esta semana aprendes a construir y operar automatización **segura**. Eso incluye scripts en PowerShell, Bash y Python sin secretos incrustados ni inyección de comandos, tareas programadas y disparadores por evento, IaC con escaneo, *policy as code* y detección de drift, formatos de configuración (YAML, JSON, XML, TOML), APIs cloud, IA generativa como asistente, contenedores, parcheo por anillos, contención automática con guardarraíles, SOAR, escaneo de vulnerabilidades, SCAP y flujos de aprobación. Parece mucho, pero en el examen el objetivo 3.6 se reduce a decidir **qué automatizar, con qué herramienta y con qué frenos**. Calcula unas 9 h.

> [!TIP] Repaso exprés
> ¿Te falta base para esta semana? La tienes resumida en la [Semana 00 · Nivelación](../semana-00-nivelacion/README.md): [Cloud+ · IaC, CI/CD y despliegues](../semana-00-nivelacion/teoria-cloud-plus.md#cl-despliegue) · [CySA+ · SIEM y SOAR](../semana-00-nivelacion/teoria-cysa-plus.md#cy-siem) · [CySA+ · gestión de vulnerabilidades](../semana-00-nivelacion/teoria-cysa-plus.md#cy-vulns).

## Objetivos CAS-005

- **3.6** *Given a scenario, use automation to secure the enterprise.* — Dado un escenario, usa automatización para proteger la empresa.

## Plan de estudio

| Sesión | Qué hacer | Duración |
|---|---|---|
| 1 | Teoría §0–§2: marco de automatización segura y scripting (PowerShell, Bash, Python) | 90 min |
| 2 | Teoría §3–§5: cron, scheduled tasks, event-based triggers, IaC y formatos de configuración, con sus dos diagramas | 90 min |
| 3 | Teoría §6–§9: cloud APIs y SDKs, IA generativa, contenedores y parcheo por anillos | 75 min |
| 4 | Teoría §10–§12: auto-containment, SOAR y escaneo de vulnerabilidades | 75 min |
| 5 | Teoría §13–§15: SCAP, workflow automation, tabla de decisiones, resumen en inglés y glosario (lee los ejemplos en voz alta) | 60 min |
| 6 | [Lab 10 — Automate the SOC safely](../labs/lab-10-automation-scripts/index.html) | 50 min |
| 7 | [Práctica 3.6](../evaluaciones/practica.html?obj=3.6) y repaso de tus errores con la tabla de decisiones (§15) | 45 min |

## Materiales

- Teoría: [teoria.md](teoria.md) (7 diagramas, scripts y configuraciones comentados, tabla de decisiones y glosario de 55 términos)
- Lab: [Lab 10 — Automate the SOC safely](../labs/lab-10-automation-scripts/index.html)
- Preguntas: [Práctica 3.6](../evaluaciones/practica.html?obj=3.6)
- Relacionado: [Terraform y Ansible (semana 06)](../semana-06-arch-cloud-zt/teoria.md#terraform) · [Priorización de la remediación (semana 11)](../semana-11-ops-siem/teoria-vulnerabilidades.md#priorizacion)
- Repaso: [flashcards de herramientas](../flashcards/flashcards-tools.html) · [flashcards de Exam English](../flashcards/flashcards-exam-english.html)

## Autoevaluación

> [!QUIZ] ¿Por qué la execution policy de PowerShell no protege frente a un atacante y qué lo hace de verdad?
> Porque se salta con `-ExecutionPolicy Bypass`, con `-EncodedCommand` o pegando el código directamente, así que solo es un freno contra ejecuciones accidentales. La protección real es el **application control** (App Control for Business/WDAC o AppLocker), que deja en **Constrained Language Mode** lo que no está aprobado, junto con el **script signing** y el **script block logging** (4104).

> [!QUIZ] Nombra los tres errores clásicos de un script de automatización en Python y su corrección.
> Las **credenciales incrustadas** se corrigen con un gestor de secretos o una variable inyectada, y rotando las credenciales expuestas. **`verify=False`** se corrige verificando TLS con el bundle de la CA interna. **`shell=True` con datos externos** se corrige con una lista de argumentos y una validación por lista blanca.

> [!QUIZ] Encuentras una tarea cron que no está en el inventario. ¿Qué haces antes de borrarla?
> Primero preservas la evidencia (la línea, el script, los hashes y las fechas). Después averiguas quién la creó, cuándo y qué hace, revisas los tickets de cambio y la buscas en el resto de la flota, porque puede ser **persistencia**.

> [!QUIZ] ¿Qué diferencia hay entre IaC scanning, policy as code y drift detection?
> El **IaC scanning** revisa las plantillas contra reglas genéricas de mala configuración. El **policy as code** aplica las reglas de tu organización al plan y bloquea el pipeline. El **drift detection** actúa después y encuentra los cambios hechos fuera del código.

> [!QUIZ] ¿Qué guardarraíles necesita una contención automática?
> Necesita un umbral de confianza con una señal que lo corrobore, la criticidad del activo (con aprobación humana para lo crítico), un **circuit breaker** de volumen, una allowlist, un **kill switch** y acciones reversibles, como aislar un equipo en lugar de reinstalarlo.

> [!QUIZ] En SCAP, ¿qué hace cada pieza?
> **XCCDF** es el checklist (reglas, perfiles, resultados y puntuación). **OVAL** es la prueba técnica del estado del sistema. **CPE** da nombre a las plataformas, **CVE** identifica las vulnerabilidades y **CVSS** las puntúa.

## Checklist

- [ ] Has leído la teoría y entiendes los 7 diagramas
- [ ] Sabes explicar runbook frente a playbook y credentialed frente a agent-based frente a passive
- [ ] Has completado el Lab 10 con ≥ 85 %
- [ ] Has hecho la práctica de 3.6 con ≥ 80 %
- [ ] Has leído el resumen en inglés en voz alta, sin traducirlo
- [ ] Has anotado en tu error log 10 términos nuevos del glosario
