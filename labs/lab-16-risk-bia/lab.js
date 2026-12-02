// labs/lab-16-risk-bia/lab.js — PBQ "Risk & BIA workshop" (objetivos 1.2, 1.3, 1.1)
LabEngine.init({
  id: "lab-16",
  title: "Lab 16 — Risk & BIA workshop",
  subtitle_es: "Cuantificar riesgos, decidir su tratamiento, validar la BIA y resolver obligaciones de terceros, legales y de notificación",
  objectives: ["1.2", "1.3", "1.1"],
  minutes: 60,
  scenario:
    "<p>You are the new security risk manager at <strong>Harborview Health Partners</strong>, a US regional healthcare network with 14 clinics in Ohio. Harborview runs an EHR (electronic health record) platform, takes card payments for patient copays, and offers a telehealth service through a subsidiary that also treats patients located in Ireland. Its parent company is publicly traded in the US.</p>" +
    "<p>The board has approved a <em>low</em> risk appetite for anything that affects patient safety. Before the quarterly risk committee, the CISO asks you to finish the risk worksheet, validate the business impact analysis, fix the backup design and the DR test plan, and answer three urgent questions from Legal: a vendor change, a litigation letter, and a stolen laptop.</p>",
  scenario_es:
    "<p>Eres el nuevo responsable de riesgos de seguridad de Harborview Health Partners (14 clínicas en Ohio, EHR, pagos con tarjeta y una filial de telemedicina con pacientes en Irlanda; la matriz cotiza en EE. UU.). La junta aprobó un apetito de riesgo bajo para todo lo que afecte a la seguridad del paciente. Debes completar la hoja de riesgos, validar la BIA, corregir los backups y el plan de pruebas DR, y responder a Legal sobre un cambio de proveedor, una carta de litigio y un portátil robado.</p>",
  skills: [
    "Calcular SLE, ALE y el valor neto de un control (cost-benefit analysis)",
    "Elegir la respuesta al riesgo según valor de negocio, alternativas y tolerancia",
    "Decidir qué riesgos se escalan comparándolos con el risk appetite y la tolerance",
    "Validar RTO y RPO contra el MTD y el WRT de la BIA, y elegir la técnica de recuperación",
    "Diseñar backups resistentes a ransomware (3-2-1-1-0) y ordenar pruebas de BC/DR",
    "Mapear datos a regulaciones y gestionar subprocessors, legal hold y notificaciones de breach"
  ],
  steps: [
    {
      title: "Calculate the single loss expectancy",
      body: "<p>The first entry in the worksheet is ransomware against the EHR scheduling cluster. Finance and clinical operations have agreed on the asset value and the exposure factor.</p>",
      body_es: "<p>Primera entrada de la hoja: ransomware contra el clúster de citas del EHR. Finanzas y operaciones clínicas ya acordaron el valor del activo y el factor de exposición.</p>",
      artifact: {
        title: "risk-worksheet.txt — R-07",
        lang: "text",
        content:
          "RISK WORKSHEET — Harborview Health Partners\n" +
          "Risk ID          : R-07\n" +
          "Scenario         : Ransomware encrypts the EHR scheduling cluster\n" +
          "Risk owner       : VP Clinical Operations\n" +
          "Asset value (AV) : $1,200,000  (rebuild cost + lost visits during recovery)\n" +
          "Exposure factor  : 35 %\n" +
          "History          : 2 comparable events in the last 8 years (own + sector data)\n" +
          "Current controls : nightly backups to nas01 (domain-joined), signature-based antivirus\n"
      },
      task: {
        type: "input",
        stem: "What is the single loss expectancy (SLE) for R-07, in US dollars?",
        stem_es: "¿Cuál es la SLE de R-07, en dólares?",
        accept: ["420000", "420,000", "$420,000", "420.000", "$420000", "420 000"],
        normalize: "number",
        placeholder: "p. ej. 100000",
        hint: "SLE = AV × EF. Convierte el porcentaje a decimal (35 % = 0.35).",
        explanation: "SLE = AV × EF = $1,200,000 × 0.35 = **$420,000**: la pérdida esperada de **un** incidente."
      },
      debrief: "<p>El <strong>SLE</strong> responde a «si ocurre una vez, ¿cuánto perdemos?». Fíjate en que el AV no es solo el hardware: incluye lo que el negocio deja de ingresar mientras se recupera (las consultas perdidas). En el examen verás el formato estadounidense: coma de miles y punto decimal.</p>"
    },
    {
      title: "Annualize the loss",
      body: "<p>Turn the single loss into an annual figure using the history recorded in the worksheet (2 comparable events in the last 8 years).</p>",
      body_es: "<p>Convierte la pérdida única en una cifra anual con el historial de la hoja (2 eventos comparables en 8 años).</p>",
      task: {
        type: "input",
        stem: "What is the annualized loss expectancy (ALE) for R-07, in US dollars?",
        stem_es: "¿Cuál es la ALE de R-07, en dólares?",
        accept: ["105000", "105,000", "$105,000", "105.000", "$105000", "105 000"],
        normalize: "number",
        placeholder: "p. ej. 50000",
        hint: "ARO = número de eventos ÷ número de años. Después, ALE = SLE × ARO.",
        explanation: "ARO = 2 eventos / 8 años = **0.25**. ALE = $420,000 × 0.25 = **$105,000 al año**."
      },
      debrief: "<p>Error típico: usar ARO = 2 (los eventos totales) o ARO = 4 (los años entre eventos). El ARO es una <strong>tasa anual</strong>: 2 eventos en 8 años equivalen a 0.25 al año.</p>"
    },
    {
      title: "Run the cost-benefit analysis of the proposed control",
      body: "<p>Infrastructure proposes EDR on all EHR servers, immutable offsite backups, and segmentation of the scheduling cluster. The expected effect has been validated by the internal red team.</p>",
      body_es: "<p>Infraestructura propone EDR, backups inmutables fuera de la sede y segmentación del clúster. El efecto esperado lo validó el red team interno.</p>",
      artifact: {
        title: "control-proposal.txt — CP-12",
        lang: "text",
        content:
          "PROPOSAL CP-12 — EDR + immutable offsite backups + segmentation\n" +
          "Annual cost (licenses, storage, staff time) : $45,000\n" +
          "Expected effect on R-07:\n" +
          "  Exposure factor : 35 %  ->  10 %   (faster containment, clean restores)\n" +
          "  ARO             : 0.25  ->  0.1    (fewer successful intrusions)\n"
      },
      task: {
        type: "input",
        stem: "What is the annual value of the safeguard (ALE before − ALE after − annual cost), in US dollars?",
        stem_es: "¿Cuál es el valor anual del control (ALE antes − ALE después − coste anual), en dólares?",
        accept: ["48000", "48,000", "$48,000", "48.000", "$48000", "48 000"],
        normalize: "number",
        placeholder: "p. ej. 25000",
        hint: "Calcula primero el nuevo SLE con el nuevo EF y luego el nuevo ALE con el nuevo ARO.",
        explanation: "Nuevo SLE = $1,200,000 × 0.10 = $120,000. ALE después = $120,000 × 0.1 = **$12,000**. Valor = $105,000 − $12,000 − $45,000 = **$48,000 al año**: positivo, así que el control se justifica."
      },
      debrief: "<p>Un valor positivo significa que el control evita más pérdida esperada de la que cuesta. Si saliera negativo, podría seguir siendo obligatorio (HIPAA exige salvaguardas razonables), pero ya no se justificaría solo por pérdidas esperadas. Así se presenta una inversión a la junta: en dinero y comparada con el riesgo.</p>"
    },
    {
      title: "Choose the treatment for a low-value, high-risk feature",
      body: "<p>Another register entry concerns an optional pilot feature of the telehealth app.</p>",
      body_es: "<p>Otra entrada del registro trata de una función piloto opcional de la app de telemedicina.</p>",
      artifact: {
        title: "risk-register.txt — R-11",
        lang: "text",
        content:
          "Risk ID      : R-11\n" +
          "Scenario     : Breach of face images collected by the 'selfie check-in' pilot\n" +
          "Feature      : optional; used by 0.4 % of telehealth patients; no revenue impact\n" +
          "Data         : face images stored in the app back end (biometric data)\n" +
          "Gaps         : no DPIA, no liveness detection, images kept indefinitely\n" +
          "Fix estimate : $80,000 per year (liveness vendor + DPIA + template storage)\n" +
          "Alternative  : front-desk ID verification already meets the need\n" +
          "Residual     : HIGH (above tolerance)\n"
      },
      task: {
        type: "single",
        stem: "Which risk response is MOST appropriate for R-11?",
        stem_es: "¿Qué respuesta al riesgo es la MÁS adecuada para R-11?",
        choices: [
          "Accept the risk and document it in the risk register",
          "Mitigate it by encrypting the stored face images",
          "Transfer it by adding biometric coverage to the cyber insurance",
          "Avoid it by retiring the pilot and deleting the stored images"
        ],
        answer: 3,
        rationale: [
          "Aceptar un riesgo residual ALTO, por encima de la tolerancia y sobre datos biométricos, contradice el appetite aprobado; además nadie con autoridad lo ha asumido.",
          "Cifrar ayuda, pero no resuelve la falta de DPIA ni de liveness ni la retención indefinida, y gastar en una función de valor casi nulo no es razonable.",
          "Un seguro cubre parte del coste financiero, pero no el daño a los pacientes ni las obligaciones legales sobre biometría.",
          "Si la actividad aporta poco valor, existe una alternativa y el riesgo es alto, lo correcto es **avoid**: retirar la función y borrar de forma segura las imágenes ya recogidas."
        ],
        hint: "Compara el valor de negocio de la función con el riesgo y con el coste de mitigarlo.",
        explanation: "**Avoid** = dejar de hacer la actividad que genera el riesgo. Pistas: *optional*, *0.4 % of patients*, *alternative already meets the need*, *biometric data*."
      },
      debrief: "<p><strong>Avoid</strong> es la respuesta natural cuando el beneficio es marginal y existe una alternativa. Ojo a la fase <em>destroy</em> del ciclo de vida del dato: retirar la función no basta si las imágenes siguen almacenadas. Y recuerda que la biometría es un dato que no se puede «rotar» si se filtra.</p>"
    },
    {
      title: "Check the register against the board's appetite and tolerance",
      body: "<p>Residual scores use a 1-25 scale (likelihood × impact). The risk committee only sees what must be escalated.</p>",
      body_es: "<p>Las puntuaciones residuales usan una escala de 1 a 25 (probabilidad × impacto). Al comité solo llega lo que hay que escalar.</p>",
      artifact: [
        {
          title: "risk-appetite-statement.txt",
          lang: "text",
          content:
            "Harborview Board — Risk appetite statement (approved in March)\n" +
            "- Patient safety          : LOW appetite.      Tolerance: residual score <= 8\n" +
            "- Regulatory compliance   : LOW appetite.      Tolerance: residual score <= 10\n" +
            "- Operational / financial : MODERATE appetite. Tolerance: residual score <= 15\n" +
            "Any residual risk above its tolerance must be escalated to the Board Risk Committee.\n"
        },
        {
          title: "risk-register-summary.csv",
          lang: "text",
          content:
            "id,scenario,category,residual_score,owner\n" +
            "R-03,Phishing leads to payroll fraud,Operational / financial,12,CFO\n" +
            "R-07,Ransomware on EHR scheduling (before CP-12),Patient safety,16,VP Clinical Operations\n" +
            "R-09,Vendor portal outage,Operational / financial,14,CIO\n" +
            "R-12,Lost laptop (full-disk encrypted),Regulatory compliance,6,Privacy Officer\n"
        }
      ],
      task: {
        type: "single",
        stem: "Which risk must be escalated to the Board Risk Committee?",
        stem_es: "¿Qué riesgo hay que escalar al comité de riesgos de la junta?",
        choices: [
          "R-03, because phishing is the most frequent attack vector",
          "R-07, because it exceeds the patient-safety tolerance",
          "R-09, because it has the highest operational residual score",
          "R-12, because a lost laptop always requires breach notification"
        ],
        answer: 1,
        rationale: [
          "R-03 (12) está dentro de la tolerancia operativa (≤ 15); la frecuencia de un vector no decide la escalada.",
          "R-07 tiene 16 frente a una tolerancia de 8 para la seguridad del paciente: supera la tolerancia y la declaración obliga a escalar.",
          "R-09 (14) es alto, pero sigue dentro de la tolerancia operativa (≤ 15).",
          "R-12 (6) está dentro de la tolerancia regulatoria y, al estar cifrado, probablemente se acoge al safe harbor."
        ],
        hint: "Compara cada puntuación con la tolerancia de SU categoría, no con las de las demás.",
        explanation: "La escalada la dispara **superar la tolerance de la categoría**, no la puntuación absoluta. Cada categoría tiene su propio appetite y su propia tolerance."
      },
      debrief: "<p>R-09 (14) puntúa más que el límite de seguridad del paciente, pero pertenece a otra categoría con más tolerancia. Así se vuelve operativo el appetite: umbrales por categoría que disparan decisiones (escalar, tratar o aceptar formalmente). Tras aprobar CP-12, R-07 debería re-evaluarse y su reducción <em>validarse</em> antes de cerrarlo.</p>"
    },
    {
      title: "Validate the recovery objectives from the BIA",
      body: "<p>The Chief Medical Officer completed the business impact analysis for clinical charting.</p>",
      body_es: "<p>El director médico completó la BIA del registro clínico (charting).</p>",
      artifact: {
        title: "bia-ehr-charting.txt",
        lang: "text",
        content:
          "BUSINESS IMPACT ANALYSIS — EHR clinical charting\n" +
          "Process owner       : Chief Medical Officer\n" +
          "MTD                 : 8 hours (after 8 h, clinics must divert patients)\n" +
          "Work recovery time  : 2 hours (reconcile paper notes, verify data integrity)\n" +
          "Data loss tolerance : clinicians can re-enter at most 15 minutes of notes\n" +
          "Peak hours          : 07:00-19:00, Monday to Saturday\n"
      },
      task: {
        type: "single",
        stem: "Which pair of recovery objectives is consistent with this BIA?",
        stem_es: "¿Qué par de objetivos de recuperación es coherente con esta BIA?",
        choices: [
          "RTO 8 hours, RPO 15 minutes",
          "RTO 4 hours, RPO 15 minutes",
          "RTO 4 hours, RPO 24 hours",
          "RTO 12 hours, RPO 1 hour"
        ],
        answer: 1,
        rationale: [
          "Con un RTO de 8 h, RTO + WRT = 10 h > MTD (8 h): los pacientes se derivarían antes de terminar la recuperación.",
          "RTO 4 h + WRT 2 h = 6 h ≤ 8 h, con margen; y un RPO de 15 min respeta la tolerancia de pérdida de notas clínicas.",
          "El RTO es válido, pero un RPO de 24 h permitiría perder un día entero de notas clínicas.",
          "Ambos incumplen: el RTO supera el MTD y un RPO de 1 h excede los 15 minutos tolerados."
        ],
        hint: "RTO + WRT ≤ MTD, y el RPO sale de cuántos datos se pueden perder.",
        explanation: "RTO + WRT ≤ MTD → RTO ≤ 6 h; RPO ≤ 15 min. Solo «RTO 4 h / RPO 15 min» cumple ambas condiciones."
      },
      debrief: "<p>El negocio fija el <strong>MTD</strong> y la tolerancia de pérdida de datos; TI deriva de ellos el <strong>RTO</strong> y el <strong>RPO</strong>. Dejar margen entre RTO + WRT y el MTD es buena práctica: las recuperaciones reales casi nunca salen como en el papel.</p>"
    },
    {
      title: "Pick a recovery technique that meets the RPO",
      body: "<p>The current DR design was built years ago, before the BIA existed.</p>",
      body_es: "<p>El diseño de DR actual se hizo hace años, antes de que existiera la BIA.</p>",
      artifact: {
        title: "dr-design-ehr.txt",
        lang: "text",
        content:
          "DR DESIGN — EHR database (current)\n" +
          "Primary site : Columbus data center\n" +
          "DR site      : Cleveland colocation (warm site)\n" +
          "Backups      : nightly full backup at 01:00, sent by electronic vaulting to Cleveland\n" +
          "Database     : transactional, about 2,000 commits per minute at peak\n"
      },
      task: {
        type: "single",
        stem: "Which change BEST allows Harborview to meet the 15-minute RPO for the EHR database?",
        stem_es: "¿Qué cambio permite MEJOR cumplir el RPO de 15 minutos de la base de datos del EHR?",
        choices: [
          "Run the electronic vaulting job every 12 hours instead of nightly",
          "Ship weekly full backups on tape to an offsite vault",
          "Add remote journaling of transaction logs to Cleveland",
          "Convert the Cleveland warm site into a cold site to cut costs"
        ],
        answer: 2,
        rationale: [
          "Hacer vaulting cada 12 h sigue dejando hasta 12 h de transacciones sin copia.",
          "Las cintas semanales empeoran el RPO hasta días.",
          "El **remote journaling** envía cada transacción al sitio de DR casi en tiempo real; tras restaurar el backup se reaplican hasta el momento del fallo: RPO de segundos o minutos.",
          "Un cold site empeora el RTO y no mejora en nada el RPO."
        ],
        hint: "¿Qué técnica mueve transacciones de forma continua y no backups por lotes?",
        explanation: "**Electronic vaulting** = backups por lotes (RPO de horas). **Remote journaling** = transacciones continuas (RPO de minutos). Pistas: *transactional*, *2,000 commits per minute*, *15-minute RPO*."
      },
      debrief: "<p>El journaling también protege la <strong>integridad</strong>: las transacciones se reaplican en su orden exacto, sin huecos ni duplicados. La replicación asíncrona de la base de datos sería otra opción válida; lo que no sirve es seguir moviendo backups por lotes.</p>"
    },
    {
      title: "Harden the backup design against ransomware",
      body: "<p>During the last exercise, the red team showed that anyone holding Domain Admin credentials could delete every backup stored on nas01.</p>",
      body_es: "<p>En el último ejercicio, el red team demostró que cualquiera con credenciales de Domain Admin podía borrar todos los backups de nas01.</p>",
      artifact: {
        title: "backup-policy.yaml (current)",
        lang: "yaml",
        content:
          "job: ehr-nightly\n" +
          "sources: [ehr-db01, ehr-app01, ehr-app02, ehr-app03, ehr-app04]\n" +
          "repository:\n" +
          "  host: nas01.corp.harborview.local\n" +
          "  joined_to_domain: true\n" +
          "  admin_auth: Domain Admins group, password only\n" +
          "  immutability: false\n" +
          "retention_days: 14\n" +
          "offsite_copy: none\n" +
          "restore_test: never performed\n"
      },
      task: {
        type: "multi",
        stem: "Which changes BEST close the gaps against the 3-2-1-1-0 rule and the red team finding?",
        stem_es: "¿Qué cambios cierran MEJOR las brechas frente a la regla 3-2-1-1-0 y el hallazgo del red team?",
        choices: [
          "Add an offsite copy in object storage with object lock in compliance mode",
          "Upgrade nas01 from RAID 5 to RAID 6",
          "Remove the backup repository from the domain and require MFA for its console",
          "Take hourly snapshots on nas01 in addition to the nightly job",
          "Schedule automated restore tests and record the results",
          "Extend retention on nas01 from 14 to 60 days"
        ],
        answer: [0, 2, 4],
        rationale: [
          "Aporta la copia fuera de la sede y la copia inmutable (el «1 offline o inmutable» de la regla): ni un administrador puede borrarla antes de que venza su retención.",
          "RAID protege frente al fallo de un disco, no frente al borrado o el cifrado malicioso.",
          "Separa la identidad del backup del dominio comprometido y añade MFA: quien roba Domain Admin ya no llega a la consola.",
          "Más snapshots en el mismo NAS comprometido caen con él.",
          "Cubre el «0» de la regla: un backup que nunca se ha restaurado es una hipótesis, no una garantía.",
          "Más retención en el mismo repositorio borrable no cambia nada si el atacante puede eliminarlo."
        ],
        hint: "Busca lo que sobrevive a un Domain Admin comprometido y lo que demuestra que la restauración funciona.",
        explanation: "3-2-1-1-0: 3 copias, 2 medios, 1 fuera de la sede, **1 offline o inmutable** y **0 errores** en las pruebas de restauración. Los backups *connected* unidos al dominio son el primer objetivo del ransomware."
      },
      debrief: "<p>Fíjate en los tres fallos del YAML: <code>joined_to_domain: true</code> (identidad compartida), <code>immutability: false</code> y <code>offsite_copy: none</code>, más <code>restore_test: never performed</code>. Es exactamente el patrón que explotan los operadores de ransomware: borrar los backups antes de cifrar para forzar el pago.</p>"
    },
    {
      title: "Sequence the BC/DR test program",
      body: "<p>The Chief Medical Officer approved this year's test program on one condition: the riskiest test happens last, and only after the less disruptive ones succeed.</p>",
      body_es: "<p>El director médico aprobó el programa de pruebas con una condición: la prueba más arriesgada va al final, y solo si las anteriores salen bien.</p>",
      task: {
        type: "order",
        stem: "Place the planned BC/DR tests in order from LEAST to MOST disruptive to clinical operations.",
        stem_es: "Ordena las pruebas de BC/DR previstas de MENOS a MÁS disruptiva para la operación clínica.",
        items: [
          "Checklist review of the EHR recovery plan by each team lead",
          "Tabletop walkthrough of a ransomware scenario with clinicians and IT",
          "Simulation: restore the EHR into an isolated network and run test transactions",
          "Parallel test: process a day of real charting at Cleveland while Columbus stays live",
          "Full interruption: shut down Columbus and run the clinics from Cleveland for a shift"
        ],
        hint: "Pregúntate en cada prueba: ¿se toca producción? ¿Se procesan datos reales?",
        explanation: "Checklist → tabletop → simulation → parallel → full interruption. A más realismo, más disrupción; el full interruption exige aprobación de la alta dirección y solo se hace cuando las pruebas anteriores salieron bien."
      },
      debrief: "<p>En un hospital, un full interruption puede afectar a la seguridad de los pacientes: por eso se programa en una ventana de baja actividad, con procedimientos manuales preparados y criterios claros para abortar. El tabletop, además, es la prueba ideal para ensayar las decisiones del <em>crisis management team</em>.</p>"
    },
    {
      title: "Map Harborview's data to its obligations",
      body: "<p>Legal asks you to confirm which obligation MOST directly governs each data set or control area before the compliance calendar is built.</p>",
      body_es: "<p>Legal te pide confirmar qué obligación regula MÁS directamente cada conjunto de datos o área de control antes de preparar el calendario de cumplimiento.</p>",
      task: {
        type: "match",
        stem: "Match each Harborview data set or control area with the regulation or standard that MOST directly governs it.",
        stem_es: "Empareja cada conjunto de datos o área de control de Harborview con la regulación o el estándar que lo regula MÁS directamente.",
        pairs: [
          ["Treatment records of patients at the Ohio clinics", "HIPAA"],
          ["Card data captured for patient copays", "PCI DSS"],
          ["Telehealth records of patients located in Ireland", "GDPR"],
          ["Internal controls over the parent company's financial reporting", "SOX"]
        ],
        extra: ["NERC CIP", "COPPA"],
        hint: "Piensa en el tipo de dato y en la jurisdicción de las personas afectadas.",
        explanation: "HIPAA → PHI de las clínicas estadounidenses; PCI DSS → datos de tarjeta (obligación contractual); GDPR → pacientes situados en Irlanda (la salud es categoría especial); SOX → control interno de la información financiera de una cotizada. NERC CIP (red eléctrica) y COPPA (menores de 13 en servicios online) no aplican aquí."
      },
      debrief: "<p>Las obligaciones se <strong>suman</strong>: la misma organización responde a una ley sectorial (HIPAA), a un estándar contractual (PCI DSS), a una ley extraterritorial (GDPR) y a una ley de mercados (SOX). Una herramienta GRC con <em>control mapping</em> evita probar cuatro veces el mismo control.</p>"
    },
    {
      title: "Assess a new subprocessor",
      body: "<p>The telehealth platform vendor sends the following notice. The platform processes video visits of patients located in Ireland.</p>",
      body_es: "<p>El proveedor de la plataforma de telemedicina envía este aviso. La plataforma trata videoconsultas de pacientes situados en Irlanda.</p>",
      artifact: {
        title: "email — Notice of new subprocessor",
        lang: "text",
        content:
          "From: privacy@telecare-vendor.example\n" +
          "To: legal@harborview.example\n" +
          "Subject: Notice of new subprocessor\n" +
          "\n" +
          "Dear customer,\n" +
          "In 5 days we will begin using VoxScribe Ltd. to transcribe telehealth visit\n" +
          "recordings with AI. VoxScribe processes data in a country without an EU\n" +
          "adequacy decision. No action is required from you.\n" +
          "\n" +
          "--- Excerpt from our DPA (section 9) ---\n" +
          "9.2 Processor will give Controller at least 30 days' prior written notice of\n" +
          "    any new subprocessor. Controller may object on reasonable data protection\n" +
          "    grounds.\n" +
          "9.3 Processor will impose on each subprocessor the same data protection\n" +
          "    obligations set out in this DPA.\n"
      },
      task: {
        type: "single",
        stem: "What should Harborview do FIRST?",
        stem_es: "¿Qué debe hacer Harborview PRIMERO?",
        choices: [
          "Accept the change because the vendor holds a current ISO/IEC 27001 certificate",
          "Notify the Irish supervisory authority of a personal data breach within 72 hours",
          "Object under the DPA and require a pause until a transfer mechanism is assessed",
          "Sign a business associate agreement directly with VoxScribe for the EU recordings"
        ],
        answer: 2,
        rationale: [
          "El certificado del proveedor principal no cubre al nuevo subencargado ni resuelve la transferencia a un país sin decisión de adecuación.",
          "No hay ninguna brecha: es un cambio anunciado que aún no se ha producido; notificar a la autoridad sería un error.",
          "El aviso incumple el plazo de 30 días del DPA (9.2) y el contrato permite objetar. Primero se objeta y se exige una pausa hasta evaluar el mecanismo de transferencia (p. ej. SCC) y el *flow-down* de obligaciones (9.3).",
          "Un BAA es un instrumento de HIPAA para PHI de EE. UU.; para grabaciones de pacientes de la UE el instrumento es el DPA con *flow-down*, y lo firma el encargado con su subencargado."
        ],
        hint: "Compara el plazo de aviso real con el que exige el DPA.",
        explanation: "Riesgo de **subprocessor**: comprueba el **DPA** (aviso previo, derecho de objeción, mismas obligaciones) y el **mecanismo de transferencia** internacional. Pistas: *in 5 days* frente a *30 days' prior written notice*, *without an EU adequacy decision*."
      },
      debrief: "<p>El riesgo de cuarta parte se gestiona por contrato antes de que ocurra: derecho de objeción, plazos de aviso, <em>flow-down</em> y derecho de auditoría. Un proveedor que no respeta su propio DPA es, además, una señal para revisar su <em>tier</em> en el programa de TPRM.</p>"
    },
    {
      title: "Respond to a litigation letter",
      body: "<p>Legal forwards a letter received this morning and asks the security team for help.</p>",
      body_es: "<p>Legal reenvía una carta recibida esta mañana y pide ayuda al equipo de seguridad.</p>",
      artifact: [
        {
          title: "letter from opposing counsel",
          lang: "text",
          content:
            "LAW OFFICES OF J. MARTIN & ASSOCIATES\n" +
            "Re: Patient A.R. — alleged improper access to medical records\n" +
            "\n" +
            "Our client believes that a Harborview employee accessed her records without\n" +
            "authorization in May. We intend to file suit unless this matter is resolved.\n" +
            "Please preserve all relevant evidence.\n"
        },
        {
          title: "retention-settings.txt",
          lang: "text",
          content:
            "RETENTION SETTINGS (current)\n" +
            "EHR access audit logs ..... purged automatically after 90 days\n" +
            "Email (all staff) ......... deleted after 180 days\n" +
            "Offboarding ............... mailbox and OneDrive deleted 30 days after exit\n" +
            "Note: the employee named in the letter resigned last week.\n"
        }
      ],
      task: {
        type: "single",
        stem: "What should the security team do FIRST, in coordination with Legal?",
        stem_es: "¿Qué debe hacer PRIMERO el equipo de seguridad, en coordinación con Legal?",
        choices: [
          "Wait until the lawsuit is formally filed before changing any retention setting",
          "Place a legal hold on the relevant logs and accounts, pausing purges",
          "Export every mailbox in the company to an external drive for safekeeping",
          "Let the retention policy run, because it is approved and applied consistently"
        ],
        answer: 1,
        rationale: [
          "El deber de preservar nace cuando el litigio es razonablemente previsible, y la carta ya lo anuncia: esperar arriesga la purga de los logs y el borrado del buzón (*spoliation*).",
          "El **legal hold** suspende los borrados automáticos solo para lo relevante (logs de acceso al EHR, buzón y OneDrive del empleado que se fue) y preserva la evidencia en el sitio con cadena de custodia.",
          "Exportar todo es desproporcionado, crea copias sin control ni cadena de custodia y no detiene las purgas en origen.",
          "Una política aprobada no exime del deber de preservar: dejarla correr destruiría evidencia relevante."
        ],
        hint: "¿Desde cuándo existe el deber de preservar: desde la demanda o desde que el litigio es previsible?",
        explanation: "**Legal hold**: preservar la ESI relevante desde que el litigio es *reasonably anticipated*, suspendiendo la retención normal para los custodios y sistemas implicados. Pistas: *intend to file suit*, *purged after 90 days*, *resigned last week*."
      },
      debrief: "<p>El reloj más urgente aquí es el del offboarding: en 30 días desaparecen el buzón y el OneDrive del empleado implicado, y los logs de mayo ya están cerca de la purga de 90 días. Un buen procedimiento de legal hold incluye a RR. HH. (bajas de empleados) y a TI (políticas de retención) desde el primer momento.</p>"
    },
    {
      title: "Decide the breach notifications",
      body: "<p>The incident response team has just completed its initial assessment of a stolen laptop.</p>",
      body_es: "<p>El equipo de respuesta a incidentes acaba de completar la evaluación inicial de un portátil robado.</p>",
      artifact: {
        title: "incident IR-2025-031 — summary",
        lang: "text",
        content:
          "INCIDENT IR-2025-031 — Stolen laptop\n" +
          "Discovered      : Monday 09:10 (reported by a billing analyst)\n" +
          "Device          : laptop stolen from a car; full-disk encryption disabled\n" +
          "                  under a policy exception that expired in January\n" +
          "Data            : spreadsheet with names, dates of birth, diagnoses and\n" +
          "                  insurance IDs of 1,200 patients, all residents of Ohio\n" +
          "Protection      : Windows login password only\n" +
          "Risk assessment : a low probability of compromise could NOT be demonstrated\n"
      },
      task: {
        type: "multi",
        stem: "Under the HIPAA Breach Notification Rule, which notifications are required?",
        stem_es: "Según la Breach Notification Rule de HIPAA, ¿qué notificaciones son obligatorias?",
        choices: [
          "Notify the affected patients without unreasonable delay and within 60 days of discovery",
          "No notification is needed, because the laptop was protected by a Windows password",
          "Notify HHS at the same time as the individuals, because 500 or more patients are affected",
          "Record the event in the annual log sent to HHS within 60 days after the end of the year",
          "Notify prominent media outlets in Ohio, because more than 500 residents are affected",
          "Delay all notices until forensics proves that the data was actually misused"
        ],
        answer: [0, 2, 4],
        rationale: [
          "HIPAA exige avisar a los afectados sin demora injustificada y, como máximo, 60 días después del descubrimiento.",
          "Una contraseña de inicio de sesión no es cifrado: la PHI está *unsecured* y no aplica el safe harbor.",
          "Con 500 o más afectados, el aviso al HHS se hace a la vez que el de los individuos (no en el registro anual).",
          "El registro anual es solo para brechas de menos de 500 personas.",
          "Si hay más de 500 residentes de un estado afectados, también hay que avisar a medios relevantes de ese estado.",
          "HIPAA presume que hay brecha salvo que una evaluación demuestre baja probabilidad de compromiso: no se espera a probar el mal uso."
        ],
        hint: "Fíjate en el número de afectados, en que todos residen en el mismo estado y en si los datos estaban cifrados.",
        explanation: "Plazos HIPAA: afectados ≤ 60 días; HHS a la vez si son 500 o más (registro anual si son menos); medios si hay más de 500 residentes de un estado. El **safe harbor** solo aplica a PHI cifrada según la guía del HHS y con la clave a salvo."
      },
      debrief: "<p>La causa raíz es de <strong>gobierno</strong>, no técnica: una excepción a la política de cifrado caducó en enero y nadie la cerró ni remedió. Con el disco cifrado y la clave a salvo, este incidente probablemente no habría sido notificable. Lección para el registro de excepciones: toda excepción necesita dueño, fecha de caducidad y seguimiento.</p>"
    }
  ],
  takeaways: [
    "SLE = AV × EF y ALE = SLE × ARO; el valor de un control es ALE antes − ALE después − coste anual.",
    "Avoid es la respuesta adecuada cuando la actividad aporta poco valor, existe una alternativa y el riesgo supera la tolerancia.",
    "La escalada la dispara superar la tolerancia de la categoría, no la puntuación absoluta.",
    "RTO + WRT ≤ MTD; el RPO sale de cuántos datos puede perder el negocio.",
    "Electronic vaulting = backups por lotes; remote journaling = transacciones casi en tiempo real.",
    "3-2-1-1-0: al menos una copia offline o inmutable, identidades separadas del dominio y cero errores en las pruebas de restauración.",
    "Ante un subprocessor nuevo: DPA (aviso, objeción, flow-down) y mecanismo de transferencia.",
    "El legal hold se emite cuando el litigio es razonablemente previsible, no cuando llega la demanda.",
    "HIPAA: afectados en 60 días, HHS a la vez si son 500 o más y medios si hay más de 500 residentes de un estado; sin cifrado no hay safe harbor."
  ],
  theory: [
    { label: "Semana 02 — Análisis cuantitativo (SLE, ALE)", href: "../../semana-02-grc/teoria.html#cuantitativo" },
    { label: "Semana 02 — Appetite, tolerance y respuesta al riesgo", href: "../../semana-02-grc/teoria.html#ciclo-riesgo" },
    { label: "Semana 02 — BIA, RTO, RPO y MTD", href: "../../semana-02-grc/teoria.html#bia" },
    { label: "Semana 02 — Pruebas de BC/DR", href: "../../semana-02-grc/teoria.html#pruebas-dr" },
    { label: "Semana 02 — Backups connected vs disconnected", href: "../../semana-02-grc/teoria.html#backups" },
    { label: "Semana 02 — Remote journaling e integridad", href: "../../semana-02-grc/teoria.html#integridad" },
    { label: "Semana 02 — Riesgo de terceros y subprocessors", href: "../../semana-02-grc/teoria.html#terceros" },
    { label: "Semana 02 — Legal hold y e-discovery", href: "../../semana-02-grc/teoria.html#legal-hold" },
    { label: "Semana 02 — Plazos de notificación de brechas", href: "../../semana-02-grc/teoria.html#crisis" }
  ]
});
