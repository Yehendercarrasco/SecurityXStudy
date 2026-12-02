// Preguntas de repaso del modulo "CySA+ expres" (semana 00, nivelacion).
const R = "semana-00-nivelacion/teoria-cysa-plus.html";
const D = "CySA+";

export default [
  {
    id: "cysa-01", type: "single", diff: 1, domain: D, ref: R + "#cy-soc",
    stem: "A Tier 1 SOC analyst receives two medium-severity alerts: one from a lab laptop and one from the server that stores payroll data. Which of the following should the analyst do FIRST?",
    stem_es: "Un analista Tier 1 recibe dos alertas de severidad media: una de un portátil de laboratorio y otra del servidor que almacena nóminas. ¿Qué debe hacer PRIMERO?",
    choices: [
      "Triage the payroll server alert first",
      "Close both alerts until severity is raised to high",
      "Handle the alerts in the order they arrived",
      "Reimage the lab laptop and then review the server"
    ],
    answer: 0,
    rationale: [
      "A igual severidad, manda la criticidad del activo: los datos de nóminas tienen mayor impacto, así que se valida primero esa alerta.",
      "Cerrar alertas sin revisarlas es negligente; la severidad media también exige triage.",
      "El orden de llegada ignora el impacto de negocio; el SOC prioriza por riesgo, no por cola.",
      "Reinstalar es una acción de recuperación que no se justifica sin haber validado nada y destruiría evidencia."
    ],
    explanation: "Pista del enunciado: *same severity* + *payroll data* = **asset criticality** decide la prioridad. Siempre validar (triage) antes de actuar."
  },
  {
    id: "cysa-02", type: "single", diff: 2, domain: D, ref: R + "#cy-soc",
    stem: "A SOC analyst confirms that an alert is a false positive caused by a legitimate scheduled backup job. Which of the following is the BEST next step?",
    stem_es: "Un analista confirma que una alerta es un falso positivo causado por un trabajo de copia de seguridad legítimo. ¿Cuál es el MEJOR siguiente paso?",
    choices: [
      "Delete the detection rule so it cannot fire again",
      "Close it, document it and propose rule tuning",
      "Escalate to the incident response team for confirmation",
      "Block the backup server at the firewall"
    ],
    answer: 1,
    rationale: [
      "Eliminar la regla crea un hueco de detección (posibles falsos negativos); se afina, no se borra.",
      "Se cierra con documentación en el ticket y se propone un tuning acotado para que el SOC no repita el trabajo.",
      "Escalar un falso positivo confirmado consume al equipo de IR sin motivo.",
      "Bloquear un servicio legítimo provoca una interrupción de negocio innecesaria."
    ],
    explanation: "El flujo de alerta termina en **closure + tuning**: documentar y retroalimentar la detección. Nunca desactivar la regla sin más."
  },
  {
    id: "cysa-03", type: "single", diff: 1, domain: D, ref: R + "#cy-logs",
    stem: "An analyst reviews the Windows Security log and sees 40 events with ID 4625 for the same account within two minutes, followed by one event with ID 4624 from the same source IP. Which of the following is the MOST likely explanation?",
    stem_es: "Un analista ve 40 eventos 4625 para la misma cuenta en dos minutos, seguidos de un 4624 desde la misma IP origen. ¿Cuál es la explicación MÁS probable?",
    choices: [
      "The account was locked out by a password policy change",
      "A service restarted and re-authenticated normally",
      "A brute-force attack eventually guessed the password",
      "The audit log was cleared by an administrator"
    ],
    answer: 2,
    rationale: [
      "Un cambio de política no explica un éxito posterior desde la misma IP tras decenas de fallos.",
      "Un servicio que se reinicia no genera 40 fallos seguidos desde una misma IP externa.",
      "Muchos fallos (4625) seguidos de un éxito (4624) desde el mismo origen es el patrón de fuerza bruta exitosa.",
      "El borrado del log genera el evento 1102, no 4625/4624."
    ],
    explanation: "Patrón clásico: **4625 repetidos + 4624** = *successful brute force*. 1102 sería el borrado de auditoría."
  },
  {
    id: "cysa-04", type: "single", diff: 2, domain: D, ref: R + "#cy-logs",
    stem: "While correlating events from a domain controller and a firewall, an analyst notices that the same connection appears seven minutes apart in the two logs. Which of the following is the MOST likely cause?",
    stem_es: "Al correlacionar eventos de un controlador de dominio y un firewall, el analista ve que la misma conexión aparece con siete minutos de diferencia. ¿Cuál es la causa MÁS probable?",
    choices: [
      "The SIEM is dropping events during ingestion",
      "The firewall rules are misconfigured",
      "The domain controller has been compromised",
      "The devices lack a common time source"
    ],
    answer: 3,
    rationale: [
      "Si el SIEM perdiera eventos faltarían registros, pero aquí aparecen ambos con distinta hora.",
      "Una regla mal configurada cambiaría la acción permitir/denegar, no la marca de tiempo.",
      "Un compromiso es posible pero no es la explicación más simple de una deriva horaria constante.",
      "Una diferencia fija entre dos fuentes indica relojes desincronizados; se resuelve con NTP y registro en UTC."
    ],
    explanation: "Pista: *same event, different timestamps* = **time skew**. Sin sincronización NTP las líneas de tiempo no son fiables."
  },
  {
    id: "cysa-05", type: "multi", diff: 2, domain: D, ref: R + "#cy-logs",
    stem: "An analyst reviews the following web server access log entry:<pre>203.0.113.45 - - [10/Mar/2026:02:20:11 +0000] \"GET /login.php?id=1%27%20OR%20%271%27=%271 HTTP/1.1\" 200 5120 \"-\" \"curl/8.4.0\"</pre>Which of the following conclusions are supported by the entry?",
    stem_es: "Un analista revisa la entrada del log de acceso web mostrada. ¿Qué conclusiones respalda la entrada?",
    choices: [
      "The request resembles a SQL injection attempt",
      "The request came from a standard browser",
      "The server returned an error to the client",
      "The web server responded with a success code",
      "A user was authenticated successfully"
    ],
    answer: [0, 3],
    rationale: [
      "El parámetro, decodificado (`%27` = comilla, `%20` = espacio), contiene `' OR '1'='1`, patrón típico de inyección SQL.",
      "El user agent es `curl`, una herramienta de línea de comandos, no un navegador estándar.",
      "El código 200 es éxito; un error sería 4xx o 5xx.",
      "El 200 indica que el servidor respondió con éxito; hay que revisar si el ataque funcionó.",
      "Un 200 en una petición no prueba autenticación; no hay evidencia de inicio de sesión."
    ],
    explanation: "El log muestra una carga útil de **SQL injection** y un **200**. Un 200 no significa que el ataque fallara: hay que inspeccionar la respuesta."
  },
  {
    id: "cysa-06", type: "single", diff: 2, domain: D, ref: R + "#cy-siem",
    stem: "A SOC is overwhelmed by alerts from a rule that mostly triggers on an approved vulnerability scanner. Which of the following is the BEST way to reduce the noise while keeping detection coverage?",
    stem_es: "Un SOC está saturado por alertas de una regla que casi siempre salta por un escáner de vulnerabilidades autorizado. ¿Cuál es la MEJOR forma de reducir el ruido manteniendo la cobertura?",
    choices: [
      "Disable the rule permanently",
      "Raise the alert threshold to the maximum",
      "Add a documented exception for the scanner IPs",
      "Stop collecting logs from the affected network segment"
    ],
    answer: 2,
    rationale: [
      "Desactivar la regla crea un hueco de detección para el resto del tráfico.",
      "Subir el umbral al máximo prácticamente anula la regla y genera falsos negativos.",
      "Una excepción acotada y documentada para el escáner elimina el ruido sin perder el resto de la cobertura.",
      "Dejar de recolectar logs elimina visibilidad completa del segmento."
    ],
    explanation: "Es **tuning**: reducir falsos positivos sin crear falsos negativos. Excepciones acotadas, documentadas y revisadas."
  },
  {
    id: "cysa-07", type: "single", diff: 1, domain: D, ref: R + "#cy-siem",
    stem: "After a breach, a review shows that the attacker's activity was present in the logs, but no alert was ever generated. Which of the following BEST describes this outcome?",
    stem_es: "Tras una brecha, se ve que la actividad del atacante estaba en los logs pero nunca se generó una alerta. ¿Qué describe MEJOR este resultado?",
    choices: [
      "True positive (the alert fired)",
      "False negative",
      "False positive (benign activity)",
      "True negative"
    ],
    answer: 1,
    rationale: [
      "Un true positive sería una alerta generada ante actividad maliciosa; aquí no hubo alerta.",
      "Hubo amenaza real y silencio: es un false negative, el error más peligroso.",
      "Un false positive es una alerta sobre algo legítimo.",
      "Un true negative es silencio ante algo legítimo; aquí la actividad era maliciosa."
    ],
    explanation: "Pista: *no alert was generated* + *malicious activity* = **false negative** (hueco de detección)."
  },
  {
    id: "cysa-08", type: "single", diff: 1, domain: D, ref: R + "#cy-ioc",
    stem: "An analyst observes that a Microsoft Office process launched PowerShell and attempted to dump credentials. Which of the following BEST classifies this observation?",
    stem_es: "Un analista observa que un proceso de Office lanzó PowerShell e intentó volcar credenciales. ¿Cómo se clasifica MEJOR esta observación?",
    choices: [
      "Indicator of compromise based on a file hash",
      "Strategic threat intelligence",
      "Indicator of attack based on behavior",
      "False positive caused by a macro"
    ],
    answer: 2,
    rationale: [
      "Un hash es un artefacto concreto; aquí lo observado es un comportamiento.",
      "La inteligencia estratégica es para la dirección y no describe una observación puntual.",
      "Un comportamiento de ataque en curso (Office lanza PowerShell, volcado de credenciales) es un IoA.",
      "No hay nada que indique que sea legítimo; clasificarlo como falso positivo sería prematuro."
    ],
    explanation: "**IoA** = comportamiento/intención en tiempo real; **IoC** = artefacto (hash, IP, dominio) que indica compromiso."
  },
  {
    id: "cysa-09", type: "single", diff: 2, domain: D, ref: R + "#cy-ioc",
    stem: "A CISO asks the security team for intelligence to decide which sectors and attacker groups should shape the three-year security investment plan. Which of the following types of threat intelligence BEST fits?",
    stem_es: "Un CISO pide inteligencia para decidir qué sectores y grupos deben orientar el plan de inversión a tres años. ¿Qué tipo de inteligencia encaja MEJOR?",
    choices: [
      "Tactical intelligence with detection signatures",
      "Strategic intelligence",
      "A list of IP addresses as raw indicators",
      "Operational intelligence on a single active campaign"
    ],
    answer: 1,
    rationale: [
      "La inteligencia táctica es para analistas e ingenieros (TTPs, IoC y reglas), no para decisiones de presupuesto.",
      "La inteligencia estratégica orienta decisiones de largo plazo de la dirección: tendencias, sectores y motivaciones.",
      "Las listas de IPs son indicadores perecederos y de bajo nivel.",
      "La operacional describe campañas concretas para responsables de seguridad, no un plan trianual."
    ],
    explanation: "Pista: *long-term investment* + *CISO* = **strategic** intelligence."
  },
  {
    id: "cysa-10", type: "single", diff: 2, domain: D, ref: R + "#cy-hunting",
    stem: "A security team suspects that an attacker is using scheduled tasks for persistence, but no alert has fired. Which of the following activities BEST represents threat hunting?",
    stem_es: "Un equipo sospecha que un atacante usa tareas programadas para persistir, pero no ha saltado ninguna alerta. ¿Qué actividad representa MEJOR el threat hunting?",
    choices: [
      "Waiting for the EDR to raise an alert about scheduled task creation",
      "Running a full antivirus scan on every endpoint in the fleet",
      "Resetting all user passwords as a precaution",
      "Querying task-creation events and comparing them to the baseline"
    ],
    answer: 3,
    rationale: [
      "Esperar una alerta es detección reactiva, lo contrario del hunting.",
      "Un escaneo antivirus es una medida genérica sin hipótesis.",
      "Resetear contraseñas no busca la persistencia ni responde a la hipótesis.",
      "Hipótesis concreta + datos específicos + comparación con la baseline: es hunting basado en hipótesis."
    ],
    explanation: "**Hunting** = proactivo, hipótesis + datos + análisis. Termina en detección nueva, incidente o descarte documentado."
  },
  {
    id: "cysa-11", type: "single", diff: 1, domain: D, ref: R + "#cy-hunting",
    stem: "A threat hunt covering three months of authentication and endpoint logs finds no evidence of the hypothesized technique. Which of the following is the BEST way to conclude the hunt?",
    stem_es: "Una búsqueda sobre tres meses de logs de autenticación y de endpoint no encuentra evidencia de la técnica hipotética. ¿Cuál es la MEJOR forma de concluirla?",
    choices: [
      "Document the hypothesis, data sources, period and visibility gaps",
      "Discard the results without recording anything",
      "Declare the environment fully secure against that technique",
      "Open a major incident to be safe"
    ],
    answer: 0,
    rationale: [
      "Un descarte documentado deja constancia de cobertura y de huecos de visibilidad para futuros hunts.",
      "Sin registro, el trabajo se repite y no se aprende nada.",
      "Ausencia de evidencia en esas fuentes no prueba ausencia total; afirmar seguridad es excesivo.",
      "No hay indicios de incidente; abrirlo sin base desperdicia recursos."
    ],
    explanation: "Resultados posibles: detección nueva, incidente o **documented dismissal**. Incluye siempre los huecos de visibilidad."
  },
  {
    id: "cysa-12", type: "single", diff: 2, domain: D, ref: R + "#cy-red",
    stem: "Network flow data shows that an internal workstation connects to the same external IP address every 60 seconds with nearly identical byte counts. Which of the following is the MOST likely explanation?",
    stem_es: "Los flujos muestran que una estación interna se conecta a la misma IP externa cada 60 segundos con tamaños casi idénticos. ¿Cuál es la explicación MÁS probable?",
    choices: [
      "A user is browsing the web normally",
      "Malware beaconing to a C2 server",
      "A large file is being downloaded",
      "The workstation is performing DNS zone transfers"
    ],
    answer: 1,
    rationale: [
      "La navegación humana es irregular, no periódica y de tamaño constante.",
      "Intervalos regulares con tamaños casi idénticos es el patrón típico de beaconing a un C2.",
      "Una descarga grande sería una sola conexión larga con mucho volumen, no pequeñas conexiones repetidas.",
      "Una transferencia de zona es una operación DNS específica y no explica este patrón periódico."
    ],
    explanation: "Pista: *regular intervals* + *same destination* + *small constant size* = **beaconing**."
  },
  {
    id: "cysa-13", type: "single", diff: 2, domain: D, ref: R + "#cy-red",
    stem: "An analyst needs to investigate unusual outbound traffic from three months ago and only has NetFlow records for that period. Which of the following can the analyst determine from NetFlow alone?",
    stem_es: "Un analista investiga tráfico saliente inusual de hace tres meses y solo tiene registros NetFlow de ese periodo. ¿Qué puede determinar solo con NetFlow?",
    choices: [
      "The file names that were transferred",
      "The credentials used in the session",
      "Source, destination, ports, volume and timing of connections",
      "The exact commands run by the attacker on the compromised host"
    ],
    answer: 2,
    rationale: [
      "Los nombres de archivo van en el contenido, que NetFlow no almacena.",
      "Las credenciales viajan en el contenido (y normalmente cifradas); NetFlow solo guarda metadatos.",
      "NetFlow guarda metadatos de conexión: quién habló con quién, por dónde, cuánto y cuándo.",
      "Los comandos están en el contenido o en los logs del host, no en los flujos."
    ],
    explanation: "**Flow data** = metadatos ligeros de larga retención; **PCAP** = contenido completo pero costoso."
  },
  {
    id: "cysa-14", type: "single", diff: 2, domain: D, ref: R + "#cy-endpoint",
    stem: "An EDR console shows the following process tree on a user workstation: outlook.exe, then winword.exe, then powershell.exe with an encoded command that opens an outbound connection. Which of the following is the BEST immediate action?",
    stem_es: "Una consola EDR muestra el árbol outlook.exe, winword.exe y powershell.exe con un comando codificado que abre una conexión saliente. ¿Cuál es la MEJOR acción inmediata?",
    choices: [
      "Delete the user's mailbox",
      "Power off the workstation immediately to stop the process",
      "Isolate the host with the EDR and preserve memory",
      "Wait for the user to report symptoms"
    ],
    answer: 2,
    rationale: [
      "Borrar el buzón destruye evidencia y no contiene el equipo ya comprometido.",
      "Apagar pierde la memoria volátil; el aislamiento por EDR contiene sin perder esa evidencia.",
      "Aislar por EDR corta la comunicación y conserva el equipo encendido para recoger procesos y memoria.",
      "Esperar permite que el atacante avance; la relación padre-hijo ya es una señal clara."
    ],
    explanation: "Word lanzando PowerShell es una **anomalía padre-hijo** típica de macro maliciosa. Contener sin destruir evidencia volátil."
  },
  {
    id: "cysa-15", type: "single", diff: 1, domain: D, ref: R + "#cy-endpoint",
    stem: "An analyst wants to check a Windows host for common persistence mechanisms. Which of the following locations should the analyst review?",
    stem_es: "Un analista quiere revisar un host Windows en busca de persistencia común. ¿Qué ubicaciones debe revisar?",
    choices: [
      "Run keys, scheduled tasks and new services",
      "The print job queue and the system clock settings",
      "The recycle bin and clipboard",
      "The browser bookmarks"
    ],
    answer: 0,
    rationale: [
      "Run/RunOnce, tareas programadas y servicios nuevos (evento 7045) son los puntos clásicos de persistencia.",
      "Una cola de trabajos de impresión o la hora del sistema no ejecutan código al arrancar.",
      "La papelera y el portapapeles no sobreviven a un reinicio como mecanismo de arranque.",
      "Los marcadores del navegador no ejecutan código al arrancar el sistema."
    ],
    explanation: "Persistencia en Windows: **Run keys, scheduled tasks, services, Startup folder, WMI**."
  },
  {
    id: "cysa-16", type: "single", diff: 1, domain: D, ref: R + "#cy-malware",
    stem: "A security analyst receives an unknown executable and must understand what it does without risking the corporate network. Which of the following is the BEST approach?",
    stem_es: "Un analista recibe un ejecutable desconocido y debe entender qué hace sin arriesgar la red corporativa. ¿Cuál es el MEJOR enfoque?",
    choices: [
      "Run it on the analyst's workstation with administrator rights",
      "Detonate it in an isolated sandbox and observe its behavior",
      "Upload it to a public service that shares samples with everyone",
      "Rename the extension and open it in a text editor only"
    ],
    answer: 1,
    rationale: [
      "Ejecutarlo en un equipo corporativo con privilegios es la forma de infectar la red.",
      "El análisis dinámico en un sandbox aislado revela su comportamiento sin riesgo para producción.",
      "Subir la muestra a un servicio público puede exponer información interna y alerta al atacante.",
      "Abrirlo en un editor no revela su comportamiento y es solo una inspección superficial."
    ],
    explanation: "**Dynamic analysis** en **sandbox** aislado. Consultar el hash es seguro; subir el archivo a un servicio público puede revelar datos."
  },
  {
    id: "cysa-17", type: "single", diff: 2, domain: D, ref: R + "#cy-malware",
    stem: "After analyzing a malware sample, a team wants to find other files across hundreds of endpoints that share the same byte patterns and strings, even if their hashes differ. Which of the following is the BEST tool?",
    stem_es: "Tras analizar una muestra, un equipo quiere encontrar en cientos de endpoints otros archivos con los mismos patrones de bytes y cadenas aunque sus hashes difieran. ¿Cuál es la MEJOR herramienta?",
    choices: [
      "A SHA-256 hash blocklist",
      "A DNS sinkhole",
      "A YARA rule",
      "A NetFlow collector"
    ],
    answer: 2,
    rationale: [
      "Una lista de hashes solo detecta archivos idénticos; cualquier variación cambia el hash.",
      "Un sinkhole redirige consultas DNS, no busca archivos en endpoints.",
      "YARA identifica familias por patrones y condiciones, aunque el hash sea distinto.",
      "NetFlow ve tráfico de red, no el contenido de archivos en disco."
    ],
    explanation: "Pista: *same patterns* + *different hashes* = **YARA**. Los hashes solo identifican archivos exactos."
  },
  {
    id: "cysa-18", type: "single", diff: 1, domain: D, ref: R + "#cy-vulns",
    stem: "A vulnerability scan reports many findings on servers that the administrators say are fully patched. Which of the following scan changes would MOST likely reduce the false positives?",
    stem_es: "Un escaneo reporta muchos hallazgos en servidores que los administradores dicen que están parcheados. ¿Qué cambio reduciría MÁS probablemente los falsos positivos?",
    choices: [
      "Run the scan from outside the network without credentials",
      "Scan only during business hours",
      "Switch to a credentialed scan",
      "Reduce the number of plugins loaded"
    ],
    answer: 2,
    rationale: [
      "Sin credenciales y desde fuera el escáner adivina por banners y tiene más falsos positivos.",
      "El horario no afecta a la precisión de los resultados.",
      "Con credenciales el escáner lee parches y configuración reales, con mucha más precisión.",
      "Menos plugins reducen la cobertura y pueden aumentar falsos negativos."
    ],
    explanation: "**Credentialed scan** = más preciso, menos falsos positivos. Siempre se valida un hallazgo dudoso antes de ordenar trabajo."
  },
  {
    id: "cysa-19", type: "single", diff: 2, domain: D, ref: R + "#cy-vulns",
    stem: "A security team must choose between two vulnerabilities. Vulnerability A has a CVSS score of 9.8 and exists on an isolated lab system with no sensitive data. Vulnerability B has a CVSS score of 7.5, is listed in the CISA KEV catalog and affects an Internet-facing web server. Which of the following is the BEST decision?",
    stem_es: "Dos vulnerabilidades: A (CVSS 9.8) en un laboratorio aislado sin datos sensibles; B (CVSS 7.5) en el catálogo KEV de CISA y en un servidor web expuesto a Internet. ¿Cuál es la MEJOR decisión?",
    choices: [
      "Remediate A first because it has the highest CVSS score",
      "Remediate B first (confirmed exploitation, exposure)",
      "Remediate both at the same time with equal priority",
      "Ignore B because its CVSS score is below 9.0"
    ],
    answer: 1,
    rationale: [
      "CVSS es solo severidad técnica; no considera exposición ni explotación real.",
      "KEV indica explotación confirmada y el servidor está expuesto a Internet: mayor riesgo real en este contexto.",
      "Igualar prioridades ignora la diferencia clara de riesgo y consume la ventana de cambio.",
      "Ignorar B por CVSS es el error clásico: KEV y la exposición elevan la prioridad."
    ],
    explanation: "Priorizar = **CVSS + EPSS + KEV + contexto de negocio**. CVSS no es riesgo."
  },
  {
    id: "cysa-20", type: "multi", diff: 2, domain: D, ref: R + "#cy-vulns",
    stem: "A critical legacy system cannot be patched without breaking a core business application. Which of the following actions are appropriate?",
    stem_es: "Un sistema legacy crítico no puede parchearse sin romper una aplicación de negocio clave. ¿Qué acciones son adecuadas?",
    choices: [
      "Apply compensating controls such as network segmentation",
      "Remove the system from the asset inventory",
      "Document a risk exception with an owner and a review date",
      "Disable all logging on the system to reduce load",
      "Suppress the finding in the scanner permanently without approval"
    ],
    answer: [0, 2],
    rationale: [
      "Segmentación, WAF o parcheo virtual reducen el riesgo mientras no se puede corregir.",
      "Quitarlo del inventario oculta el riesgo; no lo gestiona.",
      "La excepción formal con dueño, justificación y fecha de revisión es la forma correcta de aceptar el riesgo.",
      "Desactivar el logging elimina visibilidad justo en un sistema vulnerable.",
      "Suprimir sin aprobación convierte un riesgo en un punto ciego."
    ],
    explanation: "Cuando no se puede remediar: **mitigar con compensating controls** y **aceptar con excepción documentada**."
  },
  {
    id: "cysa-21", type: "single", diff: 2, domain: D, ref: R + "#cy-ir",
    stem: "An analyst confirms that ransomware is actively encrypting files on a file server and spreading to network shares. Which of the following is the BEST immediate action?",
    stem_es: "Un analista confirma que un ransomware está cifrando archivos de un servidor y propagándose por recursos compartidos. ¿Cuál es la MEJOR acción inmediata?",
    choices: [
      "Format the server and restore from backup",
      "Isolate the server but keep it powered on",
      "Pay the ransom to stop the encryption",
      "Wait until the encryption finishes to assess the damage"
    ],
    answer: 1,
    rationale: [
      "Formatear destruye la evidencia y no corta la propagación inmediata ni elimina la causa raíz.",
      "Aislar detiene la propagación y mantiene la memoria y artefactos para el análisis.",
      "Pagar no es una acción de contención y no garantiza nada.",
      "Esperar permite que el daño se extienda a más sistemas."
    ],
    explanation: "Primero **contención** (aislar) preservando evidencia volátil; después erradicación y recuperación."
  },
  {
    id: "cysa-22", type: "single", diff: 2, domain: D, ref: R + "#cy-ir",
    stem: "During an incident, an analyst must collect evidence from a compromised server before it is taken offline. In which order should the analyst collect the evidence, from MOST volatile to LEAST volatile?",
    stem_es: "Durante un incidente, el analista debe recoger evidencia de un servidor comprometido antes de apagarlo. ¿En qué orden debe recogerla, de MÁS a MENOS volátil?",
    choices: [
      "Disk image, memory, network connections, backups",
      "Memory, network and processes, disk image, backups",
      "Backups, disk image, memory, network connections",
      "Network connections, backups, memory, disk image"
    ],
    answer: 1,
    rationale: [
      "Pone el disco antes que la memoria; la RAM se pierde mucho antes.",
      "La RAM y el estado de red/procesos se pierden primero, luego el disco y por último las copias archivadas.",
      "Invierte el orden: empieza por lo menos volátil.",
      "Las copias de seguridad son lo menos volátil y no deben ir en segundo lugar."
    ],
    explanation: "**Order of volatility**: registros/caché, RAM, estado de red y procesos, disco, logs remotos, copias de seguridad."
  },
  {
    id: "cysa-23", type: "multi", diff: 2, domain: D, ref: R + "#cy-ir",
    stem: "An incident response team will hand a forensic disk image to the legal department for possible litigation. Which of the following actions help ensure the evidence is admissible?",
    stem_es: "El equipo de IR entregará una imagen forense a Legal por posible litigio. ¿Qué acciones ayudan a que la evidencia sea admisible?",
    choices: [
      "Maintain a documented chain of custody",
      "Analyze the original disk directly to avoid copy errors",
      "Compute a hash of the image and verify it matches the original",
      "Share the image on a team drive for easy access",
      "Delete the image after the first analysis to save space"
    ],
    answer: [0, 2],
    rationale: [
      "La cadena de custodia documenta quién manejó la evidencia, cuándo y cómo.",
      "Trabajar sobre el original arriesga alterarlo; se analiza una copia forense.",
      "Un hash coincidente demuestra que la copia no cambió respecto al original.",
      "Compartirla sin control rompe la custodia y expone la evidencia.",
      "Borrar la imagen impide revisión posterior y puede infringir un legal hold."
    ],
    explanation: "Admisibilidad = **chain of custody + integridad verificada con hash**, trabajando sobre copias."
  },
  {
    id: "cysa-24", type: "single", diff: 1, domain: D, ref: R + "#cy-reporting",
    stem: "After a major incident, the CISO asks the SOC manager for a metric showing how quickly the team recognizes that an intrusion has occurred. Which of the following metrics should the manager report?",
    stem_es: "Tras un incidente grave, el CISO pide una métrica que muestre lo rápido que el equipo reconoce que ha ocurrido una intrusión. ¿Qué métrica debe reportar el responsable del SOC?",
    choices: [
      "Mean time to detect (MTTD)",
      "Number of firewall rules",
      "Percentage of patched servers",
      "Total number of log sources"
    ],
    answer: 0,
    rationale: [
      "MTTD mide el tiempo medio entre el comienzo de la actividad maliciosa y su detección.",
      "El número de reglas no mide la velocidad de detección.",
      "El porcentaje parcheado es una métrica de vulnerabilidades, no de detección.",
      "El número de fuentes mide cobertura de telemetría, no tiempos."
    ],
    explanation: "Pista: *how quickly ... recognizes* = **MTTD**. Respuesta o resolución = MTTR."
  },
  {
    id: "cysa-25", type: "single", diff: 2, domain: D, ref: R + "#cy-securityx",
    stem: "A senior engineer must recommend an approach for a legacy OT system that cannot be patched or taken offline and is monitored by the SOC. Which of the following combinations BEST manages the risk?",
    stem_es: "Un ingeniero senior debe recomendar un enfoque para un sistema OT legacy que no puede parchearse ni apagarse y es monitorizado por el SOC. ¿Qué combinación gestiona MEJOR el riesgo?",
    choices: [
      "Remove the system from scanning and the SIEM to reduce the noise it generates",
      "Accept the risk silently and close the vulnerability tickets",
      "Segment it, monitor it in the SIEM and document an exception",
      "Run an active credentialed scan during production hours every day"
    ],
    answer: 2,
    rationale: [
      "Quitarlo de escaneo y SIEM elimina visibilidad justo donde más se necesita.",
      "Aceptar el riesgo en silencio no es una excepción documentada y deja al sistema sin gobierno.",
      "Segmentación (compensating control), monitorización y excepción documentada gestionan el riesgo sin afectar la disponibilidad.",
      "Un escaneo activo diario puede afectar a un sistema OT frágil y no corrige nada."
    ],
    explanation: "En SecurityX se pasa de ejecutar a **diseñar y decidir** con restricciones: compensating controls + monitorización + excepción documentada."
  }
];
