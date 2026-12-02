# Semana 06 — Seguridad cloud y Zero Trust (Cloud security & Zero Trust)

> [!KEY] Esta semana
> Aprenderás a implantar capacidades cloud con seguridad (responsabilidad compartida, CASB, CI/CD e IaC, contenedores, Kubernetes, serverless, APIs, claves y datos) y a diseñar arquitecturas Zero Trust: PE/PA/PEP según NIST SP 800-207, autorización continua, microsegmentación, ZTNA, data perimeters y SASE. Cierra el dominio 2 (27 % del examen), donde abundan los escenarios de arquitectura con respuesta «BEST». Tiempo estimado: ~9 h.

> [!TIP] Repaso exprés
> ¿Te falta base para esta semana? La tienes resumida en la [Semana 00 · Nivelación](../semana-00-nivelacion/README.md): [Cloud+ · modelos y responsabilidad compartida](../semana-00-nivelacion/teoria-cloud-plus.md#cl-modelos) · [Cloud+ · redes en la nube](../semana-00-nivelacion/teoria-cloud-plus.md#cl-red) · [Cloud+ · identidad cloud](../semana-00-nivelacion/teoria-cloud-plus.md#cl-iam) · [Network+ · VPN y WAN](../semana-00-nivelacion/teoria-network-plus.md#np-wan).

## Objetivos CAS-005

- **2.5** *Given a scenario, securely implement cloud capabilities in an enterprise environment.* — Dado un escenario, implementa de forma segura capacidades cloud en un entorno empresarial.
- **2.6** *Given a scenario, integrate Zero Trust concepts into system architecture design.* — Dado un escenario, integra conceptos de Zero Trust en el diseño de la arquitectura.

## Plan de estudio

| Sesión | Qué hacer | Duración |
|---|---|---|
| 1 | Teoría §0–§2: shared responsibility, CASB (API, forward y reverse proxy) y shadow IT, con sus dos diagramas | 75 min |
| 2 | Teoría §3–§4: CI/CD, Terraform, Ansible, package monitoring, contenedores y Kubernetes | 90 min |
| 3 | Teoría §5–§10: serverless, API security, claves y licencias, datos, estrategias de control y conectividad | 90 min |
| 4 | [Lab 09 — Cloud account security audit](../labs/lab-09-cloud-security/index.html) | 50 min |
| 5 | Teoría §11–§13: NIST SP 800-207, CISA ZTMM, continuous authorization, microsegmentación, VPN vs ZTNA | 75 min |
| 6 | Teoría §14–§19 + resumen en inglés + glosario (lee los ejemplos en voz alta) | 60 min |
| 7 | [Lab 20 — From VPN to Zero Trust](../labs/lab-20-zero-trust/index.html) | 50 min |
| 8 | Práctica de 2.5 y 2.6 + repaso de tus errores con la tabla de decisiones (§19) | 50 min |

## Materiales

- Teoría: [teoria.md](teoria.md) (9 diagramas, tabla de decisiones y glosario de 60 términos)
- Labs: [Lab 09 — Cloud account security audit](../labs/lab-09-cloud-security/index.html) · [Lab 20 — From VPN to Zero Trust](../labs/lab-20-zero-trust/index.html)
- Preguntas: [Práctica 2.5](../evaluaciones/practica.html?obj=2.5) · [Práctica 2.6](../evaluaciones/practica.html?obj=2.6)
- Repaso: [cheatsheet cloud y Zero Trust](../cheatsheets/cs-cloud-zero-trust.md) · [flashcards de Exam English](../flashcards/flashcards-exam-english.html)

## Autoevaluación

> [!QUIZ] En SaaS, ¿qué tres cosas siguen siendo siempre responsabilidad del cliente?
> Los **datos** (y su clasificación), las **identidades y accesos** (quién entra, con qué MFA y permisos) y la **configuración del servicio** (compartición, acceso público, logging).

> [!QUIZ] ¿Qué modo de CASB elegirías para bloquear descargas en equipos BYOD sin instalar nada? ¿Y para encontrar archivos que ya se compartieron públicamente?
> **Reverse proxy** (session controls a través del IdP) para lo primero; **API-based** (escaneo de datos en reposo y remediación por API) para lo segundo.

> [!QUIZ] ¿Por qué `sensitive = true` no protege un secreto en Terraform?
> Porque solo oculta el valor en la salida del CLI: sigue guardándose en claro en el **state** y en el **plan**. Hay que proteger el state (backend remoto cifrado, con locking y acceso mínimo) o evitar que el valor se persista (valores *ephemeral*, *write-only arguments*).

> [!QUIZ] Un SSRF permite pedir URLs internas desde una instancia EC2. ¿Qué configuración frena el robo de credenciales del rol y por qué?
> **IMDSv2** con `HttpTokens=required`: exige un `PUT` con cabecera para obtener un token antes de cualquier lectura, algo que un SSRF típico (solo `GET`) no consigue. Los security groups no filtran el tráfico al metadata service.

> [!QUIZ] En NIST SP 800-207, ¿qué hacen el PE, el PA y el PEP?
> El **policy engine** decide (grant, deny, revoke), el **policy administrator** ejecuta la decisión configurando el PEP y emitiendo el token de sesión, y el **policy enforcement point** habilita, vigila y corta la conexión.

> [!QUIZ] ¿Qué diferencia funcional hay entre una always-on VPN y ZTNA?
> La always-on VPN garantiza que el equipo está siempre en el túnel (incluso antes del login), pero da **acceso de red**. ZTNA concede **acceso por aplicación y por sesión**, con identidad y postura evaluadas de forma continua, y las apps quedan ocultas tras conectores de salida.

> [!QUIZ] ¿Qué es SASE y en qué se diferencia de SSE?
> **SSE** es la parte de seguridad entregada desde la nube (SWG, CASB, ZTNA, a menudo FWaaS y DLP). **SASE** = SSE + **SD-WAN**: añade la conectividad inteligente de sucursales y usuarios.

## Checklist

- [ ] Teoría leída y los 9 diagramas entendidos (sabrías redibujar el de NIST 800-207)
- [ ] Lab 09 completado con ≥ 85 %
- [ ] Lab 20 completado con ≥ 85 %
- [ ] Práctica de 2.5 y 2.6 con ≥ 80 %
- [ ] Resumen en inglés leído en voz alta sin traducir
- [ ] 10 términos nuevos del glosario en tu error log, con su frase de ejemplo
