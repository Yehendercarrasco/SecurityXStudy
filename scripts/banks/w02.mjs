// scripts/banks/w02.mjs — Semana 02: Governance, Risk & Compliance (objetivos 1.1, 1.2, 1.3)
// 42 preguntas: 14 por objetivo. Stems en inglés; rationale y explicaciones en español.
const T = "semana-02-grc/teoria.html#";

export default [
  /* ============================== 1.1 GOVERNANCE ============================== */
  {
    id: "1.1-01",
    obj: "1.1",
    type: "single",
    diff: 1,
    stem: "A security manager is drafting a document that states: \"All corporate laptops must use full-disk encryption with AES-256, and encryption status must be reported to the MDM daily.\" Which type of document is the manager writing?",
    stem_es: "Un responsable de seguridad redacta un documento que dice: «Todos los portátiles corporativos deben usar cifrado de disco completo con AES-256, y el estado del cifrado debe reportarse al MDM a diario». ¿Qué tipo de documento está escribiendo?",
    choices: ["Policy", "Guideline", "Standard", "Procedure"],
    answer: 2,
    rationale: [
      "Una policy expresa la intención de la dirección a alto nivel («los datos se protegerán según su clasificación»); no fija algoritmos ni frecuencias concretas.",
      "Una guideline es una recomendación no obligatoria; el texto usa *must*, que indica obligación.",
      "Es un requisito obligatorio (*must*), específico y medible (AES-256, reporte diario al MDM): eso define un **standard**.",
      "Un procedure describiría los pasos para cifrar un portátil o comprobar su estado, no el requisito en sí."
    ],
    explanation: "**Standard** = requisito obligatorio y medible que concreta la policy. Pistas del enunciado: *must*, tecnología específica (*AES-256*) y una métrica verificable (*reported daily*).",
    ref: T + "documentacion",
    tags: ["documentation", "standard"]
  },
  {
    id: "1.1-02",
    obj: "1.1",
    type: "single",
    diff: 2,
    stem: "A hospital's endpoint standard requires an EDR agent on every Windows host. A vendor-managed MRI workstation runs an operating system that the EDR agent does not support, and the vendor will not certify any changes until next year's upgrade. What should the security architect do?",
    stem_es: "El standard de endpoints de un hospital exige un agente EDR en todos los equipos Windows. Una estación de resonancia magnética gestionada por el fabricante usa un sistema operativo que el agente no soporta, y el fabricante no certificará cambios hasta la actualización del año próximo. ¿Qué debe hacer el arquitecto de seguridad?",
    choices: [
      "Rewrite the endpoint policy to exclude all medical devices from its scope",
      "File a time-bound exception with compensating controls for risk owner approval",
      "Install the EDR agent anyway and accept the loss of vendor support for the device",
      "Disconnect the workstation from the network until the vendor releases the upgrade"
    ],
    answer: 1,
    rationale: [
      "Cambiar la policy por un caso puntual debilita el programa para todos los dispositivos médicos; un desvío concreto se gestiona como excepción.",
      "La excepción formal documenta el riesgo, añade controles compensatorios (segmentación, monitorización de red, allowlisting), la aprueba el risk owner y caduca con la actualización del fabricante.",
      "Instalar software no certificado en un equipo médico puede anular el soporte del fabricante y afectar a la seguridad del paciente: el riesgo creado es mayor.",
      "Desconectar el equipo detiene un servicio clínico; es desproporcionado cuando existen controles compensatorios."
    ],
    explanation: "Cuando un activo no puede cumplir un standard: **exception** formal → *risk assessment* → *compensating controls* → aprobación del *risk owner* → **expiration date**. Pistas: *vendor will not certify*, *until next year's upgrade* (situación temporal).",
    ref: T + "documentacion",
    tags: ["exception", "compensating-controls"]
  },
  {
    id: "1.1-03",
    obj: "1.1",
    type: "single",
    diff: 2,
    stem: "After 12 months of monthly phishing simulations, the CISO must show the board whether the awareness program is actually reducing risk. Which metric BEST demonstrates improved employee behavior?",
    stem_es: "Tras 12 meses de simulaciones de phishing mensuales, el CISO debe demostrar a la junta si el programa de concienciación está reduciendo realmente el riesgo. ¿Qué métrica demuestra MEJOR un cambio de comportamiento de los empleados?",
    choices: [
      "Percentage of staff who completed the annual course",
      "Total number of simulated phishing emails sent",
      "Average score on the post-training knowledge quiz",
      "Upward trend in the simulation report rate"
    ],
    answer: 3,
    rationale: [
      "Completar el curso es una métrica de actividad (cumplimiento): no demuestra que la gente actúe distinto ante un correo real.",
      "El volumen de correos enviados mide el esfuerzo del equipo de seguridad, no el resultado.",
      "Un cuestionario mide conocimiento declarativo justo después del curso, no el comportamiento ante un ataque.",
      "Que cada vez más empleados **reporten** los simulacros demuestra cambio de comportamiento y convierte a los usuarios en sensores del SOC; junto con un click rate decreciente, es la métrica de resultado."
    ],
    explanation: "La junta quiere métricas de **resultado**: la tendencia del **report rate** (y del *click rate*). Pistas: *demonstrates improved behavior*, *actually reducing risk*.",
    ref: T + "awareness",
    tags: ["awareness", "phishing", "metrics"]
  },
  {
    id: "1.1-04",
    obj: "1.1",
    type: "single",
    diff: 3,
    stem: "Attackers called the service desk, impersonated a traveling executive, and convinced an agent to reset the executive's MFA enrollment. The company already runs annual security awareness training for all employees. Which action would BEST prevent a recurrence?",
    stem_es: "Unos atacantes llamaron al service desk, se hicieron pasar por un ejecutivo de viaje y convencieron a un agente para que reseteara su registro de MFA. La empresa ya imparte formación anual de concienciación a todos los empleados. ¿Qué acción evitaría MEJOR que se repita?",
    choices: [
      "Require callback identity verification and role-based training for agents",
      "Run company-wide phishing simulations more frequently",
      "Move the service desk function to an outsourced provider",
      "Publish a guideline telling executives not to post their travel plans"
    ],
    answer: 0,
    rationale: [
      "El fallo es de proceso y de rol: un procedimiento obligatorio de verificación (callback al número registrado en RR. HH., aprobación del manager) más training específico para los agentes ataca exactamente el vector usado (vishing al help desk).",
      "Las simulaciones de phishing por correo no entrenan el escenario de llamada al help desk ni cambian el procedimiento de reset.",
      "Externalizar no elimina el riesgo: un proveedor sin el procedimiento adecuado caería igual y además añade riesgo de tercero.",
      "Una guideline es opcional, y la OPSEC de los ejecutivos no impide que un agente resetee MFA sin verificar la identidad."
    ],
    explanation: "Los ataques al help desk (como el de MGM Resorts en 2023) se mitigan con un **procedure** de verificación de identidad y **role-based training**. Pistas: *service desk*, *reset MFA*, *already runs annual training* (lo genérico no basta).",
    ref: T + "awareness",
    tags: ["social-engineering", "help-desk", "procedure"]
  },
  {
    id: "1.1-05",
    obj: "1.1",
    type: "single",
    diff: 1,
    stem: "An audit of the firewall change process finds that both the network manager and the CISO sign off as final approvers, and neither will take ownership of a rule change that caused an outage. Which governance tool should be used to resolve this?",
    stem_es: "Una auditoría del proceso de cambios de firewall revela que tanto el jefe de redes como el CISO firman como aprobadores finales, y ninguno asume la responsabilidad de un cambio de regla que provocó una caída. ¿Qué herramienta de gobierno debe usarse para resolverlo?",
    choices: [
      "A risk register entry that scores the likelihood of outages",
      "A service level agreement with the network operations team",
      "A RACI matrix with a single Accountable role per activity",
      "A data classification policy that covers firewall configurations"
    ],
    answer: 2,
    rationale: [
      "El risk register registra y prioriza riesgos, pero no define quién aprueba ni quién rinde cuentas en un proceso.",
      "Un SLA fija niveles de servicio medibles; no resuelve la propiedad de la aprobación.",
      "RACI asigna exactamente una A por actividad: elimina la ambigüedad sobre quién responde por aprobar los cambios de firewall.",
      "La clasificación de datos define niveles de sensibilidad; no asigna roles en el proceso de cambios."
    ],
    explanation: "*Unclear ownership* o dos aprobadores finales → **RACI** con una sola **Accountable**. Dos A equivalen a ninguna.",
    ref: T + "raci",
    tags: ["raci", "accountability"]
  },
  {
    id: "1.1-06",
    obj: "1.1",
    type: "single",
    diff: 2,
    stem: "The board of a multinational insurer wants a framework to align IT investments with enterprise goals, to separate governance responsibilities from management activities, and to measure process capability for its auditors. Which framework BEST fits these requirements?",
    stem_es: "La junta de una aseguradora multinacional quiere un marco para alinear las inversiones de TI con los objetivos de la empresa, separar las responsabilidades de gobierno de las actividades de gestión y medir la capacidad de los procesos para sus auditores. ¿Qué marco encaja MEJOR?",
    choices: ["ITIL 4", "COBIT 2019", "NIST SP 800-53", "ISO/IEC 27002"],
    answer: 1,
    rationale: [
      "ITIL 4 se centra en la gestión de servicios de TI (incidentes, cambios, niveles de servicio), no en las responsabilidades de gobierno de la junta.",
      "COBIT separa governance (EDM) de management (APO, BAI, DSS, MEA), conecta los objetivos de negocio con los de TI mediante la goals cascade y mide capability levels: exactamente lo pedido.",
      "SP 800-53 es un catálogo de controles de seguridad y privacidad, no un marco de gobierno corporativo de TI.",
      "ISO/IEC 27002 es una guía de implementación de controles de seguridad; no alinea inversiones de TI con objetivos de negocio."
    ],
    explanation: "*Align IT with enterprise goals*, *governance vs management* y *process capability* → **COBIT**. Si el escenario pidiera estandarizar incidentes y cambios, sería ITIL.",
    ref: T + "cobit-itil",
    tags: ["cobit", "itil", "governance"]
  },
  {
    id: "1.1-07",
    obj: "1.1",
    type: "single",
    diff: 2,
    stem: "An operations team performs the same low-risk certificate renewal on its load balancers every month, following a tested, documented procedure. Because the change advisory board reviews each renewal, the work is delayed by a week every time. Under ITIL change enablement, what is the BEST improvement?",
    stem_es: "Un equipo de operaciones realiza cada mes la misma renovación de certificados, de bajo riesgo, en sus balanceadores, siguiendo un procedimiento probado y documentado. Como el CAB revisa cada renovación, el trabajo se retrasa una semana cada vez. Según la práctica de change enablement de ITIL, ¿cuál es la MEJOR mejora?",
    choices: [
      "Classify each renewal as an emergency change to bypass the CAB",
      "Remove certificate renewals from change management altogether",
      "Have the CISO approve each renewal instead of the CAB",
      "Reclassify the renewal as a pre-authorized standard change"
    ],
    answer: 3,
    rationale: [
      "Emergency es para cambios urgentes que no pueden esperar; usarlo para algo rutinario abusa del proceso y reduce el control.",
      "Sacarlo del proceso elimina el registro y la trazabilidad: los standard changes también se documentan.",
      "Cambiar de aprobador no elimina la espera y concentra en el CISO aprobaciones operativas que no le corresponden.",
      "Un cambio recurrente, de bajo riesgo y con procedimiento probado es el ejemplo de **standard change**: se preautoriza una vez y se ejecuta sin pasar por el CAB, manteniendo el registro."
    ],
    explanation: "ITIL distingue cambios **standard** (preautorizados, de bajo riesgo y repetibles), **normal** (los evalúa la *change authority*/CAB) y **emergency** (urgentes). Pistas: *same low-risk*, *every month*, *tested, documented procedure*.",
    ref: T + "cobit-itil",
    tags: ["itil", "change-management"]
  },
  {
    id: "1.1-08",
    obj: "1.1",
    type: "single",
    diff: 2,
    stem: "Before patching a database cluster, the change manager cannot determine which customer-facing services depend on it. The asset inventory lists the servers, their owners, and their warranty dates. What is MOST likely missing?",
    stem_es: "Antes de parchear un clúster de base de datos, el responsable de cambios no puede determinar qué servicios de cara al cliente dependen de él. El inventario de activos lista los servidores, sus dueños y sus fechas de garantía. ¿Qué es lo que MÁS probablemente falta?",
    choices: [
      "A CMDB that maps the relationships between configuration items",
      "A software bill of materials listing each server's components",
      "An authenticated vulnerability scan of the database cluster",
      "A business impact analysis covering the database team itself"
    ],
    answer: 0,
    rationale: [
      "La CMDB guarda los configuration items y sus relaciones (*depends on*, *runs on*): es lo que permite el *change impact analysis*. El inventario solo dice qué existe y de quién es.",
      "Un SBOM lista los componentes de software de un producto; no revela qué servicios dependen del clúster.",
      "Un escaneo encuentra vulnerabilidades, pero no muestra dependencias entre servicios.",
      "La BIA prioriza procesos de negocio; sin las relaciones técnicas entre CI no sabrías qué servicios caen al parchear."
    ],
    explanation: "*Which services depend on...* o *impact of a change* → **CMDB** con relaciones entre **configuration items**. Inventario ≠ CMDB.",
    ref: T + "cmdb",
    tags: ["cmdb", "change-management", "inventory"]
  },
  {
    id: "1.1-09",
    obj: "1.1",
    type: "multi",
    diff: 1,
    stem: "A CISO is preparing the first quarterly cybersecurity report for the board of directors. Which of the following should the report emphasize?",
    stem_es: "Un CISO prepara el primer informe trimestral de ciberseguridad para la junta directiva. ¿Qué debería destacar el informe?",
    choices: [
      "Residual risk of critical business services compared with the approved risk appetite",
      "A complete export of all open vulnerabilities with their CVE identifiers",
      "Firewall rule change logs collected during the quarter",
      "Trends in key risk indicators, with the decisions requested from the board",
      "Daily SIEM alert counts for each data center",
      "The detailed configuration of the EDR policy"
    ],
    answer: [0, 3],
    rationale: [
      "La junta decide sobre riesgo de negocio: necesita ver el riesgo residual de lo crítico frente al appetite que ella misma aprobó.",
      "Un listado técnico de CVE no permite decisiones de gobierno; es material para los equipos operativos.",
      "Los logs de cambios son evidencia operativa, no información para la junta.",
      "Las tendencias de los KRI muestran hacia dónde va el riesgo, y pedir decisiones concretas (financiar, aceptar, transferir) es el propósito del reporting a la junta.",
      "El volumen de alertas es una métrica operativa del SOC, sin contexto de negocio.",
      "La configuración detallada de una herramienta no ayuda a la junta a decidir."
    ],
    explanation: "El **reporting** a la junta se hace en lenguaje de negocio: riesgo residual frente al **risk appetite**, tendencias de **KRI** y decisiones solicitadas. Pista: *board of directors* → nada de listados técnicos.",
    ref: T + "comunicacion",
    tags: ["reporting", "board", "management-commitment"]
  },
  {
    id: "1.1-10",
    obj: "1.1",
    type: "single",
    diff: 2,
    stem: "A SaaS company must maintain ISO/IEC 27001 certification, a SOC 2 Type II report, and PCI DSS compliance. Control owners complain that each auditor requests the same MFA evidence separately. Which GRC tool capability would MOST reduce this effort?",
    stem_es: "Una empresa SaaS debe mantener la certificación ISO/IEC 27001, un informe SOC 2 Type II y el cumplimiento de PCI DSS. Los dueños de los controles se quejan de que cada auditor pide por separado la misma evidencia de MFA. ¿Qué capacidad de una herramienta GRC reduciría MÁS este esfuerzo?",
    choices: [
      "Purchasing a separate compliance tool dedicated to each framework",
      "Scheduling all three audits during the same calendar week",
      "Mapping a single internal control to each framework's requirements",
      "Assigning a different control owner for each framework's version of MFA"
    ],
    answer: 2,
    rationale: [
      "Herramientas separadas multiplican el trabajo y generan evidencias inconsistentes entre marcos.",
      "Juntar las auditorías en el calendario no elimina las peticiones duplicadas si los controles no están mapeados.",
      "Con **control mapping**, un único control de MFA se vincula a ISO 27001 A.8.5, SOC 2 CC6.1 y PCI DSS 8.4.2: la evidencia se recoge una vez y se reutiliza (*test once, comply many*).",
      "Multiplicar los dueños de un mismo control duplica el esfuerzo y diluye la accountability."
    ],
    explanation: "*Multiple frameworks* + *duplicate evidence requests* → **control mapping** en una plataforma GRC (common control framework).",
    ref: T + "grc-tools",
    tags: ["grc", "control-mapping"]
  },
  {
    id: "1.1-11",
    obj: "1.1",
    type: "multi",
    diff: 2,
    stem: "A compliance team collects screenshots manually before each annual audit, and several controls have been found to fail unnoticed for months between audits. Which GRC tool capabilities would BEST address both problems?",
    stem_es: "Un equipo de cumplimiento recoge capturas de pantalla a mano antes de cada auditoría anual, y se ha descubierto que varios controles fallaron sin que nadie lo notara durante meses entre auditorías. ¿Qué capacidades de una herramienta GRC resolverían MEJOR ambos problemas?",
    choices: [
      "A larger shared drive to store audit screenshots by year",
      "API-based automated evidence collection from cloud and identity platforms",
      "An annual policy attestation campaign for all employees",
      "Exporting the risk register to a spreadsheet before each audit",
      "Continuous control monitoring that alerts when a control drifts or fails",
      "A quarterly risk committee meeting to review the audit plan"
    ],
    answer: [1, 4],
    rationale: [
      "Más almacenamiento conserva el proceso manual; no automatiza nada ni detecta fallos.",
      "La recogida automática por API sustituye las capturas manuales y genera evidencia fresca y fiable.",
      "La aceptación de policies ayuda al awareness, pero no demuestra que los controles técnicos funcionen.",
      "Exportar a una hoja de cálculo empeora la trazabilidad y sigue siendo manual.",
      "La monitorización continua detecta cuándo un control deja de funcionar entre auditorías, que es el segundo problema.",
      "Una reunión trimestral no detecta fallos en tiempo real ni automatiza la evidencia."
    ],
    explanation: "**Automation** (evidencia por API) y **continuous monitoring** (alertas cuando un control falla) son dos de las cinco funciones GRC del objetivo. Pistas: *manually*, *fail unnoticed between audits*.",
    ref: T + "grc-tools",
    tags: ["grc", "automation", "continuous-monitoring"]
  },
  {
    id: "1.1-12",
    obj: "1.1",
    type: "single",
    diff: 3,
    stem: "Developers at an online retailer need production-like data to reproduce a checkout bug. The database contains customer names, addresses, and order histories, and the development environment is also used by an offshore contractor. Which approach BEST meets the developers' need while protecting customer data?",
    stem_es: "Los desarrolladores de una tienda online necesitan datos parecidos a los de producción para reproducir un fallo en el checkout. La base de datos contiene nombres, direcciones e historiales de pedidos de clientes, y el entorno de desarrollo también lo usa un contratista externo en el extranjero. ¿Qué enfoque satisface MEJOR la necesidad de los desarrolladores protegiendo los datos de los clientes?",
    choices: [
      "Copy production and apply dynamic data masking for developer roles",
      "Provide a statically masked subset that keeps the table relationships",
      "Grant developers read-only access to the production database",
      "Copy production and encrypt the development database at rest"
    ],
    answer: 1,
    rationale: [
      "El dynamic masking enmascara al consultar, pero la copia completa con datos reales seguiría viviendo en desarrollo, donde administradores y contratistas con acceso directo pueden saltárselo.",
      "El static masking sustituye los datos de forma irreversible en la copia y conserva formatos y relaciones: el fallo se reproduce sin que existan datos personales reales en desarrollo.",
      "Dar acceso a producción a desarrolladores y contratistas rompe la separación de entornos y el mínimo privilegio.",
      "El cifrado en reposo no protege de los propios usuarios del entorno, que trabajan con los datos descifrados."
    ],
    explanation: "Datos de producción en entornos inferiores → **static data masking** (o *tokenization* / *synthetic data*). Pistas: *production-like data* (necesitan realismo) y *offshore contractor* (controles más débiles).",
    ref: T + "staging",
    tags: ["data-governance", "masking", "staging"]
  },
  {
    id: "1.1-13",
    obj: "1.1",
    type: "order",
    diff: 2,
    stem: "Place the following asset management life cycle phases in the correct order, from first to last.",
    stem_es: "Ordena las siguientes fases del ciclo de vida de gestión de activos, de la primera a la última.",
    items: [
      "Plan and request the asset based on a business need",
      "Acquire the asset from an approved supplier",
      "Register the asset in the inventory and assign an owner",
      "Deploy the asset with the approved security baseline",
      "Operate and maintain the asset with patching and change control",
      "Decommission the asset and revoke its accounts and certificates",
      "Dispose of the asset with documented media sanitization"
    ],
    explanation: "El ciclo va de la necesidad a la destrucción segura: plan → acquire → register → deploy (con la baseline) → operate/maintain → decommission → dispose (NIST SP 800-88 y certificado). Registrar antes de desplegar garantiza que nada entra en producción sin dueño.",
    ref: T + "ciclo-activos",
    tags: ["asset-management", "lifecycle"]
  },
  {
    id: "1.1-14",
    obj: "1.1",
    type: "single",
    diff: 3,
    stem: "A multi-tenant SaaS provider must ensure that a departing customer's data, including every copy in backups across regions, becomes unrecoverable within 30 days of contract termination. Backups are stored as immutable objects with a 90-day retention period. Which approach BEST meets this requirement?",
    stem_es: "Un proveedor SaaS multi-tenant debe garantizar que los datos de un cliente que se va, incluidas todas las copias en backups de varias regiones, sean irrecuperables en los 30 días siguientes al fin del contrato. Los backups se guardan como objetos inmutables con una retención de 90 días. ¿Qué enfoque cumple MEJOR este requisito?",
    choices: [
      "Delete the tenant's production records and let the backups expire",
      "Shorten the immutability period of all backups to 30 days",
      "Use per-tenant encryption keys and destroy the key at termination",
      "Overwrite the tenant's storage blocks with random data three times"
    ],
    answer: 2,
    rationale: [
      "Los backups inmutables conservarían los datos 90 días: no se cumple el plazo de 30.",
      "Reducir la inmutabilidad de todos los backups debilita la protección contra ransomware de todos los clientes por el requisito de uno.",
      "Con **crypto-shredding**, cada cliente se cifra con su propia clave: destruirla vuelve ilegibles todas sus copias (producción, réplicas y backups inmutables) sin tener que modificarlas.",
      "En almacenamiento cloud y en copias inmutables no controlas los bloques físicos: la sobrescritura no es aplicable ni verificable."
    ],
    explanation: "Fase **destroy** del data life cycle en cloud: **crypto-shredding** (borrado criptográfico destruyendo la clave). Pistas: *every copy in backups*, *immutable*, *unrecoverable*.",
    ref: T + "staging",
    tags: ["data-lifecycle", "crypto-shredding"]
  },

  /* ============================== 1.2 RISK MANAGEMENT ============================== */
  {
    id: "1.2-01",
    obj: "1.2",
    type: "single",
    diff: 1,
    stem: "A customer database is valued at $500,000. Analysts estimate that a single breach would destroy 20% of that value, and they expect such a breach once every four years. What is the annualized loss expectancy (ALE)?",
    stem_es: "Una base de datos de clientes está valorada en 500.000 USD. Los analistas estiman que una sola brecha destruiría el 20 % de ese valor y esperan una brecha así cada cuatro años. ¿Cuál es la pérdida anualizada esperada (ALE)?",
    choices: ["$100,000", "$125,000", "$400,000", "$25,000"],
    answer: 3,
    rationale: [
      "$100,000 es el SLE (un solo incidente), no la pérdida anualizada.",
      "Sumar el SLE y el ALE no tiene sentido en la fórmula.",
      "$400,000 sale de multiplicar el SLE por 4, confundiendo «una vez cada cuatro años» con ARO = 4.",
      "SLE = $500,000 × 0.20 = $100,000; ARO = 1/4 = 0.25; ALE = $100,000 × 0.25 = **$25,000**."
    ],
    explanation: "**SLE = AV × EF** y **ALE = SLE × ARO**. *Once every four years* → ARO = 0.25 (no 4).",
    ref: T + "cuantitativo",
    tags: ["quantitative", "ale"]
  },
  {
    id: "1.2-02",
    obj: "1.2",
    type: "single",
    diff: 3,
    stem: "A company plans to replace badge readers with fingerprint readers at its offices in Germany and Brazil and to store all employees' fingerprint templates in a central data center in the United States. What should the privacy officer require FIRST?",
    stem_es: "Una empresa planea sustituir los lectores de tarjeta por lectores de huella en sus oficinas de Alemania y Brasil, y almacenar todas las plantillas de huella de los empleados en un centro de datos central en Estados Unidos. ¿Qué debe exigir PRIMERO el responsable de privacidad?",
    choices: [
      "A DPIA covering the biometric processing and the international transfers",
      "AES-256 encryption of the templates in the US data center",
      "Employee consent collected through the acceptable use policy",
      "SHA-256 hashing of the raw fingerprint images before transfer"
    ],
    answer: 0,
    rationale: [
      "La biometría usada para identificar a personas es dato sensible (GDPR art. 9; también en la LGPD), y un tratamiento así, con transferencias internacionales, exige evaluar primero el riesgo con una **DPIA**: base legal, necesidad, alternativas, transferencias y controles.",
      "Cifrar es un control necesario, pero no responde a si el tratamiento y la transferencia son lícitos; va después de la evaluación.",
      "En el ámbito laboral el consentimiento rara vez es libre, y aceptar una AUP no es un consentimiento válido para datos biométricos.",
      "Un hash exacto de la imagen no sirve para el *matching* biométrico (cada lectura es distinta) y no saca los datos de la categoría especial."
    ],
    explanation: "Biometría + transferencia internacional → primero la **DPIA** (con el mecanismo de transferencia); después, controles como plantillas, cifrado y retención mínima. Pistas: *fingerprint*, *Germany and Brazil*, *central data center in the United States*, *FIRST*.",
    ref: T + "privacidad",
    tags: ["privacy", "biometrics", "data-sovereignty"]
  },
  {
    id: "1.2-03",
    obj: "1.2",
    type: "single",
    diff: 2,
    stem: "The board's risk appetite statement sets a low appetite for risks that affect patient safety. After remediation, the residual risk of an outage of the infusion pump management system remains above the defined tolerance. A system administrator proposes accepting the risk because the budget is exhausted. What should happen NEXT?",
    stem_es: "La declaración de apetito de riesgo de la junta fija un apetito bajo para los riesgos que afectan a la seguridad del paciente. Tras la remediación, el riesgo residual de una caída del sistema de gestión de bombas de infusión sigue por encima de la tolerancia definida. Un administrador propone aceptar el riesgo porque se agotó el presupuesto. ¿Qué debe ocurrir a CONTINUACIÓN?",
    choices: [
      "The administrator documents the acceptance in the risk register",
      "Transfer the risk by buying cyber insurance for patient safety",
      "Escalate the decision to the risk owner and executive leadership",
      "Adjust the tolerance threshold so that the residual risk fits within it"
    ],
    answer: 2,
    rationale: [
      "Un administrador no tiene autoridad para aceptar un riesgo que supera la tolerancia aprobada por la junta.",
      "El seguro transfiere parte del impacto financiero, pero no reduce el riesgo para los pacientes, que es lo que el appetite limita.",
      "Si el riesgo residual supera la tolerancia, se escala al risk owner y a la dirección para decidir más tratamiento (presupuesto, controles compensatorios) o una decisión formal documentada.",
      "Mover la tolerancia para que el riesgo «quepa» es manipular el criterio; la fija la junta y no se cambia para cerrar un hallazgo."
    ],
    explanation: "*Residual risk exceeds tolerance* → **escalate** al risk owner y a la dirección. Aceptar requiere autoridad, y transferir no sirve para riesgos de seguridad de las personas.",
    ref: T + "ciclo-riesgo",
    tags: ["risk-appetite", "risk-tolerance", "escalation"]
  },
  {
    id: "1.2-04",
    obj: "1.2",
    type: "single",
    diff: 3,
    stem: "A vulnerability management team has capacity to remediate only one finding this week.<pre>ID   CVSS  CISA KEV  Asset                  Exposure\nF1   9.8   No        Isolated lab server    Internal VLAN, no data\nF2   8.1   Yes       Payment API gateway    Internet-facing\nF3   7.5   No        HR file share          Internal only\nF4   6.5   Yes       Engineering wiki       Internal, VPN only</pre>Which finding should the team remediate FIRST?",
    stem_es: "Un equipo de gestión de vulnerabilidades solo puede remediar un hallazgo esta semana (ver tabla: CVSS, presencia en el catálogo CISA KEV, activo y exposición). ¿Qué hallazgo debe remediar PRIMERO?",
    choices: ["F1 (isolated lab server)", "F2 (payment API)", "F3 (HR file share)", "F4 (engineering wiki)"],
    answer: 1,
    rationale: [
      "Tiene el CVSS más alto, pero el activo está aislado y no contiene datos: baja probabilidad y bajo impacto de negocio.",
      "Combina explotación activa (KEV), exposición a Internet y un activo crítico de pagos: la mayor probabilidad por el mayor impacto.",
      "No hay evidencia de explotación ni exposición externa; puede esperar.",
      "Está en el KEV, pero el activo es interno, solo accesible por VPN y menos crítico que el gateway de pagos."
    ],
    explanation: "La **risk prioritization** combina severidad técnica (CVSS), probabilidad real (KEV/EPSS), exposición y criticidad del activo (**severity impact** en el negocio). El CVSS por sí solo no basta.",
    ref: T + "risk-register",
    tags: ["prioritization", "severity", "cvss", "kev"]
  },
  {
    id: "1.2-05",
    obj: "1.2",
    type: "single",
    diff: 1,
    stem: "A penetration test found a SQL injection flaw in a customer portal. The development team reports that the fix was deployed and closes the ticket. Before the risk register is updated to show a lower residual risk, what should the security team do?",
    stem_es: "Un pentest encontró una inyección SQL en un portal de clientes. El equipo de desarrollo informa de que desplegó la corrección y cierra el ticket. Antes de actualizar el registro de riesgos con un riesgo residual menor, ¿qué debe hacer el equipo de seguridad?",
    choices: [
      "Retest the specific finding to validate that the fix is effective",
      "Accept the developers' report and close the risk entry",
      "Wait for next year's annual penetration test of the portal",
      "Deploy a web application firewall to cover any remaining risk"
    ],
    answer: 0,
    rationale: [
      "La **validation** (re-test o re-scan del hallazgo concreto) demuestra que la remediación funciona antes de rebajar el riesgo residual registrado.",
      "Un ticket cerrado no es evidencia: sin validar, el registro mostraría un riesgo menor que el real.",
      "Esperar al pentest anual deja el hallazgo sin validar durante meses.",
      "Un WAF puede ser un control compensatorio, pero no valida la corrección ni sustituye la verificación."
    ],
    explanation: "**Remediation** → **validation** (re-test, re-scan, evidencia) → actualizar el riesgo residual. Pista: *before the risk register is updated*.",
    ref: T + "remediacion",
    tags: ["remediation", "validation"]
  },
  {
    id: "1.2-06",
    obj: "1.2",
    type: "single",
    diff: 2,
    stem: "The CFO rejects the security team's red/amber/green heat map and asks for cyber risk expressed as a probable range of annual financial loss, with the underlying assumptions made explicit. Which approach BEST meets this request?",
    stem_es: "El director financiero rechaza el mapa de calor rojo/ámbar/verde del equipo de seguridad y pide el riesgo cibernético expresado como un rango probable de pérdida financiera anual, con los supuestos explícitos. ¿Qué enfoque responde MEJOR a esta petición?",
    choices: [
      "NIST CSF implementation tier review",
      "CIS Controls implementation group mapping",
      "ISO/IEC 27002 control gap assessment",
      "FAIR analysis using loss ranges"
    ],
    answer: 3,
    rationale: [
      "Los tiers de CSF describen el rigor de la gestión del riesgo; no cuantifican pérdidas en dinero.",
      "Los IG de CIS priorizan salvaguardas según los recursos; no producen pérdidas esperadas.",
      "Una revisión de brechas frente a 27002 identifica controles que faltan, pero no cuantifica el riesgo financiero.",
      "FAIR descompone el riesgo en frecuencia y magnitud de pérdida, trabaja con rangos y simulación de Monte Carlo y expresa el resultado en dinero con supuestos explícitos."
    ],
    explanation: "*Financial terms*, *range of loss* y *explicit assumptions* → **FAIR** (análisis cuantitativo). Un heat map es análisis cualitativo.",
    ref: T + "frameworks-riesgo",
    tags: ["fair", "quantitative", "frameworks"]
  },
  {
    id: "1.2-07",
    obj: "1.2",
    type: "single",
    diff: 2,
    stem: "A payment processor's regulator asks it to demonstrate that its critical services can remain within impact tolerances during extreme but plausible disruptions. Which activity BEST satisfies this request?",
    stem_es: "El regulador de un procesador de pagos le pide demostrar que sus servicios críticos pueden mantenerse dentro de sus tolerancias de impacto durante disrupciones extremas pero plausibles. ¿Qué actividad satisface MEJOR esta petición?",
    choices: [
      "Run quarterly authenticated scans of all internet-facing systems",
      "Recalculate each risk's ALE using only last year's incident history",
      "Run scenario stress tests such as a cloud outage at peak volume",
      "Collect SOC 2 Type II reports from the top ten critical vendors"
    ],
    answer: 2,
    rationale: [
      "Los escaneos encuentran vulnerabilidades técnicas, pero no prueban la resiliencia del servicio ante disrupciones graves.",
      "El historial reciente subestima los eventos raros pero severos: justo lo contrario de un escenario extremo.",
      "Los escenarios extremos pero plausibles se prueban con **stress testing**: se combinan eventos severos y creíbles (incluida la concentración en un proveedor) y se mide si el servicio se mantiene dentro de su tolerancia.",
      "Los informes de proveedores son due diligence de terceros, no una prueba de la resiliencia del servicio propio."
    ],
    explanation: "*Extreme but plausible* + *impact tolerances* → **scenario analysis / stress testing**. Pista: *demonstrate... remain within impact tolerances*.",
    ref: T + "escenarios-extremos",
    tags: ["impact-analysis", "stress-testing"]
  },
  {
    id: "1.2-08",
    obj: "1.2",
    type: "single",
    diff: 2,
    stem: "A European retailer uses a US-based customer support SaaS platform. The vendor announces that, in 30 days, it will begin using a new AI transcription subprocessor located in a country without an EU adequacy decision. What should the retailer's privacy and security team do FIRST?",
    stem_es: "Un minorista europeo usa una plataforma SaaS de atención al cliente con sede en EE. UU. El proveedor anuncia que dentro de 30 días empezará a usar un nuevo subencargado de transcripción con IA situado en un país sin decisión de adecuación de la UE. ¿Qué debe hacer PRIMERO el equipo de privacidad y seguridad del minorista?",
    choices: [
      "Review the DPA's subprocessor terms and assess the transfer safeguards",
      "Terminate the SaaS contract at once to prevent unlawful transfers",
      "Request the vendor's ISO/IEC 27001 certificate renewal date",
      "Notify the supervisory authority that a data breach occurred"
    ],
    answer: 0,
    rationale: [
      "El DPA (GDPR art. 28) regula la autorización de subencargados, el derecho a objetar y el *flow-down* de obligaciones; además, la transferencia a un país sin adecuación necesita un mecanismo válido (p. ej. SCC). Es lo primero que se evalúa dentro del plazo.",
      "Rescindir de inmediato es desproporcionado antes de evaluar; el contrato suele permitir objetar.",
      "El certificado del proveedor principal no dice nada del nuevo subencargado ni de la transferencia.",
      "No hay ninguna brecha: es un cambio anunciado, y notificar a la autoridad sería un error."
    ],
    explanation: "Riesgo de **subprocessor** → revisa el **DPA** (aviso previo, derecho de objeción, mismas obligaciones) y el **mecanismo de transferencia**. Pistas: *new subprocessor*, *without an EU adequacy decision*, *30 days*.",
    ref: T + "terceros",
    tags: ["third-party", "subprocessor", "dpa"]
  },
  {
    id: "1.2-09",
    obj: "1.2",
    type: "single",
    diff: 2,
    stem: "During a ransomware tabletop exercise, executives, legal counsel, and communications staff disagreed about who could approve public statements and regulator notifications, while the CSIRT waited for direction. Which improvement BEST addresses this finding?",
    stem_es: "Durante un ejercicio tabletop de ransomware, la dirección, los abogados y el equipo de comunicación no se pusieron de acuerdo sobre quién podía aprobar las declaraciones públicas y las notificaciones a reguladores, mientras el CSIRT esperaba instrucciones. ¿Qué mejora resuelve MEJOR este hallazgo?",
    choices: [
      "Give the CSIRT lead authority to approve all public statements",
      "Add more technical containment steps to the incident playbooks",
      "Schedule a full interruption test of the disaster recovery site",
      "Define a crisis management team with clear decision authority"
    ],
    answer: 3,
    rationale: [
      "El CSIRT aporta los hechos técnicos, pero las declaraciones públicas y la notificación a reguladores son decisiones de negocio y legales.",
      "El fallo no fue técnico, sino de gobierno de la crisis: más pasos de contención no resuelven quién decide.",
      "Una prueba de full interruption valida la recuperación de TI, no la toma de decisiones ni la comunicación.",
      "Un **crisis management team** con autoridad definida (dirección, legal, comunicación) y un **crisis communication plan** resuelve quién aprueba qué, mientras el CSIRT sigue con la respuesta técnica."
    ],
    explanation: "**Incident response** contiene el problema técnico; **crisis management** decide y comunica. El **tabletop** (incident response testing) sirvió justo para detectar este hueco. Pistas: *who could approve public statements*, *CSIRT waited for direction*.",
    ref: T + "crisis",
    tags: ["crisis-management", "ir-testing", "tabletop"]
  },
  {
    id: "1.2-10",
    obj: "1.2",
    type: "match",
    diff: 2,
    stem: "Match each resilience concept with its description.",
    stem_es: "Empareja cada concepto de resiliencia con su descripción.",
    pairs: [
      ["RPO", "Maximum acceptable data loss, measured back from the incident"],
      ["RTO", "Target time to restore a system after a disruption"],
      ["MTD", "Longest outage the business can tolerate"],
      ["Remote journaling", "Near-real-time transfer of transaction logs to a remote site"],
      ["Electronic vaulting", "Batch transfer of backup data to an offsite location"],
      ["Tamper-responsive HSM", "Zeroizes its keys when the enclosure is opened"]
    ],
    extra: ["Average time a SOC takes to detect an intrusion"],
    explanation: "El RPO mira **hacia atrás** (datos) y el RTO **hacia delante** (restauración); RTO + WRT ≤ MTD. El journaling envía **transacciones** casi en tiempo real; el vaulting, **backups** por lotes. Un HSM *tamper-responsive* hace **zeroization**. El distractor describe el MTTD, una métrica de detección.",
    ref: T + "bia",
    tags: ["bcdr", "integrity", "metrics"]
  },
  {
    id: "1.2-11",
    obj: "1.2",
    type: "order",
    diff: 2,
    stem: "A data loss prevention alert reveals that a contractor uploaded a file containing customer records to a public file-sharing site. Place the response steps in the correct order.",
    stem_es: "Una alerta de DLP revela que un contratista subió a un sitio público de intercambio de archivos un fichero con registros de clientes. Ordena los pasos de respuesta.",
    items: [
      "Validate the alert and activate the incident response plan",
      "Contain the leak by revoking access and requesting removal of the file",
      "Assess the scope: data types, number of records, jurisdictions, and encryption",
      "Notify regulators and affected individuals within the required deadlines",
      "Remediate the root cause and document lessons learned"
    ],
    explanation: "Detectar y validar → **contener** (detener la fuga y pedir la retirada) → **evaluar el alcance** (qué datos, cuántos, de dónde, si estaban cifrados) → **notificar** en plazo → remediar y aprender. Notificar sin conocer el alcance, o antes de contener, es un error típico.",
    ref: T + "confidencialidad",
    tags: ["data-leak", "breach-response"]
  },
  {
    id: "1.2-12",
    obj: "1.2",
    type: "multi",
    diff: 2,
    stem: "Ransomware operators with domain administrator credentials deleted a company's VM snapshots and encrypted its network-attached backup repository. Which controls would have BEST ensured that the company could recover?",
    stem_es: "Unos operadores de ransomware con credenciales de administrador de dominio borraron los snapshots de las máquinas virtuales y cifraron el repositorio de backup en red. ¿Qué controles habrían garantizado MEJOR que la empresa pudiera recuperarse?",
    choices: [
      "Immutable backups protected by object lock in compliance mode",
      "Synchronous replication of production volumes to a second array",
      "RAID 6 on the network-attached backup repository",
      "Offline backup copies with credentials separate from the domain",
      "Hourly snapshots stored on the same storage array",
      "Joining the backup server to the production domain for easier management"
    ],
    answer: [0, 3],
    rationale: [
      "Una copia inmutable (WORM) no puede borrarse ni cifrarse hasta que vence su retención, ni siquiera con credenciales administrativas.",
      "La replicación síncrona copia al instante el cifrado y los borrados: no es un backup.",
      "RAID protege frente al fallo de discos, no frente al borrado o el cifrado malicioso.",
      "Una copia desconectada (offline o air-gapped) con identidades separadas queda fuera del alcance de quien controla el dominio.",
      "Unos snapshots en el mismo almacenamiento caen con él, y el atacante ya demostró que puede borrarlos.",
      "Unir el servidor de backup al dominio comprometido es precisamente lo que permite al atacante alcanzarlo."
    ],
    explanation: "Los backups **connected** (snapshots, NAS unido al dominio) son el primer objetivo del ransomware; la regla 3-2-1-1-0 exige al menos una copia **offline o inmutable**. Pistas: *domain administrator credentials*, *deleted snapshots*.",
    ref: T + "backups",
    tags: ["backups", "ransomware", "immutable"]
  },
  {
    id: "1.2-13",
    obj: "1.2",
    type: "single",
    diff: 1,
    stem: "A bank wants to confirm that its recovery site can process a full day of real transactions with acceptable performance, without interrupting service at the primary data center. Which type of test BEST meets this goal?",
    stem_es: "Un banco quiere confirmar que su sitio de recuperación puede procesar un día completo de transacciones reales con un rendimiento aceptable, sin interrumpir el servicio del centro de datos principal. ¿Qué tipo de prueba cumple MEJOR este objetivo?",
    choices: ["Tabletop exercise", "Parallel test", "Full interruption test", "Checklist review"],
    answer: 1,
    rationale: [
      "Un tabletop recorre el plan hablando; no procesa transacciones reales ni mide el rendimiento.",
      "En un **parallel test** el sitio de recuperación procesa datos reales a la vez que producción sigue funcionando, y se comparan resultados y rendimiento.",
      "Un full interruption detiene el sitio principal: justo lo que se quiere evitar.",
      "Una checklist review solo verifica que el plan esté completo y actualizado."
    ],
    explanation: "*Process real transactions* + *without interrupting the primary* → **parallel test**. Orden por disrupción: checklist < tabletop < simulation < parallel < full interruption.",
    ref: T + "pruebas-dr",
    tags: ["dr-testing", "parallel-test"]
  },
  {
    id: "1.2-14",
    obj: "1.2",
    type: "multi",
    diff: 3,
    stem: "A telehealth provider that is a HIPAA covered entity discovers that a stolen laptop held an unencrypted spreadsheet with the health records of 2,000 US patients and the names and email addresses of 300 customers located in the EU. The laptop was protected only by its Windows login password. Which actions are required?",
    stem_es: "Un proveedor de telemedicina que es covered entity bajo HIPAA descubre que un portátil robado contenía una hoja de cálculo sin cifrar con historias clínicas de 2.000 pacientes de EE. UU. y los nombres y correos de 300 clientes situados en la UE. El portátil solo estaba protegido por la contraseña de inicio de sesión de Windows. ¿Qué acciones son obligatorias?",
    choices: [
      "Notify the affected US patients without unreasonable delay and within 60 days of discovery",
      "Skip all notifications, because the laptop was protected by a login password",
      "Notify HHS at the same time as the individuals, because 500 or more patients are affected",
      "Record the US breach only in the annual log submitted to HHS after year-end",
      "Notify the competent EU supervisory authority within 72 hours unless the breach is unlikely to pose a risk",
      "Delay every notification until forensics proves that the data was actually misused"
    ],
    answer: [0, 2, 4],
    rationale: [
      "HIPAA exige avisar a los afectados sin demora injustificada y, como máximo, 60 días después del descubrimiento.",
      "Una contraseña de inicio de sesión no es cifrado: los datos están *unsecured* y no aplica ningún safe harbor.",
      "Con 500 o más afectados, el aviso al HHS se hace a la vez que el de los individuos, no en el registro anual.",
      "El registro anual es solo para brechas de menos de 500 personas.",
      "GDPR art. 33: notificación a la autoridad de control en 72 horas desde que se tiene constancia, salvo que sea improbable que suponga un riesgo; nombres y correos expuestos facilitan el phishing dirigido.",
      "HIPAA presume que hay brecha salvo que una evaluación demuestre una baja probabilidad de compromiso: no se espera a probar el mal uso y los plazos corren igual."
    ],
    explanation: "Plazos clave: HIPAA (afectados ≤ 60 días; HHS a la vez si son 500 o más) y GDPR (72 h a la autoridad). El **safe harbor** solo aplica a datos **cifrados** con la clave a salvo. Pistas: *unencrypted*, *2,000 US patients*, *customers located in the EU*.",
    ref: T + "crisis",
    tags: ["breach-notification", "hipaa", "gdpr", "encryption"]
  },

  /* ============================== 1.3 COMPLIANCE ============================== */
  {
    id: "1.3-01",
    obj: "1.3",
    type: "match",
    diff: 1,
    stem: "Match each regulation with the data or organizations it MOST directly governs.",
    stem_es: "Empareja cada regulación con los datos u organizaciones que regula MÁS directamente.",
    pairs: [
      ["HIPAA", "Protected health information held by covered entities and business associates"],
      ["GLBA", "Nonpublic personal information held by financial institutions"],
      ["FedRAMP", "Cloud services used by US federal agencies"],
      ["NERC CIP", "Cyber assets of the North American bulk electric system"],
      ["COPPA", "Personal information collected online from children under 13"],
      ["LGPD", "Personal data of individuals in Brazil"],
      ["CCPA/CPRA", "Personal information of California consumers"]
    ],
    extra: ["Internal controls over financial reporting at public companies"],
    explanation: "HIPAA → PHI; GLBA → NPI en instituciones financieras; FedRAMP → cloud para agencias federales; NERC CIP → red eléctrica (BES); COPPA → menores de 13 años online; LGPD → Brasil; CCPA/CPRA → consumidores de California. El distractor describe **SOX**, que no estaba en la columna izquierda.",
    ref: T + "industria",
    tags: ["compliance", "industry", "privacy"]
  },
  {
    id: "1.3-02",
    obj: "1.3",
    type: "single",
    diff: 2,
    stem: "An online retailer's web servers receive card numbers from customers and forward them to a payment processor. The retailer wants to reduce its PCI DSS scope as much as possible without changing processors. Which approach BEST achieves this?",
    stem_es: "Los servidores web de una tienda online reciben los números de tarjeta de los clientes y los reenvían a un procesador de pagos. La tienda quiere reducir al máximo su alcance PCI DSS sin cambiar de procesador. ¿Qué enfoque lo consigue MEJOR?",
    choices: [
      "Encrypt stored card numbers with keys managed by the retailer",
      "Redirect checkout to the processor's hosted payment page",
      "Place the web servers in a separate VLAN that keeps the existing flat rules",
      "Store CVV2 values encrypted to simplify recurring billing"
    ],
    answer: 1,
    rationale: [
      "Si el comercio gestiona las claves, el PAN cifrado sigue en alcance, igual que los sistemas que lo procesan.",
      "Con la página de pago alojada por el procesador (redirect o iframe), el PAN no toca los sistemas del comercio, lo que reduce drásticamente el alcance (y el tipo de SAQ).",
      "Una VLAN que mantiene reglas planas no aísla nada: sin una segmentación efectiva y probada no se reduce el alcance.",
      "Guardar SAD (el CVV2) tras la autorización está prohibido, aunque esté cifrado."
    ],
    explanation: "Reducir el **scope** de PCI DSS: externalizar la captura (página alojada), **tokenization** o **segmentation** probada. Pista: *reduce its PCI DSS scope as much as possible*.",
    ref: T + "pci-dss",
    tags: ["pci-dss", "scope"]
  },
  {
    id: "1.3-03",
    obj: "1.3",
    type: "single",
    diff: 2,
    stem: "Enterprise customers require independent proof that a software company operates an information security management system. The compliance lead proposes \"getting certified in ISO/IEC 27002.\" What should the CISO recommend instead?",
    stem_es: "Los clientes corporativos exigen una prueba independiente de que una empresa de software opera un sistema de gestión de seguridad de la información. El responsable de cumplimiento propone «certificarse en ISO/IEC 27002». ¿Qué debería recomendar el CISO en su lugar?",
    choices: [
      "Seek ISO/IEC 27001 certification of the ISMS from an accredited body",
      "Publish a self-declaration of conformity with ISO/IEC 27002 controls",
      "Obtain a SOC 1 Type II report covering financial reporting controls",
      "Request a NIST CSF certification from an accredited assessor"
    ],
    answer: 0,
    rationale: [
      "Lo certificable es el ISMS contra **ISO/IEC 27001** (cláusulas 4-10 y Annex A), por un organismo acreditado; la 27002 sirve como guía para implementar los controles.",
      "Una autodeclaración no es una prueba independiente, y la 27002 no es una norma certificable.",
      "Un SOC 1 trata los controles sobre la información financiera, no un ISMS de seguridad.",
      "NIST CSF es voluntario y no tiene un esquema de certificación de organizaciones."
    ],
    explanation: "**27001** = requisitos certificables del ISMS; **27002** = guía de implementación de los 93 controles. Pistas: *independent proof*, *information security management system*.",
    ref: T + "iso-27000",
    tags: ["iso-27001", "iso-27002", "certification"]
  },
  {
    id: "1.3-04",
    obj: "1.3",
    type: "single",
    diff: 2,
    stem: "A European subsidiary's legal team explains that an EU regulation now requires a designated gatekeeper's mobile operating system to allow alternative app stores and sideloading. The security team is worried about malware on corporate phones. Which regulation is involved, and what is the BEST enterprise response?",
    stem_es: "El equipo legal de una filial europea explica que un reglamento de la UE obliga ahora al sistema operativo móvil de un gatekeeper designado a permitir tiendas de apps alternativas y el sideloading. El equipo de seguridad teme que llegue malware a los teléfonos corporativos. ¿De qué reglamento se trata y cuál es la MEJOR respuesta de la empresa?",
    choices: [
      "DSA; require the vendor to remove all third-party app stores",
      "GDPR; prohibit EU employees from installing any applications",
      "DMA; disable corporate MDM because the law forbids restrictions",
      "DMA; restrict app sources on managed phones through MDM"
    ],
    answer: 3,
    rationale: [
      "La DSA regula el contenido ilegal y la moderación en plataformas, no la apertura de tiendas de apps; y una empresa no puede exigir eso al fabricante.",
      "GDPR trata los datos personales; prohibir instalar cualquier app es desproporcionado e innecesario.",
      "La DMA obliga al gatekeeper, no a las empresas usuarias: nada impide gestionar con MDM los dispositivos corporativos.",
      "Es la **DMA** (obligaciones de los gatekeepers, incluido el sideloading); la respuesta empresarial es controlar con **MDM** las fuentes de apps permitidas en los dispositivos gestionados."
    ],
    explanation: "*Gatekeeper*, *alternative app stores* y *sideloading* → **DMA** (no DSA ni GDPR). Sus obligaciones recaen en el gatekeeper; la empresa mitiga el riesgo con políticas de MDM.",
    ref: T + "dma",
    tags: ["dma", "mdm", "compliance"]
  },
  {
    id: "1.3-05",
    obj: "1.3",
    type: "single",
    diff: 1,
    stem: "A contractor is deploying Red Hat Enterprise Linux servers for a US Department of Defense program and must harden them to the configuration standard that the DoD requires. Which source should the engineer use?",
    stem_es: "Un contratista despliega servidores Red Hat Enterprise Linux para un programa del Departamento de Defensa de EE. UU. y debe endurecerlos según el estándar de configuración que exige el DoD. ¿Qué fuente debe usar el ingeniero?",
    choices: ["CIS Controls IG1", "NIST CSF Target Profile", "DISA STIG for RHEL", "ISO/IEC 27002 clause 8"],
    answer: 2,
    rationale: [
      "Los CIS Controls son una lista priorizada de salvaguardas del programa, no una guía de configuración por producto.",
      "Un Target Profile describe resultados deseados de ciberseguridad, no ajustes concretos de un sistema operativo.",
      "Las **STIG** de DISA son la configuración obligatoria para sistemas del Departamento de Defensa y existen para RHEL, con hallazgos CAT I a CAT III.",
      "ISO/IEC 27002 da una guía general de controles tecnológicos, no parámetros de configuración de RHEL."
    ],
    explanation: "*DoD* + *hardening* → **DISA STIG**. Para cargas comerciales, la referencia habitual son los **CIS Benchmarks**.",
    ref: T + "benchmarks",
    tags: ["benchmarks", "stig", "hardening"]
  },
  {
    id: "1.3-06",
    obj: "1.3",
    type: "single",
    diff: 2,
    stem: "A 40-person nonprofit with one part-time IT administrator wants to start its security program with a small, prioritized set of safeguards that defend against the most common attacks. What should it adopt FIRST?",
    stem_es: "Una ONG de 40 personas con un único administrador de TI a tiempo parcial quiere empezar su programa de seguridad con un conjunto pequeño y priorizado de salvaguardas contra los ataques más comunes. ¿Qué debería adoptar PRIMERO?",
    choices: [
      "CIS Controls Implementation Group 1",
      "All 153 CIS Safeguards at once",
      "ISO/IEC 27001 certification within 90 days",
      "The FedRAMP High control baseline"
    ],
    answer: 0,
    rationale: [
      "IG1 son las 56 salvaguardas de *essential cyber hygiene*, pensadas para organizaciones con pocos recursos y frente a los ataques más comunes.",
      "Las 153 salvaguardas (IG3) son para organizaciones maduras que enfrentan adversarios sofisticados; inabarcable con un administrador a tiempo parcial.",
      "Certificarse en ISO 27001 en 90 días exige un ISMS completo; no es una lista priorizada de salvaguardas iniciales.",
      "La baseline FedRAMP High es para servicios cloud federales de alto impacto: desproporcionada aquí."
    ],
    explanation: "*Small, prioritized set* + *limited staff* → **CIS Controls IG1** (*foundational best practices*).",
    ref: T + "benchmarks",
    tags: ["cis-controls", "foundational"]
  },
  {
    id: "1.3-07",
    obj: "1.3",
    type: "single",
    diff: 3,
    stem: "During due diligence, a payroll SaaS provider shares a SOC 2 Type I report dated eight months ago. The report uses the carve-out method for the provider's hosting company. The payroll data includes employees' bank account details. What is the BEST next step?",
    stem_es: "Durante la due diligence, un proveedor SaaS de nóminas comparte un informe SOC 2 Type I de hace ocho meses. El informe usa el método carve-out para su empresa de hosting. Los datos de nómina incluyen las cuentas bancarias de los empleados. ¿Cuál es el MEJOR paso siguiente?",
    choices: [
      "Accept the report, since a SOC 2 attestation covers all trust criteria",
      "Request a current Type II report and separate assurance for the hosting provider",
      "Require the vendor to obtain ISO/IEC 27002 certification before signing",
      "Perform an external vulnerability scan of the vendor's login page only"
    ],
    answer: 1,
    rationale: [
      "Un Type I solo evalúa el diseño en una fecha, este tiene 8 meses y además excluye al hosting: no demuestra eficacia operativa ni cubre la cadena.",
      "Un **Type II** reciente demuestra que los controles operaron durante un periodo; y como el hosting está excluido (**carve-out**), hace falta su propio informe o aseguramiento.",
      "ISO/IEC 27002 no es certificable, y una certificación no sustituye revisar el informe disponible.",
      "Escanear una página externa da muy poca información y no evalúa los controles internos ni el hosting."
    ],
    explanation: "**Type I** = diseño en un momento; **Type II** = eficacia durante un periodo. **Carve-out** = el subservicio no está cubierto: pide su aseguramiento por separado.",
    ref: T + "soc2",
    tags: ["soc2", "due-diligence", "third-party"]
  },
  {
    id: "1.3-08",
    obj: "1.3",
    type: "single",
    diff: 2,
    stem: "After a merger, a CISO wants to document the organization's current cybersecurity outcomes, define the desired outcomes based on business risk, and build a prioritized roadmap to close the gaps. Which NIST CSF 2.0 component BEST supports this?",
    stem_es: "Tras una fusión, un CISO quiere documentar los resultados de ciberseguridad actuales, definir los deseados según el riesgo del negocio y construir una hoja de ruta priorizada para cerrar las brechas. ¿Qué componente de NIST CSF 2.0 lo apoya MEJOR?",
    choices: [
      "Implementation Tiers from 1 to 4",
      "The policy category of the Govern function",
      "Informative references to NIST SP 800-53",
      "Current and Target Profiles"
    ],
    answer: 3,
    rationale: [
      "Los tiers describen el rigor de la gestión del riesgo, no una comparación entre el estado actual y el deseado.",
      "Una categoría de Govern es solo una parte del Core; no documenta el estado actual frente al objetivo.",
      "Las referencias informativas vinculan subcategorías con otros marcos; no definen tu situación ni tu hoja de ruta.",
      "El **Current Profile** documenta los resultados actuales y el **Target Profile**, los deseados; su diferencia es el *gap analysis* que alimenta la hoja de ruta priorizada."
    ],
    explanation: "*Current outcomes* frente a *desired outcomes* + *roadmap* → **Organizational Profiles** (Current y Target) de NIST CSF 2.0.",
    ref: T + "nist-csf",
    tags: ["nist-csf", "profiles"]
  },
  {
    id: "1.3-09",
    obj: "1.3",
    type: "single",
    diff: 2,
    stem: "A procurement team must compare several cloud service providers quickly and wants publicly available, standardized documentation of each provider's security controls, ideally backed by third-party validation. What should the team use?",
    stem_es: "Un equipo de compras debe comparar rápidamente varios proveedores cloud y quiere documentación pública y estandarizada de los controles de seguridad de cada uno, idealmente validada por un tercero. ¿Qué debería usar?",
    choices: [
      "Security white papers from each provider's marketing site",
      "NIST SP 800-30 risk assessment templates",
      "CSA STAR Registry entries and CAIQs",
      "CIS Benchmarks for each provider's management console"
    ],
    answer: 2,
    rationale: [
      "El material de marketing no está estandarizado ni validado por terceros.",
      "Las plantillas de SP 800-30 sirven para hacer tu propio risk assessment, no documentan los controles del proveedor.",
      "El **STAR Registry** de la CSA publica el **CAIQ** de cada proveedor (Level 1) y, en el Level 2, la validación de un tercero vía ISO/IEC 27001 o SOC 2.",
      "Los CIS Benchmarks dan configuraciones seguras para que tú endurezcas sistemas; no documentan los controles del proveedor."
    ],
    explanation: "*Standardized documentation* + *cloud providers* + *publicly available* → **CSA CAIQ** en el **STAR Registry** (Level 2 = auditoría de un tercero).",
    ref: T + "csa",
    tags: ["csa", "star", "caiq", "cloud"]
  },
  {
    id: "1.3-10",
    obj: "1.3",
    type: "single",
    diff: 1,
    stem: "A hospital's compliance officer learns that the HHS Office for Civil Rights will review the hospital's HIPAA compliance next quarter and may require a corrective action plan or impose penalties. Which term BEST describes this activity?",
    stem_es: "La responsable de cumplimiento de un hospital sabe que la Office for Civil Rights del HHS revisará el cumplimiento de HIPAA el próximo trimestre y puede exigir un plan de acción correctivo o imponer sanciones. ¿Qué término describe MEJOR esta actividad?",
    choices: ["Regulatory audit", "Internal security assessment", "External certification", "Readiness assessment"],
    answer: 0,
    rationale: [
      "La revisión la hace el regulador (OCR) contra obligaciones legales y puede terminar en planes correctivos o sanciones: es una **regulatory audit**.",
      "Un assessment interno lo hace el propio equipo para detectar brechas; no impone sanciones.",
      "Una certificación la emite un organismo acreditado contra una norma certificable (p. ej. ISO 27001), no un regulador.",
      "Un readiness assessment es la evaluación previa que hace la organización para prepararse, no la revisión del regulador."
    ],
    explanation: "Quién revisa y con qué consecuencias: regulador + posibles sanciones → **regulatory audit**; organismo acreditado + certificado → **certification**; equipo propio + mejora → **assessment**.",
    ref: T + "auditorias",
    tags: ["audit", "assessment", "certification"]
  },
  {
    id: "1.3-11",
    obj: "1.3",
    type: "multi",
    diff: 2,
    stem: "A US hospital will send records of both US patients and patients located in the EU to an analytics vendor that will process the data on the hospital's behalf. Which agreements are MOST directly required?",
    stem_es: "Un hospital de EE. UU. enviará historias de pacientes estadounidenses y de pacientes situados en la UE a un proveedor de analítica que tratará los datos por cuenta del hospital. ¿Qué acuerdos son los MÁS directamente exigidos?",
    choices: [
      "A service level agreement defining dashboard uptime and response times",
      "A business associate agreement covering the protected health information",
      "A non-disclosure agreement signed by each of the vendor's analysts",
      "A memorandum of understanding describing the partnership's goals",
      "A data processing agreement that meets GDPR Article 28 requirements",
      "A master service agreement with an exclusivity clause"
    ],
    answer: [1, 4],
    rationale: [
      "Un SLA puede ser útil, pero no cubre las obligaciones legales de protección de datos.",
      "Un proveedor que trata PHI por cuenta de una covered entity es un *business associate*: HIPAA exige un **BAA**.",
      "Los NDA individuales no sustituyen las obligaciones contractuales que imponen HIPAA y GDPR.",
      "Un MOU expresa intenciones y no es el instrumento que exige ninguna de las dos normas.",
      "Para los datos de pacientes en la UE, el proveedor actúa como encargado del tratamiento: el art. 28 del GDPR exige un **DPA** con instrucciones, seguridad, subencargados y aviso de brechas.",
      "Una cláusula de exclusividad es comercial y no aborda la protección de datos."
    ],
    explanation: "Obligaciones contractuales que exige la ley: **BAA** (HIPAA, PHI) y **DPA** (GDPR art. 28, encargado del tratamiento). Pistas: *patient records*, *patients located in the EU*, *on the hospital's behalf*.",
    ref: T + "contratos",
    tags: ["contracts", "baa", "dpa", "cross-jurisdiction"]
  },
  {
    id: "1.3-12",
    obj: "1.3",
    type: "single",
    diff: 2,
    stem: "A company receives a letter from opposing counsel announcing a lawsuit over a former employee's dismissal. The company's email retention policy automatically deletes messages after 90 days, and the former manager's mailbox is scheduled for deletion next week. What should the company do FIRST?",
    stem_es: "Una empresa recibe una carta del abogado de la parte contraria que anuncia una demanda por el despido de un exempleado. La política de retención borra los correos automáticamente a los 90 días, y el buzón del antiguo responsable está programado para borrarse la semana que viene. ¿Qué debe hacer PRIMERO la empresa?",
    choices: [
      "Wait until the lawsuit is formally filed before changing retention settings",
      "Issue a legal hold and suspend deletion for the relevant custodians",
      "Export every mailbox in the company to an external drive for safekeeping",
      "Let the retention policy run because it is applied consistently to all users"
    ],
    answer: 1,
    rationale: [
      "El deber de preservar nace cuando el litigio es razonablemente previsible, y la carta ya lo anuncia: esperar arriesga la destrucción de evidencia (*spoliation*).",
      "El **legal hold** suspende los borrados automáticos solo para los custodios y repositorios relevantes (el buzón del antiguo responsable y los implicados) y preserva la evidencia de forma defendible.",
      "Exportar todo es desproporcionado, crea copias sin cadena de custodia y no detiene la purga en origen.",
      "Una política aprobada no exime del deber de preservar: dejarla correr destruiría evidencia relevante."
    ],
    explanation: "**Legal hold** = preservar la ESI relevante desde que el litigio es *reasonably anticipated*, suspendiendo la retención normal para los custodios implicados. Pistas: *letter announcing a lawsuit*, *deletes messages after 90 days*, *scheduled for deletion*.",
    ref: T + "legal-hold",
    tags: ["legal-hold", "e-discovery"]
  },
  {
    id: "1.3-13",
    obj: "1.3",
    type: "multi",
    diff: 3,
    stem: "A company recently acquired a smaller competitor. Which of the following are examples of due care rather than due diligence?",
    stem_es: "Una empresa acaba de adquirir a un competidor más pequeño. ¿Cuáles de las siguientes son ejemplos de due care y no de due diligence?",
    choices: [
      "Reviewing the competitor's penetration test reports before the deal closed",
      "Deploying MFA across the acquired company's systems after the merger",
      "Requesting a SOC 2 Type II report from a prospective payroll vendor",
      "Remediating the critical findings identified during the pre-deal assessment",
      "Interviewing the competitor's CISO about past incidents during negotiations",
      "Reviewing and revoking excess privileged access every quarter"
    ],
    answer: [1, 3, 5],
    rationale: [
      "Revisar pentests antes de cerrar la operación es investigar para conocer el riesgo: **due diligence**.",
      "Desplegar MFA es actuar de forma prudente para proteger los sistemas: **due care**.",
      "Pedir un SOC 2 a un proveedor candidato es investigar antes de comprometerse: **due diligence**.",
      "Corregir lo que se descubrió es actuar sobre lo que se sabe: **due care**.",
      "Entrevistar al CISO durante la negociación es recopilar información: **due diligence**.",
      "Revisar y revocar accesos de forma continua es mantener controles razonables: **due care**."
    ],
    explanation: "**Due diligence** = investigar y conocer (antes de comprometerte); **due care** = actuar como lo haría una persona prudente con lo que sabes, de forma continuada. Si sabías y no actuaste, hay *negligence*.",
    ref: T + "due-care",
    tags: ["due-care", "due-diligence"]
  },
  {
    id: "1.3-14",
    obj: "1.3",
    type: "single",
    diff: 3,
    stem: "A US defense contractor stores ITAR-controlled technical drawings in a cloud collaboration platform. The platform's tier-2 support team is staffed by foreign nationals, some located outside the United States, who can access customer content during troubleshooting. What is the MOST significant compliance concern?",
    stem_es: "Un contratista de defensa estadounidense guarda planos técnicos controlados por ITAR en una plataforma cloud de colaboración. El soporte de nivel 2 de la plataforma lo forman personas extranjeras, algunas fuera de EE. UU., que pueden acceder al contenido de los clientes al resolver incidencias. ¿Cuál es el problema de cumplimiento MÁS importante?",
    choices: [
      "The platform may lack a current SOC 2 Type II report for the support team",
      "GDPR transfer rules apply to the drawings because the staff is overseas",
      "The drawings must be anonymized before being stored in any cloud service",
      "Foreign staff access could be an unauthorized export"
    ],
    answer: 3,
    rationale: [
      "Un SOC 2 da aseguramiento sobre controles, pero no resuelve el problema legal de quién puede acceder a datos técnicos de defensa.",
      "GDPR protege datos personales de personas en la UE; unos planos técnicos de defensa no son datos personales.",
      "Anonimizar no aplica a planos técnicos (no son datos personales) y no resuelve el control de exportación.",
      "Dar acceso a datos técnicos ITAR a personas extranjeras puede constituir una exportación (o *deemed export*) que requiere autorización; por eso se usan entornos operados solo por personal estadounidense, como AWS GovCloud (US)."
    ],
    explanation: "**Export controls**: con ITAR, el acceso de *foreign persons* a datos técnicos controlados cuenta como exportación aunque los datos no salgan del país. Pistas: *ITAR-controlled*, *foreign nationals can access customer content*.",
    ref: T + "export-controls",
    tags: ["export-controls", "itar", "cloud"]
  }
];
