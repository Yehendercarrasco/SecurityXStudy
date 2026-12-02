// scripts/glossary/w12.mjs — Semana 12: threat hunting, threat intelligence e incident response analysis (4.3, 4.4)
export default [
  {
    en: "Threat hunting",
    es: "Caza de amenazas",
    def: "Búsqueda proactiva e iterativa, guiada por una hipótesis y con mentalidad de *assume breach*, de adversarios que evadieron los controles automáticos.",
    ex: "Adopting an **assume breach** mindset, the team will **proactively hunt** for the lateral movement TTPs described in the ISAC report."
  },
  {
    en: "Hypothesis-driven hunt",
    es: "Hunt guiado por hipótesis",
    def: "Hunt que parte de un enunciado comprobable sobre una TTP y busca los datos que lo confirman o lo refutan.",
    ex: "Which of the following is the BEST **hypothesis** to start a hunt for credential theft?"
  },
  {
    en: "Dwell time",
    es: "Tiempo de permanencia",
    def: "Tiempo que un atacante permanece sin ser detectado dentro del entorno.",
    ex: "The primary goal of the hunting program is to **reduce dwell time**."
  },
  {
    en: "Adversary emulation",
    es: "Emulación de adversarios",
    def: "Ejercicio que reproduce las TTPs documentadas de un actor concreto (plan basado en ATT&CK) para medir detección y respuesta.",
    ex: "An **adversary emulation engagement** revealed three techniques that generated no alerts."
  },
  {
    en: "Internal reconnaissance",
    es: "Reconocimiento interno",
    def: "Mapear el propio entorno (activos, cuentas, rutas de ataque) o detectar la enumeración interna que hace el atacante.",
    ex: "**Internal reconnaissance** identified an unmanaged server and an attack path to Domain Admins."
  },
  {
    en: "Honeypot",
    es: "Honeypot (sistema señuelo)",
    def: "Sistema señuelo sin uso legítimo: cualquier interacción con él es sospechosa por definición.",
    ex: "A **honeypot** placed in the server VLAN alerted on an RDP login attempt."
  },
  {
    en: "Honeynet",
    es: "Honeynet (red señuelo)",
    def: "Red de honeypots que simula un segmento creíble para observar el movimiento lateral y TTPs completas.",
    ex: "The **honeynet** captured the attacker's full lateral movement sequence."
  },
  {
    en: "Honeytoken",
    es: "Honeytoken (dato trampa)",
    def: "Dato falso (credencial, clave de API, registro) cuyo simple uso revela un compromiso con altísima fidelidad.",
    ex: "Use of the **honeytoken** credential confirmed that an intruder had read the scripts share."
  },
  {
    en: "User and entity behavior analytics (UEBA)",
    es: "Analítica de comportamiento de usuarios y entidades",
    def: "Baselines por usuario y por entidad que puntúan el riesgo de las desviaciones (UBA si solo modela usuarios).",
    ex: "**UEBA** flagged impossible travel for the finance manager's account."
  },
  {
    en: "Open-source intelligence (OSINT)",
    es: "Inteligencia de fuentes abiertas",
    def: "Información pública útil para inteligencia: avisos, feeds abiertos, certificate transparency logs, redes sociales.",
    ex: "**OSINT** from certificate transparency logs revealed a lookalike domain registered yesterday."
  },
  {
    en: "Dark web monitoring",
    es: "Monitorización de la dark web",
    def: "Vigilancia de foros, mercados y leak sites para detectar credenciales, accesos en venta o datos de la organización.",
    ex: "**Dark web monitoring** detected an access broker selling VPN credentials for the company."
  },
  {
    en: "Information Sharing and Analysis Center (ISAC)",
    es: "Centro sectorial de intercambio y análisis de información",
    def: "Organización sectorial que analiza y distribuye inteligencia y alertas entre sus miembros.",
    ex: "The hospital joined the sector **ISAC** to receive timely, relevant threat alerts."
  },
  {
    en: "Admiralty code",
    es: "Código Almirantazgo (sistema OTAN)",
    def: "Calificación independiente de la fiabilidad de la fuente (A-F) y de la credibilidad de la información (1-6).",
    ex: "The report was rated **B2**: a usually reliable source with probably true information."
  },
  {
    en: "Traffic Light Protocol (TLP)",
    es: "Protocolo del semáforo",
    def: "Etiquetas de FIRST (RED, AMBER+STRICT, AMBER, GREEN, CLEAR) que indican con quién puede compartirse la información.",
    ex: "The advisory is marked **TLP:AMBER+STRICT**, so it must stay within our organization."
  },
  {
    en: "Counterintelligence",
    es: "Contrainteligencia",
    def: "Actividades para detectar, engañar y frustrar la recolección de información del adversario sobre la organización.",
    ex: "Seeding decoy documents and monitoring lookalike domains are **counterintelligence** measures."
  },
  {
    en: "Operational security (OPSEC)",
    es: "Seguridad operacional",
    def: "Proteger la información y las acciones de la investigación para no alertar ni informar al adversario.",
    ex: "To preserve **OPSEC**, the analyst **searched the hash** instead of uploading the file."
  },
  {
    en: "Sock puppet",
    es: "Cuenta de investigación (identidad ficticia)",
    def: "Identidad en línea aprobada por legal que permite investigar sin revelar a la organización.",
    ex: "Researchers used a **sock puppet** account to monitor the ransomware group's forum."
  },
  {
    en: "Out-of-band communication",
    es: "Comunicación fuera de banda",
    def: "Canal alternativo (teléfono, mensajería independiente) usado cuando el canal habitual puede estar comprometido.",
    ex: "Because email may be compromised, the IR team switched to **out-of-band communication**."
  },
  {
    en: "Tip-off",
    es: "Alertar al adversario",
    def: "Revelar sin querer al atacante que ha sido descubierto, lo que le permite cambiar de táctica o destruir evidencia.",
    ex: "Blocking indicators one at a time may **tip off** the threat actor before containment is ready."
  },
  {
    en: "Threat intelligence platform (TIP)",
    es: "Plataforma de inteligencia de amenazas",
    def: "Sistema que agrega, normaliza, enriquece, puntúa, caduca y distribuye indicadores e inteligencia.",
    ex: "A **TIP** **deduplicates** indicators from five feeds and pushes them to the firewall."
  },
  {
    en: "STIX",
    es: "STIX (formato de inteligencia)",
    def: "Formato JSON estandarizado por OASIS para expresar inteligencia de amenazas y sus relaciones.",
    ex: "The partner shares indicators as **STIX 2.1** objects inside a bundle."
  },
  {
    en: "TAXII",
    es: "TAXII (transporte de inteligencia)",
    def: "Protocolo de OASIS (API REST sobre HTTPS) para intercambiar inteligencia, normalmente en formato STIX.",
    ex: "The TIP **polls the TAXII collection** every hour for new indicators."
  },
  {
    en: "Sighting",
    es: "Sighting (avistamiento)",
    def: "Objeto de relación de STIX que indica que algo (un indicator, un malware) se vio, dónde y cuántas veces.",
    ex: "Submit a **sighting** to tell the ISAC the indicator was observed in our network."
  },
  {
    en: "Sigma rule",
    es: "Regla Sigma",
    def: "Detección genérica en YAML sobre logs que se convierte a la consulta de cualquier SIEM.",
    ex: "Write the detection as a **Sigma rule** so partners can **convert** it to their own SIEM."
  },
  {
    en: "YARA rule",
    es: "Regla YARA",
    def: "Descripción de archivos o regiones de memoria mediante strings y una condición booleana.",
    ex: "The **YARA rule** matched four binaries in users' temporary folders."
  },
  {
    en: "RITA",
    es: "RITA (análisis de logs de Zeek)",
    def: "Herramienta de código abierto que analiza logs de Zeek para detectar beaconing, conexiones largas y túneles DNS.",
    ex: "**RITA** scored the connection pair at 98% for beaconing."
  },
  {
    en: "Beaconing",
    es: "Beaconing (balizamiento)",
    def: "Conexiones periódicas de un implante hacia su servidor de C2, a menudo con un pequeño jitter.",
    ex: "Regular five-minute **beaconing** to an unknown IP address suggests a compromised host."
  },
  {
    en: "Snort rule",
    es: "Regla Snort",
    def: "Firma de IDS/IPS formada por un header (acción, protocolo, direcciones, puertos, dirección) y unas options.",
    ex: "The **Snort rule** fired on the check-in URI but could not block it because the sensor is on a SPAN port."
  },
  {
    en: "Indicator of compromise (IoC)",
    es: "Indicador de compromiso",
    def: "Artefacto que evidencia una intrusión ya ocurrida: hash, IP, dominio, clave de registro.",
    ex: "The **IoCs** were blocked, but the attacker rotated its infrastructure within hours."
  },
  {
    en: "Indicator of attack (IoA)",
    es: "Indicador de ataque",
    def: "Comportamiento que revela un ataque en curso con independencia de la herramienta usada.",
    ex: "An **IoA** detects LSASS memory access regardless of the dumping tool."
  },
  {
    en: "Tactics, techniques, and procedures (TTPs)",
    es: "Tácticas, técnicas y procedimientos",
    def: "Cómo opera un adversario: el objetivo de cada fase, el método y su implementación concreta.",
    ex: "Detecting **TTPs** forces the adversary to change its behavior, not just its tools."
  },
  {
    en: "Pyramid of Pain",
    es: "Pirámide del dolor",
    def: "Modelo de David J. Bianco que ordena los indicadores según lo que le cuesta al atacante cambiarlos.",
    ex: "According to the **Pyramid of Pain**, hash values are the easiest indicators for attackers to change."
  },
  {
    en: "Detonation",
    es: "Detonación",
    def: "Ejecutar una muestra en un entorno aislado e instrumentado para observar su comportamiento.",
    ex: "**Detonate** the attachment in the sandbox before releasing the quarantined emails."
  },
  {
    en: "Sandbox",
    es: "Sandbox (entorno aislado de análisis)",
    def: "Máquina virtual aislada e instrumentada para el análisis dinámico; un informe limpio no prueba que la muestra sea benigna.",
    ex: "The **sandbox** report showed a scheduled task created for persistence."
  },
  {
    en: "IoC extraction",
    es: "Extracción de IoCs",
    def: "Obtener del análisis los indicadores accionables (hashes, dominios, IPs, mutex) y descartar los legítimos.",
    ex: "During **IoC extraction**, the analyst excluded the operating system's connectivity-check domain."
  },
  {
    en: "Fuzzy hashing",
    es: "Hash de similitud (difuso)",
    def: "Hashes que permiten medir la similitud entre archivos, como ssdeep (0-100) o TLSH (distancia).",
    ex: "**Fuzzy hashing** linked the new sample to a known loader family despite a different SHA-256."
  },
  {
    en: "Import hash (imphash)",
    es: "Hash de importaciones",
    def: "MD5 de la lista ordenada de funciones importadas por un ejecutable PE; agrupa binarios compilados del mismo código.",
    ex: "Both samples share the same **imphash**, which suggests the same source code and build process."
  },
  {
    en: "Code stylometry",
    es: "Estilometría de código",
    def: "Análisis del estilo del código para relacionar variantes, detectar reutilización o apoyar la atribución.",
    ex: "**Code stylometry** helped match the variant, but attribution required more evidence."
  },
  {
    en: "False flag",
    es: "Falsa bandera",
    def: "Artefactos plantados a propósito para atribuir un ataque a otro actor.",
    ex: "The forged Rich header was a **false flag** pointing to another threat group."
  },
  {
    en: "Disassembly",
    es: "Desensamblado",
    def: "Traducción del código máquina de un binario a instrucciones en lenguaje ensamblador.",
    ex: "**Disassemble** the stripped binary to locate the decryption routine."
  },
  {
    en: "Decompilation",
    es: "Descompilación",
    def: "Reconstrucción aproximada de código de alto nivel a partir de un binario o de byte code.",
    ex: "**Decompiling** the .NET assembly revealed the hardcoded C2 configuration."
  },
  {
    en: "Byte code",
    es: "Código intermedio (byte code)",
    def: "Código para una máquina virtual (JVM, .NET CLR, Python) que conserva metadatos y se descompila con alta fidelidad.",
    ex: "Java **byte code** can usually be decompiled close to the original source."
  },
  {
    en: "Order of volatility",
    es: "Orden de volatilidad",
    def: "Principio del RFC 3227: recoger primero la evidencia que antes desaparece (RAM antes que disco).",
    ex: "Following the **order of volatility**, **capture memory** before imaging the disk."
  },
  {
    en: "Memory acquisition",
    es: "Adquisición de memoria",
    def: "Volcado de la RAM con herramientas de confianza para analizarlo, por ejemplo con Volatility.",
    ex: "**Memory acquisition** is required because the malware is fileless."
  },
  {
    en: "Forensic image",
    es: "Imagen forense",
    def: "Copia bit a bit de un medio (incluido el espacio no asignado), hecha con write blocker y verificada por hash.",
    ex: "Create a **forensic image** with a write blocker and **verify its hash** before analysis."
  },
  {
    en: "Chain of custody",
    es: "Cadena de custodia",
    def: "Registro documentado de quién recogió y manejó la evidencia, cuándo, dónde, cómo y en cada transferencia.",
    ex: "An undocumented transfer breaks the **chain of custody** and may make the evidence inadmissible."
  },
  {
    en: "Legal hold",
    es: "Retención legal",
    def: "Obligación de preservar la información potencialmente relevante para un litigio y suspender su borrado.",
    ex: "After legal counsel issued a **legal hold**, log rotation and laptop reimaging were suspended."
  },
  {
    en: "Timestomping",
    es: "Falsificación de marcas de tiempo",
    def: "Alteración de las marcas de tiempo (MACB) de un archivo para ocultar cuándo llegó.",
    ex: "A mismatch between $STANDARD_INFORMATION and $FILE_NAME indicates **timestomping**."
  },
  {
    en: "Prefetch",
    es: "Prefetch (artefacto de Windows)",
    def: "Archivos .pf que registran la ejecución de programas: número de ejecuciones y últimas horas.",
    ex: "The **Prefetch** file proves the tool was executed three times."
  },
  {
    en: "Email header analysis",
    es: "Análisis de cabeceras de correo",
    def: "Leer las líneas Received de abajo arriba, Return-Path, Reply-To y Authentication-Results para hallar el origen real.",
    ex: "**Email header analysis** showed the first hop was an unrelated mail server."
  },
  {
    en: "EXIF metadata",
    es: "Metadatos EXIF",
    def: "Metadatos de una imagen: dispositivo, número de serie, software, fecha de captura y GPS.",
    ex: "The **EXIF** data placed the photo inside the R&D lab."
  },
  {
    en: "JTAG",
    es: "JTAG (interfaz de prueba y depuración)",
    def: "Interfaz IEEE 1149.1 usada en forense para leer la memoria de dispositivos embebidos a través del Test Access Port.",
    ex: "Investigators used **JTAG** to dump the flash memory of the damaged IoT camera."
  },
  {
    en: "File carving",
    es: "Recuperación por firmas",
    def: "Extraer archivos del espacio no asignado por sus cabeceras y pies, sin depender de los metadatos del sistema de archivos.",
    ex: "**File carving** recovered deleted JPEG files from unallocated space."
  },
  {
    en: "Slack space",
    es: "Espacio residual",
    def: "Espacio sobrante del último clúster de un archivo, que puede contener restos de datos anteriores.",
    ex: "Fragments of the deleted spreadsheet were found in **slack space**."
  },
  {
    en: "Super timeline",
    es: "Línea de tiempo combinada",
    def: "Línea de tiempo que combina artefactos de muchas fuentes, normalizados a UTC, en una sola vista.",
    ex: "Build a **super timeline** with Plaso to **correlate** host and network events."
  },
  {
    en: "Root cause analysis (RCA)",
    es: "Análisis de causa raíz",
    def: "Identificar el fallo de fondo (control o proceso) para evitar que el incidente se repita.",
    ex: "The **root cause analysis** found an MFA exception that was never reviewed."
  },
  {
    en: "Tabletop exercise",
    es: "Ejercicio de mesa",
    def: "Debate guiado sobre un escenario para validar roles, decisiones y comunicación sin impacto en producción.",
    ex: "A **tabletop exercise** is the LEAST disruptive way to validate the IR plan with executives."
  },
  {
    en: "Cloud workload protection platform (CWPP)",
    es: "Plataforma de protección de cargas de trabajo en la nube",
    def: "Protección en tiempo de ejecución de VMs, contenedores y serverless en entornos híbridos y multicloud.",
    ex: "The **CWPP** captured forensic data before the compromised container was terminated."
  },
  {
    en: "Insider threat",
    es: "Amenaza interna",
    def: "Riesgo de daño causado por alguien con acceso legítimo: malicioso, negligente o con la cuenta comprometida.",
    ex: "Mass downloads after a resignation notice are a classic **insider threat** indicator."
  },
  {
    en: "Isolate the host",
    es: "Aislar el equipo",
    def: "Contención que corta la red del equipo (por ejemplo, desde el EDR) sin apagarlo, para conservar la evidencia volátil.",
    ex: "The FIRST step is to **isolate the host** while preserving memory for analysis."
  }
];
