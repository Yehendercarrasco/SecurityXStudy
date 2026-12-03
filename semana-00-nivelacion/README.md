# Semana 00 — Nivelación: lo que SecurityX da por sabido (Prerequisite refresh)

> [!KEY] Esta semana
> SecurityX es un examen de nivel experto y **no vuelve a explicar lo básico**: da por hecho que ya sabes qué es una VLAN, qué significa un evento 4625, qué es un security group o qué son las *rules of engagement*. CompTIA recomienda llegar con el nivel de **cinco certificaciones previas** (o un conocimiento equivalente), y esta semana te da un **módulo exprés por cada una**, centrado solo en lo que SecurityX usa después.
>
> **No son cursos completos ni sustituyen a esas certificaciones.** Son un atajo para que ninguna semana del curso se te atasque por falta de base. Calcula entre ~1 h (si el diagnóstico sale bien y solo repasas) y ~10 h (si haces los cinco módulos completos, con sus preguntas).

## Cómo usar esta semana

1. Haz el **[diagnóstico de nivelación](../evaluaciones/nivelacion-diagnostico.html)**: 25 preguntas, 5 por certificación, unos 40 min.
2. Mira tu **% por bloque** en el resultado:
   - **Menos de 70 %:** estudia ese módulo completo.
   - **70 % o más:** léelo en diagonal (recuadros **EXAM** y tablas) y pulsa **✓ Completar**. Si aciertas 3/3, queda en verde y sigues.
3. Durante el curso, los recuadros **Repaso exprés** de cada semana te llevan a la sección exacta del módulo que necesitas. Así puedes volver a la base justo cuando la echas en falta, sin repetir la semana 00 entera.

> [!TIP] Orden recomendado
> **Network+ → Security+ → Cloud+ → CySA+ → PenTest+.** Cada módulo se apoya en el anterior: sin red no hay seguridad, sin seguridad no hay cloud segura, y el SOC (CySA+) y el pentest se leen mejor cuando ya conoces los controles.

## Los cinco módulos

| Módulo | Base oficial | Qué te llevas | Lo usarás en | Tiempo |
|---|---|---|---|---|
| [Network+ exprés](teoria-network-plus.md) | Network+ **N10-009** | OSI, subnetting, puertos, DNS/DHCP/NTP, VLAN, routing y ACL, wireless, VPN, troubleshooting | Semanas 04, 06, 08, 11 | ~2 h 25 min |
| [Security+ exprés](teoria-security-plus.md) | Security+ **SY0-801** (V8) | Controles, amenazas y malware, mitigaciones, arquitectura, IAM, operaciones, gobierno y riesgo | Semanas 02, 03, 04, 05, 07, 11, 12 | ~1 h 40 min |
| [Cloud+ exprés](teoria-cloud-plus.md) | Cloud+ **CV0-004** | IaaS/PaaS/SaaS, virtualización y contenedores, almacenamiento, VPC, IAM cloud, IaC y CI/CD, operaciones | Semanas 04, 06, 09 | ~1 h 50 min |
| [CySA+ exprés](teoria-cysa-plus.md) | CySA+ **CS0-004** (V4) | SOC, lectura de logs, SIEM/SOAR, IoC e inteligencia, hunting, vulnerabilidades, respuesta a incidentes | Semanas 09, 11, 12 | ~1 h 45 min |
| [PenTest+ exprés](teoria-pentest-plus.md) | PenTest+ **PT0-003** | Engagement y RoE, tipos de prueba, ciclo de ataque visto por el defensor, informe y purple team | Semanas 03, 04, 07, 11, 12 | ~1 h 25 min |

El módulo de PenTest+ tiene **enfoque defensivo**: cómo se contrata, se acota y se lee una prueba de penetración, y qué señales deja cada fase de un ataque para detectarla y cortarla. Es lo que pide SecurityX a un arquitecto de seguridad.

## Versiones verificadas (diciembre de 2026)

| Certificación | Examen vigente | Lanzamiento | Dominios oficiales (peso) |
|---|---|---|---|
| Network+ | N10-009 | junio 2024 | Networking Concepts 23 % · Network Implementation 20 % · Network Operations 19 % · Network Security 14 % · Network Troubleshooting 24 % |
| Security+ | SY0-801 (V8) | 17-nov-2026 · la V7 (SY0-701) se retira el 11-jun-2027 | General Security Concepts 16 % · Threats, Vulnerabilities and Attacks 24 % · Security Architecture 19 % · Security Operations 27 % · Security Program Management and Oversight 14 % |
| CySA+ | CS0-004 (V4) | 23-jun-2026 | Security Operations 34 % · Vulnerability Management 26 % · Incident Response and Management 24 % · Reporting and Communication 16 % |
| Cloud+ | CV0-004 | septiembre 2024 | Cloud Architecture 23 % · Deployment 19 % · Operations 17 % · Security 19 % · DevOps Fundamentals 10 % · Troubleshooting 12 % |
| PenTest+ | PT0-003 | diciembre 2024 | Engagement Management 13 % · Reconnaissance and Enumeration 21 % · Vulnerability Discovery and Analysis 17 % · Attacks and Exploits 35 % · Post-exploitation and Lateral Movement 14 % |

Cada módulo termina con una tabla **Cobertura** que indica qué partes de su certificación se cubren aquí y cuáles se omiten a propósito por no aportar a SecurityX.

## Qué va en cada sitio

La base se reparte en dos capas para no duplicar contenido:

- **Dentro de cada semana de SecurityX**, la sección **«0. Fundamentos previos»** resume en pocas líneas lo mínimo para arrancar el tema. Su recuadro **Repaso exprés** enlaza a la sección exacta de un módulo de esta semana.
- **En estos módulos** va lo que no cabe en un resumen de dos líneas: subnetting resuelto paso a paso, la tabla de puertos, cómo se lee un log de Windows, cómo se monta una VPC o cómo se acota un pentest.

## Materiales

- Diagnóstico: [diagnóstico de nivelación](../evaluaciones/nivelacion-diagnostico.html) (25 preguntas, % por certificación)
- Teoría: los cinco módulos de la tabla anterior, cada uno con diagramas propios, recuadros EXAM en inglés, un QUIZ por sección, resumen en inglés y glosario
- Vocabulario: [flashcards de nivelación](../flashcards/flashcards-vocabulario.html?w=p-net,p-sec,p-cloud,p-cysa,p-pt) y [glosario buscable](../glosario.html)
- Siguiente paso: [Semana 01 — Fundamentos y diagnóstico](../semana-01-fundamentos/README.md)

## Checklist

- [ ] Diagnóstico de nivelación hecho y % por bloque anotado
- [ ] Módulos con menos de 70 % estudiados completos
- [ ] Módulos con 70 % o más repasados en diagonal y completados
- [ ] Puertos y protocolos seguros sabidos de memoria (Network+ exprés)
- [ ] Categorías y tipos de control sabidos sin mirar (Security+ exprés)
