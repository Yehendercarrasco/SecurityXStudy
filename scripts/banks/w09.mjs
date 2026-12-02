// scripts/banks/w09.mjs — Semana 09: Security automation (3.6)
const T = "semana-09-eng-automation/teoria.html#";

export default [
  /* ------------------------------------------------------- scripting */
  {
    id: "3.6-01",
    obj: "3.6",
    type: "single",
    diff: 2,
    stem: "A security engineer discovers that attackers ran unsigned PowerShell scripts on several file servers even though the execution policy is set to AllSigned through Group Policy. The engineer must prevent unapproved scripts from using the full PowerShell language while still allowing the operations team's signed automation to run. Which of the following BEST meets this requirement?",
    stem_es: "Un ingeniero de seguridad descubre que unos atacantes ejecutaron scripts de PowerShell sin firmar en varios servidores de archivos, aunque la directiva de ejecución está en AllSigned por GPO. Debe impedir que los scripts no aprobados usen el lenguaje completo de PowerShell, sin dejar de permitir la automatización firmada del equipo de operaciones. ¿Qué opción cumple MEJOR este requisito?",
    choices: [
      "Set the execution policy to Restricted at the MachinePolicy scope so that it overrides any local setting",
      "Deploy an App Control for Business (WDAC) policy that allows only scripts signed by the team",
      "Enable PowerShell transcription on the servers and forward all transcripts to the SIEM for review",
      "Remove the Windows PowerShell 2.0 engine from the servers to prevent downgrade attacks"
    ],
    answer: 1,
    rationale: [
      "Restricted impide ejecutar archivos .ps1, pero la execution policy no es una frontera de seguridad: se salta pegando el contenido en la consola, con `-EncodedCommand` o con `-ExecutionPolicy Bypass`. Además rompería la automatización legítima.",
      "Con una política de application control que solo confía en lo firmado por el equipo, PowerShell ejecuta los scripts aprobados en FullLanguage y todo lo demás en **Constrained Language Mode**: lo impone el sistema operativo, no es una preferencia del usuario.",
      "La transcripción ayuda a detectar e investigar (control detectivo), pero no impide que un script no aprobado use el lenguaje completo.",
      "Quitar PowerShell 2.0 es una buena práctica (el motor antiguo no tiene script block logging ni AMSI), pero por sí solo no limita qué scripts usan el lenguaje completo."
    ],
    explanation: "La **execution policy** evita ejecuciones accidentales, pero no es un control de seguridad. El control real es **application control** (App Control for Business/WDAC o AppLocker), que fuerza **Constrained Language Mode** en lo no aprobado y deja en FullLanguage los scripts firmados de confianza. Pistas: *even though the execution policy is set to AllSigned* + *prevent unapproved scripts from using the full language* + *signed automation*.",
    ref: T + "powershell",
    tags: ["powershell", "clm", "app-control", "script-signing"]
  },
  {
    id: "3.6-02",
    obj: "3.6",
    type: "multi",
    diff: 2,
    stem: "A SOC engineer is reviewing a Python script that enriches alerts by calling an internal threat intelligence API. The <code>ip</code> value comes from fields of SIEM alerts, and the script will run every five minutes from a shared automation server.<pre>API_TOKEN = \"tk_EXAMPLE_51f0c2a9\"\nresp = requests.get(TI_URL + \"/lookup?ip=\" + ip,\n                    headers={\"Authorization\": \"Bearer \" + API_TOKEN},\n                    verify=False)\nsubprocess.run(\"nslookup \" + ip, shell=True)</pre>Which of the following changes should the engineer require before approving the script?",
    stem_es: "Un ingeniero del SOC revisa un script de Python que enriquece alertas llamando a una API interna de threat intelligence. El valor <code>ip</code> procede de campos de las alertas del SIEM y el script se ejecutará cada cinco minutos desde un servidor de automatización compartido. ¿Qué cambios debe exigir antes de aprobarlo?",
    choices: [
      "Load the token at runtime from a secrets manager or from a variable injected by the scheduler",
      "Enable certificate verification and point it at the internal CA bundle if the API uses a private CA",
      "Pass the command to subprocess as an argument list without a shell, after validating the IP address",
      "Base64-encode the token in the source code so that it is no longer stored in plaintext",
      "Wrap the whole script in a try/except block that silently ignores every exception",
      "Call the API over plain HTTP inside the internal network to avoid certificate errors"
    ],
    answer: [0, 1, 2],
    rationale: [
      "Un token en el código acaba en el repositorio, en las copias y en el historial; se obtiene en tiempo de ejecución (gestor de secretos o variable inyectada) y, como ya estuvo expuesto, se revoca y se rota.",
      "`verify=False` desactiva la validación del certificado y permite un man-in-the-middle que robaría el token; con una CA interna se indica su bundle (`verify=\"/ruta/ca.pem\"`).",
      "Con `shell=True` y concatenación, un valor como `8.8.8.8; curl ... | sh` ejecuta comandos. Una lista de argumentos sin shell, más validación (por ejemplo, con `ipaddress.ip_address`), lo evita.",
      "Base64 es una codificación reversible, no un cifrado: el secreto sigue en el código.",
      "Silenciar todas las excepciones oculta fallos y ataques; lo correcto es manejar errores concretos y registrarlos.",
      "Pasar a HTTP envía el token en claro por la red: empeora el problema en vez de resolverlo."
    ],
    explanation: "Los tres errores clásicos de un script de automatización: **hardcoded credentials**, **TLS verification disabled** y **command injection** por construir un comando con entrada externa (`shell=True`). De paso: `requests` no tiene timeout por defecto, así que conviene añadir `timeout=`. Pistas: *the ip value comes from SIEM alerts* (dato no confiable) + *shared automation server*.",
    ref: T + "python",
    tags: ["python", "secrets", "tls", "command-injection"]
  },
  {
    id: "3.6-03",
    obj: "3.6",
    type: "single",
    diff: 1,
    stem: "A nightly cron job on a Linux backup server runs the following script as root:<pre>#!/bin/bash\nsource /etc/backup.conf\nrm -rf \"$BACKUP_DIR\"/*</pre>After a configuration change removed the BACKUP_DIR line from the file, the job deleted most of the server's filesystem. Which of the following changes would BEST have prevented this outcome?",
    stem_es: "Una tarea cron nocturna de un servidor Linux de copias ejecuta como root el script anterior. Tras un cambio de configuración que eliminó la línea BACKUP_DIR del archivo, la tarea borró casi todo el sistema de archivos. ¿Qué cambio habría evitado MEJOR este resultado?",
    choices: [
      "Move the job to the weekly maintenance window so that a failure affects fewer backup cycles",
      "Redirect all output to /dev/null so that cron does not email partial errors to the administrators",
      "Add set -euo pipefail and use ${BACKUP_DIR:?} so that the script stops when the variable is empty",
      "Replace the double quotes around the variable with single quotes to prevent word splitting"
    ],
    answer: 2,
    rationale: [
      "Cambiar la frecuencia no cambia el resultado: el primer día que falte la variable, el borrado ocurre igual.",
      "Silenciar la salida esconde el problema; no impide el borrado.",
      "Con `set -u`, una variable no definida es un error que detiene el script, y `${BACKUP_DIR:?}` aborta también si está vacía: el `rm` nunca llega a ejecutarse sobre `/*`. `-e` y `pipefail` hacen que cualquier otro fallo detenga el script.",
      "Entre comillas simples el shell no expande la variable: el comando trabajaría con el texto literal `$BACKUP_DIR`. No es una defensa, es otro error."
    ],
    explanation: "**Fail fast**: `set -euo pipefail` y `${VAR:?}` en todo comando destructivo; y la tarea no debería ejecutarse como root si no lo necesita (**least privilege**). Pista: *removed the line* + *deleted most of the filesystem* = variable vacía que convierte `\"$BACKUP_DIR\"/*` en `/*`.",
    ref: T + "bash",
    tags: ["bash", "cron", "fail-fast"]
  },
  /* ------------------------------------------------ event triggers */
  {
    id: "3.6-04",
    obj: "3.6",
    type: "single",
    diff: 3,
    stem: "A company's SOAR platform exposes a public HTTPS endpoint that receives webhooks from a SaaS email security service. Each webhook can start a playbook that quarantines messages and disables user accounts. A penetration test showed that anyone who learns the endpoint URL can submit a crafted request and disable arbitrary accounts. Which of the following is the BEST control to add?",
    stem_es: "La plataforma SOAR de una empresa expone un endpoint HTTPS público que recibe webhooks de un servicio SaaS de seguridad de correo. Cada webhook puede iniciar un playbook que pone mensajes en cuarentena y deshabilita cuentas. Un pentest demostró que cualquiera que conozca la URL puede enviar una petición manipulada y deshabilitar cuentas arbitrarias. ¿Cuál es el MEJOR control que se puede añadir?",
    choices: [
      "Verify an HMAC signature on each request body and reject stale timestamps or reused event IDs",
      "Move the endpoint to a long, unpredictable URL path and rotate that path at the end of every quarter",
      "Enforce TLS 1.3 on the endpoint, disable legacy cipher suites and enable HSTS for the domain",
      "Rate-limit the endpoint so that no more than ten webhook requests per minute reach the playbook"
    ],
    answer: 0,
    rationale: [
      "La firma **HMAC** del cuerpo con un secreto compartido prueba que el mensaje viene del emisor legítimo y que no se modificó; rechazar marcas de tiempo antiguas e IDs ya procesados impide reenviar una petición capturada (*replay*).",
      "Una URL secreta es seguridad por oscuridad: se filtra en logs, proxies o historiales y no autentica a quien envía.",
      "TLS protege el canal y autentica al servidor, no al emisor: cualquiera puede abrir una sesión TLS válida contra el endpoint.",
      "Limitar la tasa reduce el volumen, pero diez peticiones falsas por minuto siguen deshabilitando cuentas."
    ],
    explanation: "Un **event-based trigger** que dispara acciones debe **autenticar el evento**. El patrón estándar de los webhooks es una firma **HMAC** del cuerpo (por ejemplo, la cabecera `X-Hub-Signature-256` de GitHub) más protección **anti-replay** y procesamiento **idempotente**. Pistas: *anyone who learns the URL* + *crafted request*.",
    ref: T + "event-triggers",
    tags: ["webhook", "hmac", "event-trigger", "soar"]
  },
  /* ------------------------------------------------------------ IaC */
  {
    id: "3.6-05",
    obj: "3.6",
    type: "multi",
    diff: 2,
    stem: "A cloud team manages 300 accounts with Terraform. Auditors found storage buckets created without encryption and several security group rules that engineers added manually in the console during incidents. The CISO asks for controls that block non-compliant resources before they are created and that detect changes made outside the pipeline. Which of the following BEST meet these requirements?",
    stem_es: "Un equipo cloud gestiona 300 cuentas con Terraform. Los auditores encontraron buckets creados sin cifrado y varias reglas de security group que los ingenieros añadieron a mano en la consola durante incidentes. El CISO pide controles que bloqueen los recursos no conformes antes de crearse y que detecten los cambios hechos fuera del pipeline. ¿Qué opciones cumplen MEJOR estos requisitos?",
    choices: [
      "Evaluate every terraform plan against policy-as-code rules in CI and fail the pipeline on any deny",
      "Run a scheduled plan with -detailed-exitcode for each workspace and open a ticket when it reports changes",
      "Store the Terraform state files in the same Git repository as the code so that reviewers can read them",
      "Allow engineers to run terraform apply -auto-approve from their laptops to speed up urgent fixes",
      "Publish a wiki page that describes the approved bucket settings and require annual training",
      "Grant all engineers administrator access in the console so that incidents are resolved faster"
    ],
    answer: [0, 1],
    rationale: [
      "Una puerta de **policy as code** (OPA/Conftest, Sentinel) evalúa el plan antes del `apply`: si crea un bucket sin cifrar, el cambio no pasa. Es preventivo y escala a 300 cuentas.",
      "`terraform plan -detailed-exitcode` devuelve 2 cuando la realidad difiere del código: programarlo detecta el **drift** de los cambios manuales y abre su ticket para corregirlo por pull request.",
      "El state contiene secretos en claro: guardarlo en Git es un error clásico. Va a un backend remoto cifrado, versionado y con bloqueo.",
      "Aplicar sin revisión desde portátiles elimina la puerta de control y genera más cambios fuera del pipeline.",
      "La documentación y la formación ayudan, pero no bloquean ni detectan nada de forma automática.",
      "Más privilegios en la consola generan exactamente el drift que se quiere evitar."
    ],
    explanation: "Preventivo + detectivo en IaC: **policy-as-code gate** sobre el plan y **drift detection** programada. Pistas: *block before they are created* (preventivo, en el pipeline) + *detect changes made outside the pipeline* (drift).",
    ref: T + "iac",
    tags: ["iac", "terraform", "policy-as-code", "drift"]
  },
  /* --------------------------------------------- configuration files */
  {
    id: "3.6-06",
    obj: "3.6",
    type: "single",
    diff: 2,
    stem: "A geofencing service reads its allowed country codes from a YAML file:<pre>allowed_countries:\n  - ES\n  - FR\n  - NO</pre>Users in Norway are being blocked, and the application log shows that the list was loaded as <code>['ES', 'FR', False]</code>. Which of the following is the BEST fix?",
    stem_es: "Un servicio de geofencing lee los códigos de país permitidos de un archivo YAML. Los usuarios de Noruega están bloqueados y el log muestra que la lista se cargó como <code>['ES', 'FR', False]</code>. ¿Cuál es la MEJOR corrección?",
    choices: [
      "Indent the list items with a tab character so that the parser treats them as a block",
      "Convert the file to XML and declare an external entity for each allowed country code",
      "Load the file with the parser's full loader instead of the safe loader",
      "Quote the values and validate the file against a schema that requires strings"
    ],
    answer: 3,
    rationale: [
      "YAML prohíbe los tabuladores en la indentación: el archivo dejaría de cargarse.",
      "XML no tiene este problema de tipos, pero declarar entidades externas abre la puerta a **XXE**: es cambiar un fallo por otro peor.",
      "El cargador completo no cambia cómo se resuelven los tipos y, con datos no confiables, permite instanciar objetos arbitrarios: es menos seguro.",
      "En YAML 1.1, `NO` sin comillas se resuelve como booleano false (el *Norway problem*). Entrecomillarlo lo fija como string, y un esquema que exija strings detecta el error en el pipeline antes de llegar a producción."
    ],
    explanation: "**Implicit typing** de YAML: `NO`, `off` o `yes` se convierten en booleanos en YAML 1.1 y `1.10` en el float 1.1. Entrecomilla los valores ambiguos y valida con un esquema, o usa un formato de tipos explícitos como **TOML**. Pista: el valor cargado es `False`, no `'NO'`.",
    ref: T + "config-files",
    tags: ["yaml", "configuration", "implicit-typing"]
  },
  /* ----------------------------------------------------- cloud APIs */
  {
    id: "3.6-07",
    obj: "3.6",
    type: "single",
    diff: 2,
    stem: "A Python audit script uses the cloud provider's SDK to list every IAM user and check whether each one has MFA enabled. The report always shows exactly 100 users, although the account has about 2,400, and the log contains several ThrottlingException errors. The script already runs under a read-only role. Which of the following changes BEST fixes the audit?",
    stem_es: "Un script de auditoría en Python usa el SDK del proveedor cloud para listar todos los usuarios IAM y comprobar si tienen MFA. El informe muestra siempre exactamente 100 usuarios, aunque la cuenta tiene unos 2.400, y el log contiene varios errores ThrottlingException. El script ya se ejecuta con un rol de solo lectura. ¿Qué cambio corrige MEJOR la auditoría?",
    choices: [
      "Run ten copies of the script in parallel, each one starting at a different letter of the alphabet",
      "Use the SDK paginator to read every page and retry throttled calls with exponential backoff",
      "Replace the read-only role with long-lived administrator access keys stored in an environment variable",
      "Increase the connection timeout to five minutes and run the script once a week instead of daily"
    ],
    answer: 1,
    rationale: [
      "Más copias en paralelo multiplican las llamadas y agravan el throttling; además, ninguna recorrería las páginas siguientes.",
      "La API devuelve los resultados por páginas (con un marcador como `Marker` o `NextToken`) y el paginador del SDK las recorre todas. El throttling se gestiona con reintentos con espera exponencial y jitter (los SDK incluyen modos de reintento como `standard` o `adaptive`).",
      "Los permisos no son el problema, y unas claves de administrador de larga duración empeoran la seguridad: el rol de solo lectura es lo correcto.",
      "Un timeout más largo no hace que la API devuelva más de una página, y auditar con menos frecuencia reduce la visibilidad."
    ],
    explanation: "Dos clásicos de las **cloud APIs**: **pagination** (si no la sigues, auditas una muestra y crees que es el total) y **rate limiting** (HTTP 429 o throttling → **exponential backoff** con jitter). Pistas: *exactly 100* (el tamaño de página por defecto) + *ThrottlingException*.",
    ref: T + "cloud-apis",
    tags: ["cloud-api", "sdk", "pagination", "rate-limiting"]
  },
  /* -------------------------------------------------- generative AI */
  {
    id: "3.6-08",
    obj: "3.6",
    type: "single",
    diff: 2,
    stem: "A developer used an AI code assistant to write a log-parsing tool. The generated code imports a package named <code>fastlog-parser-utils</code>, which is not in the company's internal package mirror. The developer wants to install it directly from the public registry to finish the task today. Which of the following should the security team recommend FIRST?",
    stem_es: "Un desarrollador usó un asistente de código con IA para escribir una herramienta que analiza logs. El código generado importa un paquete llamado <code>fastlog-parser-utils</code>, que no está en el espejo interno de paquetes de la empresa. Quiere instalarlo directamente desde el registro público para terminar hoy. ¿Qué debe recomendar PRIMERO el equipo de seguridad?",
    choices: [
      "Install the package inside a disposable container so that any malicious code stays isolated from the host",
      "Ask the AI assistant to confirm that the package is safe and to provide its weekly download count",
      "Verify that the package exists, who maintains it and its history before requesting it for the mirror",
      "Exclude AI-generated code from software composition analysis to avoid unnecessary false positives"
    ],
    answer: 2,
    rationale: [
      "Un contenedor no es una frontera fuerte y el código acabaría igualmente en la herramienta: el problema es usar una dependencia no verificada, no dónde se instala.",
      "El modelo puede «alucinar» también la confirmación: la verificación se hace contra el registro y las fuentes, no preguntando a la IA.",
      "Puede ser un **package hallucination**: el asistente inventa un nombre y un atacante lo registra con malware (*slopsquatting*). Antes de usarlo se comprueba que existe, quién lo mantiene, su antigüedad y su reputación, y se incorpora por el proceso del registro interno.",
      "Las dependencias sugeridas por una IA necesitan más análisis, no menos."
    ],
    explanation: "**Code assist** produce borradores: revisión humana y los mismos controles de cadena de suministro (registro privado, SCA, verificación de firmas). Pistas: *not in the internal mirror* + *install directly from the public registry* + *the generated code imports*.",
    ref: T + "genai",
    tags: ["genai", "code-assist", "supply-chain"]
  },
  /* ------------------------------------------------- containerization */
  {
    id: "3.6-09",
    obj: "3.6",
    type: "single",
    diff: 1,
    stem: "A scan of the container registry shows that the base image used by 40 production microservices contains a critical vulnerability in its TLS library. The services run on Kubernetes. Which of the following is the BEST way to remediate?",
    stem_es: "Un escaneo del registro de contenedores muestra que la imagen base de 40 microservicios de producción contiene una vulnerabilidad crítica en su librería TLS. Los servicios corren en Kubernetes. ¿Cuál es la MEJOR forma de remediarlo?",
    choices: [
      "Rebuild the images from the patched base image, rescan them and roll them out through the pipeline",
      "Run a package upgrade inside each running container with kubectl exec and keep the containers running",
      "Add a network policy that blocks all ingress to the affected pods until the next quarterly release",
      "Accept the risk because containers are isolated from each other and from the host kernel"
    ],
    answer: 0,
    rationale: [
      "Los contenedores son **inmutables**: se corrige la imagen (nueva base), se vuelve a escanear y firmar y se despliega con un *rolling update*; el rollback es volver a la imagen anterior.",
      "Parchear dentro del contenedor en ejecución crea drift: el cambio se pierde en el siguiente reinicio o escalado, y la imagen del registro sigue vulnerable.",
      "Bloquear todo el tráfico entrante deja los servicios inútiles durante meses; como mucho sería un control compensatorio temporal.",
      "Los contenedores comparten el kernel del host y la librería vulnerable está dentro de la imagen: aislamiento no significa inmunidad."
    ],
    explanation: "**Containerization** + **immutable infrastructure**: se reconstruye y se redespliega, no se parchea en caliente. Pistas: *base image* + *40 services* + *Kubernetes*.",
    ref: T + "containers",
    tags: ["containers", "immutable", "patching"]
  },
  /* ------------------------------------------------ automated patching */
  {
    id: "3.6-10",
    obj: "3.6",
    type: "order",
    diff: 1,
    stem: "A systems engineer is designing an automated patching process for 6,000 endpoints and servers. Place the following steps in the correct order.",
    stem_es: "Un ingeniero de sistemas diseña un proceso de parcheo automático para 6.000 equipos y servidores. Ordena los pasos.",
    items: [
      "Identify affected assets from the inventory and confirm that the patch applies",
      "Test the patch in a pre-production environment that mirrors production",
      "Deploy the patch to a canary ring of IT and SOC devices",
      "Evaluate health telemetry against the predefined thresholds before promoting",
      "Promote the patch to the pilot and broad rings during their maintenance windows",
      "Rescan the assets to verify remediation and report compliance and exceptions"
    ],
    explanation: "Inventario → prueba → **canary** → **health gate** → anillos siguientes en su **maintenance window** → verificación con reescaneo. Si un gate falla, se detiene el despliegue y se hace **rollback**. En un parche de emergencia (KEV) se comprimen los tiempos, pero no se salta el canary.",
    ref: T + "patching",
    tags: ["patching", "rings", "canary"]
  },
  /* ------------------------------------------------- auto-containment */
  {
    id: "3.6-11",
    obj: "3.6",
    type: "single",
    diff: 3,
    stem: "Last month, a faulty EDR detection rule caused the SOAR platform to automatically isolate 300 hosts, including two domain controllers, in under ten minutes. The CISO wants to keep machine-speed response to ransomware while preventing a repeat. Which of the following BEST meets these requirements?",
    stem_es: "El mes pasado, una regla de detección defectuosa del EDR hizo que la plataforma SOAR aislara automáticamente 300 equipos, incluidos dos controladores de dominio, en menos de diez minutos. El CISO quiere mantener una respuesta a velocidad de máquina contra el ransomware y evitar que se repita. ¿Qué opción cumple MEJOR estos requisitos?",
    choices: [
      "Disable auto-containment entirely and require an analyst to approve every isolation from the SIEM queue",
      "Lower the detection threshold so that medium-severity alerts from any EDR rule also trigger isolation",
      "Replace network isolation with automatic reimaging so that infected hosts return to service sooner",
      "Auto-isolate workstations only on corroborated high-confidence detections, with an hourly cap and approval for servers"
    ],
    answer: 3,
    rationale: [
      "Quitar toda la automatización devuelve la respuesta a velocidad humana, y el ransomware cifra en minutos: se tira la ventaja junto con el problema.",
      "Bajar el umbral aumenta los falsos positivos: el mismo desastre, más a menudo.",
      "Reinstalar automáticamente es irreversible, destruye la evidencia y, ante un falso positivo, multiplica el daño.",
      "Guardarraíles por capas: alta confianza **y** una segunda señal, solo en activos de bajo impacto (workstations), un **circuit breaker** (máximo por hora) y **human-in-the-loop** para servidores críticos como los DC."
    ],
    explanation: "**Auto-containment** con **guardrails**: umbral de confianza, señales corroboradas, criticidad del activo, límite de volumen y aprobación humana para lo crítico. Pistas: *300 hosts in under ten minutes* (faltaba un circuit breaker) + *domain controllers* (activos críticos sin aprobación) + *keep machine-speed response*.",
    ref: T + "auto-containment",
    tags: ["auto-containment", "soar", "edr", "guardrails"]
  },
  /* ------------------------------------------------------------- SOAR */
  {
    id: "3.6-12",
    obj: "3.6",
    type: "single",
    diff: 2,
    stem: "A SOC manager is documenting the response to suspected phishing. Document A defines the trigger, the enrichment sources, the decision points, who approves high-impact actions and how cases are closed. Document B lists the exact commands and screens an analyst uses to purge a message from all mailboxes. Which of the following correctly identifies the documents?",
    stem_es: "Una responsable del SOC documenta la respuesta ante sospechas de phishing. El documento A define el disparador, las fuentes de enriquecimiento, los puntos de decisión, quién aprueba las acciones de alto impacto y cómo se cierran los casos. El documento B enumera los comandos y pantallas exactos que usa un analista para purgar un mensaje de todos los buzones. ¿Qué opción identifica correctamente los documentos?",
    choices: [
      "A is a runbook and B is a playbook",
      "A is a service level agreement and B is a playbook",
      "A is a playbook and B is a runbook",
      "A is an incident response plan and B is a playbook"
    ],
    answer: 2,
    rationale: [
      "Al revés: el runbook es el procedimiento paso a paso de una tarea concreta, y el playbook, el flujo con decisiones.",
      "Un SLA fija niveles de servicio (plazos, disponibilidad), no la lógica de respuesta a un tipo de incidente.",
      "El **playbook** describe qué hacer ante un tipo de incidente (disparador, enriquecimiento, decisiones, aprobaciones, cierre); el **runbook** detalla cómo se ejecuta una tarea concreta, aquí la purga del mensaje, y suele ser la parte automatizable que el playbook invoca.",
      "El plan de respuesta a incidentes es el marco general de la organización (roles, fases, comunicación); el documento A es específico de un tipo de incidente, así que es un playbook."
    ],
    explanation: "**Playbook** = qué, cuándo y quién, con ramas de decisión; **runbook** = cómo, paso a paso. En SOAR, el playbook automatizado llama a acciones que implementan runbooks. Pistas: *decision points*, *who approves* → playbook; *exact commands* → runbook.",
    ref: T + "soar",
    tags: ["soar", "playbook", "runbook"]
  },
  /* ------------------------------------- vulnerability scanning y SCAP */
  {
    id: "3.6-13",
    obj: "3.6",
    type: "single",
    diff: 3,
    stem: "A manufacturer must improve vulnerability coverage across three environments: 2,000 laptops used mostly by remote staff, 300 Linux and Windows servers in the data center, and a plant network with PLCs that have crashed during past active scans. Which of the following approaches BEST balances accuracy and operational safety?",
    stem_es: "Un fabricante debe mejorar la cobertura de vulnerabilidades en tres entornos: 2.000 portátiles usados sobre todo en remoto, 300 servidores Linux y Windows en el centro de datos y una red de planta con PLC que se han caído en escaneos activos anteriores. ¿Qué enfoque equilibra MEJOR precisión y seguridad operativa?",
    choices: [
      "Run weekly unauthenticated network scans of all three environments from a single data center scanner",
      "Use agents on the laptops, credentialed scans for the servers and passive monitoring for the plant",
      "Use credentialed scans for all three environments with one domain admin account to simplify management",
      "Use agents on the servers, unauthenticated scans for the laptops over VPN and active night scans of the PLCs"
    ],
    answer: 1,
    rationale: [
      "El escaneo sin credenciales desde el centro de datos no alcanza a los portátiles remotos, da más falsos positivos y negativos y seguiría golpeando los PLC.",
      "Cada entorno con su método: **agent-based** para portátiles que rara vez están en la red, **credentialed** para servidores (lee paquetes y configuración: preciso) y **passive** para OT, donde el escaneo activo ya causó caídas.",
      "Una sola cuenta de domain admin para escanear todo es un riesgo enorme (robo o reenvío de credenciales), y los PLC no se evalúan con credenciales de dominio.",
      "Invierte el diseño: los portátiles fuera de la VPN quedan sin cubrir y el escaneo activo de los PLC, aunque sea de noche, puede parar la planta."
    ],
    explanation: "Elige el modo por entorno: **agent** (equipos itinerantes), **credentialed** (precisión en servidores, con una cuenta dedicada, de mínimo privilegio y guardada en un vault) y **passive** (OT frágil). Pistas: *remote staff* + *PLCs that have crashed during active scans*.",
    ref: T + "vuln-scanning",
    tags: ["vulnerability-scanning", "credentialed", "agent", "ot"]
  },
  {
    id: "3.6-14",
    obj: "3.6",
    type: "match",
    diff: 2,
    stem: "A compliance engineer is explaining the SCAP components used by the organization's configuration scanner. Match each component to its function.",
    stem_es: "Un ingeniero de cumplimiento explica los componentes SCAP que usa el escáner de configuración de la organización. Empareja cada componente con su función.",
    pairs: [
      ["XCCDF", "Defines the benchmark: rules, profiles, results and scores"],
      ["OVAL", "Describes machine-checkable tests of a system's state"],
      ["CPE", "Names the platforms and products a check applies to"],
      ["CVE", "Provides a unique identifier for a publicly known vulnerability"],
      ["CVSS", "Calculates a severity score from a vector of metrics"]
    ],
    extra: ["Estimates the probability that a vulnerability will be exploited in the next 30 days"],
    explanation: "**XCCDF** dice QUÉ se exige (el checklist); **OVAL**, CÓMO se comprueba en la máquina; **CPE**, A QUÉ plataforma aplica; **CVE** identifica la vulnerabilidad y **CVSS** puntúa su gravedad. El distractor describe **EPSS**, que no forma parte de SCAP.",
    ref: T + "scap",
    tags: ["scap", "xccdf", "oval", "cpe", "cve", "cvss"]
  },
  /* ------------------------------------------------ workflow automation */
  {
    id: "3.6-15",
    obj: "3.6",
    type: "single",
    diff: 2,
    stem: "A company wants on-call engineers to approve emergency containment actions from its chat platform. A bot receives a command, opens a ticket and calls the SOAR API. The auditors require segregation of duties and a complete audit trail. Which of the following design choices BEST satisfies the auditors?",
    stem_es: "Una empresa quiere que los ingenieros de guardia aprueben acciones de contención de emergencia desde su plataforma de chat. Un bot recibe el comando, abre un ticket y llama a la API del SOAR. Los auditores exigen segregación de funciones y un rastro de auditoría completo. ¿Qué diseño satisface MEJOR a los auditores?",
    choices: [
      "Require a second authorized engineer to approve each request and record both identities in the ticket",
      "Allow any member of the on-call channel to run the command, since channel membership is reviewed monthly",
      "Let the requesting engineer approve the action with a reaction emoji and keep the chat history for 30 days",
      "Store the SOAR API key in the channel topic so that engineers can call the API directly if the bot fails"
    ],
    answer: 0,
    rationale: [
      "**Segregation of duties**: quien pide no aprueba. La aprobación de una segunda persona autorizada, con ambas identidades registradas en el ticket, deja un **audit trail** completo.",
      "Pertenecer al canal no es una autorización por rol y permite que una sola persona ejecute acciones críticas sin control.",
      "Que el solicitante apruebe su propia petición rompe la segregación de funciones, y 30 días de historial de chat no son un rastro de auditoría fiable.",
      "Publicar la clave de la API en el canal la expone a todos sus miembros (y a sus integraciones) y permite saltarse el flujo de aprobación."
    ],
    explanation: "**Workflow automation** y **ChatOps** seguros: autenticación del usuario, **authorization** por rol, **approval** de otra persona (SoD), secretos en un vault y registro en el ticket o en el caso. Pistas: *segregation of duties* + *complete audit trail*.",
    ref: T + "workflow",
    tags: ["workflow", "chatops", "approvals", "sod"]
  }
];
