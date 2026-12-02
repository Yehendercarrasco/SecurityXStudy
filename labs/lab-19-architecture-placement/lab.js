// labs/lab-19-architecture-placement/lab.js — PBQ "Design the secure architecture" (2.1, 2.3, 2.2)
LabEngine.init({
  id: "lab-19",
  title: "Lab 19 — Design the secure architecture",
  subtitle_es: "Ubicar componentes, elegir fail modes, diseñar HA, ordenar los gates del pipeline y colocar DLP y sensores",
  objectives: ["2.1", "2.3", "2.2"],
  minutes: 50,
  scenario: "<p>You are the security architect at <strong>MedAndes Health</strong>, a regional hospital group. After an assessment found flat networks, an IPS that silently failed open in front of the payment zone and no visibility of east-west traffic, the board approved a redesign.</p><p>In scope: a <strong>patient portal</strong> (web + REST/FHIR API) hosted in a cloud region; online <strong>copay payments</strong> (a PCI DSS cardholder data environment, CDE); the on-premises <strong>EHR and clinical network</strong> (infusion pumps, PACS and a vendor-certified MRI workstation); staff working on-site and remotely; and the <strong>DevSecOps pipeline</strong> that builds the portal.</p><p>Work through the design decisions in order. Each step builds on the previous one.</p>",
  scenario_es: "<p>Eres el arquitecto de seguridad de MedAndes Health, un grupo hospitalario. Tras una evaluación que encontró redes planas, un IPS que fallaba en abierto delante de la zona de pagos y cero visibilidad east-west, la dirección aprobó un rediseño: portal de pacientes en la nube (web + API FHIR), pagos con tarjeta (CDE de PCI DSS), red clínica on-premises con un equipo de resonancia que no se puede parchear, personal presencial y remoto, y el pipeline DevSecOps del portal.</p>",
  skills: [
    "Ubicar cada componente de 2.1 según qué ve, qué decide y qué pasa si falla",
    "Elegir IDS o IPS y su fail mode según disponibilidad y confidencialidad",
    "Traducir RTO, RPO y SLA a un diseño de alta disponibilidad",
    "Diagnosticar los health checks de un load balancer",
    "Ordenar los security gates de un pipeline CI/CD",
    "Elegir SAST, DAST, IAST o RASP para un problema concreto",
    "Colocar DLP en reposo, en tránsito y en el endpoint",
    "Encapsular un sistema legacy con controles compensatorios",
    "Usar SBOM y VEX ante una CVE nueva",
    "Colocar sensores para el lateral movement y demostrar su efectividad"
  ],
  steps: [
    /* ---------------------------------------------------------------- 1 */
    {
      title: "Place each component in the target architecture",
      body: "<p>The design document lists the locations of the target architecture. Before choosing products, decide where each component type belongs.</p>",
      body_es: "<p>Antes de elegir productos, decide dónde va cada tipo de componente en la arquitectura objetivo.</p>",
      artifact: {
        title: "Target architecture — locations (design document excerpt)",
        lang: "text",
        content: "INTERNET EDGE ........ public DNS, anycast, DDoS scrubbing\nPORTAL (cloud) ....... portal.medandes.example -> web tier -> FHIR/REST API tier\nPAYMENTS (CDE) ....... copay service, behind a dedicated firewall\nSTAFF LAN ............ 1,800 workstations, conference rooms, printers\nCORE ................. distribution/core switches between users and servers\nCLINICAL VLANs ....... infusion pumps, PACS, MRI workstation\nMANAGEMENT (per site)  log forwarding, scan engines, jump hosts"
      },
      task: {
        type: "match",
        stem: "Match each component with the location where it BEST belongs.",
        stem_es: "Relaciona cada componente con la ubicación que MEJOR le corresponde.",
        pairs: [
          ["CDN", "Internet edge, caching static portal content and absorbing DDoS"],
          ["WAF / reverse proxy", "In front of the portal web tier, where TLS is decrypted"],
          ["API gateway", "In front of the FHIR/REST API tier, validating tokens and quotas"],
          ["Forward proxy (SWG)", "Egress path from the staff LAN to the Internet"],
          ["802.1X / NAC", "Access switches and conference-room ports of the staff LAN"],
          ["Network tap + IDS", "Core links between users and servers, out-of-band"],
          ["Log collector", "Management segment at each site, forwarding to the SIEM"]
        ],
        extra: ["Inside each infusion pump as a host-based agent"],
        hint: "Para cada pieza pregúntate qué ve, qué decide y a quién representa.",
        explanation: "La **CDN** vive en el borde de Internet; el **WAF/reverse proxy** delante de la capa web, donde el HTTP ya está descifrado; el **API gateway** delante de las APIs; el **forward proxy** en la salida de los usuarios; el **NAC** en el acceso; el **tap + IDS** en los enlaces core (fuera de banda); y los **collectors** en la red de gestión de cada sede. La opción sobrante (un agente dentro de cada bomba de infusión) es inviable en equipos médicos certificados."
      },
      debrief: "<p>Fíjate en que ninguna pieza se ubica \"porque sí\": el WAF necesita ver HTTP en claro, así que va donde se termina TLS; el forward proxy representa a los clientes, así que va en su salida; el IDS debe ver el tráfico east-west sin estar en el camino, así que cuelga de un tap en el core. Esta lógica (qué ve, qué decide, qué pasa si falla) es la que usan las PBQ de tipo <em>drag and drop</em>.</p>"
    },
    /* ---------------------------------------------------------------- 2 */
    {
      title: "Monitor the clinical VLANs without touching availability",
      body: "<p>Clinical engineering sets strict conditions for the clinical VLANs. Blocking between zones is already enforced by the segmentation firewall, but the SOC still needs to detect exploitation attempts and lateral movement there.</p>",
      artifact: {
        title: "Clinical engineering requirements (CE-07) and SOC requirement",
        lang: "text",
        content: "CE-07.1  No security device may be inserted inline on clinical VLANs.\nCE-07.2  Added latency for infusion-pump telemetry: 0 ms.\nCE-07.3  A failure of any monitoring component must not affect clinical traffic.\nCE-07.4  Segmentation firewall FW-CLIN already enforces the allowed flows.\nSOC-12   Detect exploit attempts and lateral movement on the clinical VLANs."
      },
      task: {
        type: "single",
        stem: "Which of the following BEST meets all the requirements?",
        stem_es: "¿Qué opción cumple MEJOR todos los requisitos?",
        choices: [
          "An inline IPS in fail-closed mode between the clinical VLANs and the core",
          "A passive network tap on the clinical uplinks feeding an IDS sensor",
          "A SPAN session on a busy access switch mirroring all ports to one 1 Gbps port",
          "Host-based IPS agents installed on every infusion pump"
        ],
        answer: 1,
        rationale: [
          "Un IPS inline viola CE-07.1 y, en fail-closed, convierte un fallo del sensor en un corte del tráfico clínico (CE-07.3).",
          "El tap pasivo copia el tráfico sin estar en el camino: cero latencia y, si el IDS falla, el tráfico clínico no se entera. El bloqueo ya lo hace FW-CLIN.",
          "Un SPAN que concentra muchos puertos en uno de 1 Gbps se sobresuscribe y pierde copias: falsos negativos silenciosos.",
          "Instalar agentes en bombas de infusión certificadas no suele estar permitido y puede afectar a su funcionamiento."
        ],
        hint: "Lee CE-07.1 y CE-07.3: ¿qué opciones están en el camino del tráfico?",
        explanation: "Requisitos *no inline* + *0 ms* + *un fallo no debe afectar* → **IDS** alimentado por un **network tap** (out-of-band). La prevención ya la aporta el firewall de segmentación."
      },
      debrief: "<p>La diferencia entre IDS e IPS no es el motor sino la <strong>posición</strong>. Cuando el enunciado dice <em>must not introduce latency</em> o <em>no new point of failure</em>, descarta todo lo inline. Y entre tap y SPAN, el tap gana cuando la fidelidad importa: copia todo, incluidas tramas erróneas, y no se sobresuscribe.</p>"
    },
    /* ---------------------------------------------------------------- 3 */
    {
      title: "Diagnose the IPS in front of the payment zone",
      body: "<p>Last month the Suricata process on the IPS in front of the CDE crashed for 40 minutes. Payment traffic kept flowing and nobody noticed until the next morning. The design requirement is clear: <strong>no uninspected traffic may reach the CDE</strong>, and the business wants to minimize downtime.</p>",
      artifact: [
        {
          title: "iptables -S FORWARD (ips-cde-01)",
          lang: "text",
          content: "-P FORWARD DROP\n-A FORWARD -i eth1 -o eth2 -j NFQUEUE --queue-num 0 --queue-bypass\n-A FORWARD -i eth2 -o eth1 -j NFQUEUE --queue-num 0 --queue-bypass"
        },
        {
          title: "journalctl -u suricata (excerpt)",
          lang: "text",
          content: "Nov 03 01:12:44 ips-cde-01 systemd[1]: suricata.service: Main process exited, code=killed, status=6/ABRT\nNov 03 01:12:44 ips-cde-01 systemd[1]: suricata.service: Failed with result 'signal'.\nNov 03 01:52:10 ips-cde-01 systemd[1]: Started suricata.service - Suricata IDS/IPS daemon."
        }
      ],
      task: {
        type: "single",
        stem: "Which change BEST enforces the requirement while limiting downtime?",
        stem_es: "¿Qué cambio aplica MEJOR el requisito limitando a la vez el tiempo de caída?",
        choices: [
          "Keep --queue-bypass and add an alert when the Suricata process stops",
          "Remove --queue-bypass so traffic is dropped without Suricata, and add an HA pair",
          "Move Suricata to IDS mode on a SPAN port so that it can never block any payments again",
          "Change the default FORWARD policy from DROP to ACCEPT to avoid future outages"
        ],
        answer: 1,
        rationale: [
          "La alerta ayuda a reaccionar, pero mientras Suricata está caído el tráfico sigue llegando sin inspección: incumple el requisito.",
          "Sin --queue-bypass, si no hay ningún programa escuchando en la cola, NFQUEUE descarta los paquetes (fail-closed). El par HA evita que ese fallo se convierta en una caída prolongada.",
          "Pasar a IDS elimina la capacidad de bloquear y deja pasar todo el tráfico sin control: lo contrario de lo pedido.",
          "Cambiar la política por defecto a ACCEPT abriría todo lo que no coincida con las reglas: empeora la seguridad."
        ],
        hint: "¿Qué hace NFQUEUE cuando ningún programa escucha la cola, y qué cambia --queue-bypass?",
        explanation: "Según el manual de iptables, sin un programa escuchando, NFQUEUE **descarta** (fail-closed); `--queue-bypass` hace que la regla se comporte como ACCEPT (**fail-open**). Para la CDE: **fail-closed** + **HA**."
      },
      debrief: "<p>El mismo IPS puede ser fail-open o fail-closed según una opción. En la red clínica (paso 2) la disponibilidad mandaba; aquí manda la confidencialidad de los datos de tarjeta. La forma de no pagar el fail-closed con caídas largas es la redundancia: un par HA o un clúster de sensores.</p>"
    },
    /* ---------------------------------------------------------------- 4 */
    {
      title: "Design availability for the patient portal",
      body: "<p>The business impact analysis sets the targets below. The CFO caps the portal's infrastructure cost increase at 40% and does not want a second always-on stack for reporting.</p>",
      artifact: {
        title: "BIA summary",
        lang: "text",
        content: "Process                      RTO      RPO      Notes\nPatient portal (web + API)   30 min   5 min    public; appointment booking\nScheduling database          30 min   5 min    shared by portal and call center\nReporting / analytics        24 h     24 h     internal only\nBudget: portal cost increase <= 40%; no always-on second stack for reporting"
      },
      task: {
        type: "single",
        stem: "Which design BEST meets the portal's RTO and RPO within the budget?",
        stem_es: "¿Qué diseño cumple MEJOR el RTO y el RPO del portal dentro del presupuesto?",
        choices: [
          "Nightly backups restored to a new region when a disaster is declared",
          "Warm standby in a second region, async replication and health-checked DNS failover",
          "Multi-site active-active across three regions for both the portal and the reporting platform",
          "A larger instance for the primary database to reduce the chance of failure"
        ],
        answer: 1,
        rationale: [
          "Las copias nocturnas dan un RPO de hasta 24 h y reconstruir una región tarda horas: incumple 30 min / 5 min.",
          "Un warm standby escalable en minutos, con replicación asíncrona (RPO de segundos o minutos) y failover por DNS con health checks, cumple 30 min / 5 min sin duplicar todo el coste.",
          "Active-active en tres regiones, incluido reporting, excede el presupuesto y lo que pide el BIA.",
          "Una instancia más grande es escalado vertical: no protege frente a la caída de la región ni define un RPO."
        ],
        hint: "Compara cada opción con 30 min / 5 min y con el tope de coste.",
        explanation: "Se diseña para **cumplir** el RTO/RPO del BIA al menor coste: **warm standby** + **asynchronous replication** + failover automatizado. Active-active sería lo máximo posible, no lo necesario."
      },
      debrief: "<p>Recuerda la escalera de DR: backup and restore (horas), pilot light (decenas de minutos), warm standby (minutos) y multi-site active-active (casi cero). El examen premia la opción <strong>más económica que cumple</strong> los objetivos, no la más robusta.</p>"
    },
    /* ---------------------------------------------------------------- 5 */
    {
      title: "Translate the SLA into minutes",
      body: "<p>The portal contract promises <strong>99.95% monthly availability</strong>. Operations needs the downtime budget for change windows and incident response.</p>",
      task: {
        type: "input",
        stem: "What is the maximum allowed downtime, in minutes, in a 30-day month at 99.95% availability?",
        stem_es: "¿Cuál es el tiempo de caída máximo permitido, en minutos, en un mes de 30 días con un 99,95% de disponibilidad?",
        accept: ["21.6", "21,6", "21.60"],
        normalize: "number",
        placeholder: "minutos",
        hint: "Calcula los minutos del mes y aplica el 0,05% de indisponibilidad.",
        explanation: "30 días × 24 h × 60 min = 43.200 min; el 0,05% de 43.200 es **21,6 minutos** al mes. Ese presupuesto incluye los failovers: un RTO de 30 minutos agota más que un mes entero de SLA."
      },
      debrief: "<p>Haz siempre esta cuenta al leer un SLA: 99,9% son unos 43 minutos al mes; 99,95%, unos 21,6; 99,99%, unos 4,3. Si el diseño de failover tarda más que el presupuesto mensual, el SLA se incumple con un solo incidente.</p>"
    },
    /* ---------------------------------------------------------------- 6 */
    {
      title: "Fix the portal load balancer",
      body: "<p>After a deployment, about half of the API calls fail. The load balancer reports both nodes as healthy.</p>",
      artifact: [
        {
          title: "/etc/haproxy/haproxy.cfg (excerpt)",
          lang: "text",
          content: "frontend fe_portal\n    bind :443 ssl crt /etc/haproxy/certs/portal.pem\n    mode http\n    default_backend be_portal\n\nbackend be_portal\n    mode http\n    balance roundrobin\n    server app1 10.0.2.11:8080 check inter 2s fall 3 rise 2\n    server app2 10.0.2.12:8080 check inter 2s fall 3 rise 2"
        },
        {
          title: "Synthetic monitoring and HAProxy stats",
          lang: "text",
          content: "GET https://portal.medandes.example/api/appointments\n  via app1 -> 200 OK (182 ms)\n  via app2 -> 500 Internal Server Error (35 ms)\nHAProxy stats: app1 UP, app2 UP"
        }
      ],
      task: {
        type: "single",
        stem: "Which change BEST prevents users from being sent to app2 while it returns errors?",
        stem_es: "¿Qué cambio evita MEJOR que se envíe a los usuarios a app2 mientras devuelve errores?",
        choices: [
          "Add 'option httpchk GET /healthz' and 'http-check expect status 200' to the backend",
          "Change 'balance roundrobin' to 'balance leastconn' in the backend",
          "Add 'cookie SRV insert indirect nocache' so that users stay on a single server",
          "Lower 'inter 2s' to 'inter 500ms' so that the existing TCP check runs far more often"
        ],
        answer: 0,
        rationale: [
          "El check HTTP pide /healthz y exige un 200: app2, que responde 500, saldrá de la rotación tras 3 fallos (fall 3) y volverá tras 2 aciertos (rise 2).",
          "leastconn reparte por conexiones activas; app2 responde rápido con errores y podría recibir aún más tráfico.",
          "La persistencia por cookie fijaría a parte de los usuarios en el servidor averiado.",
          "Un check TCP más frecuente sigue comprobando solo que el puerto acepta conexiones: seguiría viendo app2 como UP."
        ],
        hint: "Con 'check' a secas, ¿qué comprueba HAProxy exactamente?",
        explanation: "`check` sin `option httpchk` es un **health check de capa 4** (conexión TCP). Para detectar errores de aplicación hace falta un **health check L7** contra un endpoint que pruebe las dependencias."
      },
      debrief: "<p>Un buen endpoint <code>/healthz</code> comprueba lo que el servicio necesita para funcionar (base de datos, colas, dependencias) y responde rápido. Combínalo con <em>connection draining</em> para retirar nodos sin cortar sesiones y con un almacén de sesiones compartido para poder perder un nodo sin que nadie lo note.</p>"
    },
    /* ---------------------------------------------------------------- 7 */
    {
      title: "Order the security gates of the portal pipeline",
      body: "<p>The DevSecOps team drafted the jobs of the new portal pipeline but has not ordered them yet.</p>",
      artifact: {
        title: ".github/workflows/portal.yml (draft, jobs not ordered)",
        lang: "yaml",
        content: "jobs:\n  dast-iast-staging:    # ZAP baseline + IAST agent during the QA test run\n  canary-release:       # 5% of production traffic, auto-rollback on error rate\n  precommit-checks:     # linter + gitleaks (developer workstation hook)\n  build-sign:           # build the container image, cosign sign, provenance\n  pr-security-checks:   # semgrep + syft/grype as required status checks\n  provision-staging:    # Terraform scanned by checkov, deploy the signed image"
      },
      task: {
        type: "order",
        stem: "Place the pipeline activities in the order they should run, from the earliest to the latest.",
        stem_es: "Ordena las actividades del pipeline de la más temprana a la más tardía.",
        items: [
          "Pre-commit hooks run the linter and a secrets scan",
          "The pull request runs SAST and SCA as required status checks",
          "The container image is built, signed and given provenance",
          "Staging is provisioned from scanned IaC and receives the signed image",
          "DAST and IAST run against the staging deployment",
          "A canary release receives 5% of production traffic"
        ],
        hint: "Lo más barato y rápido, lo antes posible; lo que necesita la aplicación en marcha, después.",
        explanation: "*Shift left*: lint y secretos en el commit; SAST y SCA como checks obligatorios de la PR; build, firma y provenance; staging desde IaC escaneada con la imagen firmada; DAST e IAST con la app en ejecución; y canary con rollback automático en producción."
      },
      debrief: "<p>Cada gate filtra lo que puede filtrar en su momento: los secretos deben pararse antes de entrar en el historial de Git; SAST y SCA no necesitan la app en marcha; DAST e IAST sí. La firma va antes del despliegue para que producción solo acepte artefactos que salieron del pipeline.</p>"
    },
    /* ---------------------------------------------------------------- 8 */
    {
      title: "Pick the right assurance technique",
      body: "<p>The portal team is overwhelmed by findings. The CISO wants a better signal without adding manual work.</p>",
      artifact: {
        title: "Security findings dashboard — portal release 3.8",
        lang: "text",
        content: "SAST (semgrep):     412 findings (high: 57, medium: 201, low: 154)\nTriage capacity:    about 40 findings per sprint\nQA automation:      1,350 functional tests run on every build in QA\nCISO requirement:   prioritize confirmed exploitable issues with code line + HTTP request"
      },
      task: {
        type: "single",
        stem: "Which technique should be added to the QA stage?",
        stem_es: "¿Qué técnica se debería añadir a la fase de QA?",
        choices: [
          "A full active DAST scan against the production portal every night",
          "An IAST agent instrumenting the portal during the QA test runs",
          "RASP in blocking mode on the QA servers",
          "More SAST rules with a lower severity threshold"
        ],
        answer: 1,
        rationale: [
          "Un DAST activo en producción es arriesgado y no señala la línea de código.",
          "IAST aprovecha las 1.350 pruebas existentes: observa desde dentro el flujo source → sink y confirma la explotabilidad con la petición y la línea, con pocos falsos positivos.",
          "RASP es para proteger producción bloqueando; no prioriza hallazgos de desarrollo.",
          "Más reglas SAST generan aún más hallazgos sin confirmar."
        ],
        hint: "¿Qué técnica aprovecha las pruebas que ya se ejecutan en cada build?",
        explanation: "**IAST** = agente durante QA, *gray-box*, pocos falsos positivos y evidencia completa (línea + petición). **RASP** sería el control para proteger producción mientras se corrige."
      },
      debrief: "<p>Las cuatro técnicas se complementan: SAST da feedback temprano, DAST ve la app como un atacante, IAST confirma lo explotable con el contexto del código y RASP bloquea en producción. Ninguna sustituye a corregir el código.</p>"
    },
    /* ---------------------------------------------------------------- 9 */
    {
      title: "Place DLP controls for patient data (PHI)",
      body: "<p>The privacy office defined three DLP requirements. All staff web traffic already goes through the explicit forward proxy.</p>",
      artifact: {
        title: "DLP requirements (privacy office)",
        lang: "text",
        content: "DLP-01  Detect PHI sent by email to external recipients.\nDLP-02  Detect PHI uploaded over HTTPS to personal cloud storage from staff workstations.\nDLP-03  Find PHI stored on departmental file shares and in cloud storage buckets.\nNote    Staff web traffic is sent to the forward proxy (explicit, PAC file)."
      },
      task: {
        type: "multi",
        stem: "Which DLP placements together meet DLP-01, DLP-02 and DLP-03?",
        stem_es: "¿Qué ubicaciones de DLP cumplen juntas DLP-01, DLP-02 y DLP-03?",
        choices: [
          "DLP integrated with the email gateway for outbound messages",
          "DLP on the WAF that protects the patient portal",
          "TLS inspection on the forward proxy, passing content to DLP via ICAP",
          "An IDS signature for medical record numbers on the core tap",
          "Scheduled data discovery scans of file shares and cloud buckets",
          "Caching rules on the CDN that exclude PHI from the edge"
        ],
        answer: [0, 2, 4],
        rationale: [
          "La pasarela de correo inspecciona los mensajes salientes: cubre DLP-01.",
          "El WAF mira el tráfico entrante hacia el portal, no lo que sacan los empleados.",
          "Las subidas van cifradas: el proxy descifra con la CA corporativa (con exclusiones por privacidad) y entrega el contenido a la DLP por ICAP. Cubre DLP-02.",
          "En el tap el tráfico web va cifrado y una firma IDS no es una política DLP con acciones ni contexto.",
          "El data discovery localiza y clasifica PHI en reposo en recursos compartidos y buckets: cubre DLP-03.",
          "Las reglas de caché de la CDN protegen el contenido publicado, no detectan fugas de los empleados."
        ],
        hint: "Busca una ubicación por requisito: correo saliente, web saliente cifrada y datos en reposo.",
        explanation: "DLP **in transit** para el correo (MTA) y la web (forward proxy + **TLS inspection** + ICAP), y DLP **at rest** con **data discovery**. Si además se quisiera controlar USB o impresión, haría falta DLP de endpoint (**in use**)."
      },
      debrief: "<p>Cada estado del dato tiene su punto de control. El error típico es poner la DLP donde no pasa la fuga (WAF, CDN) o donde el contenido va cifrado (un tap). Empieza en modo monitor, ajusta con EDM o fingerprinting para reducir falsos positivos y solo después bloquea.</p>"
    },
    /* ---------------------------------------------------------------- 10 */
    {
      title: "Protect the MRI workstation that cannot be patched",
      body: "<p>The MRI workstation is critical for diagnosis, runs an unsupported operating system and is under strict vendor terms.</p>",
      artifact: {
        title: "Asset record MRI-WS-02",
        lang: "text",
        content: "OS:              Windows 7 Embedded (vendor-certified image)\nVendor terms:    no third-party agents; no OS patches outside vendor releases\nRequired flows:  DICOM to PACS (TCP 104), modality worklist (TCP 104), NTP\nVendor support:  remote session, about twice a month\nCurrent state:   flat clinical VLAN; RDP reachable from the staff LAN"
      },
      task: {
        type: "single",
        stem: "Which of the following is the BEST set of compensating controls?",
        stem_es: "¿Cuál es el MEJOR conjunto de controles compensatorios?",
        choices: [
          "Own segment with allowlist ACLs, vendor access via PAM jump host, IDS monitoring",
          "Install the hospital's standard EDR agent and enable automatic Windows updates on it",
          "Publish RDP through the firewall with MFA so the vendor can connect directly",
          "Upgrade the workstation to Windows 11 during the next maintenance window"
        ],
        answer: 0,
        rationale: [
          "Encapsular el legacy: segmento propio con allowlist (solo PACS y NTP), acceso del fabricante por jump host/PAM con MFA y grabación, y monitorización del segmento. Todo alrededor, nada dentro.",
          "Instalar agentes o parches fuera de las versiones del fabricante viola sus condiciones y puede anular la certificación.",
          "Publicar RDP, aunque sea con MFA, expone un sistema sin soporte; el acceso de terceros debe ir por un punto intermedio controlado.",
          "Actualizar el sistema operativo rompe la certificación del fabricante; es una decisión de reemplazo, no un control compensatorio."
        ],
        hint: "Lee 'Vendor terms': lo que no se puede hacer dentro hay que hacerlo alrededor.",
        explanation: "**Legacy components** → **compensating controls**: segmentación con **allowlist**, **jump host/PAM** para terceros y **monitorización**, más la aceptación formal del riesgo con un plan de reemplazo."
      },
      debrief: "<p>Documenta la excepción con fecha de revisión y su plan de salida. Y cierra ya lo más urgente del estado actual: el RDP accesible desde la LAN de usuarios es exactamente la puerta que un atacante usaría para moverse lateralmente.</p>"
    },
    /* ---------------------------------------------------------------- 11 */
    {
      title: "Respond to a new critical CVE with the SBOM",
      body: "<p>A threat intelligence feed reports <strong>CVE-2024-3094</strong>: malicious code in the upstream xz/liblzma releases <strong>5.6.0 and 5.6.1</strong> (CVSS 10.0). CISA advised downgrading to an uncompromised version such as 5.4.6. The SBOM repository returns the matches below, and the vendor of product D has published a VEX statement.</p>",
      artifact: [
        {
          title: "SBOM query: components matching 'xz' or 'lzma'",
          lang: "text",
          content: "Product A  portal-api image        pkg:deb/debian/xz-utils@5.4.1-0.2\nProduct B  kiosk-os build 24.03    pkg:deb/debian/liblzma5@5.6.1-1\nProduct C  ci-runner image         pkg:deb/debian/xz-utils@5.6.0-0.2\nProduct D  pacs-gateway 4.2        (vendor SBOM: no xz/liblzma component)"
        },
        {
          title: "VEX statement — product D (vendor)",
          lang: "json",
          content: "{ \"vulnerability\": \"CVE-2024-3094\",\n  \"product\": \"pacs-gateway 4.2\",\n  \"status\": \"not_affected\",\n  \"justification\": \"component_not_present\" }"
        }
      ],
      task: {
        type: "multi",
        stem: "Which products must be remediated as a priority?",
        stem_es: "¿Qué productos deben remediarse de forma prioritaria?",
        choices: [
          "Product A (xz-utils 5.4.1)",
          "Product B (liblzma5 5.6.1)",
          "Product C (xz-utils 5.6.0)",
          "Product D (VEX: component_not_present)",
          "Every product, after waiting for each vendor to publish a VEX statement"
        ],
        answer: [1, 2],
        rationale: [
          "La 5.4.1 está fuera del rango afectado (5.6.0 y 5.6.1).",
          "liblzma 5.6.1 es una de las versiones comprometidas: se remedia ya (volver a una versión limpia).",
          "xz-utils 5.6.0 también está comprometida; además, un runner de CI con acceso a secretos es un objetivo especialmente valioso.",
          "El fabricante declara, con justificación, que el componente no está presente: se registra el VEX y se sigue vigilando.",
          "B y C son builds propios: esperar a terceros retrasa la respuesta a una vulnerabilidad crítica que ya sabes que tienes."
        ],
        hint: "Compara cada versión con el rango afectado: 5.6.0 y 5.6.1.",
        explanation: "El **SBOM** convierte \"¿dónde lo tenemos?\" en una consulta, y el **VEX** dice si un producto de terceros está afectado. Afectados: B (5.6.1) y C (5.6.0)."
      },
      debrief: "<p>En XZ Utils el activador solo estaba en los tarballs de release y la carga útil se escondía en archivos de \"test\": revisar el repositorio no bastaba. Por eso el SBOM debe describir lo que realmente se empaqueta y regenerarse en cada build, y las imágenes de CI también necesitan su SBOM.</p>"
    },
    /* ---------------------------------------------------------------- 12 */
    {
      title: "Hunt lateral movement: find the blind spots",
      body: "<p>During a threat hunt, the team temporarily connected a Zeek sensor to a core tap and pulled the domain controller logs manually. One workstation authenticated to many servers within seconds. Review the evidence and the current sensor inventory.</p>",
      artifact: [
        {
          title: "DC01 Security log (filtered: EventID 4624, Logon Type 3)",
          lang: "text",
          content: "2026-11-18 02:14:07  4624  Type 3  CORP\\jramos  src 10.20.4.17  -> FS-01\n2026-11-18 02:14:09  4624  Type 3  CORP\\jramos  src 10.20.4.17  -> SQL-02\n2026-11-18 02:14:12  4624  Type 3  CORP\\jramos  src 10.20.4.17  -> HR-APP-03\n2026-11-18 02:14:15  4624  Type 3  CORP\\jramos  src 10.20.4.17  -> BACKUP-01"
        },
        {
          title: "zeek-cut ts id.orig_h id.resp_h id.resp_p proto service conn_state < conn.log",
          lang: "text",
          content: "1794968047.1  10.20.4.17  10.30.1.10  445   tcp  smb  SF\n1794968049.3  10.20.4.17  10.30.2.21  445   tcp  smb  SF\n1794968052.8  10.20.4.17  10.30.5.40  445   tcp  smb  SF\n1794968055.2  10.20.4.17  10.30.9.12  5985  tcp  -    SF"
        },
        {
          title: "Current sensor inventory",
          lang: "text",
          content: "IDS-EDGE-01   Internet edge only (north-south)\nEDR           62% of workstations, 0% of servers\nDC logs       kept locally on the domain controllers (not forwarded)"
        }
      ],
      task: {
        type: "single",
        stem: "Which of the following would MOST improve the ability to detect this activity going forward?",
        stem_es: "¿Qué mejoraría MÁS la capacidad de detectar esta actividad en adelante?",
        choices: [
          "Add a second IDS sensor at the Internet edge with the latest signature updates",
          "Permanent east-west taps, EDR on servers too, and DC logs sent to the SIEM",
          "Increase the retention of the Internet edge IDS logs to one year",
          "Block SMB and WinRM at the Internet edge firewall for all inbound connections"
        ],
        answer: 1,
        rationale: [
          "El tráfico de 10.20.4.17 a 10.30.x.x nunca pasa por el borde: otro sensor allí no lo ve.",
          "El movimiento lateral se ve en la red east-west (taps/NDR permanentes), en los servidores (EDR) y en la identidad (los 4624 tipo 3 en ráfaga, centralizados en el SIEM).",
          "Retener más logs del borde no aporta visibilidad de lo que no pasa por él.",
          "Bloquear SMB y WinRM entrantes desde Internet es razonable, pero este tráfico es interno: no cambia nada aquí."
        ],
        hint: "¿Por qué sensor pasa el tráfico de 10.20.4.17 a 10.30.x.x?",
        explanation: "**Sensor placement**: el **lateral movement** (SMB/445, WinRM/5985, 4624 tipo 3 desde un mismo origen) es **east-west**. Hacen falta sensores internos, **EDR** en servidores y **logs de identidad** centralizados."
      },
      debrief: "<p>Fíjate en los tres puntos ciegos del inventario: sensores solo north-south, EDR sin servidores y logs del DC sin centralizar. Ninguno se resuelve comprando más de lo mismo en el borde. Un honeytoken (una cuenta señuelo) en el DC daría además una alerta casi sin falsos positivos.</p>"
    },
    /* ---------------------------------------------------------------- 13 */
    {
      title: "Prove that the new sensors work",
      body: "<p>Six months later, the board asks for a KPI that shows whether the new detection controls are effective.</p>",
      artifact: {
        title: "Proposed KPIs for the board report",
        lang: "text",
        content: "K1  Number of IDS alerts per day\nK2  Number of sensors purchased this year\nK3  % of lateral-movement techniques detected in the quarterly purple team exercise, and time to detect\nK4  SIEM storage growth (TB per month)"
      },
      task: {
        type: "single",
        stem: "Which KPI BEST demonstrates the effectiveness of the new detection controls?",
        stem_es: "¿Qué KPI demuestra MEJOR la efectividad de los nuevos controles de detección?",
        choices: [
          "K1 — the number of IDS alerts generated per day",
          "K2 — the number of sensors purchased and deployed by the end of this year",
          "K3 — techniques detected in the purple team exercise and time to detect",
          "K4 — SIEM storage growth per month"
        ],
        answer: 2,
        rationale: [
          "Más alertas pueden significar más ruido: mide actividad, no efectividad.",
          "Comprar sensores mide inversión, no si detectan algo.",
          "El ejercicio purple team ejecuta técnicas reales de movimiento lateral y mide si se detectan y en cuánto tiempo: evidencia directa de efectividad ligada al riesgo.",
          "El crecimiento del almacenamiento mide volumen de datos, no capacidad de detección."
        ],
        hint: "Una métrica de efectividad mide resultados frente al riesgo, no actividad ni gasto.",
        explanation: "**Control effectiveness** se demuestra con **assessments** que ejercitan el control (purple team, BAS) y métricas de resultado (detección, MTTD, cobertura). Alertas, compras o terabytes son *vanity metrics*."
      },
      debrief: "<p>Completa el KPI con métricas de cobertura (porcentaje de segmentos con sensores, porcentaje de servidores con EDR) y repite el ejercicio cada trimestre: la efectividad se degrada con cada cambio de la red si nadie la vuelve a medir.</p>"
    }
  ],
  takeaways: [
    "Coloca cada componente preguntando qué ve, qué decide y qué pasa si falla.",
    "Fail-open para disponibilidad y safety; fail-closed + HA para confidencialidad. En iptables, --queue-bypass es fail-open.",
    "El diseño de HA sale del RTO/RPO del BIA y del presupuesto, no de 'lo máximo posible'.",
    "Un health check de capa 4 no ve un HTTP 500: usa checks L7 contra un endpoint de salud.",
    "Gates del pipeline: de lo barato y temprano (lint, secretos, SAST/SCA) a lo tardío (DAST/IAST, canary).",
    "IAST confirma en QA; RASP protege en producción; ninguno sustituye a corregir el código.",
    "DLP: un punto de control por estado del dato; sin TLS inspection, la DLP de red es ciega.",
    "Con un legacy intocable, los controles van alrededor: segmento, allowlist, jump host y monitorización.",
    "El SBOM responde '¿dónde lo tenemos?' en minutos; el VEX dice si importa.",
    "El lateral movement se ve east-west, en el EDR y en los logs de identidad; la efectividad se prueba con ejercicios, no contando alertas."
  ],
  theory: [
    { label: "Semana 04 — Cómo razonar la colocación", href: "../../semana-04-arch-resilient/teoria.html#colocacion" },
    { label: "IDS, IPS, taps y fail modes", href: "../../semana-04-arch-resilient/teoria.html#ids-ips" },
    { label: "Load balancing y recoverability", href: "../../semana-04-arch-resilient/teoria.html#load-balancing" },
    { label: "CI/CD seguro y testing", href: "../../semana-04-arch-resilient/teoria.html#cicd" },
    { label: "SAST, DAST, IAST y RASP", href: "../../semana-04-arch-resilient/teoria.html#sast-dast-iast-rasp" },
    { label: "SCA, SBOM y VEX", href: "../../semana-04-arch-resilient/teoria.html#sca-sbom" },
    { label: "Legacy components", href: "../../semana-04-arch-resilient/teoria.html#legacy" },
    { label: "Sensor placement", href: "../../semana-04-arch-resilient/teoria.html#sensor-placement" },
    { label: "DLP", href: "../../semana-04-arch-resilient/teoria.html#dlp" },
    { label: "Efectividad de los controles", href: "../../semana-04-arch-resilient/teoria.html#efectividad" }
  ]
});
