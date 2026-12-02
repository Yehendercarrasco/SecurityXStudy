// scripts/glossary/w09.mjs — Semana 09: Security automation (3.6)
export default [
  /* ---------------------------------------------------- scripting */
  {
    en: "Service account (non-human identity)",
    es: "Cuenta de servicio (identidad no humana)",
    def: "Identidad con la que se ejecuta una automatización (script, tarea programada, pipeline). Solo debe tener los permisos que necesita, credenciales gestionadas y todas sus acciones auditadas.",
    ex: "The scheduled job should run under a dedicated **service account** with read-only permissions, not under a domain admin account."
  },
  {
    en: "Execution policy (PowerShell)",
    es: "Directiva de ejecución de PowerShell",
    def: "Ajuste que decide si PowerShell carga scripts y si exige firma (Restricted, AllSigned, RemoteSigned, Unrestricted, Bypass). Evita ejecuciones accidentales, pero no es una frontera de seguridad: se salta con facilidad.",
    ex: "Setting the **execution policy** to AllSigned does not stop an attacker who pastes the script content directly into the console."
  },
  {
    en: "Script signing (to sign a script)",
    es: "Firma de scripts (Authenticode)",
    def: "Firmar un script con un certificado de firma de código para probar su origen y su integridad: cualquier cambio invalida la firma. Gana fuerza real cuando una política de control de aplicaciones (App Control/WDAC, AppLocker) solo confía en lo firmado.",
    ex: "The team must **sign** all administrative **scripts** with the internal code-signing certificate before they are deployed to servers."
  },
  {
    en: "Constrained Language Mode (CLM)",
    es: "Modo de lenguaje restringido",
    def: "Modo de PowerShell que bloquea las partes del lenguaje que más usan los atacantes (tipos .NET arbitrarios, Add-Type, objetos COM). Se aplica de forma robusta con App Control/WDAC o AppLocker; los scripts aprobados siguen en FullLanguage.",
    ex: "After application control was enforced, unapproved scripts ran in **Constrained Language Mode** and could no longer call arbitrary .NET methods."
  },
  {
    en: "Script block logging",
    es: "Registro de bloques de script",
    def: "Registro de PowerShell (evento 4104 en Microsoft-Windows-PowerShell/Operational) que guarda el contenido de cada bloque de script tal como se ejecuta, ya desofuscado. Clave para detectar e investigar.",
    ex: "Enable **script block logging** through Group Policy so the SIEM can see deobfuscated PowerShell commands."
  },
  {
    en: "Fail-fast scripting (set -euo pipefail)",
    es: "Scripts que fallan pronto",
    def: "En Bash, `set -e` detiene el script ante un error, `-u` trata las variables no definidas como error y `-o pipefail` hace fallar una tubería si falla cualquiera de sus comandos. Evita que un script siga actuando con datos rotos.",
    ex: "Add **set -euo pipefail** so the cleanup script stops instead of running rm with an empty variable."
  },
  {
    en: "Quoting (shell variables)",
    es: "Entrecomillado de variables",
    def: "Escribir `\"$var\"` para que el shell no parta el valor en palabras ni expanda comodines. Junto con `--` y los arrays, evita que un valor externo se convierta en varios argumentos u opciones.",
    ex: "Proper **quoting** of the file variable prevents a filename with spaces or wildcards from breaking the script."
  },
  {
    en: "Command injection",
    es: "Inyección de comandos",
    def: "Un dato externo acaba interpretado como parte de un comando del sistema, típicamente al entregar una cadena a un shell (eval, sh -c, shell=True). Se evita con listas de argumentos y validación por lista blanca.",
    ex: "Building the command with shell=True and a user-supplied hostname allowed **command injection** on the jump server."
  },
  {
    en: "Hardcoded credentials",
    es: "Credenciales incrustadas en el código",
    def: "Contraseñas, tokens o claves escritos en el script o en su configuración; acaban en el repositorio, en copias y en logs. Respuesta: revocar y rotar, moverlos a un gestor de secretos y activar el secret scanning.",
    ex: "The code review found **hardcoded credentials** for the SIEM API in a Python script stored in a shared repository."
  },
  {
    en: "Secrets manager (vault)",
    es: "Gestor de secretos (bóveda)",
    def: "Servicio que guarda secretos, los entrega solo a identidades autenticadas, los rota y audita cada acceso (HashiCorp Vault, AWS Secrets Manager, Azure Key Vault). La automatización lo consulta en tiempo de ejecución.",
    ex: "The playbook retrieves the API token from the **secrets manager** at runtime instead of reading it from a configuration file."
  },
  {
    en: "TLS certificate verification",
    es: "Verificación del certificado TLS",
    def: "Comprobar que el certificado del servidor es válido, lo emite una CA de confianza y corresponde a ese nombre. Desactivarla (verify=False, curl -k) permite un man-in-the-middle; con una CA interna se configura su bundle.",
    ex: "The script disabled **TLS certificate verification**, so an attacker on the network could intercept the API token."
  },
  /* ------------------------------------------- scheduling y eventos */
  {
    en: "Cron job (crontab)",
    es: "Tarea cron (tabla crontab)",
    def: "Tarea programada de Unix/Linux definida por cinco campos de tiempo (minuto, hora, día del mes, mes y día de la semana) y un comando. Los atacantes la usan para persistir, así que se inventaría y se revisa.",
    ex: "An unknown **cron job** that downloads and runs a script every five minutes is a strong indicator of persistence."
  },
  {
    en: "Scheduled task",
    es: "Tarea programada (Windows)",
    def: "Trabajo del Programador de tareas de Windows con un desencadenador (hora, inicio de sesión, evento) y una acción. Su creación genera el evento 4698 si se audita; es una técnica clásica de persistencia (ATT&CK T1053).",
    ex: "Event ID 4698 showed that a new **scheduled task** running encoded PowerShell was created at 03:12."
  },
  {
    en: "Event-based trigger",
    es: "Disparador por evento",
    def: "Automatización que se ejecuta cuando ocurre algo (una alerta, un commit, un cambio en la nube) en lugar de a una hora fija. Debe autenticar el evento, tolerar duplicados y evitar bucles.",
    ex: "An **event-based trigger** invokes the function whenever the audit log records a security group change."
  },
  {
    en: "Webhook",
    es: "Webhook (aviso por HTTP)",
    def: "Petición HTTP que un sistema envía a una URL cuando ocurre un evento. El receptor verifica su firma (normalmente un HMAC con un secreto compartido), valida el contenido y rechaza repeticiones.",
    ex: "The SOAR platform verifies the HMAC signature of every **webhook** before it starts the playbook."
  },
  /* ------------------------------------------------------------- IaC */
  {
    en: "Declarative configuration (vs. imperative)",
    es: "Configuración declarativa (frente a imperativa)",
    def: "Describir el estado final deseado y dejar que la herramienta calcule los pasos (Terraform, CloudFormation, Kubernetes). Lo imperativo enumera los pasos (un script de comandos) y no sabe por sí solo qué existe ya.",
    ex: "**Declarative configuration** makes drift easier to detect because the desired state is written down."
  },
  {
    en: "Drift detection (to detect drift)",
    es: "Detección de deriva",
    def: "Comparar la infraestructura real con la definida en código para encontrar cambios hechos fuera del pipeline (por ejemplo, en la consola). Lo cambiado se revierte o se lleva al código con un pull request.",
    ex: "Nightly **drift detection** revealed a firewall rule that had been added manually during an outage."
  },
  {
    en: "Immutable infrastructure",
    es: "Infraestructura inmutable",
    def: "Los servidores y contenedores no se modifican en producción: para cambiar o parchear se construye una imagen nueva y se reemplazan. Reduce el drift y simplifica el rollback.",
    ex: "With **immutable infrastructure**, the team patches by building a new image and redeploying instead of logging in to servers."
  },
  {
    en: "IaC scanning",
    es: "Escaneo de IaC",
    def: "Analizar plantillas de infraestructura (Terraform, CloudFormation, manifiestos de Kubernetes) antes del despliegue para detectar malas configuraciones, con herramientas como Checkov, Trivy o KICS.",
    ex: "**IaC scanning** in the pull request flagged a storage bucket with public access before it was created."
  },
  {
    en: "Policy as code (policy gate)",
    es: "Política como código (puerta de políticas)",
    def: "Reglas de la organización escritas en un lenguaje evaluable (Rego de OPA, Sentinel, cfn-guard, Kyverno) que el pipeline aplica sin intervención: si una regla dice deny, el cambio no pasa.",
    ex: "A **policy gate** blocked the deployment because the plan created a database without encryption at rest."
  },
  /* -------------------------------------------- configuration files */
  {
    en: "YAML",
    es: "YAML (formato de datos por indentación)",
    def: "Formato legible en el que la indentación con espacios define la estructura; admite comentarios. Es el de Kubernetes, Ansible y muchos pipelines. Ojo con los tipos implícitos y con la carga insegura.",
    ex: "The pipeline failed because a tab character was used for indentation in the **YAML** file."
  },
  {
    en: "Safe loading (YAML)",
    es: "Carga segura de YAML",
    def: "Usar el cargador que solo crea tipos básicos (en PyYAML, `yaml.safe_load`). Los cargadores completos pueden instanciar objetos arbitrarios y permitir la ejecución de código con un documento malicioso.",
    ex: "Replace yaml.load with **safe loading** to prevent arbitrary object deserialization from untrusted files."
  },
  {
    en: "XML external entity (XXE)",
    es: "Entidad externa XML",
    def: "Un documento XML declara una entidad que apunta a un archivo local o a una URL; si el parser la resuelve, filtra archivos o hace peticiones en nombre del servidor (SSRF). Se evita desactivando las DTD y las entidades externas.",
    ex: "The configuration importer was vulnerable to **XXE** because its parser resolved external entities."
  },
  {
    en: "JSON",
    es: "JSON (JavaScript Object Notation)",
    def: "Formato de intercambio estricto (RFC 8259): claves entre comillas dobles, sin comentarios y sin comas finales. Es el idioma de las APIs REST y de muchas políticas cloud.",
    ex: "The API returned a **JSON** array of findings that the script parsed and forwarded to the SIEM."
  },
  {
    en: "TOML",
    es: "TOML (Tom's Obvious, Minimal Language)",
    def: "Formato de configuración con tipos explícitos, tablas `[sección]` y comentarios con `#`, sin las conversiones implícitas de YAML. Muy usado en `pyproject.toml` y en herramientas modernas.",
    ex: "The scanner configuration is stored in a **TOML** file because it supports comments and strict types."
  },
  /* --------------------------------------------------- cloud y SDK */
  {
    en: "Software development kit (SDK)",
    es: "Kit de desarrollo de software",
    def: "Biblioteca que envuelve una API: firma las peticiones, reintenta, pagina y resuelve las credenciales. En la nube, los SDK (boto3, Azure SDK, Google Cloud) toman las credenciales del rol o de la identidad gestionada.",
    ex: "Use the cloud provider's **SDK** so the script inherits signed requests, retries and the default credential chain."
  },
  {
    en: "Managed identity (workload identity)",
    es: "Identidad gestionada (identidad de carga de trabajo)",
    def: "Identidad que el proveedor cloud asocia a una VM, función o pipeline y para la que emite credenciales temporales: el código no guarda claves. Equivalentes: IAM role (AWS), managed identity (Azure), cuenta de servicio vinculada (Google Cloud).",
    ex: "The automation runs with a **managed identity**, so no access keys are stored in the script."
  },
  {
    en: "Pagination",
    es: "Paginación",
    def: "Las APIs devuelven los resultados por páginas con un marcador (NextToken, nextLink, pageToken). Si el script no lo sigue, solo revisa la primera página y da una falsa sensación de cumplimiento.",
    ex: "The audit script missed 2,000 users because it did not handle **pagination**."
  },
  {
    en: "Rate limiting (throttling)",
    es: "Limitación de tasa",
    def: "Tope de peticiones que impone una API; al superarlo responde HTTP 429 o un error de throttling. La automatización reintenta con espera exponencial y jitter y respeta la cabecera Retry-After.",
    ex: "The enrichment playbook hit the threat intelligence API's **rate limit** and started receiving HTTP 429 responses."
  },
  /* ------------------------------------------------- IA generativa */
  {
    en: "Code assist (generative AI)",
    es: "Asistente de código con IA generativa",
    def: "Usar un modelo de IA para proponer, explicar o convertir código y documentación. El resultado es un borrador: requiere revisión humana y pasar por los mismos controles (SAST, SCA, secret scanning, pruebas).",
    ex: "Code produced with **code assist** must go through peer review and the same security scans as human-written code."
  },
  {
    en: "Package hallucination",
    es: "Paquete alucinado (slopsquatting)",
    def: "Una IA sugiere importar un paquete que no existe; un atacante puede registrar ese nombre con código malicioso. Se mitiga verificando cada dependencia y sirviéndolas desde un registro privado.",
    ex: "The AI-generated script referenced a non-existent library, a classic case of **package hallucination**."
  },
  {
    en: "Human-in-the-loop",
    es: "Humano en el circuito",
    def: "Punto de un flujo automático en el que una persona debe aprobar antes de seguir; se reserva para acciones de alto impacto, irreversibles o sobre activos críticos, con tiempo máximo de respuesta y escalado.",
    ex: "Disabling an executive's account requires **human-in-the-loop** approval in the playbook."
  },
  /* -------------------------------------- contenedores y parcheo */
  {
    en: "Containerization",
    es: "Contenerización",
    def: "Empaquetar una aplicación con sus dependencias en una imagen inmutable que se ejecuta aislada sobre el kernel del host. En automatización da entornos reproducibles y efímeros; se parchea reconstruyendo la imagen.",
    ex: "**Containerization** lets the SOC run exactly the same scanner version in every environment."
  },
  {
    en: "Deployment ring",
    es: "Anillo de despliegue",
    def: "Grupo de sistemas que recibe un cambio o parche en una fase concreta (canary, pilot, broad, critical). Pasar al anillo siguiente exige que la telemetría del anterior esté sana.",
    ex: "The patch is promoted to the next **deployment ring** only if crash rates stay below the threshold for 48 hours."
  },
  {
    en: "Canary deployment",
    es: "Despliegue canario",
    def: "Aplicar primero un cambio a un grupo pequeño y representativo para detectar problemas antes de extenderlo; el nombre viene del canario que avisaba del gas en las minas.",
    ex: "A **canary deployment** to 2% of the endpoints revealed that the update broke the VPN client."
  },
  {
    en: "Maintenance window",
    es: "Ventana de mantenimiento",
    def: "Franja acordada en la que se permiten cambios y reinicios con el menor impacto en el negocio. Un parche urgente puede adelantarse con un cambio de emergencia aprobado.",
    ex: "Servers are patched automatically during the Sunday **maintenance window** under a pre-approved standard change."
  },
  {
    en: "Rollback (to roll back)",
    es: "Reversión (volver atrás)",
    def: "Volver al estado anterior cuando un cambio falla: desinstalar el parche, restaurar un snapshot o desplegar la imagen previa. Se planifica y se prueba antes del cambio, no durante la crisis.",
    ex: "The pipeline **rolled back** the update automatically when the health checks failed."
  },
  /* ------------------------------------------- contención y SOAR */
  {
    en: "Auto-containment",
    es: "Contención automática",
    def: "Acción de respuesta que la plataforma (EDR, XDR, SOAR) ejecuta sin esperar a un analista cuando la detección supera un umbral: aislar un equipo, deshabilitar una cuenta, bloquear un indicador.",
    ex: "**Auto-containment** isolated the workstation within seconds of the ransomware detection."
  },
  {
    en: "Host isolation (to isolate a host)",
    es: "Aislamiento de un equipo",
    def: "Cortar la red de un equipo salvo el canal con la consola del EDR, para frenar la propagación y conservar la evidencia en memoria y disco. Es reversible, a diferencia de apagar o reinstalar.",
    ex: "The analyst chose to **isolate the host** instead of shutting it down to preserve volatile evidence."
  },
  {
    en: "Circuit breaker (automation guardrail)",
    es: "Cortacircuitos (freno de la automatización)",
    def: "Guardarraíl que detiene una automatización cuando supera un límite (por ejemplo, más de N aislamientos por hora) y pasa la decisión a una persona. Evita que un falso positivo provoque una caída masiva.",
    ex: "A **circuit breaker** paused auto-containment after the playbook tried to isolate 40 hosts in five minutes."
  },
  {
    en: "Security orchestration, automation, and response (SOAR)",
    es: "Orquestación, automatización y respuesta de seguridad",
    def: "Plataforma que conecta herramientas por API (orquestación), ejecuta tareas sin intervención (automatización) y gestiona casos, aprobaciones y métricas (respuesta). Funciona con playbooks.",
    ex: "The SOC deployed **SOAR** to automate phishing triage across the email gateway, the EDR and the ticketing system."
  },
  {
    en: "Playbook",
    es: "Playbook (guía de respuesta con decisiones)",
    def: "Flujo de respuesta para un tipo de incidente, con disparador, ramas de decisión, roles y acciones; en SOAR es el flujo automatizado. Responde a «qué hacemos y cuándo».",
    ex: "The phishing **playbook** enriches the indicators, scores the email and decides whether to purge it."
  },
  {
    en: "Runbook",
    es: "Runbook (procedimiento paso a paso)",
    def: "Instrucciones detalladas para ejecutar una tarea concreta de forma repetible (aislar un equipo, rotar una clave); suele ser la pieza automatizable que un playbook invoca. Responde a «cómo se hace».",
    ex: "The **runbook** lists the exact steps to reset a compromised user's credentials and revoke active sessions."
  },
  {
    en: "Enrichment (to enrich an alert)",
    es: "Enriquecimiento",
    def: "Añadir contexto automáticamente a una alerta o indicador: reputación, geolocalización, dueño y criticidad del activo, historial del usuario, veredicto del sandbox.",
    ex: "The playbook **enriches** each URL with threat intelligence reputation before the analyst reviews the case."
  },
  {
    en: "Case management",
    es: "Gestión de casos",
    def: "Registro central de cada incidente con artefactos, decisiones, aprobaciones, acciones, tiempos y responsables. Da el rastro de auditoría y las métricas (MTTD, MTTR).",
    ex: "SOAR **case management** keeps an audit trail of who approved each containment action."
  },
  /* ------------------------------------- escaneo, reporting y SCAP */
  {
    en: "Credentialed scan",
    es: "Escaneo con credenciales (autenticado)",
    def: "El escáner inicia sesión en el sistema (SSH, WinRM, SMB) para leer paquetes, parches y configuración. Es mucho más preciso que el no autenticado, pero exige proteger y limitar la cuenta de escaneo.",
    ex: "A **credentialed scan** reduced false positives because the scanner could read the installed package versions."
  },
  {
    en: "Agent-based scanning",
    es: "Escaneo con agente",
    def: "Un agente instalado en cada equipo recoge inventario y vulnerabilidades y los envía a la consola aunque el equipo esté fuera de la red. Lo agentless escanea por red o por API sin instalar nada.",
    ex: "**Agent-based scanning** is the best option for remote laptops that rarely connect to the corporate network."
  },
  {
    en: "Security Content Automation Protocol (SCAP)",
    es: "Protocolo de automatización de contenido de seguridad",
    def: "Conjunto de especificaciones del NIST (SP 800-126) para expresar checklists, pruebas, identificadores y puntuaciones de forma legible por máquina, de modo que distintas herramientas evalúen e informen igual.",
    ex: "The agency uses **SCAP**-validated tools to automate configuration compliance checks against its baselines."
  },
  {
    en: "Extensible Configuration Checklist Description Format (XCCDF)",
    es: "Formato de descripción de checklists de configuración",
    def: "Lenguaje XML de SCAP para benchmarks: reglas, perfiles (CIS, STIG), remediaciones y resultados por regla (pass, fail, notapplicable...). Dice QUÉ se exige y delega las pruebas técnicas en OVAL.",
    ex: "The **XCCDF** results showed that 12 rules failed in the CIS Level 1 profile."
  },
  {
    en: "Open Vulnerability and Assessment Language (OVAL)",
    es: "Lenguaje abierto de vulnerabilidades y evaluación",
    def: "Lenguaje XML que describe CÓMO comprobar el estado de una máquina: definiciones con criterios, tests, objetos (qué mirar) y estados (valor esperado). Sirve para configuración, parches y vulnerabilidades.",
    ex: "The **OVAL** definition checks whether the installed package version is lower than the fixed version."
  },
  {
    en: "Common Platform Enumeration (CPE)",
    es: "Enumeración común de plataformas",
    def: "Nombre estructurado de un producto (aplicación, sistema operativo o hardware) con fabricante, producto y versión; permite saber a qué plataformas aplica una regla o una vulnerabilidad.",
    ex: "The scanner uses **CPE** names to match installed software against the vulnerability database."
  },
  {
    en: "Common Vulnerabilities and Exposures (CVE)",
    es: "Vulnerabilidades y exposiciones comunes",
    def: "Identificador único y público de una vulnerabilidad concreta (CVE-año-número), asignado por una CNA. Identifica, no puntúa: la gravedad la da CVSS.",
    ex: "The advisory lists the **CVE** identifiers fixed by the update so they can be tracked in the ticketing system."
  },
  {
    en: "Common Vulnerability Scoring System (CVSS)",
    es: "Sistema común de puntuación de vulnerabilidades",
    def: "Estándar de FIRST que calcula una severidad de 0.0 a 10.0 a partir de un vector de métricas (vector de ataque, complejidad, privilegios, interacción, impacto). Mide gravedad técnica, no probabilidad ni contexto.",
    ex: "The **CVSS** base score is 9.8, but the asset is isolated, so the remediation priority is lower."
  },
  /* -------------------------------------------- workflow automation */
  {
    en: "Workflow automation",
    es: "Automatización de flujos de trabajo",
    def: "Automatizar el proceso que rodea a una tarea de seguridad: tickets, aprobaciones, recordatorios, escalados y cierre. Debe respetar la segregación de funciones y dejar rastro de auditoría.",
    ex: "**Workflow automation** opens a ticket for each critical finding, assigns it to the asset owner and closes it after a clean rescan."
  },
  {
    en: "ChatOps",
    es: "ChatOps (operaciones desde el chat)",
    def: "Ejecutar y aprobar acciones operativas desde una herramienta de chat mediante un bot integrado con SOAR o CI/CD. Exige autenticación fuerte, autorización por rol, aprobación de otra persona y registro.",
    ex: "The on-call engineer approved the containment request through **ChatOps**, and the bot logged the decision in the case."
  }
];
