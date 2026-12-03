# Semana 03 — Threat modeling y adopción segura de IA (Threat modeling & AI adoption challenges)

> [!KEY] Esta semana
> En la primera mitad aprendes a hacer threat modeling como una disciplina de diseño: perfilas a los actores, determinas la superficie de ataque, dibujas un DFD con trust boundaries, aplicas STRIDE, usas ATT&CK, CAPEC, Kill Chain y Diamond Model como herramientas del defensor y priorizas con attack trees. En la segunda mitad pasas a los desafíos de adoptar IA: gobierno y privacidad, amenazas al modelo, ataques potenciados por IA, riesgos de uso y cómo gobernar un asistente con permisos, guardrails, DLP y transparencia. Con esta semana cierras el dominio 1 (20 % del examen). Calcula unas 9 h.

> [!TIP] Repaso exprés
> ¿Te falta base para esta semana? La tienes resumida en la [Semana 00 · Nivelación](../semana-00-nivelacion/README.md): [Security+ · actores, vectores e ingeniería social](../semana-00-nivelacion/teoria-security-plus.md#sp-amenazas) · [PenTest+ · el ciclo de ataque visto por el defensor](../semana-00-nivelacion/teoria-pentest-plus.md#pt-fases) · [CySA+ · IoC, inteligencia y frameworks](../semana-00-nivelacion/teoria-cysa-plus.md#cy-ioc).

## Objetivos CAS-005

- **1.4** *Given a scenario, perform threat-modeling activities.* — Dado un escenario, realiza actividades de modelado de amenazas.
- **1.5** *Summarize the information security challenges associated with artificial intelligence (AI) adoption.* — Resume los desafíos de seguridad asociados a la adopción de inteligencia artificial.

## Plan de estudio

| Sesión | Qué hacer | Duración |
|---|---|---|
| 1 | Teoría §0–§2: el proceso, sistema existente vs en diseño, actor characteristics | 75 min |
| 2 | Teoría §3–§4.1: attack surface determination, DFD, trust boundaries y STRIDE (diagrama DFD) | 75 min |
| 3 | Teoría §4.2–§5: CAPEC, ATT&CK, Kill Chain, Diamond Model, OWASP, abuse cases, antipatterns y attack trees | 90 min |
| 4 | [Lab 01 — Threat model a payment API](../labs/lab-01-threat-model/index.html) | 50 min |
| 5 | Teoría §6–§8: gobierno de la IA, threats to the model, AI-enabled attacks (diagrama de capas LLM) | 75 min |
| 6 | Teoría §9–§11 + resumen en inglés + glosario (lee los ejemplos en voz alta) | 60 min |
| 7 | [Lab 13 — Governing an AI assistant rollout](../labs/lab-13-ai-security/index.html) | 45 min |
| 8 | Práctica de 1.4 y 1.5 + [Evaluación del dominio 1](../evaluaciones/eval-dominio-1.html) | 70 min |

## Materiales

- Teoría: [teoria.md](teoria.md) (5 diagramas, tabla de decisiones y glosario de 55 términos)
- Labs: [Lab 01 — Threat model a payment API](../labs/lab-01-threat-model/index.html) · [Lab 13 — Governing an AI assistant rollout](../labs/lab-13-ai-security/index.html)
- Preguntas: [Práctica 1.4](../evaluaciones/practica.html?obj=1.4) · [Práctica 1.5](../evaluaciones/practica.html?obj=1.5) · [Evaluación del dominio 1](../evaluaciones/eval-dominio-1.html)
- Repaso: [cheatsheet de threat modeling](../cheatsheets/cs-threat-modeling.md) · [flashcards de frameworks](../flashcards/flashcards-frameworks.html) · [flashcards de Exam English](../flashcards/flashcards-exam-english.html)

## Autoevaluación

> [!QUIZ] ¿Qué cuatro preguntas guían cualquier threat model?
> *What are we working on? What can go wrong? What are we going to do about it? Did we do a good enough job?* Es decir: alcance y DFD, identificación de amenazas, respuesta (con controles o con una decisión de riesgo) y validación.

> [!QUIZ] ¿Qué categorías STRIDE aplicas a un data flow y cuáles a una external entity?
> A un **data flow** le aplicas Tampering, Information disclosure y Denial of service. A una **external entity**, Spoofing y Repudiation. Un process recibe las seis categorías, y un data store recibe T, I y D (y también R si es un log).

> [!QUIZ] ¿Para qué usarías ATT&CK y para qué CAPEC?
> **ATT&CK** sirve para la operación: mapeas tus detecciones a técnicas reales y encuentras brechas (*gap analysis*). **CAPEC** sirve para el desarrollo: ofrece patrones de ataque ligados a CWE con los que escribes abuse cases y pruebas.

> [!QUIZ] En un attack tree, ¿cómo se propaga el coste en un nodo OR y en uno AND?
> En un nodo **OR** el coste es **el mínimo** de sus hijos, porque al atacante le basta la rama más barata. En un nodo **AND** es **la suma**, porque necesita completar todos los pasos. La raíz marca el camino crítico, y después de añadir cada control se recalcula.

> [!QUIZ] Un asistente de IA resume correos externos y puede enviar respuestas. ¿Qué control limita MEJOR el impacto de una prompt injection indirecta?
> **Least privilege y aprobación humana**: el asistente solo debe crear borradores y una persona aprueba el envío. Una instrucción en el system prompt no es un control real, porque es texto contra texto.

> [!QUIZ] ¿Qué diferencia hay entre model theft y model inversion?
> En **model theft** el atacante se lleva el modelo, ya sean los pesos o una réplica construida a base de consultas. En **model inversion** se lleva los **datos** con los que se entrenó el modelo, reconstruidos a partir de sus salidas.

> [!QUIZ] Una videollamada del «CFO» pide una transferencia urgente y confidencial. ¿Qué controles la frenan?
> La **out-of-band verification** (devolver la llamada a un número del directorio corporativo) y la **doble autorización** por encima de un umbral. Ver una cara o reconocer una voz ya no prueba la identidad.

## Checklist

- [ ] Has leído la teoría y entiendes los 5 diagramas (sabrías redibujar el DFD con STRIDE per element)
- [ ] Has completado el Lab 01 con ≥ 85 %
- [ ] Has completado el Lab 13 con ≥ 85 %
- [ ] Has hecho la práctica de 1.4 y 1.5 con ≥ 80 %
- [ ] Has sacado ≥ 75 % en la evaluación del dominio 1
- [ ] Has leído el resumen en inglés en voz alta, sin traducirlo
- [ ] Has anotado en tu error log 10 términos nuevos del glosario, cada uno con su frase de ejemplo
