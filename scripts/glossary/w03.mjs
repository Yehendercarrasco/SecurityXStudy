// scripts/glossary/w03.mjs — Semana 03: Threat modeling (1.4) + AI adoption challenges (1.5)
export default [
  /* ------------------------------------------------------- 1.4 threat modeling */
  {
    en: "Threat modeling (to threat model a system)",
    es: "Modelado de amenazas",
    def: "Análisis estructurado de una representación del sistema para identificar qué puede salir mal, priorizarlo y decidir controles. Se hace en diseño y se actualiza con cada cambio relevante.",
    ex: "The architect will **conduct a threat model** of the payment API before development begins."
  },
  {
    en: "Motivation (financial, geopolitical, activism, notoriety, espionage)",
    es: "Motivación del actor",
    def: "El porqué del ataque: dinero, ventaja estratégica de un estado, una causa (hacktivismo), fama o robo sigiloso de información. Cambia qué activos y qué controles se priorizan.",
    ex: "The defacement campaign suggests **activism** rather than financial **motivation**."
  },
  {
    en: "Advanced persistent threat (APT)",
    es: "Amenaza persistente avanzada",
    def: "Actor con muchos recursos (a menudo estatal) que mantiene un acceso sigiloso y prolongado para espionaje o sabotaje.",
    ex: "The long dwell time and custom tooling are consistent with an **APT**."
  },
  {
    en: "Actor resources (time, money)",
    es: "Recursos del actor (tiempo, dinero)",
    def: "Tiempo para esperar meses dentro de la red y dinero para comprar exploits, infraestructura o personas. Más recursos implica más peso de la detección en el modelo.",
    ex: "A group with significant **resources** can afford to purchase zero-day exploits."
  },
  {
    en: "Supply chain access",
    es: "Acceso a la cadena de suministro",
    def: "Capacidad de comprometer a un proveedor de software o servicios para alcanzar a sus clientes, por ejemplo mediante actualizaciones troyanizadas.",
    ex: "The attackers used **supply chain access** to push a malicious update to thousands of customers."
  },
  {
    en: "Vulnerability creation",
    es: "Creación de vulnerabilidades",
    def: "Capacidad de introducir debilidades deliberadas en productos, estándares o proyectos de código abierto de los que dependen las víctimas.",
    ex: "**Vulnerability creation** in an open-source library can affect every downstream product."
  },
  {
    en: "Exploit creation (zero-day)",
    es: "Creación de exploits (día cero)",
    def: "Capacidad de desarrollar exploits propios, incluidos los de vulnerabilidades aún desconocidas para el fabricante. Frente a ella, parchear no basta.",
    ex: "Because the actor is capable of **exploit creation**, the team prioritized behavior-based detection."
  },
  {
    en: "Attack pattern",
    es: "Patrón de ataque",
    def: "Descripción abstracta y repetible de cómo se aprovecha una clase de debilidad; CAPEC los cataloga.",
    ex: "The design review used common **attack patterns** to derive security test cases."
  },
  {
    en: "Tactics, techniques, and procedures (TTPs)",
    es: "Tácticas, técnicas y procedimientos",
    def: "El qué busca (táctica), el cómo (técnica) y el detalle concreto (procedimiento) del comportamiento de un adversario.",
    ex: "Detections based on **TTPs** are harder for attackers to evade than hash-based indicators."
  },
  {
    en: "MITRE ATT&CK",
    es: "MITRE ATT&CK (base de conocimiento de tácticas y técnicas)",
    def: "Base de conocimiento de tácticas y técnicas adversarias observadas en incidentes reales, con matrices Enterprise, Mobile e ICS.",
    ex: "The SOC **mapped its detections to MITRE ATT&CK** to identify coverage gaps."
  },
  {
    en: "Detection gap analysis",
    es: "Análisis de brechas de detección",
    def: "Comparar las técnicas relevantes para tu organización con las que tus controles detectan, para priorizar nuevas fuentes de datos y reglas.",
    ex: "A **gap analysis** showed no detection for credential stuffing against the login API."
  },
  {
    en: "CAPEC",
    es: "Catálogo de patrones de ataque de MITRE",
    def: "Common Attack Pattern Enumeration and Classification: patrones de ataque con prerrequisitos, debilidades CWE relacionadas y mitigaciones; útil en diseño y desarrollo.",
    ex: "Developers used **CAPEC** entries to write abuse cases for the new login flow."
  },
  {
    en: "Cyber Kill Chain",
    es: "Cadena de intrusión de Lockheed Martin",
    def: "Modelo de siete fases secuenciales (reconnaissance, weaponization, delivery, exploitation, installation, C2, actions on objectives); cortar una fase detiene la intrusión.",
    ex: "Blocking the beaconing traffic **broke the kill chain** at the command-and-control phase."
  },
  {
    en: "Diamond Model of Intrusion Analysis",
    es: "Modelo del diamante",
    def: "Describe cada evento de intrusión con cuatro vértices: adversary, capability, infrastructure y victim, más meta-features como timestamp, phase y result.",
    ex: "Using the **Diamond Model**, the analyst linked the infrastructure to a known capability."
  },
  {
    en: "Pivoting (to pivot)",
    es: "Pivotar (en análisis de inteligencia)",
    def: "Usar un dato conocido (por ejemplo, una IP de C2) para descubrir elementos relacionados: otros dominios, malware, víctimas o el adversario.",
    ex: "The analyst **pivoted** from the C2 IP address to five additional malicious domains."
  },
  {
    en: "STRIDE (per element)",
    es: "STRIDE (por elemento del DFD)",
    def: "Seis categorías de amenaza que niegan una propiedad: spoofing, tampering, repudiation, information disclosure, denial of service y elevation of privilege. Se aplican según el tipo de elemento del DFD.",
    ex: "Apply **STRIDE per element**, starting with the flows that cross trust boundaries."
  },
  {
    en: "Repudiation",
    es: "Repudio",
    def: "Amenaza de que alguien niegue haber realizado una acción y no se pueda probar lo contrario. Se mitiga con identidad individual y audit logs a prueba de manipulación.",
    ex: "Shared accounts create a **repudiation** risk because approvals cannot be attributed."
  },
  {
    en: "Elevation of privilege (EoP)",
    es: "Elevación de privilegios",
    def: "Obtener permisos que no corresponden, por ejemplo un usuario estándar que invoca funciones de administración. Se mitiga con autorización en el servidor y least privilege.",
    ex: "A customer token calling the admin endpoint is an **elevation of privilege** threat."
  },
  {
    en: "Data flow diagram (DFD)",
    es: "Diagrama de flujo de datos",
    def: "Representación del sistema con external entities, processes, data stores, data flows y trust boundaries; es la base del threat model.",
    ex: "The team **decomposed the application** into a **DFD** before identifying threats."
  },
  {
    en: "Trust boundary",
    es: "Frontera de confianza",
    def: "Línea del diagrama donde cambia el nivel de confianza (red, privilegio, dueño o tecnología). Los flujos que la cruzan exigen autenticación, validación y cifrado.",
    ex: "The webhook from the processor **crosses a trust boundary** and must be authenticated."
  },
  {
    en: "Attack surface determination",
    es: "Determinación de la superficie de ataque",
    def: "Identificar todo lo que puede ser atacado: componentes, flujos, fronteras, código, personas, cambios organizativos y activos descubiertos interna y externamente.",
    ex: "**Attack surface determination** began with architecture reviews and asset discovery."
  },
  {
    en: "Unsanctioned asset / account",
    es: "Activo o cuenta no autorizados",
    def: "Sistema, servicio o cuenta que existe sin aprobación ni gestión de IT (shadow IT, cuentas huérfanas de exempleados).",
    ex: "Discovery found 64 **unsanctioned accounts** belonging to former employees."
  },
  {
    en: "Third-party connection",
    es: "Conexión de terceros",
    def: "Enlace técnico con un proveedor o socio (VPN, API, soporte remoto, integración OAuth) que amplía la superficie de ataque.",
    ex: "The vendor's site-to-site VPN is a **third-party connection** with overly broad rules."
  },
  {
    en: "Public digital presence",
    es: "Presencia digital pública",
    def: "Lo que la organización expone públicamente: dominios y subdominios, repositorios, información de empleados; es lo que un atacante revisa en su reconocimiento.",
    ex: "Certificate transparency logs revealed subdomains missing from the **public digital presence** inventory."
  },
  {
    en: "Mergers and acquisitions (M&A)",
    es: "Fusiones y adquisiciones",
    def: "Cambio organizativo que incorpora redes, identidades e integraciones desconocidas; exige due diligence y descubrimiento antes de conectar.",
    ex: "Before connecting the networks after the **acquisition**, enumerate the acquired company's assets."
  },
  {
    en: "Divestiture",
    es: "Desinversión (venta o escisión de una unidad)",
    def: "Separación de una parte del negocio: hay que desacoplar servicios compartidos, revocar accesos cruzados y rotar secretos.",
    ex: "During the **divestiture**, shared service accounts were rotated and cross-company trusts removed."
  },
  {
    en: "Abuse case (misuse case)",
    es: "Caso de abuso",
    def: "Descripción de cómo un actor hostil intentaría usar una función para causar daño y del control verificable que debe impedirlo.",
    ex: "Each **abuse case** was converted into a negative security test."
  },
  {
    en: "Antipattern",
    es: "Antipatrón",
    def: "Solución de diseño habitual que parece razonable pero crea riesgo sistemático, como confiar en cualquier llamada que venga de la red interna.",
    ex: "Trusting all internal traffic without authentication is a common security **antipattern**."
  },
  {
    en: "Attack tree",
    es: "Árbol de ataque",
    def: "Objetivo del atacante en la raíz, descompuesto con nodos OR (basta una rama) y AND (hacen falta todas); permite calcular el camino más barato y priorizar controles.",
    ex: "The **attack tree** showed that credential reuse was the cheapest path to the goal."
  },
  {
    en: "Attack graph",
    es: "Grafo de ataque",
    def: "Grafo generado a partir del entorno real (hosts, vulnerabilidades, permisos) que muestra cómo se encadenan pasos hasta los activos críticos.",
    ex: "The **attack graph** revealed a path from a workstation to Domain Admin."
  },
  {
    en: "OWASP",
    es: "OWASP (Open Worldwide Application Security Project)",
    def: "Fundación abierta que publica el OWASP Top 10, el API Security Top 10, el Top 10 for LLM Applications y el ASVS.",
    ex: "The team used the **OWASP Top 10** as a minimum list of web threats in the model."
  },
  /* ------------------------------------------------------------- 1.5 AI */
  {
    en: "Large language model (LLM)",
    es: "Modelo de lenguaje grande",
    def: "Modelo que genera texto a partir de un prompt; recibe instrucciones y datos por el mismo canal, lo que explica muchas de sus amenazas.",
    ex: "The **LLM** must be treated as an untrusted component in the architecture."
  },
  {
    en: "Retrieval-augmented generation (RAG)",
    es: "Generación aumentada por recuperación",
    def: "Patrón en el que la aplicación recupera documentos de una base de conocimiento y los añade al prompt para que el modelo responda con ellos.",
    ex: "The **RAG** index must enforce the user's document permissions at query time."
  },
  {
    en: "Prompt injection (direct / indirect)",
    es: "Inyección de prompts (directa / indirecta)",
    def: "Entrada que altera el comportamiento del modelo: escrita por el usuario (directa) u oculta en contenido que el modelo procesa, como correos o webs (indirecta).",
    ex: "Hidden text in the email caused an **indirect prompt injection** in the assistant."
  },
  {
    en: "Insecure output handling",
    es: "Manejo inseguro de la salida",
    def: "Otro componente confía en la salida del modelo sin validarla: la muestra como HTML, la ejecuta o la usa en consultas.",
    ex: "Rendering model responses without encoding is an **insecure output handling** flaw."
  },
  {
    en: "Training data poisoning",
    es: "Envenenamiento de datos de entrenamiento",
    def: "Manipular datos de entrenamiento, fine-tuning o de la base de conocimiento para implantar sesgos, errores o comportamientos ocultos.",
    ex: "Data provenance checks reduce the risk of **training data poisoning**."
  },
  {
    en: "Model denial of service",
    es: "Denegación de servicio del modelo",
    def: "Peticiones que consumen recursos desproporcionados y degradan el servicio o disparan el coste (denial of wallet).",
    ex: "Token quotas per user mitigate **model denial of service**."
  },
  {
    en: "AI supply chain / AI-BOM",
    es: "Cadena de suministro de IA / inventario de componentes de IA",
    def: "Modelos preentrenados, datasets, plug-ins y librerías de terceros; el AI-BOM (o ML-BOM) los inventaria con su origen y versión.",
    ex: "Verify the provenance of pre-trained models and record them in an **AI-BOM**."
  },
  {
    en: "Model theft (model extraction)",
    es: "Robo del modelo (extracción)",
    def: "Robar los pesos del modelo o replicarlo a base de consultas masivas a su API.",
    ex: "Per-client rate limits and query monitoring help detect **model extraction**."
  },
  {
    en: "Model inversion",
    es: "Inversión del modelo",
    def: "Reconstruir datos sensibles del entrenamiento (o inferir si alguien estaba en él) a partir de las salidas del modelo.",
    ex: "Returning detailed confidence scores increases the risk of **model inversion**."
  },
  {
    en: "Differential privacy",
    es: "Privacidad diferencial",
    def: "Técnica que añade ruido controlado durante el entrenamiento o las consultas para que el resultado no revele información de una persona concreta.",
    ex: "Training with **differential privacy** limits what the model memorizes about individual patients."
  },
  {
    en: "Explainable model (XAI)",
    es: "Modelo explicable (IA explicable)",
    def: "Modelo cuyas decisiones pueden justificarse (reglas, árboles o técnicas de atribución), frente a los modelos de caja negra.",
    ex: "Regulators required an **explainable model** for adverse credit decisions."
  },
  {
    en: "AI acceptable use policy",
    es: "Política de uso aceptable de IA",
    def: "Política que define herramientas de IA aprobadas, datos permitidos, usos prohibidos, revisión humana y transparencia.",
    ex: "The **AI acceptable use policy** prohibits entering customer PII into unapproved tools."
  },
  {
    en: "AI governance (NIST AI RMF, ISO/IEC 42001)",
    es: "Gobierno de la IA",
    def: "Estructura de responsables, procesos y controles para la IA; NIST AI RMF (Govern, Map, Measure, Manage) e ISO/IEC 42001 (sistema de gestión) son las referencias.",
    ex: "The **AI governance** committee must approve every new use case before deployment."
  },
  {
    en: "Deepfake (digital media / interactivity)",
    es: "Ultrafalso (medios publicados / interacción en tiempo real)",
    def: "Audio, vídeo o imagen sintéticos que suplantan a una persona, publicados (digital media) o usados en tiempo real en llamadas (interactivity).",
    ex: "The CFO on the video call was a **deepfake**, so the transfer request was fraudulent."
  },
  {
    en: "Out-of-band verification",
    es: "Verificación por un canal independiente",
    def: "Confirmar una petición sensible por un canal distinto del que la trajo y con un contacto de confianza ya conocido.",
    ex: "Require **out-of-band verification** for any change to supplier bank details."
  },
  {
    en: "Unsecured plug-in design",
    es: "Diseño inseguro de plug-ins",
    def: "Plug-ins o herramientas de un LLM que aceptan texto libre, carecen de autorización por usuario o tienen permisos excesivos.",
    ex: "The plug-in ran any query the model produced: a clear case of **unsecured plug-in design**."
  },
  {
    en: "AI pipeline injection",
    es: "Inyección en el pipeline de IA",
    def: "Introducir contenido o código malicioso en la ingesta de datos, la base de RAG, los jobs de entrenamiento o el registro de modelos.",
    ex: "Unreviewed sources in the ingestion job exposed the platform to **AI pipeline injection**."
  },
  {
    en: "Agile patching",
    es: "Parcheo ágil",
    def: "Reducir los plazos de parcheo de lo expuesto y explotado activamente, con parches virtuales como puente, porque la IA acorta el tiempo hasta la explotación.",
    ex: "Automated exploit generation requires **agile patching** of internet-facing systems."
  },
  {
    en: "Overreliance (automation bias)",
    es: "Dependencia excesiva",
    def: "Aceptar la salida del modelo sin verificarla, pese a que puede alucinar (hallucinations) o generar código inseguro.",
    ex: "Committing AI-generated code without review is a sign of **overreliance**."
  },
  {
    en: "Excessive agency",
    es: "Agencia excesiva",
    def: "El modelo o agente tiene demasiadas funciones, permisos o autonomía; se limita con least privilege, menos herramientas y aprobación humana.",
    ex: "Granting the agent permission to delete tickets created **excessive agency**."
  },
  {
    en: "Guardrails",
    es: "Barreras de protección",
    def: "Controles técnicos en la entrada, las herramientas y la salida de un sistema de IA que limitan lo que puede recibir, hacer y devolver.",
    ex: "Output **guardrails** validate and encode responses before they reach the user."
  },
  {
    en: "Human-in-the-loop (HITL)",
    es: "Supervisión humana en el circuito",
    def: "Una persona revisa o aprueba las acciones de impacto del sistema de IA antes de que se ejecuten.",
    ex: "Sending external emails requires **human-in-the-loop** approval."
  },
  {
    en: "Permission-aware retrieval",
    es: "Recuperación que respeta permisos",
    def: "En RAG, recuperar solo los documentos que el usuario que pregunta podría abrir, aplicando sus permisos en el momento de la consulta.",
    ex: "**Permission-aware retrieval** prevents the assistant from exposing HR files to all employees."
  },
  {
    en: "Disclosure of AI usage",
    es: "Transparencia sobre el uso de IA",
    def: "Informar a usuarios y clientes de que interactúan con un sistema de IA o de que un contenido se generó con IA.",
    ex: "The chatbot displays a **disclosure of AI usage** at the start of every conversation."
  }
];
