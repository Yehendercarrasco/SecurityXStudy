# Semana 05 — Acceso, autenticación, autorización y PKI (Access, authentication & authorization design + PKI architecture)

> [!KEY] Esta semana
> Esta semana diseñas la identidad de una empresa completa. Empiezas por el ciclo de vida de las cuentas (JML, SCIM, proofing, service accounts), sigues con la federación y el SSO (SAML, OAuth 2.0, OIDC) y con las decisiones de acceso en tiempo real (conditional access, attestations, PDP/PEP, modelos de control de acceso), y terminas con la PKI empresarial que lo sostiene todo (jerarquía 2-tier, plantillas, extensiones, OCSP stapling, ACME). Es uno de los objetivos más preguntados del dominio 2, casi siempre como escenario de diseño. Calcula unas **9 h**.

> [!TIP] Repaso exprés
> ¿Te falta base para esta semana? La tienes resumida en la [Semana 00 · Nivelación](../semana-00-nivelacion/README.md): [Security+ · identidad y acceso](../semana-00-nivelacion/teoria-security-plus.md#sp-iam) · [Network+ · puertos y protocolos](../semana-00-nivelacion/teoria-network-plus.md#np-puertos) · [Network+ · DNS, DHCP, NTP y syslog](../semana-00-nivelacion/teoria-network-plus.md#np-servicios).

## Objetivos CAS-005

- **2.4** *Given a scenario, apply security concepts to the design of access, authentication, and authorization systems.* — Dado un escenario, aplica conceptos de seguridad al diseño de sistemas de acceso, autenticación y autorización.

## Plan de estudio

| Sesión | Qué hacer | Duración |
|---|---|---|
| 1 | Teoría §0–§1: fundamentos, JML, SCIM, credential management, identity proofing y service accounts + diagrama JML | 75 min |
| 2 | Teoría §2: federación, SAML, OAuth 2.0 y OIDC + diagramas SAML, PKCE e ID token. Decodifica tú un JWT | 90 min |
| 3 | Teoría §3–§6: conditional access, attestations, PDP/PEP, modelos de control de acceso y logging | 90 min |
| 4 | [Lab 02 — Enterprise access design](../labs/lab-02-iam-policy/index.html) | 50 min |
| 5 | Teoría §7–§9: PKI empresarial, controles físicos y lógicos, tablas de decisión + diagramas PKI y OCSP | 90 min |
| 6 | [Lab 03 — Enterprise PKI end to end](../labs/lab-03-pki-chain/index.html) | 50 min |
| 7 | [Práctica 2.4](../evaluaciones/practica.html?obj=2.4) + glosario + lee en voz alta el resumen en inglés | 60 min |
| 8 | Repaso del error log y repetición de los labs sin pistas | 45 min |

## Materiales

- Teoría: [teoria.md](teoria.md) (repaso previo: [Semana 01 — Criptografía y PKI](../semana-01-fundamentos/teoria-cripto-pki.md))
- Labs: [Lab 02 — Enterprise access design](../labs/lab-02-iam-policy/index.html) · [Lab 03 — Enterprise PKI end to end](../labs/lab-03-pki-chain/index.html)
- Preguntas: [Practica 2.4](../evaluaciones/practica.html?obj=2.4)
- Repaso: [cheatsheet IAM y control de acceso](../cheatsheets/cs-iam-access-control.md) · [flashcards de criptografía](../flashcards/flashcards-crypto.html) · [glosario del kit](../glosario.html)

## Autoevaluación

> [!QUIZ] ¿Por qué el JIT provisioning de SAML no resuelve las bajas y qué lo resuelve?
> Porque solo crea la cuenta en el primer login y nunca la desactiva. Las bajas se automatizan con **SCIM** (o con la API de la aplicación) a partir de la fuente autoritativa de RR. HH.

> [!QUIZ] Una SPA y un servicio batch nocturno deben llamar a la misma API. ¿Qué grant usa cada uno?
> La SPA usa **authorization code + PKCE**, porque hay un usuario y es un public client. El servicio batch usa **client credentials**, porque no hay ningún usuario de por medio.

> [!QUIZ] ¿Qué dos comprobaciones de un ID token evitan que tu app acepte tokens emitidos para otra app o capturados en otra sesión?
> El **`aud`** debe contener tu `client_id` y el **`nonce`** debe coincidir con el que enviaste. Además, por supuesto, compruebas la firma, el `iss` y el `exp`.

> [!QUIZ] El examen describe "access depends on department, device posture, location and time". ¿Qué modelo y qué componentes?
> El modelo es **ABAC**. Un **PDP** evalúa la política, un **PIP** aporta los atributos y un **PEP** aplica la decisión.

> [!QUIZ] ¿Qué tres problemas del OCSP clásico resuelve el stapling y cuál no?
> Resuelve la **latencia**, la **privacidad** y la **carga** del responder. Lo que no resuelve es el **soft-fail**, que solo se cierra si el cliente exige la grapa (**Must-Staple**).

> [!QUIZ] ¿Qué combinación de una plantilla de AD CS permite a un usuario normal autenticarse como un administrador?
> La combinación de *Supply in the request*, el EKU **Client Authentication**, un permiso **Enroll** amplio y **ninguna aprobación** del CA manager. Es el patrón conocido como ESC1.

## Checklist

- [ ] Has leído la teoría y entiendes los nueve diagramas
- [ ] Sabes dibujar de memoria el flujo SAML SP-initiated y el de authorization code + PKCE
- [ ] Has completado el Lab 02 con ≥ 85 %
- [ ] Has completado el Lab 03 con ≥ 85 %
- [ ] Has hecho la práctica del objetivo 2.4 con ≥ 80 %
- [ ] Has anotado en tu error log 10 términos nuevos del glosario
