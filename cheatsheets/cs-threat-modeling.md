# Cheatsheet -- Threat modeling (CAS-005)

Dominio 1.4 + SDLC. Va de la mano del lab-01. Sirve para elegir metodología y relacionar cada amenaza con su control.

## Metodologías {#metodologias}

La tabla te ayuda a escoger método según lo que tengas de entrada y lo que necesites de salida.

| Método | Entrada | Salida | Cuándo elegir |
|--------|---------|--------|---------------|
| STRIDE | DFD, componentes | Amenaza por tipo | Design review rápido |
| PASTA | Activos, negocio | Riesgo priorizado | Enfoque de business risk |
| Attack trees | Objetivo raíz | Ramas de ataque | Análisis de objetivos |
| ATT&CK | TTPs conocidos | Gaps de detección | Purple team / SOC |
| CAPEC | Patrones abstractos | Vínculo con CWE | Complemento de STRIDE |

## STRIDE -> control

Cada letra de STRIDE tiene un control arquetipo que el examen espera como respuesta.

| Amenaza | Control arquetipo |
|---------|-------------------|
| Spoofing | MFA, certificados, mutual TLS |
| Tampering | Firma, HMAC, integridad de logs |
| Repudiation | Auditoría inmutable, timestamp con NTP |
| Information disclosure | Cifrado, minimización, RBAC |
| Denial of service | Rate limit, HA, anti-DDoS |
| Elevation | Least privilege, SoD, PAM |

## Modelos de ataque

Tres formas de describir un ataque, con la pregunta típica de cada una.

| Modelo | Idea | Pregunta examen |
|--------|------|-----------------|
| Kill Chain | Fases lineales del ataque | Dónde cortar: delivery vs C2 |
| Diamond | 4 vértices por campaña | Víctima-adversario-capacidad-infra |
| ATT&CK | Matriz de tácticas y técnicas | "¿Qué técnica es credential dumping?" |

## DFD y trust boundaries

- Cuando un dato cruza una **trust boundary**, aplica STRIDE a ese flujo.
- **Distractor:** si hay una amenaza en un componente sin entrada externa, revisa si falta una boundary.
- Mantén el threat model **vivo**: cada cambio de arquitectura exige una revisión.

## Shift-left

La tabla pone una actividad de seguridad en cada fase del SDLC, para encontrar los fallos cuanto antes.

| Fase SDLC | Actividad seguridad |
|-----------|---------------------|
| Requisitos | Abuse cases, privacidad |
| Design | Threat model, arquitectura segura |
| Build | SAST, SCA, code review |
| Test | DAST, pentest limitado |
| Deploy | Hardening, secrets, firmas |
| Operate | Monitor, vuln mgmt, re-threat model |

## Escenarios

| Vignette | Respuesta |
|----------|-----------|
| API nueva expuesta a internet | Threat model + authZ + rate limit |
| Solo un pentest anual | Es insuficiente; añadir TM en design |
| "Spoofing" en el email saliente | SPF/DKIM/DMARC + awareness contra BEC |
