# Cheatsheet -- Threat modeling (CAS-005)

Dominio 1.4 + SDLC. Pair con lab-01.

## Metodologias

| Metodo | Entrada | Salida | Cuando elegir |
|--------|---------|--------|---------------|
| STRIDE | DFD, componentes | Amenaza por tipo | Design review rapido |
| PASTA | Activos, negocio | Riesgo priorizado | Enfoque business risk |
| Attack trees | Objetivo raiz | Ramas de ataque | Analisis de objetivos |
| ATT&CK | TTPs conocidos | Gaps deteccion | Purple team / SOC |
| CAPEC | Patrones abstractos | Vinculo CWE | Complemento STRIDE |

## STRIDE -> control

| Amenaza | Control arquetipo |
|---------|-------------------|
| Spoofing | MFA, certificados, mutual TLS |
| Tampering | Firma, HMAC, integridad log |
| Repudiation | Auditoria inmutable, timestamp NTP |
| Information disclosure | Cifrado, minimizacion, RBAC |
| Denial of service | Rate limit, HA, anti-DDoS |
| Elevation | Least privilege, SoD, PAM |

## Modelos de ataque

| Modelo | Idea | Pregunta examen |
|--------|------|-----------------|
| Kill Chain | Fases lineales ataque | Donde cortar: delivery vs C2 |
| Diamond | 4 vertices campana | Victima-adversario-capacidad-infra |
| ATT&CK | Matriz tacticas/tecnicas | "Que tecnica es credential dumping?" |

## DFD y trust boundaries

- Dato cruza **trust boundary** -> STRIDE en ese flujo.
- **Distractor:** Amenaza en componente sin entrada externa -> revisar si hay boundary omitida.
- Mantener threat model **vivo**: cambio de arquitectura = revision.

## Shift-left

| Fase SDLC | Actividad seguridad |
|-----------|---------------------|
| Requisitos | Abus cases, privacidad |
| Design | Threat model, arquitectura segura |
| Build | SAST, SCA, code review |
| Test | DAST, pentest limitado |
| Deploy | Hardening, secrets, firmas |
| Operate | Monitor, vuln mgmt, re-threat model |

## Escenarios

| Vignette | Respuesta |
|----------|-----------|
| API nueva expuesta a internet | Threat model + authZ + rate limit |
| Solo pentest anual | Insuficiente; anadir TM en design |
| "Spoofing" en email saliente | SPF/DKIM/DMARC + awareness BEC |
