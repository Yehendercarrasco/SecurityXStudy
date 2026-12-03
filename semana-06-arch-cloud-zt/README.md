# Semana 06 — Seguridad cloud y Zero Trust (Cloud security & Zero Trust)

> [!KEY] Esta semana
> Esta semana tiene dos partes. En la primera aprendes a implantar capacidades cloud con seguridad: responsabilidad compartida, CASB, CI/CD e IaC, contenedores, Kubernetes, serverless, APIs, claves y datos. En la segunda diseñas arquitecturas Zero Trust: PE/PA/PEP según NIST SP 800-207, autorización continua, microsegmentación, ZTNA, data perimeters y SASE. Con ella cierras el dominio 2 (27 % del examen), donde abundan los escenarios de arquitectura con respuesta «BEST». Calcula unas 9 h.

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
> Los **datos** (y su clasificación), las **identidades y accesos** (quién entra, con qué MFA y con qué permisos) y la **configuración del servicio** (compartición, acceso público, logging). El proveedor se ocupa del resto.

> [!QUIZ] ¿Qué modo de CASB elegirías para bloquear descargas en equipos BYOD sin instalar nada? ¿Y para encontrar archivos que ya se compartieron públicamente?
> Para bloquear descargas en BYOD, el modo **reverse proxy**, que aplica session controls a través del IdP. Para encontrar archivos ya compartidos públicamente, el modo **API-based**, que escanea los datos en reposo y remedia por API.

> [!QUIZ] ¿Por qué `sensitive = true` no protege un secreto en Terraform?
> Porque solo oculta el valor en la salida del CLI, pero el secreto sigue guardado en claro en el **state** y en el **plan**. Hay que proteger el state (backend remoto cifrado, con locking y acceso mínimo) o evitar que el valor se persista, con valores *ephemeral* o *write-only arguments*.

> [!QUIZ] Un SSRF permite pedir URLs internas desde una instancia EC2. ¿Qué configuración frena el robo de credenciales del rol y por qué?
> **IMDSv2** con `HttpTokens=required`. Exige un `PUT` con cabecera para obtener un token antes de cualquier lectura, y un SSRF típico (que solo hace `GET`) no lo consigue. Los security groups no sirven aquí, porque no filtran el tráfico hacia el metadata service.

> [!QUIZ] En NIST SP 800-207, ¿qué hacen el PE, el PA y el PEP?
> El **policy engine** decide (grant, deny, revoke). El **policy administrator** ejecuta esa decisión: configura el PEP y emite el token de sesión. El **policy enforcement point** habilita la conexión, la vigila y la corta cuando toca.

> [!QUIZ] ¿Qué diferencia funcional hay entre una always-on VPN y ZTNA?
> La always-on VPN garantiza que el equipo está siempre dentro del túnel (incluso antes del login), pero da **acceso de red**. ZTNA concede **acceso por aplicación y por sesión**, con la identidad y la postura evaluadas de forma continua, y las aplicaciones quedan ocultas tras conectores de salida.

> [!QUIZ] ¿Qué es SASE y en qué se diferencia de SSE?
> **SSE** es la parte de seguridad entregada desde la nube (SWG, CASB, ZTNA y, a menudo, FWaaS y DLP). **SASE** es SSE más **SD-WAN**, es decir, añade la conectividad inteligente de las sucursales y los usuarios.

## Checklist

- [ ] Has leído la teoría y entiendes los 9 diagramas (sabrías redibujar el de NIST 800-207)
- [ ] Has completado el Lab 09 con ≥ 85 %
- [ ] Has completado el Lab 20 con ≥ 85 %
- [ ] Has hecho la práctica de 2.5 y 2.6 con ≥ 80 %
- [ ] Has leído el resumen en inglés en voz alta, sin traducirlo
- [ ] Has anotado en tu error log 10 términos nuevos del glosario, cada uno con su frase de ejemplo
