// labs/lab-01-threat-model/lab.js — Threat model de una API de pagos (1.4)
LabEngine.init({
  id: "lab-01",
  title: "Lab 01 — Threat model a payment API",
  subtitle_es: "Modelar las amenazas de una API de pagos: alcance, trust boundaries, STRIDE, attack tree, controles, ATT&CK y abuse cases",
  objectives: ["1.4"],
  minutes: 50,
  scenario:
    "<p><strong>PayNova</strong> is a fictitious fintech that processes card and wallet payments for 3,000 online merchants. The engineering team is redesigning the <strong>payments API</strong>: the mobile app and merchant servers call an API gateway with a WAF; the gateway forwards requests to the payments service, which stores transactions in the payments database, writes an audit log and sends authorization requests to an external card processor. The processor sends status updates back through a webhook. Support agents use an internal portal to issue refunds.</p>" +
    "<p>Fraud losses doubled last quarter, and the board wants a threat model before the new version goes live in eight weeks. You are the security architect facilitating the threat modeling workshop.</p>",
  scenario_es:
    "<p>PayNova (fintech ficticia) rediseña su API de pagos: app y comercios → API gateway con WAF → servicio de pagos → base de datos, log de auditoría y procesador de tarjetas externo, que devuelve el estado por un webhook. Soporte emite reembolsos desde un portal interno. El fraude se ha duplicado y el consejo quiere un threat model antes del lanzamiento, en ocho semanas. Diriges el taller como arquitecto de seguridad.</p>",
  skills: [
    "Ordenar el proceso de threat modeling: alcance, DFD, amenazas, priorización, respuesta",
    "Colocar trust boundaries y reconocer los flujos que las cruzan",
    "Clasificar amenazas con STRIDE per element",
    "Priorizar con un attack tree (OR = mínimo, AND = suma) y recalcular tras cada control",
    "Mapear el modelo a tácticas de MITRE ATT&CK y encontrar brechas de detección",
    "Escribir abuse cases verificables y decidir cuándo actualizar el modelo"
  ],
  steps: [
    {
      title: "Frame the threat modeling session",
      body: "<p>The team brings the architecture notes below. Before anyone proposes controls, you must agree on how the session will run.</p>",
      body_es: "<p>Decide por dónde empieza el taller.</p>",
      artifact: {
        title: "payments-api — architecture notes (v2 design)",
        lang: "text",
        content:
          "Components\n" +
          "  C1  Mobile app / merchant servers   external, untrusted\n" +
          "  C2  API gateway + WAF               DMZ, platform team\n" +
          "  C3  Payments service                internal app zone\n" +
          "  C4  Payments DB (PostgreSQL)        internal data zone, PAN tokenized\n" +
          "  C5  Audit log store                 internal, append-only bucket\n" +
          "  C6  Card processor                  third party (contract, PCI DSS AoC)\n" +
          "  C7  Support portal                  internal, 40 support agents\n\n" +
          "Flows\n" +
          "  F1  C1 -> C2   payment request (HTTPS, OAuth 2.0 access token)\n" +
          "  F2  C2 -> C3   validated request (HTTP inside the cluster)\n" +
          "  F3  C3 <-> C4  read/write transactions\n" +
          "  F4  C3 -> C6   authorization request (mTLS)\n" +
          "  F5  C6 -> C3   status webhook (HTTPS POST from the Internet)\n" +
          "  F6  C7 -> C3   refund request (support agent session)\n" +
          "  F7  C3 -> C5   audit events\n\n" +
          "Assets: funds, card tokens, customer PII, checkout availability"
      },
      task: {
        type: "single",
        stem: "What should the team do FIRST in the workshop?",
        stem_es: "¿Qué debería hacer PRIMERO el equipo en el taller?",
        choices: [
          "Select a WAF rule set and rate limits for the API gateway",
          "Confirm the scope and assets, then build a data flow diagram with trust boundaries",
          "Run an authenticated vulnerability scan against the staging environment",
          "List the CVEs that affect the PostgreSQL version used by the payments DB"
        ],
        answer: 1,
        rationale: [
          "Elegir controles antes de saber qué amenazas existen es empezar por el final.",
          "Primero se fija qué se protege (activos) y cómo está construido el sistema (DFD con trust boundaries); sobre eso se identifican las amenazas.",
          "Un escaneo busca fallos conocidos en lo que ya existe; no identifica amenazas de diseño.",
          "Las CVE de un componente son una pieza pequeña y tardía; no sustituyen al modelo."
        ],
        hint: "Antes de responder «¿qué puede salir mal?» hay que contestar «¿en qué estamos trabajando?».",
        explanation: "El proceso empieza por el alcance y la descomposición del sistema: sin DFD ni fronteras, amenazas y controles salen de la intuición."
      },
      debrief:
        "<p>Las cuatro preguntas marcan el orden: <em>What are we working on?</em> (alcance, activos, DFD), <em>What can go wrong?</em> (STRIDE, patrones, actores), <em>What are we going to do about it?</em> (controles y decisiones de riesgo) y <em>Did we do a good enough job?</em> (validación). Como el sistema aún está en diseño, es el momento más barato para cambiar decisiones.</p>"
    },
    {
      title: "Place the trust boundary for the webhook",
      body: "<p>A developer argues that the card processor is a trusted partner: it has a contract and a PCI DSS Attestation of Compliance, so its webhook (F5) can update payment status without additional checks.</p>",
      body_es: "<p>Decide si el webhook del procesador cruza una frontera de confianza.</p>",
      artifact: {
        title: "Webhook handler — current design (excerpt)",
        lang: "text",
        content:
          "POST /v2/webhooks/processor\n" +
          "  - accepts JSON {payment_id, status, amount}\n" +
          "  - no signature verification\n" +
          "  - source IP not restricted\n" +
          "  - updates payments.status directly\n" +
          "  - status=SETTLED triggers the payout to the merchant"
      },
      task: {
        type: "single",
        stem: "Which statement about flow F5 is correct?",
        stem_es: "¿Qué afirmación sobre el flujo F5 es correcta?",
        choices: [
          "There is no trust boundary on F5 because the processor is contractually trusted",
          "The only trust boundary in the system is on F1, where customers enter",
          "F5 crosses a trust boundary, so each webhook must be authenticated and validated",
          "The boundary lies between C3 and C4, so the database must validate the webhook"
        ],
        answer: 2,
        rationale: [
          "Un contrato reparte responsabilidades, pero no autentica mensajes: cualquiera en Internet puede enviar un POST a ese endpoint.",
          "F1 es una frontera, pero no la única: todo flujo que llega desde fuera de tu control la cruza.",
          "F5 viene de Internet y de otro dueño: cruza una frontera. Hay que verificar la firma del mensaje (HMAC con secreto compartido o mTLS), validar el esquema y conciliar con el procesador antes de pagar.",
          "La base de datos no es el lugar para autenticar a un emisor externo; la validación va en el punto de entrada."
        ],
        hint: "Pregúntate quién puede enviar hoy ese POST.",
        explanation: "Una trust boundary aparece donde cambia el dueño, la red o el privilegio. Un socio confiable no hace confiables los mensajes que dicen venir de él."
      },
      debrief:
        "<p>Es un fallo de diseño típico: el handler confía en <code>status=SETTLED</code> y dispara un pago. En STRIDE es <strong>spoofing</strong> del procesador y <strong>tampering</strong> del estado. Controles: firma del webhook o mTLS, allowlist de origen como capa adicional, idempotencia y conciliación con la API del procesador antes de cualquier payout.</p>"
    },
    {
      title: "Classify threats with STRIDE per element",
      body: "<p>The team listed one threat per DFD element. Classify each with STRIDE so the right control family can be assigned.</p>",
      body_es: "<p>Clasifica cada amenaza con su categoría STRIDE.</p>",
      task: {
        type: "match",
        stem: "Match each threat to its STRIDE category.",
        stem_es: "Empareja cada amenaza con su categoría STRIDE.",
        pairs: [
          ["C1 customer: a stolen access token is replayed to pay as another customer", "Spoofing"],
          ["F3 to the DB: a compromised batch job changes transaction amounts", "Tampering"],
          ["C7 support portal: agents share one login, so refunds cannot be attributed", "Repudiation"],
          ["C4 payments DB: nightly exports with customer PII are copied to a shared folder", "Information disclosure"],
          ["C2 gateway: the public quote endpoint accepts unlimited unauthenticated calls", "Denial of service"],
          ["C3 payments service: a customer token can call /admin/refunds", "Elevation of privilege"]
        ],
        hint: "Busca la propiedad violada: autenticación, integridad, no repudio, confidencialidad, disponibilidad o autorización.",
        explanation: "S = suplantar una identidad; T = modificar datos; R = no poder atribuir una acción; I = exponer datos; D = degradar el servicio; E = obtener permisos que no corresponden."
      },
      debrief:
        "<p>Cada categoría apunta a una familia de controles: S → autenticación fuerte (tokens de vida corta ligados al cliente, mTLS); T → integridad y mínimo privilegio de escritura; R → cuentas individuales y audit log; I → minimizar y proteger las exportaciones; D → rate limiting y cuotas; E → autorización en el servidor por función y por objeto. En un modelo real habría varias amenazas por elemento, empezando por los que cruzan fronteras.</p>"
    },
    {
      title: "Prioritize with an attack tree",
      body: "<p>To focus the remaining eight weeks, the team built an attack tree for the outcome the board fears most. Leaf values estimate the attacker's cost (higher is harder).</p>",
      body_es: "<p>Calcula el coste de cada rama y ordénalas.</p>",
      artifact: {
        title: "Attack tree — fraudulent payout",
        lang: "text",
        content:
          "GOAL: Obtain a fraudulent payout                         [OR]\n" +
          "├─ A. Take over customer accounts                       [OR]\n" +
          "│   ├─ A1. Reuse leaked credentials (no MFA today)          cost 1\n" +
          "│   └─ A2. Intercept SMS one-time codes                     cost 5\n" +
          "├─ B. Abuse the support refund process                  [AND]\n" +
          "│   ├─ B1. Phish a support agent's credentials              cost 2\n" +
          "│   └─ B2. Issue a refund (no second approval today)        cost 1\n" +
          "├─ C. Exploit missing object-level authorization        [AND]\n" +
          "│   ├─ C1. Find a payout endpoint without the check         cost 3\n" +
          "│   └─ C2. Enumerate valid payout IDs                       cost 2\n" +
          "└─ D. Forge processor webhooks                          [AND]\n" +
          "    ├─ D1. Discover the webhook URL                         cost 4\n" +
          "    └─ D2. Send an unsigned SETTLED status                  cost 3"
      },
      task: {
        type: "order",
        stem: "Place the attack branches in order of priority, from the cheapest path for the attacker (first) to the most expensive (last).",
        stem_es: "Ordena las ramas por prioridad, de la más barata para el atacante (primero) a la más cara (último).",
        items: [
          "A. Take over customer accounts",
          "B. Abuse the support refund process",
          "C. Exploit missing object-level authorization",
          "D. Forge processor webhooks"
        ],
        hint: "OR = el mínimo de sus hijos; AND = la suma de sus hijos.",
        explanation: "A = mín(1, 5) = 1; B = 2 + 1 = 3; C = 3 + 2 = 5; D = 4 + 3 = 7. El camino crítico es A1: reutilizar credenciales filtradas en cuentas sin MFA."
      },
      debrief:
        "<p>La rama D (el webhook sin firma del paso 2) es real y grave, pero hoy es la más cara porque exige descubrir la URL. Eso no significa ignorarla: significa que no va primero. Los valores son estimaciones del equipo; su valor está en obligar a discutir con datos y no con la amenaza más llamativa.</p>"
    },
    {
      title: "Choose controls for the top branches",
      body: "<p>The budget allows two changes before launch. They must cut the two highest-priority branches.</p>",
      body_es: "<p>Elige los dos controles que cortan las dos ramas prioritarias.</p>",
      task: {
        type: "multi",
        stem: "Which controls should the team implement before launch?",
        stem_es: "¿Qué controles debería implantar el equipo antes del lanzamiento?",
        choices: [
          "MFA for customer logins with breached-password screening",
          "Dual approval for refunds above a defined threshold",
          "HMAC signatures on processor webhooks",
          "Encryption at rest for the payments database",
          "A larger WAF rule set at the API gateway",
          "An annual penetration test of the mobile app"
        ],
        answer: [0, 1],
        rationale: [
          "Encarece A1 (reutilizar credenciales filtradas), la hoja que hoy da el coste mínimo a la raíz.",
          "B es un AND: exigir una segunda aprobación encarece B2 y corta la rama entera aunque el phishing (B1) siga siendo posible.",
          "Corta D, que hoy es la rama más cara: necesario, pero no entre los dos primeros.",
          "El cifrado en reposo no afecta a ninguna rama: el fraude usa la aplicación, no el disco.",
          "Un WAF más grande no impide el uso de credenciales válidas ni las aprobaciones de reembolso.",
          "Una prueba anual no reduce el riesgo antes del lanzamiento."
        ],
        hint: "Una rama AND se corta encareciendo cualquiera de sus hojas; una OR exige cubrir todos sus hijos.",
        explanation: "MFA (rama A) y doble aprobación (rama B) cortan las dos ramas más baratas. La firma de webhooks sigue en el plan, pero después."
      },
      debrief:
        "<p>Fíjate en la asimetría: en B (AND) basta un control en una hoja; en A (OR) el MFA encarece A1, pero A2 (interceptar SMS) sigue abierta con coste 5. Por eso el siguiente paso recalcula el árbol.</p>"
    },
    {
      title: "Recalculate after the controls",
      body: "<p>After the two controls, the team re-estimates: A1 rises to <strong>8</strong> (MFA plus breached-password screening) and B2 rises to <strong>6</strong> (dual approval). Every other leaf keeps its value. The new MFA still accepts SMS codes as a fallback.</p>",
      body_es: "<p>Recalcula el valor de la raíz con los nuevos costes.</p>",
      task: {
        type: "input",
        stem: "What is the new cost of the GOAL node?",
        stem_es: "¿Cuál es el nuevo coste del nodo raíz?",
        accept: ["5"],
        normalize: "number",
        placeholder: "Coste del nodo GOAL",
        hint: "Recalcula A con el nuevo A1 (sin olvidar A2), luego B, y toma el mínimo de las cuatro ramas.",
        explanation: "A = mín(8, 5) = 5; B = 2 + 6 = 8; C = 3 + 2 = 5; D = 4 + 3 = 7 → raíz = mín(5, 8, 5, 7) = 5. Ahora empatan A (por A2, los códigos SMS) y C (falta la autorización por objeto)."
      },
      debrief:
        "<p>El MFA con SMS de respaldo dejó abierta A2: el atacante se desplaza a la siguiente hoja barata. Las próximas prioridades son MFA <strong>phishing-resistant</strong> sin SMS de respaldo para operaciones sensibles y la comprobación de autorización por objeto en cada endpoint de payouts (BOLA). Así se usa un attack tree: cortar, recalcular y repetir.</p>"
    },
    {
      title: "Map expected behaviors to ATT&CK tactics",
      body: "<p>The SOC will monitor the new platform. To review detection coverage, you translate the threat model into adversary behaviors and map each one to its MITRE ATT&CK tactic.</p>",
      body_es: "<p>Asigna a cada comportamiento esperado su táctica de ATT&CK.</p>",
      task: {
        type: "match",
        stem: "Match each expected adversary behavior to its MITRE ATT&CK tactic.",
        stem_es: "Empareja cada comportamiento adversario esperado con su táctica de MITRE ATT&CK.",
        pairs: [
          ["Sending phishing emails to support agents", "Initial Access"],
          ["Testing leaked username and password pairs against the login API", "Credential Access"],
          ["Creating a new local admin account on a support workstation to keep access", "Persistence"],
          ["A compromised workstation beaconing every 60 seconds to an external server", "Command and Control"],
          ["Uploading exported transaction records to a cloud storage service", "Exfiltration"],
          ["Encrypting the payments database server and demanding a ransom", "Impact"]
        ],
        extra: ["Resource Development"],
        hint: "La táctica es el objetivo del atacante en ese momento: entrar, conseguir credenciales, quedarse, controlar, sacar datos o causar daño.",
        explanation: "Phishing → Initial Access; credential stuffing → Credential Access (Brute Force); crear una cuenta → Persistence; beaconing → Command and Control; subir datos a un servicio cloud → Exfiltration; cifrar para pedir rescate → Impact."
      },
      debrief:
        "<p>STRIDE y ATT&CK se complementan: STRIDE dice qué propiedades del sistema pueden violarse; ATT&CK, qué comportamientos debería ver el SOC cuando alguien lo intente. Este mapeo es la entrada del gap analysis del paso siguiente.</p>"
    },
    {
      title: "Find the detection gap",
      body: "<p>The SOC exported its current detection coverage for the techniques in the threat model.</p>",
      body_es: "<p>Elige qué brecha de detección cerrar primero.</p>",
      artifact: {
        title: "Detection coverage export (SOC)",
        lang: "text",
        content:
          "technique                            tactic               detection  data source\n" +
          "T1566 Phishing                       Initial Access       YES        email gateway\n" +
          "T1110.004 Credential Stuffing        Credential Access    NO         login API logs not in SIEM\n" +
          "T1136 Create Account                 Persistence          YES        EDR + Windows events\n" +
          "T1071 Application Layer Protocol     Command and Control  PARTIAL    proxy logs, no beaconing rule\n" +
          "T1567 Exfiltration Over Web Service  Exfiltration         YES        CASB\n" +
          "T1486 Data Encrypted for Impact      Impact               YES        EDR"
      },
      task: {
        type: "single",
        stem: "Based on the threat model, which gap should the SOC close FIRST?",
        stem_es: "Según el threat model, ¿qué brecha debería cerrar PRIMERO el SOC?",
        choices: [
          "Credential stuffing: send the login API logs to the SIEM and build a detection",
          "Command and control: write a beaconing rule for the existing proxy logs",
          "Impact: add a second EDR product to detect ransomware encryption",
          "Initial access: replace the email gateway with a product from another vendor"
        ],
        answer: 0,
        rationale: [
          "Es la técnica del camino más barato del attack tree (rama A) y hoy no llega ni siquiera la fuente de datos al SIEM.",
          "Es una brecha parcial real, pero corresponde a amenazas de menor prioridad en este modelo.",
          "Ya hay detección; duplicar el EDR no cierra ninguna brecha.",
          "Ya existe cobertura; cambiar de proveedor no responde a ninguna brecha identificada."
        ],
        hint: "Cruza la tabla con el resultado del attack tree.",
        explanation: "Gap analysis = técnicas relevantes sin detección, priorizadas por el threat model. Credential stuffing contra la API es la rama A y no hay telemetría: primero la fuente de datos, después la regla."
      },
      debrief:
        "<p>La causa no es que falte una regla, sino la <strong>fuente de datos</strong>: muchas brechas de cobertura son de telemetría. Una detección útil combina muchos fallos de login por origen, muchas cuentas distintas desde el mismo origen y éxitos tras fallos, y se complementa con controles preventivos (MFA, rate limiting).</p>"
    },
    {
      title: "Write the abuse case",
      body: "<p>The refund threat (branch B) must become a requirement and an automated test for the new version.</p>",
      body_es: "<p>Elige el abuse case que mejor convierte la amenaza en algo verificable.</p>",
      task: {
        type: "single",
        stem: "Which abuse case BEST captures the threat so that it can be tested?",
        stem_es: "¿Qué abuse case recoge MEJOR la amenaza para poder probarla?",
        choices: [
          "As a support agent, I want to issue refunds quickly from the portal so that customers stay satisfied and do not escalate",
          "As an attacker using an agent's session, I want to refund payments to my accounts; refunds above $500 need a second approver",
          "The support portal shall be secure and compliant with PCI DSS",
          "Support agents shall complete security awareness training every year"
        ],
        answer: 1,
        rationale: [
          "Es un use case legítimo: describe lo que el sistema debe permitir, no cómo se abusaría de ello.",
          "Actor hostil + acción + objetivo + control verificable (umbral y segundo aprobador): se convierte en requisito y en prueba automatizada.",
          "Es un requisito vago: «secure» no se puede probar.",
          "Es un control administrativo útil, pero no describe el abuso ni un comportamiento verificable del sistema."
        ],
        hint: "Un buen abuse case nombra al actor hostil y termina en algo que una prueba pueda comprobar.",
        explanation: "Formato: «Como [actor hostil], quiero [acción]; el sistema debe [control verificable]»."
      },
      debrief:
        "<p>De este abuse case salen una regla de negocio (doble aprobación por encima del umbral), un evento de auditoría y pruebas negativas: un agente aprueba su propio reembolso, un reembolso por encima del umbral sin segundo aprobador, un reembolso a una cuenta distinta de la del pago original. OWASP ASVS ayuda a redactar requisitos verificables.</p>"
    },
    {
      title: "Keep the model alive",
      body: "<p>Three months after launch, several changes are planned. The threat model must be revisited whenever a change alters the attack surface.</p>",
      body_es: "<p>Decide qué cambios obligan a actualizar el threat model.</p>",
      task: {
        type: "multi",
        stem: "Which of the following events should trigger an update of the threat model?",
        stem_es: "¿Qué eventos deberían provocar una actualización del threat model?",
        choices: [
          "Adding a pay-by-bank integration with a new open banking provider",
          "Acquiring a smaller payment company whose merchants will move to the platform",
          "Moving the webhook handler to a serverless function in another cloud account",
          "Changing the color scheme of the merchant dashboard",
          "Renewing the API gateway's TLS certificate before it expires",
          "Rotating the on-call schedule of the platform team"
        ],
        answer: [0, 1, 2],
        rationale: [
          "Nueva integración de terceros: nuevos flujos, una nueva frontera de confianza y nuevos datos.",
          "Una adquisición trae activos, cuentas, comercios y conexiones desconocidos: un cambio organizativo que altera la superficie.",
          "Cambiar dónde y cómo se ejecuta un componente que cruza una frontera cambia el DFD y sus controles.",
          "Un cambio cosmético no altera flujos, fronteras ni privilegios.",
          "Renovar un certificado es operación rutinaria; el diseño no cambia.",
          "Un cambio de guardias no modifica la arquitectura."
        ],
        hint: "¿Cambian los flujos, las fronteras, los datos o los actores?",
        explanation: "El modelo es un documento vivo: se actualiza con nuevas integraciones, cambios de arquitectura y cambios organizativos (fusiones, adquisiciones, desinversiones)."
      },
      debrief:
        "<p>Con el sistema ya en producción, el modelo cambia de fuentes: puedes validar los supuestos con evidencia (flujos reales, logs, incidentes, cobertura de detección) en lugar de con el diseño. Es la diferencia entre modelar <em>without</em> y <em>with an existing system in place</em>.</p>"
    }
  ],
  takeaways: [
    "El threat modeling empieza por el alcance y el DFD: sin fronteras dibujadas, nadie las defiende.",
    "Un socio confiable no hace confiables sus mensajes: todo flujo que cruza una frontera se autentica y se valida.",
    "STRIDE per element: cada categoría es una propiedad violada y apunta a una familia de controles.",
    "En un attack tree, OR = mínimo y AND = suma; corta el camino más barato y recalcula.",
    "ATT&CK traduce el modelo a comportamientos que el SOC debe detectar; muchas brechas son de telemetría.",
    "Los abuse cases convierten amenazas en requisitos y pruebas verificables.",
    "El modelo es un documento vivo: integraciones, cambios de arquitectura y adquisiciones obligan a revisarlo."
  ],
  theory: [
    { label: "Semana 03 — Threat modeling como disciplina de diseño", href: "../../semana-03-grc-threat/teoria.html#threat-modeling" },
    { label: "Semana 03 — DFD y trust boundaries", href: "../../semana-03-grc-threat/teoria.html#dfd" },
    { label: "Semana 03 — STRIDE", href: "../../semana-03-grc-threat/teoria.html#stride" },
    { label: "Semana 03 — Attack trees y attack graphs", href: "../../semana-03-grc-threat/teoria.html#attack-trees" },
    { label: "Semana 03 — MITRE ATT&CK", href: "../../semana-03-grc-threat/teoria.html#attack" },
    { label: "Semana 03 — Abuse cases", href: "../../semana-03-grc-threat/teoria.html#abuse-cases" },
    { label: "Semana 03 — Sistema existente vs en diseño", href: "../../semana-03-grc-threat/teoria.html#aplicabilidad" }
  ]
});
