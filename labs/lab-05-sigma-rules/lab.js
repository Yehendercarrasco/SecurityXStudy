// labs/lab-05-sigma-rules/lab.js — Lab 05: Detection engineering review (objetivo 4.3)
LabEngine.init({
  id: "lab-05",
  title: "Lab 05 — Detection engineering review",
  subtitle_es: "Revisar reglas Sigma, YARA y Snort, compartir inteligencia y decidir el siguiente paso de una caza",
  objectives: ["4.3"],
  minutes: 50,
  scenario:
    "<p>You are a detection engineer at <strong>Lakeside Medical Group</strong>, a healthcare provider with about 1,200 employees. The threat intelligence team received a report on a fictional invoice-themed phishing campaign that delivers a loader called <strong>INVOICEKIT</strong>. Your team has drafted detection content for it and now you must review it before it goes into production.</p>" +
    "<p>During this review you must: find logic errors in draft rules, match each rule language to the data it inspects, tighten an overly broad rule, understand how the intelligence is shared, prioritize indicators by durability, rate the reliability of a new source and decide what a threat hunter does with a finding.</p>" +
    "<p>All data in this lab is synthetic: domains use <code>example.com</code>/<code>example.net</code>-style names and IPs belong to documentation ranges.</p>",
  scenario_es:
    "<p>Eres ingeniero de detección en Lakeside Medical Group (sanidad, unos 1 200 empleados). Inteligencia de amenazas recibió un informe sobre una campaña ficticia de phishing con facturas que entrega un cargador llamado INVOICEKIT. Tu equipo escribió borradores de reglas y debes revisarlas antes de producción: encontrar errores lógicos, saber qué dato inspecciona cada lenguaje, afinar una regla demasiado amplia, entender cómo se comparte la inteligencia (STIX/TAXII), priorizar indicadores con la Pyramid of Pain, valorar una fuente nueva y decidir el siguiente paso de una búsqueda. Todos los datos son sintéticos.</p>",
  skills: [
    "Leer una regla Sigma y detectar un modifier ausente que causa falsos negativos",
    "Saber qué dato inspecciona cada lenguaje: Sigma, YARA, Snort y RITA",
    "Reducir los falsos positivos de una regla YARA con cadenas únicas y validación contra goodware",
    "Entender por qué una firma Snort sobre HTTP no ve tráfico TLS",
    "Distinguir STIX (formato) de TAXII (transporte)",
    "Ordenar indicadores según la Pyramid of Pain",
    "Valorar una fuente con el Admiralty code",
    "Decidir el siguiente paso de una búsqueda basada en hipótesis"
  ],
  steps: [
    {
      title: "Review the Sigma draft: why does it never fire?",
      body: "<p>A colleague wrote a Sigma rule to catch Office applications launching encoded PowerShell. In the lab, the red team replayed a test event and the rule did not fire. Review the draft and the replay result.</p>",
      artifact: [
        {
          title: "office_encoded_powershell.yml (draft v1)",
          lang: "yaml",
          content: [
            "title: Office Spawning Encoded PowerShell (draft v1)",
            "status: test",
            "description: Office application starts PowerShell with an encoded command",
            "logsource:",
            "    category: process_creation",
            "    product: windows",
            "detection:",
            "    selection_parent:",
            "        ParentImage|endswith:",
            "            - '\\winword.exe'",
            "            - '\\excel.exe'",
            "    selection_child:",
            "        Image|endswith: '\\powershell.exe'",
            "    selection_cli:",
            "        CommandLine: '-enc'",
            "    condition: selection_parent and selection_child and selection_cli",
            "level: high"
          ].join("\n")
        },
        {
          title: "Replay of a synthetic test event (process creation)",
          lang: "text",
          content: [
            "ParentImage : C:\\Program Files\\Microsoft Office\\root\\Office16\\WINWORD.EXE",
            "Image       : C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe",
            "CommandLine : powershell.exe -NoProfile -enc <BASE64-PLACEHOLDER>",
            "",
            "Result: rule did NOT fire"
          ].join("\n")
        }
      ],
      task: {
        type: "single",
        stem: "What is the logic error that makes this rule produce false negatives?",
        stem_es: "¿Cuál es el error lógico que hace que esta regla produzca falsos negativos?",
        choices: [
          "CommandLine has no |contains modifier, so it must equal exactly \"-enc\" and real command lines never match",
          "The condition uses \"and\"; it should use \"or\" so that any one selection triggers the rule",
          "The logsource should be category: network_connection because PowerShell uses the network",
          "level: high prevents the rule from firing until it is lowered to medium"
        ],
        answer: 0,
        rationale: [
          "En Sigma, **sin modificador la comparación es exacta**: la línea de comandos completa tendría que ser literalmente `-enc`. Con `|contains` (y `|windash` para cubrir `/enc`) coincide con `powershell.exe -NoProfile -enc ...`.",
          "Con `or` la regla dispararía con cualquier proceso de Office o con cualquier PowerShell: un aluvión de **falsos positivos**. El `and` es correcto: padre Y hijo Y parámetro.",
          "El comportamiento es una creación de proceso (`process_creation`); cambiar el logsource la dejaría sin los datos que necesita.",
          "`level` solo clasifica la severidad de la alerta; no impide que la regla coincida."
        ],
        hint: "Compara el valor de CommandLine de la regla con la línea de comandos real del evento de prueba.",
        explanation: "Una regla Sigma sin <strong>modifier</strong> compara por igualdad exacta. Un campo largo como <code>CommandLine</code> casi siempre necesita <code>|contains</code>."
      },
      debrief: "<p>Es el fallo clásico de una regla recién escrita: es lógica y legible, pero nunca se ejecutó contra un evento real. Por eso cada regla se <strong>prueba con un evento sintético</strong> antes de desplegarla (detección como código). Revisa siempre tres cosas: <code>logsource</code> (¿existen esos datos?), <strong>modifiers</strong> (¿la comparación es exacta, parcial o por sufijo?) y <code>condition</code> (¿AND/OR correctos?). Un fallo en el último apartado suele dar falsos positivos; uno en los modifiers, falsos negativos.</p>"
    },
    {
      title: "Which data does each rule language inspect?",
      body: "<p>The team will deploy the INVOICEKIT detections in four different places. Before choosing languages, make sure you know what data each engine can actually see.</p>",
      task: {
        type: "match",
        stem: "Match each detection technology to the data source it analyzes.",
        stem_es: "Empareja cada tecnología de detección con el dato que analiza.",
        pairs: [
          ["Sigma", "Log events (for example, Sysmon process creation) in any SIEM"],
          ["YARA", "Files on disk and regions of process memory"],
          ["Snort / Suricata", "Live network packets and flows"],
          ["RITA", "Zeek logs, to find beaconing and long connections"]
        ],
        hint: "Pregúntate qué estás inspeccionando: ¿logs, archivos, paquetes o logs de red resumidos por Zeek?",
        explanation: "<strong>Sigma</strong> = logs; <strong>YARA</strong> = archivos y memoria; <strong>Snort/Suricata</strong> = paquetes; <strong>RITA</strong> = estadística sobre logs de Zeek (beaconing)."
      },
      debrief: "<p>Elegir el lenguaje empieza por la pregunta \"¿qué dato tengo?\". Para INVOICEKIT: la regla Sigma ve que Word lanza PowerShell (Sysmon 1 / 4688); YARA identifica el cargador en un endpoint o en un volcado de memoria; Snort ve el URI del check-in si el tráfico es visible; RITA detecta que un host llama al mismo destino cada cinco minutos aunque vaya cifrado. Son capas complementarias, no alternativas. Y Sigma <strong>no se ejecuta tal cual</strong>: se convierte con un backend a la consulta de tu SIEM.</p>"
    },
    {
      title: "A YARA rule that matches half the file system",
      body: "<p>The first YARA draft for the loader was scanned across the endpoint fleet in a test. It produced thousands of hits. Review the rule and the validation results.</p>",
      artifact: [
        {
          title: "sx_generic_downloader_v1.yar",
          lang: "text",
          content: [
            "rule SX_Generic_Downloader_v1",
            "{",
            "    meta:",
            "        description = \"Example loader rule (draft, too generic)\"",
            "    strings:",
            "        $a = \"http\" ascii nocase",
            "        $b = \"cmd.exe\" ascii nocase",
            "        $c = \"update\" ascii nocase",
            "        $d = \"Global\\\\SXMutex_7731\" ascii wide",
            "    condition:",
            "        uint16(0) == 0x5A4D and any of them",
            "}"
          ].join("\n")
        },
        {
          title: "Validation scan results",
          lang: "text",
          content: [
            "Corpus                         files   matches   strings that hit",
            "Signed vendor binaries (goodware) 4,200    1,913   $a=1,880  $b=640  $c=1,102  $d=0",
            "Known INVOICEKIT samples            35       35   $d=34     $a=35   $b=12   $c=9"
          ].join("\n")
        }
      ],
      task: {
        type: "multi",
        stem: "Which of the following changes BEST improve this rule's precision without losing detection of the family?",
        stem_es: "¿Qué cambios mejoran MEJOR la precisión de esta regla sin perder la detección de la familia?",
        choices: [
          "Base the condition on the unique string $d plus a second specific indicator instead of any of them",
          "Re-run the rule against the goodware corpus and the known-sample set after every change",
          "Remove the uint16(0) == 0x5A4D check so that every file type is inspected",
          "Add nocase and wide to every string to widen the coverage",
          "Replace the rule with the SHA-256 hash of one sample",
          "Disable the rule on all servers"
        ],
        answer: [0, 1],
        rationale: [
          "Las cadenas `$a`, `$b` y `$c` aparecen en miles de programas legítimos; `$d` (el mutex) no aparece en el goodware y está en 34 de 35 muestras. Una condición como `$d or 2 of ($a,$b,$c) y un indicador específico` conserva la detección y elimina el ruido.",
          "La **validación** contra un corpus de goodware (falsos positivos) y contra muestras conocidas (falsos negativos) es lo que demuestra que el cambio mejora la regla.",
          "La cabecera `MZ` ya limita la regla a ejecutables PE; quitarla amplía el alcance y añade ruido.",
          "Hacer las cadenas más permisivas aumenta las coincidencias, justo lo contrario de lo que se busca.",
          "Un hash de una muestra se esquiva cambiando un byte: pierdes la detección de variantes (falsos negativos).",
          "Desactivar la regla quita el síntoma, pero también la detección."
        ],
        hint: "Mira qué cadena no aparece en el goodware y cómo se comprobaría que el cambio no rompe nada.",
        explanation: "Para estrechar una regla: <strong>cadenas únicas y específicas</strong> + <strong>validación contra goodware y contra muestras conocidas</strong>."
      },
      debrief: "<p>La regla \"cualquier cadena\" confía en palabras que cualquier programa contiene. Una regla de familia fiable combina varias características poco comunes (mutex, ruta de la API, bytes de configuración, imphash) con la cabecera del tipo de archivo y un límite razonable de tamaño, y agrupa con paréntesis para que <code>and</code>/<code>or</code> se evalúen como quieres. Mide siempre los dos errores: goodware (falsos positivos) y muestras (falsos negativos).</p>"
    },
    {
      title: "The Snort rule that never alerts",
      body: "<p>The network team deployed a Snort 3 rule for the loader's check-in URI. The sensor is inline at the Internet edge and the rule loaded correctly. The EDR confirms that three workstations ran the loader, but the sensor has produced no alert in seven days. Zeek on the same network produced these log lines.</p>",
      artifact: [
        {
          title: "Snort 3 local rule",
          lang: "text",
          content: [
            "alert http $HOME_NET any -> $EXTERNAL_NET any",
            "(",
            "    msg:\"LOCAL INVOICEKIT loader check-in URI\";",
            "    flow:established,to_server;",
            "    http_method; content:\"POST\";",
            "    http_uri; content:\"/api/v2/checkin\",fast_pattern,nocase;",
            "    classtype:trojan-activity;",
            "    sid:1000001; rev:1;",
            ")"
          ].join("\n")
        },
        {
          title: "Zeek ssl.log excerpt (UTC) — host 10.30.4.21",
          lang: "text",
          content: [
            "ts        id.orig_h   id.resp_h        id.resp_p  version  server_name                 established",
            "08:22:31  10.30.4.21  198.51.100.200   443        TLSv13   cdn-invoice-sync.example    T",
            "08:27:31  10.30.4.21  198.51.100.200   443        TLSv13   cdn-invoice-sync.example    T",
            "08:32:30  10.30.4.21  198.51.100.200   443        TLSv13   cdn-invoice-sync.example    T",
            "08:37:31  10.30.4.21  198.51.100.200   443        TLSv13   cdn-invoice-sync.example    T"
          ].join("\n")
        }
      ],
      task: {
        type: "single",
        stem: "Why does the rule produce no alerts, and what is the BEST way to restore detection?",
        stem_es: "¿Por qué la regla no genera alertas y cuál es la MEJOR forma de recuperar la detección?",
        choices: [
          "The check-in travels inside TLS, so the HTTP URI is not visible; detect on TLS metadata (SNI, JA3/JA4) or decrypt at a proxy, and hunt the five-minute beaconing in Zeek logs",
          "The sid 1000001 is in the local range, which Snort ignores; renumber the rule below 1000000",
          "The action must be changed from alert to drop, because alert rules never fire on inline sensors",
          "Remove flow:established,to_server so the rule also matches packets sent before the handshake completes"
        ],
        answer: 0,
        rationale: [
          "El `ssl.log` muestra TLS 1.3 al puerto 443: el sensor no puede leer `http_uri` dentro del cifrado. Opciones: firma sobre **SNI** o huella **JA3/JA4**, descifrado controlado en un proxy, y estadística de **beaconing** (una conexión cada ~5 minutos) con RITA sobre los logs de Zeek.",
          "Los `sid` locales empiezan en 1000000: es correcto y la regla ya cargó.",
          "`drop` solo cambia lo que ocurre al coincidir; si la regla no ve el URI, tampoco coincide con `drop`.",
          "Quitar `flow` no hace visible un contenido cifrado: solo añadiría falsos positivos."
        ],
        hint: "Fíjate en la versión y el puerto de las conexiones de Zeek. ¿Puede un IDS leer un URI HTTP dentro de TLS?",
        explanation: "Sin descifrado, una firma de contenido no ve dentro de <strong>TLS</strong>: se pasa a <strong>metadatos</strong> (SNI, JA3/JA4, ritmo) o a descifrar de forma controlada."
      },
      debrief: "<p>Este es un falso negativo \"honesto\": la regla está bien escrita pero ciega por diseño. La conclusión de ingeniería de detección no es borrarla, sino <strong>cubrir el mismo comportamiento con otra señal</strong>: SNI/JA4 para el sensor, RITA para el ritmo y la regla Sigma de Office → PowerShell en el endpoint. Si hubiera decodificación TLS en el proxy, la firma original volvería a servir en ese punto.</p>"
    },
    {
      title: "Sharing the indicator: STIX or TAXII?",
      body: "<p>The sector ISAC wants to receive your indicator automatically and publishes a collection you can read. Your TIP engineer shows you two things: the object you will share and the request used to fetch the ISAC's latest data.</p>",
      artifact: [
        {
          title: "Object A (JSON)",
          lang: "json",
          content: [
            "{",
            "  \"type\": \"indicator\",",
            "  \"spec_version\": \"2.1\",",
            "  \"id\": \"indicator--73d8d43c-9b76-4ece-9357-d2bf271f5090\",",
            "  \"created\": \"2026-12-01T09:30:00.000Z\",",
            "  \"modified\": \"2026-12-01T09:30:00.000Z\",",
            "  \"name\": \"INVOICEKIT C2 domain\",",
            "  \"pattern\": \"[domain-name:value = 'cdn-invoice-sync.example']\",",
            "  \"pattern_type\": \"stix\",",
            "  \"valid_from\": \"2026-12-01T09:30:00Z\"",
            "}"
          ].join("\n")
        },
        {
          title: "Request B",
          lang: "bash",
          content: [
            "curl -H \"Accept: application/taxii+json;version=2.1\" \\",
            "  \"https://cti.isac.example/health/collections/6a71c844-cb07-463c-ba24-fc4bf3e8a652/objects/?added_after=2026-11-30T00:00:00Z\""
          ].join("\n")
        }
      ],
      task: {
        type: "single",
        stem: "Which statement correctly describes these two items?",
        stem_es: "¿Qué afirmación describe correctamente estos dos elementos?",
        choices: [
          "Object A is expressed in STIX, the standard format; request B uses TAXII, the HTTPS transport that exchanges STIX objects",
          "Object A is TAXII, the exchange protocol; request B is STIX, the data format",
          "Both are TAXII: TAXII defines the JSON format and the REST API",
          "Both are STIX: STIX defines the format and the transport, and TAXII only authenticates users"
        ],
        answer: 0,
        rationale: [
          "**STIX** describe la inteligencia (el `indicator` con su `pattern`); **TAXII** es la API REST sobre HTTPS (`Accept: application/taxii+json`, `collections/.../objects/`) que mueve esos objetos.",
          "Están invertidos: el JSON con `type: indicator` es STIX y la petición a una collection es TAXII.",
          "TAXII no define el formato de la inteligencia; solo el transporte.",
          "STIX no define el transporte, y TAXII no se limita a autenticar: ofrece descubrimiento, collections y objetos."
        ],
        hint: "Uno es el \"formulario\" y el otro es la \"mensajería\".",
        explanation: "<strong>STIX = formato</strong> (JSON de objetos y relaciones); <strong>TAXII = transporte</strong> (API REST sobre HTTPS con API roots y collections)."
      },
      debrief: "<p>Se pueden separar: un <em>bundle</em> STIX puede enviarse por correo sin TAXII, y TAXII es el canal natural para recibir y publicar STIX de forma automática. Un cliente TAXII 2.1 sigue tres pasos: <strong>discovery</strong>, <strong>collections</strong> y <strong>objects</strong>. Si publicas tu indicador, respeta el <strong>TLP</strong> que te haya fijado quien te lo dio.</p>"
    },
    {
      title: "Prioritize indicators with the Pyramid of Pain",
      body: "<p>The intelligence report lists several indicators for INVOICEKIT. You can only build a limited amount of detection content this sprint and you want it to last, so you rank the indicators by how much it hurts the adversary to change each one.</p>",
      task: {
        type: "order",
        stem: "Place the following indicators in order from the cheapest for the adversary to change (most short-lived) to the most costly to change (most durable).",
        stem_es: "Ordena los indicadores del más barato de cambiar para el adversario (más efímero) al más costoso de cambiar (más duradero).",
        items: [
          "SHA-256 hash of one INVOICEKIT sample",
          "C2 IP address 198.51.100.200",
          "C2 domain cdn-invoice-sync.example",
          "Mutex Global\\SXMutex_7731 and URI path /api/v2/checkin",
          "The builder tool used to generate loader samples",
          "Behavior: an Office application spawns encoded PowerShell and then creates a scheduled task for persistence"
        ],
        hint: "De abajo arriba en la pirámide: hash, IP, dominio, artefactos de red/host, herramientas y TTPs.",
        explanation: "Pyramid of Pain: <strong>hash</strong> (trivial) → <strong>IP</strong> (fácil) → <strong>dominio</strong> (simple) → <strong>artefactos</strong> (molesto) → <strong>herramientas</strong> (desafiante) → <strong>TTPs</strong> (duro)."
      },
      debrief: "<p>Un hash cambia al recompilar; una IP, al contratar otro servidor; un dominio, al registrar otro. Mutex, URIs y user agents obligan a modificar el código; las herramientas, a reconstruirlo; y las TTPs a cambiar la <em>forma de trabajar</em>. Los IoCs bajos no son inútiles (se bloquean rápido y sirven para retro-hunts), pero para una detección duradera hay que subir a <strong>indicators of attack</strong>: aquí, la regla de Office → PowerShell y la persistencia por tarea programada.</p>"
    },
    {
      title: "Rate the reliability of a new intelligence source",
      body: "<p>The TIP receives a bulletin from a sector ISAC to which Lakeside belongs. You must score it with the Admiralty code before it is auto-pushed to the firewall.</p>",
      artifact: {
        title: "Bulletin CTI-2026-0412 (TLP:GREEN)",
        lang: "text",
        content: [
          "Source:    Retail-ISAC member bulletin (Lakeside member since 2021)",
          "Track record: 40 previous bulletins, 38 later confirmed accurate",
          "Published: 2026-12-01 07:45 UTC",
          "",
          "Claim: IP 203.0.113.50 hosts a command-and-control server used by a",
          "       campaign with invoice-themed phishing against the sector.",
          "",
          "Corroboration: none yet from our own telemetry or other feeds.",
          "Consistency: matches the TTPs already seen in other sector reports."
        ].join("\n")
      },
      task: {
        type: "single",
        stem: "Which Admiralty code rating BEST fits this item?",
        stem_es: "¿Qué calificación del Admiralty code encaja MEJOR con este elemento?",
        choices: ["A1", "B2", "C4", "F6"],
        answer: 1,
        rationale: [
          "A1 exige una fuente completamente fiable **y** información confirmada por otras fuentes; aquí no hay corroboración.",
          "**B** = fuente normalmente fiable (38 de 40 boletines acertados) y **2** = información probablemente cierta (coherente con otros informes, aún sin confirmar).",
          "C4 sería una fuente medianamente fiable con información dudosa: infravalora una fuente con buen historial.",
          "F6 se usa cuando no se puede juzgar ni la fuente ni la información; aquí hay historial y contexto."
        ],
        hint: "La letra califica a la fuente (su historial) y el número a la información (cuánto está corroborada).",
        explanation: "El <strong>Admiralty code</strong> valora por separado la <strong>fuente</strong> (A-F) y la <strong>información</strong> (1-6): usually reliable + probably true = <strong>B2</strong>."
      },
      debrief: "<p>Un B2 es accionable, pero con prudencia: lo razonable es <strong>alertar y vigilar</strong> (no bloquear a ciegas de forma permanente) y cualquier coincidencia con tu telemetría sube la información a nivel 1. Considera también <strong>timeliness</strong> (las IPs de C2 caducan: aplica <em>indicator aging</em>) y el <strong>TLP:GREEN</strong>: puedes compartirlo con tu comunidad de pares, no en público.</p>"
    },
    {
      title: "The hunt found something: what happens next?",
      body: "<p>A threat hunter is testing a hypothesis derived from the sector report. This is the result of the stacking query.</p>",
      artifact: {
        title: "Hunt notes — hypothesis-based search",
        lang: "text",
        content: [
          "HYPOTHESIS: an adversary with valid credentials uses scheduled tasks for persistence",
          "            on finance servers (ATT&CK T1053.005).",
          "DATA:       Security event 4698 (scheduled task created), last 30 days, 62 finance servers.",
          "METHOD:     stacking - count hosts per task name and look for the rare ones.",
          "",
          "TaskName                          Hosts  Creator",
          "\\UpdateOrchestrator\\Schedule      62     SYSTEM",
          "\\BackupNightly                     60     svc-backup",
          "\\SXUpdateCheck                      1     svc-backup  (FIN-SRV-17, 2026-11-25 02:14 UTC)",
          "    Action : powershell.exe -WindowStyle Hidden -File C:\\ProgramData\\sx\\chk.ps1",
          "    Runs as: SYSTEM   Trigger: every 5 minutes",
          "    Change ticket: none found"
        ].join("\n")
      },
      task: {
        type: "single",
        stem: "What should the hunter do NEXT?",
        stem_es: "¿Qué debe hacer el cazador A CONTINUACIÓN?",
        choices: [
          "Pivot on the finding to scope the activity (svc-backup logons, process tree, other hosts with the script), preserve evidence and hand the case to incident response",
          "Delete the scheduled task immediately and close the hunt as resolved",
          "Add the task name to a SIEM blocklist and end the hunt",
          "Re-run the same query over the previous 12 months before doing anything else"
        ],
        answer: 0,
        rationale: [
          "Una tarea rara, creada por una cuenta de servicio, que ejecuta un script oculto cada cinco minutos y sin ticket de cambio es un **hallazgo con alta probabilidad**. Se hace **pivoting** para delimitar el alcance, se preserva la evidencia y se pasa a IR (*uncover new patterns* y *inform and enrich*).",
          "Borrarla destruye evidencia, alerta al atacante y no explica cómo llegó ni dónde más está.",
          "Un bloqueo por nombre es trivial de esquivar y no delimita el alcance; además cerrar la caza pierde el contexto.",
          "Ampliar el historial puede servir más tarde, pero no es el siguiente paso con un hallazgo activo en un servidor."
        ],
        hint: "Recuerda el *Threat Hunting Loop*: tras descubrir un patrón sospechoso, ¿qué se hace antes de remediar?",
        explanation: "Un hallazgo real se convierte en <strong>incidente</strong>: pivotar para delimitar, preservar evidencia, coordinar con IR y, después, <strong>automatizar la detección</strong>."
      },
      debrief: "<p>El bucle de caza no termina al encontrar algo: el hallazgo se entrega a IR con la hipótesis, las consultas y la evidencia, y luego alimenta la detección permanente (aquí, una regla Sigma sobre el 4698 con rutas inusuales como <code>C:\\ProgramData</code> y una lista de excepciones documentada). Si la caza no hubiera encontrado nada, también habría valido: documentarías qué revisaste y qué datos faltaban.</p>"
    }
  ],
  takeaways: [
    "En Sigma, sin modifier la comparación es exacta: |contains, |endswith y |windash cambian por completo el resultado.",
    "Prueba cada regla con un evento sintético antes de desplegarla: las reglas \"limpias\" pueden no coincidir nunca.",
    "Sigma = logs, YARA = archivos y memoria, Snort/Suricata = paquetes, RITA = beaconing en logs de Zeek.",
    "Una regla YARA precisa usa cadenas únicas y se valida contra goodware y contra muestras conocidas.",
    "Una firma de contenido no ve dentro de TLS: usa SNI, JA3/JA4, ritmo o descifrado controlado.",
    "STIX es el formato; TAXII es el transporte (API REST sobre HTTPS).",
    "Pyramid of Pain: cuanto más arriba (herramientas, TTPs), más dura la detección.",
    "Admiralty code: la letra califica la fuente, el número la información.",
    "Un hallazgo de caza se pivota, se preserva y se entrega a IR; después se automatiza la detección."
  ],
  theory: [
    { label: "Semana 12 — Threat hunting", href: "../../semana-12-ops-hunting-ir/teoria.html#threat-hunting" },
    { label: "Semana 12 — Fiabilidad de las fuentes", href: "../../semana-12-ops-hunting-ir/teoria.html#fiabilidad" },
    { label: "Semana 12 — STIX y TAXII", href: "../../semana-12-ops-hunting-ir/teoria.html#stix-taxii" },
    { label: "Semana 12 — Lenguajes de reglas", href: "../../semana-12-ops-hunting-ir/teoria.html#reglas" },
    { label: "Semana 12 — Sigma", href: "../../semana-12-ops-hunting-ir/teoria.html#sigma" },
    { label: "Semana 12 — YARA", href: "../../semana-12-ops-hunting-ir/teoria.html#yara" },
    { label: "Semana 12 — Snort y Suricata", href: "../../semana-12-ops-hunting-ir/teoria.html#snort" },
    { label: "Semana 12 — Pyramid of Pain", href: "../../semana-12-ops-hunting-ir/teoria.html#ioa-ttp" }
  ]
});
