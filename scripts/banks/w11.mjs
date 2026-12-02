// scripts/banks/w11.mjs — Semana 11 (parte A): 4.1 Monitoring & response data analysis
export default [
  {
    id: "4.1-01",
    obj: "4.1",
    type: "single",
    diff: 2,
    stem: "A SOC analyst notices that the SIEM correlation rule for port scans has not fired since a perimeter firewall firmware upgrade two days ago. The firewall's event volume in the SIEM is unchanged. A sample of the indexed events shows:<pre>source.ip=(empty)  destination.port=(empty)  event.outcome=(empty)  parse_status=failed\nraw: {\"act\":\"deny\",\"source\":{\"ip\":\"203.0.113.45\",\"port\":51514},\"destination\":{\"ip\":\"10.20.1.15\",\"port\":445}}</pre>Which of the following is the MOST likely cause?",
    stem_es: "Un analista del SOC nota que la regla de correlación de escaneos de puertos no ha disparado desde que, hace dos días, se actualizó el firmware del firewall perimetral. El volumen de eventos del firewall en el SIEM no ha cambiado. Una muestra de los eventos indexados muestra campos vacíos y parse_status=failed. ¿Cuál es la causa MÁS probable?",
    choices: [
      "The firewall stopped forwarding events after the upgrade",
      "The new firmware changed the log format and the parser no longer matches it",
      "The SIEM retention policy purged the firewall index",
      "The correlation rule's time window is too short for the new event rate"
    ],
    answer: 1,
    rationale: [
      "El volumen de eventos no cambió: el firewall sigue enviando. No es un *non-reporting device*.",
      "Los eventos llegan en un formato nuevo (JSON) con los campos vacíos y `parse_status=failed`: el parser antiguo ya no encaja, y la regla que depende de `source.ip` y `destination.port` deja de ver nada (**false negative**).",
      "Si la retención hubiera purgado el índice no habría eventos recientes que inspeccionar; además, la retención afecta a datos antiguos, no a la ingesta nueva.",
      "Ninguna ventana de tiempo compensa campos vacíos: la regla no puede agrupar por una IP que no existe en el evento."
    ],
    explanation: "Un parser roto es un fallo **silencioso**: el volumen es normal, pero los campos críticos están vacíos y las detecciones dependientes dejan de disparar. Pistas del enunciado: <em>firmware upgrade</em>, <em>volume is unchanged</em>, campos vacíos y <code>parse_status=failed</code>. Solución: actualizar el parser y vigilar el % de eventos parseados por fuente.",
    ref: "semana-11-ops-siem/teoria.html#parsing",
    tags: ["siem", "parsing", "false-negative"]
  },
  {
    id: "4.1-02",
    obj: "4.1",
    type: "single",
    diff: 2,
    stem: "To provide high availability, an engineer configured a second Windows Event Collector with the same source-initiated subscription as the first one, and both collectors forward to the SIEM. Since the change, the brute-force rule (10 failed logons in 5 minutes) fires twice as often, and many 4625 events appear twice with identical <code>Computer</code> and <code>EventRecordID</code> values. Which of the following is the BEST way to resolve the issue while keeping collector redundancy?",
    stem_es: "Para tener alta disponibilidad, un ingeniero configuró un segundo Windows Event Collector con la misma suscripción iniciada por el origen, y ambos colectores reenvían al SIEM. Desde el cambio, la regla de fuerza bruta (10 fallos en 5 minutos) dispara el doble, y muchos eventos 4625 aparecen dos veces con los mismos valores de Computer y EventRecordID. ¿Cuál es la MEJOR forma de resolverlo manteniendo la redundancia de colectores?",
    choices: [
      "Raise the rule threshold to 20 failed logons in 5 minutes",
      "Remove the second collector and rely on a single WEC server",
      "Deduplicate at ingestion using Computer, Channel and EventRecordID as the key",
      "Shorten the SIEM retention period for Windows security events"
    ],
    answer: 2,
    rationale: [
      "Doblar el umbral tapa el síntoma y crea **false negatives** el día que un colector falle: entonces llegará una sola copia y harán falta 20 fallos reales.",
      "Elimina los duplicados, pero también la alta disponibilidad, que era el objetivo del cambio.",
      "Las copias son el mismo evento: `Computer` + `Channel` + `EventRecordID` lo identifican de forma única. Deduplicar en la ingesta elimina las copias sin perder repeticiones reales ni la redundancia.",
      "La retención no tiene relación con los duplicados: solo cambia cuánto tiempo se guardan."
    ],
    explanation: "**Event duplication**: dos caminos de recolección para la misma fuente. Se resuelve en la raíz (un solo camino activo hacia el SIEM) o deduplicando por una clave única del evento. Pistas: <em>second collector</em>, <em>fires twice as often</em>, <em>identical EventRecordID</em>.",
    ref: "semana-11-ops-siem/teoria.html#duplicacion",
    tags: ["siem", "duplication", "wef"]
  },
  {
    id: "4.1-03",
    obj: "4.1",
    type: "single",
    diff: 3,
    stem: "At the start of the morning shift, the SIEM health dashboard shows that domain controller DC02 has not sent any events since 02:13. The last events received from DC02 were:<pre>02:11:52  4672  Special privileges assigned to new logon   Account: svc-sql01\n02:12:30  4719  System audit policy was changed           SubjectUser: svc-sql01\n02:13:05  1102  The audit log was cleared                 SubjectUser: svc-sql01</pre>No change was approved for DC02. Which of the following should the analyst do FIRST?",
    stem_es: "Al empezar el turno de mañana, el panel de salud del SIEM muestra que el controlador de dominio DC02 no envía eventos desde las 02:13. Los últimos eventos recibidos fueron un 4672, un 4719 (cambio de la política de auditoría) y un 1102 (log de auditoría borrado), todos de la cuenta svc-sql01. No había ningún cambio aprobado para DC02. ¿Qué debe hacer PRIMERO el analista?",
    choices: [
      "Escalate it as a potential incident and investigate DC02 using EDR telemetry",
      "Restart the event forwarding service on DC02 and close the ticket once events resume",
      "Create a suppression rule for 1102 events generated by service accounts on DCs",
      "Wait for the next scheduled health check to confirm that DC02 is still silent"
    ],
    answer: 0,
    rationale: [
      "Privilegios especiales → cambio de la política de auditoría → borrado del log → silencio, por una cuenta de servicio y sin cambio aprobado: es evasión de defensas (*Impair Defenses*, *Indicator Removal*). En un activo crítico se escala como posible incidente y se investiga por un canal independiente que el atacante no controle.",
      "Reiniciar la recolección arregla el síntoma, pero no responde quién borró el log ni por qué, y puede destruir contexto. Primero se investiga.",
      "Suprimir los 1102 crearía un punto ciego permanente justo ante la técnica que está ocurriendo.",
      "Esperar da tiempo al atacante: el silencio de un activo crítico, precedido de un 1102, ya es el hallazgo."
    ],
    explanation: "Un **non-reporting device** puede ser una avería o una evasión; lo que pasó justo antes del silencio decide. 4719 + 1102 por una cuenta de servicio sin cambio aprobado = posible **log tampering** en un activo crítico. Pistas: <em>has not sent any events since</em>, 1102, 4719, <em>no change was approved</em>, <em>FIRST</em>.",
    ref: "semana-11-ops-siem/teoria.html#non-reporting",
    tags: ["siem", "non-reporting", "log-tampering"]
  },
  {
    id: "4.1-04",
    obj: "4.1",
    type: "single",
    diff: 1,
    stem: "A retailer must comply with PCI DSS, which requires retaining audit log history for at least 12 months, with at least the most recent three months immediately available for analysis. The CFO has asked the SOC to minimize storage costs. Which of the following retention designs BEST meets these requirements?",
    stem_es: "Un minorista debe cumplir PCI DSS, que exige conservar el historial de logs de auditoría al menos 12 meses, con al menos los tres meses más recientes disponibles de inmediato para análisis. El director financiero pide minimizar el coste de almacenamiento. ¿Qué diseño de retención cumple MEJOR estos requisitos?",
    choices: [
      "Keep all security logs in the SIEM hot tier for the full 12 months",
      "Keep three months of logs in the SIEM and delete older events",
      "Keep 12 months of logs locally on each source device instead of centrally",
      "Keep three months hot and archive the rest to cold storage with integrity"
    ],
    answer: 3,
    rationale: [
      "Cumple el requisito, pero es la opción más cara, y el escenario pide minimizar costes.",
      "Incumple el mínimo de 12 meses de historial.",
      "Los logs en el propio dispositivo pueden sobrescribirse o borrarse (un atacante con privilegios los elimina) y no permiten análisis centralizado.",
      "Tres meses en *hot* cubren el \"disponible de inmediato\"; el resto en un nivel frío barato completa los 12 meses, y la integridad (hash, WORM) preserva su valor como evidencia."
    ],
    explanation: "**Tiered retention**: el requisito legal fija el mínimo y los niveles de almacenamiento optimizan el coste. Pistas: <em>12 months</em>, <em>three months immediately available</em>, <em>minimize storage costs</em>.",
    ref: "semana-11-ops-siem/teoria.html#retencion",
    tags: ["siem", "retention", "pci-dss"]
  },
  {
    id: "4.1-05",
    obj: "4.1",
    type: "order",
    diff: 1,
    stem: "A new SOC analyst is documenting how a raw event becomes a case in the SIEM. Place the following processing stages in the correct order.",
    stem_es: "Un analista nuevo del SOC documenta cómo un evento crudo se convierte en un caso en el SIEM. Ordena las etapas de procesamiento.",
    items: [
      "Collect the raw event from the source (agent, syslog, WEF or API)",
      "Parse the raw text into fields",
      "Normalize the fields to a common schema and to UTC",
      "Enrich the event with asset, identity and geo-IP context",
      "Correlate it with other events using rules or analytics",
      "Generate an alert with severity and context",
      "Triage the alert or run a SOAR playbook"
    ],
    explanation: "El orden es <strong>collect → parse → normalize → enrich → correlate → alert → triage/SOAR</strong>. Cada etapa depende de la anterior: no se puede normalizar lo que no se ha parseado, ni correlacionar con contexto que aún no se ha añadido. Cuando una detección falla, recorre este camino para localizar el eslabón roto.",
    ref: "semana-11-ops-siem/teoria.html#pipeline",
    tags: ["siem", "pipeline"]
  },
  {
    id: "4.1-06",
    obj: "4.1",
    type: "single",
    diff: 2,
    stem: "A correlation rule alerts when a single account has 10 or more failed logons within 5 minutes. A threat hunt later finds that one external IP address attempted one or two logons against 140 different accounts over 25 minutes, and two of those accounts then authenticated successfully. The rule never fired. Which of the following changes would BEST detect this activity in the future?",
    stem_es: "Una regla de correlación alerta cuando una cuenta tiene 10 o más fallos de logon en 5 minutos. Una búsqueda de amenazas descubre después que una IP externa hizo uno o dos intentos contra 140 cuentas distintas en 25 minutos, y que dos de esas cuentas se autenticaron después con éxito. La regla nunca disparó. ¿Qué cambio detectaría MEJOR esta actividad en el futuro?",
    choices: [
      "Lower the per-account threshold to three failed logons in 5 minutes",
      "Increase the account lockout threshold to slow down the attacker",
      "Group failures by source IP and count distinct accounts over a longer window",
      "Block the external IP address at the firewall and keep the existing rule unchanged"
    ],
    answer: 2,
    rationale: [
      "Seguiría sin disparar (1 o 2 intentos por cuenta) y generaría muchos falsos positivos por usuarios que se equivocan.",
      "El bloqueo de cuentas no es una detección, y el atacante ya se mantiene por debajo de cualquier umbral por cuenta.",
      "Es **password spraying**: pocas contraseñas contra muchas cuentas. La *join key* correcta es la IP de origen (o el ASN), contando cuentas distintas en una ventana más amplia; un éxito posterior desde esa IP sube la prioridad.",
      "Bloquear esa IP es una contención puntual: el atacante cambiará de IP y la regla seguirá ciega ante la técnica."
    ],
    explanation: "El **password spraying** está diseñado para esquivar los umbrales por cuenta. La correlación depende de la **join key**: agrupa por <strong>source IP</strong> y cuenta usuarios distintos. Pistas: <em>one or two logons against 140 accounts</em>, <em>the rule never fired</em>.",
    ref: "semana-11-ops-siem/teoria.html#correlacion",
    tags: ["correlation", "password-spraying"]
  },
  {
    id: "4.1-07",
    obj: "4.1",
    type: "single",
    diff: 3,
    stem: "A scheduled SIEM rule runs every 5 minutes and evaluates the previous 5 minutes of data based on event time. Its data source is a cloud audit log collected through an API that arrives in the SIEM 10 to 20 minutes after each event occurs. Red team activity recorded in the audit log never triggered the rule, although the rule logic matches the activity when the query is run manually the next day. Which of the following is the BEST fix?",
    stem_es: "Una regla programada del SIEM se ejecuta cada 5 minutos y evalúa los 5 minutos anteriores según la hora del evento. Su fuente es un log de auditoría cloud recogido por API que llega al SIEM entre 10 y 20 minutos después de cada evento. La actividad del red team nunca disparó la regla, aunque la lógica coincide cuando se ejecuta la consulta a mano al día siguiente. ¿Cuál es la MEJOR solución?",
    choices: [
      "Run the rule every minute instead of every 5 minutes to reduce the gap",
      "Extend the lookback beyond the ingestion delay and deduplicate alerts",
      "Convert all audit log timestamps to the SIEM server's local time zone",
      "Lower the rule threshold so that fewer events are needed to trigger it"
    ],
    answer: 1,
    rationale: [
      "Ejecutar más a menudo no ayuda: cada ejecución sigue mirando una ventana, por hora del evento, en la que los eventos retrasados todavía no han llegado.",
      "Con un *lookback* mayor que la latencia (p. ej. 30 minutos), los eventos tardíos caen dentro de alguna ejecución; como las ventanas se solapan, hay que deduplicar las alertas.",
      "La normalización correcta es a UTC, y la zona horaria no tiene nada que ver con un retraso de ingesta.",
      "El problema no es el umbral: los eventos nunca entran en la ventana que se evalúa."
    ],
    explanation: "La **latencia de ingesta** provoca *false negatives* y **alert failures** aunque la lógica sea correcta. Pistas: <em>arrives 10 to 20 minutes after</em>, <em>previous 5 minutes based on event time</em>, <em>matches when run manually</em>.",
    ref: "semana-11-ops-siem/teoria.html#correlacion",
    tags: ["correlation", "ingestion-delay", "alert-failure"]
  },
  {
    id: "4.1-08",
    obj: "4.1",
    type: "multi",
    diff: 2,
    stem: "A company exceeds its SIEM licensing limit every month. Windows Filtering Platform connection events (Event ID 5156) from busy servers and repeated perimeter firewall denies from internet scanners account for most of the volume. The CISO requires the cost reduction to preserve investigative value. Which of the following actions BEST meet these requirements?",
    stem_es: "Una empresa supera cada mes el límite de licencia de su SIEM. Los eventos de conexión de Windows Filtering Platform (5156) de servidores muy activos y las denegaciones repetidas del firewall perimetral ante escáneres de Internet suponen la mayor parte del volumen. El CISO exige que la reducción de coste conserve el valor para las investigaciones. ¿Qué acciones cumplen MEJOR estos requisitos?",
    choices: [
      "Stop forwarding all 4624 type 3 (network) logon events",
      "Aggregate repetitive perimeter denies into counts per source, port and hour",
      "Reduce retention for all log sources from 12 months to 30 days",
      "Randomly sample 10% of all events before ingestion",
      "Route verbose 5156 events to a low-cost archive tier instead of the analytics tier",
      "Disable auditing of security group membership changes"
    ],
    answer: [1, 4],
    rationale: [
      "Los logons de red son la huella del **movimiento lateral** (p. ej. *pass-the-hash* aparece como tipo 3 con NTLM): eliminarlos crea un punto ciego grave.",
      "La **aggregation** consolida entradas similares en una con contador: conserva qué, desde dónde y cuándo con una fracción del volumen.",
      "Reduce el coste destruyendo la capacidad de investigación y, probablemente, incumpliendo requisitos de retención.",
      "El muestreo aleatorio puede descartar justo el evento clave de un ataque: no respeta el valor de los datos.",
      "Mover lo verboso a un nivel barato reduce el coste del nivel de análisis sin perder los datos si una investigación los necesita.",
      "Los cambios en grupos de seguridad son de poco volumen y valor altísimo (escalada de privilegios, persistencia)."
    ],
    explanation: "**Audit log reduction** se hace por **valor**: agregar lo repetitivo, mover lo verboso a niveles baratos y filtrar solo lo conocido-benigno, sin tocar los eventos de alto valor. NIST SP 800-53 AU-7: la reducción no debe alterar el contenido original ni el orden temporal de los registros. Pistas: <em>licensing limit</em>, <em>preserve investigative value</em>.",
    ref: "semana-11-ops-siem/teoria.html#reduccion",
    tags: ["audit-log-reduction", "aggregation", "cost"]
  },
  {
    id: "4.1-09",
    obj: "4.1",
    type: "single",
    diff: 2,
    stem: "A DLP rule alerts when a user uploads more than 1 GB to external cloud storage within one hour. During an insider threat investigation, the SOC discovers that an engineer uploaded about 50 MB per day to the same personal storage account for three months, and no alert was generated. Which of the following analyses would have BEST detected this activity?",
    stem_es: "Una regla de DLP alerta cuando un usuario sube más de 1 GB a almacenamiento cloud externo en una hora. En una investigación de amenaza interna, el SOC descubre que un ingeniero subió unos 50 MB al día a la misma cuenta de almacenamiento personal durante tres meses sin que saltara ninguna alerta. ¿Qué análisis habría detectado MEJOR esta actividad?",
    choices: [
      "Trend analysis of each user's daily upload volume against a baseline",
      "Lowering the hourly threshold to 500 MB for all users",
      "Correlation of failed logon events with VPN connections",
      "Signature matching of every uploaded file against threat intelligence hashes"
    ],
    answer: 0,
    rationale: [
      "Una **tendencia** mira semanas o meses: 50 MB diarios constantes hacia el mismo destino forman una curva acumulada que se aleja de la línea base del usuario, aunque ningún día cruce un umbral horario.",
      "50 MB al día seguirían muy por debajo de 500 MB por hora, y el cambio aumentaría los falsos positivos.",
      "No hay fallos de logon en este escenario: es una cuenta legítima usada de forma indebida.",
      "Los archivos son datos internos, no malware: no habrá coincidencias con hashes de inteligencia."
    ],
    explanation: "Los ataques **low-and-slow** se esconden bajo los umbrales; las **trends** comparadas con una **baseline** los revelan. Pistas: <em>about 50 MB per day</em>, <em>for three months</em>, <em>no alert was generated</em>.",
    ref: "semana-11-ops-siem/teoria.html#tendencias",
    tags: ["trends", "insider-threat", "dlp"]
  },
  {
    id: "4.1-10",
    obj: "4.1",
    type: "single",
    diff: 2,
    stem: "The service account <code>svc-backup</code> normally authenticates only from two backup servers between 01:00 and 03:00, always with network logons. The UEBA platform now reports a 4624 event with logon type 10 for <code>svc-backup</code> from a finance workstation at 14:05, followed by a 4672 event. Which of the following is the MOST appropriate assessment?",
    stem_es: "La cuenta de servicio svc-backup normalmente solo se autentica desde dos servidores de copia entre la 01:00 y las 03:00, siempre con logons de red. La plataforma UEBA informa ahora de un 4624 con logon type 10 para svc-backup desde una estación de finanzas a las 14:05, seguido de un 4672. ¿Cuál es la evaluación MÁS adecuada?",
    choices: [
      "Low priority, because the authentication succeeded and the account is legitimate",
      "Informational, because UEBA models need several weeks to learn new behavior",
      "Expected, because service accounts are commonly used for interactive troubleshooting",
      "High priority, because it deviates sharply from the account's tight baseline"
    ],
    answer: 3,
    rationale: [
      "Que el logon tenga éxito es justo lo preocupante: credenciales válidas usadas fuera de patrón.",
      "La línea base de esta cuenta ya existe; no es un comportamiento nuevo legítimo que aprender, sino una desviación.",
      "Usar una cuenta de servicio de forma interactiva es mala práctica y, sin un cambio aprobado, un indicador de compromiso.",
      "Cuenta de servicio con línea base estrechísima, logon interactivo por RDP (tipo 10) que nunca usa, origen y hora inusuales y privilegios especiales (4672): magnitud, rareza y contexto a la vez. Posible robo de credenciales."
    ],
    explanation: "Las **cuentas de servicio** son las mejores candidatas a **baseline**: su comportamiento es tan repetitivo que cualquier desviación informa mucho. Pistas: <em>normally only from two backup servers</em>, <em>logon type 10</em>, <em>4672</em>, <em>finance workstation</em>.",
    ref: "semana-11-ops-siem/teoria.html#baselines",
    tags: ["baseline", "ueba", "service-account"]
  },
  {
    id: "4.1-11",
    obj: "4.1",
    type: "single",
    diff: 3,
    stem: "Six weeks after deploying a network behavior analytics tool with a 30-day learning period, an incident responder finds that a server had been beaconing to an external IP address every 60 seconds since before the tool was deployed. The tool never alerted on this traffic. Which of the following is the BEST explanation and corrective action?",
    stem_es: "Seis semanas después de desplegar una herramienta de analítica de comportamiento de red con un periodo de aprendizaje de 30 días, un respondedor descubre que un servidor hacía beaconing hacia una IP externa cada 60 segundos desde antes del despliegue. La herramienta nunca alertó. ¿Cuál es la MEJOR explicación y acción correctiva?",
    choices: [
      "The beacon interval was too short to detect; increase the sensor sampling rate",
      "Network baselines cannot detect C2 traffic; replace the tool with a signature-based IDS",
      "The compromise was learned as normal; validate the learning period and re-baseline",
      "The server was not critical enough to be monitored; raise its asset criticality score"
    ],
    answer: 2,
    rationale: [
      "Un beacon cada 60 s es muy regular y fácil de ver cuando no forma parte de lo \"normal\": el problema no es el muestreo.",
      "Las líneas base sí detectan beaconing (periodicidad, destinos nuevos); la lección es complementarlas con firmas e inteligencia, no abandonarlas.",
      "La herramienta aprendió el tráfico del atacante como normal (**baseline poisoning**). Hay que validar el periodo de aprendizaje con threat hunting e IoC conocidos, excluir la actividad maliciosa y reaprender.",
      "La criticidad cambia la prioridad de una alerta, pero aquí no hubo ninguna alerta que priorizar."
    ],
    explanation: "Una línea base solo es tan buena como su periodo de aprendizaje: si el atacante ya estaba dentro, su actividad es \"normal\". Pistas: <em>since before the tool was deployed</em>, <em>30-day learning period</em>, <em>never alerted</em>.",
    ref: "semana-11-ops-siem/teoria.html#baselines",
    tags: ["baseline", "network", "beaconing"]
  },
  {
    id: "4.1-12",
    obj: "4.1",
    type: "match",
    diff: 1,
    stem: "A SOC lead is training analysts on which data source to consult for each investigation question. Match each data source to the question it BEST answers.",
    stem_es: "Un responsable del SOC enseña a los analistas qué fuente consultar para cada pregunta de una investigación. Empareja cada fuente con la pregunta que responde MEJOR.",
    pairs: [
      ["DHCP logs", "Which workstation held 10.30.4.22 at 09:14?"],
      ["CSPM findings", "Is a cloud storage bucket publicly accessible?"],
      ["Vulnerability scan results", "Is the attacked server vulnerable to the observed exploit?"],
      ["DLP incidents", "Did customer PII leave through personal email?"],
      ["Threat intelligence feed", "Is this destination domain a known C2 server?"],
      ["Bug bounty report", "Which externally reported flaw should we hunt for in old logs?"],
      ["SaaS provider audit logs", "Who exported the customer list from the vendor's CRM?"]
    ],
    extra: ["How many events per second does the SIEM ingest?"],
    explanation: "Cada fuente responde a una pregunta distinta: <strong>DHCP</strong> liga IP y equipo en un momento dado; <strong>CSPM</strong>, la configuración cloud; el <strong>escaneo</strong>, si el ataque podía funcionar; <strong>DLP</strong>, la salida de datos sensibles; la <strong>inteligencia</strong>, la reputación de IoC; el <strong>bug bounty</strong>, fallos descubiertos por terceros (y qué buscar en el histórico); los <strong>logs de terceros</strong>, lo que pasa en sistemas que no controlas. El EPS del SIEM es una métrica de capacidad, no una fuente de investigación.",
    ref: "semana-11-ops-siem/teoria.html#fuentes",
    tags: ["data-sources"]
  },
  {
    id: "4.1-13",
    obj: "4.1",
    type: "multi",
    diff: 2,
    stem: "A rule that detects encoded PowerShell commands generates about 380 alerts per day. Investigation shows that 97% are launched by a signed endpoint management agent (<code>C:\\Program Files\\AcmeMgmt\\agent.exe</code>) on managed servers, using the same command each time. Last month, the same rule detected a real attack launched from <code>winword.exe</code>. Which of the following actions will BEST reduce false positives without creating false negatives?",
    stem_es: "Una regla que detecta comandos de PowerShell codificados genera unas 380 alertas diarias. El 97 % las lanza un agente de gestión firmado (C:\\Program Files\\AcmeMgmt\\agent.exe) en los servidores gestionados, siempre con el mismo comando. El mes pasado, la misma regla detectó un ataque real lanzado desde winword.exe. ¿Qué acciones reducirán MEJOR los falsos positivos sin crear falsos negativos?",
    choices: [
      "Create an exception scoped to the agent's path, signer, server group and command hash, with an owner and expiry",
      "Disable the rule on all servers and keep it only on workstations",
      "Exclude powershell.exe from the rule globally",
      "Replay simulated encoded commands from other parent processes to confirm the tuned rule still fires",
      "Raise the alert threshold to 400 occurrences per day",
      "Lower the severity of every alert from this rule to informational"
    ],
    answer: [0, 3],
    rationale: [
      "Una excepción **estrecha** (varios atributos a la vez), documentada y con caducidad elimina el ruido conocido sin abrir un hueco para otros procesos padre.",
      "Deja a todos los servidores sin esta detección: un punto ciego enorme.",
      "Excluir `powershell.exe` elimina la detección por completo, incluido el ataque desde `winword.exe`.",
      "**Validar** después del ajuste, reproduciendo el comportamiento malicioso desde otros procesos padre, demuestra que no se ha creado un *false negative*.",
      "Con un umbral de 400 al día, un ataque real con un único comando nunca alertaría: cambia FP por FN.",
      "El ruido sigue ahí y las alertas reales quedan enterradas entre las informativas."
    ],
    explanation: "Tuning sin quedarse ciego = **excepción estrecha y documentada** + **validación** de la detección. Desactivar, excluir globalmente o subir umbrales solo cambia falsos positivos por falsos negativos. Pistas: <em>signed management agent</em>, <em>same command each time</em>, <em>without creating false negatives</em>.",
    ref: "semana-11-ops-siem/teoria.html#fp-fn",
    tags: ["tuning", "false-positive", "false-negative"]
  },
  {
    id: "4.1-14",
    obj: "4.1",
    type: "single",
    diff: 2,
    stem: "During a purple team exercise, the red team performs a technique that an existing SIEM rule should detect, but no alert is raised. The rule is enabled and runs on schedule without errors. Investigation shows that a recent parser update renamed the field <code>src_ip</code> to <code>source.ip</code>, and the rule still queries <code>src_ip</code>. Which of the following would BEST prevent this type of failure in the future?",
    stem_es: "En un ejercicio de purple team, el red team ejecuta una técnica que una regla del SIEM debería detectar, pero no salta ninguna alerta. La regla está activa y se ejecuta sin errores. Una actualización reciente del parser renombró el campo src_ip a source.ip, y la regla sigue consultando src_ip. ¿Qué evitaría MEJOR este tipo de fallo en el futuro?",
    choices: [
      "Treat detections as code and test them with sample events after each schema change",
      "Increase the rule's schedule frequency from every 15 minutes to every 5 minutes",
      "Configure the rule to alert on any event that contains an IP address",
      "Require analysts to manually review all raw logs every day"
    ],
    answer: 0,
    rationale: [
      "**Detection-as-code**: reglas versionadas con pruebas automáticas que reproducen eventos de muestra tras cada cambio de parser o esquema. El cambio de nombre del campo habría hecho fallar la prueba antes de llegar a producción.",
      "La frecuencia no importa: la regla busca un campo que ya no existe y seguirá devolviendo cero resultados.",
      "Alertar sobre cualquier evento con una IP inundaría el SOC de falsos positivos.",
      "Revisar a mano todos los logs crudos no escala y no detecta de forma fiable que una regla se ha roto."
    ],
    explanation: "Un **alert failure** es una alerta que debía dispararse y no lo hizo, aunque la regla \"funcione\" sin errores. Se previene con pruebas automáticas de las detecciones, eventos sintéticos y ejercicios de emulación. Pistas: <em>no alert is raised</em>, <em>renamed the field</em>, <em>runs on schedule without errors</em>.",
    ref: "semana-11-ops-siem/teoria.html#alert-failures",
    tags: ["alert-failure", "detection-as-code"]
  },
  {
    id: "4.1-15",
    obj: "4.1",
    type: "single",
    diff: 2,
    stem: "A SOC analyst has four new alerts in the queue and can investigate only one immediately. Which of the following alerts should be investigated FIRST?",
    stem_es: "Un analista del SOC tiene cuatro alertas nuevas en la cola y solo puede investigar una de inmediato. ¿Cuál debe investigar PRIMERO?",
    choices: [
      "Critical-severity malware detection on a lobby kiosk in an isolated guest VLAN; the file was quarantined",
      "Medium-severity unusual outbound transfer from the customer database server that stores restricted PII",
      "High-severity brute-force attempt against a decommissioned test VM that is scheduled for deletion",
      "Low-severity port scan from the internet that the perimeter firewall blocked"
    ],
    answer: 1,
    rationale: [
      "Severidad alta del producto, pero activo de baja criticidad, aislado y con la amenaza ya contenida: **residual risk** bajo.",
      "Activo crítico, datos **restricted** (PII), posible exfiltración en curso y ningún control que la haya detenido: criticidad + impacto + clasificación de datos + riesgo residual alto.",
      "Un equipo de pruebas fuera de servicio tiene poca criticidad e impacto, aunque la severidad sea alta.",
      "El ataque fue bloqueado y no hay impacto: ruido de Internet."
    ],
    explanation: "Se prioriza con los cinco factores oficiales (**criticality, impact, asset type, residual risk, data classification**), no con la severidad del fabricante. Pistas: <em>customer database</em>, <em>restricted PII</em>, <em>quarantined</em>, <em>isolated</em>, <em>decommissioned</em>.",
    ref: "semana-11-ops-siem/teoria.html#priorizacion",
    tags: ["prioritization", "data-classification", "residual-risk"]
  },
  {
    id: "4.1-16",
    obj: "4.1",
    type: "single",
    diff: 1,
    stem: "Two identical ransomware alerts arrive from two file servers with the same business criticality and the same data. On the first server, EDR terminated the process and isolated the host; on the second server, the process is still running. Which prioritization factor BEST explains why the second alert should be handled first?",
    stem_es: "Llegan dos alertas idénticas de ransomware desde dos servidores de ficheros con la misma criticidad y los mismos datos. En el primero, el EDR terminó el proceso y aisló el equipo; en el segundo, el proceso sigue en ejecución. ¿Qué factor de priorización explica MEJOR que la segunda alerta vaya primero?",
    choices: [
      "Asset type",
      "Data classification",
      "Criticality",
      "Residual risk"
    ],
    answer: 3,
    rationale: [
      "Ambos son servidores de ficheros: el tipo de activo es el mismo.",
      "Guardan los mismos datos: la clasificación no los diferencia.",
      "Tienen la misma criticidad de negocio según el enunciado.",
      "El **riesgo residual** es el que queda tras los controles: en el primer servidor el EDR ya contuvo la amenaza; en el segundo, no hay control que la haya detenido."
    ],
    explanation: "**Residual risk** = riesgo que queda después de aplicar los controles existentes. Es el factor que baja la prioridad de lo ya contenido (cuarentena, aislamiento, bloqueo) y la sube cuando nada ha funcionado. Pista: todo es igual salvo el resultado de los controles.",
    ref: "semana-11-ops-siem/teoria.html#priorizacion",
    tags: ["prioritization", "residual-risk"]
  },
  {
    id: "4.1-17",
    obj: "4.1",
    type: "single",
    diff: 3,
    stem: "A file server generated the following Microsoft Defender Antivirus events:<pre>10:02:14  1116  The antimalware platform detected malware or other potentially unwanted software.\n                Name: Ransom:Win32/ExampleLocker.A   Path: D:\\Shares\\Finance\\invoice_view.exe\n10:02:16  1118  The antimalware platform attempted to perform an action to protect your system\n                from malware or other potentially unwanted software, but the action failed.</pre>EDR shows the same file hash on three other servers. Which of the following should the analyst do NEXT?",
    stem_es: "Un servidor de ficheros generó un evento 1116 de Microsoft Defender Antivirus (detección de malware) seguido de un 1118 (la acción de protección falló). El EDR muestra el mismo hash en otros tres servidores. ¿Qué debe hacer A CONTINUACIÓN el analista?",
    choices: [
      "Close the alert, because the antivirus detected the malware",
      "Schedule a full antivirus scan of the file server during the next maintenance window",
      "Isolate the affected servers and scope the hash across the environment",
      "Restore the finance share from backup and monitor the server for 24 hours"
    ],
    answer: 2,
    rationale: [
      "El 1118 dice que la acción **falló**: detectar no es remediar.",
      "Esperar a la ventana de mantenimiento deja activo un posible ransomware que ya está en cuatro servidores.",
      "1116 + 1118 = malware **no remediado**, y el hash en otros tres servidores indica propagación: contener (aislar con el EDR) y determinar el alcance en todo el parque es lo prioritario.",
      "Restaurar antes de contener y de conocer el alcance puede reinfectar los datos y destruir evidencia."
    ],
    explanation: "En las alertas de malware, lee la **acción**: 1117 indica que se tomó una acción (salvo que sea <em>Allow</em>), mientras que 1118 o 1119 indican que no se remedió. Pistas: <em>1118</em>, <em>the action failed</em>, <em>same file hash on three other servers</em>.",
    ref: "semana-11-ops-siem/teoria.html#malware-vulns",
    tags: ["malware", "defender", "containment"]
  },
  {
    id: "4.1-18",
    obj: "4.1",
    type: "single",
    diff: 2,
    stem: "A vulnerability report lists two new findings. Finding A: CVSS 9.8 in an internal lab application on an isolated network segment, with no known exploitation. Finding B: CVSS 7.5 in the internet-facing VPN appliance; the CVE is listed in the CISA Known Exploited Vulnerabilities (KEV) catalog. The patch team can remediate only one today. Which of the following should be prioritized?",
    stem_es: "Un informe de vulnerabilidades muestra dos hallazgos. A: CVSS 9.8 en una aplicación interna de laboratorio en un segmento aislado, sin explotación conocida. B: CVSS 7.5 en el appliance VPN expuesto a Internet; el CVE figura en el catálogo KEV de CISA. El equipo de parches solo puede remediar uno hoy. ¿Cuál debe priorizarse?",
    choices: [
      "Finding B, because it is actively exploited and exposed to the internet",
      "Finding A, because its CVSS base score is higher",
      "Both equally, because both scores exceed 7.0",
      "Neither, until the EPSS scores of both CVEs have been recalculated this week"
    ],
    answer: 0,
    rationale: [
      "Explotación activa confirmada (KEV) + exposición a Internet + activo crítico de acceso remoto: el riesgo real es mucho mayor aunque su CVSS sea menor.",
      "El CVSS base mide **severidad** intrínseca, no el riesgo en tu entorno: aislado y sin explotación conocida, A puede esperar al ciclo normal.",
      "Tratar ambos igual ignora el contexto (exposición, explotación) que decide el orden.",
      "EPSS ayuda a estimar la probabilidad de explotación, pero B ya está **confirmado** como explotado: esperar no tiene sentido."
    ],
    explanation: "Las alertas de vulnerabilidad se priorizan con contexto: **KEV/EPSS** (¿se explota?), exposición, criticidad del activo y controles compensatorios, no solo con el CVSS. Pistas: <em>internet-facing</em>, <em>Known Exploited Vulnerabilities</em>, <em>isolated network segment</em>.",
    ref: "semana-11-ops-siem/teoria.html#malware-vulns",
    tags: ["vulnerabilities", "kev", "cvss"]
  },
  {
    id: "4.1-19",
    obj: "4.1",
    type: "multi",
    diff: 2,
    stem: "The CISO must present a quarterly security dashboard to the board of directors, which wants to know whether cyber risk is within the approved risk appetite. Which of the following metrics should the CISO include?",
    stem_es: "El CISO debe presentar a la junta directiva un dashboard trimestral; la junta quiere saber si el riesgo cibernético está dentro del apetito de riesgo aprobado. ¿Qué métricas debe incluir?",
    choices: [
      "Trend of the mean time to detect and contain significant incidents",
      "Total number of events ingested by the SIEM",
      "Percentage of critical systems with known exploited vulnerabilities past the patch SLA",
      "List of the top 50 source IP addresses blocked by the firewall",
      "Key risk indicators compared with the approved risk appetite thresholds",
      "Number of alerts closed per analyst per shift"
    ],
    answer: [0, 2, 4],
    rationale: [
      "MTTD/MTTR con su tendencia es una métrica de resultado que la junta entiende: ¿detectamos y contenemos más rápido?",
      "Es una métrica de volumen (vanidad): no dice nada sobre el riesgo y cambia por duplicados o fuentes caídas.",
      "Un KRI ligado a exposición real (vulnerabilidades explotadas sin parchear en sistemas críticos) es exactamente lo que permite decidir si el riesgo está dentro del apetito.",
      "Es detalle operativo útil para el SOC, no para una decisión de la junta.",
      "Comparar KRIs con los umbrales de apetito responde directamente a la pregunta de la junta.",
      "Es una métrica de productividad interna y, como objetivo, incentiva cerrar alertas sin investigarlas."
    ],
    explanation: "Un **dashboard** debe responder a la pregunta de su audiencia. La junta necesita pocos indicadores de riesgo, con **tendencia** y comparados con el **apetito**, en lenguaje de negocio; el detalle operativo va a los dashboards del SOC. Pistas: <em>board of directors</em>, <em>within the approved risk appetite</em>, <em>quarterly</em>.",
    ref: "semana-11-ops-siem/teoria.html#reporting",
    tags: ["reporting", "metrics", "dashboards"]
  }
];
