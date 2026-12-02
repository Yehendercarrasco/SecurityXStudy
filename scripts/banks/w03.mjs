// scripts/banks/w03.mjs — Semana 03: Threat modeling (1.4) + AI adoption challenges (1.5)
const T = "semana-03-grc-threat/teoria.html#";

export default [
  /* ------------------------------------------------------------------ 1.4 */
  {
    id: "1.4-01",
    obj: "1.4",
    type: "single",
    diff: 2,
    stem: "Threat intelligence shared by the sector's ISAC reports that a state-sponsored group targeting regional energy companies compromises software vendors' update servers and keeps access to its victims for months without being detected. The security architect is updating the threat model for the company's grid management platform. Which of the following should receive the HIGHEST priority?",
    stem_es: "La inteligencia compartida por el ISAC del sector indica que un grupo patrocinado por un estado, que ataca a eléctricas de la región, compromete los servidores de actualización de proveedores de software y mantiene el acceso a sus víctimas durante meses sin ser detectado. El arquitecto actualiza el threat model de la plataforma de gestión de la red eléctrica. ¿Qué debería recibir la MÁXIMA prioridad?",
    choices: [
      "Expanding DDoS protection for the public website, customer portal and outage map",
      "Running weekly scans of internet-facing hosts for publicly known CVEs",
      "Validating vendor updates and monitoring third-party software behavior",
      "Training users to spot phishing emails that contain spelling mistakes"
    ],
    answer: 2,
    rationale: [
      "La disponibilidad de la web pública es la prioridad frente a hacktivistas (activism); un actor de espionaje o sabotaje con acceso a la cadena de suministro no necesita tumbarla.",
      "Escanear CVEs públicas no detecta una actualización legítima y firmada que trae código malicioso, ni a un actor capaz de crear sus propios exploits.",
      "El perfil (supply chain access, mucho time y sigilo) apunta a actualizaciones troyanizadas y a permanencia larga: integridad de las actualizaciones (firma, hash, origen) y detección por comportamiento del software de terceros.",
      "La formación ayuda, pero el vector descrito no es phishing y las faltas de ortografía ya no son una señal fiable."
    ],
    explanation: "El **perfil del actor** decide la prioridad. *State-sponsored* + *compromises software vendors' update servers* = **supply chain access**; *for months without being detected* = muchos **resources (time)** y sigilo. Primero, la integridad de la cadena de suministro y la detección de comportamiento anómalo (*assume breach*).",
    ref: T + "actores",
    tags: ["actor-characteristics", "supply-chain", "apt"]
  },
  {
    id: "1.4-02",
    obj: "1.4",
    type: "single",
    diff: 1,
    stem: "A group floods a cosmetics retailer's website with traffic and replaces its home page with messages condemning the company's animal-testing practices. No ransom is demanded and no data is stolen. Which motivation BEST describes this threat actor?",
    stem_es: "Un grupo satura de tráfico la web de un minorista de cosméticos y sustituye su página principal por mensajes que condenan sus prácticas de pruebas en animales. No se pide rescate ni se roban datos. ¿Qué motivación describe MEJOR a este actor?",
    choices: ["Financial", "Espionage", "Activism", "Notoriety"],
    answer: 2,
    rationale: [
      "No hay rescate ni datos vendibles: no existe beneficio económico.",
      "El espionaje busca robar información en silencio; aquí el atacante quiere ser visto.",
      "DDoS y defacement para difundir una causa (contra las pruebas en animales): **hacktivism**.",
      "La notoriety busca fama para el propio atacante; aquí el mensaje gira en torno a una causa."
    ],
    explanation: "**Activism**: el objetivo es dar visibilidad a una causa. Pistas: *messages condemning the company's practices*, *no ransom*, *no data stolen*. En el threat model suben la disponibilidad (DDoS) y la integridad de la web pública.",
    ref: T + "actores",
    tags: ["actor-characteristics", "motivation", "hacktivism"]
  },
  {
    id: "1.4-03",
    obj: "1.4",
    type: "single",
    diff: 2,
    stem: "During a threat modeling session for a refund workflow, the team notes that support agents approve refunds through a shared administrative account and that the application records only the refund amount and timestamp. A customer later claims that a large refund was approved without authorization, and the company cannot determine who approved it. Which STRIDE category does this threat represent, and which control BEST addresses it?",
    stem_es: "En una sesión de threat modeling de un flujo de reembolsos, el equipo observa que los agentes de soporte aprueban reembolsos con una cuenta administrativa compartida y que la aplicación solo registra el importe y la hora. Más tarde un cliente afirma que se aprobó un reembolso grande sin autorización, y la empresa no puede saber quién lo aprobó. ¿Qué categoría STRIDE representa esta amenaza y qué control la resuelve MEJOR?",
    choices: [
      "Tampering; protect each refund record with an HMAC signature",
      "Repudiation; individual accounts and tamper-evident audit logs",
      "Spoofing; enforce MFA for every customer who requests a refund",
      "Elevation of privilege; remove the refund role from support agents"
    ],
    answer: 1,
    rationale: [
      "Un HMAC protegería la integridad del registro, pero no dice quién aprobó: el problema es la falta de atribución, no una modificación.",
      "Sin identidad individual ni un registro fiable de quién hizo qué, nadie puede probar la acción: **repudiation**. Cuentas individuales y un audit log a prueba de manipulación devuelven la trazabilidad (non-repudiation).",
      "El MFA del cliente no ayuda a saber qué agente aprobó el reembolso.",
      "Quitar la función rompe el proceso de negocio y no resuelve la trazabilidad."
    ],
    explanation: "**Repudiation** viola la *non-repudiation*: no se puede probar quién realizó una acción. Pistas: *shared administrative account* + *records only the amount and timestamp* + *cannot determine who approved it*.",
    ref: T + "stride",
    tags: ["stride", "repudiation", "audit-logging"]
  },
  {
    id: "1.4-04",
    obj: "1.4",
    type: "match",
    diff: 2,
    stem: "A security architect is assigning controls to the threats identified with STRIDE for a new payment API. Match each STRIDE category to the control that MOST directly mitigates it.",
    stem_es: "Un arquitecto asigna controles a las amenazas identificadas con STRIDE en una nueva API de pagos. Empareja cada categoría STRIDE con el control que la mitiga de forma MÁS directa.",
    pairs: [
      ["Spoofing", "Mutual TLS and MFA for API clients and administrators"],
      ["Tampering", "Digital signatures on payment messages"],
      ["Repudiation", "Tamper-evident audit logs tied to individual identities"],
      ["Information disclosure", "Encryption and tokenization of card data"],
      ["Denial of service", "Rate limiting and autoscaling at the API gateway"],
      ["Elevation of privilege", "Server-side authorization checks on every function"]
    ],
    extra: ["Data retention schedule"],
    explanation: "Cada categoría STRIDE niega una propiedad: **S** → autenticación (mTLS, MFA); **T** → integridad (firmas); **R** → no repudio (audit logs con identidad); **I** → confidencialidad (cifrado, tokenización); **D** → disponibilidad (rate limiting, escalado); **E** → autorización (comprobar permisos en el servidor). El calendario de retención no mitiga directamente ninguna.",
    ref: T + "stride",
    tags: ["stride", "controls"]
  },
  {
    id: "1.4-05",
    obj: "1.4",
    type: "single",
    diff: 2,
    stem: "A CISO asks the SOC manager to show which techniques used by the threat groups that target the healthcare sector would go undetected by the current SIEM rules and EDR policies. Which of the following is the BEST approach?",
    stem_es: "Una CISO pide al responsable del SOC que muestre qué técnicas de los grupos que atacan al sector sanitario pasarían desapercibidas para las reglas actuales del SIEM y las políticas del EDR. ¿Cuál es el MEJOR enfoque?",
    choices: [
      "Map current detections to ATT&CK techniques and compare them with those groups' techniques",
      "Classify each SIEM rule by STRIDE category and look for categories that have no rules",
      "Group the existing alerts by Cyber Kill Chain phase and find the phase with the fewest alerts",
      "Review CAPEC entries for the patient portal and write a test case for each attack pattern"
    ],
    answer: 0,
    rationale: [
      "ATT&CK describe técnicas observadas y atribuidas a grupos: mapear tus detecciones a ellas y compararlas con las de los grupos relevantes es el **gap analysis** de detección (por ejemplo, con ATT&CK Navigator).",
      "STRIDE identifica amenazas de diseño por elemento; no describe las técnicas de grupos reales.",
      "La Kill Chain es demasiado gruesa: siete fases no dicen qué técnicas concretas faltan por detectar.",
      "CAPEC ayuda a probar una aplicación; no mide la cobertura del SOC frente a grupos concretos."
    ],
    explanation: "**MITRE ATT&CK gap analysis**: detecciones mapeadas a técnicas frente a las técnicas de los grupos que atacan tu sector. Pistas: *techniques used by the threat groups* + *would go undetected*.",
    ref: T + "attack",
    tags: ["mitre-attack", "gap-analysis", "detection"]
  },
  {
    id: "1.4-06",
    obj: "1.4",
    type: "order",
    diff: 1,
    stem: "A security analyst is preparing an awareness session that explains how intrusions progress according to the Lockheed Martin Cyber Kill Chain. Place the phases in the correct order.",
    stem_es: "Un analista prepara una sesión de concienciación que explica cómo avanza una intrusión según la Cyber Kill Chain de Lockheed Martin. Ordena las fases.",
    items: [
      "Reconnaissance",
      "Weaponization",
      "Delivery",
      "Exploitation",
      "Installation",
      "Command and control (C2)",
      "Actions on objectives"
    ],
    explanation: "**Reconnaissance → Weaponization → Delivery → Exploitation → Installation → C2 → Actions on objectives**. El arma se prepara (*weaponization*) antes de entregarse (*delivery*), y el C2 necesita algo instalado que lo establezca. Romper cualquier eslabón detiene la intrusión.",
    ref: T + "kill-chain",
    tags: ["kill-chain"]
  },
  {
    id: "1.4-07",
    obj: "1.4",
    type: "single",
    diff: 2,
    stem: "While analyzing a phishing incident, a threat intelligence analyst finds the IP address of the command-and-control server. Using passive DNS, the analyst identifies five other domains hosted on that IP address, two of which distributed a known malware family. In terms of the Diamond Model of Intrusion Analysis, what is the analyst doing?",
    stem_es: "Al analizar un incidente de phishing, una analista de inteligencia encuentra la IP del servidor de mando y control. Con DNS pasivo identifica otros cinco dominios alojados en esa IP, dos de los cuales distribuyeron una familia de malware conocida. En términos del Diamond Model, ¿qué está haciendo?",
    choices: [
      "Attributing the adversary vertex directly from the victim's email gateway logs",
      "Assigning the intrusion to the actions on objectives phase of the Cyber Kill Chain",
      "Recording meta-features such as the timestamp, the phase and the result of the event",
      "Pivoting from the infrastructure vertex to related infrastructure and capabilities"
    ],
    answer: 3,
    rationale: [
      "No está atribuyendo a un adversario: está ampliando lo que sabe de la infraestructura.",
      "Eso sería clasificar en la Kill Chain, otro modelo; además, el análisis no trata de la fase final.",
      "Las meta-features describen cada evento, pero el escenario describe el paso de un vértice a otro.",
      "La IP del C2 es **infrastructure**; usarla para encontrar otros dominios (infra → infra) y el malware que distribuyen (infra → capability) es **pivoting** a lo largo de las aristas del diamante."
    ],
    explanation: "**Diamond Model**: adversary, capability, infrastructure, victim. Partir de un vértice conocido para descubrir otros es **pivoting**. Pistas: *IP address of the C2 server* (infraestructura) → *other domains* (infraestructura) → *malware family* (capacidad).",
    ref: T + "diamond",
    tags: ["diamond-model", "pivoting", "threat-intelligence"]
  },
  {
    id: "1.4-08",
    obj: "1.4",
    type: "single",
    diff: 2,
    stem: "A development team is designing a new customer onboarding application. The security champion wants a catalog of common attack patterns, each linked to the related CWE weaknesses and mitigations, to derive abuse cases and security test cases before coding starts. Which resource BEST meets this need?",
    stem_es: "Un equipo de desarrollo diseña una nueva aplicación de alta de clientes. El security champion quiere un catálogo de patrones de ataque comunes, cada uno enlazado con sus debilidades CWE y mitigaciones, para derivar abuse cases y casos de prueba antes de programar. ¿Qué recurso cumple MEJOR esta necesidad?",
    choices: ["MITRE ATT&CK Enterprise matrix", "CAPEC", "Diamond Model of Intrusion Analysis", "Cyber Kill Chain"],
    answer: 1,
    rationale: [
      "ATT&CK describe el comportamiento de adversarios dentro de redes empresariales, orientado a la detección; no es un catálogo de patrones contra debilidades de diseño ligado a CWE.",
      "CAPEC cataloga **attack patterns** con prerrequisitos, debilidades CWE relacionadas y mitigaciones: ideal para abuse cases y pruebas en diseño.",
      "El Diamond Model estructura el análisis de intrusiones ya ocurridas.",
      "La Kill Chain describe las fases de una intrusión; no ofrece patrones ligados a debilidades."
    ],
    explanation: "**CAPEC** = *attack patterns* para diseño y desarrollo, enlazado con CWE. **ATT&CK** = comportamiento observado, para operación y detección. Pistas: *before coding starts* + *linked to CWE* + *abuse cases*.",
    ref: T + "capec",
    tags: ["capec", "attack-patterns", "secure-design"]
  },
  {
    id: "1.4-09",
    obj: "1.4",
    type: "multi",
    diff: 2,
    stem: "A manufacturer has acquired a smaller competitor and plans to connect the two networks and federate identities within 30 days. The acquired company provided a spreadsheet inventory but has no security team. As part of attack surface determination, which of the following should the security architect do FIRST?",
    stem_es: "Un fabricante ha adquirido a un competidor más pequeño y planea conectar las dos redes y federar identidades en 30 días. La empresa adquirida entregó un inventario en una hoja de cálculo, pero no tiene equipo de seguridad. Como parte de la determinación de la superficie de ataque, ¿qué debería hacer PRIMERO el arquitecto?",
    choices: [
      "Run external and internal discovery of the acquired company's assets, cloud tenants and third-party connections",
      "Review the acquired company's accounts, including privileged, dormant and shared accounts, before federation",
      "Establish a two-way forest trust immediately so that both IT teams can manage each other's resources",
      "Rely on the spreadsheet inventory because the acquired company signed a contractual representation",
      "Grant all acquired employees full-tunnel VPN access to the corporate network to speed up integration",
      "Postpone any assessment until the integration is complete and then commission a penetration test"
    ],
    answer: [0, 1],
    rationale: [
      "El inventario entregado es un documento, no la realidad: el descubrimiento revela shadow IT, tenants cloud y conexiones de terceros que heredarás al conectar.",
      "Federar sin revisar cuentas privilegiadas, inactivas y compartidas importaría su riesgo de identidad a tu entorno.",
      "Un trust bidireccional inmediato abre ambos entornos antes de saber qué contienen: lo contrario de evaluar primero.",
      "Una declaración contractual reparte responsabilidades después del incidente; no reduce el riesgo técnico.",
      "Dar acceso de red completo amplía la superficie justo cuando menos la conoces.",
      "Esperar al final deja la superficie desconocida conectada durante toda la integración."
    ],
    explanation: "En **mergers and acquisitions**, primero **enumerar y evaluar** (activos internos y externos, cloud, conexiones de terceros y cuentas) y después conectar lo mínimo, por fases. Pistas: *plans to connect* + *spreadsheet inventory* + *FIRST*.",
    ref: T + "cambio-organizativo",
    tags: ["organizational-change", "acquisition", "enumeration"]
  },
  {
    id: "1.4-10",
    obj: "1.4",
    type: "single",
    diff: 3,
    stem: "A security architect must threat model a claims-processing system that has been in production for eight years. The only architecture diagram dates from the original project, and several integrations have been added since then. Which of the following should the architect do FIRST?",
    stem_es: "Un arquitecto debe modelar las amenazas de un sistema de gestión de siniestros que lleva ocho años en producción. El único diagrama de arquitectura es del proyecto original y desde entonces se han añadido varias integraciones. ¿Qué debería hacer PRIMERO?",
    choices: [
      "Apply STRIDE to every element of the original diagram and rank the resulting threats by risk",
      "Write abuse cases based on the original functional requirements of the project",
      "Rebuild the data flow diagram from flow logs, integration records and owner interviews",
      "Commission a penetration test and adopt its findings report as the threat model"
    ],
    answer: 2,
    rationale: [
      "Aplicar STRIDE a un diagrama obsoleto modela un sistema que ya no existe: faltarían justo las integraciones nuevas.",
      "Los abuse cases desde requisitos son propios de un sistema en diseño; aquí la prioridad es saber qué hay desplegado.",
      "Con un sistema existente, primero se valida la realidad: flujos reales, integraciones y dueños. Sobre ese DFD actualizado sí tiene sentido aplicar STRIDE.",
      "Un pentest aporta evidencia de explotabilidad, pero no sustituye al modelo: no recorre de forma sistemática todos los elementos ni las fronteras."
    ],
    explanation: "**With an existing system in place**, la fuente de verdad es la evidencia (flujos, inventario, configuración), no la documentación antigua. Pistas: *in production for eight years* + *diagram dates from the original project* + *integrations added since* → **drift**.",
    ref: T + "aplicabilidad",
    tags: ["threat-modeling", "existing-system", "data-flows"]
  },
  {
    id: "1.4-11",
    obj: "1.4",
    type: "single",
    diff: 3,
    stem: "The threat modeling team built the following attack tree for the HR payroll portal. Leaf values estimate the attacker's cost (higher is harder). MFA is already enforced for all HR users.<pre>GOAL: Read payroll records                          [OR]\n├─ A. Use an HR administrator's session             [AND]\n│   ├─ A1. Phish the administrator's password       cost 2\n│   └─ A2. Defeat the MFA prompt                    cost 6\n├─ B. Exploit the unpatched VPN appliance           cost 3\n└─ C. Bribe a payroll clerk                         cost 7</pre>Which control should be implemented FIRST?",
    stem_es: "El equipo construyó este attack tree para el portal de nóminas. Los valores de las hojas estiman el coste para el atacante (más alto, más difícil). El MFA ya es obligatorio para todo RR. HH. ¿Qué control debería implantarse PRIMERO?",
    choices: [
      "Phishing awareness training for HR administrators",
      "Phishing-resistant MFA for HR administrators",
      "Background checks and job rotation for payroll clerks",
      "Patching or replacing the VPN appliance"
    ],
    answer: 3,
    rationale: [
      "La rama A es un AND: 2 + 6 = 8. Ya es la más cara gracias al MFA; formar ayuda, pero no corta el camino más barato.",
      "Mejorar el MFA encarece una rama (A) que ya es la más cara.",
      "La rama C cuesta 7: es real, pero más cara que B.",
      "B cuesta 3, el mínimo del OR raíz (8, 3, 7): es el camino más barato para el atacante y el primero que hay que cortar."
    ],
    explanation: "En un **attack tree**, OR = mínimo de los hijos y AND = suma. A = 2 + 6 = 8, B = 3, C = 7 → la raíz vale 3 por **B**. Tras parchear, recalcula: la siguiente prioridad sería C (7).",
    ref: T + "attack-trees",
    tags: ["attack-tree", "prioritization"]
  },
  {
    id: "1.4-12",
    obj: "1.4",
    type: "single",
    diff: 2,
    stem: "During an architecture review, a security architect learns that internal microservices accept any request that arrives from inside the cluster network without authentication, because the API gateway already authenticates external users. Which of the following BEST describes this finding and the recommended change?",
    stem_es: "En una revisión de arquitectura, el arquitecto descubre que los microservicios internos aceptan sin autenticación cualquier petición que llegue desde dentro de la red del clúster, porque el API gateway ya autentica a los usuarios externos. ¿Qué describe MEJOR este hallazgo y el cambio recomendado?",
    choices: [
      "An antipattern of implicit trust; authenticate and authorize every service-to-service call",
      "An acceptable design, because the gateway is the only trust boundary that requires controls",
      "A code defect; run SAST on each microservice and fix the reported issues",
      "A capacity risk; add a second gateway to remove the single point of failure"
    ],
    answer: 0,
    rationale: [
      "Confiar en una llamada por venir «de dentro» es un **antipattern** clásico: un solo servicio comprometido alcanza a todos. Cada llamada entre servicios debe autenticarse (mTLS, tokens) y autorizarse.",
      "Entre servicios también hay trust boundaries; tratar la red interna como confiable ignora el movimiento lateral.",
      "No es un bug que un escáner vaya a encontrar: es una decisión de diseño.",
      "La disponibilidad del gateway es otro asunto; el problema es la confianza implícita."
    ],
    explanation: "**Antipattern**: solución habitual que crea riesgo de forma sistemática, aquí la **confianza implícita por ubicación de red**. Pistas: *accept any request from inside the cluster* + *because the gateway already authenticates* → autenticar y autorizar cada llamada (Zero Trust).",
    ref: T + "antipatterns",
    tags: ["antipatterns", "trust-boundaries", "architecture-review"]
  },
  {
    id: "1.4-13",
    obj: "1.4",
    type: "single",
    diff: 1,
    stem: "A product team is writing requirements for a new password reset feature. The security architect asks the team to add abuse cases. Which of the following is an abuse case?",
    stem_es: "Un equipo de producto redacta los requisitos de una nueva función de restablecimiento de contraseña. El arquitecto pide añadir abuse cases. ¿Cuál de estos es un abuse case?",
    choices: [
      "As a customer, I want to reset my password using a link sent to my registered email address",
      "As an attacker, I want to reset other users' passwords; the system must verify ownership and alert",
      "The reset page must load in less than two seconds for at least 95 percent of all requests",
      "The reset feature must pass an automated DAST scan in the pipeline before every single production release"
    ],
    answer: 1,
    rationale: [
      "Es un **use case**: describe el uso legítimo que el sistema debe permitir.",
      "Un **abuse case** describe cómo un actor hostil usaría la función para causar daño y qué debe hacer el sistema para impedirlo; de él salen requisitos y pruebas.",
      "Es un requisito no funcional de rendimiento.",
      "Es una actividad de prueba; no describe el uso malicioso que la prueba debe cubrir."
    ],
    explanation: "**Abuse case** (*misuse case*): «como atacante, quiero…; el sistema debe…». Referencias como el **OWASP ASVS** ayudan a convertirlos en requisitos verificables.",
    ref: T + "abuse-cases",
    tags: ["abuse-cases", "secure-design", "owasp"]
  },
  {
    id: "1.4-14",
    obj: "1.4",
    type: "multi",
    diff: 3,
    stem: "A retailer's security architect is determining the external attack surface before a threat modeling workshop. The findings so far are:<pre>- Certificate transparency logs list 37 subdomains; the CMDB lists 22\n- promo.retail.example is a CNAME to a deleted cloud storage bucket\n- Proxy logs: 410 users upload files to an unapproved file-sharing SaaS\n- IdP: 64 enabled accounts of employees who left over 90 days ago\n- A logistics vendor holds a site-to-site VPN with any/any rules</pre>Which of the following actions should the architect recommend?",
    stem_es: "El arquitecto de un minorista determina la superficie de ataque externa antes de un taller de threat modeling. Los hallazgos son: 37 subdominios en certificate transparency frente a 22 en la CMDB; un CNAME que apunta a un bucket cloud eliminado; 410 usuarios subiendo archivos a un SaaS no aprobado; 64 cuentas activas de exempleados; y una VPN de un proveedor logístico con reglas any/any. ¿Qué acciones debería recomendar?",
    choices: [
      "Remove or reclaim the dangling DNS record that points to the deleted bucket",
      "Disable the orphaned accounts and add them to a recurring access review",
      "Restrict the vendor VPN to the specific hosts and ports the vendor needs",
      "Add the 15 unknown subdomains to the CMDB and close the finding",
      "Block all SaaS traffic at the proxy until a full CASB project is complete",
      "Ask the logistics vendor to sign a new NDA and keep the current VPN rules"
    ],
    answer: [0, 1, 2],
    rationale: [
      "Un CNAME que apunta a un recurso cloud eliminado permite que un tercero reclame ese nombre (*subdomain takeover*) y sirva contenido bajo tu dominio: hay que eliminar o recuperar el registro.",
      "Las cuentas activas de exempleados son **unsanctioned/orphaned accounts**: superficie directa para el acceso no autorizado.",
      "Una **third-party connection** con reglas any/any convierte al proveedor en una puerta a toda la red: least privilege por host y puerto.",
      "Registrarlos no basta: hay que identificar el dueño, el propósito y la exposición de cada uno, y retirar lo que sobra.",
      "Bloquear todo el SaaS rompe procesos; lo razonable es decidir app por app y ofrecer una alternativa aprobada.",
      "Un NDA no limita técnicamente el acceso que concede el túnel."
    ],
    explanation: "**Enumeration/discovery** combina fuentes externas (*certificate transparency*, DNS), de identidad (IdP), de red (proxy, VPN) y la CMDB. Cada hallazgo es un sub-tema: *public digital presence*, *unsanctioned assets/accounts*, *cloud services discovery* y *third-party connections*.",
    ref: T + "enumeracion",
    tags: ["enumeration", "attack-surface", "third-party"]
  },
  /* ------------------------------------------------------------------ 1.5 */
  {
    id: "1.5-01",
    obj: "1.5",
    type: "single",
    diff: 2,
    stem: "A company deploys an AI assistant that summarizes incoming customer emails and can call a tool to send replies on behalf of the support team. During testing, the red team shows that text hidden in an external email can make the assistant send messages that the support agent never requested. Which of the following would BEST reduce the impact of this issue?",
    stem_es: "Una empresa despliega un asistente de IA que resume los correos entrantes de clientes y puede llamar a una herramienta para enviar respuestas en nombre de soporte. En las pruebas, el red team demuestra que un texto oculto en un correo externo puede hacer que el asistente envíe mensajes que el agente nunca pidió. ¿Qué reduciría MEJOR el impacto?",
    choices: [
      "Add a sentence to the system prompt instructing the model to ignore instructions found in emails",
      "Limit the tool to creating drafts and require human approval before any reply is sent",
      "Switch to a larger model with a longer context window and a lower temperature setting",
      "Encrypt the mailbox at rest and enforce TLS between the mail server and the assistant"
    ],
    answer: 1,
    rationale: [
      "Es texto contra texto: puede reducir algunos casos, pero no es un control fiable frente a la inyección indirecta.",
      "Asume que la inyección puede funcionar y limita su impacto: el asistente solo crea borradores (least privilege) y una persona aprueba el envío (human-in-the-loop).",
      "El tamaño del modelo o la temperatura no crean una frontera entre instrucciones y datos.",
      "El cifrado protege la confidencialidad en reposo y en tránsito; la instrucción oculta llega igualmente al modelo."
    ],
    explanation: "**Indirect prompt injection**: instrucciones ocultas en contenido que el modelo procesa. Como no hay filtro perfecto, el control fuerte es arquitectónico: **least privilege** en las herramientas y **aprobación humana** para acciones de impacto. Pistas: *text hidden in an external email* + *send messages*.",
    ref: T + "amenazas-modelo",
    tags: ["prompt-injection", "excessive-agency", "human-in-the-loop"]
  },
  {
    id: "1.5-02",
    obj: "1.5",
    type: "single",
    diff: 2,
    stem: "A customer portal displays answers generated by an LLM chatbot by inserting the model's response directly into the page's HTML. A penetration tester shows that a crafted question causes the response to include active script content that runs in other users' browsers when the conversation is shared. Which of the following BEST mitigates this vulnerability?",
    stem_es: "Un portal de clientes muestra las respuestas de un chatbot con LLM insertándolas directamente en el HTML de la página. Un pentester demuestra que una pregunta preparada hace que la respuesta incluya script activo que se ejecuta en el navegador de otros usuarios cuando se comparte la conversación. ¿Qué mitiga MEJOR esta vulnerabilidad?",
    choices: [
      "Lower the model's temperature so that its responses become more predictable",
      "Expand the system prompt with detailed HTML formatting rules that the model must follow",
      "Rate-limit the number of questions each customer can submit per minute",
      "Encode the model's output before rendering it and enforce a Content Security Policy"
    ],
    answer: 3,
    rationale: [
      "La temperatura cambia la variabilidad del texto; no impide que la salida contenga marcado activo.",
      "Pedir al modelo que no genere HTML peligroso es un control débil: el modelo puede ser manipulado.",
      "El rate limiting frena el abuso masivo, pero basta una sola respuesta maliciosa.",
      "Es **insecure output handling**: la salida del modelo es no confiable y debe codificarse o sanearse para su contexto (HTML) antes de mostrarse; la CSP añade una segunda capa."
    ],
    explanation: "Trata la salida del LLM como **entrada no confiable**: *output encoding*, validación y CSP. Pistas: *inserting the response directly into the page's HTML* + *script runs in other users' browsers*.",
    ref: T + "amenazas-modelo",
    tags: ["insecure-output-handling", "xss", "llm"]
  },
  {
    id: "1.5-03",
    obj: "1.5",
    type: "single",
    diff: 2,
    stem: "An insurer's internal assistant answers questions from a knowledge base that is rebuilt every night from several sources, including a partner collaboration space where external partners can edit pages. After a partner account is compromised, the assistant starts recommending an incorrect claims procedure that benefits the attacker. Which control would BEST prevent this in the future?",
    stem_es: "El asistente interno de una aseguradora responde con una base de conocimiento que se reconstruye cada noche desde varias fuentes, incluido un espacio de colaboración que pueden editar socios externos. Tras comprometerse la cuenta de un socio, el asistente empieza a recomendar un procedimiento de siniestros incorrecto que beneficia al atacante. ¿Qué control lo evitaría MEJOR en el futuro?",
    choices: [
      "Ingest only curated, owner-approved sources and record the provenance of each document",
      "Retrieve more documents for each question so that incorrect pages are outvoted by correct ones",
      "Fine-tune the model every month on the same knowledge base to improve answer accuracy",
      "Rate-limit the assistant so that no user can ask more than 50 questions per hour"
    ],
    answer: 0,
    rationale: [
      "Es **poisoning** a través del pipeline de ingesta (**AI pipeline injection**): controlar qué fuentes entran, con dueño y revisión, y registrar procedencia y versiones permite prevenir y revertir.",
      "Recuperar más documentos no da integridad: el contenido envenenado sigue entrando y puede dominar la respuesta.",
      "Entrenar con datos envenenados graba el problema en el propio modelo.",
      "El rate limiting protege frente a abuso y DoS, no frente a datos manipulados."
    ],
    explanation: "**Training data poisoning** y **AI pipeline injections** se combaten en el pipeline: fuentes verificadas, control de acceso a la ingesta, **data provenance**, integridad y versionado. Pistas: *rebuilt every night* + *external partners can edit* + *compromised account*.",
    ref: T + "ataques-ia",
    tags: ["data-poisoning", "ai-pipeline", "rag"]
  },
  {
    id: "1.5-04",
    obj: "1.5",
    type: "single",
    diff: 1,
    stem: "The security team observes that credential phishing emails targeting employees are now well written, personalized with details from public profiles and nearly indistinguishable from legitimate messages. Which of the following would BEST reduce the impact of these campaigns?",
    stem_es: "El equipo de seguridad observa que los correos de phishing de credenciales están ahora bien redactados, personalizados con datos de perfiles públicos y son casi indistinguibles de los legítimos. ¿Qué reduciría MEJOR el impacto de estas campañas?",
    choices: [
      "Teach employees to look for spelling and grammar errors in suspicious emails",
      "Ask employees to remove their professional profiles from social networks",
      "Deploy phishing-resistant MFA, such as FIDO2 security keys, for all users",
      "Configure the email gateway to block every message that contains a link"
    ],
    answer: 2,
    rationale: [
      "La IA generativa elimina precisamente las faltas: esa señal ya no es fiable.",
      "No es realista ni elimina la información que ya es pública.",
      "Aunque el correo sea perfecto, FIDO2 liga la autenticación al dominio legítimo: una credencial capturada en una web falsa no sirve. Ataca el impacto, no el engaño.",
      "Bloquear todos los enlaces rompe el negocio; no es una medida proporcionada."
    ],
    explanation: "La **AI-enabled social engineering** hace el phishing más creíble y escalable. Lo más robusto es quitar valor a la credencial con **MFA phishing-resistant** y orientar la formación a verificar peticiones inusuales.",
    ref: T + "ataques-ia",
    tags: ["social-engineering", "ai-enabled-attacks", "fido2"]
  },
  {
    id: "1.5-05",
    obj: "1.5",
    type: "single",
    diff: 2,
    stem: "A data science team wants to download a pre-trained model from a public model hub and deploy it in production to classify support tickets. Which of the following should the security architect require FIRST?",
    stem_es: "Un equipo de ciencia de datos quiere descargar un modelo preentrenado de un repositorio público y desplegarlo en producción para clasificar tickets de soporte. ¿Qué debería exigir PRIMERO el arquitecto?",
    choices: [
      "Verify the model's provenance and integrity and record it in an AI-BOM",
      "Confirm that the model has a high number of downloads and good community ratings",
      "Deploy the model in production and monitor its accuracy closely for the first month",
      "Fine-tune the model on internal tickets so that it no longer depends on its original data"
    ],
    answer: 0,
    rationale: [
      "Es **AI supply chain**: verificar origen y firma o hash, preferir formatos que solo contienen pesos (algunos formatos de serialización ejecutan código al cargarse) e inventariarlo en un AI-BOM antes de desplegar.",
      "La popularidad no prueba integridad: también se publican modelos manipulados que parecen populares.",
      "Desplegar primero invierte el orden: un modelo malicioso puede comprometer el entorno al cargarse.",
      "El fine-tuning no elimina comportamientos implantados ni código malicioso en el archivo del modelo."
    ],
    explanation: "**Supply chain vulnerabilities** en IA: modelos, datasets, plug-ins y librerías de terceros. Controles: procedencia, integridad, escaneo, formatos seguros e inventario (**AI-BOM/ML-BOM**). Pistas: *public model hub* + *FIRST*.",
    ref: T + "amenazas-modelo",
    tags: ["ai-supply-chain", "ai-bom"]
  },
  {
    id: "1.5-06",
    obj: "1.5",
    type: "single",
    diff: 3,
    stem: "A hospital exposes an API that returns a diagnosis prediction together with the model's detailed confidence scores. Researchers demonstrate that, by submitting many carefully chosen queries, they can reconstruct recognizable attributes of patients whose records were used in training. Which of the following BEST addresses this risk?",
    stem_es: "Un hospital expone una API que devuelve una predicción diagnóstica junto con las puntuaciones de confianza detalladas del modelo. Unos investigadores demuestran que, enviando muchas consultas elegidas con cuidado, pueden reconstruir atributos reconocibles de pacientes cuyos registros se usaron en el entrenamiento. ¿Qué aborda MEJOR este riesgo?",
    choices: [
      "Watermark the model's outputs so that unauthorized copies can be identified later",
      "Encrypt the training dataset at rest with a customer-managed key in the cloud",
      "Place the API behind a web application firewall with the default rule set",
      "Use differential privacy, return only labels and rate-limit each client"
    ],
    answer: 3,
    rationale: [
      "El watermarking ayuda contra el **model theft** (demostrar que una copia es tuya), no contra la reconstrucción de datos.",
      "El cifrado en reposo protege el dataset almacenado; el ataque usa la API, no el almacenamiento.",
      "Las consultas tienen forma legítima; las reglas genéricas de un WAF no las distinguen.",
      "Es **model inversion**: la salida filtra información del entrenamiento. Differential privacy limita lo que el modelo memoriza de cada persona, devolver solo la etiqueta reduce la señal y el rate limiting encarece las consultas masivas."
    ],
    explanation: "**Model inversion** = reconstruir datos sensibles del entrenamiento a partir de las salidas. Pistas: *detailed confidence scores* + *many carefully chosen queries* + *reconstruct attributes of patients*. No lo confundas con **model theft** (robar o replicar el modelo).",
    ref: T + "amenazas-modelo",
    tags: ["model-inversion", "privacy", "differential-privacy"]
  },
  {
    id: "1.5-07",
    obj: "1.5",
    type: "single",
    diff: 2,
    stem: "A bank plans to replace its rule-based loan approval process with a deep learning model that is more accurate but cannot explain individual decisions. Regulators require the bank to give applicants the main reasons for an adverse decision, and the ethics committee is concerned about bias. Which of the following should the CISO recommend?",
    stem_es: "Un banco quiere sustituir su aprobación de préstamos basada en reglas por un modelo de deep learning más preciso, pero incapaz de explicar decisiones individuales. El regulador exige dar a los solicitantes los motivos principales de una denegación y el comité de ética teme sesgos. ¿Qué debería recomendar la CISO?",
    choices: [
      "Deploy the deep learning model because higher accuracy reduces the bank's overall credit risk",
      "Publish the model's source code so that applicants can review how decisions are made",
      "Require explainability, bias testing and human review of adverse decisions before approval",
      "Transfer the risk by contracting a vendor to host the model and handle complaints"
    ],
    answer: 2,
    rationale: [
      "La precisión no cubre la obligación de explicar ni el riesgo de discriminación: el requisito regulatorio seguiría sin cumplirse.",
      "Publicar el código no explica una decisión concreta y expone propiedad intelectual.",
      "**Explainable vs non-explainable**: si la decisión afecta a personas y hay que justificarla, se exige explicabilidad (modelo explicable o técnicas de explicación), pruebas de sesgo y revisión humana dentro de la **ethical governance**.",
      "Se puede externalizar la operación, pero no la responsabilidad ante el regulador (accountability)."
    ],
    explanation: "Decisiones automatizadas que afectan a derechos → **explainability** + **human review** + pruebas de sesgo, aprobadas por un proceso de **AI governance** (por ejemplo, NIST AI RMF). Pistas: *cannot explain individual decisions* + *regulators require reasons* + *bias*.",
    ref: T + "ia-legal",
    tags: ["explainability", "ethical-governance", "ai-governance"]
  },
  {
    id: "1.5-08",
    obj: "1.5",
    type: "single",
    diff: 1,
    stem: "A CASB report shows that hundreds of employees paste source code and customer records into several public generative AI websites. The business wants to keep the productivity benefits of AI. What should the security team do FIRST?",
    stem_es: "Un informe del CASB muestra que cientos de empleados pegan código fuente y registros de clientes en varias webs públicas de IA generativa. El negocio quiere mantener los beneficios de productividad de la IA. ¿Qué debería hacer PRIMERO el equipo de seguridad?",
    choices: [
      "Block all generative AI websites permanently at the secure web gateway",
      "Define an AI acceptable use policy with approved tools and permitted data classes",
      "Send a company-wide email that reminds employees to be careful when using AI tools",
      "Purchase cyber insurance that covers data leaked through AI services"
    ],
    answer: 1,
    rationale: [
      "Prohibir todo empuja el uso a la sombra (*shadow AI*) y renuncia al beneficio que el negocio quiere conservar.",
      "La política define qué herramientas están aprobadas (con contrato que impida retener o entrenar con tus datos) y qué datos se pueden usar; después se aplica con DLP/CASB y formación.",
      "Un recordatorio sin política ni controles técnicos no define qué está permitido ni cambia el comportamiento.",
      "El seguro transfiere parte del impacto económico, pero no reduce la fuga."
    ],
    explanation: "La **sensitive information disclosure to the model** se gobierna primero con una **organizational policy on the use of AI** (herramientas aprobadas, datos permitidos) y se refuerza con **DLP**/CASB. Pistas: *keep the productivity benefits* + *FIRST*.",
    ref: T + "ia-legal",
    tags: ["ai-policy", "sensitive-information-disclosure", "dlp"]
  },
  {
    id: "1.5-09",
    obj: "1.5",
    type: "multi",
    diff: 2,
    stem: "An accounts payable clerk joins an urgent video call in which the CFO and the controller, whose faces and voices appear genuine, instruct the clerk to wire $1.8 million to a new supplier account before the end of the day and to keep the request confidential. Which of the following controls would BEST prevent this type of fraud?",
    stem_es: "Una empleada de cuentas a pagar entra en una videollamada urgente en la que el CFO y el controller, con caras y voces aparentemente auténticas, le ordenan transferir 1,8 millones de dólares a una cuenta nueva de un proveedor antes de terminar el día y mantenerlo en secreto. ¿Qué controles evitarían MEJOR este tipo de fraude?",
    choices: [
      "Verify payment instructions by calling the requester back at a number from the corporate directory",
      "Require dual authorization for wire transfers above a defined threshold",
      "Ask the requester to turn on the camera so that the clerk can see their face",
      "Allow urgent transfers requested by executives to bypass the approval workflow",
      "Upgrade the video conferencing platform to the latest version",
      "Use voice recognition to confirm the identity of the executives on the call"
    ],
    answer: [0, 1],
    rationale: [
      "**Out-of-band verification**: un canal distinto y un contacto que no sale de la llamada; un deepfake no controla tu directorio.",
      "La doble autorización evita que una sola persona engañada mueva el dinero (separación de funciones).",
      "La cara ya era convincente: en un deepfake interactivo, ver a la persona no prueba que lo sea.",
      "Saltarse el proceso por urgencia es exactamente lo que busca el atacante.",
      "Actualizar la plataforma no detecta a un participante sintético.",
      "La voz también se sintetiza: el reconocimiento de voz deja de ser un factor fiable."
    ],
    explanation: "**Deepfake (interactivity)**: suplantación en tiempo real. La defensa es de **proceso**: verificación por otro canal con un contacto conocido y doble aprobación. Pistas: *video call* + *urgent* + *keep the request confidential* + *new supplier account*.",
    ref: T + "ataques-ia",
    tags: ["deepfake", "out-of-band-verification", "bec"]
  },
  {
    id: "1.5-10",
    obj: "1.5",
    type: "single",
    diff: 2,
    stem: "Threat intelligence indicates that attackers are using AI tools to produce working exploits within days of a vulnerability being published. The company's patch policy allows 30 days for critical vulnerabilities on internet-facing systems. Which of the following is the BEST response?",
    stem_es: "La inteligencia de amenazas indica que los atacantes usan herramientas de IA para obtener exploits funcionales a los pocos días de publicarse una vulnerabilidad. La política de parcheo de la empresa da 30 días para las vulnerabilidades críticas de sistemas expuestos a Internet. ¿Cuál es la MEJOR respuesta?",
    choices: [
      "Keep the 30-day window but apply patches only to vulnerabilities rated CVSS 9.0 or higher",
      "Move every internet-facing system behind the corporate VPN for all remote access",
      "Wait for security vendors to publish exploit signatures before scheduling the patches",
      "Shorten patch SLAs for exposed, exploited flaws and use virtual patching meanwhile"
    ],
    answer: 3,
    rationale: [
      "Filtrar solo por CVSS ignora la explotación real y mantiene una ventana que el atacante ya supera.",
      "No todos los servicios públicos pueden ocultarse tras una VPN (web, APIs de clientes) y la VPN no corrige la vulnerabilidad.",
      "Esperar firmas deja expuesto el sistema durante la ventana más peligrosa.",
      "**Agile patching**: si el tiempo hasta la explotación se reduce, la ventana de parcheo también; mientras tanto, *virtual patching* (WAF/IPS) y priorización por explotación activa (CISA KEV) y exposición."
    ],
    explanation: "La **automated exploit generation** comprime el tiempo entre publicación y explotación. Respuesta: **parcheo ágil** priorizado por exposición y explotación activa, con *virtual patching* como puente.",
    ref: T + "ataques-ia",
    tags: ["automated-exploit-generation", "patch-management", "virtual-patching"]
  },
  {
    id: "1.5-11",
    obj: "1.5",
    type: "single",
    diff: 1,
    stem: "Developers have started committing code suggested by an AI coding assistant without reviewing it, and a recent release included an injection flaw that came from one of those suggestions. Which risk of AI usage does this BEST illustrate?",
    stem_es: "Los desarrolladores han empezado a subir sin revisar el código que sugiere un asistente de IA, y una versión reciente incluyó un fallo de inyección procedente de una de esas sugerencias. ¿Qué riesgo del uso de IA ilustra MEJOR?",
    choices: ["Model theft", "Overreliance", "Model inversion", "Model denial of service"],
    answer: 1,
    rationale: [
      "Nadie se ha llevado el modelo.",
      "**Overreliance**: aceptar la salida del modelo sin verificarla. Controles: revisión humana, SAST en el pipeline y política de uso.",
      "No se reconstruyen datos del entrenamiento.",
      "No hay agotamiento de recursos."
    ],
    explanation: "**Overreliance** (*automation bias*): la salida de un modelo puede ser incorrecta o insegura aunque parezca segura. Pistas: *without reviewing it* + *flaw that came from one of those suggestions*.",
    ref: T + "riesgos-uso",
    tags: ["overreliance", "secure-coding"]
  },
  {
    id: "1.5-12",
    obj: "1.5",
    type: "single",
    diff: 3,
    stem: "After an internal AI assistant is launched, a junior employee asks it about executive compensation and receives figures taken from HR documents that the employee is not permitted to open. The retrieval index was built by a service account with read access to all document libraries. Which of the following is the BEST remediation?",
    stem_es: "Tras lanzar un asistente interno de IA, un empleado junior le pregunta por la remuneración de los directivos y recibe cifras extraídas de documentos de RR. HH. que no tiene permiso para abrir. El índice de recuperación lo construyó una cuenta de servicio con lectura sobre todas las bibliotecas. ¿Cuál es la MEJOR corrección?",
    choices: [
      "Add an instruction to the system prompt that forbids the model from discussing compensation",
      "Encrypt the vector database at rest with a key stored in the HSM",
      "Enforce document permissions at retrieval time using the identity of the requesting user",
      "Retrain the model so that it forgets the compensation figures"
    ],
    answer: 2,
    rationale: [
      "Una instrucción no es un control de acceso: otra redacción de la pregunta la esquiva, y el resto de documentos sensibles sigue expuesto.",
      "El cifrado en reposo no cambia quién puede consultar el índice a través del asistente.",
      "**Permission-aware retrieval** (*security trimming*): el asistente solo recupera lo que el usuario que pregunta podría abrir. Corrige la causa: el índice ignoraba los permisos.",
      "Los datos no están en el modelo, sino en el índice de RAG; reentrenar no elimina el acceso."
    ],
    explanation: "**Sensitive information disclosure from the model**: en RAG el modelo responde con lo que recupera. Si el índice se construye con una cuenta que lo lee todo y no filtra por usuario, el asistente se convierte en un atajo para saltarse los permisos. Pistas: *not permitted to open* + *service account with read access to all*.",
    ref: T + "riesgos-uso",
    tags: ["sensitive-information-disclosure", "rag", "access-control"]
  },
  {
    id: "1.5-13",
    obj: "1.5",
    type: "multi",
    diff: 3,
    stem: "A company is piloting an AI digital worker that triages IT tickets. The proposed configuration is shown below.<pre>identity:   svc-ai-worker (application permission, tenant-wide)\nmailbox:    read/write ALL mailboxes, send as any user\ntickets:    admin (create, close, delete, change SLA)\ntools:      ticket_lookup, kb_search, shell_exec, email_send\napproval:   none\nlogging:    disabled</pre>The worker only needs to read tickets, search the knowledge base and propose responses for human agents. Which of the following changes BEST address the risks in this configuration?",
    stem_es: "Una empresa prueba un digital worker de IA que clasifica tickets de IT con la configuración mostrada (identidad de aplicación para todo el tenant, lectura y escritura de todos los buzones, admin de tickets, herramientas de shell y envío de correo, sin aprobación y sin logs). Solo necesita leer tickets, buscar en la base de conocimiento y proponer respuestas a los agentes. ¿Qué cambios abordan MEJOR los riesgos?",
    choices: [
      "Use delegated, read-only scopes for tickets and remove mailbox access and send permissions",
      "Remove the shell_exec and email_send tools and require agent approval for proposed responses",
      "Enable logging of prompts, tool calls and outputs, tied to the requesting user",
      "Keep the permissions but add a system prompt that lists the actions the worker must not take",
      "Rotate the service account secret every 30 days to limit the impact of credential theft",
      "Increase the model's context window so that it can read the entire ticket history"
    ],
    answer: [0, 1, 2],
    rationale: [
      "Reduce los **permissions** a lo que pide el caso de uso: leer tickets, sin acceso al correo ni capacidad de enviar como otros.",
      "Quitar herramientas innecesarias reduce la **excessive agency** (funcionalidad), y la aprobación del agente añade **human-in-the-loop**.",
      "Sin logs no se puede investigar ni detectar abuso; registrar con la identidad del usuario da trazabilidad.",
      "El system prompt no es un control de acceso: los permisos reales seguirían siendo de administrador.",
      "Rotar el secreto es buena higiene, pero no reduce los privilegios excesivos, que son el problema.",
      "Más contexto no aporta seguridad y amplía los datos expuestos al modelo."
    ],
    explanation: "La **excessive agency** tiene tres causas: demasiada **funcionalidad**, demasiados **permisos** y demasiada **autonomía**. Se corrige con scopes mínimos y delegados, menos herramientas, aprobación humana y registro (guardrails). Pista: *only needs to read tickets, search the knowledge base and propose responses*.",
    ref: T + "asistentes",
    tags: ["excessive-agency", "least-privilege", "ai-assistants"]
  },
  {
    id: "1.5-14",
    obj: "1.5",
    type: "match",
    diff: 2,
    stem: "A security architect is reviewing the design of a customer-facing AI assistant and the company's response plans. Match each finding to the control that BEST addresses it.",
    stem_es: "Un arquitecto revisa el diseño de un asistente de IA para clientes y los planes de respuesta de la empresa. Empareja cada hallazgo con el control que mejor lo aborda.",
    pairs: [
      ["Retrieved web pages may contain hidden instructions for the model", "Treat retrieved content as untrusted data separated from instructions"],
      ["A plug-in passes free-form text from the model straight into database queries", "Strict parameter schemas and parameterized queries in the plug-in"],
      ["A competitor sends millions of systematic queries to replicate the model", "Per-client rate limits and query pattern monitoring"],
      ["Customers must know when they are talking to an automated agent", "Disclosure of AI usage in the chat interface"],
      ["Users submit extremely long prompts that exhaust GPU capacity", "Input size limits and token quotas per user"],
      ["A fabricated video of the CEO announcing a product recall spreads online", "Crisis communication plan with verifiable official statements"]
    ],
    extra: ["Differential privacy during training"],
    explanation: "**Prompt injection** → separar y desconfiar del contenido recuperado; **unsecured plug-in design** → esquemas estrictos y consultas parametrizadas; **model theft** → límites por cliente y monitorización de patrones; **disclosure of AI usage** → transparencia en la interfaz; **model DoS** → límites de tamaño y cuotas; **deepfake (digital media)** → comunicación de crisis con comunicados verificables. La *differential privacy* protege frente a model inversion, que no aparece entre los hallazgos.",
    ref: T + "ataques-ia",
    tags: ["prompt-injection", "plug-in", "model-theft", "model-dos", "deepfake", "disclosure"]
  }
];
