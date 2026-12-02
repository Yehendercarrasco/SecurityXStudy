# Semana 03 — Threat modeling y adopción segura de IA (Threat modeling & AI adoption challenges)

> [!KEY] Esta semana
> Aprenderás a hacer threat modeling como disciplina de diseño: perfilar actores, determinar la superficie de ataque, dibujar un DFD con trust boundaries, aplicar STRIDE, usar ATT&CK, CAPEC, Kill Chain y Diamond Model como herramientas del defensor y priorizar con attack trees. Después, los desafíos de adoptar IA: gobierno y privacidad, amenazas al modelo, ataques potenciados por IA, riesgos de uso y cómo gobernar un asistente con permisos, guardrails, DLP y transparencia. Cierra el dominio 1 (20 % del examen). Tiempo estimado: ~9 h.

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
> *What are we working on? What can go wrong? What are we going to do about it? Did we do a good enough job?* Es decir: alcance y DFD, identificación de amenazas, respuesta (controles o decisión de riesgo) y validación.

> [!QUIZ] ¿Qué categorías STRIDE aplicas a un data flow y cuáles a una external entity?
> **Data flow:** Tampering, Information disclosure y Denial of service. **External entity:** Spoofing y Repudiation. Un process recibe las seis; un data store, T, I, D (y R si es un log).

> [!QUIZ] ¿Para qué usarías ATT&CK y para qué CAPEC?
> **ATT&CK**, para operación: mapear detecciones a técnicas reales y encontrar brechas (*gap analysis*). **CAPEC**, para desarrollo: patrones de ataque ligados a CWE con los que escribir abuse cases y pruebas.

> [!QUIZ] En un attack tree, ¿cómo se propaga el coste en un nodo OR y en uno AND?
> **OR → el mínimo** de sus hijos (al atacante le basta la rama más barata). **AND → la suma** (necesita todos los pasos). La raíz marca el camino crítico; tras cada control, se recalcula.

> [!QUIZ] Un asistente de IA resume correos externos y puede enviar respuestas. ¿Qué control limita MEJOR el impacto de una prompt injection indirecta?
> **Least privilege y aprobación humana**: que solo cree borradores y que una persona apruebe el envío. Una instrucción en el system prompt es texto contra texto, no un control.

> [!QUIZ] ¿Qué diferencia hay entre model theft y model inversion?
> En **model theft** se llevan el modelo (los pesos, o una réplica a base de consultas). En **model inversion** se llevan los **datos** que el modelo aprendió, reconstruidos a partir de sus salidas.

> [!QUIZ] Una videollamada del «CFO» pide una transferencia urgente y confidencial. ¿Qué controles la frenan?
> **Out-of-band verification** (devolver la llamada a un número del directorio corporativo) y **doble autorización** por encima de un umbral. Ver la cara o reconocer la voz ya no prueba la identidad.

## Checklist

- [ ] Teoría leída y los 5 diagramas entendidos (sabrías redibujar el DFD con STRIDE per element)
- [ ] Lab 01 completado con ≥ 85 %
- [ ] Lab 13 completado con ≥ 85 %
- [ ] Práctica de 1.4 y 1.5 con ≥ 80 %
- [ ] Evaluación del dominio 1 con ≥ 75 %
- [ ] Resumen en inglés leído en voz alta sin traducir
- [ ] 10 términos nuevos del glosario en tu error log, con su frase de ejemplo
