# Lab 13 — Governing an AI assistant rollout

> [!KEY] En una frase
> Revisas el plan de despliegue de Atlas, un asistente de IA (ficticio) con acceso a tickets, correo y base de conocimiento en una aseguradora: recortas permisos excesivos, aplicas DLP a lo que se envía al modelo, proteges el pipeline de RAG, exiges recuperación con permisos y controles de salida, defines política y disclosure, ordenas los guardrails e investigas la primera alerta. **Duración:** ~45 min · **Objetivo CAS-005:** 1.5.

## Qué practicas

- Contrastar permisos con casos de uso aprobados y reducir la **excessive agency** (**access/permissions**, least privilege, permisos delegados).
- Aplicar **DLP** a los prompts y al contexto antes de que lleguen al proveedor del modelo, junto con condiciones contractuales.
- Proteger la ingesta de RAG frente a **training data poisoning** y **AI pipeline injections**.
- Corregir la **sensitive information disclosure from the model** con *permission-aware retrieval*.
- Evitar el **insecure output handling** con validación de esquema, codificación y allowlist de acciones.
- Definir la **AI use policy**, la **disclosure of AI usage** y la aprobación humana; ordenar las capas de **guardrails**.
- Reconocer en los logs un intento de **indirect prompt injection** y decidir la primera respuesta.

## Formato

10 pasos con artefactos (configuración YAML del asistente, casos de uso aprobados, informe de DLP, job de ingesta, traza de recuperación, contrato de respuesta JSON, alerta de monitorización) y cinco tipos de tarea: selección única, selección múltiple, respuesta corta, emparejar y ordenar. Enunciados en inglés, como en el examen; pistas y explicaciones en español.

## Conceptos previos

- [Gobierno de la IA: legal, privacidad y ética](../../semana-03-grc-threat/teoria.md#ia-gobierno)
- [Threats to the model](../../semana-03-grc-threat/teoria.md#amenazas-modelo)
- [AI-enabled attacks](../../semana-03-grc-threat/teoria.md#ataques-ia)
- [Risks of AI usage](../../semana-03-grc-threat/teoria.md#riesgos-uso)
- [AI-enabled assistants y digital workers](../../semana-03-grc-threat/teoria.md#asistentes)

## Abrir el lab

[Lab 13 — Governing an AI assistant rollout](index.html)
