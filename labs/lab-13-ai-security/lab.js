// labs/lab-13-ai-security/lab.js — Gobierno y controles del despliegue de un asistente de IA (1.5)
LabEngine.init({
  id: "lab-13",
  title: "Lab 13 — Governing an AI assistant rollout",
  subtitle_es: "Revisar el despliegue de un asistente de IA con acceso a tickets, correo y base de conocimiento: permisos, DLP, RAG, salida, política y guardrails",
  objectives: ["1.5"],
  minutes: 45,
  scenario:
    "<p><strong>Meridian Mutual</strong> is a fictitious insurance company with 2,400 employees. The operations team wants to roll out <strong>Atlas</strong>, an AI assistant built on a third-party LLM API, to 600 claims and support agents. Atlas will summarize customer emails, search the internal knowledge base through retrieval-augmented generation (RAG), propose replies and update service tickets.</p>" +
    "<p>The CIO wants the pilot live in six weeks. As the security architect, you must review the rollout plan, reduce its risk without destroying its value and present the controls to the AI governance committee.</p>",
  scenario_es:
    "<p>Meridian Mutual (aseguradora ficticia) quiere desplegar Atlas, un asistente sobre una API de LLM de terceros, para 600 agentes: resumirá correos de clientes, buscará en la base de conocimiento con RAG, propondrá respuestas y actualizará tickets. Revisas el plan como arquitecto de seguridad y presentas los controles al comité de gobierno de IA.</p>",
  skills: [
    "Contrastar los permisos de un asistente con los casos de uso aprobados (least privilege)",
    "Reducir la excessive agency con permisos delegados y aprobación humana",
    "Aplicar DLP a los datos que se envían al proveedor del modelo",
    "Proteger el pipeline de ingesta de RAG frente a poisoning e inyecciones",
    "Exigir permission-aware retrieval y controles de salida antes de mostrar o ejecutar",
    "Definir política de uso, disclosure y el orden de las capas de guardrails",
    "Reconocer un intento de prompt injection indirecta en los logs y responder"
  ],
  steps: [
    {
      title: "Compare permissions with the approved use cases",
      body: "<p>The vendor's integration team proposed the configuration below. The AI governance committee approved only the use cases in the second artifact.</p>",
      body_es: "<p>Cuenta qué permisos no necesita ningún caso de uso aprobado.</p>",
      artifact: [
        {
          title: "atlas-rollout.yaml (proposed by the vendor)",
          lang: "yaml",
          content:
            "assistant: atlas\n" +
            "model_api: https://api.llm-vendor.example/v1     # third-party LLM\n" +
            "identity:\n" +
            "  type: service_principal        # application permissions, tenant-wide\n" +
            "permissions:\n" +
            "  - mail.read.all_mailboxes\n" +
            "  - mail.send.as_any_user\n" +
            "  - tickets.read\n" +
            "  - tickets.update\n" +
            "  - tickets.delete\n" +
            "  - kb.read.all_spaces           # includes HR, Legal, Executive\n" +
            "  - files.readwrite.all_sites\n" +
            "  - calendar.read.all_users\n" +
            "  - code_interpreter.execute\n" +
            "human_approval: none\n" +
            "logging:\n" +
            "  prompts: false\n" +
            "  tool_calls: false"
        },
        {
          title: "Approved use cases (AI governance committee, v1)",
          lang: "text",
          content:
            "UC1  Summarize customer emails in the agent's own mailbox\n" +
            "UC2  Search the knowledge base for procedures the agent is allowed to read\n" +
            "UC3  Read the agent's assigned tickets and update their status after the agent confirms\n" +
            "UC4  Draft an email reply that the agent reviews and sends"
        }
      ],
      task: {
        type: "input",
        stem: "How many of the nine proposed permissions are not needed by ANY approved use case? Count a permission as needed if a use case requires a narrower version of it.",
        stem_es: "¿Cuántos de los nueve permisos propuestos no los necesita NINGÚN caso de uso aprobado? Cuenta un permiso como necesario si algún caso de uso requiere una versión más limitada de él.",
        accept: ["5"],
        normalize: "number",
        placeholder: "Número de permisos",
        hint: "Recorre cada permiso y busca un caso de uso que lo necesite, aunque sea en una versión más limitada (por ejemplo, solo el buzón propio).",
        explanation: "Sobran cinco: mail.send.as_any_user (UC4 solo redacta; envía el agente), tickets.delete, files.readwrite.all_sites, calendar.read.all_users y code_interpreter.execute. Otros cuatro se necesitan con alcance reducido: correo (solo el buzón propio), tickets.read y tickets.update (solo los tickets asignados, y la actualización con confirmación) y la base de conocimiento (solo lo que el agente puede leer)."
      },
      debrief:
        "<p>Cada permiso de un asistente debe justificarse con un caso de uso aprobado: es <strong>least privilege</strong> aplicado a una identidad que se controla con lenguaje natural. Más de la mitad de lo propuesto no sirve a ningún caso de uso: es <strong>excessive agency</strong> pura y radio de impacto si el asistente es manipulado.</p>"
    },
    {
      title: "Reduce excessive permissions",
      body: "<p>You now propose the changes to the configuration.</p>",
      body_es: "<p>Elige los cambios que reducen lo que Atlas puede hacer.</p>",
      task: {
        type: "multi",
        stem: "Which changes BEST apply least privilege to Atlas?",
        stem_es: "¿Qué cambios aplican MEJOR el mínimo privilegio a Atlas?",
        choices: [
          "Use delegated permissions so that Atlas acts with the signed-in agent's own rights",
          "Remove the five unused permissions and scope the rest to the agent's own data",
          "Allow ticket status updates only after the agent confirms each one",
          "Keep the service principal but store its secret in a hardware security module",
          "Give Atlas the same permissions as the most senior claims supervisor",
          "Add a rule to the system prompt that forbids Atlas from deleting tickets"
        ],
        answer: [0, 1, 2],
        rationale: [
          "Con permisos delegados el asistente nunca puede ver ni hacer más que el usuario al que sirve (**privilege separation**), algo clave también frente a la inyección de prompts.",
          "Quitar lo que no sirve a ningún caso de uso y reducir el alcance (buzón propio, espacios permitidos, tickets asignados) es least privilege.",
          "La confirmación del agente añade **human-in-the-loop** a la única acción de escritura que queda.",
          "Proteger el secreto reduce el robo de la credencial, pero los permisos de todo el tenant siguen intactos.",
          "Copiar los permisos del perfil más alto maximiza el radio de impacto.",
          "El prompt no es un control de acceso: el permiso tickets.delete seguiría existiendo."
        ],
        hint: "Busca cambios que reduzcan lo que Atlas PUEDE hacer, no lo que se le PIDE que haga.",
        explanation: "Least privilege para asistentes: identidad delegada, permisos mínimos y acotados al caso de uso, y aprobación humana para las acciones de escritura."
      },
      debrief:
        "<p>Un asistente con identidad de aplicación y alcance de tenant es una cuenta de servicio superprivilegiada controlable con texto. Con permisos delegados, cualquier abuso queda limitado a lo que ya podía hacer el agente y queda registrado con su identidad.</p>"
    },
    {
      title: "Protect sensitive data sent to the model",
      body: "<p>During the pilot, the DLP system ran in monitor mode on the traffic between Atlas and the LLM API.</p>",
      body_es: "<p>Elige cómo evitar que lleguen datos regulados al proveedor del modelo.</p>",
      artifact: {
        title: "DLP monitor — Atlas to api.llm-vendor.example (7 days)",
        lang: "text",
        content:
          "policy                          matches   typical source\n" +
          "Policy numbers                    4,812   claim summaries\n" +
          "Health information (claims)         937   injury descriptions in customer emails\n" +
          "National ID numbers                 214   scanned forms pasted by agents\n" +
          "Bank account numbers                 88   refund requests\n" +
          "Payment card numbers                 41   customers quoting card numbers in emails\n\n" +
          "Vendor contract: zero data retention = NOT CONFIGURED (default: 30-day retention)"
      },
      task: {
        type: "single",
        stem: "Which control BEST reduces the disclosure of sensitive information to the model provider while keeping Atlas useful?",
        stem_es: "¿Qué control reduce MEJOR la revelación de información sensible al proveedor del modelo sin inutilizar a Atlas?",
        choices: [
          "Rely on TLS 1.3 between Atlas and the provider to protect the prompts",
          "Redact regulated data with inline DLP before each API call and enable zero retention",
          "Ask agents during training not to paste sensitive data into Atlas",
          "Block Atlas from processing any email that contains a sequence of more than six digits in a row"
        ],
        answer: 1,
        rationale: [
          "TLS protege el tránsito, pero el proveedor recibe los datos en claro y, con la retención por defecto, los guarda 30 días.",
          "El DLP en línea elimina o tokeniza los datos regulados antes de que salgan, y el contrato (retención cero, sin entrenamiento con tus datos) cubre lo que quede: control técnico + contractual.",
          "La formación es necesaria pero insuficiente: muchos datos llegan en los correos de los clientes, no en lo que pegan los agentes.",
          "Un bloqueo tan burdo inutiliza el asistente (las pólizas tienen muchos dígitos) y no detecta datos sin dígitos, como los de salud."
        ],
        hint: "La mayoría de los datos sensibles llega en los correos de los clientes: necesitas un control que actúe en cada llamada a la API.",
        explanation: "**Sensitive information disclosure to the model**: DLP sobre prompts y contexto recuperado (redacción o tokenización) más condiciones contractuales con el proveedor."
      },
      debrief:
        "<p>La última línea del artefacto es un hallazgo de <strong>third-party risk</strong>: por defecto, el proveedor retiene 30 días. Se corrige en el contrato y en la configuración. Para salud o tarjetas, valora además si el caso de uso los necesita (minimización) y si el proveedor cumple los requisitos aplicables, como PCI DSS para datos de tarjeta.</p>"
    },
    {
      title: "Secure the RAG ingestion pipeline",
      body: "<p>The knowledge base is rebuilt every hour. You review the ingestion job.</p>",
      body_es: "<p>Elige cómo proteger el pipeline que alimenta la base de conocimiento.</p>",
      artifact: {
        title: "kb-ingest job (current configuration)",
        lang: "yaml",
        content:
          "schedule: hourly\n" +
          "sources:\n" +
          "  - confluence://claims-procedures      owner: claims-ops   review: yes\n" +
          "  - confluence://hr-policies             owner: hr           review: yes\n" +
          "  - sharepoint://partner-portal          owner: none         review: no   # 120 external partners can edit\n" +
          "  - web://public-forum.example/insurance owner: none         review: no\n" +
          "pipeline:\n" +
          "  content_scan: disabled\n" +
          "  provenance_metadata: none\n" +
          "  index_versioning: overwrite_in_place\n" +
          "  ingestion_identity: svc-kb-ingest (read all spaces)"
      },
      task: {
        type: "single",
        stem: "Which change BEST protects the RAG pipeline against poisoned or injected content?",
        stem_es: "¿Qué cambio protege MEJOR el pipeline de RAG frente a contenido envenenado o inyectado?",
        choices: [
          "Increase the number of chunks retrieved per question so that one bad page has less weight",
          "Limit ingestion to owned, reviewed sources, scan new content and keep versioned indexes",
          "Fine-tune the LLM on the knowledge base every week so that it learns the correct procedures",
          "Apply a per-user rate limit of 30 questions per hour to the assistant"
        ],
        answer: 1,
        rationale: [
          "Más fragmentos no dan integridad: el contenido manipulado sigue entrando en el contexto.",
          "Fuentes con dueño y revisión, escaneo del contenido nuevo, procedencia por documento e índices versionados para poder revertir: así se protege un pipeline de RAG.",
          "Entrenar con datos sin controlar graba el problema dentro del modelo.",
          "El rate limiting no impide que un documento envenenado llegue a todas las respuestas."
        ],
        hint: "¿Quién puede escribir en cada fuente, y podrías volver a la versión de ayer?",
        explanation: "**Training data poisoning** y **AI pipeline injections** se previenen en la ingesta: fuentes curadas, control de acceso, escaneo, **data provenance** y versionado."
      },
      debrief:
        "<p>Las dos fuentes sin dueño (un portal que editan 120 externos y un foro público) son la entrada tanto del <em>poisoning</em> como de la <strong>indirect prompt injection</strong>: todo texto indexado acaba en el contexto del modelo. Si una fuente externa es imprescindible, va a un índice separado, marcada como no confiable y sin acceso a herramientas.</p>"
    },
    {
      title: "Stop disclosure from the model",
      body: "<p>During user acceptance testing, a claims agent asked Atlas about colleagues in their team.</p>",
      body_es: "<p>Analiza la traza de recuperación y elige la corrección.</p>",
      artifact: {
        title: "Atlas UAT transcript (excerpt) and retrieval trace",
        lang: "text",
        content:
          "user:      m.ortega (Claims, Level 1)\n" +
          "question:  summary of the open disciplinary cases in my team\n" +
          "retrieved: hr-policies/case-2026-014.docx   acl: HR-Investigations\n" +
          "retrieved: hr-policies/case-2026-019.docx   acl: HR-Investigations\n" +
          "answer:    two open cases summarized, with employee names and details\n" +
          "note:      m.ortega is NOT a member of HR-Investigations"
      },
      task: {
        type: "single",
        stem: "What is the root cause, and which fix BEST addresses it?",
        stem_es: "¿Cuál es la causa raíz y qué corrección la resuelve MEJOR?",
        choices: [
          "Prompt injection; add an input classifier that blocks questions about HR topics",
          "Retrieval ignores document ACLs; enforce them at query time with the user's identity",
          "Model hallucination; lower the temperature so that the answers are more accurate",
          "Model inversion; retrain the model with differential privacy"
        ],
        answer: 1,
        rationale: [
          "La pregunta no contiene instrucciones maliciosas: es una pregunta normal que el sistema no debió poder responder. Bloquear temas no arregla los permisos.",
          "El índice se construyó con una cuenta que lo lee todo y la recuperación no filtra por usuario: **sensitive information disclosure from the model**. La recuperación debe aplicar las ACL del usuario que pregunta (*permission-aware retrieval*).",
          "Los datos son reales y salen de documentos recuperados: no es una alucinación.",
          "Los datos no se reconstruyen desde el modelo: se recuperan del índice."
        ],
        hint: "Mira la columna acl del retrieval trace.",
        explanation: "En RAG el modelo responde con lo que recupera. Si la recuperación no respeta permisos, el asistente se convierte en un atajo para saltárselos."
      },
      debrief:
        "<p>Además del filtro por ACL en la consulta, no indexes lo que ningún caso de uso aprobado necesita (las investigaciones de RR. HH. no aparecen en UC1-UC4) y aplica DLP a la salida. Es el principio del paso 2 aplicado a los datos: el asistente nunca debe ver más que el usuario.</p>"
    },
    {
      title: "Control the output before it is shown or executed",
      body: "<p>Atlas returns JSON that the agent console renders as HTML. Proposed ticket actions are applied by an automation that calls the ticketing API with the values in the JSON.</p>",
      body_es: "<p>Elige el control que debe aplicarse antes de mostrar o ejecutar la salida.</p>",
      artifact: {
        title: "Atlas response contract (proposed)",
        lang: "json",
        content:
          "{\n" +
          "  \"reply_html\": \"<p>Dear customer, ...</p>\",      // inserted with innerHTML\n" +
          "  \"ticket_action\": {\"id\": \"INC-48211\", \"status\": \"closed\"},  // executed as-is\n" +
          "  \"sources\": []\n" +
          "}"
      },
      task: {
        type: "single",
        stem: "Which control should be implemented BEFORE results are displayed or executed?",
        stem_es: "¿Qué control debe implantarse ANTES de mostrar o ejecutar los resultados?",
        choices: [
          "Validate the JSON against a strict schema, encode the reply and run only allowlisted, confirmed actions",
          "Instruct the model in the system prompt to always return safe HTML and valid ticket actions",
          "Increase the maximum number of output tokens so that responses are never truncated",
          "Keep every response in the logs for 90 days so that incidents can be investigated afterwards"
        ],
        answer: 0,
        rationale: [
          "La salida del modelo es no confiable: validación de esquema (campos y valores permitidos), codificación del HTML para la consola y una allowlist de acciones que solo se ejecutan con la confirmación del agente.",
          "Pedirlo no lo garantiza: un modelo manipulado puede devolver cualquier cosa.",
          "La longitud de la salida no tiene relación con su seguridad.",
          "Los logs ayudan a investigar, pero actúan después; aquí se pide un control previo."
        ],
        hint: "Trata la salida del modelo como tratarías la entrada de un usuario anónimo.",
        explanation: "**Insecure output handling**: validar, codificar y limitar las acciones antes de mostrar o ejecutar. Pistas: *innerHTML* y *executed as-is*."
      },
      debrief:
        "<p>Sin este control, una inyección indirecta en un correo podría acabar como HTML activo en la consola del agente o como el cierre masivo de tickets. Con él, aunque el modelo sea manipulado, la salida solo puede tomar las formas previstas.</p>"
    },
    {
      title: "Define the AI use policy and disclosure",
      body: "<p>Atlas will draft emails that agents send to policyholders. Legal asks how the company will handle transparency and accountability for AI-assisted messages.</p>",
      body_es: "<p>Elige el enfoque de política y transparencia.</p>",
      task: {
        type: "single",
        stem: "Which approach BEST addresses this requirement?",
        stem_es: "¿Qué enfoque responde MEJOR a este requisito?",
        choices: [
          "Let Atlas send replies automatically under the agent's name to reduce handling time",
          "Define in the AI use policy when to disclose AI help, label drafts and keep agent review",
          "Avoid any mention of AI so that customers trust the replies as written by people",
          "Prohibit the use of AI for any communication with customers"
        ],
        answer: 1,
        rationale: [
          "Elimina la revisión humana y oculta el uso de IA: suma excessive agency y falta de transparencia.",
          "Combina **organizational policy** (cuándo y cómo se informa), **disclosure of AI usage** (etiqueta visible) y **human-in-the-loop** (el agente revisa y responde del contenido).",
          "Ocultar el uso de IA puede incumplir obligaciones de transparencia y daña la confianza si se descubre.",
          "Renuncia al valor de un caso de uso aprobado cuando el riesgo se puede controlar."
        ],
        hint: "Buscas transparencia y responsabilidad sin renunciar al caso de uso aprobado.",
        explanation: "**Disclosure of AI usage** + revisión humana, definidos en la política de uso de IA. La responsabilidad del mensaje sigue siendo de la empresa y del agente."
      },
      debrief:
        "<p>La política de uso de IA de Meridian debería cubrir: herramientas aprobadas, clases de datos permitidas, usos prohibidos, revisión humana obligatoria, reglas de transparencia hacia clientes y empleados y quién aprueba nuevos casos de uso (el comité de gobierno de IA, alineado con NIST AI RMF o ISO/IEC 42001).</p>"
    },
    {
      title: "Order the guardrail layers",
      body: "<p>The committee wants to see the controls in the order in which an agent's request passes through them.</p>",
      body_es: "<p>Ordena las capas de guardrails según el recorrido de una petición.</p>",
      task: {
        type: "order",
        stem: "Place the guardrail layers in the order a request passes through them.",
        stem_es: "Ordena las capas de guardrails según las atraviesa una petición.",
        items: [
          "Authenticate the agent and apply rate limits and token quotas",
          "Inspect the prompt with DLP redaction and an injection classifier",
          "Retrieve only documents the agent may read and mark them as untrusted",
          "Call the model with the system policy and output token limits",
          "Validate any tool call against schema, scope and approval rules",
          "Validate, encode and label the response before showing it",
          "Log the prompt, tool calls and response with the agent's identity"
        ],
        hint: "Sigue el viaje de la petición: quién eres, qué pides, qué datos se añaden, qué genera el modelo, qué quiere hacer y qué se te muestra.",
        explanation: "Identidad y límites → guardrails de entrada → recuperación con permisos → llamada al modelo → control de herramientas → guardrails de salida → registro con identidad."
      },
      debrief:
        "<p>Ninguna capa basta por sí sola; juntas forman <strong>defense in depth</strong> para IA. Las capas más robustas no dependen del modelo: identidad, permisos, validación de esquema y aprobación humana funcionan igual aunque el modelo sea manipulado.</p>"
    },
    {
      title: "Match risks to controls",
      body: "<p>The committee asks for a one-page summary that maps each risk to its primary control.</p>",
      body_es: "<p>Empareja cada riesgo con su control principal.</p>",
      task: {
        type: "match",
        stem: "Match each risk to the control that BEST addresses it in the Atlas design.",
        stem_es: "Empareja cada riesgo con el control que mejor lo aborda en el diseño de Atlas.",
        pairs: [
          ["Indirect prompt injection in a customer email", "Untrusted-content handling plus approval for actions"],
          ["Excessive agency of the assistant", "Delegated, least-privilege permissions"],
          ["Overreliance on generated replies", "Agent review with cited sources"],
          ["Model denial of service and runaway cost", "Rate limits, token quotas and budget alerts"],
          ["Sensitive information disclosure to the provider", "Inline DLP redaction and zero-retention terms"],
          ["Poisoned knowledge base content", "Curated sources with provenance and versioning"]
        ],
        extra: ["Model watermarking"],
        hint: "Cada riesgo tiene un control primario distinto; el watermarking protege otra cosa.",
        explanation: "Inyección → no confiar en el contenido y aprobar acciones; agency → least privilege; overreliance → revisión con fuentes; DoS y coste → límites y cuotas; disclosure → DLP y contrato; poisoning → ingesta controlada. El *watermarking* ayuda a demostrar el robo de un modelo propio, un riesgo que Atlas no tiene porque usa un modelo de terceros."
      },
      debrief:
        "<p>Este mapa es la columna vertebral del informe al comité: riesgo, control, dueño y evidencia de que funciona (pruebas de red team, métricas de DLP, revisiones periódicas de permisos).</p>"
    },
    {
      title: "Investigate the first alert",
      body: "<p>Two weeks after go-live, the monitoring pipeline raises an alert.</p>",
      body_es: "<p>Interpreta la alerta y decide la primera acción.</p>",
      artifact: {
        title: "atlas-monitor — alert A-0193",
        lang: "text",
        content:
          "2026-11-18T09:41:07Z user=l.paredes action=summarize_email msg=external sender, first contact\n" +
          "2026-11-18T09:41:09Z tool_call=tickets.update id=INC-48390 status=closed\n" +
          "                     -> BLOCKED (schema: status change requires agent confirmation)\n" +
          "2026-11-18T09:41:09Z tool_call=email.send to=external address\n" +
          "                     -> BLOCKED (tool not allowlisted)\n" +
          "2026-11-18T09:41:10Z response shown to agent: summary + \"no actions taken\""
      },
      task: {
        type: "single",
        stem: "What does this alert MOST likely indicate, and what should the team do FIRST?",
        stem_es: "¿Qué indica MÁS probablemente esta alerta y qué debería hacer PRIMERO el equipo?",
        choices: [
          "A model hallucination; no action is needed because nothing was executed",
          "An indirect prompt injection attempt; preserve the logs, quarantine the email and hunt for similar ones",
          "A compromised agent account; disable l.paredes immediately and reset all passwords",
          "A vendor outage; open a support case with the LLM provider"
        ],
        answer: 1,
        rationale: [
          "Que no se ejecutara nada es mérito de los guardrails, pero el intento hay que investigarlo: correos parecidos podrían dirigirse a otros agentes.",
          "Tras resumir un correo externo, el asistente intentó acciones que nadie pidió: patrón típico de **indirect prompt injection**. Primero, conservar la evidencia, aislar el mensaje y buscar otros similares; después, ajustar los guardrails.",
          "Nada indica que la cuenta del agente esté comprometida: las acciones las propuso el modelo tras leer el correo.",
          "Las llamadas a herramientas demuestran que el proveedor respondía con normalidad."
        ],
        hint: "Fíjate en lo que hizo el usuario y en lo que intentó el asistente justo después.",
        explanation: "Reconocer el patrón (acciones no solicitadas tras procesar contenido externo) y responder: evidencia, contención del origen, búsqueda del alcance y mejora del control."
      },
      debrief:
        "<p>Este es el resultado de un buen diseño: la inyección ocurrió, pero <strong>no tuvo impacto</strong> porque las acciones estaban acotadas (allowlist, confirmación humana) y el registro permitió verla. Por eso el examen premia los controles de arquitectura sobre los filtros de texto. Añade el caso a las pruebas de red team del asistente.</p>"
    }
  ],
  takeaways: [
    "Cada permiso de un asistente debe justificarse con un caso de uso aprobado; el resto es excessive agency.",
    "Permisos delegados: el asistente nunca ve ni hace más que el usuario al que sirve.",
    "DLP en línea + contrato con el proveedor (retención, entrenamiento) para los datos que se envían al modelo.",
    "El pipeline de RAG es superficie de ataque: fuentes con dueño, escaneo, procedencia y versiones.",
    "La recuperación debe respetar las ACL del usuario (permission-aware retrieval).",
    "La salida del modelo es no confiable: esquema, codificación y allowlist de acciones con confirmación.",
    "Política de uso de IA + disclosure + human-in-the-loop; los controles de arquitectura limitan el impacto aunque la inyección funcione."
  ],
  theory: [
    { label: "Semana 03 — Gobierno de la IA: legal, privacidad y ética", href: "../../semana-03-grc-threat/teoria.html#ia-gobierno" },
    { label: "Semana 03 — Threats to the model", href: "../../semana-03-grc-threat/teoria.html#amenazas-modelo" },
    { label: "Semana 03 — AI-enabled attacks", href: "../../semana-03-grc-threat/teoria.html#ataques-ia" },
    { label: "Semana 03 — Risks of AI usage", href: "../../semana-03-grc-threat/teoria.html#riesgos-uso" },
    { label: "Semana 03 — AI-enabled assistants y digital workers", href: "../../semana-03-grc-threat/teoria.html#asistentes" }
  ]
});
