// scripts/banks/w12.mjs — Semana 12: 4.3 (threat hunting & threat intelligence) y 4.4 (incident response analysis)
// 38 preguntas: 19 × 4.3 + 19 × 4.4. Escenarios en inglés; stem_es, rationale y explanation en español.
const T = "semana-12-ops-hunting-ir/teoria.html#";

export default [
  /* =========================================================== 4.3 */
  {
    id: "4.3-01",
    obj: "4.3",
    type: "single",
    diff: 1,
    stem: "A regional bank's SOC has not received any alerts related to a threat actor that, according to a recent FS-ISAC report, uses valid VPN accounts and remote service creation to move laterally inside financial institutions. The CISO wants to know whether the actor is already present in the environment. Which of the following should the security team do FIRST?",
    stem_es: "El SOC de un banco regional no ha recibido alertas relacionadas con un actor que, según un informe reciente del FS-ISAC, usa cuentas VPN válidas y la creación de servicios remotos para moverse lateralmente dentro de entidades financieras. El CISO quiere saber si el actor ya está presente en el entorno. ¿Qué debe hacer PRIMERO el equipo de seguridad?",
    choices: [
      "Run an authenticated vulnerability scan against all VPN concentrators",
      "Conduct a hypothesis-based threat hunt using the TTPs described in the report",
      "Lower the alert thresholds of all SIEM correlation rules",
      "Schedule an external penetration test of the remote access infrastructure"
    ],
    answer: 1,
    rationale: [
      "Un escaneo de vulnerabilidades busca debilidades explotables, no si el adversario ya está dentro: no responde a la pregunta del CISO.",
      "El **threat hunting** basado en hipótesis parte justo de TTPs conocidas (cuentas VPN válidas + creación de servicios remotos) y busca su rastro en los datos sin esperar a una alerta.",
      "Bajar los umbrales en bloque solo genera ruido y falsos positivos; si las reglas no cubren esas TTPs, seguirán sin verlas.",
      "Un pentest mide por dónde podría entrar alguien, no si un actor concreto ya está presente, y no se apoya en las TTPs del informe."
    ],
    explanation: "Pistas: *no alerts* + *report describes TTPs* + *whether the actor is already present* → **hypothesis-based threat hunt**. El hunting es proactivo y parte de *assume breach*.",
    ref: T + "threat-hunting",
    tags: ["threat-hunting", "isac", "hypothesis"]
  },
  {
    id: "4.3-02",
    obj: "4.3",
    type: "single",
    diff: 2,
    stem: "A threat hunter is preparing a hunt after reading intelligence about an adversary that steals credentials from LSASS memory on workstations. Which of the following is the BEST hypothesis to start the hunt?",
    stem_es: "Un threat hunter prepara un hunt tras leer inteligencia sobre un adversario que roba credenciales de la memoria de LSASS en estaciones de trabajo. ¿Cuál es la MEJOR hipótesis para empezar el hunt?",
    choices: [
      "Attackers might be somewhere in the network, so all available logs should be reviewed",
      "The antivirus has probably missed malware, so every endpoint should be rescanned tonight",
      "A non-system process opened lsass.exe to read its memory on finance workstations",
      "The adversary prefers to target financial organizations located in our region"
    ],
    answer: 2,
    rationale: [
      "No es una hipótesis: no es comprobable ni dice qué buscar, dónde ni en qué datos. Es 'navegar por los logs'.",
      "Es una reacción genérica que repite la tecnología que ya pudo fallar; no plantea una TTP comprobable.",
      "Es concreta y **comprobable**: define el comportamiento (lectura de la memoria de LSASS, `T1003.001`), el alcance (estaciones de finanzas) y permite elegir los datos (Sysmon Event ID 10, EDR).",
      "Es inteligencia estratégica útil para priorizar, pero no indica qué comportamiento buscar en la telemetría."
    ],
    explanation: "Una buena hipótesis de hunting es **testable**: comportamiento + alcance + fuente de datos, algo que la telemetría pueda confirmar o refutar.",
    ref: T + "threat-hunting",
    tags: ["threat-hunting", "hypothesis", "lsass"]
  },
  {
    id: "4.3-03",
    obj: "4.3",
    type: "single",
    diff: 2,
    stem: "A healthcare provider wants to measure whether its EDR and SIEM would detect the specific techniques used by a ransomware group that the Health-ISAC has profiled. The test must follow the group's documented behavior step by step and involve the SOC in real time. Which of the following BEST meets this requirement?",
    stem_es: "Un proveedor sanitario quiere medir si su EDR y su SIEM detectarían las técnicas concretas de un grupo de ransomware perfilado por el Health-ISAC. La prueba debe seguir paso a paso el comportamiento documentado del grupo e implicar al SOC en tiempo real. ¿Qué opción cumple MEJOR este requisito?",
    choices: [
      "A purple team adversary emulation engagement based on the group's ATT&CK techniques",
      "A black-box penetration test of the internet-facing perimeter",
      "A tabletop exercise with executives and legal counsel built around a ransomware scenario",
      "A credentialed vulnerability scan of all servers and workstations"
    ],
    answer: 0,
    rationale: [
      "La **adversary emulation** reproduce las TTPs documentadas de ese grupo (plan basado en ATT&CK) y, en formato purple team, el SOC ve en tiempo real qué detecta y qué no.",
      "Un pentest de caja negra busca cualquier forma de entrar por el perímetro; no sigue el comportamiento de un grupo concreto ni mide la detección interna.",
      "Un tabletop valida decisiones y comunicación, pero no ejecuta técnicas reales contra el EDR y el SIEM.",
      "Un escaneo autenticado encuentra vulnerabilidades; no mide si las técnicas del grupo generan alertas."
    ],
    explanation: "Pistas: *specific techniques of a profiled group* + *step by step* + *SOC in real time* → **adversary emulation** (purple team), una fuente de inteligencia interna que revela los *detection gaps*.",
    ref: T + "adversary-emulation",
    tags: ["adversary-emulation", "purple-team", "att&ck"]
  },
  {
    id: "4.3-04",
    obj: "4.3",
    type: "single",
    diff: 2,
    stem: "After a breach at a peer company, a security architect wants an early warning if an intruder harvests credentials from internal scripts and tries to reuse them. The solution must generate almost no false positives and must not expose production systems. Which of the following is the BEST approach?",
    stem_es: "Tras una brecha en una empresa del sector, un arquitecto de seguridad quiere una alerta temprana si un intruso recolecta credenciales de scripts internos e intenta reutilizarlas. La solución debe generar casi ningún falso positivo y no exponer sistemas de producción. ¿Cuál es el MEJOR enfoque?",
    choices: [
      "Deploy an internet-facing high-interaction honeypot that mimics the VPN portal",
      "Enable UEBA baselines for all user accounts and alert on any deviation",
      "Plant monitored honeytoken credentials in internal scripts and alert on any use",
      "Increase the account lockout threshold and enable verbose authentication logging"
    ],
    answer: 2,
    rationale: [
      "Un honeypot expuesto a Internet atrae sobre todo ruido de bots y no detecta el reuso de credenciales robadas dentro de la red.",
      "UEBA es útil, pero alertar ante cualquier desviación genera muchos falsos positivos, justo lo contrario de lo que se pide.",
      "Un **honeytoken** no tiene uso legítimo: cualquier intento de usar esa credencial indica que alguien leyó los scripts y prueba credenciales robadas. Fidelidad casi total, sin tocar producción.",
      "Subir el umbral de bloqueo debilita la protección y registrar más no aporta una señal específica de credenciales robadas."
    ],
    explanation: "Pistas: *harvests credentials from scripts* + *almost no false positives* → **honeytoken** (*deception*). Un honeypot interno también ayudaría, pero el escenario apunta a credenciales.",
    ref: T + "honeypots",
    tags: ["honeytoken", "deception", "lateral-movement"]
  },
  {
    id: "4.3-05",
    obj: "4.3",
    type: "single",
    diff: 2,
    stem: "Following an acquisition, a hunt team must start building hypotheses for the acquired company's network, but nobody has an accurate inventory and the Active Directory trust was created only last week. Which of the following should the team perform FIRST to support its hunts?",
    stem_es: "Tras una adquisición, un equipo de hunting debe empezar a formular hipótesis sobre la red de la empresa adquirida, pero nadie tiene un inventario fiable y la relación de confianza de Active Directory se creó la semana pasada. ¿Qué debe hacer PRIMERO el equipo para apoyar sus hunts?",
    choices: [
      "Subscribe to an additional commercial threat intelligence feed for the sector",
      "Dark web monitoring for credentials of the acquired company",
      "Deploy honeypots at the internet edge of the acquired company",
      "Internal reconnaissance of assets, services and AD attack paths"
    ],
    answer: 3,
    rationale: [
      "Un feed externo más no da contexto sobre la red adquirida: sin saber qué activos hay, no puedes interpretar ni priorizar los indicadores.",
      "La monitorización de la dark web es útil, pero no resuelve la falta de conocimiento del entorno, que es el bloqueo inmediato.",
      "Un honeypot en el perímetro aporta ruido de Internet y no ayuda a entender la red interna recién conectada.",
      "El **internal reconnaissance** (inventario, servicios expuestos y rutas de ataque en AD, por ejemplo con BloodHound) es la *friendly intelligence* que da contexto a cualquier hipótesis."
    ],
    explanation: "Pista: *nobody has an accurate inventory* → primero conoces tu terreno: **internal reconnaissance**. Sin contexto interno, la inteligencia externa no es accionable.",
    ref: T + "internal-recon",
    tags: ["internal-reconnaissance", "m&a", "threat-hunting"]
  },
  {
    id: "4.3-06",
    obj: "4.3",
    type: "single",
    diff: 2,
    stem: "A retail company's SOC wants to detect accounts that are used in ways that deviate from the user's normal behavior and from peers in the same department, such as logins from two countries within an hour or unusual data access volumes. Static SIEM thresholds have produced too many false positives. Which of the following BEST addresses this requirement?",
    stem_es: "El SOC de una empresa de retail quiere detectar cuentas que se usan de forma distinta al comportamiento normal del usuario y de sus compañeros de departamento, como inicios de sesión desde dos países en una hora o volúmenes de acceso a datos inusuales. Los umbrales estáticos del SIEM han dado demasiados falsos positivos. ¿Qué opción responde MEJOR al requisito?",
    choices: [
      "User and entity behavior analytics with per-user and peer-group baselines",
      "A data loss prevention policy that blocks all uploads to cloud storage",
      "Network access control that quarantines unknown devices on connection",
      "A stricter password policy combined with quarterly entitlement and access reviews"
    ],
    answer: 0,
    rationale: [
      "**UEBA** aprende una baseline por usuario y por grupo de pares y puntúa las desviaciones (viaje imposible, volúmenes inusuales): sustituye umbrales estáticos por comportamiento.",
      "Una DLP que bloquea todas las subidas actúa sobre un canal concreto y no detecta inicios de sesión ni accesos anómalos.",
      "NAC controla qué dispositivos se conectan, no cómo se comporta una cuenta válida.",
      "Mejora la higiene de credenciales y permisos, pero no detecta en tiempo real el uso anómalo de una cuenta."
    ],
    explanation: "Pistas: *deviate from normal behavior* + *peers* + *two countries within an hour* → **UEBA/UBA**, fuente de inteligencia interna.",
    ref: T + "uba",
    tags: ["ueba", "impossible-travel", "baseline"]
  },
  {
    id: "4.3-07",
    obj: "4.3",
    type: "single",
    diff: 2,
    stem: "A threat intelligence analyst receives a report from a sector partner that has provided accurate information on most past occasions. The report has not been confirmed by other sources, but it is consistent with activity already observed in the environment. Using the Admiralty code, how should the analyst rate the report?",
    stem_es: "Un analista de inteligencia recibe un informe de un socio del sector que ha aportado información exacta en la mayoría de las ocasiones anteriores. El informe no está confirmado por otras fuentes, pero es coherente con actividad ya observada en el entorno. Con el Admiralty code, ¿cómo debe calificarlo?",
    choices: [
      "A1 (completely reliable source, information confirmed elsewhere)",
      "C3 (fairly reliable source, possibly true information)",
      "F6 (reliability and truth cannot be judged)",
      "B2 (usually reliable source, probably true information)"
    ],
    answer: 3,
    rationale: [
      "A1 exigiría una fuente de fiabilidad total y una confirmación independiente, que el enunciado dice que no existe.",
      "C3 infravalora a una fuente que acierta casi siempre (eso es B) y a una información coherente con lo ya observado.",
      "F6 es para fuentes que no se pueden evaluar e información imposible de juzgar; aquí hay historial y contexto.",
      "**B** = *usually reliable* (acierta la mayoría de las veces) y **2** = *probably true* (no confirmada, pero coherente con lo observado). Fuente y dato se califican por separado."
    ],
    explanation: "El **Admiralty code** separa la fiabilidad de la fuente (A-F) de la credibilidad de la información (1-6). *Accurate on most past occasions* → B; *not confirmed but consistent* → 2.",
    ref: T + "fiabilidad",
    tags: ["reliability", "admiralty-code"]
  },
  {
    id: "4.3-08",
    obj: "4.3",
    type: "single",
    diff: 1,
    stem: "A detection engineer must decide which detection to invest in for a credential-dumping campaign. Management wants the detection that will remain effective the longest, even if the attacker recompiles its tools and changes its infrastructure. Which of the following should the engineer prioritize?",
    stem_es: "Un ingeniero de detección debe decidir en qué detección invertir ante una campaña de volcado de credenciales. La dirección quiere la detección que siga siendo eficaz más tiempo, aunque el atacante recompile sus herramientas y cambie su infraestructura. ¿Qué debe priorizar?",
    choices: [
      "Blocking the SHA-256 hashes of the dumping tools",
      "A behavioral rule for non-system processes reading LSASS memory",
      "A blocklist of the C2 IP addresses in the report",
      "A DNS sinkhole for the domains used during the campaign"
    ],
    answer: 1,
    rationale: [
      "Los hashes están en la base de la Pyramid of Pain: basta recompilar para cambiarlos (*trivial*).",
      "Detectar el **comportamiento** (IoA, TTP `T1003.001`) obliga al atacante a cambiar su forma de operar, no solo su herramienta: es la cima de la Pyramid of Pain y la detección más duradera.",
      "Las IPs son fáciles de cambiar (*easy*): útiles para bloquear hoy, pero caducan pronto.",
      "Los dominios también se cambian con poco esfuerzo (*simple*); el sinkhole ayuda a corto plazo."
    ],
    explanation: "Pistas: *remain effective the longest* + *recompiles tools and changes infrastructure* → detección por **TTP / indicator of attack**, la cima de la **Pyramid of Pain**.",
    ref: T + "ioa-ttp",
    tags: ["ioa", "ttp", "pyramid-of-pain"]
  },
  {
    id: "4.3-09",
    obj: "4.3",
    type: "single",
    diff: 3,
    stem: "A managed security service provider (MSSP) receives a threat report from a national CERT marked TLP:AMBER+STRICT. The MSSP's analysts want to forward the indicators to several client organizations whose networks they monitor. Which of the following is the MOST appropriate action?",
    stem_es: "Un proveedor de servicios de seguridad gestionados (MSSP) recibe un informe de un CERT nacional marcado como TLP:AMBER+STRICT. Sus analistas quieren reenviar los indicadores a varios clientes cuyas redes monitorizan. ¿Cuál es la acción MÁS apropiada?",
    choices: [
      "Share the report with the clients, because TLP:AMBER allows sharing with clients on a need-to-know basis",
      "Use the information only within the MSSP and ask the CERT for permission before sharing it with clients",
      "Publish the indicators on the MSSP's customer portal after removing the CERT's name",
      "Re-mark the report as TLP:GREEN, because the indicators are already known in the community"
    ],
    answer: 1,
    rationale: [
      "Confunde las etiquetas: eso describe TLP:AMBER. **AMBER+STRICT** restringe la difusión a la propia organización receptora, sin clientes.",
      "Con **TLP:AMBER+STRICT** la información solo puede usarse dentro de la organización que la recibe; para ampliar la difusión hay que pedir permiso a la fuente.",
      "Publicarlo en un portal, aunque sea de clientes, viola la etiqueta; quitar el nombre de la fuente no cambia la restricción.",
      "El receptor no puede rebajar una etiqueta TLP por su cuenta; solo la fuente puede autorizar una difusión más amplia."
    ],
    explanation: "TLP 2.0: **AMBER+STRICT** = solo tu organización; **AMBER** = tu organización y sus clientes con *need-to-know*; **GREEN** = la comunidad; **CLEAR** = público.",
    ref: T + "tlp",
    tags: ["tlp", "sharing", "mssp"]
  },
  {
    id: "4.3-10",
    obj: "4.3",
    type: "single",
    diff: 2,
    stem: "A logistics company suspects that credentials stolen by infostealer malware from employees' personal devices are being sold together with access to its VPN. The CISO wants continuous visibility into these offers without staff interacting directly with criminal marketplaces. Which of the following BEST meets this need?",
    stem_es: "Una empresa de logística sospecha que credenciales robadas por malware infostealer de dispositivos personales de empleados se venden junto con acceso a su VPN. El CISO quiere visibilidad continua de esas ofertas sin que el personal interactúe directamente con mercados criminales. ¿Qué opción cumple MEJOR esta necesidad?",
    choices: [
      "Daily OSINT searches of the company name on social media platforms",
      "An internal honeynet that simulates the VPN concentrator",
      "A CASB policy that blocks access to all unsanctioned cloud applications and storage",
      "A dark web monitoring service operated by a specialized intelligence vendor"
    ],
    answer: 3,
    rationale: [
      "Las redes sociales rara vez muestran la venta de accesos y credenciales, que ocurre en foros y mercados criminales.",
      "Una honeynet interna detectaría el uso de accesos dentro de la red, pero no da visibilidad de las ofertas antes de que se usen.",
      "Un CASB controla el uso de SaaS por los empleados; no ve lo que se vende en mercados externos.",
      "La **dark web monitoring** vigila foros, mercados y leak sites; hacerlo con un proveedor especializado evita que el personal interactúe con mercados criminales y gestiona la OPSEC y los aspectos legales."
    ],
    explanation: "Pistas: *stolen credentials being sold* + *access to its VPN* (un *initial access broker*) → **dark web monitoring**, normalmente mediante un *third-party vendor*.",
    ref: T + "intel-externa",
    tags: ["dark-web", "external-intel", "vendor"]
  },
  {
    id: "4.3-11",
    obj: "4.3",
    type: "multi",
    diff: 2,
    stem: "During an investigation of a suspected state-sponsored intrusion, the IR lead believes the adversary still has access to corporate email and the collaboration suite. Which of the following actions would BEST preserve operational security?",
    stem_es: "Durante la investigación de una posible intrusión patrocinada por un estado, el responsable de IR cree que el adversario sigue teniendo acceso al correo corporativo y a la suite de colaboración. ¿Qué acciones preservarían MEJOR la seguridad operacional (OPSEC)?",
    choices: [
      "Coordinate the response team through out-of-band phone calls and a separate messaging platform",
      "Email all IT staff the current list of IoCs so they can watch for them",
      "Upload the recovered implant to a public multiscanner to identify the family quickly",
      "Investigate the attacker's infrastructure from an isolated research environment that cannot be attributed to the company",
      "Block each newly discovered IoC at the firewall as soon as it is found",
      "Post an announcement on the intranet asking users to report anything unusual"
    ],
    answer: [0, 3],
    rationale: [
      "La **comunicación out-of-band** evita que el adversario, que lee el correo y el chat, conozca los pasos de la respuesta.",
      "Enviar los IoCs por un correo que el atacante lee le revela exactamente qué sabes.",
      "Subir una muestra dirigida a un servicio público alerta al atacante (vigila si aparece) y puede filtrar datos; lo correcto es buscar por hash y analizar en privado.",
      "Investigar desde un entorno aislado y no atribuible (con *sock puppets* aprobados por legal) evita que el adversario vea que la empresa le investiga.",
      "Bloquear IoC a IoC según aparecen avisa al atacante y le empuja a cambiar de infraestructura antes de la contención coordinada.",
      "Un aviso general en la intranet puede llegar al atacante y no aporta señales de calidad."
    ],
    explanation: "OPSEC = no delatar la investigación (*without tipping off the adversary*): **out-of-band**, entornos de investigación no atribuibles, búsqueda por hash y contención coordinada.",
    ref: T + "contrainteligencia",
    tags: ["opsec", "out-of-band", "counterintelligence"]
  },
  {
    id: "4.3-12",
    obj: "4.3",
    type: "single",
    diff: 2,
    stem: "A defense contractor learns that a competitor-sponsored group is profiling its engineers on professional networks and has registered domains that resemble the company's brand. Which of the following measures BEST supports a counterintelligence objective?",
    stem_es: "Un contratista de defensa descubre que un grupo patrocinado por un competidor está perfilando a sus ingenieros en redes profesionales y ha registrado dominios parecidos a su marca. ¿Qué medida apoya MEJOR un objetivo de contrainteligencia?",
    choices: [
      "Monitor certificate transparency logs for lookalikes and seed decoy documents",
      "Launch a scanning campaign against the lookalike domains' servers",
      "Publish the full engineering organization chart to show transparency",
      "Require all engineers to delete their professional networking profiles"
    ],
    answer: 0,
    rationale: [
      "Detectar el reconocimiento del adversario (dominios parecidos en los CT logs) y engañarle con señuelos que delatan su acceso son medidas defensivas de **counterintelligence**.",
      "Escanear o atacar infraestructura de terceros es *hack back*: ilegal y, además, alerta al adversario.",
      "Publicar el organigrama le facilita el perfilado al adversario: es lo contrario de reducir la exposición.",
      "Es desproporcionado e inaplicable; la contrainteligencia busca detectar y engañar, no eliminar toda presencia profesional."
    ],
    explanation: "Contrainteligencia = **detectar, engañar y frustrar** la recolección del adversario: vigilar dominios parecidos, *deception* (documentos y credenciales señuelo) y reducir la información que regalas.",
    ref: T + "contrainteligencia",
    tags: ["counterintelligence", "deception", "osint"]
  },
  {
    id: "4.3-13",
    obj: "4.3",
    type: "single",
    diff: 1,
    stem: "A SOC ingests indicators from five commercial and open-source feeds. The same domains arrive several times with different scores, old IP addresses are never removed, and analysts copy indicators to the firewall by hand. Which of the following solutions would BEST address these problems?",
    stem_es: "Un SOC ingiere indicadores de cinco feeds comerciales y de código abierto. Los mismos dominios llegan varias veces con puntuaciones distintas, las IPs antiguas nunca se retiran y los analistas copian indicadores al firewall a mano. ¿Qué solución resolvería MEJOR estos problemas?",
    choices: [
      "A SIEM with additional correlation rules for each feed",
      "A SOAR playbook that emails each new indicator to the firewall team for manual review",
      "A threat intelligence platform to deduplicate, score, age and push indicators",
      "A longer log retention period for the existing feeds"
    ],
    answer: 2,
    rationale: [
      "El SIEM correlaciona eventos; no está pensado para deduplicar, puntuar y caducar indicadores de varios feeds.",
      "Automatiza solo el envío, por correo y con revisión manual; no resuelve los duplicados ni la caducidad.",
      "Una **TIP** agrega y **deduplica** feeds, puntúa la confianza, aplica **indicator aging** y distribuye automáticamente a SIEM, firewall o EDR.",
      "Más retención no elimina duplicados ni caduca indicadores; agrava el problema de las IPs antiguas."
    ],
    explanation: "Pistas: *same domains several times* (deduplicación) + *old IPs never removed* (aging) + *copy by hand* (difusión) → **TIP**.",
    ref: T + "tip",
    tags: ["tip", "indicator-aging", "feeds"]
  },
  {
    id: "4.3-14",
    obj: "4.3",
    type: "single",
    diff: 3,
    stem: "A mid-size manufacturer must choose between two third-party threat intelligence feeds. Feed A delivers about two million indicators per day as a CSV file with no context. Feed B delivers far fewer indicators, each with a confidence score, related ATT&CK techniques and an expiration date, through a TAXII 2.1 collection. The SOC is already overwhelmed by false positives. Which option should the security manager choose?",
    stem_es: "Un fabricante mediano debe elegir entre dos feeds de inteligencia de terceros. El feed A entrega unos dos millones de indicadores al día en un CSV sin contexto. El feed B entrega muchos menos, cada uno con puntuación de confianza, técnicas ATT&CK relacionadas y fecha de caducidad, a través de una collection TAXII 2.1. El SOC ya está desbordado por falsos positivos. ¿Qué opción debe elegir el responsable de seguridad?",
    choices: [
      "Feed A, because a larger volume of indicators provides better coverage",
      "Feed A, because CSV files are easier to import into any security tool",
      "Feed B, because scored, contextualized and expiring indicators cut false positives",
      "Feed B, because a TAXII 2.1 collection guarantees that every single indicator is accurate"
    ],
    answer: 2,
    rationale: [
      "Más volumen sin contexto es más ruido, y el SOC ya está desbordado de falsos positivos.",
      "La facilidad de importación no compensa la falta de contexto, de puntuación y de caducidad.",
      "La puntuación (*confidence*), el contexto (ATT&CK) y la caducidad mejoran la **fidelity** y permiten priorizar; además, TAXII 2.1 facilita automatizar la ingesta.",
      "TAXII es solo el transporte: no garantiza la exactitud del contenido."
    ],
    explanation: "Al evaluar *third-party vendors*: relevancia, **fidelity**, contexto, *timeliness*, caducidad e integración (STIX/TAXII). Calidad antes que cantidad.",
    ref: T + "tip",
    tags: ["third-party-vendors", "tip", "fidelity"]
  },
  {
    id: "4.3-15",
    obj: "4.3",
    type: "single",
    diff: 2,
    stem: "An ISAC asks its members to retrieve new indicators automatically every hour from its server instead of downloading weekly CSV files. The ISAC already publishes its intelligence as STIX 2.1 objects. Which of the following must the members' TIPs support?",
    stem_es: "Un ISAC pide a sus miembros que obtengan los indicadores nuevos de su servidor automáticamente cada hora, en lugar de descargar CSV semanales. El ISAC ya publica su inteligencia como objetos STIX 2.1. ¿Qué deben soportar las TIP de los miembros?",
    choices: [
      "An SCAP scanner that imports OVAL and XCCDF definitions from the ISAC",
      "A Sigma converter configured with the ISAC's SIEM backend",
      "A syslog forwarder that sends the ISAC's events to the SIEM",
      "A TAXII 2.1 client that polls the ISAC's collection over HTTPS"
    ],
    answer: 3,
    rationale: [
      "SCAP (OVAL, XCCDF) describe configuraciones y vulnerabilidades, no inteligencia de amenazas.",
      "Sigma es un formato de reglas de detección; no transporta indicadores entre organizaciones.",
      "Syslog transporta eventos de log, no objetos de inteligencia estructurados.",
      "**TAXII 2.1** es el protocolo (API REST sobre HTTPS) para intercambiar CTI: el cliente sondea la *collection* (`.../collections/{id}/objects/?added_after=...`) y recibe objetos STIX."
    ],
    explanation: "**STIX** = formato; **TAXII** = transporte. *Retrieve automatically from its server* → un cliente TAXII que hace *poll* de una collection.",
    ref: T + "stix-taxii",
    tags: ["taxii", "stix", "ioc-sharing"]
  },
  {
    id: "4.3-16",
    obj: "4.3",
    type: "match",
    diff: 2,
    stem: "Match each STIX 2.1 object type to what it represents.",
    stem_es: "Relaciona cada tipo de objeto STIX 2.1 con lo que representa.",
    pairs: [
      ["indicator", "A detection pattern for suspicious or malicious activity"],
      ["malware", "A malicious code family or instance"],
      ["threat-actor", "An individual or group believed to act with malicious intent"],
      ["attack-pattern", "A way adversaries attempt to compromise targets (a TTP)"],
      ["sighting", "The belief that something was seen, where and how many times"],
      ["relationship", "A link between two objects, such as indicates or uses"]
    ],
    extra: ["A transport protocol that serves collections over HTTPS"],
    explanation: "En STIX 2.1, los **SDO** (`indicator`, `malware`, `threat-actor`, `attack-pattern`...) son conceptos de analista; los dos **SRO** son `relationship` y `sighting`. El distractor describe **TAXII**, que no es un objeto STIX sino el transporte.",
    ref: T + "stix-taxii",
    tags: ["stix", "sdo", "sro"]
  },
  {
    id: "4.3-17",
    obj: "4.3",
    type: "match",
    diff: 2,
    stem: "A detection engineering team receives four requirements after an incident. Match each requirement to the MOST appropriate rule-based language or tool.",
    stem_es: "Un equipo de ingeniería de detección recibe cuatro requisitos tras un incidente. Relaciona cada requisito con el lenguaje o la herramienta de reglas MÁS apropiado.",
    pairs: [
      ["Share a process-creation detection with partners that use different SIEM products", "Sigma"],
      ["Identify every file on endpoints that belongs to the loader family by its strings", "YARA"],
      ["Find hosts that beacon to external IPs at regular intervals using Zeek logs", "RITA"],
      ["Inspect live network traffic for the loader's check-in URI and alert", "Snort"]
    ],
    extra: ["TAXII"],
    explanation: "Elige por el **tipo de dato**: logs → **Sigma**; archivos y memoria → **YARA**; metadatos de conexiones en logs de Zeek → **RITA**; paquetes en tránsito → **Snort/Suricata**. TAXII transporta inteligencia: no detecta nada.",
    ref: T + "reglas",
    tags: ["sigma", "yara", "rita", "snort"]
  },
  {
    id: "4.3-18",
    obj: "4.3",
    type: "single",
    diff: 3,
    stem: "A detection engineer wrote the following Sigma rule after an incident in which attackers used encoded PowerShell commands. Testing shows that the rule never matches, even though the Sysmon logs contain events such as <code>powershell.exe -nop -enc SQBFAFgA...</code>. Which of the following is the MOST likely reason?<pre>logsource:\n  product: windows\n  category: process_creation\ndetection:\n  selection:\n    Image|endswith: '\\powershell.exe'\n    CommandLine: '-enc'\n  condition: selection</pre>",
    stem_es: "Un ingeniero de detección escribió la siguiente regla Sigma tras un incidente en el que los atacantes usaron comandos de PowerShell codificados. Las pruebas muestran que la regla nunca coincide, aunque los logs de Sysmon contienen eventos como `powershell.exe -nop -enc SQBFAFgA...`. ¿Cuál es la razón MÁS probable?",
    choices: [
      "The logsource should use the firewall category instead of process_creation events",
      "CommandLine has no modifier, so it requires an exact match of the whole field",
      "The condition must reference the selection with 'all of them' instead",
      "Sigma rules cannot inspect PowerShell activity recorded by Sysmon"
    ],
    answer: 1,
    rationale: [
      "La creación de procesos (Sysmon Event ID 1) es justo el `logsource` correcto; el firewall no registra líneas de comandos.",
      "Sin modificador, Sigma compara el valor **exacto** del campo completo: solo coincidiría si la línea de comandos fuera literalmente `-enc`. Hace falta `CommandLine|contains: ' -enc'` (o `|windash|contains`).",
      "`condition: selection` es válido; `all of them` no arregla la comparación exacta, y SigmaHQ desaconseja las formas con *them*.",
      "Sigma describe cualquier log con campos; los eventos de proceso de Sysmon son uno de sus usos más habituales."
    ],
    explanation: "Error clásico de *rule misconfiguration*: falta el **modifier** (`|contains`). Si una regla nunca dispara, revisa `logsource`, modificadores y `condition`.",
    ref: T + "sigma",
    tags: ["sigma", "detection-engineering", "false-negative"]
  },
  {
    id: "4.3-19",
    obj: "4.3",
    type: "multi",
    diff: 3,
    stem: "A malware analyst reviews the following YARA rule before deploying it to the EDR. Which of the following statements about the rule are correct?<pre>rule SX_Loader\n{\n    strings:\n        $a = \"invoice_viewer_update\" ascii wide\n        $b = \"/api/v2/checkin\" ascii\n        $c = { 8B 45 ?? 33 C9 }\n    condition:\n        uint16(0) == 0x5A4D and filesize &lt; 1MB and 2 of ($a, $b, $c)\n}</pre>",
    stem_es: "Un analista de malware revisa la regla YARA anterior antes de desplegarla en el EDR. ¿Qué afirmaciones sobre la regla son correctas?",
    choices: [
      "It matches only files whose first two bytes are MZ (PE executables)",
      "It matches any file smaller than 1 MB that contains the string $a",
      "A 600 KB PE file containing both $a and $b would match",
      "The ?? in $c matches exactly two arbitrary bytes",
      "The wide modifier makes $a also match its UTF-16LE form",
      "Files larger than 1 MB match if all three strings are present"
    ],
    answer: [0, 2, 4],
    rationale: [
      "`uint16(0) == 0x5A4D` lee los dos primeros bytes en little-endian: `4D 5A` = \"MZ\", la cabecera de un ejecutable PE.",
      "Falso: además de `$a` exige la cabecera MZ y al menos **dos** de las tres cadenas.",
      "Cumple las tres condiciones: es PE, pesa menos de 1 MB y contiene dos de las cadenas (`2 of`).",
      "Falso: `??` es un comodín de **un** byte; para un rango se usan saltos como `[2-4]`.",
      "`wide` busca la cadena en UTF-16LE (cada carácter seguido de `0x00`); junto con `ascii`, se buscan ambas formas.",
      "Falso: `filesize < 1MB` forma parte de la condición con `and`; un archivo mayor nunca coincide."
    ],
    explanation: "Lee la condición completa: `uint16(0) == 0x5A4D` (PE) **and** tamaño **and** `2 of (...)`. `??` es **un** byte comodín; `wide` añade la forma UTF-16LE.",
    ref: T + "yara",
    tags: ["yara", "malware-analysis"]
  },

  /* =========================================================== 4.4 */
  {
    id: "4.4-01",
    obj: "4.4",
    type: "single",
    diff: 1,
    stem: "A SOC analyst receives a suspicious invoice attachment that several users reported. The analyst needs to observe what the file does when opened, including the processes it starts and the network connections it attempts, without risking the corporate network. Which of the following should the analyst do?",
    stem_es: "Un analista del SOC recibe un adjunto de factura sospechoso que han reportado varios usuarios. Necesita observar qué hace el archivo al abrirse, incluidos los procesos que lanza y las conexiones de red que intenta, sin poner en riesgo la red corporativa. ¿Qué debe hacer?",
    choices: [
      "Detonate the file in an isolated, instrumented sandbox with simulated internet",
      "Open the file on a fully patched corporate workstation with EDR and logging enabled",
      "Run the strings utility on the file and review the output",
      "Forward the file to all users with a warning not to open it"
    ],
    answer: 0,
    rationale: [
      "**Detonar** la muestra en un **sandbox** aislado e instrumentado permite observar procesos, cambios y tráfico sin riesgo para producción; la Internet simulada captura los intentos de C2.",
      "Un puesto corporativo, aunque esté parcheado y tenga EDR, no es un entorno aislado: si la muestra es maliciosa, compromete la red real.",
      "`strings` es análisis estático: útil en el triage, pero no muestra el comportamiento en ejecución que pide el escenario.",
      "Reenviar el adjunto multiplica el riesgo; lo correcto es purgarlo de los buzones y analizarlo de forma controlada."
    ],
    explanation: "Pistas: *observe what the file does* + *without risking the network* → **dynamic analysis**: detonación en un **sandbox**.",
    ref: T + "malware",
    tags: ["sandbox", "detonation", "dynamic-analysis"]
  },
  {
    id: "4.4-02",
    obj: "4.4",
    type: "single",
    diff: 2,
    stem: "An analyst is extracting IoCs from the following sandbox report to block them and share them with the sector ISAC.<pre>Process tree:  WINWORD.EXE -&gt; powershell.exe -enc ... -&gt; rundll32.exe\nDNS queries:   www.msftconnecttest.com\n               cdn-invoice-sync.example\nHTTP:          POST hxxps://cdn-invoice-sync[.]example/api/v2/checkin\nDropped file:  C:\\ProgramData\\inv_viewer.dll  SHA-256 58ac93ee...6de4fc\nMutex:         Global\\SXMutex_7731</pre>Which of the following sets of indicators is the MOST appropriate to block and share?",
    stem_es: "Un analista extrae IoCs del informe de sandbox anterior para bloquearlos y compartirlos con el ISAC del sector. ¿Qué conjunto de indicadores es el MÁS apropiado para bloquear y compartir?",
    choices: [
      "www.msftconnecttest.com and the WINWORD.EXE process name",
      "All DNS queries in the report, including the operating system connectivity check",
      "Only the powershell.exe process name, because it is behavior-based",
      "cdn-invoice-sync.example, the dropped file's SHA-256 and the mutex name"
    ],
    answer: 3,
    rationale: [
      "`www.msftconnecttest.com` es la comprobación de conectividad de Windows (NCSI) y `WINWORD.EXE` es un proceso legítimo: bloquearlos rompe cosas y no identifica la amenaza.",
      "Incluir dominios legítimos genera falsos positivos y bloqueos; la extracción de IoCs exige descartar lo benigno.",
      "El nombre `powershell.exe` por sí solo no es un IoC útil (es un binario legítimo); el comportamiento se detecta con una regla, no bloqueando el ejecutable.",
      "El dominio de C2, el hash del archivo descargado y el mutex son **IoCs** específicos de la muestra: accionables para bloquear, hacer *retro-hunt* y compartir (con *defang*)."
    ],
    explanation: "**IoC extraction** = quedarse con lo específico y malicioso (dominio de C2, hashes, mutex, rutas) y descartar lo legítimo (comprobaciones de conectividad, procesos del sistema).",
    ref: T + "malware",
    tags: ["ioc-extraction", "sandbox", "sharing"]
  },
  {
    id: "4.4-03",
    obj: "4.4",
    type: "multi",
    diff: 2,
    stem: "A new sample found on a server has a SHA-256 hash that no threat intelligence source has seen before. The analyst suspects it is a variant of a loader family analyzed last month. Which of the following techniques would BEST help confirm the relationship?",
    stem_es: "Una muestra nueva hallada en un servidor tiene un SHA-256 que ninguna fuente de inteligencia ha visto antes. El analista sospecha que es una variante de una familia de loaders analizada el mes pasado. ¿Qué técnicas ayudarían MEJOR a confirmar la relación?",
    choices: [
      "Compare the SHA-256 hashes of both files",
      "Compare the file names and the folders where they were found",
      "Compare the samples' ssdeep or TLSH fuzzy hashes",
      "Compare the PE compile timestamps only",
      "Compare the import hashes (imphash) of both executables",
      "Upload the new sample to a public multiscanner and compare detection names"
    ],
    answer: [2, 4],
    rationale: [
      "Un SHA-256 cambia por completo con un solo byte distinto: dos variantes nunca coincidirán.",
      "Los nombres y las rutas son triviales de cambiar y no prueban ningún parentesco de código.",
      "Los **fuzzy hashes** (ssdeep: similitud de 0 a 100; TLSH: distancia) miden cuánto se parecen dos archivos aunque sus SHA-256 sean distintos: la base del **variant matching**.",
      "La marca de compilación se falsifica con facilidad y, por sí sola, no relaciona el código.",
      "Un **imphash** idéntico indica la misma lista ordenada de imports, típico del mismo código fuente y del mismo proceso de compilación.",
      "Además del problema de OPSEC, los nombres de detección de los antivirus son genéricos e inconsistentes entre fabricantes."
    ],
    explanation: "**Code stylometry / variant matching**: fuzzy hashing (ssdeep, TLSH), **imphash** y similitud de código (BinDiff). Los hashes criptográficos prueban identidad exacta, no parecido.",
    ref: T + "stylometry",
    tags: ["fuzzy-hashing", "imphash", "variant-matching"]
  },
  {
    id: "4.4-04",
    obj: "4.4",
    type: "single",
    diff: 3,
    stem: "Code similarity analysis shows that a wiper used against a utility shares a custom routine and a Rich header with malware previously attributed to a nation-state group. The CEO wants to attribute the attack publicly within 24 hours. Which of the following should the security team recommend?",
    stem_es: "Un análisis de similitud de código muestra que un wiper usado contra una empresa de servicios comparte una rutina propia y una Rich header con malware atribuido anteriormente a un grupo estatal. El CEO quiere atribuir el ataque públicamente en 24 horas. ¿Qué debe recomendar el equipo de seguridad?",
    choices: [
      "Attribute the attack publicly, because shared code is conclusive proof of authorship",
      "Delay public attribution until other evidence corroborates it, given false flags",
      "Attribute the attack based on the language settings found in the binary's resources",
      "Ask the sector ISAC to publish the attribution under TLP:CLEAR on the company's behalf"
    ],
    answer: 1,
    rationale: [
      "El código se comparte, se filtra y se vende, y además puede plantarse a propósito: en 2018, Olympic Destroyer llevaba una *Rich header* copiada de muestras de Lazarus.",
      "La **malware attribution** exige varias líneas de evidencia independientes (código, infraestructura, TTPs, víctimas) y tener en cuenta las **false flags** antes de comunicarla.",
      "Los artefactos de idioma son fáciles de falsificar y, aislados, son de las pistas más débiles.",
      "Delegar la publicación no corrige la falta de evidencia; además, la atribución pública es una decisión de la dirección junto con legal."
    ],
    explanation: "Pistas: *shares code and a Rich header* + *publicly attribute within 24 hours* → trampa. La similitud de código es una **pista**, no una prueba: hay riesgo de *false flag*.",
    ref: T + "stylometry",
    tags: ["attribution", "code-similarity", "false-flag"]
  },
  {
    id: "4.4-05",
    obj: "4.4",
    type: "single",
    diff: 2,
    stem: "During an incident, analysts recover two malicious files: a .NET assembly that runs on the CLR and a stripped C++ executable. They need to understand the C2 protocol implemented in each one. Which of the following approaches is MOST efficient?",
    stem_es: "Durante un incidente, los analistas recuperan dos archivos maliciosos: un ensamblado .NET que se ejecuta en el CLR y un ejecutable C++ sin símbolos. Necesitan entender el protocolo de C2 implementado en cada uno. ¿Qué enfoque es el MÁS eficiente?",
    choices: [
      "Decompile both files with ILSpy, since both are Windows executables",
      "Disassemble both files, because decompilation never works on malware",
      "Decompile the .NET assembly's byte code, and disassemble the native C++ binary",
      "Run both files in a sandbox only, because static reverse engineering is never necessary"
    ],
    answer: 2,
    rationale: [
      "ILSpy descompila CIL (.NET); no sirve para el código máquina nativo de C++.",
      "La descompilación del byte code es muy eficaz; renunciar a ella hace el trabajo mucho más lento.",
      "El **byte code** de .NET conserva metadatos (clases, métodos) y se descompila casi hasta el código fuente; el binario nativo se **desensambla** (Ghidra, IDA) y su descompilado es aproximado.",
      "El sandbox solo muestra lo que se ejecuta durante la observación, no todo el protocolo ni las ramas no ejecutadas."
    ],
    explanation: "**Byte code** (Java, .NET, Python) → *decompile* con alta fidelidad; **binary** nativo → *disassembly* (y un descompilado aproximado).",
    ref: T + "reversing",
    tags: ["reverse-engineering", "byte-code", "disassembly"]
  },
  {
    id: "4.4-06",
    obj: "4.4",
    type: "single",
    diff: 2,
    stem: "A company runs containerized microservices on Kubernetes clusters in two public clouds. During a recent incident, a compromised container was terminated by the autoscaler before analysts could collect any evidence. Which of the following would BEST address this gap?",
    stem_es: "Una empresa ejecuta microservicios en contenedores sobre clústeres de Kubernetes en dos nubes públicas. En un incidente reciente, el autoescalado eliminó un contenedor comprometido antes de que los analistas pudieran recoger evidencia. ¿Qué solución cubriría MEJOR esta carencia?",
    choices: [
      "A cloud security posture management tool that audits storage bucket permissions",
      "A cloud access security broker that controls employee access to SaaS applications",
      "A cloud workload protection platform with runtime telemetry and evidence capture",
      "Longer retention for the cloud provider's billing, quota and usage reports for each project"
    ],
    answer: 2,
    rationale: [
      "El CSPM revisa la configuración del plano de control (buckets, IAM), no la actividad dentro de un contenedor en ejecución.",
      "El CASB controla el uso de SaaS por los usuarios; no protege ni observa las cargas de trabajo.",
      "Una **CWPP** protege las cargas (contenedores, VMs, serverless) en *runtime* en varias nubes, registra su telemetría y puede capturar evidencia o contener antes de que el orquestador destruya un contenedor efímero.",
      "Los informes de facturación y uso no contienen la evidencia forense del contenedor comprometido."
    ],
    explanation: "Pistas: *containers* + *two public clouds* + *terminated before evidence* → **CWPP** (runtime + captura). CSPM = configuración; CASB = SaaS.",
    ref: T + "cwpp",
    tags: ["cwpp", "containers", "cloud-forensics"]
  },
  {
    id: "4.4-07",
    obj: "4.4",
    type: "order",
    diff: 1,
    stem: "A forensic analyst arrives at a running Linux server involved in an incident. Place the following evidence sources in the order they should be collected, according to the order of volatility.",
    stem_es: "Un analista forense llega a un servidor Linux encendido implicado en un incidente. Ordena las siguientes fuentes de evidencia según deben recogerse de acuerdo con el orden de volatilidad.",
    items: [
      "CPU registers and cache",
      "Routing table, ARP cache, process table and RAM",
      "Temporary file systems",
      "Local disk",
      "Remote logging and monitoring data",
      "Archival media such as backups"
    ],
    explanation: "**RFC 3227**: registros y caché → tabla de rutas, ARP, procesos y RAM → sistemas de archivos temporales → disco → logs remotos → (configuración física y topología) → medios de archivo. Lo que antes desaparece se recoge primero.",
    ref: T + "evidencia",
    tags: ["order-of-volatility", "rfc3227", "forensics"]
  },
  {
    id: "4.4-08",
    obj: "4.4",
    type: "single",
    diff: 3,
    stem: "An analyst runs Volatility 3 against a memory image from a domain controller (columns abbreviated).<pre>$ vol -f dc01.raw windows.pslist\nPID   PPID  ImageFileName   ExitTime\n812   668   services.exe    N/A\n1940  812   svchost.exe     N/A\n\n$ vol -f dc01.raw windows.psscan\nPID   PPID  ImageFileName   ExitTime\n812   668   services.exe    N/A\n1940  812   svchost.exe     N/A\n3376  1940  svchostt.exe    N/A</pre>Which of the following is the MOST likely explanation for the process that appears only in the psscan output?",
    stem_es: "Un analista ejecuta Volatility 3 sobre una imagen de memoria de un controlador de dominio (columnas abreviadas). ¿Cuál es la explicación MÁS probable del proceso que solo aparece en la salida de psscan?",
    choices: [
      "The process terminated normally before the memory image was captured",
      "The process is running but was unlinked from the active process list to hide it",
      "Volatility could not download the symbol tables for the domain controller",
      "The process belongs to another user session and is therefore filtered out by pslist"
    ],
    answer: 1,
    rationale: [
      "Un proceso terminado tendría `ExitTime`; aquí no lo tiene (N/A), así que seguía vivo al capturar la memoria.",
      "`windows.pslist` recorre la lista enlazada de procesos activos del kernel; `windows.psscan` busca estructuras en toda la memoria. Si está vivo y solo aparece en psscan, lo **desenlazaron** para ocultarlo (técnica de rootkit). El nombre `svchostt.exe` refuerza la sospecha.",
      "Sin símbolos, ninguno de los dos plugins funcionaría, y aquí ambos devuelven resultados.",
      "`pslist` no filtra por sesión: muestra los procesos de todas las sesiones de la lista activa."
    ],
    explanation: "**psscan frente a pslist**: discrepancia + sin `ExitTime` → proceso oculto. Siguiente paso: `windows.cmdline`, `windows.dlllist`, `windows.malfind` y `windows.netscan` para ese PID.",
    ref: T + "almacenamiento",
    tags: ["volatility", "memory-forensics", "rootkit"]
  },
  {
    id: "4.4-09",
    obj: "4.4",
    type: "single",
    diff: 2,
    stem: "A security architect must determine which internal hosts communicated with a newly identified C2 IP address at any time in the last 90 days, across 40 sites. Full packet capture is retained for only 48 hours, and only at the data center. Which data source BEST supports this analysis?",
    stem_es: "Un arquitecto de seguridad debe determinar qué equipos internos se comunicaron con una IP de C2 recién identificada en cualquier momento de los últimos 90 días, en 40 sedes. La captura completa de paquetes solo se conserva 48 horas y solo en el centro de datos. ¿Qué fuente de datos apoya MEJOR este análisis?",
    choices: [
      "NetFlow/IPFIX records collected from routers and firewalls at all sites",
      "Full packet capture from the data center sensors",
      "Endpoint antivirus quarantine logs from all managed workstations",
      "The web proxy's TLS inspection certificates"
    ],
    answer: 0,
    rationale: [
      "**NetFlow/IPFIX** registra quién habló con quién, cuándo y cuánto, sin payload: es barato de conservar durante meses y está en todas las sedes. Ideal para buscar comunicaciones con una IP concreta.",
      "El pcap solo se guarda 48 horas y en un sitio: no cubre 90 días ni 40 sedes.",
      "Las cuarentenas del antivirus solo muestran lo que el antivirus detectó, no las conexiones de red.",
      "Los certificados de inspección TLS no registran el historial de conexiones."
    ],
    explanation: "Pistas: *which hosts communicated* + *90 days* + *40 sites* + *pcap only 48 h* → **flow data** (NetFlow/IPFIX). El pcap, cuando necesitas el contenido.",
    ref: T + "red",
    tags: ["network-analysis", "netflow", "pcap"]
  },
  {
    id: "4.4-10",
    obj: "4.4",
    type: "multi",
    diff: 2,
    stem: "An investigator must prove that a credential-dumping tool was actually executed on a Windows 11 workstation, not merely copied to it. Which of the following artifacts provide the STRONGEST evidence of execution?",
    stem_es: "Un investigador debe demostrar que una herramienta de volcado de credenciales se ejecutó realmente en una estación Windows 11 y no solo se copió. ¿Qué artefactos aportan la evidencia de ejecución MÁS sólida?",
    choices: [
      "A Shimcache (AppCompatCache) entry containing the tool's path",
      "A Prefetch file for the tool with a run count and last run times",
      "The file's creation timestamp in the $MFT",
      "A Security log event 4688 (or Sysmon event 1) showing the tool's process creation",
      "A Zone.Identifier alternate data stream showing it was downloaded",
      "A Run key value that references the tool"
    ],
    answer: [1, 3],
    rationale: [
      "Shimcache solo indica que el sistema 'vio' el archivo; por sí solo no prueba la ejecución.",
      "**Prefetch** se genera cuando el programa se ejecuta y registra cuántas veces y cuándo: evidencia directa de ejecución.",
      "La fecha de creación prueba que el archivo llegó al disco, no que se ejecutara (y puede estar *timestomped*).",
      "Un evento de **creación de proceso** (4688 o Sysmon 1) registra la ejecución con hora, usuario, proceso padre y línea de comandos.",
      "La Mark of the Web prueba la descarga desde Internet, no la ejecución.",
      "Una Run key demuestra persistencia configurada, no que el programa ya se ejecutara."
    ],
    explanation: "**Host analysis**: distingue lo que prueba *presencia* (MFT, Zone.Identifier, Amcache, Shimcache) de lo que prueba *ejecución* (Prefetch, eventos de creación de proceso).",
    ref: T + "host",
    tags: ["host-analysis", "prefetch", "windows-artifacts"]
  },
  {
    id: "4.4-11",
    obj: "4.4",
    type: "single",
    diff: 3,
    stem: "A software engineer submitted a resignation notice on Monday. On Wednesday, DLP and UEBA alerts show the engineer's account downloading large volumes of source code and uploading archives to a personal cloud storage account. HR and legal have not yet been informed. Which of the following should the security manager do FIRST?",
    stem_es: "Un ingeniero de software presentó su dimisión el lunes. El miércoles, alertas de DLP y UEBA muestran a su cuenta descargando grandes volúmenes de código fuente y subiendo archivos comprimidos a una cuenta personal de almacenamiento en la nube. RR. HH. y legal aún no están informados. ¿Qué debe hacer PRIMERO el responsable de seguridad?",
    choices: [
      "Confront the engineer and ask for an explanation before taking further action",
      "Wipe the engineer's laptop and reassign it to prevent further exfiltration",
      "Engage HR and legal, preserve evidence and discreetly restrict access",
      "Post a reminder about the acceptable use policy to the engineering team's channel"
    ],
    answer: 2,
    rationale: [
      "Confrontarle antes de preservar evidencia, y sin RR. HH. ni legal, permite destruirla u ocultarla y expone a la empresa.",
      "Borrar el portátil destruye la evidencia (y violaría un posible *legal hold*).",
      "En una **insider threat**, lo primero es implicar a RR. HH. y legal, **preservar la evidencia** con cadena de custodia y contener con discreción, sin alertar a la persona.",
      "Un recordatorio genérico alerta al implicado y no detiene la exfiltración."
    ],
    explanation: "Pistas: *resignation* + *mass downloads* + *personal cloud* → indicadores de **insider threat**. Primero, RR. HH. + legal, evidencia y contención discreta (y descartar que la cuenta esté comprometida).",
    ref: T + "insider",
    tags: ["insider-threat", "dlp", "ueba", "legal"]
  },
  {
    id: "4.4-12",
    obj: "4.4",
    type: "single",
    diff: 2,
    stem: "A user reports a suspicious payment request. The relevant header lines are shown below.<pre>Received: from mx2.corp.example (10.1.1.20) by mbx01.corp.example; Thu, 26 Nov 2026 09:14:07 +0100\nAuthentication-Results: mx2.corp.example; spf=pass smtp.mailfrom=paypro-billing.example;\n       dkim=pass header.d=paypro-billing.example; dmarc=fail header.from=paypro.example\nReceived: from mail.paypro-billing.example ([198.51.100.23]) by mx2.corp.example; Thu, 26 Nov 2026 08:14:05 +0000\nFrom: \"PayPro Billing\" &lt;billing@paypro.example&gt;\nReply-To: payments@paypro-billing.example</pre>Which of the following conclusions is BEST supported by the header?",
    stem_es: "Un usuario reporta una solicitud de pago sospechosa. Arriba se muestran las líneas relevantes de la cabecera. ¿Qué conclusión respalda MEJOR la cabecera?",
    choices: [
      "The message originated from 10.1.1.20, which is the first server in the chain",
      "The message is legitimate because both the SPF and the DKIM checks passed successfully",
      "The two Received timestamps prove the message was delayed by one hour in transit",
      "It came from 198.51.100.23, spoofs paypro.example and diverts replies"
    ],
    answer: 3,
    rationale: [
      "10.1.1.20 es tu servidor interno (mx2): las líneas `Received:` se leen de abajo arriba, y la de arriba es la más cercana a ti.",
      "SPF y DKIM pasan para `paypro-billing.example`, no para el dominio de `From:`; por eso **DMARC falla** (no hay alineación).",
      "08:14:05 +0000 y 09:14:07 +0100 son el mismo minuto en UTC: solo hubo 2 segundos de diferencia.",
      "La línea `Received:` más baja muestra el origen (198.51.100.23); DMARC falla porque `From:` suplanta a `paypro.example`, y `Reply-To` desvía las respuestas al dominio del atacante."
    ],
    explanation: "**Email header analysis**: `Received:` de abajo arriba, alineación DMARC con el dominio de `From:`, discrepancia de `Reply-To` y horas normalizadas a UTC.",
    ref: T + "email-header",
    tags: ["email-header", "metadata", "dmarc"]
  },
  {
    id: "4.4-13",
    obj: "4.4",
    type: "multi",
    diff: 3,
    stem: "A finance clerk receives a voicemail, apparently from the CFO, urgently requesting a wire transfer to a new supplier. The voice sounds authentic, but the request bypasses the usual approval process. Which of the following actions are MOST appropriate to validate the request?",
    stem_es: "Un empleado de finanzas recibe un mensaje de voz, aparentemente del CFO, que pide con urgencia una transferencia a un proveedor nuevo. La voz suena auténtica, pero la petición se salta el proceso de aprobación habitual. ¿Qué acciones son las MÁS apropiadas para validar la petición?",
    choices: [
      "Verify the request out-of-band by calling the CFO on a number from the corporate directory",
      "Approve the transfer because the voice matches previous recordings of the CFO",
      "Check the SPF and DKIM results of the voicemail notification email only",
      "Compare the SHA-256 hash of the file with a previous voicemail from the CFO",
      "Analyze the audio file's metadata, such as creation time, encoder and recording application",
      "Reply to the voicemail's callback number to confirm the request"
    ],
    answer: [0, 4],
    rationale: [
      "La **verificación out-of-band** por un canal conocido es la contramedida decisiva frente a los *deepfakes* de voz.",
      "Que la voz suene igual es precisamente lo que consigue un *deepfake*; no prueba la autenticidad.",
      "Validar el correo de notificación no dice nada sobre la autenticidad de la voz grabada.",
      "Dos grabaciones distintas siempre tienen hashes distintos: el SHA-256 no mide similitud ni autenticidad.",
      "Los **metadatos de audio** (fecha de creación, codificador, aplicación) pueden revelar que el archivo se generó o editó con una herramienta en lugar de grabarse en una llamada.",
      "El número de devolución lo controla quien dejó el mensaje: no es un canal independiente."
    ],
    explanation: "**Metadata analysis (audio/video)** + proceso: ante un posible *deepfake*, analiza los metadatos y verifica siempre **out-of-band** con un contacto conocido.",
    ref: T + "audio-video",
    tags: ["metadata", "audio", "deepfake"]
  },
  {
    id: "4.4-14",
    obj: "4.4",
    type: "single",
    diff: 1,
    stem: "Investigators seize an IoT camera that was used as a pivot point in an attack. Its USB port is disabled, the device does not boot, and the flash memory is a BGA chip soldered to the board. The team wants to extract the firmware while minimizing the risk of physically damaging the chip. Which of the following techniques should the team try FIRST?",
    stem_es: "Los investigadores incautan una cámara IoT usada como punto de pivote en un ataque. Su puerto USB está deshabilitado, el dispositivo no arranca y la memoria flash es un chip BGA soldado a la placa. El equipo quiere extraer el firmware minimizando el riesgo de dañar físicamente el chip. ¿Qué técnica debe intentar PRIMERO?",
    choices: [
      "JTAG acquisition through the board's test access port",
      "Chip-off extraction of the flash memory",
      "A logical extraction over the vendor's mobile app",
      "Network-based acquisition with a packet capture"
    ],
    answer: 0,
    rationale: [
      "**JTAG** (IEEE 1149.1) permite leer la flash a través del *Test Access Port* (TDI, TDO, TCK, TMS) sin desoldar, aunque el equipo no arranque ni tenga USB.",
      "El chip-off es más invasivo: desoldar un BGA arriesga dañarlo. Queda como alternativa si JTAG no funciona.",
      "Una extracción lógica exige que el dispositivo funcione y responda, y no arranca.",
      "La captura de red no extrae el firmware almacenado, y el dispositivo ni siquiera arranca."
    ],
    explanation: "Pistas: *does not boot* + *USB disabled* + *minimize damage to the chip* → **JTAG** antes que chip-off.",
    ref: T + "jtag",
    tags: ["jtag", "hardware-analysis", "iot"]
  },
  {
    id: "4.4-15",
    obj: "4.4",
    type: "single",
    diff: 2,
    stem: "During a forensic examination, an analyst finds a file named vacation_photos.jpg in a user's Downloads folder. A hex view shows that the file begins with the bytes 50 4B 03 04. Which of the following is the MOST likely explanation?",
    stem_es: "Durante un examen forense, un analista encuentra un archivo llamado vacation_photos.jpg en la carpeta Descargas de un usuario. La vista hexadecimal muestra que empieza por los bytes 50 4B 03 04. ¿Cuál es la explicación MÁS probable?",
    choices: [
      "The JPEG header is corrupted and the image must be repaired",
      "The file is a Windows executable disguised as an image",
      "The file is encrypted, because every encrypted file always starts with these bytes",
      "The file is a ZIP-based archive or OOXML document with a misleading extension"
    ],
    answer: 3,
    rationale: [
      "Un JPEG empieza por `FF D8 FF`; `50 4B 03 04` no es un JPEG dañado, sino otra firma completa.",
      "Un ejecutable PE empezaría por `4D 5A` (`MZ`).",
      "El cifrado no tiene una cabecera universal; esos bytes son la firma de ZIP.",
      "`50 4B 03 04` (`PK`) es la firma de ZIP, que también usan los documentos OOXML (DOCX, XLSX): la extensión `.jpg` miente, y el **file signature analysis** lo detecta."
    ],
    explanation: "La **extensión no determina el tipo**: mira los *magic bytes*. La misma técnica (firmas de cabecera y pie) permite el **file carving** del espacio no asignado.",
    ref: T + "recuperacion",
    tags: ["file-signature", "data-recovery", "carving"]
  },
  {
    id: "4.4-16",
    obj: "4.4",
    type: "single",
    diff: 2,
    stem: "While building a timeline, an analyst notices that a file server's application log shows an SMB access at 10:02, while the proxy log shows the data upload at 09:40, which seems to suggest that the data left before it was collected. The file server is in a CET data center and logs local time; the proxy logs in UTC. Which of the following should the analyst do FIRST?",
    stem_es: "Al construir una timeline, un analista ve que el log de aplicación de un servidor de archivos muestra un acceso SMB a las 10:02, mientras que el log del proxy muestra la subida de datos a las 09:40, lo que parece indicar que los datos salieron antes de recopilarse. El servidor está en un centro de datos CET y registra hora local; el proxy registra en UTC. ¿Qué debe hacer PRIMERO el analista?",
    choices: [
      "Discard the file server log because it contradicts the proxy log",
      "Normalize all timestamps to UTC and check each system's clock offset against NTP",
      "Assume the proxy's clock is wrong and shift every proxy event forward by one hour",
      "Rebuild the timeline using only the EDR events"
    ],
    answer: 1,
    rationale: [
      "Descartar una fuente porque 'contradice' a otra elimina evidencia; la contradicción suele ser de zona horaria.",
      "**Normalizar a UTC** (10:02 CET = 09:02 UTC, 38 minutos antes de la subida) y verificar el desfase de cada reloj resuelve el falso orden.",
      "Mover un reloj por suposición introduce un error nuevo; primero se convierte cada fuente según su zona documentada.",
      "Quedarse con una sola fuente empobrece la timeline y no explica la discrepancia."
    ],
    explanation: "**Timeline reconstruction**: cada fuente guarda la hora a su manera (UTC, hora local, epoch). Pista: *events appear out of sequence* → **normalize to UTC** + NTP.",
    ref: T + "timeline",
    tags: ["timeline", "timezone", "ntp"]
  },
  {
    id: "4.4-17",
    obj: "4.4",
    type: "single",
    diff: 2,
    stem: "A post-incident review of a ransomware attack established these facts: the attacker logged in through the VPN with stolen credentials; the VPN group used by contractors had an MFA exception approved two years ago with no expiration date; the attacker then dumped a domain admin's credentials from a workstation. Which of the following is the ROOT cause the organization should address to prevent recurrence?",
    stem_es: "La revisión posterior a un ataque de ransomware estableció estos hechos: el atacante entró por la VPN con credenciales robadas; el grupo de VPN de los contratistas tenía una excepción de MFA aprobada hace dos años sin fecha de caducidad; después, el atacante volcó las credenciales de un administrador de dominio desde una estación. ¿Cuál es la causa RAÍZ que debe corregir la organización para evitar que se repita?",
    choices: [
      "The MFA exception process lacked expiration and periodic review",
      "A contractor clicked on a phishing email",
      "The ransomware was not detected by the antivirus signatures",
      "The domain admin logged on to a standard workstation"
    ],
    answer: 0,
    rationale: [
      "La **causa raíz** es de gobierno: una excepción de MFA sin caducidad ni revisión permitió que unas credenciales robadas abrieran la VPN. Corregirla evita que el patrón se repita.",
      "Es la causa inmediata del robo, no la de fondo: con MFA, la contraseña robada no habría bastado.",
      "La falta de detección es un factor contribuyente, pero el atacante ya estaba dentro gracias a la excepción.",
      "Es un factor contribuyente grave (facilitó la escalada), pero no explica cómo entró el atacante."
    ],
    explanation: "**Root cause analysis** (5 whys): pregunta *por qué* hasta llegar a un control o proceso corregible; el resto son factores contribuyentes que también merecen acciones.",
    ref: T + "rca",
    tags: ["rca", "lessons-learned", "mfa"]
  },
  {
    id: "4.4-18",
    obj: "4.4",
    type: "single",
    diff: 1,
    stem: "A hospital's CISO wants to validate the roles, escalation paths and communication decisions in the incident response plan with the executive team, legal counsel and public relations. The exercise must have no impact on clinical systems and minimal cost. Which of the following is the BEST choice?",
    stem_es: "El CISO de un hospital quiere validar los roles, las vías de escalado y las decisiones de comunicación del plan de respuesta a incidentes con la dirección, el área legal y relaciones públicas. El ejercicio no debe afectar a los sistemas clínicos y su coste debe ser mínimo. ¿Cuál es la MEJOR opción?",
    choices: [
      "A full-scale exercise that fails over all clinical systems to the disaster recovery site",
      "A red team engagement against the clinical network",
      "A parallel test that restores production backups in the DR environment",
      "A tabletop exercise with a facilitator and a ransomware scenario with injects"
    ],
    answer: 3,
    rationale: [
      "Un ejercicio a escala completa toca sistemas reales y es caro: contradice *no impact* y *minimal cost*.",
      "Un red team mide la detección técnica y supone riesgo para sistemas clínicos; no valida las decisiones ejecutivas.",
      "Una prueba paralela valida capacidades técnicas de recuperación, no roles ni comunicación ejecutiva.",
      "Un **tabletop exercise** guiado, con *injects*, valida roles, escalado y comunicación con la dirección, legal y PR, sin tocar producción y con bajo coste."
    ],
    explanation: "Pistas: *roles, escalation, communication* + *executives* + *no impact* + *minimal cost* → **tabletop exercise**.",
    ref: T + "ejercicios",
    tags: ["tabletop", "preparedness", "ir-plan"]
  },
  {
    id: "4.4-19",
    obj: "4.4",
    type: "order",
    diff: 2,
    stem: "Ransomware is spreading from a compromised workstation to file servers. Place the following response actions in the order the incident response team should perform them.",
    stem_es: "Un ransomware se propaga desde una estación comprometida a los servidores de archivos. Ordena las siguientes acciones de respuesta según debe ejecutarlas el equipo de respuesta a incidentes.",
    items: [
      "Isolate the affected hosts from the network using EDR containment",
      "Capture memory and forensic images of a sample of affected systems",
      "Remove persistence and close the initial access vector",
      "Rebuild systems from known-good images and restore data from verified clean backups",
      "Hold a lessons learned meeting and perform a root cause analysis"
    ],
    explanation: "**Threat response**: contener primero (aislar sin apagar, para conservar la RAM), **preservar evidencia** antes de erradicar, erradicar (persistencia y vector de entrada), recuperar desde copias limpias y cerrar con *lessons learned* y RCA.",
    ref: T + "threat-response",
    tags: ["threat-response", "ransomware", "containment"]
  }
];
