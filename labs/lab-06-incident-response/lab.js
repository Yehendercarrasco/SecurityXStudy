// labs/lab-06-incident-response/lab.js — Lab 06: Ransomware incident tabletop (objetivo 4.4)
LabEngine.init({
  id: "lab-06",
  title: "Lab 06 — Ransomware incident tabletop",
  subtitle_es: "Ejercicio de mesa: de la primera alerta a las lecciones aprendidas, sin destruir evidencia",
  objectives: ["4.4"],
  minutes: 45,
  scenario:
    "<p>You are the incident commander on call at <strong>Lakeside Medical Group</strong>, a healthcare provider with about 1,200 employees and patients in several EU countries. It is Tuesday, 2026-12-01. The IR plan is in place, EDR covers most endpoints and backups use an immutable object-lock repository.</p>" +
    "<p>This is a <strong>tabletop exercise</strong> played as a live incident: each step is an <em>inject</em> (new information) and you must decide what the team does. The goal is to follow the response lifecycle in the right order: triage, containment, evidence preservation, eradication, recovery and lessons learned, while handling legal duties and communications.</p>" +
    "<p>All names, hashes and addresses are synthetic: documentation IP ranges and <code>example.com</code>-style domains.</p>",
  scenario_es:
    "<p>Eres el comandante de incidente de guardia en Lakeside Medical Group (sanidad, unos 1 200 empleados, pacientes en varios países de la UE). Es martes, 1 de diciembre de 2026. Es un ejercicio de mesa (tabletop) jugado como un incidente real: cada paso es un inject y debes decidir. El objetivo es seguir el ciclo en el orden correcto (triage, contención, preservación de evidencia, erradicación, recuperación y lecciones aprendidas) gestionando a la vez las obligaciones legales y las comunicaciones. Todos los datos son sintéticos.</p>",
  skills: [
    "Hacer el triage de un conjunto de alertas y declarar un incidente",
    "Delimitar el alcance contando hosts únicos con el mismo hash",
    "Ordenar contención, preservación de evidencia, erradicación y recuperación",
    "Elegir qué evidencia volátil capturar antes de apagar un equipo",
    "Coordinar legal, privacidad y comunicaciones (plazo de notificación)",
    "Elegir una fuente de recuperación inmutable y verificada",
    "Redactar una causa raíz (RCA) en lugar de un síntoma",
    "Convertir lecciones aprendidas en mejoras concretas"
  ],
  steps: [
    {
      title: "Inject 1 — Triage the alert burst",
      body: "<p>At 06:58 UTC the on-call analyst calls you. These are the alerts raised in the last ten minutes, in chronological order.</p>",
      artifact: {
        title: "SOC alert queue — 2026-12-01 (UTC)",
        lang: "text",
        content: [
          "06:49:12  EDR   MED   PC-ADM-07   Unsigned process svc_update.exe started (SHA-256 aaaa1111...example)",
          "06:51:40  EDR   HIGH  FS-CLIN01   Mass file modification: 3,100 files renamed to *.lkd9 in 90 s (svc_update.exe)",
          "06:52:44  EDR   HIGH  FS-CLIN01   File README_RESTORE.txt created in 212 directories",
          "06:53:30  EDR   MED   PC-ADM-07   vssadmin.exe delete shadows /all /quiet (parent: svc_update.exe)",
          "06:55:02  SIEM  LOW   VPN-GW-01   Login success admin.jperez from 198.51.100.77 (country never seen)",
          "06:58:19  EDR   HIGH  FS-CLIN02   svc_update.exe (same hash) started",
          "07:01:00  AV    INFO  PC-REC-12   Scheduled scan completed, 0 threats"
        ].join("\n")
      },
      task: {
        type: "single",
        stem: "What is the BEST initial assessment and action?",
        stem_es: "¿Cuál es la MEJOR valoración y acción inicial?",
        choices: [
          "Declare a ransomware incident in progress on several hosts, activate the IR plan and move to containment",
          "Treat it as a false positive from a backup agent and wait for the next scheduled scan",
          "Classify it as low priority because the only confirmed login is a LOW alert from the VPN",
          "Reimage FS-CLIN01 immediately to stop the encryption and restore service"
        ],
        answer: 0,
        rationale: [
          "Renombrados masivos con extensión nueva, notas de rescate en 212 carpetas, borrado de shadow copies y el mismo hash en un segundo servidor son indicadores concluyentes de **ransomware activo**. Se declara el incidente y se activa el plan.",
          "Ningún agente de backup deja notas de rescate ni borra las copias en la sombra; es una tentación peligrosa porque el AV INFO dice \"0 amenazas\" en otro equipo.",
          "La alerta del VPN es de severidad baja, pero encaja con un **acceso inicial** por credenciales válidas: la severidad de una alerta aislada no es la del incidente.",
          "Reinstalar de inmediato destruye evidencia (memoria y disco) y no contiene la propagación a otros equipos."
        ],
        hint: "Valora el conjunto de alertas, no cada una por separado: ¿qué historia cuentan juntas?",
        explanation: "El <strong>triage</strong> evalúa el conjunto: cifrado + nota de rescate + borrado de shadow copies + mismo hash en varios hosts = <strong>incidente declarado</strong> (fase Detection &amp; Analysis)."
      },
      debrief: "<p>En la fase de <em>detection and analysis</em> se valida, se prioriza (impacto funcional, en la información y recuperabilidad) y se notifica. Aquí el impacto es crítico: servidores clínicos. Fíjate también en que <code>PC-ADM-07</code> arrancó el binario <strong>antes</strong> que el servidor (06:49 frente a 06:51): es el primer candidato a \"paciente cero\". Y avisa por un canal <strong>fuera de banda</strong> si el correo o el chat corporativo pueden estar comprometidos.</p>"
    },
    {
      title: "Inject 2 — Scope: how many hosts?",
      body: "<p>Before containing, you need the size of the problem. The EDR returns the prevalence of the malicious hash. Two sensors report on some hosts, so some rows appear twice.</p>",
      artifact: {
        title: "EDR prevalence — svc_update.exe (SHA-256 aaaa1111...example) — rows as returned",
        lang: "text",
        content: [
          "HOST        FIRST SEEN (UTC)  STATE",
          "PC-ADM-07   06:49:12          running",
          "FS-CLIN01   06:51:40          encrypting",
          "PC-ADM-07   06:49:12          running   (duplicate row from the second sensor)",
          "FS-CLIN02   06:58:19          running",
          "FS-CLIN01   06:51:40          encrypting (duplicate row from the second sensor)",
          "FS-CLIN02   06:58:19          running   (duplicate row from the second sensor)"
        ].join("\n")
      },
      task: {
        type: "input",
        stem: "How many distinct hosts have executed the malicious binary?",
        stem_es: "¿Cuántos hosts distintos han ejecutado el binario malicioso?",
        accept: ["3"],
        normalize: "number",
        placeholder: "Número de hosts",
        hint: "Cuenta nombres de host únicos; las filas duplicadas vienen del segundo sensor.",
        explanation: "Hosts únicos: PC-ADM-07, FS-CLIN01 y FS-CLIN02 → <strong>3</strong>. Las seis filas esconden solo tres equipos."
      },
      debrief: "<p>Delimitar el alcance (<em>scoping</em>) es la mitad de la contención: sabes qué aislar y qué vigilar. Con tres equipos y un primer visto a las 06:49, el siguiente paso es buscar el mismo hash, la misma cuenta y el mismo patrón de red en el resto de la flota (<em>IoC sweep</em>), sin dejar de tratar el resultado como un mínimo: la ausencia de un host en el EDR no prueba que esté limpio si no tiene agente.</p>"
    },
    {
      title: "Inject 3 — Put the response phases in order",
      body: "<p>The team asks for the plan of action. Remember that the attacker may be watching, that the servers are clinically critical and that legal wants usable evidence.</p>",
      task: {
        type: "order",
        stem: "Place the following response actions in the correct order.",
        stem_es: "Ordena las siguientes acciones de respuesta.",
        items: [
          "Isolate the affected hosts with EDR network containment and disable the compromised accounts",
          "Capture memory and forensic images of the affected systems, hash them and open the chain of custody",
          "Remove the persistence, rebuild the systems from known-good images, reset credentials and fix the entry vector",
          "Restore data from verified clean backups in phases and monitor the environment closely"
        ],
        hint: "Primero se frena la propagación, luego se guarda lo que desaparecería, después se limpia y al final se vuelve a producción.",
        explanation: "<strong>Containment</strong> → <strong>evidence preservation</strong> → <strong>eradication</strong> → <strong>recovery</strong>. Aislar con el EDR conserva la memoria; limpiar antes de preservar la destruye."
      },
      debrief: "<p>Dos matices que el examen disfruta: (1) <strong>aislar no es apagar</strong>: el aislamiento de red del EDR corta la propagación y mantiene viva la RAM; apagar es el último recurso. (2) La contención debe ser <strong>coordinada</strong>: bloquear IoCs uno a uno según aparecen avisa al atacante. Y restaurar antes de erradicar puede reinfectar. Si aparecen más sistemas, se vuelve al análisis: el ciclo no es estrictamente lineal.</p>"
    },
    {
      title: "Inject 4 — What to capture before anything is powered off",
      body: "<p>FS-CLIN01 has been isolated from the network and is still powered on. The disk is encrypted by the ransomware and the full-disk encryption key of the volume is held in memory. The facilities team asks whether they can switch it off to be safe.</p>",
      task: {
        type: "multi",
        stem: "Which of the following volatile evidence items should be captured BEFORE the server is powered off?",
        stem_es: "¿Qué elementos de evidencia volátil deben capturarse ANTES de apagar el servidor?",
        choices: [
          "A memory image (running processes, injected code, encryption keys)",
          "Active network connections, ARP cache and routing table",
          "The list of running processes and logged-on sessions",
          "The last quarterly backup from the offsite vault",
          "A new disk image after the server is reimaged to speed up recovery",
          "The printed network diagram from the facilities office"
        ],
        answer: [0, 1, 2],
        rationale: [
          "La **RAM** contiene procesos, código inyectado, direcciones de C2 y, a veces, las claves o el material para descifrar. Se pierde al apagar.",
          "Las conexiones, la caché ARP y las rutas son estado volátil que cambia en segundos y muestra hacia dónde se estaba exfiltrando.",
          "Los procesos y las sesiones activas indican qué cuenta y qué binario estaban operando; no sobreviven a un apagado.",
          "Una copia de seguridad de hace meses es un medio de archivo: es lo menos volátil y puede esperar.",
          "Reinstalar antes de adquirir destruye el disco original: la imagen forense se hace **antes** de limpiar.",
          "Un diagrama en papel es configuración física, de la parte baja del orden de volatilidad."
        ],
        hint: "Piensa en el *order of volatility*: ¿qué desaparece al cortar la corriente?",
        explanation: "Antes de apagar, captura lo <strong>volátil</strong>: <strong>RAM</strong>, <strong>conexiones/ARP/rutas</strong> y <strong>procesos y sesiones</strong>; el disco y las copias de seguridad son menos volátiles."
      },
      debrief: "<p>El RFC 3227 pide recoger de lo más a lo menos volátil y evitar apagar antes de hacerlo. Procedimiento: documentar hora y zona, usar herramientas de confianza desde un medio externo, capturar la memoria con su hash, después la imagen de disco con <em>write blocker</em> si es físico, y registrar todo en la cadena de custodia. Si el disco está cifrado y el equipo sigue encendido, <strong>la clave está en la RAM</strong>: es el momento de capturarla.</p>"
    },
    {
      title: "Inject 5 — Legal duties and communications",
      body: "<p>At 11:30 UTC the forensic team reports a new finding while containment is still under way. The CEO is asking what to say, and the press office has received a call from a journalist.</p>",
      artifact: {
        title: "Forensic update — 2026-12-01 11:30 UTC",
        lang: "text",
        content: [
          "- NetFlow shows about 38 GB sent from FS-CLIN01 to 198.51.100.200 between 04:10 and 06:40 UTC (before the encryption).",
          "- A ransomware leak site lists Lakeside as a victim and publishes a sample of 200 patient records.",
          "- The sample includes names, dates of birth and diagnosis codes of residents of several EU countries.",
          "- Awareness time for the data breach (analysis confirmed exfiltration): 2026-12-01 11:20 UTC."
        ].join("\n")
      },
      task: {
        type: "single",
        stem: "Which of the following should the incident commander do FIRST regarding communications and legal obligations?",
        stem_es: "¿Qué debe hacer PRIMERO el comandante de incidente respecto a las comunicaciones y las obligaciones legales?",
        choices: [
          "Bring in legal counsel and the privacy officer to assess breach-notification duties and deadlines, and route every external statement through one approved spokesperson",
          "Publish a public statement now with the technical details of the intrusion to get ahead of the leak",
          "Let the SOC email the data protection authority from a shared mailbox once the root cause is known",
          "Delay any notification until the investigation is fully complete, so nothing inaccurate is sent"
        ],
        answer: 0,
        rationale: [
          "Hay datos personales de residentes de la UE exfiltrados: **legal y privacidad** determinan las obligaciones (en el RGPD, notificar a la autoridad de control en un máximo de **72 horas** desde que se tiene conocimiento, y a los afectados si el riesgo es alto) y una sola voz oficial evita contradicciones.",
          "Un comunicado técnico prematuro puede revelar detalles que ayuden al atacante, contradecir la investigación y generar responsabilidad legal.",
          "Las notificaciones regulatorias las gestionan legal y privacidad con el contenido aprobado, no el SOC ni cuando se conozca la causa raíz.",
          "La notificación tiene plazo: el RGPD permite informar por fases y completar después, así que esperar a tener todo puede incumplirlo."
        ],
        hint: "¿Quién decide si hay que notificar, a quién y en cuánto tiempo? No es el SOC.",
        explanation: "Intervienen <strong>legal</strong>, <strong>privacidad</strong> y <strong>comunicaciones</strong>: evalúan los plazos regulatorios (p. ej. 72 h del RGPD), la notificación a afectados y un portavoz único."
      },
      debrief: "<p>Además del regulador, valora con legal: aviso a la <strong>aseguradora de ciberriesgo</strong> (a menudo con condiciones previas), a las fuerzas del orden y a clientes o socios según contrato. Cualquier decisión sobre pagar un rescate es de la dirección con asesoría legal (sanciones, riesgo de no recibir la clave, y nada garantiza que los datos exfiltrados no se publiquen). Las comunicaciones internas deben usar canales <strong>out-of-band</strong> y todo se documenta; el <strong>legal hold</strong> suspende los borrados rutinarios mientras dure el litigio previsible.</p>"
    },
    {
      title: "Inject 6 — Choose the recovery source",
      body: "<p>Eradication is progressing: the affected servers are being rebuilt from clean images. The earliest attacker activity found so far is the VPN login at 05:31 UTC today, although the investigation is not finished. The backup administrator gives you the inventory.</p>",
      artifact: {
        title: "Backup inventory — FS-CLIN01 data",
        lang: "text",
        content: [
          "JOB          LAST GOOD RUN         IMMUTABLE                          LAST RESTORE TEST",
          "Veeam-FS     2026-11-30 23:00 UTC  Yes (object lock, 30 days)         2026-11-15 OK (full restore)",
          "NAS-Copy     2026-12-01 06:00 UTC  No (SMB share mapped on the server) Never",
          "Tape-Offsite 2026-11-27 22:00 UTC  Yes (offline, vaulted)             2026-10-02 OK",
          "",
          "NAS-Copy state: share contains files with the .lkd9 extension."
        ].join("\n")
      },
      task: {
        type: "single",
        stem: "Which recovery approach is BEST?",
        stem_es: "¿Qué enfoque de recuperación es el MEJOR?",
        choices: [
          "Restore from the Veeam immutable backup of 2026-11-30 23:00 into the rebuilt environment, scanning it first in an isolated network",
          "Restore from NAS-Copy because it has the most recent data and the smallest RPO",
          "Restore from the offsite tape of 2026-11-27 because it is offline and therefore always clean",
          "Pay the ransom so the attackers provide the decryption key and the original data"
        ],
        answer: 0,
        rationale: [
          "La copia **inmutable** (object lock) es de antes de cualquier actividad conocida del atacante, se probó con una restauración completa y se escanea antes de reintroducirla en un entorno reconstruido: equilibra RPO y confianza.",
          "La NAS estaba montada en el servidor, no es inmutable, nunca se probó y ya contiene archivos `.lkd9`: es el origen menos fiable.",
          "La cinta también es válida, pero pierde cuatro días de datos clínicos sin necesidad; sigue siendo la reserva si la copia de Veeam resulta comprometida.",
          "Pagar no garantiza la clave ni evita la publicación de los datos, tiene implicaciones legales y no sustituye a la recuperación desde copias verificadas."
        ],
        hint: "Busca la copia que es inmutable, está verificada y es anterior a la intrusión.",
        explanation: "<strong>Immutable</strong> + <strong>restore test verificado</strong> + <strong>anterior a la intrusión</strong>; escanear y restaurar sobre sistemas reconstruidos y reconectar por fases."
      },
      debrief: "<p>Para recuperar bien: (1) restaura en un entorno <strong>aislado</strong> y escanea; (2) reconstruye los sistemas antes de traer datos; (3) restablece credenciales (incluidas las cuentas de servicio y, si hubo dominio comprometido, <code>krbtgt</code> dos veces); (4) reconecta por fases y mantén vigilancia reforzada. Cumple tu <strong>RTO/RPO</strong> por orden de criticidad clínica. La regla 3-2-1 es mejor si la \"1\" es inmutable o desconectada: la copia accesible desde el servidor cae con él.</p>"
    },
    {
      title: "Inject 7 — Root cause analysis",
      body: "<p>Three days later the team prepares the post-incident review. These are the draft findings.</p>",
      artifact: {
        title: "Investigation findings (draft)",
        lang: "text",
        content: [
          "F1  Initial access: VPN login for admin.jperez from 198.51.100.77 on 2026-12-01 05:31 UTC.",
          "    Valid password, no MFA prompt.",
          "F2  The VPN group LEGACY-ADMIN is exempt from MFA. Exception approved in 2023-03: no owner,",
          "    no expiry date, never reviewed.",
          "F3  The credentials of admin.jperez (Domain Admin) appear in an infostealer log dated 2026-11-12.",
          "F4  admin.jperez also logs on to PC-ADM-07, a standard workstation used for email and browsing.",
          "F5  EDR on PC-ADM-07 ran in detect-only mode: svc_update.exe was alerted but not blocked.",
          "F6  The immutable backup was intact and the restore test passed."
        ].join("\n")
      },
      task: {
        type: "single",
        stem: "Which statement BEST describes the root cause?",
        stem_es: "¿Qué afirmación describe MEJOR la causa raíz?",
        choices: [
          "A legacy VPN group exempt from MFA, with no owner, expiry or review, let stolen credentials alone grant access: a failure in exception governance",
          "The administrator chose a weak password that the attackers guessed",
          "The EDR on the workstation was in detect-only mode, so it failed to stop the ransomware",
          "The attackers used a zero-day vulnerability in the file server that no one could have prevented"
        ],
        answer: 0,
        rationale: [
          "Con 5 porqués: servidores cifrados ← Domain Admin ← VPN con credenciales robadas ← **sin MFA** ← grupo heredado exento ← excepción de 2023 sin caducidad ni revisión. La causa es de **proceso** (gobernanza de excepciones), con factores contribuyentes técnicos.",
          "No hay evidencia de adivinación: la contraseña era válida porque estaba en un log de infostealer (F3). Culpar a la persona es el error clásico.",
          "El modo detect-only (F5) es un **factor contribuyente** que permitió el cifrado, pero no es lo que abrió la puerta de entrada.",
          "Ninguna evidencia respalda una vulnerabilidad de día cero; el vector fue un acceso con credenciales válidas."
        ],
        hint: "Sigue los \"porqués\" desde el cifrado hasta el primer control que falló. Recuerda que el RCA es *blameless*.",
        explanation: "<strong>Root cause analysis</strong>: busca el control o proceso que falló (aquí, la gestión de excepciones de MFA), no al usuario ni el último síntoma."
      },
      debrief: "<p>El RCA suele encontrar <strong>varias</strong> causas y factores contribuyentes: F4 (administrador en una estación normal) y F5 (EDR sin bloqueo) también merecen acciones correctivas. Técnicas que menciona el examen: <strong>5 Whys</strong> y diagrama de <strong>fishbone</strong>. El resultado es un <strong>after-action report</strong> con acciones correctivas, responsable y fecha, escrito sin buscar culpables.</p>"
    },
    {
      title: "Inject 8 — Lessons learned: choose the improvements",
      body: "<p>In the lessons-learned meeting, each department proposes actions. The CISO wants measures that address the findings of the root cause analysis and that can be verified later.</p>",
      task: {
        type: "multi",
        stem: "Which of the following actions BEST address the findings of the incident?",
        stem_es: "¿Qué acciones atienden MEJOR los hallazgos del incidente?",
        choices: [
          "Remove the MFA exception, enforce MFA on every VPN group and give every security exception an owner, an expiry date and a periodic review",
          "Adopt tiered administration with privileged access workstations so Domain Admins never log on to standard workstations",
          "Switch EDR to prevention (block) mode after testing exclusions, and alert when any agent drops to detect-only",
          "Discipline the administrator whose credentials were stolen to deter future incidents",
          "Disable the VPN permanently and require all staff to work only on site",
          "Reduce SIEM log retention to seven days to save storage costs"
        ],
        answer: [0, 1, 2],
        rationale: [
          "Corrige la **causa raíz** (gobernanza de excepciones) y previene su reaparición con propietario, caducidad y revisión.",
          "Reduce el impacto de un robo de credenciales: un Domain Admin no debe exponerse en estaciones con correo y navegación.",
          "Cierra el factor contribuyente de F5 y añade una detección que verifica que la protección sigue activa.",
          "Un RCA es *blameless*: la credencial se robó con un infostealer; castigar a la persona no corrige ningún control.",
          "Eliminar la VPN es desproporcionado y detiene el negocio; el problema era la falta de MFA, no la VPN.",
          "Reducir la retención empeora la capacidad de investigar futuros incidentes (el infostealer tenía fecha de 2026-11-12)."
        ],
        hint: "Cada acción debería enlazar con un hallazgo concreto (F2, F4, F5) y ser medible.",
        explanation: "Lecciones aprendidas útiles = <strong>acciones correctivas ligadas a la causa raíz</strong> y a los factores contribuyentes, con responsable y fecha."
      },
      debrief: "<p>Cierra el ciclo (<em>post-incident activity</em> en la Rev. 2; <em>Improvement</em> en la Rev. 3 de NIST SP 800-61): actualiza el plan y los playbooks, añade detecciones nuevas (inicio de sesión desde un país nuevo con una cuenta privilegiada, borrado de shadow copies), programa otro <strong>tabletop</strong> y conserva la evidencia según la política de retención y el <em>legal hold</em>. Una mejora que no se mide ni tiene responsable no se hace.</p>"
    }
  ],
  takeaways: [
    "El triage evalúa el conjunto de alertas: cifrado + nota de rescate + borrado de shadow copies + mismo hash en varios hosts = incidente.",
    "Delimita el alcance con hosts únicos: las filas duplicadas esconden el tamaño real.",
    "Orden de respuesta: contener, preservar evidencia, erradicar y recuperar; aislar no es apagar.",
    "Antes de apagar, captura RAM, conexiones y procesos: es lo más volátil (y la clave del cifrado está en memoria).",
    "Legal, privacidad y comunicaciones deciden notificaciones y plazos (p. ej. 72 h del RGPD), con un portavoz único y canales out-of-band.",
    "Recupera desde copias inmutables, verificadas y anteriores a la intrusión, sobre sistemas reconstruidos y por fases.",
    "El RCA busca el control o proceso que falló (5 Whys, fishbone), sin culpar a personas.",
    "Las lecciones aprendidas son acciones con responsable, fecha y medida, enlazadas a los hallazgos."
  ],
  theory: [
    { label: "Semana 12 — Ciclo de respuesta (NIST SP 800-61)", href: "../../semana-12-ops-hunting-ir/teoria.html#ciclo-ir" },
    { label: "Semana 12 — Evidencia y order of volatility", href: "../../semana-12-ops-hunting-ir/teoria.html#evidencia" },
    { label: "Semana 12 — Almacenamiento volátil y no volátil", href: "../../semana-12-ops-hunting-ir/teoria.html#almacenamiento" },
    { label: "Semana 12 — Threat response", href: "../../semana-12-ops-hunting-ir/teoria.html#threat-response" },
    { label: "Semana 12 — Root cause analysis", href: "../../semana-12-ops-hunting-ir/teoria.html#rca" },
    { label: "Semana 12 — Preparedness exercises", href: "../../semana-12-ops-hunting-ir/teoria.html#ejercicios" }
  ]
});
