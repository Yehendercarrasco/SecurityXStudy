# Lab 13 — Governing an AI assistant rollout

> [!KEY] En una frase
> Una aseguradora (ficticia) va a desplegar Atlas, un asistente de IA con acceso a tickets, correo y base de conocimiento. Un asistente así actúa con los permisos de quien lo usa, y eso significa que un correo malicioso puede darle órdenes sin que ningún humano lo note. El examen incluye ya este escenario, y lo que se pide es gobierno: permisos, datos, controles y respuesta. Al terminar sabrás recortar permisos excesivos, aplicar DLP a lo que se envía al modelo, proteger el pipeline de RAG, exigir recuperación con permisos y controles de salida, definir política y disclosure, ordenar los guardrails e investigar la primera alerta. **Duración:** ~45 min · **Objetivo CAS-005:** 1.5.

## Qué practicas

- Contrastarás permisos con casos de uso aprobados y reducirás la **excessive agency**: **access/permissions**, least privilege y permisos delegados.
- Aplicarás **DLP** a los prompts y al contexto antes de que lleguen al proveedor del modelo, junto con condiciones contractuales.
- Protegerás la ingesta de RAG frente a **training data poisoning** y **AI pipeline injections**.
- Corregirás la **sensitive information disclosure from the model** con *permission-aware retrieval*.
- Evitarás el **insecure output handling** con validación de esquema, codificación y allowlist de acciones.
- Definirás la **AI use policy**, la **disclosure of AI usage** y la aprobación humana, y ordenarás las capas de **guardrails**.
- Reconocerás en los logs un intento de **indirect prompt injection** y decidirás la primera respuesta.

## Formato

El lab tiene 10 pasos con artefactos: la configuración YAML del asistente, los casos de uso aprobados, un informe de DLP, un job de ingesta, una traza de recuperación, un contrato de respuesta JSON y una alerta de monitorización. Hay cinco tipos de tarea: selección única, selección múltiple, respuesta corta, emparejar y ordenar. Los enunciados están en inglés, como en el examen, y las pistas y explicaciones en español.

## Conceptos previos

Estos apartados de la semana 3 te dan el vocabulario de riesgos y gobierno de la IA.

- [Gobierno de la IA: legal, privacidad y ética](../../semana-03-grc-threat/teoria.md#ia-gobierno)
- [Threats to the model](../../semana-03-grc-threat/teoria.md#amenazas-modelo)
- [AI-enabled attacks](../../semana-03-grc-threat/teoria.md#ataques-ia)
- [Risks of AI usage](../../semana-03-grc-threat/teoria.md#riesgos-uso)
- [AI-enabled assistants y digital workers](../../semana-03-grc-threat/teoria.md#asistentes)

## Abrir el lab

[Lab 13 — Governing an AI assistant rollout](index.html)
