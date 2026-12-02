# Semana 08 — Red, hardware y sistemas especializados (Network, hardware & specialized systems)

> [!KEY] Esta semana
> Dos mitades del dominio 3 (Security Engineering). En la **parte A** aprendes a diagnosticar la infraestructura de red como un ingeniero senior: deriva de configuración, routing, switching, VPN, ACL, IDS/IPS, observabilidad, DNS, correo, TLS, PKI y DDoS, leyendo salidas reales y aplicando el arreglo que no degrada la seguridad. En la **parte B**, las raíces de confianza de hardware (TPM, HSM, Secure Boot) y la protección de OT, IoT y sistemas legacy, donde la disponibilidad y la *safety* mandan. Es la semana con más escenarios de "lee el artefacto y decide". Tiempo estimado: ~11 h.

> [!TIP] Repaso exprés
> ¿Te falta base para esta semana? La tienes resumida en la [Semana 00 · Nivelación](../semana-00-nivelacion/README.md): [Network+ · IP, subnetting y NAT](../semana-00-nivelacion/teoria-network-plus.md#np-ip) · [Network+ · DNS, DHCP, NTP y syslog](../semana-00-nivelacion/teoria-network-plus.md#np-servicios) · [Network+ · wireless](../semana-00-nivelacion/teoria-network-plus.md#np-wireless) · [Network+ · troubleshooting](../semana-00-nivelacion/teoria-network-plus.md#np-troubleshooting) · [Security+ · arquitectura y resiliencia](../semana-00-nivelacion/teoria-security-plus.md#sp-arquitectura).

## Objetivos CAS-005

- **3.3** *Given a scenario, troubleshoot complex network infrastructure security issues.* — Dado un escenario, diagnostica problemas complejos de seguridad en la infraestructura de red.
- **3.4** *Given a scenario, implement hardware security technologies and techniques.* — Dado un escenario, implementa tecnologías y técnicas de seguridad de hardware.
- **3.5** *Given a set of requirements, secure specialized and legacy systems against threats.* — Dado un conjunto de requisitos, protege sistemas especializados y heredados (legacy) frente a amenazas.

## Plan de estudio

| Sesión | Qué hacer | Duración |
|---|---|---|
| 1 | Parte A §0–§1: método de troubleshooting, configuration drift, routing, switching, insecure routing y VPN (diagrama de fases de IKE) | 80 min |
| 2 | Parte A §2–§4: ACL, IDS/IPS y observabilidad (diagrama de evaluación de una ACL) | 50 min |
| 3 | Parte A §5–§6: DNS (resolución recursiva, DNSSEC, sinkhole, zone transfers, DoH) y correo (SPF, DKIM, DMARC, S/MIME), con sus tres diagramas | 90 min |
| 4 | Parte A §7–§11: TLS, cipher mismatch, PKI, implementaciones criptográficas, DDoS, tabla de decisiones y resumen en inglés | 70 min |
| 5 | [Lab 08 — NOC escalations](../labs/lab-08-network-troubleshoot/index.html) | 55 min |
| 6 | [Lab 11 — Email authentication troubleshooting](../labs/lab-11-email-security/index.html) | 50 min |
| 7 | Parte B §0–§8 (3.4): roots of trust (TPM, HSM, vTPM), coprocesadores, cifrado de disco, Secure Boot y Measured Boot, tamper y TTP de hardware | 80 min |
| 8 | [Lab 18 — Hardware root of trust](../labs/lab-18-hardware-root-of-trust/index.html) | 40 min |
| 9 | Parte B §9–§18 (3.5): OT/ICS, modelo Purdue, IEC 62443, IoT, SoC, embedded, RF y sistemas legacy | 70 min |
| 10 | [Lab 12 — OT/ICS](../labs/lab-12-ot-ics/index.html) | 40 min |
| 11 | Práctica de 3.3, 3.4 y 3.5 + repaso de los dos glosarios y de tu error log | 45 min |

## Materiales

- Teoría parte A (3.3): [teoria.md](teoria.md) — 7 diagramas, tabla de decisiones y glosario de 55 términos.
- Teoría parte B (3.4 y 3.5): [teoria-hardware-ot.md](teoria-hardware-ot.md) — [roots of trust](teoria-hardware-ot.md#roots-of-trust) y [OT](teoria-hardware-ot.md#ot).
- Labs: [Lab 08 — NOC escalations](../labs/lab-08-network-troubleshoot/index.html) · [Lab 11 — Email authentication troubleshooting](../labs/lab-11-email-security/index.html) · [Lab 12 — OT/ICS](../labs/lab-12-ot-ics/index.html) · [Lab 18 — Hardware root of trust](../labs/lab-18-hardware-root-of-trust/index.html)
- Preguntas: [Práctica 3.3](../evaluaciones/practica.html?obj=3.3) · [Práctica 3.4](../evaluaciones/practica.html?obj=3.4) · [Práctica 3.5](../evaluaciones/practica.html?obj=3.5)
- Repaso: [cheatsheet de seguridad de red](../cheatsheets/cs-network-security.md) · [flashcards de Exam English](../flashcards/flashcards-exam-english.html)

## Autoevaluación

> [!QUIZ] Tras añadir un segundo enlace, el firewall nuevo registra «Deny TCP (no connection) … flags SYN ACK». ¿Qué ocurre y cómo se arregla?
> **Asymmetric routing**: el SYN salió por el otro firewall y este solo ve la respuesta, sin estado. Se arregla devolviendo la simetría (métricas, PBR) o con un clúster que comparta estado; abrir reglas no sirve.

> [!QUIZ] En un log de IKEv2, ¿qué te dicen `NO_PROPOSAL_CHOSEN`, `AUTHENTICATION_FAILED` y `TS_UNACCEPTABLE`?
> Propuestas distintas en IKE_SA_INIT (iguala el peer al estándar endurecido); PSK o certificado/identidad incorrectos en IKE_AUTH; subredes (*traffic selectors*) que no son espejo, con la IKE SA arriba y sin Child SA.

> [!QUIZ] SPF y DKIM pasan, pero DMARC falla para los boletines de un proveedor. ¿Por qué y qué haces?
> Falta **alineación**: el proveedor usa su dominio en el `MAIL FROM` y en `d=`. Configura **custom DKIM** con `d=` tu dominio y/o un **custom return-path** en un subdominio tuyo; no vuelvas a `p=none`.

> [!QUIZ] Un nombre da SERVFAIL solo en los resolvers que validan y con `dig +cd` resuelve. ¿Qué miras primero?
> La validación **DNSSEC** de la zona: una **RRSIG caducada** (primer sello de tiempo = expiración) o un **DS** en el padre que no corresponde a la KSK actual. No desactives la validación.

> [!QUIZ] Una API «funciona en el navegador» pero el cliente Java falla con *unable to verify the first certificate*. ¿Causa?
> **Cadena incompleta**: el servidor no envía la intermedia (el navegador la completa por su cuenta). Configura la *full chain* en el servidor.

> [!QUIZ] Una regla `deny` de la ACL no muestra contador de coincidencias. ¿Qué sospechas?
> **Rule shadowing**: una regla más amplia por encima coincide primero. Inserta la denegación antes (número de secuencia menor) y elimina la regla muerta.

> [!QUIZ] (3.4) ¿En qué se diferencian Secure Boot y Measured Boot?
> **Secure Boot** impide ejecutar componentes de arranque que no estén firmados por una clave de confianza. **Measured Boot** no bloquea: registra un hash de cada componente en los PCR del TPM para que un verificador compruebe después el estado (*remote attestation*).

> [!QUIZ] (3.5) ¿Por qué no se lanza un escaneo activo agresivo sobre los PLC de una planta en producción?
> Porque en OT mandan la **disponibilidad** y la **safety**: equipos con poca capacidad pueden colgarse ante tráfico inesperado. Se prefiere monitorización pasiva, inventario a partir del tráfico, ventanas de mantenimiento y controles compensatorios.

## Checklist

- [ ] Teoría parte A leída y los 7 diagramas entendidos (sabrías redibujar el de DNSSEC y el de SPF/DKIM/DMARC)
- [ ] Teoría parte B leída
- [ ] Lab 08 y Lab 11 completados con ≥ 85 %
- [ ] Lab 12 y Lab 18 completados con ≥ 85 %
- [ ] Práctica de 3.3, 3.4 y 3.5 con ≥ 80 %
- [ ] Resúmenes en inglés de ambas partes leídos en voz alta sin traducir
- [ ] 10 términos nuevos de cada glosario en tu error log, con su frase de ejemplo
