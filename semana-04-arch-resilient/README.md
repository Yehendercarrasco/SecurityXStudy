# Semana 04 — Sistemas resilientes, SDLC seguro y controles de arquitectura (Resilient systems, secure SDLC & architecture controls)

> [!KEY] Esta semana
> Esta semana aprendes a decidir **dónde va cada componente de seguridad y qué pasa cuando falla**. También diseñas servicios que aguantan caídas (load balancing, replicación, escalado, imágenes inmutables) y metes seguridad en todo el ciclo de vida del software (SAST, DAST, IAST, RASP, SBOM, branch protection, canary). Por último, integras los controles que reducen la superficie de ataque, detectan intrusos y protegen los datos (hardening, defense in depth, sensores, clasificación, DLP). Es el bloque más pesado del dominio 2 y la base de muchas PBQ de *drag and drop*. Calcula unas **10 h**.

> [!TIP] Repaso exprés
> ¿Te falta base para esta semana? La tienes resumida en la [Semana 00 · Nivelación](../semana-00-nivelacion/README.md): [Network+ · dispositivos de red](../semana-00-nivelacion/teoria-network-plus.md#np-dispositivos) · [Network+ · switching y VLAN](../semana-00-nivelacion/teoria-network-plus.md#np-switching) · [Network+ · routing y ACL](../semana-00-nivelacion/teoria-network-plus.md#np-routing) · [Security+ · arquitectura y resiliencia](../semana-00-nivelacion/teoria-security-plus.md#sp-arquitectura).

## Objetivos CAS-005

- **2.1** *Given a scenario, analyze requirements to design resilient systems.* — Dado un escenario, analiza requisitos para diseñar sistemas resilientes.
- **2.2** *Given a scenario, implement security in the early stages of the systems life cycle and throughout subsequent stages.* — Dado un escenario, implementa seguridad desde las primeras etapas del ciclo de vida y en todas las siguientes.
- **2.3** *Given a scenario, integrate appropriate controls in the design of a secure architecture.* — Dado un escenario, integra los controles apropiados en el diseño de una arquitectura segura.

## Plan de estudio

| Sesión | Qué hacer | Duración |
|---|---|---|
| 1 | Teoría §0–§4: fundamentos, cómo razonar la colocación, firewalls, IDS/IPS (tap vs SPAN, fail-open vs fail-closed) y proxies. Estudia los diagramas de arquitectura de referencia, IDS/IPS y forward vs reverse proxy | 90 min |
| 2 | Teoría §5–§9: WAF, API gateway, CDN, VPN, NAC, escáneres y collectors. Para cada pieza, escribe en una línea qué ve, qué decide y qué pasa si falla | 90 min |
| 3 | Teoría §10–§12: load balancing, recoverability, escalado, persistencia, interoperabilidad y geografía. Haz a mano el quiz de disponibilidad (99,9% en paralelo) | 75 min |
| 4 | Teoría §13–§18: requisitos, SAST/DAST/IAST/RASP, SCA/SBOM/VEX, CI/CD, supply chain, hardware assurance y EOL. Después, [práctica 2.2](../evaluaciones/practica.html?obj=2.2) | 120 min |
| 5 | Teoría §19–§25: superficie de ataque, detección, clasificación, DLP, híbrido, terceros, efectividad y tabla de decisiones. Después, [práctica 2.1](../evaluaciones/practica.html?obj=2.1) y [práctica 2.3](../evaluaciones/practica.html?obj=2.3) | 120 min |
| 6 | [Lab 19 — Design the secure architecture](../labs/lab-19-architecture-placement/index.html) completo, leyendo los artefactos antes que las opciones | 60 min |
| 7 | Repaso: resumen en inglés en voz alta, glosario y rehacer las preguntas falladas | 45 min |

## Materiales

- Teoría: [teoria.md](teoria.md) (8 diagramas, glosario de 60 términos y tabla de decisiones en §25)
- Lab: [Lab 19 — Design the secure architecture](../labs/lab-19-architecture-placement/index.html) (13 pasos: match, single, multi, order e input)
- Preguntas: [Practica 2.1](../evaluaciones/practica.html?obj=2.1) · [Practica 2.2](../evaluaciones/practica.html?obj=2.2) · [Practica 2.3](../evaluaciones/practica.html?obj=2.3) (15 preguntas por objetivo)
- Repaso: [glosario de la semana](teoria.md#glosario) y [resumen en inglés](teoria.md#resumen-en)

## Autoevaluación

> [!QUIZ] El escenario dice "must not introduce latency or a single point of failure" y "detect lateral movement". ¿Qué pones y dónde?
> Un **IDS** fuera de banda, alimentado por un **network tap** en los enlaces **east-west** del core. No pones nada inline, porque un IPS añadiría latencia y un SPOF.

> [!QUIZ] ¿Cuándo eliges fail-open y cuándo fail-closed para un IPS?
> Eliges **fail-open** cuando mandan la disponibilidad y la safety (un hospital, un entorno OT), y en ese caso activas una alerta inmediata. Eliges **fail-closed** cuando manda la confidencialidad (una zona de pagos), y pones el IPS en **HA** para que un fallo no signifique una caída del servicio.

> [!QUIZ] ¿Qué diferencia hay entre un forward proxy y un reverse proxy?
> La diferencia está en a quién representan. El forward proxy representa a los **clientes**: controla y registra su salida a Internet. El reverse proxy representa a los **servidores**: termina TLS, oculta el backend y reparte la carga.

> [!QUIZ] Un SAST da 400 hallazgos y QA ya ejecuta pruebas automatizadas en cada build. ¿Qué añades para priorizar los explotables? ¿Y para proteger producción mientras se corrige?
> Añades **IAST** durante las pruebas de QA, que confirma cada hallazgo con la línea de código y la petición que lo provoca. Para proteger producción mientras se corrige, usas **RASP** (o un virtual patch en el WAF) como control compensatorio.

> [!QUIZ] Sale una CVE crítica en una librería muy usada. ¿Qué haces primero?
> Consultas el **SBOM** de tus productos y de los de terceros para saber cuáles contienen esa librería. Después revisas los **VEX** de los proveedores y priorizas la remediación.

> [!QUIZ] ¿Por qué una DLP de red conectada a un tap no detecta subidas a la nube personal?
> Porque el tráfico va cifrado y el tap solo ve datos ilegibles. Hace falta **TLS inspection** en el forward proxy (que entrega el contenido a la DLP por ICAP) o una **DLP de endpoint**.

## Checklist

- [ ] He leído la teoría y entiendo los 8 diagramas (sabría dibujar la arquitectura de referencia de memoria)
- [ ] Para cada componente de 2.1 sé decir qué ve, qué decide, dónde va y qué pasa si falla
- [ ] He completado el Lab 19 con ≥ 85 %
- [ ] He hecho la práctica de 2.1, 2.2 y 2.3 con ≥ 80 %
- [ ] He anotado en mi error log 10 términos nuevos del glosario, cada uno con su frase de ejemplo en inglés
