// labs/lab-15-forensics/lab.js — Lab 15: Forensics & timeline (objetivo 4.4)
LabEngine.init({
  id: "lab-15",
  title: "Lab 15 — Forensics & timeline",
  subtitle_es: "Preservar evidencia, leer metadatos y reconstruir la línea de tiempo de un incidente",
  objectives: ["4.4"],
  minutes: 50,
  scenario:
    "<p>You are a digital forensics analyst supporting the incident response team at <strong>Lakeside Medical Group</strong>. A phishing email with an invoice lure led to a compromised workstation (<code>WS-0142</code>), lateral movement and data exfiltration. Legal has issued a <strong>legal hold</strong>, so your evidence must be preserved, documented and reproducible.</p>" +
    "<p>In this lab you will decide what to collect first, check the chain of custody, normalize timestamps from several time zones, read an email header and image metadata, interpret file system timestamps, rebuild the attack timeline, verify evidence integrity with hashes and decide which sources to correlate in a related insider case.</p>" +
    "<p>All names, hashes, domains and IP addresses are synthetic (documentation ranges and <code>example.com</code>-style domains).</p>",
  scenario_es:
    "<p>Eres analista forense de apoyo al equipo de IR de Lakeside Medical Group. Un correo de phishing con una factura señuelo llevó a comprometer la estación WS-0142, a movimiento lateral y a exfiltración de datos. Legal emitió un legal hold, así que la evidencia debe preservarse, documentarse y poder reproducirse. Decidirás qué recoger primero, revisarás la cadena de custodia, normalizarás horas de varias zonas horarias, leerás una cabecera de email y metadatos de una imagen, interpretarás marcas de tiempo del sistema de archivos, reconstruirás la línea de tiempo, verificarás la integridad con hashes y elegirás fuentes para un caso interno relacionado. Todos los datos son sintéticos.</p>",
  skills: [
    "Ordenar la recogida de evidencia según el order of volatility (RFC 3227)",
    "Detectar un hueco en la chain of custody",
    "Normalizar marcas de tiempo de varias zonas horarias a UTC",
    "Localizar el servidor de origen real en una cabecera de email",
    "Interpretar metadatos EXIF y sus límites",
    "Interpretar marcas MACB y el timestomping en $STANDARD_INFORMATION y $FILE_NAME",
    "Reconstruir una línea de tiempo con fuentes en zonas distintas",
    "Verificar la integridad de una imagen forense con hashes",
    "Elegir las fuentes a correlacionar en una investigación de insider threat"
  ],
  steps: [
    {
      title: "Collect first what disappears first",
      body: "<p>WS-0142 is still powered on and connected to the network. Your team lead asks you to plan the collection of evidence from the live system and its environment before anything is changed.</p>",
      task: {
        type: "order",
        stem: "Place the following evidence sources in the order they should be collected, from the MOST volatile to the LEAST volatile.",
        stem_es: "Ordena las fuentes de evidencia en el orden en que deben recogerse, de la MÁS volátil a la MENOS volátil.",
        items: [
          "CPU registers and cache",
          "ARP cache, routing table, process table and RAM",
          "Temporary file systems (swap, /tmp)",
          "Hard disk contents",
          "Remote logging and monitoring data",
          "Physical configuration and network topology",
          "Archival media (backups)"
        ],
        hint: "RFC 3227: de lo que cambia en nanosegundos a lo que dura años.",
        explanation: "<strong>Order of volatility</strong> (RFC 3227): registros/caché → ARP, rutas, procesos y RAM → sistemas de archivos temporales → disco → logs remotos → configuración física → medios de archivo."
      },
      debrief: "<p>En la práctica, los registros de la CPU rara vez se capturan; el primer objetivo real es la <strong>memoria</strong> junto con las conexiones y los procesos, y después la imagen del disco. El RFC 3227 recomienda no apagar antes de recoger, no usar los binarios del sistema comprometido y calcular un hash de todo lo que recojas. Los logs remotos y los backups están más abajo, pero también caducan: la retención puede borrarlos, por eso se piden pronto.</p>"
    },
    {
      title: "Check the chain of custody record",
      body: "<p>Besides WS-0142, the team collected a USB drive from the desk of the user who opened the invoice. Before the image goes to court-quality analysis, you review its custody form.</p>",
      artifact: {
        title: "Evidence custody log — ITEM USB-01 (case IR-2026-117)",
        lang: "text",
        content: [
          "DATE/TIME (UTC)      ACTION                                  BY            DETAIL",
          "2026-11-30 14:05     Collected                               A. Ruiz (IR)  Desk 4B, bagged, seal #A0042, photos taken",
          "2026-11-30 14:40     Placed in evidence locker L-3           A. Ruiz (IR)  Locker log: opened 14:40, closed 14:41",
          "2026-12-01 08:10     Imaged (write blocker, SHA-256 logged)  L. Okafor     Original bag seal #A0042 found broken; new seal #A0057",
          "",
          "Locker L-3 access log: 2026-11-30 22:17 opened by badge ID 7714, closed 22:19 (no custody entry, no reason recorded)"
        ].join("\n")
      },
      task: {
        type: "single",
        stem: "Which issue MOST threatens the admissibility of this evidence?",
        stem_es: "¿Qué problema amenaza MÁS la admisibilidad de esta evidencia?",
        choices: [
          "An undocumented access to the locker and a broken seal between the transfers, which leaves a gap in the custody chain",
          "The evidence was collected by an IR analyst and imaged by a different analyst",
          "The item was stored in a locked evidence locker overnight",
          "The log records the actions in UTC instead of the local time of the office"
        ],
        answer: 0,
        rationale: [
          "El log del armario muestra una apertura a las 22:17 sin entrada de custodia ni motivo y el precinto original apareció roto: no se puede demostrar que nadie alteró el objeto. Es un **hueco en la cadena de custodia**.",
          "Es normal y deseable que recoja una persona y adquiera otra, siempre que cada transferencia quede registrada.",
          "Guardar en un armario con acceso controlado es lo que se espera.",
          "Registrar en **UTC** es una buena práctica, no un defecto."
        ],
        hint: "Compara el registro de custodia con el log de acceso del armario.",
        explanation: "La <strong>chain of custody</strong> debe documentar quién, cuándo, dónde y por qué para cada contacto; un acceso sin registro y un precinto roto permiten alegar alteración."
      },
      debrief: "<p>Qué hacer ahora: documentar el hueco de inmediato (no ocultarlo), obtener la declaración de la persona del badge 7714 y los logs de cámaras del armario, comprobar el hash del dispositivo contra la imagen y conservar la imagen verificada. Un hueco no invalida automáticamente la prueba, pero la debilita: lo que importa es poder explicarlo. Como hay <strong>legal hold</strong>, nada se borra ni se reasigna.</p>"
    },
    {
      title: "Normalize a timestamp to UTC",
      body: "<p>Your sources use different time zones. Start with the workstation: its Windows event log shows local time of the New York office. On 26 November 2026, daylight saving time was not in effect in New York (it ended on 1 November), so the zone was Eastern Standard Time.</p>",
      artifact: {
        title: "WS-0142 — Security log (local time: America/New_York, EST = UTC-5)",
        lang: "text",
        content: [
          "Date/Time (local)        Event ID  Source                  Description",
          "2026-11-26 03:21:44      4688      Microsoft-Windows-Security-Auditing",
          "                                   A new process has been created.",
          "                                   Creator: WINWORD.EXE   New process: powershell.exe"
        ].join("\n")
      },
      task: {
        type: "input",
        stem: "What time (in UTC) did this event occur? Answer in the format HH:MM:SS.",
        stem_es: "¿A qué hora (en UTC) ocurrió este evento? Responde con el formato HH:MM:SS.",
        accept: [
          "08:21:44",
          "8:21:44",
          "08:21:44 utc",
          "08:21:44z",
          "8:21:44 utc",
          "2026-11-26 08:21:44",
          "2026-11-26 08:21:44 utc",
          "2026-11-26 08:21:44z",
          "2026-11-26t08:21:44z",
          "2026-11-26t08:21:44"
        ],
        normalize: "text",
        placeholder: "HH:MM:SS",
        hint: "UTC = hora local − (−5 h) = hora local + 5 h.",
        explanation: "EST es UTC−5, así que UTC = 03:21:44 + 5 h = <strong>08:21:44 UTC</strong> (el 26 de noviembre; sin cambio de día)."
      },
      debrief: "<p>Convertir exige saber <strong>cómo guarda la hora cada fuente</strong>: NTFS y los <code>.evtx</code> internamente en UTC (la consola la muestra en hora local), FAT en hora local, syslog clásico sin año ni zona, Zeek en epoch UTC y EXIF sin zona salvo <code>OffsetTimeOriginal</code>. Cuidado con el <strong>horario de verano</strong> y con el <em>clock skew</em> (relojes desajustados): verifica contra NTP o contra un evento visto en dos sistemas.</p>"
    },
    {
      title: "Where did this email really come from?",
      body: "<p>The invoice email claimed to come from a company executive. You extract its header from the mailbox export. Time stamps are already in the sender's or relay's time zone; ignore them for this question.</p>",
      artifact: {
        title: "Email header (excerpt, domains and IPs are fictitious)",
        lang: "text",
        content: [
          "Return-Path: <cfo@corp-finance.example.net>",
          "Received: from mail-gw.lakeside.example (mail-gw.lakeside.example [192.0.2.10])",
          "        by mbx01.lakeside.example with ESMTPS; Thu, 26 Nov 2026 09:14:07 +0100",
          "Received: from mx-relay.example.net (mx-relay.example.net [198.51.100.45])",
          "        by mail-gw.lakeside.example with ESMTPS; Thu, 26 Nov 2026 08:14:06 +0000",
          "Received: from pc-4821.dyn.example.org (pc-4821.dyn.example.org [203.0.113.77])",
          "        by mx-relay.example.net with ESMTP; Thu, 26 Nov 2026 08:14:03 +0000",
          "Authentication-Results: mail-gw.lakeside.example;",
          "        spf=fail smtp.mailfrom=corp-finance.example.net;",
          "        dkim=none;",
          "        dmarc=fail header.from=lakeside.example",
          "From: \"CFO Office\" <cfo@lakeside.example>",
          "Reply-To: invoices@corp-finance.example.net",
          "Subject: Invoice INV-20931 overdue"
        ].join("\n")
      },
      task: {
        type: "single",
        stem: "Which host or address is the originating system of this message?",
        stem_es: "¿Qué host o dirección es el sistema de origen del mensaje?",
        choices: [
          "pc-4821.dyn.example.org (203.0.113.77), the lowest Received line",
          "mail-gw.lakeside.example (192.0.2.10), the highest Received line",
          "mx-relay.example.net (198.51.100.45), the middle Received line",
          "lakeside.example, because it appears in the From header"
        ],
        answer: 0,
        rationale: [
          "Los **Received** se leen de **abajo arriba**: cada servidor añade el suyo encima. El más bajo registra el primer salto, la conexión desde `203.0.113.77` al relay. Además, SPF falla, no hay DKIM y DMARC falla: el `From` suplanta al dominio de la empresa.",
          "Esa línea la añadió **tu propio gateway** al recibir el correo: es el último salto, no el origen.",
          "El relay solo es un intermediario; su línea indica de quién recibió el mensaje.",
          "El campo `From:` es trivial de falsificar y aquí DMARC lo desmiente."
        ],
        hint: "Lee las líneas Received de abajo arriba; ¿qué servidor recibió el mensaje en primer lugar?",
        explanation: "El <strong>servidor de origen</strong> es el del <strong>Received más bajo</strong>; <code>From:</code> no es fiable. SPF/DKIM/DMARC confirman la suplantación."
      },
      debrief: "<p>Normaliza las horas: 09:14:07 +0100 equivale a 08:14:07 UTC, y los saltos intermedios (08:14:06 y 08:14:03 UTC) cuadran. Solo son fiables las líneas añadidas por servidores que controlas o conoces: las inferiores pueden ser falsificadas por un remitente malicioso. Con este header puedes pivotar: buscar la IP en el proxy y el firewall, pedir al ISP la identificación (por vía legal) y bloquear <code>corp-finance.example.net</code>. Tampoco olvides que la dirección <code>Reply-To</code> apunta a otro dominio.</p>"
    },
    {
      title: "Read the metadata of an image",
      body: "<p>A user submitted a photo as proof that a physical security badge was lost at headquarters on 2026-11-29. Digital Forensics ran <code>exiftool</code> on the file.</p>",
      artifact: {
        title: "exiftool badge_photo.jpg (excerpt)",
        lang: "text",
        content: [
          "Make                            : ExampleCam",
          "Camera Model Name               : EC-200",
          "Software                        : ExampleEdit 4.2",
          "Date/Time Original              : 2026:11:22 14:03:55",
          "Offset Time Original            : +09:00",
          "Modify Date                     : 2026:11:29 20:10:03",
          "GPS Position                    : 35 deg 40' 34.32\" N, 139 deg 39' 1.08\" E"
        ].join("\n")
      },
      task: {
        type: "single",
        stem: "Which conclusion is MOST reasonable from this metadata?",
        stem_es: "¿Qué conclusión es la MÁS razonable a partir de estos metadatos?",
        choices: [
          "The photo appears to have been taken on 22 November in Tokyo (UTC+9) and edited later, so the user's account must be corroborated with other evidence",
          "The metadata proves that the user took the photo at headquarters on 29 November",
          "The Software tag proves which employee edited the picture",
          "EXIF data is always genuine, so the photo is conclusive proof of the loss date"
        ],
        answer: 0,
        rationale: [
          "`DateTimeOriginal` con `OffsetTimeOriginal` +09:00 (22 nov, 14:03:55 hora local = 05:03:55 UTC), las coordenadas de GPS y un `ModifyDate` posterior con software de edición contradicen el relato. Son **pistas**, no pruebas definitivas: se corroboran.",
          "Los metadatos dicen lo contrario: otra fecha y otro lugar.",
          "`Software` dice qué programa escribió el archivo, no quién lo usó.",
          "Los metadatos EXIF se pueden modificar o eliminar con facilidad, así que nunca son concluyentes por sí solos."
        ],
        hint: "Compara fecha, zona horaria, GPS y fecha de modificación con lo que dice el usuario.",
        explanation: "Los metadatos EXIF (<strong>fecha, offset, GPS, software</strong>) son <strong>indicios modificables</strong>: úsalos como pista y corrobora con otras fuentes."
      },
      debrief: "<p>Corrobora con registros de acceso físico (badge), cámaras, la fecha de recepción del archivo en el correo o chat (y si la plataforma borró el EXIF) y el sistema de archivos. Ten en cuenta que <code>DateTimeOriginal</code> no lleva zona (se usa <code>OffsetTimeOriginal</code>) y que el reloj de la cámara puede estar mal ajustado. En audio y vídeo se mira lo análogo (<code>creation_time</code>, codificador) y, ante un posible deepfake, se verifica por un canal <em>out-of-band</em>.</p>"
    },
    {
      title: "File system timestamps (MACB)",
      body: "<p>From the $MFT of WS-0142 you extracted these four files in a user's Downloads folder. Analyze what each one suggests. Times are UTC and use the NTFS timestamps (M = modified, A = accessed, C = MFT entry changed, B = born/created).</p>",
      artifact: {
        title: "MFT timestamp extract (UTC)",
        lang: "text",
        content: [
          "FILE A  chk.exe     $STANDARD_INFORMATION B: 2019-03-04 10:00:00.0000000",
          "                    $FILE_NAME            B: 2026-11-26 08:22:11.4521936",
          "FILE B  report.xlsx B: 2026-11-26 08:30:00   M: 2026-09-10 12:00:00",
          "FILE C  notes.txt   B: 2026-11-20 10:00:00   M: 2026-11-26 08:41:09   C: 2026-11-26 08:41:09",
          "FILE D  logo.png    B: 2026-10-01 09:00:00   M: 2026-10-01 09:00:00   A: 2026-11-26 09:05:00"
        ].join("\n")
      },
      task: {
        type: "match",
        stem: "Match each file with the interpretation that its timestamps BEST support.",
        stem_es: "Empareja cada archivo con la interpretación que MEJOR respaldan sus marcas de tiempo.",
        pairs: [
          ["FILE A chk.exe: $SI born 2019 but $FN born 2026-11-26 08:22:11", "Possible timestomping: $STANDARD_INFORMATION altered, $FILE_NAME shows the likely arrival time"],
          ["FILE B report.xlsx: born 2026-11-26, modified 2026-09-10", "Copied or extracted onto this volume: new Born, original Modified kept"],
          ["FILE C notes.txt: modified and MFT changed at 08:41:09", "Content edited after creation, at 08:41:09"],
          ["FILE D logo.png: accessed after unchanged Modified", "Opened or read but not modified (last-access updates can be delayed or disabled)"]
        ],
        hint: "Recuerda: la copia conserva la fecha de modificación, pero crea una nueva fecha de creación; el timestomping suele tocar $SI y no $FN.",
        explanation: "<strong>MACB</strong>: <strong>B</strong> posterior a <strong>M</strong> sugiere copia; <code>$SI</code> ≠ <code>$FN</code> sugiere <strong>timestomping</strong>; <strong>A</strong> = lectura; <strong>M</strong> y <strong>C</strong> = cambio de contenido."
      },
      debrief: "<p>Las marcas se <strong>corroboran</strong> con otras fuentes: <code>$UsnJrnl</code>, Prefetch, event logs y proxy. Aquí, <code>chk.exe</code> con fecha de nacimiento de 2019 en <code>$SI</code> y de hoy en <code>$FN</code> es sospechoso, y coincide con el horario del primer acceso al dominio de descarga (08:22:30 UTC en el proxy). Ojo: la \"última fecha de acceso\" depende de la configuración del sistema y no es una prueba de ejecución; para ejecución, Prefetch y 4688/Sysmon 1.</p>"
    },
    {
      title: "Rebuild the attack timeline",
      body: "<p>You collected events from six sources, each in its own time zone. Normalize them to UTC and place the events in the order they happened.</p>",
      artifact: {
        title: "Events by source (local time and zone as recorded)",
        lang: "text",
        content: [
          "SOURCE              ZONE         LOCAL TIME           EVENT",
          "Mail gateway        CET  (UTC+1) 2026-11-26 09:14:07  Invoice email delivered to the user mailbox",
          "WS-0142 Security    EST  (UTC-5) 2026-11-26 03:21:44  WINWORD.EXE starts powershell.exe",
          "Web proxy           UTC          2026-11-26 08:22:30  First request to cdn-invoice-sync.example",
          "Domain controller   JST  (UTC+9) 2026-11-26 17:40:12  4624 type 3 logon of svc-backup from WS-0142",
          "Edge firewall       PST  (UTC-8) 2026-11-26 00:58:03  Outbound transfer to 198.51.100.200 starts (4 GB)",
          "File server FS-01   UTC          2026-11-26 09:05:51  Mass file rename starts"
        ].join("\n")
      },
      task: {
        type: "order",
        stem: "Place the events in chronological order (earliest first) after normalizing the times to UTC.",
        stem_es: "Ordena los eventos cronológicamente (el más antiguo primero) tras normalizar las horas a UTC.",
        items: [
          "Invoice email delivered to the user mailbox",
          "WINWORD.EXE starts powershell.exe on WS-0142",
          "First proxy request to cdn-invoice-sync.example",
          "svc-backup logs on to the domain controller from WS-0142",
          "Outbound transfer of 4 GB to 198.51.100.200 starts",
          "Mass file rename starts on FS-01"
        ],
        hint: "Pasa todas las horas a UTC antes de comparar: CET −1 h, EST +5 h, JST −9 h, PST +8 h.",
        explanation: "UTC: correo 08:14:07 → Word/PowerShell 08:21:44 → proxy 08:22:30 → DC 08:40:12 → exfiltración 08:58:03 → cifrado 09:05:51. Con horas locales el orden parecía otro."
      },
      debrief: "<p>Historia reconstruida: <strong>acceso inicial</strong> (phishing) → <strong>ejecución</strong> (Office → PowerShell) → <strong>comando y control</strong> → <strong>movimiento lateral</strong> (cuenta de servicio) → <strong>exfiltración</strong> → <strong>impacto</strong>. Sin normalizar, la exfiltración (00:58 PST) parecería anterior al propio correo. Herramientas: <strong>Plaso</strong> (<code>log2timeline</code>/<code>psort</code>) genera la super timeline y <strong>Timesketch</strong> permite revisarla en equipo. Mapea cada paso a ATT&amp;CK y marca los eventos \"ancla\".</p>"
    },
    {
      title: "Verify the integrity of the evidence with hashes",
      body: "<p>Before analyzing the forensic image of WS-0142, you compare the hash recorded at acquisition with those calculated today on the master copy and on your working copy.</p>",
      artifact: {
        title: "Integrity check — image ws0142.E01 (SHA-256)",
        lang: "text",
        content: [
          "Acquisition log    (2026-11-26 14:02 UTC): 0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
          "Master copy        (verified today)       : 0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
          "Working copy       (verified today)       : 0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdee"
        ].join("\n")
      },
      task: {
        type: "single",
        stem: "What should you do NEXT?",
        stem_es: "¿Qué debes hacer A CONTINUACIÓN?",
        choices: [
          "Discard the working copy, create a new one from the verified master, verify its hash and document the discrepancy",
          "Record the working copy's hash as the new reference because the difference is just one character",
          "Continue the analysis on the working copy because it is only a copy and the master is intact",
          "Recalculate the hashes with MD5 because it is faster and a single character would not matter"
        ],
        answer: 0,
        rationale: [
          "El hash de la copia de trabajo no coincide con el de la adquisición: **no es una copia fiel**. La master sí coincide, así que se regenera la copia desde ella y se documenta la discrepancia.",
          "Sobrescribir el hash de referencia destruye la prueba de integridad: cualquier cambio, por pequeño que sea, significa que los datos son distintos (efecto avalancha).",
          "Analizar una copia dañada o alterada puede dar resultados erróneos o no reproducibles.",
          "MD5 tiene colisiones prácticas y una sola diferencia en el hash basta para invalidar la igualdad; el estándar forense es SHA-256."
        ],
        hint: "Un hash que cambia en un solo carácter significa que los datos no son idénticos.",
        explanation: "<strong>Integridad</strong>: la copia debe tener el <strong>mismo hash</strong> que la adquisición. Si no coincide, se descarta, se regenera desde la master verificada y se documenta."
      },
      debrief: "<p>Reglas de oro: trabaja siempre sobre <strong>copias</strong> verificadas y deja la master en solo lectura (con <em>write blocker</em> si es física); calcula el hash en la adquisición y al verificar; anota todo en la cadena de custodia. La causa del desajuste (un fallo de disco, un error de copia, una modificación accidental) debe investigarse y documentarse: es mejor explicarlo que ocultarlo. Un hash demuestra <strong>integridad</strong>, no autenticidad ni origen.</p>"
    },
    {
      title: "Insider threat: which sources to correlate?",
      body: "<p>While reviewing the exfiltration, UEBA also flags a user in the finance team who resigned on 2026-11-20 and is working out the notice period. HR confirms that the employee has not been told about any investigation. Legal has approved a discreet review under the acceptable use policy.</p>",
      artifact: {
        title: "UEBA summary — user m.soto (finance) — last 7 days",
        lang: "text",
        content: [
          "Resignation date:            2026-11-20 (notice period until 2026-12-18)",
          "Source repository downloads: 14 GB in 2 days (baseline: 0.3 GB per week)",
          "Working hours:               new activity at 22:40-01:10 UTC (baseline: 08:00-17:00)",
          "Peer group comparison:       3 standard deviations above the finance team",
          "Case status:                 legal hold requested; HR and Legal informed"
        ].join("\n")
      },
      task: {
        type: "multi",
        stem: "Which of the following data sources should the investigators correlate to assess the case?",
        stem_es: "¿Qué fuentes de datos deben correlacionar los investigadores para evaluar el caso?",
        choices: [
          "DLP and email gateway logs for forwarding to personal addresses and uploads to personal cloud storage",
          "VPN and badge logs to confirm when and from where the user accessed systems after hours",
          "Repository and file server access logs, plus EDR events for USB mass-storage devices",
          "The employee's private social media accounts collected without legal approval",
          "Guest Wi-Fi portal logs for visitors in the headquarters lobby",
          "A confrontation with the employee to ask directly what the files are for"
        ],
        answer: [0, 1, 2],
        rationale: [
          "La **DLP** y el gateway muestran si los datos salen por correo o a la nube personal: la vía de exfiltración más habitual.",
          "VPN y control de accesos físicos confirman **cuándo y desde dónde** se produce la actividad fuera de horario.",
          "Los logs de acceso a datos y los eventos de dispositivos USB del EDR muestran **qué se descargó y se copió**.",
          "Recopilar redes sociales privadas sin aprobación legal puede violar la privacidad y debilitar el caso.",
          "Los visitantes del portal de invitados no guardan relación con la actividad del usuario interno.",
          "Confrontarlo alerta a la persona y puede provocar el borrado de evidencia: la investigación es discreta."
        ],
        hint: "Busca las fuentes que muestran qué datos, cuándo, desde dónde y por qué vía salen, y respeta los límites legales.",
        explanation: "Correlaciona <strong>DLP/correo</strong>, <strong>VPN/acceso físico</strong> y <strong>acceso a datos + USB</strong>, con <strong>legal y RR. HH.</strong>, discreción y evidencia preservada."
      },
      debrief: "<p>Puntos del examen: descarta antes que la cuenta esté <strong>comprometida</strong> (una insider malicioso, negligente o una cuenta robada se ven parecidos al principio), mantén el caso en <em>need-to-know</em>, preserva la evidencia con cadena de custodia antes de cualquier acción laboral y deja que RR. HH. y legal decidan las medidas. La mitigación incluye revisar el <em>offboarding</em>: restricción progresiva de accesos, revocación inmediata de credenciales al salir y recordatorio de las obligaciones de confidencialidad.</p>"
    }
  ],
  takeaways: [
    "Order of volatility: registros/caché → ARP, rutas, procesos y RAM → temporales → disco → logs remotos → configuración → archivo.",
    "La chain of custody documenta cada contacto con la evidencia; un acceso sin registro es un hueco que la debilita.",
    "Antes de comparar eventos, normaliza todas las horas a UTC (zona, horario de verano y clock skew).",
    "En una cabecera de email, el origen está en el Received más bajo; From: se falsifica con facilidad.",
    "Los metadatos (EXIF, ofimática, MACB) son pistas modificables que se corroboran con otras fuentes.",
    "Copia con nuevo Born y Modified antiguo; $SI distinto de $FN sugiere timestomping.",
    "La línea de tiempo cuenta la historia: acceso inicial → ejecución → lateral → exfiltración → impacto.",
    "Un hash distinto significa datos distintos: se descarta la copia, se regenera y se documenta.",
    "En un insider threat: DLP, VPN/acceso físico y logs de datos/USB, con legal y RR. HH. y sin alertar al sospechoso."
  ],
  theory: [
    { label: "Semana 12 — Evidencia: order of volatility y chain of custody", href: "../../semana-12-ops-hunting-ir/teoria.html#evidencia" },
    { label: "Semana 12 — Host analysis y MACB", href: "../../semana-12-ops-hunting-ir/teoria.html#host" },
    { label: "Semana 12 — Cabeceras de email", href: "../../semana-12-ops-hunting-ir/teoria.html#email-header" },
    { label: "Semana 12 — Imágenes: EXIF", href: "../../semana-12-ops-hunting-ir/teoria.html#exif" },
    { label: "Semana 12 — Timeline reconstruction", href: "../../semana-12-ops-hunting-ir/teoria.html#timeline" },
    { label: "Semana 12 — Insider threat", href: "../../semana-12-ops-hunting-ir/teoria.html#insider" }
  ]
});
