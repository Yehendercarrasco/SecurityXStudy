# Semana 11 — Operaciones de seguridad: monitoreo y vulnerabilidades (Security Operations: monitoring & vulnerabilities)

> [!KEY] Esta semana
> Esta semana entras en el dominio 4 (*Security Operations*, 22 % del examen). En la **parte A** aprendes a confiar en tus datos y a convertirlos en detecciones: el pipeline del SIEM y sus fallos (parsing, duplicados, fuentes que se callan, retención), la correlación, las líneas base, las fuentes de datos, el tuning de alertas, la priorización y las métricas. En la **parte B** analizas vulnerabilidades y ataques (inyección, XSS, SSRF, deserialización, condiciones de carrera...) y las mitigaciones que reducen la superficie de ataque. Las dos partes se encuentran en el SOC, porque una alerta de explotación solo se prioriza bien si sabes qué vulnerabilidad hay detrás.
> Calcula unas **10 h**.

> [!TIP] Repaso exprés
> ¿Te falta base para esta semana? La tienes resumida en la [Semana 00 · Nivelación](../semana-00-nivelacion/README.md): [CySA+ · leer logs](../semana-00-nivelacion/teoria-cysa-plus.md#cy-logs) · [CySA+ · SIEM y SOAR](../semana-00-nivelacion/teoria-cysa-plus.md#cy-siem) · [CySA+ · gestión de vulnerabilidades](../semana-00-nivelacion/teoria-cysa-plus.md#cy-vulns) · [PenTest+ · vulnerabilidades típicas de un informe](../semana-00-nivelacion/teoria-pentest-plus.md#pt-vulns).

## Objetivos CAS-005

- **4.1** *Given a scenario, analyze data to enable monitoring and response activities.* — Dado un escenario, analiza datos para habilitar el monitoreo y la respuesta.
- **4.2** *Given a scenario, analyze vulnerabilities and attacks, and recommend solutions to reduce the attack surface.* — Dado un escenario, analiza vulnerabilidades y ataques y recomienda soluciones para reducir la superficie de ataque.

## Plan de estudio

| Sesión | Qué hacer | Duración |
|---|---|---|
| 1 | Parte A, §0-§1: fundamentos y el SIEM de punta a punta (recolección, parsing, normalización, duplicados, silencios, retención, enriquecimiento). Diagramas del pipeline y de los niveles de retención | 90 min |
| 2 | Parte A, §2-§4: correlación, reducción de logs, tendencias, líneas base/UEBA y fuentes de datos. Lee en voz alta los logs anotados (4625, 4624, ASA, Squid) | 90 min |
| 3 | Parte A, §5-§7: falsos positivos y negativos, alert failures, factores de priorización, malware y vulnerabilidades, métricas y dashboards. Termina con el resumen en inglés | 60 min |
| 4 | [Lab 04 — SOC shift: correlate or drown](../labs/lab-04-siem-correlation/index.html) | 60 min |
| 5 | [Práctica 4.1](../evaluaciones/practica.html?obj=4.1) y error log de los fallos | 40 min |
| 6 | Parte B: vulnerabilidades y ataques del objetivo 4.2 | 90 min |
| 7 | Parte B: mitigaciones (validación de entrada, output encoding, safe functions, parcheo, least privilege, gestión de secretos...) | 60 min |
| 8 | [Lab 14 — Secure code](../labs/lab-14-secure-code/index.html) | 60 min |
| 9 | [Práctica 4.2](../evaluaciones/practica.html?obj=4.2) y repaso del glosario | 40 min |
| 10 | Repaso mixto 4.1 + 4.2: autoevaluación de esta página y tabla de decisiones de ambas teorías | 30 min |

## Materiales

- Teoría parte A (4.1): [Monitoreo, SIEM y análisis de datos](teoria.md)
- Teoría parte B (4.2): [Vulnerabilidades, ataques y mitigaciones](teoria-vulnerabilidades.md)
- Labs: [Lab 04 — SOC shift: correlate or drown](../labs/lab-04-siem-correlation/index.html) · [Lab 14 — Secure code](../labs/lab-14-secure-code/index.html)
- Preguntas: [Práctica 4.1](../evaluaciones/practica.html?obj=4.1) · [Práctica 4.2](../evaluaciones/practica.html?obj=4.2)
- Repaso: [cheatsheet de SIEM y hunting](../cheatsheets/cs-siem-hunting.md) · [glosario del kit](../glosario.html)

## Autoevaluación

> [!QUIZ] Los eventos del firewall llegan con volumen normal, pero la regla de escaneo de puertos lleva dos días sin disparar desde un cambio de firmware. ¿Qué eslabón del pipeline revisas primero?
> El **parsing**. Si el volumen es normal pero los campos llegan vacíos, el parser ya no entiende el formato nuevo. Es un *false negative* silencioso. Corrige el parser, reprocesa los eventos si guardaste el original y vigila el % de eventos parseados por fuente.

> [!QUIZ] ¿Por qué no se "arregla" la duplicación de eventos subiendo el umbral de la regla?
> Porque solo tapa el síntoma. El día que un colector falle llegará una sola copia, y la regla necesitará el doble de eventos reales para saltar (**false negatives**). Lo correcto es deduplicar por la identidad del evento o dejar un único camino de recolección.

> [!QUIZ] Un controlador de dominio deja de enviar logs justo después de un 4719 y un 1102. ¿Qué haces primero?
> Lo tratas como una posible **evasión** en un activo crítico: escalas e investigas por un canal independiente (EDR, otros DC) y preservas la evidencia. Reiniciar el agente no responde a las preguntas de quién lo hizo y por qué.

> [!QUIZ] Una regla ruidosa genera cientos de falsos positivos por una herramienta legítima. ¿Cuál es la respuesta BEST del examen?
> Una **excepción estrecha y documentada** (proceso padre, firma, grupo de hosts y hash, con un dueño y una fecha de caducidad), y después **validar** con un ataque simulado que la regla sigue detectando. Desactivar la regla o excluir el proceso de forma global crea puntos ciegos.

> [!QUIZ] ¿Qué cinco factores de priorización de alertas nombra el objetivo 4.1?
> **Criticality**, **impact**, **asset type**, **residual risk** y **data classification**. La severidad que da el fabricante es solo una entrada más, porque el fabricante no conoce tu negocio.

> [!QUIZ] Un CVE con CVSS 9.8 en un sistema interno aislado frente a uno con CVSS 7.5, incluido en KEV, en la VPN expuesta a Internet. ¿Cuál va primero y qué tiene que ver con la parte B?
> Va primero el de **KEV en la VPN expuesta**, porque la explotación activa y la exposición pesan más que la severidad base. La parte B te da el otro lado de la decisión: entender la vulnerabilidad, es decir, qué permite y qué mitigación compensatoria aplicar mientras llega el parche.

## Checklist

- [ ] Has leído la parte A de la teoría y entiendes los 7 diagramas
- [ ] Has leído la parte B de la teoría
- [ ] Has completado el Lab 04 con ≥ 85 %
- [ ] Has completado el Lab 14 con ≥ 85 %
- [ ] Has hecho la práctica 4.1 con ≥ 80 %
- [ ] Has hecho la práctica 4.2 con ≥ 80 %
- [ ] Sabes explicar en inglés el pipeline del SIEM y los cinco factores de priorización
- [ ] Has anotado en tu error log 10 términos nuevos del glosario
