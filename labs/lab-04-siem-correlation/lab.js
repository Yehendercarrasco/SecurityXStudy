// labs/lab-04-siem-correlation/lab.js — Lab 04: SOC shift: correlate or drown (objetivo 4.1)
LabEngine.init({
  id: "lab-04",
  title: "Lab 04 — SOC shift: correlate or drown",
  subtitle_es: "Un turno de SOC: confiar en la telemetría, correlacionar, ajustar sin quedarse ciego y priorizar",
  objectives: ["4.1"],
  minutes: 55,
  scenario:
    "<p>You are the SOC engineer on the 06:00 UTC shift at <strong>Meridian Freight</strong>, a logistics company with about 3,000 employees, a Windows domain (<code>MERIDIAN</code>), a Remote Desktop farm published to the internet, a perimeter firewall, a web proxy, a VPN gateway and Microsoft 365. The SIEM receives Windows events through Windows Event Forwarding, network logs through syslog over TLS and cloud logs through APIs.</p>" +
    "<p>The night shift left a short handover note: <em>\"Lots of noise. Something weird with DC02. The firewall dashboard looks too quiet.\"</em></p>" +
    "<p>During this shift you must: verify that the telemetry can be trusted, build and test a correlation rule, tune a noisy detection without creating blind spots, prioritize the alert queue using the official factors, check a behavioral deviation and choose the metrics for the CISO's monthly dashboard.</p>",
  scenario_es:
    "<p>Eres el ingeniero del SOC en el turno de las 06:00 UTC de Meridian Freight (unos 3 000 empleados, dominio Windows, granja RDS publicada en Internet, firewall, proxy, VPN y Microsoft 365). El turno de noche te deja una nota: \"mucho ruido, algo raro con DC02, el panel del firewall está demasiado tranquilo\". Tu misión: comprobar que la telemetría es fiable (silencios, parsers, duplicados), construir y probar una regla de correlación, ajustar una regla ruidosa sin crear puntos ciegos, priorizar la cola con los factores oficiales, evaluar una desviación de comportamiento y elegir las métricas del dashboard del CISO.</p>",
  skills: [
    "Leer un panel de salud de fuentes y distinguir silencios, parsers rotos y duplicados",
    "Deduplicar eventos de Windows por su identidad (Computer + Channel + EventRecordID)",
    "Diseñar y probar una regla de correlación: clave de unión, ventana y secuencia",
    "Ajustar una regla ruidosa sin crear falsos negativos",
    "Priorizar alertas con criticality, impact, asset type, residual risk y data classification",
    "Calcular una desviación respecto a la línea base (z-score)",
    "Elegir métricas de resultado para el dashboard del CISO"
  ],
  steps: [
    {
      title: "Shift start: read the SIEM source health panel",
      body: "<p>Before touching a single alert, you check whether the telemetry itself can be trusted. This is the source health panel at the start of the shift.</p>",
      artifact: {
        title: "SIEM source health — 2026-12-01 06:00 UTC",
        lang: "text",
        content: [
          "SOURCE         COLLECTION     LAST EVENT  EPS 7d avg  EPS now  PARSED %  NOTES",
          "DC01           WEF -> WEC01   05:59:58        41         39      99.8",
          "DC02           WEF -> WEC01   02:13:05        38          0         -     (1)",
          "FW-EDGE-01     syslog/TLS     05:59:59       820        805       3.9     (2)",
          "VPN-GW-01      syslog/TLS     05:59:41        12         11      99.1",
          "PRX-01         agent          05:59:57       230         96      99.6     (3)",
          "WEC01 + WEC02  WEF (HA pair)  05:59:58         -          -         -     (4)",
          "M365-AUDIT     API polling    05:47:12        15         14     100.0     (5)",
          "EDR-CLOUD      API            05:59:30        65         63     100.0",
          "",
          "(1) heartbeat missed since 02:28",
          "(2) firmware upgraded from 9.2 to 10.0 at 01:30",
          "(3) the 7-day average at 06:00 is 101 EPS (night profile)",
          "(4) 4625 event count x2.0 since 2026-11-30 18:00, when WEC02 was added",
          "(5) typical API latency: 10-15 minutes"
        ].join("\n")
      },
      task: {
        type: "multi",
        stem: "Which of the following items require action before you can trust this shift's detections?",
        stem_es: "¿Qué elementos requieren acción antes de poder confiar en las detecciones de este turno?",
        choices: [
          "DC02: no events since 02:13 and missed heartbeats",
          "FW-EDGE-01: only 3.9% of events parsed since the firmware upgrade",
          "WEC01 + WEC02: 4625 counts doubled since the second collector was added",
          "PRX-01: current EPS is lower than the 7-day average",
          "M365-AUDIT: the last event received is 13 minutes old",
          "EDR-CLOUD: EPS slightly below the 7-day average"
        ],
        answer: [0, 1, 2],
        rationale: [
          "Un controlador de dominio callado desde las 02:13 y sin heartbeat es un **non-reporting device** en un activo crítico.",
          "Los eventos llegan (EPS normal), pero casi ninguno se parsea: **parser roto** tras el cambio de firmware; las reglas del firewall no ven nada.",
          "El contador de 4625 se duplicó justo al añadir WEC02: **event duplication** que infla las reglas de umbral.",
          "Comparado con su propio perfil nocturno (101 EPS a esta hora), 96 EPS es normal: el promedio de 7 días mezcla día y noche.",
          "Una latencia de 10-15 minutos es típica de esta API: 13 minutos está dentro de lo esperado (pero las reglas deben tenerlo en cuenta).",
          "Una variación mínima respecto a la media no indica ningún fallo."
        ],
        hint: "Compara cada fuente con lo que es normal para ella (perfil horario, latencia típica de la API), no con un número absoluto.",
        explanation: "Los tres hallazgos son los tres fallos clásicos del pipeline: <strong>non-reporting device</strong>, <strong>event parsing</strong> y <strong>event duplication</strong>."
      },
      debrief: "<p>Un panel de salud útil compara cada fuente con <strong>su propia</strong> línea base: el EPS del proxy a las 06:00 se compara con el de otras madrugadas, no con la media del día. Tres preguntas por fuente: ¿llega (last seen, heartbeat)?, ¿se entiende (% parseado, campos rellenos)?, ¿llega una sola vez (ratio de duplicados)? Si una falla, las alertas de esa fuente no son fiables: ni sus silencios ni sus disparos.</p>"
    },
    {
      title: "The firewall that went quiet",
      body: "<p>The firewall dashboard shows almost no denied connections since 01:30, yet the event volume is normal. You pull a raw event from before and after the upgrade, and the fields the SIEM extracted.</p>",
      artifact: [
        {
          title: "Raw event before the upgrade (one line; wrapped here for readability)",
          lang: "text",
          content: "2026-11-30T23:58:10Z FW-EDGE-01 action=deny src=203.0.113.45 spt=51514\n    dst=10.20.1.15 dpt=445 proto=tcp rule=OUTSIDE_IN"
        },
        {
          title: "Raw event after the upgrade (one line; wrapped here for readability)",
          lang: "text",
          content: "2026-12-01T01:42:31Z FW-EDGE-01 {\"act\":\"deny\",\"source\":{\"ip\":\"203.0.113.45\",\"port\":51514},\n    \"destination\":{\"ip\":\"10.20.1.15\",\"port\":445},\"proto\":\"tcp\",\"policy\":\"OUTSIDE_IN\"}"
        },
        {
          title: "Fields extracted by the SIEM (after the upgrade)",
          lang: "text",
          content: [
            "@timestamp       = 2026-12-01T01:42:33Z   (ingest time: event time could not be parsed)",
            "source.ip        = (empty)",
            "destination.ip   = (empty)",
            "destination.port = (empty)",
            "event.outcome    = (empty)",
            "event.kind       = pipeline_error",
            "event.original   = (raw message stored)"
          ].join("\n")
        }
      ],
      task: {
        type: "single",
        stem: "What is the MOST important consequence of this issue for the SOC?",
        stem_es: "¿Cuál es la consecuencia MÁS importante de este problema para el SOC?",
        choices: [
          "Detections that rely on firewall fields silently stop firing, creating false negatives",
          "The SIEM license will be exceeded because the firewall now sends twice as many events",
          "The firewall is no longer blocking inbound traffic from the internet",
          "The retention period of the firewall index will be shortened automatically"
        ],
        answer: 0,
        rationale: [
          "Con los campos vacíos, toda regla que use `source.ip`, `destination.port` o `event.outcome` deja de coincidir: **false negatives** silenciosos, y además los eventos quedan fechados con la hora de ingesta.",
          "El EPS es el mismo que antes; no hay más volumen.",
          "El firewall sigue bloqueando (`act: deny`); el problema es que el SIEM no entiende el nuevo formato.",
          "La retención no depende del parseo."
        ],
        hint: "El firewall sigue haciendo su trabajo. ¿Quién depende de los campos que ahora están vacíos?",
        explanation: "Un <strong>parser roto</strong> no hace ruido: el volumen es normal y los paneles simplemente se quedan \"tranquilos\"."
      },
      debrief: "<p>Arreglo: actualizar o crear el parser para el formato JSON del firmware 10.0 y, como se guardó el original (<code>event.original</code>), <strong>volver a procesar</strong> los eventos desde las 01:30 si la plataforma lo permite, para recuperar las detecciones perdidas y la hora correcta. Prevención: alertar cuando el % parseado o la tasa de relleno de campos críticos de una fuente caiga por debajo de su normal, y probar los parsers antes de cada cambio de firmware.</p>"
    },
    {
      title: "Duplicates: how many failed logons really happened?",
      body: "<p>Since WEC02 was added for high availability, both collectors forward to the SIEM. This is a raw export of failed logons for one account on the internet-facing Remote Desktop server.</p>",
      artifact: {
        title: "Raw export — EventID 4625 on RDS01, 2026-12-01 (times in UTC)",
        lang: "text",
        content: [
          "Time      Collector  Computer              Channel   EventRecordID  TargetUserName  IpAddress",
          "05:02:10  WEC01      RDS01.meridian.local  Security  88121          lgarcia         203.0.113.45",
          "05:02:10  WEC02      RDS01.meridian.local  Security  88121          lgarcia         203.0.113.45",
          "05:02:12  WEC01      RDS01.meridian.local  Security  88124          lgarcia         203.0.113.45",
          "05:02:12  WEC02      RDS01.meridian.local  Security  88124          lgarcia         203.0.113.45",
          "05:02:13  WEC01      RDS01.meridian.local  Security  88127          lgarcia         203.0.113.45",
          "05:02:14  WEC01      RDS01.meridian.local  Security  88130          lgarcia         203.0.113.45",
          "05:02:14  WEC02      RDS01.meridian.local  Security  88130          lgarcia         203.0.113.45",
          "05:02:16  WEC02      RDS01.meridian.local  Security  88133          lgarcia         203.0.113.45"
        ].join("\n")
      },
      task: {
        type: "input",
        stem: "How many distinct failed logon events does this export contain?",
        stem_es: "¿Cuántos eventos de logon fallido distintos contiene esta exportación?",
        accept: ["5"],
        normalize: "number",
        placeholder: "Número de eventos",
        hint: "Un evento de Windows se identifica por Computer + Channel + EventRecordID. La columna Collector no forma parte de la identidad del evento.",
        explanation: "EventRecordID distintos: 88121, 88124, 88127, 88130 y 88133 → <strong>5</strong>. Las filas con el mismo Computer + Channel + EventRecordID son copias (una por colector). 88127 y 88133 llegaron por un solo colector, pero son eventos reales: no se tocan."
      },
      debrief: "<p>Con duplicados, una regla de \"10 fallos\" se cumple con 5 reales. La solución no es subir el umbral (fallaría el día que un WEC caiga), sino <strong>deduplicar en la ingesta</strong> por la identidad del evento o dejar un solo WEC reenviando al SIEM (activo/pasivo). Ojo con el error contrario: dos 4625 con distinto EventRecordID e idéntico contenido son <strong>dos intentos</strong>, no un duplicado; para el ruido repetitivo se usa <em>aggregation</em> con contador.</p>"
    },
    {
      title: "The domain controller that went silent",
      body: "<p>You look at the last events received from DC02 and at its context.</p>",
      artifact: {
        title: "DC02 — last events received, WEC status and context",
        lang: "text",
        content: [
          "Last events received from DC02 (2026-12-01, UTC)",
          "02:11:52  4624  An account was successfully logged on",
          "                TargetUserName: svc-sql01   LogonType: 10   IpAddress: 10.40.2.31",
          "02:11:52  4672  Special privileges assigned to new logon   SubjectUserName: svc-sql01",
          "02:12:30  4719  System audit policy was changed            SubjectUserName: svc-sql01",
          "02:13:05  1102  The audit log was cleared                  SubjectUserName: svc-sql01",
          "(no further events)",
          "",
          "WEC01 subscription status (summary): DC02 last heartbeat 02:13:40, none since",
          "CMDB: DC02   role=Domain Controller   criticality=Critical   owner=Infrastructure",
          "Change calendar: no approved change for DC02 or svc-sql01 on 2026-11-30 or 2026-12-01"
        ].join("\n")
      },
      task: {
        type: "single",
        stem: "What should you do FIRST?",
        stem_es: "¿Qué debes hacer PRIMERO?",
        choices: [
          "Escalate to incident response as possible defense evasion and investigate DC02 through EDR",
          "Restart WinRM on DC02 and close the ticket when events start arriving again",
          "Create a suppression rule for 1102 events from service accounts on domain controllers",
          "Wait 24 hours to see whether the heartbeat recovers on its own"
        ],
        answer: 0,
        rationale: [
          "Cuenta de servicio con RDP interactivo (tipo 10) y privilegios → cambio de la auditoría (4719) → borrado del log (1102) → silencio, sin cambio aprobado, en un activo **crítico**: es evasión de defensas. Se escala y se investiga por un canal independiente (EDR, otros DC, red), preservando evidencia.",
          "Reiniciar WinRM arregla el síntoma y no responde quién y por qué; además puede alertar al atacante y destruir contexto.",
          "Suprimir 1102 crearía un punto ciego permanente ante la técnica que está ocurriendo.",
          "Esperar en un DC que acaba de borrar su log da tiempo al atacante para persistir o moverse."
        ],
        hint: "Mira qué ocurrió justo antes del silencio y quién lo hizo.",
        explanation: "El silencio de un activo crítico <strong>precedido de 4719 y 1102</strong> no es una avería: es un posible <strong>log tampering</strong>."
      },
      debrief: "<p>MITRE ATT&amp;CK lo describe como <em>Indicator Removal: Clear Windows Event Logs</em> (T1070.001) y <em>Impair Defenses</em> (T1562). NIST SP 800-53 AU-5 pide alertar a personal definido cuando falla el registro de auditoría: este panel de salud es ese control. Fíjate también en el 4624 tipo 10 de <code>svc-sql01</code>: una cuenta de servicio con logon interactivo por RDP ya es una desviación grave de su línea base. Siguientes pasos de IR: contener la cuenta (deshabilitar/rotar credenciales), revisar la estación 10.40.2.31 y buscar actividad de esa cuenta en otros DC.</p>"
    },
    {
      title: "Build the correlation rule: order the logic",
      body: "<p>The night shift also saw a burst of failed logons followed by a success on the RDS farm. You turn this pattern into a correlation rule: <em>N failed logons + one success + a country never seen for that user</em>.</p>",
      task: {
        type: "order",
        stem: "Place the rule's processing steps in the correct order.",
        stem_es: "Ordena los pasos de procesamiento de la regla.",
        items: [
          "Select Windows logon events (4625/4624) and VPN authentications from the last 30 minutes",
          "Normalize identities so that MERIDIAN\\LGarcia, lgarcia@meridianfreight.example and lgarcia match",
          "Group the events by user.name in a 15-minute sliding window",
          "Require 10 or more failures followed by a success (a sequence, not just counts)",
          "Enrich the success with geo-IP and compare it with the user's usual countries",
          "Assign priority from asset and identity context and create the alert with the evidence"
        ],
        hint: "No puedes agrupar por usuario si antes no unificaste cómo se escribe el usuario en cada fuente.",
        explanation: "Alcance → normalizar identidad → agrupar por la <strong>join key</strong> en una ventana deslizante → condición de <strong>secuencia</strong> → enriquecer → priorizar y alertar con la evidencia."
      },
      debrief: "<p>Tres decisiones definen la regla: la <strong>clave de unión</strong> (aquí el usuario normalizado), la <strong>ventana</strong> (deslizante, para no partir un ataque entre dos bloques fijos) y la <strong>condición</strong> (secuencia fallos → éxito, no solo recuentos). El enriquecimiento geo-IP llega después de reducir los candidatos: es más barato enriquecer 3 eventos que 300 000. Recuerda también el <em>lookback</em>: debe cubrir la latencia de ingesta de la fuente más lenta (aquí, la VPN y M365).</p>"
    },
    {
      title: "Run the rule against the night's data",
      body: "<p>You run the new rule against the normalized and deduplicated authentication data.</p>",
      artifact: {
        title: "Authentication summary per user (05:00-05:30 UTC, normalized, deduplicated)",
        lang: "text",
        content: [
          "user.name  window (UTC)  failures  success at  success source  geo-IP  usual  notes",
          "lgarcia    05:02-05:17   12        05:11       203.0.113.45    NL      ES",
          "mtorres    05:05-05:20   15        -           -               -       ES     (1)",
          "pnavarro   05:10-05:25    3        05:12       10.40.2.31      ES      ES",
          "rcastro    05:03-05:18   11        05:03       10.40.7.18      ES      ES     (2)",
          "",
          "(1) 4740 \"A user account was locked out\" at 05:09",
          "(2) the success happened BEFORE the failures"
        ].join("\n")
      },
      task: {
        type: "single",
        stem: "Which user or users should the rule from the previous step alert on?",
        stem_es: "¿Sobre qué usuario o usuarios debe alertar la regla del paso anterior?",
        choices: ["lgarcia only", "lgarcia and mtorres", "lgarcia and rcastro", "All four users"],
        answer: 0,
        rationale: [
          "Solo `lgarcia` cumple todo: 12 fallos (≥ 10), **después** un éxito, y desde un país nunca visto para ella (NL frente a ES).",
          "`mtorres` no tiene ningún éxito: acabó bloqueado (4740). Merece revisión en otra regla de bloqueos, pero no cumple esta.",
          "`rcastro` tuvo el éxito **antes** de los fallos y desde su país habitual: la secuencia no se cumple (probablemente un servicio con una contraseña vieja).",
          "`pnavarro` está por debajo del umbral y en su país habitual; `mtorres` y `rcastro` tampoco cumplen la secuencia."
        ],
        hint: "Comprueba las tres condiciones por separado: umbral, orden (fallos y después éxito) y país nuevo.",
        explanation: "Una regla de secuencia evalúa el <strong>orden</strong>, no solo los recuentos: es lo que separa un ataque de un usuario con una contraseña guardada vieja."
      },
      debrief: "<p>El caso de <code>lgarcia</code> es un <strong>true positive</strong> de manual: fuerza bruta contra RDP expuesto, éxito desde una IP de hosting en otro país. Respuesta: revocar sesiones, restablecer la contraseña, revisar lo hecho en la sesión (4672, 4688) y cuestionar por qué RDS01 acepta RDP directo desde Internet. El bloqueo de <code>mtorres</code> y el patrón de <code>rcastro</code> son señales menores que pueden sumar riesgo (RBA) sin despertar a nadie a las 5 de la mañana.</p>"
    },
    {
      title: "Password spraying slips through",
      body: "<p>Later in the shift, another pattern appears. Your per-user rule did not fire for any of these accounts.</p>",
      artifact: {
        title: "Failed authentications grouped by source IP (05:30-05:55 UTC, deduplicated)",
        lang: "text",
        content: [
          "source.ip      distinct users  failures  max per user  successes",
          "203.0.113.88   140             152       2             2 (ahernandez 05:51, bsoto 05:54)",
          "198.51.100.23  1               3         3             1 (svc-scan: approved scanner)",
          "10.40.2.31     4               5         2             4"
        ].join("\n")
      },
      task: {
        type: "single",
        stem: "Which modification BEST detects the activity from 203.0.113.88 in the future?",
        stem_es: "¿Qué modificación detecta MEJOR en el futuro la actividad de 203.0.113.88?",
        choices: [
          "Lower the per-user threshold to 2 failures in 15 minutes",
          "Add a rule that groups failures by source IP, counts distinct users and raises priority if a success follows",
          "Block 203.0.113.88 at the firewall and keep the current rule unchanged",
          "Increase the account lockout threshold so that users are not locked out"
        ],
        answer: 1,
        rationale: [
          "Con 2 fallos por usuario dispararía con cualquier despiste humano: un aluvión de falsos positivos.",
          "Es **password spraying** (T1110.003): pocas contraseñas contra muchas cuentas. La clave correcta es la **IP de origen** (o ASN), contando usuarios distintos; el éxito posterior lo convierte en prioridad alta.",
          "Bloquear la IP es contención puntual; el atacante cambiará de IP y la regla seguirá ciega ante la técnica.",
          "El bloqueo de cuentas no es una detección y el atacante ya se mantiene por debajo de él."
        ],
        hint: "¿Qué tienen en común los 152 fallos? No es el usuario.",
        explanation: "Cambiar la <strong>join key</strong> de usuario a IP de origen convierte 140 eventos \"inocentes\" en un patrón evidente."
      },
      debrief: "<p>Acciones inmediatas: tratar <code>ahernandez</code> y <code>bsoto</code> como cuentas comprometidas (revocar sesiones, restablecer contraseñas, revisar MFA). El escáner aprobado <code>198.51.100.23</code> es un buen ejemplo de excepción <strong>estrecha</strong>: se excluye esa IP con esa cuenta de servicio y durante su ventana de escaneo, no \"todas las IP de escáneres\".</p>"
    },
    {
      title: "Tune a noisy rule without going blind",
      body: "<p>The queue is drowning in alerts from one rule. You review its last 7 days.</p>",
      artifact: {
        title: "Rule \"Encoded PowerShell command line\" — last 7 days",
        lang: "text",
        content: [
          "Total alerts: 2,660",
          "Confirmed true positives: 1 (2026-11-03, parent winword.exe, host FIN-LT-112)",
          "",
          "Breakdown by parent process:",
          "  2,581  C:\\Program Files\\AcmeMgmt\\agent.exe",
          "         signer: AcmeMgmt Inc.   hosts: SRV-* (412 managed servers)",
          "         command line SHA-256: 9f2c...e71a (identical in every alert)",
          "     52  C:\\Windows\\System32\\cmd.exe (various hosts)",
          "     27  other parents (explorer.exe, wscript.exe, winword.exe)"
        ].join("\n")
      },
      task: {
        type: "multi",
        stem: "Which of the following actions BEST reduce false positives without creating false negatives?",
        stem_es: "¿Qué acciones reducen MEJOR los falsos positivos sin crear falsos negativos?",
        choices: [
          "Add an exception matching the agent's path, signer, SRV-* group and command hash, with an owner and expiry",
          "Exclude powershell.exe from the rule on all servers",
          "Disable the rule until the vendor changes the agent's behavior",
          "After tuning, replay encoded commands launched from winword.exe and cmd.exe on a test host",
          "Raise the threshold so the rule alerts only above 500 events per day per host",
          "Change the rule's severity to informational on all hosts"
        ],
        answer: [0, 3],
        rationale: [
          "Una excepción **estrecha** (varios atributos a la vez), documentada y con caducidad elimina el 97 % del ruido sin abrir un hueco para otros procesos padre.",
          "Excluir `powershell.exe` en servidores deja ciega la regla en todos ellos.",
          "Desactivar la regla elimina también la detección que encontró el ataque real de noviembre.",
          "La **validación** demuestra que la regla ajustada sigue detectando el comportamiento malicioso desde otros procesos padre: así sabes que no creaste un *false negative*.",
          "Un umbral de 500 al día por host haría invisible un ataque real de un solo comando.",
          "El ruido sigue en la cola y las alertas reales quedan enterradas entre las informativas."
        ],
        hint: "Busca la opción que reduce el ruido con precisión quirúrgica y la que demuestra que no rompiste nada.",
        explanation: "<strong>Tuning</strong> = excepción estrecha y documentada + <strong>validación</strong> con comportamiento malicioso simulado."
      },
      debrief: "<p>Fíjate en la jerarquía de opciones del examen: desactivar o excluir globalmente (crea FN), subir umbrales a ojo (cambia FP por FN), bajar la severidad (esconde el ruido) frente a <strong>añadir contexto</strong> y <strong>validar</strong>. Las excepciones deben tener dueño, ticket y fecha de caducidad: una supresión \"temporal\" olvidada es una de las causas típicas de <em>alert failure</em>.</p>"
    },
    {
      title: "Prioritize the queue with the official factors",
      body: "<p>Four alerts are waiting. Apply the official prioritization factors: criticality, impact, asset type, residual risk and data classification.</p>",
      artifact: {
        title: "Alert queue — 06:35 UTC",
        lang: "text",
        content: [
          "A-1  Mass file renames (ransomware behavior) on FS01",
          "     context: finance file server · Confidential data · EDR could not stop the process",
          "",
          "A-2  Exploit attempt for a KEV-listed CVE against VPN-GW-01",
          "     context: internet-facing · still unpatched · the IPS blocked this attempt",
          "",
          "A-3  Impossible travel for jdiaz (Madrid -> Singapore in 1 h)",
          "     context: standard user · MFA satisfied · no access to sensitive data",
          "",
          "A-4  Malware detected and quarantined (1116 + 1117) on KIOSK-03",
          "     context: lobby kiosk in an isolated guest VLAN · quarantine confirmed"
        ].join("\n")
      },
      task: {
        type: "match",
        stem: "Match each alert to the priority it should receive.",
        stem_es: "Asigna a cada alerta la prioridad que le corresponde.",
        pairs: [
          ["A-1 ransomware behavior on FS01", "P1: respond immediately"],
          ["A-2 KEV exploit attempt on VPN-GW-01", "P2: handle within this shift"],
          ["A-3 impossible travel for jdiaz", "P3: normal queue"],
          ["A-4 quarantined malware on KIOSK-03", "P4: periodic review"]
        ],
        hint: "Para cada alerta pregúntate: ¿qué activo es?, ¿qué datos hay?, ¿algún control ya contuvo la amenaza?",
        explanation: "A-1: activo crítico + datos Confidential + riesgo residual alto → <strong>P1</strong>. A-2: expuesto a Internet y sin parche, pero el IPS contuvo este intento → <strong>P2</strong>. A-3: usuario estándar sin datos sensibles → <strong>P3</strong>. A-4: activo de baja criticidad, aislado y con cuarentena confirmada (riesgo residual bajo) → <strong>P4</strong>."
      },
      debrief: "<p>La severidad que asigna el producto no conoce tu negocio. Combina la matriz severidad × criticidad con modificadores: <strong>data classification</strong> sube, <strong>residual risk</strong> bajo baja, y el <strong>asset type</strong> fija suelos (una VPN expuesta o un DC no bajan de P2). A-2 no puede esperar a mañana: el siguiente intento puede no ser bloqueado, así que también es una petición urgente de parche o mitigación.</p>"
    },
    {
      title: "Malware alert: detected is not remediated",
      body: "<p>A new alert arrives from a second file server.</p>",
      artifact: {
        title: "Microsoft-Windows-Windows Defender/Operational — FS02.meridian.local, 2026-12-01 (UTC)",
        lang: "text",
        content: [
          "06:41:07  1116  The antimalware platform detected malware or other potentially",
          "                unwanted software.",
          "                Name: Ransom:Win32/ExampleLocker.A   Severity: Severe",
          "                Path: D:\\Shares\\Ops\\route_update.exe   User: MERIDIAN\\ops.kiosk",
          "06:41:09  1118  The antimalware platform attempted to perform an action to protect",
          "                your system from malware or other potentially unwanted software,",
          "                but the action failed.",
          "",
          "EDR prevalence of SHA-256 3b7d...91c0:",
          "  OPS-LT-044 (first seen 06:12), OPS-LT-051, FS01, FS02"
        ].join("\n")
      },
      task: {
        type: "single",
        stem: "What should you do NEXT?",
        stem_es: "¿Qué debes hacer A CONTINUACIÓN?",
        choices: [
          "Close the alert, because the antivirus detected the threat",
          "Isolate the affected hosts with EDR, scope the hash from the first-seen host and preserve evidence",
          "Schedule a full antivirus scan of FS02 during tonight's maintenance window",
          "Delete route_update.exe from the share manually and return FS02 to production"
        ],
        answer: 1,
        rationale: [
          "El 1118 dice que la acción **falló**: detectar no es remediar.",
          "1116 + 1118 = **no remediado**; el mismo hash en cuatro equipos y su relación con A-1 indican una campaña en curso. Contener (aislar), determinar el alcance desde el primer equipo visto (OPS-LT-044, 06:12) y preservar evidencia.",
          "Esperar a la noche deja activo un ransomware que ya se propaga.",
          "Borrar un fichero a mano no contiene nada, destruye evidencia y no explica cómo llegó ni dónde más está."
        ],
        hint: "Lee la acción del antivirus en el segundo evento, y mira en cuántos equipos está el mismo hash.",
        explanation: "En las alertas de malware lee la <strong>acción</strong>: 1117 = acción tomada (salvo <em>Allow</em>); 1118/1119 = <strong>no remediado</strong>."
      },
      debrief: "<p>Este evento se correlaciona con A-1 (FS01): mismo hash, misma familia. Ya no son dos alertas sino <strong>un caso</strong> de ransomware en propagación, que se escala a respuesta a incidentes. El \"paciente cero\" probable es OPS-LT-044, y la cuenta <code>ops.kiosk</code> merece revisión: ¿por qué una cuenta de quiosco escribe en un recurso compartido de operaciones?</p>"
    },
    {
      title: "Baseline check: how unusual is it?",
      body: "<p>UEBA raises a deviation for <code>ahernandez</code>, one of the accounts that the password spraying attack logged into at 05:51.</p>",
      artifact: {
        title: "UEBA — user ahernandez — SharePoint / OneDrive downloads (weekdays, 30-day baseline)",
        lang: "text",
        content: [
          "baseline mean (mu):            2.1 GB per day",
          "standard deviation (sigma):    0.4 GB",
          "peer group (Finance) mean:     2.4 GB per day",
          "today (until 07:30 UTC):       6.5 GB",
          "destination device:            unmanaged, first seen today"
        ].join("\n")
      },
      task: {
        type: "input",
        stem: "What is today's z-score for this user's download volume? Round to the nearest whole number.",
        stem_es: "¿Cuál es el z-score de hoy para el volumen de descargas de este usuario? Redondea al entero más cercano.",
        accept: ["11"],
        normalize: "number",
        placeholder: "z-score",
        hint: "z = (valor − media) / desviación típica.",
        explanation: "z = (6,5 − 2,1) / 0,4 = 4,4 / 0,4 = <strong>11</strong>: once desviaciones típicas por encima de su normalidad, y eso que el día no ha terminado."
      },
      debrief: "<p>La desviación es significativa por <strong>magnitud</strong> (z = 11), por <strong>rareza</strong> (dispositivo no gestionado visto por primera vez) y por <strong>contexto</strong> (cuenta comprometida por password spraying hace dos horas): las señales convergen. Prioridad alta: revocar sesiones y tokens, bloquear el dispositivo, comprobar la clasificación de lo descargado (DLP) y avisar a respuesta a incidentes. Una línea base por sí sola no prueba nada; combinada con el resto del turno, cuenta una historia.</p>"
    },
    {
      title: "Metrics for the CISO's monthly dashboard",
      body: "<p>The SOC manager asks you to choose the widgets for the CISO's monthly dashboard. The CISO uses it to decide where to invest.</p>",
      artifact: {
        title: "Draft widget list",
        lang: "text",
        content: [
          "[1] Total events ingested per day (2.3 billion)",
          "[2] MTTD and MTTR (respond) per month, with a 6-month trend",
          "[3] Number of firewall denies per day",
          "[4] Percentage of critical log sources reporting and parsing correctly",
          "[5] Alerts closed per analyst per shift",
          "[6] Detection coverage of prioritized MITRE ATT&CK techniques",
          "    and false positive rate of the top 10 rules"
        ].join("\n")
      },
      task: {
        type: "multi",
        stem: "Which of the following widgets BEST support the CISO's decisions?",
        stem_es: "¿Qué widgets apoyan MEJOR las decisiones del CISO?",
        choices: [
          "[1] Total events ingested per day",
          "[2] MTTD and MTTR per month with a 6-month trend",
          "[3] Number of firewall denies per day",
          "[4] Percentage of critical log sources reporting and parsing correctly",
          "[5] Alerts closed per analyst per shift",
          "[6] ATT&CK detection coverage and false positive rate of the top rules"
        ],
        answer: [1, 3, 5],
        rationale: [
          "Métrica de volumen (vanidad): sube con un duplicado y baja con una fuente caída; no informa ninguna decisión.",
          "Métricas de **resultado** con tendencia: ¿detectamos y respondemos más rápido?",
          "Ruido de Internet: no dice nada sobre el riesgo ni sobre la eficacia del SOC.",
          "**Salud de la visibilidad**: hoy habría mostrado DC02 y FW-EDGE-01; si las fuentes críticas fallan, todo lo demás es ciego.",
          "Productividad interna y, convertida en objetivo, incentiva cerrar alertas sin investigar.",
          "**Calidad y cobertura** de las detecciones: dónde hay huecos y qué reglas consumen el tiempo del equipo."
        ],
        hint: "Elige lo que mide resultados y capacidad de detección, no actividad.",
        explanation: "Para el CISO: <strong>MTTD/MTTR con tendencia</strong>, <strong>salud de las fuentes críticas</strong> y <strong>cobertura/calidad de las detecciones</strong>. El resto es detalle operativo o vanidad."
      },
      debrief: "<p>Cada audiencia, su dashboard: el analista necesita la cola, la salud de las fuentes y los SLA en tiempo real; el CISO, tendencias y cobertura para decidir inversiones; la junta, pocos indicadores de riesgo frente al apetito. Recuerda definir siempre qué significa la R de MTTR (respond, recover o remediate) y reportar también la mediana cuando un incidente extremo arrastra la media.</p>"
    },
    {
      title: "Validate the fixes before you hand over",
      body: "<p>Engineering has deployed the new firewall parser and deduplication for the WEC pair. Before handing over the shift, you must prove that the changes did not create new blind spots.</p>",
      task: {
        type: "single",
        stem: "Which validation BEST demonstrates that detections work again and no new false negatives were introduced?",
        stem_es: "¿Qué validación demuestra MEJOR que las detecciones vuelven a funcionar y que no se introdujeron nuevos falsos negativos?",
        choices: [
          "Confirm that the firewall's EPS returned to its 7-day average",
          "Replay known-bad sample events through the pipeline and confirm fields are populated and the rules fire",
          "Ask the night shift whether the dashboards look normal again",
          "Check that SIEM license usage dropped after deduplication"
        ],
        answer: 1,
        rationale: [
          "El EPS nunca cambió: el problema era el parseo, así que el volumen no prueba nada.",
          "Reproducir eventos maliciosos de muestra (escaneo de puertos, fuerza bruta) prueba el camino completo: parseo, campos, deduplicación y disparo de las reglas. Es la idea de los eventos sintéticos y de la detección como código.",
          "\"Parece normal\" es justo lo que se decía cuando el firewall estaba roto.",
          "Menos licencia confirma que se eliminaron copias, pero no que las reglas detecten."
        ],
        hint: "La única prueba de que una alarma funciona es hacerla sonar.",
        explanation: "Valida el <strong>camino completo</strong> con eventos maliciosos conocidos: un panel de volumen o de licencia no prueba que una detección funcione."
      },
      debrief: "<p>Deja la validación automatizada: un evento sintético diario por regla crítica que debe generar una alerta de prueba, y alertas de salud sobre % parseado, ratio de duplicados y fuentes silenciosas. Así, la próxima nota de traspaso no dirá \"el panel está demasiado tranquilo\": lo dirá el propio SIEM.</p>"
    }
  ],
  takeaways: [
    "Antes de confiar en una alerta, confía en la telemetría: last seen y heartbeat, % parseado y ratio de duplicados por fuente.",
    "Un parser roto y un dispositivo callado producen el mismo síntoma (silencio), pero el parser roto mantiene el volumen.",
    "Deduplica por la identidad del evento (Computer + Channel + EventRecordID), nunca por contenido parecido ni subiendo umbrales.",
    "En correlación mandan la clave de unión, la ventana y el orden: por usuario ves fuerza bruta; por IP de origen, password spraying.",
    "Tuning = excepción estrecha, documentada y con caducidad + validación con comportamiento malicioso simulado.",
    "Prioriza con criticality, impact, asset type, residual risk y data classification, no con la severidad del fabricante.",
    "Defender 1116 + 1118/1119 = no remediado: contén y determina el alcance.",
    "Una desviación es significativa por magnitud, rareza y contexto a la vez; el z-score es solo la primera pieza.",
    "Dashboards por audiencia y métricas de resultado (MTTD/MTTR, salud de fuentes, cobertura), no de vanidad."
  ],
  theory: [
    { label: "Semana 11 — El SIEM de punta a punta", href: "../../semana-11-ops-siem/teoria.html#pipeline" },
    { label: "Semana 11 — Correlación", href: "../../semana-11-ops-siem/teoria.html#correlacion" },
    { label: "Semana 11 — Líneas base y UEBA", href: "../../semana-11-ops-siem/teoria.html#baselines" },
    { label: "Semana 11 — Tuning sin quedarte ciego", href: "../../semana-11-ops-siem/teoria.html#fp-fn" },
    { label: "Semana 11 — Factores de priorización", href: "../../semana-11-ops-siem/teoria.html#priorizacion" },
    { label: "Semana 11 — Reporting y métricas", href: "../../semana-11-ops-siem/teoria.html#reporting" }
  ]
});
