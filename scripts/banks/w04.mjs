// scripts/banks/w04.mjs — Semana 04: 2.1 Resilient systems, 2.2 Secure SDLC, 2.3 Secure architecture controls
const T = "semana-04-arch-resilient/teoria.html";

export default [
  /* =========================================================== 2.1 */
  {
    id: "2.1-01", obj: "2.1", type: "single", diff: 1,
    stem: "A hospital's security architect needs visibility into traffic on the core link between the clinical VLANs and the data center. The solution must not add latency or introduce a new point of failure on the link. Which of the following BEST meets these requirements?",
    stem_es: "El arquitecto de seguridad de un hospital necesita visibilidad del tráfico del enlace core entre las VLAN clínicas y el data center. La solución no debe añadir latencia ni introducir un nuevo punto de fallo en el enlace. ¿Qué opción cumple MEJOR estos requisitos?",
    choices: [
      "Deploy an inline IPS in fail-closed mode on the core link",
      "Install a passive network tap that feeds a dedicated IDS sensor",
      "Enable host-based firewalls on every clinical device",
      "Place a reverse proxy in front of the data center servers"
    ],
    answer: 1,
    rationale: [
      "Un IPS inline añade latencia y, en fail-closed, convierte cualquier fallo del sensor en una caída del enlace: viola los dos requisitos.",
      "Un TAP pasivo copia el tráfico hacia el IDS sin estar en el camino: cero latencia añadida y, si el sensor falla, el enlace sigue funcionando.",
      "El firewall de host controla el tráfico de cada equipo, pero no da visibilidad centralizada del enlace core y muchos equipos clínicos no admiten agentes.",
      "Un reverse proxy es inline para el tráfico HTTP hacia los servidores: no da visibilidad del enlace y añade un punto de fallo."
    ],
    explanation: "Visibilidad **out-of-band** = **IDS** alimentado por un **network tap** (o un SPAN). Pistas del enunciado: *must not add latency* y *new point of failure* descartan todo lo inline.",
    ref: T + "#ids-ips",
    tags: ["ids", "tap", "placement"]
  },
  {
    id: "2.1-02", obj: "2.1", type: "single", diff: 2,
    stem: "A healthcare provider is deploying an inline IPS between the nursing-station network and the servers that receive real-time patient telemetry. Clinical leadership states that a security device failure must never interrupt telemetry, but the security team wants to block known exploits. Which of the following configurations should the architect recommend?",
    stem_es: "Un proveedor sanitario despliega un IPS inline entre la red de los puestos de enfermería y los servidores que reciben telemetría de pacientes en tiempo real. La dirección clínica exige que un fallo del dispositivo de seguridad nunca interrumpa la telemetría, pero el equipo de seguridad quiere bloquear exploits conocidos. ¿Qué configuración debería recomendar el arquitecto?",
    choices: [
      "Fail-closed mode with a single appliance and strict signatures",
      "Detection-only IDS mode connected to a SPAN port on the busiest access switch",
      "Fail-closed mode with the appliance on an uninterruptible power supply",
      "Fail-open mode through a bypass switch with immediate alerting to the SOC"
    ],
    answer: 3,
    rationale: [
      "Fail-closed con un solo equipo: si el IPS se cuelga, la telemetría se corta. Contradice el requisito clínico.",
      "Solo detección cumple la disponibilidad, pero renuncia a bloquear exploits, que el equipo de seguridad sí quiere; además, un SPAN de acceso cargado puede perder paquetes.",
      "Un SAI protege frente a cortes eléctricos, no frente a cuelgues, saturación o reinicios del IPS: en fail-closed seguiría cortando la telemetría.",
      "Con un bypass en fail-open, el IPS bloquea mientras funciona y, si falla, el tráfico sigue sin inspección; la alerta inmediata permite reaccionar. Equilibra safety y protección."
    ],
    explanation: "Cuando mandan la **availability** y la **safety**, el IPS va en **fail-open** (bypass) con alerta. Pistas: *must never interrupt telemetry* + *wants to block known exploits* → inline, pero fail-open.",
    ref: T + "#ids-ips",
    tags: ["ips", "fail-open", "healthcare"]
  },
  {
    id: "2.1-03", obj: "2.1", type: "single", diff: 2,
    stem: "A perimeter router ACL permits inbound TCP packets from the Internet to the internal network if the ACK flag is set, so that replies to user sessions are allowed. A penetration tester mapped internal hosts by sending crafted ACK packets, and staff are using a file-sharing application that tunnels over TCP 443. Which of the following is the BEST replacement for the ACL?",
    stem_es: "Un ACL del router perimetral permite paquetes TCP entrantes desde Internet hacia la red interna si traen la flag ACK, para que lleguen las respuestas de las sesiones de los usuarios. Un pentester mapeó los hosts internos enviando paquetes ACK fabricados y el personal usa una aplicación de compartición de archivos que va por TCP 443. ¿Cuál es el MEJOR reemplazo del ACL?",
    choices: [
      "A stateful NGFW with application identification and default deny",
      "More ACL entries that block outbound TCP 443 to external destinations",
      "A network IDS connected to a SPAN port on the perimeter switch",
      "A web application firewall placed in front of the internal file servers"
    ],
    answer: 0,
    rationale: [
      "El stateful solo acepta respuestas de conexiones que vio iniciarse (adiós al ACK scan) y la identificación de aplicaciones bloquea la app aunque use el 443. Default deny cierra el resto.",
      "Bloquear el 443 saliente rompe toda la navegación HTTPS legítima y no resuelve los paquetes ACK fabricados que entran.",
      "Un IDS por SPAN detectaría el escaneo, pero no lo impide ni controla la aplicación.",
      "El WAF protege aplicaciones web publicadas; no filtra el tráfico de los usuarios ni sustituye al firewall perimetral."
    ],
    explanation: "Un ACL **stateless** con `established`/ACK es fácil de engañar; un **stateful NGFW** con identificación de aplicaciones e **implicit deny** resuelve ambos problemas. Pistas: *crafted ACK packets* → stateful; *application that tunnels over 443* → NGFW.",
    ref: T + "#firewall",
    tags: ["firewall", "ngfw", "stateful"]
  },
  {
    id: "2.1-04", obj: "2.1", type: "single", diff: 1,
    stem: "A company must log which websites each employee visits, block gambling and malware categories, and inspect downloads for malicious files, including those delivered over HTTPS. Which of the following should be deployed?",
    stem_es: "Una empresa debe registrar qué webs visita cada empleado, bloquear las categorías de apuestas y malware e inspeccionar las descargas en busca de archivos maliciosos, incluidas las que llegan por HTTPS. ¿Qué se debería desplegar?",
    choices: [
      "A reverse proxy in the DMZ with TLS offloading for all sites",
      "A content delivery network with edge caching",
      "A forward proxy with URL filtering and TLS inspection",
      "A web application firewall in blocking mode"
    ],
    answer: 2,
    rationale: [
      "El reverse proxy representa a tus servidores y protege la entrada; no controla la navegación de los empleados.",
      "La CDN acelera y protege tu contenido publicado; no filtra ni registra la salida de los usuarios.",
      "El forward proxy (SWG) representa a los clientes: registra quién va adónde, filtra por categorías e inspecciona HTTPS si descifra con la CA corporativa.",
      "El WAF protege aplicaciones web propias frente a ataques entrantes; no gestiona la navegación saliente."
    ],
    explanation: "Controlar y registrar la **salida** de los usuarios = **forward proxy / secure web gateway** con **TLS inspection**. Pistas: *each employee visits*, *block categories*, *downloads over HTTPS*.",
    ref: T + "#proxy",
    tags: ["forward-proxy", "swg", "tls-inspection"]
  },
  {
    id: "2.1-05", obj: "2.1", type: "single", diff: 2,
    stem: "A security assessment found a SQL injection flaw in a vendor-supported web application that processes customer orders. The vendor will not release a fix for six weeks, and the business cannot take the application offline. The security team has never filtered this application's traffic before. Which of the following is the BEST course of action?",
    stem_es: "Una evaluación de seguridad encontró una inyección SQL en una aplicación web con soporte del fabricante que procesa pedidos. El fabricante no publicará el arreglo hasta dentro de seis semanas y el negocio no puede desconectar la aplicación. El equipo nunca ha filtrado antes el tráfico de esta aplicación. ¿Cuál es la MEJOR actuación?",
    choices: [
      "Block the application's TCP port at the perimeter firewall until the fix is released",
      "Deploy a WAF virtual patch, tune it in detection mode briefly and then switch to blocking",
      "Add an IDS signature for SQL injection on a SPAN port in front of the web servers",
      "Enable a WAF in blocking mode with the highest paranoia level from the first day"
    ],
    answer: 1,
    rationale: [
      "Bloquear el puerto equivale a desconectar la aplicación, algo que el negocio no acepta.",
      "El virtual patching en el WAF mitiga la explotación mientras llega el arreglo; un periodo breve en detection mode permite ajustar falsos positivos sobre un tráfico que nunca se ha filtrado.",
      "El IDS fuera de banda solo alerta: no impide la inyección.",
      "Bloqueo máximo desde el primer día y sin ajuste puede rechazar pedidos legítimos: los paranoia levels altos generan muchos falsos positivos."
    ],
    explanation: "El **virtual patching** con WAF es el control compensatorio clásico cuando *the vendor will not release a fix*. Pistas: *cannot take the application offline* y *never filtered before* → WAF con un tuning breve en **detection mode** antes de **blocking mode**.",
    ref: T + "#waf",
    tags: ["waf", "virtual-patching"]
  },
  {
    id: "2.1-06", obj: "2.1", type: "single", diff: 2,
    stem: "A logistics company exposes 40 microservices to partners. A partner's script is scraping the pricing API, each team implements token validation differently, and auditors want a single place to review every API call. Which of the following BEST addresses these issues?",
    stem_es: "Una empresa logística expone 40 microservicios a sus socios. Un script de un socio extrae masivamente la API de precios, cada equipo valida los tokens de forma distinta y los auditores quieren un único lugar donde revisar cada llamada. ¿Qué opción resuelve MEJOR estos problemas?",
    choices: [
      "An API gateway that validates tokens, applies per-client quotas and logs calls",
      "A CDN in front of the APIs that caches every response at the edge for all partners",
      "A forward proxy that inspects and logs the partners' outbound connections",
      "An NGFW rule that allows API traffic only from the partners' IP ranges"
    ],
    answer: 0,
    rationale: [
      "El API gateway centraliza la autenticación (validación homogénea de tokens), el rate limiting por cliente (HTTP 429) y el registro de cada llamada.",
      "Cachear precios en el edge no impide el scraping por cliente ni unifica la validación de tokens; cachear respuestas de API personalizadas puede incluso filtrar datos.",
      "El forward proxy controla la salida de tus usuarios, no el tráfico entrante de los socios hacia tus APIs.",
      "Filtrar por IP reduce la exposición, pero el socio que hace scraping está dentro de los rangos permitidos y la validación de tokens sigue dispersa."
    ],
    explanation: "Muchos microservicios + **rate limiting** + validación de tokens + **logging centralizado** = **API gateway**. La autorización a nivel de objeto (BOLA, API1:2023) sigue siendo responsabilidad de cada servicio.",
    ref: T + "#api-gateway",
    tags: ["api-gateway", "rate-limiting"]
  },
  {
    id: "2.1-07", obj: "2.1", type: "single", diff: 3,
    stem: "An e-commerce site is published through a CDN with DDoS protection. During a volumetric attack, the CDN dashboards show normal traffic, yet the origin servers are saturated. Logs show that the attack traffic is sent directly to the origin's public IP address. Which of the following should the security architect do FIRST?",
    stem_es: "Una tienda online se publica a través de una CDN con protección DDoS. Durante un ataque volumétrico, los paneles de la CDN muestran tráfico normal, pero los servidores de origen están saturados. Los logs muestran que el tráfico del ataque se envía directamente a la IP pública del origen. ¿Qué debería hacer PRIMERO el arquitecto de seguridad?",
    choices: [
      "Scale the origin servers vertically to absorb the additional load",
      "Lower the CDN cache TTL so that more requests are served from the edge",
      "Enable rate limiting on the origin web servers for all source addresses",
      "Restrict the origin to accept traffic only from the CDN and change its IP"
    ],
    answer: 3,
    rationale: [
      "Escalar verticalmente el objetivo de un ataque volumétrico solo encarece el problema: el atacante seguirá saltándose la CDN.",
      "El TTL de la caché no afecta a un tráfico que nunca pasa por la CDN; bajarlo incluso enviaría más peticiones al origen.",
      "Limitar la tasa en el origen ayuda poco ante un ataque volumétrico que satura el enlace y los recursos antes de llegar a la aplicación.",
      "Es un origin bypass: hay que cerrar el origen a todo lo que no sea la CDN (allowlist de rangos o authenticated origin pulls) y cambiar la IP expuesta para que el ataque vuelva a pasar por el edge."
    ],
    explanation: "La CDN solo protege si el **origin** no es accesible directamente (**origin cloaking**). Pistas: *CDN dashboards show normal traffic* + *directly to the origin's public IP* = **origin bypass**.",
    ref: T + "#cdn",
    tags: ["cdn", "ddos", "origin"]
  },
  {
    id: "2.1-08", obj: "2.1", type: "single", diff: 2,
    stem: "Several remote employees were infected after browsing malicious sites from home. The remote-access VPN uses split tunneling, so only traffic to corporate subnets enters the tunnel. A new policy requires that all user web traffic be inspected by the corporate security stack. Which of the following changes BEST meets the requirement?",
    stem_es: "Varios empleados remotos se infectaron tras navegar por webs maliciosas desde casa. La VPN de acceso remoto usa split tunneling, así que solo el tráfico hacia las subredes corporativas entra en el túnel. Una nueva política exige que la pila de seguridad corporativa inspeccione todo el tráfico web de los usuarios. ¿Qué cambio cumple MEJOR el requisito?",
    choices: [
      "Replace the TLS VPN with an IPsec site-to-site tunnel to each home office",
      "Require MFA for VPN authentication and shorten the session timeout",
      "Configure a full tunnel so all traffic egresses through the corporate proxy",
      "Deploy a CDN in front of the corporate web applications used by remote staff"
    ],
    answer: 2,
    rationale: [
      "Montar túneles site-to-site a cada domicilio no es escalable y, por sí mismo, no obliga a que la navegación pase por la inspección.",
      "MFA protege la autenticación de la VPN, pero no cambia qué tráfico entra en el túnel: la navegación seguiría saliendo sin inspección.",
      "Con full tunnel todo el tráfico entra en el túnel y sale por el proxy y el firewall corporativos, que lo inspeccionan.",
      "La CDN acelera las aplicaciones publicadas; no inspecciona la navegación de los usuarios hacia Internet."
    ],
    explanation: "Con **split tunnel**, el tráfico no corporativo esquiva tus controles. Requisito *all user web traffic inspected* → **full tunnel** (o un SWG en la nube, que verás en la semana 06).",
    ref: T + "#vpn",
    tags: ["vpn", "split-tunnel"]
  },
  {
    id: "2.1-09", obj: "2.1", type: "single", diff: 2,
    stem: "Visitors have been plugging personal laptops into conference-room network ports and obtaining full access. The organization wants to verify identity and patch level before granting access, but its network printers do not support 802.1X. Which of the following is the BEST solution?",
    stem_es: "Algunos visitantes conectan portátiles personales a los puertos de red de las salas de reuniones y obtienen acceso completo. La organización quiere verificar la identidad y el nivel de parches antes de dar acceso, pero sus impresoras de red no admiten 802.1X. ¿Cuál es la MEJOR solución?",
    choices: [
      "802.1X NAC with posture checks, and MAB with profiling for the printers",
      "Port security that allows only the first MAC address learned on each port",
      "A captive portal on the guest Wi-Fi network and disabled ports in conference rooms",
      "An IDS on the access layer that alerts when unknown devices send traffic"
    ],
    answer: 0,
    rationale: [
      "802.1X autentica al usuario o al equipo y la posture verifica los parches antes del acceso; las impresoras, sin supplicant, entran por MAB con profiling a una VLAN restringida.",
      "Port security por MAC no verifica identidad ni postura, y una MAC se falsifica fácilmente.",
      "Desactivar puertos y ofrecer Wi-Fi de invitados reduce el problema, pero no verifica la postura de los equipos corporativos ni resuelve la conexión segura de las impresoras.",
      "Un IDS detecta después de la conexión; no impide el acceso ni comprueba parches."
    ],
    explanation: "Identidad y estado *before granting access* = **NAC** con **802.1X** y **posture assessment**; los dispositivos sin supplicant van por **MAB** + profiling + segmento restringido.",
    ref: T + "#nac",
    tags: ["nac", "802.1x", "mab"]
  },
  {
    id: "2.1-10", obj: "2.1", type: "single", diff: 2,
    stem: "A web portal sits behind the HAProxy configuration shown below.<pre>backend be_portal\n    balance roundrobin\n    server app1 10.0.2.11:8080 check\n    server app2 10.0.2.12:8080 check</pre>After app2 lost its database connection, one in two users receives HTTP 500 errors, yet the load balancer still reports both servers as UP. Which of the following changes would BEST resolve the issue?",
    stem_es: "Un portal web está detrás de la configuración de HAProxy mostrada. Después de que app2 perdiera la conexión con la base de datos, uno de cada dos usuarios recibe errores HTTP 500, pero el load balancer sigue marcando ambos servidores como UP. ¿Qué cambio resolvería MEJOR el problema?",
    choices: [
      "Change the balancing algorithm from roundrobin to leastconn",
      "Use an HTTP health check that requests /healthz and expects a 200 status",
      "Enable cookie-based session persistence for all portal users",
      "Add a third application server to the backend pool"
    ],
    answer: 1,
    rationale: [
      "Cambiar el algoritmo no saca de la rotación a un servidor que responde con errores; leastconn incluso podría enviarle más tráfico porque responde rápido con 500.",
      "Con `check` a secas, HAProxy solo comprueba que el puerto TCP acepta conexiones; un check HTTP contra un endpoint que prueba sus dependencias detecta el fallo y retira a app2.",
      "La persistencia por cookie fijaría a la mitad de los usuarios en el servidor averiado: empeora el síntoma.",
      "Un tercer servidor reduce la proporción de errores, pero app2 seguiría recibiendo tráfico."
    ],
    explanation: "Un **health check** de capa 4 (TCP) no ve errores de aplicación. Pistas: *HTTP 500* + *still reports both servers as UP* → **layer 7 health check** (`option httpchk GET /healthz` + `http-check expect status 200`).",
    ref: T + "#load-balancing",
    tags: ["load-balancing", "health-check"]
  },
  {
    id: "2.1-11", obj: "2.1", type: "single", diff: 3,
    stem: "A European payment processor must achieve an RPO of zero if a single data center fails and the lowest practical RPO if an entire cloud region is lost. Customer data must remain in the EU. The secondary EU region is 1,200 km away, and synchronous writes across that distance exceed the application's latency budget. Which of the following designs BEST meets these requirements?",
    stem_es: "Un procesador de pagos europeo debe lograr un RPO de cero si falla un centro de datos y el menor RPO práctico si se pierde una región cloud completa. Los datos de clientes deben permanecer en la UE. La segunda región de la UE está a 1.200 km y las escrituras síncronas a esa distancia superan el presupuesto de latencia de la aplicación. ¿Qué diseño cumple MEJOR estos requisitos?",
    choices: [
      "Synchronous replication to the secondary EU region with write acknowledgments enabled",
      "Nightly immutable backups copied to a storage account located in a US region",
      "Asynchronous replication between availability zones and to a second US region",
      "Synchronous replication across local EU zones, asynchronous to the other EU region"
    ],
    answer: 3,
    rationale: [
      "La replicación síncrona a 1.200 km supera el presupuesto de latencia (lo dice el enunciado): la aplicación se degradaría o fallaría.",
      "Las copias nocturnas dan un RPO de horas y, además, sacar los datos a EE. UU. viola el requisito de residencia en la UE.",
      "Lo asíncrono entre zonas no da RPO cero ante la caída de un centro, y la réplica en EE. UU. incumple la soberanía de los datos.",
      "Lo síncrono entre zonas cercanas da RPO 0 ante la caída de un centro; lo asíncrono a la otra región de la UE da el menor RPO práctico ante un desastre regional y mantiene los datos en la UE."
    ],
    explanation: "La distancia decide el tipo de replicación: **synchronous** solo a corta distancia (zonas), **asynchronous** entre regiones lejanas. Pistas: *RPO of zero* (centro) + *1,200 km* + *exceed the latency budget* + *remain in the EU* (**data sovereignty**).",
    ref: T + "#recoverability",
    tags: ["recoverability", "replication", "data-sovereignty"]
  },
  {
    id: "2.1-12", obj: "2.1", type: "multi", diff: 1,
    stem: "Vulnerability reports for a corporate network show many false positives, miss missing operating system patches, and rarely include the sales team's laptops, which connect to the office network only a few days per month. Which of the following should the security team implement?",
    stem_es: "Los informes de vulnerabilidades de una red corporativa muestran muchos falsos positivos, no detectan los parches del sistema operativo que faltan y casi nunca incluyen los portátiles del equipo comercial, que solo se conectan a la red de la oficina unos pocos días al mes. ¿Qué debería implementar el equipo de seguridad?",
    choices: [
      "Increase the frequency of non-credentialed external scans",
      "Credentialed scanning using a dedicated, least-privilege service account",
      "Passive scanning based on traffic captured at the Internet edge",
      "A single scan engine placed in the DMZ to reach all segments",
      "Agent-based scanning on endpoints that report results when online"
    ],
    answer: [1, 4],
    rationale: [
      "Más escaneos sin credenciales repiten el problema: deducen versiones por banners (falsos positivos) y no ven los parches del sistema.",
      "Con credenciales, el escáner lee versiones, parches y configuración reales: menos falsos positivos y detección de los parches que faltan. Cuenta dedicada y con mínimo privilegio.",
      "El análisis pasivo en el borde no ve los parches instalados en los hosts ni los portátiles que están fuera de la red.",
      "Un único motor en la DMZ tendría que atravesar firewalls (resultados distorsionados) y seguiría sin ver los portátiles ausentes.",
      "Los agentes evalúan el equipo esté donde esté e informan al conectarse: cubren los portátiles que rara vez están en la oficina."
    ],
    explanation: "**Credentialed scans** → precisión (parches, configuración); **agent-based scanning** → cobertura de equipos itinerantes y efímeros. Pistas: *false positives*, *missing patches*, *laptops only a few days per month*.",
    ref: T + "#vuln-scanner",
    tags: ["vulnerability-scanner", "credentialed", "agents"]
  },
  {
    id: "2.1-13", obj: "2.1", type: "multi", diff: 2,
    stem: "An online retailer's web tier runs on two large VMs that are patched manually and store user sessions in local memory. During sales events the VMs run out of capacity, and a recent manual change on one VM caused an outage. The architect must improve elasticity and resilience while eliminating configuration drift. Which of the following should the architect recommend?",
    stem_es: "La capa web de un comercio online funciona en dos VM grandes que se parchean a mano y guardan las sesiones en memoria local. En las campañas de ventas las VM se quedan sin capacidad y un cambio manual reciente en una de ellas provocó una caída. El arquitecto debe mejorar la elasticidad y la resiliencia y eliminar el configuration drift. ¿Qué debería recomendar?",
    choices: [
      "Move session state to a shared cache so that web nodes become stateless",
      "Resize both VMs to the largest instance type available in the region",
      "Enable sticky sessions on the load balancer to keep users on one VM",
      "Deploy identical nodes from an immutable golden image in an autoscaling group",
      "Schedule a weekly manual review of each VM's configuration against a checklist",
      "Convert the VMs to persistent virtual desktops managed by the operations team"
    ],
    answer: [0, 3],
    rationale: [
      "Sacar la sesión del nodo (almacén compartido) es el requisito para escalar horizontalmente: cualquier nodo atiende a cualquier usuario y perder uno no cierra sesiones.",
      "Escalar verticalmente da capacidad, pero con techo, normalmente con reinicio, y no añade resiliencia ni elimina el drift.",
      "Las sticky sessions mantienen la dependencia de un nodo concreto: si cae, sus usuarios pierden la sesión.",
      "Nodos idénticos desde una imagen dorada inmutable, que se reemplazan en vez de modificarse, eliminan el drift; el autoscaling da elasticidad.",
      "Una revisión manual semanal detecta el drift tarde y no lo evita; sigue dependiendo de cambios manuales.",
      "Los escritorios virtuales persistentes no tienen relación con una capa web y conservan precisamente los cambios que provocan drift."
    ],
    explanation: "El **horizontal scaling** exige nodos **stateless**, y la **immutable infrastructure** con **golden image** elimina el **configuration drift**. Pistas: *sessions in local memory*, *run out of capacity*, *manual change caused an outage*.",
    ref: T + "#scaling",
    tags: ["scaling", "stateless", "golden-image", "immutable"]
  },
  {
    id: "2.1-14", obj: "2.1", type: "order", diff: 2,
    stem: "A customer's browser requests a page from an e-commerce site that uses all of the components listed. Place the components in the order the request traverses them, from the customer to the data.",
    stem_es: "El navegador de un cliente pide una página a una tienda online que usa todos los componentes listados. Ordena los componentes según los atraviesa la petición, desde el cliente hasta los datos.",
    items: [
      "CDN edge node (anycast, TLS terminated, cache miss)",
      "Perimeter NGFW",
      "Inline IPS",
      "WAF / reverse proxy",
      "Layer 7 load balancer",
      "Application server",
      "Database server"
    ],
    explanation: "La **CDN** es la primera parada (DNS/anycast); tras un *cache miss*, la petición va al origen, protegido por el **NGFW** de borde y el **IPS** inline. En la DMZ, el **WAF/reverse proxy** inspecciona el HTTP ya descifrado antes del **load balancer**, que reparte entre los **servidores de aplicación**, los únicos que hablan con la **base de datos** (a través de un firewall interno). Hay variantes reales (WAF y LB en el mismo equipo), pero la lógica es: primero lo que absorbe volumen, luego lo que filtra conexiones, luego lo que entiende HTTP y por último lo que reparte.",
    ref: T + "#colocacion",
    tags: ["placement", "cdn", "waf", "load-balancing"]
  },
  {
    id: "2.1-15", obj: "2.1", type: "match", diff: 3,
    stem: "Match each availability or integrity design consideration with the scenario that BEST illustrates it.",
    stem_es: "Relaciona cada consideración de diseño de disponibilidad o integridad con el escenario que MEJOR la ilustra.",
    pairs: [
      ["Interoperability", "The DR site uses a different firewall vendor, so rules must be translated and tested during failover drills"],
      ["Geographical considerations", "Personal data of EU customers, including backups, must stay in EU regions"],
      ["Recoverability", "The order database must be restored within 2 hours, losing at most 15 minutes of data"],
      ["Vertical scaling", "More vCPUs and memory are added to the single reporting server"],
      ["Horizontal scaling", "Stateless web nodes are added behind the load balancer during peak hours"],
      ["Non-persistence", "Kiosk desktops revert to the golden image when each session ends"]
    ],
    extra: ["Users are pinned to the same server by a load balancer cookie"],
    explanation: "**Interoperability**: componentes distintos que deben funcionar juntos (failover a otro fabricante). **Geographical considerations**: residencia y soberanía de los datos. **Recoverability**: RTO de 2 h y RPO de 15 min. **Vertical**: más recursos a una máquina. **Horizontal**: más nodos stateless. **Non-persistence**: volver a la golden image. La opción sobrante describe *session persistence* (sticky sessions), que no es la persistencia del sistema.",
    ref: T + "#interoperability",
    tags: ["availability", "scaling", "persistence", "interoperability"]
  },

  /* =========================================================== 2.2 */
  {
    id: "2.2-01", obj: "2.2", type: "single", diff: 1,
    stem: "A business analyst is drafting requirements for a new patient portal. Which of the following is a non-functional security requirement?",
    stem_es: "Un analista de negocio redacta los requisitos de un nuevo portal de pacientes. ¿Cuál de los siguientes es un requisito de seguridad no funcional?",
    choices: [
      "The portal shall lock an account after five consecutive failed logins",
      "The portal shall allow patients to download their lab results as PDF files",
      "All traffic between browsers and the portal shall use TLS 1.2 or later",
      "The portal shall require administrators to approve new staff accounts"
    ],
    answer: 2,
    rationale: [
      "Bloquear la cuenta tras cinco intentos es un comportamiento concreto del sistema: un requisito funcional de seguridad.",
      "Descargar resultados es funcionalidad de negocio, no un atributo de calidad.",
      "Exigir TLS 1.2 o superior describe una cualidad de cómo opera el sistema (protección en tránsito), no una función que el usuario invoca: requisito no funcional.",
      "Un flujo de aprobación de cuentas es una función del sistema: requisito funcional."
    ],
    explanation: "**Functional** = qué hace el sistema (bloquear cuentas, aprobar altas); **non-functional** = cómo de bien lo hace (rendimiento, disponibilidad, cifrado en tránsito). Pista: *shall use TLS 1.2 or later* es una restricción de calidad.",
    ref: T + "#requisitos",
    tags: ["requirements", "non-functional"]
  },
  {
    id: "2.2-02", obj: "2.2", type: "single", diff: 2,
    stem: "In an emergency department, clinicians share workstations and must access records within seconds. After MFA with a mobile push was enforced at every login, staff began leaving sessions open for colleagues to avoid the prompts. Which of the following is the BEST approach to restore security without hindering care?",
    stem_es: "En un servicio de urgencias, los clínicos comparten estaciones de trabajo y deben acceder a los historiales en segundos. Tras imponer MFA con push al móvil en cada inicio de sesión, el personal empezó a dejar sesiones abiertas para sus compañeros y así evitar los avisos. ¿Cuál es el MEJOR enfoque para recuperar la seguridad sin entorpecer la atención?",
    choices: [
      "Tap-and-go badge login with a PIN and risk-based prompts for unusual access",
      "Disable MFA in the emergency department and rely on strong passwords instead",
      "Shorten the session timeout to one minute on all emergency workstations",
      "Require hardware OTP tokens typed at every login and audit all session sharing"
    ],
    answer: 0,
    rationale: [
      "La tarjeta de proximidad con PIN es un MFA rápido (algo que tienes + algo que sabes) que elimina el incentivo de compartir sesiones; los avisos adicionales se reservan para los accesos de riesgo.",
      "Quitar MFA reduce la fricción pero baja la garantía: es renunciar a la seguridad, no equilibrarla.",
      "Un timeout de un minuto aumenta la fricción y empujará a nuevos atajos; no resuelve la causa.",
      "Teclear un OTP en cada inicio de sesión es aún más lento que el push: más fricción, más atajos."
    ],
    explanation: "El **security vs usability trade-off** se resuelve **reduciendo la fricción sin bajar la garantía**. Pistas: *within seconds* y *leaving sessions open* (el control genera atajos) → MFA rápido y adaptativo.",
    ref: T + "#requisitos",
    tags: ["usability", "mfa", "trade-off"]
  },
  {
    id: "2.2-03", obj: "2.2", type: "single", diff: 2,
    stem: "A company is about to deploy a commercial web application purchased from a vendor that will not provide source code. The security team must identify exploitable vulnerabilities before go-live using the staging environment. Which of the following techniques is MOST appropriate?",
    stem_es: "Una empresa va a desplegar una aplicación web comercial comprada a un fabricante que no entrega el código fuente. El equipo de seguridad debe identificar vulnerabilidades explotables antes de la puesta en producción usando el entorno de staging. ¿Qué técnica es la MÁS adecuada?",
    choices: [
      "Static application security testing of the vendor's source code",
      "Software composition analysis of the vendor's code repository",
      "Runtime application self-protection in blocking mode in production",
      "Dynamic application security testing against the staging deployment"
    ],
    answer: 3,
    rationale: [
      "SAST necesita el código fuente, que el fabricante no entrega.",
      "El análisis del repositorio interno del fabricante es imposible sin acceso; como mucho podrías analizar binarios o pedir un SBOM, pero eso no revela las vulnerabilidades explotables de la propia aplicación.",
      "RASP en producción protege después del go-live; no identifica vulnerabilidades antes y quizá el fabricante ni lo soporta.",
      "DAST es black-box: ataca la aplicación en ejecución por HTTP sin necesitar el código, ideal para software de terceros en staging."
    ],
    explanation: "Sin código fuente → **DAST** (*black-box*) contra **staging**. Pistas: *will not provide source code* + *before go-live* + *staging environment*.",
    ref: T + "#sast-dast-iast-rasp",
    tags: ["dast", "cots"]
  },
  {
    id: "2.2-04", obj: "2.2", type: "single", diff: 3,
    stem: "A development team receives about 400 SAST findings per release and cannot triage them all. The team already runs an automated functional test suite in QA for every build. The CISO wants to prioritize vulnerabilities that are confirmed to be exploitable, with the affected line of code and HTTP request, without adding manual effort. Which of the following should be added?",
    stem_es: "Un equipo de desarrollo recibe unos 400 hallazgos de SAST por versión y no puede revisarlos todos. El equipo ya ejecuta una batería de pruebas funcionales automatizadas en QA en cada build. El CISO quiere priorizar las vulnerabilidades confirmadas como explotables, con la línea de código y la petición HTTP afectadas, sin añadir trabajo manual. ¿Qué se debería añadir?",
    choices: [
      "A full active DAST scan against the production environment every night",
      "An IAST agent that instruments the application during the QA test runs",
      "A RASP agent in blocking mode on the QA servers for every release",
      "Additional SAST rules with a lower severity threshold for every build"
    ],
    answer: 1,
    rationale: [
      "Un DAST activo en producción es arriesgado y no señala la línea de código.",
      "IAST observa desde dentro el flujo real source → sink mientras corren las pruebas que ya existen: confirma la explotabilidad con la petición y la línea, con pocos falsos positivos y sin trabajo manual.",
      "RASP está pensado para proteger en producción bloqueando; no es la herramienta para priorizar hallazgos de desarrollo.",
      "Más reglas SAST con un umbral más bajo generan todavía más hallazgos sin confirmar."
    ],
    explanation: "**IAST** = *gray-box*, agente durante QA, pocos falsos positivos, línea + petición. Pistas: *already runs an automated functional test suite*, *confirmed to be exploitable*, *line of code and HTTP request*.",
    ref: T + "#sast-dast-iast-rasp",
    tags: ["iast", "sast", "triage"]
  },
  {
    id: "2.2-05", obj: "2.2", type: "single", diff: 2,
    stem: "A penetration test confirmed an injection flaw in a production Java application. The fix will take three weeks. Traffic reaches the application through a service mesh with mutual TLS end to end, so the perimeter WAF cannot inspect it. The team needs protection that understands how the application builds its queries. Which of the following BEST meets this need?",
    stem_es: "Una prueba de penetración confirmó una inyección en una aplicación Java en producción. El arreglo tardará tres semanas. El tráfico llega a la aplicación por un service mesh con mTLS de extremo a extremo, así que el WAF perimetral no puede inspeccionarlo. El equipo necesita una protección que entienda cómo construye la aplicación sus consultas. ¿Qué cumple MEJOR esta necesidad?",
    choices: [
      "Run an IAST agent during the QA regression tests until the fix is ready",
      "Disable mutual TLS so that the perimeter WAF can inspect the requests",
      "Deploy a RASP agent in the application runtime in protection mode",
      "Add the injection pattern to the IDS signatures on the core network tap"
    ],
    answer: 2,
    rationale: [
      "IAST encuentra vulnerabilidades durante las pruebas; no protege producción.",
      "Quitar mTLS debilita la arquitectura para habilitar otro control: un mal trade-off.",
      "RASP vive dentro del runtime: ve la consulta que se va a ejecutar y la bloquea si la entrada del usuario altera su estructura, aunque el tráfico llegue cifrado de extremo a extremo.",
      "El IDS del tap ve tráfico cifrado (mTLS) y, en todo caso, solo alertaría."
    ],
    explanation: "**RASP** = protección desde dentro, en **producción**, con el contexto de la aplicación. Pistas: *end to end mutual TLS* (el WAF no ve), *understands how the application builds its queries*, *fix will take three weeks* (control compensatorio).",
    ref: T + "#sast-dast-iast-rasp",
    tags: ["rasp", "compensating-control"]
  },
  {
    id: "2.2-06", obj: "2.2", type: "single", diff: 2,
    stem: "A critical remote code execution vulnerability is published for a widely used open-source compression library. The organization maintains 120 internal applications and 40 commercial products. Which of the following should the security team do FIRST?",
    stem_es: "Se publica una vulnerabilidad crítica de ejecución remota de código en una librería de compresión open source muy usada. La organización mantiene 120 aplicaciones internas y 40 productos comerciales. ¿Qué debería hacer PRIMERO el equipo de seguridad?",
    choices: [
      "Run full credentialed vulnerability scans across every network segment",
      "Query the SBOM inventory to identify which products include the library",
      "Ask every development team to rebuild its applications with the patch",
      "Block outbound traffic from all servers until the vendors issue fixes"
    ],
    answer: 1,
    rationale: [
      "Escanear todo lleva tiempo, depende de que el escáner ya tenga la detección y no cubre bien las librerías embebidas en productos comerciales.",
      "Con SBOM de los productos propios y de los proveedores, saber cuáles contienen la librería es una consulta: es el primer paso para priorizar la remediación.",
      "Reconstruir todo a ciegas consume semanas y quizá el parche aún no exista o no aplique; primero hay que saber qué está afectado.",
      "Cortar la salida de todos los servidores detiene el negocio y no se basa en saber dónde está el riesgo."
    ],
    explanation: "Ante una CVE nueva en un componente, la primera pregunta es *¿dónde lo tenemos?* → **SBOM** (y después el **VEX** de los proveedores). Pistas: *widely used library* + *120 apps y 40 products* + *FIRST*.",
    ref: T + "#sca-sbom",
    tags: ["sbom", "vulnerability-response"]
  },
  {
    id: "2.2-07", obj: "2.2", type: "single", diff: 3,
    stem: "A vendor publishes the VEX statement below for one of its appliances.<pre>{ \"vulnerability\": \"CVE-XXXX-YYYY\",\n  \"product\": \"pkg:generic/acme-gateway@4.2\",\n  \"status\": \"not_affected\",\n  \"justification\": \"vulnerable_code_not_in_execute_path\" }</pre>The organization's SCA tool still flags the vulnerable component in the appliance's SBOM. Which of the following is the BEST action?",
    stem_es: "Un fabricante publica la declaración VEX mostrada para uno de sus appliances. La herramienta SCA de la organización sigue marcando el componente vulnerable en el SBOM del appliance. ¿Cuál es la MEJOR acción?",
    choices: [
      "Record the VEX justification, suppress the finding for that version and monitor updates",
      "Remove the vulnerable component from the SBOM so that the scanner stops reporting it",
      "Take the appliance offline until the vendor ships a new version without the component",
      "Ignore all future findings for this vendor, since its VEX statements are always trustworthy"
    ],
    answer: 0,
    rationale: [
      "VEX existe justo para esto: el fabricante declara, con justificación, que el código vulnerable no se ejecuta. Se documenta la excepción ligada a esa versión y se vigila por si el estado cambia.",
      "Editar el SBOM para silenciar al escáner falsea el inventario: el componente sigue ahí y el SBOM debe reflejar la realidad.",
      "Desconectar un producto que el fabricante declara no afectado, con justificación, es una reacción desproporcionada.",
      "La confianza es por vulnerabilidad y por versión, y con justificación; no un cheque en blanco para todos los hallazgos futuros."
    ],
    explanation: "**VEX** separa *el componente está presente* de *la vulnerabilidad es explotable*. `not_affected` + `vulnerable_code_not_in_execute_path` → excepción documentada y revisable, no parche de emergencia ni borrado del SBOM.",
    ref: T + "#sca-sbom",
    tags: ["vex", "sbom", "sca"]
  },
  {
    id: "2.2-08", obj: "2.2", type: "single", diff: 2,
    stem: "During an incident review, the team discovers that an attacker used a compromised developer token to push a malicious change directly to the main branch, using another developer's name as the commit author. Which of the following repository controls would have BEST prevented this?",
    stem_es: "En la revisión de un incidente, el equipo descubre que un atacante usó un token de desarrollador comprometido para empujar un cambio malicioso directamente a la rama main, con el nombre de otro desarrollador como autor del commit. ¿Qué controles del repositorio lo habrían evitado MEJOR?",
    choices: [
      "Mandatory secure coding training and linting rules in the IDE",
      "Weekly SAST scans of the main branch with results sent to the CISO",
      "A requirement that all developers use long, complex repository passwords",
      "Branch protection requiring reviews, signed commits and no bypassing"
    ],
    answer: 3,
    rationale: [
      "La formación y el linting mejoran la calidad del código, pero no impiden que un token robado empuje directamente a main.",
      "Un SAST semanal quizá detectaría el cambio después de fusionado; no lo impide.",
      "El ataque usó un token, no una contraseña: contraseñas más largas no cambian nada.",
      "Exigir una pull request revisada impide empujar directamente, *Require signed commits* rechaza un commit sin la firma del autor real y *Do not allow bypassing* evita excepciones, incluso para administradores."
    ],
    explanation: "**Branch protection**: *Require pull request reviews before merging*, *Require signed commits* y *Do not allow bypassing the above settings*. Pistas: *push a malicious change directly to the main branch* y *another developer's name as the commit author*.",
    ref: T + "#branch-protection",
    tags: ["cicd", "branch-protection", "signed-commits"]
  },
  {
    id: "2.2-09", obj: "2.2", type: "single", diff: 1,
    stem: "A SaaS provider wants to release a new authentication service to 5% of production users first and automatically roll back if error rates or security alerts increase. Which of the following testing approaches does this describe?",
    stem_es: "Un proveedor SaaS quiere publicar un nuevo servicio de autenticación primero para el 5% de los usuarios de producción y revertir automáticamente si aumentan los errores o las alertas de seguridad. ¿Qué enfoque de pruebas describe?",
    choices: [
      "Regression testing",
      "Integration testing",
      "Canary testing",
      "Unit testing"
    ],
    answer: 2,
    rationale: [
      "La regresión vuelve a ejecutar las pruebas existentes para detectar fallos reintroducidos; no implica exponer a una fracción de usuarios reales.",
      "Las pruebas de integración verifican que los componentes funcionan juntos, normalmente antes de producción.",
      "Canary: versión nueva para una pequeña fracción del tráfico real, métricas que deciden y rollback automático.",
      "Las pruebas unitarias verifican funciones aisladas durante el desarrollo."
    ],
    explanation: "**Canary release**: *5% of production users* + *automatically roll back*. Es una prueba en producción real, controlada por métricas.",
    ref: T + "#testing",
    tags: ["testing", "canary"]
  },
  {
    id: "2.2-10", obj: "2.2", type: "single", diff: 2,
    stem: "A build server pulled a package named acme-utils version 99.0.0 from the public registry instead of the internal acme-utils version 1.4.2, and the public package exfiltrated environment variables. Which of the following BEST prevents a recurrence?",
    stem_es: "Un servidor de build descargó un paquete llamado acme-utils versión 99.0.0 del registro público en lugar del acme-utils 1.4.2 interno, y el paquete público exfiltró variables de entorno. ¿Qué evita MEJOR que vuelva a ocurrir?",
    choices: [
      "Run SAST on the internal acme-utils source code before each release",
      "Use a scoped namespace served only by the private registry and pin versions",
      "Increase the build server's CPU and memory to speed up dependency resolution",
      "Require two reviewers for every pull request in the acme-utils repository"
    ],
    answer: 1,
    rationale: [
      "El código interno no tiene el problema: el fallo está en de qué fuente resuelve el gestor de paquetes.",
      "Es dependency confusion: con un scope o namespace propio que solo sirve el registro privado y versiones fijadas en el lockfile, el gestor nunca preferirá el paquete público con la versión inflada.",
      "Más recursos no cambian la lógica de resolución de dependencias.",
      "Las revisiones protegen el repositorio interno, pero el paquete malicioso llegó del registro público sin pasar por él."
    ],
    explanation: "**Dependency confusion**: mismo nombre que un paquete interno + versión mayor en el registro público. Controles: **scopes/namespaces**, registro privado como única fuente y **pinning** con hashes. Pistas: *version 99.0.0* y *public registry instead of the internal*.",
    ref: T + "#supply-chain",
    tags: ["supply-chain", "dependency-confusion"]
  },
  {
    id: "2.2-11", obj: "2.2", type: "single", diff: 3,
    stem: "A government agency is procuring HSMs for a new PKI. The contract requires validated cryptographic modules, and the procurement team found the same model offered by an unknown reseller at 40% below list price. Which of the following BEST addresses both the compliance requirement and the supply chain risk?",
    stem_es: "Una agencia gubernamental compra HSM para una nueva PKI. El contrato exige módulos criptográficos validados y el equipo de compras encontró el mismo modelo ofrecido por un revendedor desconocido un 40% por debajo del precio de lista. ¿Qué opción aborda MEJOR tanto el requisito de cumplimiento como el riesgo de la cadena de suministro?",
    choices: [
      "Buy a model with an active FIPS 140-3 certificate via an authorized channel, in approved mode",
      "Buy from the low-cost reseller and verify that the HSM firmware version matches the vendor site",
      "Choose any HSM with a Common Criteria EAL7 rating, regardless of the sales channel used",
      "Buy the model with a FIPS 140-2 certificate since it has the longest validation history"
    ],
    answer: 0,
    rationale: [
      "Un certificado FIPS 140-3 activo en el CMVP cubre el requisito de validación (en modo aprobado y con la versión certificada), y comprar por un canal autorizado reduce el riesgo de falsificación.",
      "Que coincida la versión del firmware no prueba que el hardware no esté falsificado o manipulado; un precio anómalo de un revendedor desconocido es una señal de alerta.",
      "Common Criteria es otro esquema y el EAL mide la profundidad de la evaluación; ignorar el canal mantiene el riesgo de falsificación y no responde al requisito de módulos validados.",
      "Los certificados FIPS 140-2 pasaron a la Historical List en septiembre de 2026: para compras nuevas se buscan certificados 140-3 activos."
    ],
    explanation: "**Hardware assurance** = validación (**FIPS 140-3**, CMVP) + **supply chain** (canal autorizado, cadena de custodia). Pistas: *validated cryptographic modules* + *unknown reseller at 40% below list price* (riesgo de **counterfeit**).",
    ref: T + "#hardware-assurance",
    tags: ["hardware-assurance", "fips-140-3", "counterfeit"]
  },
  {
    id: "2.2-12", obj: "2.2", type: "multi", diff: 2,
    stem: "A hospital's laboratory system runs on an operating system that reaches end of support in three months. The application vendor will not certify the newer OS until next year, and the system must stay in production. Which of the following should the security architect recommend?",
    stem_es: "El sistema de laboratorio de un hospital funciona sobre un sistema operativo que llega al fin de soporte en tres meses. El fabricante de la aplicación no certificará la nueva versión del SO hasta el año que viene y el sistema debe seguir en producción. ¿Qué debería recomendar el arquitecto de seguridad?",
    choices: [
      "Accept the risk indefinitely because the system is behind the perimeter firewall",
      "Purchase extended security updates as a temporary bridge with a dated migration plan",
      "Upgrade the OS immediately even though the vendor has not certified it",
      "Isolate the system in a restricted segment with allowlist rules and extra monitoring",
      "Disable automatic updates so that the OS stays identical to the certified build"
    ],
    answer: [1, 3],
    rationale: [
      "La aceptación del riesgo debe ser formal y temporal, con controles; estar detrás del firewall no protege frente al movimiento lateral.",
      "El soporte extendido (ESU) mantiene los parches de seguridad durante un tiempo limitado mientras se ejecuta una migración con fecha.",
      "Actualizar sin la certificación del fabricante puede romper el sistema o invalidar el soporte en un entorno clínico.",
      "Segmentar con allowlist y vigilar más reduce la exposición del sistema que no se puede actualizar: control compensatorio clásico.",
      "Desactivar actualizaciones deja el sistema aún más expuesto; el problema es la falta de parches, no su exceso."
    ],
    explanation: "Ante un **EOL** sin migración posible: **ESU** como puente + **aislamiento y compensating controls** + plan de migración con fecha. Pistas: *end of support in three months*, *will not certify*, *must stay in production*.",
    ref: T + "#eol",
    tags: ["eol", "compensating-control"]
  },
  {
    id: "2.2-13", obj: "2.2", type: "multi", diff: 2,
    stem: "A cross-site scripting flaw that was fixed last year reappeared in production after a refactoring. The pipeline's SAST tool did not flag it because the vulnerable pattern uses an internal templating helper. Which of the following actions BEST reflect continuous improvement of the pipeline?",
    stem_es: "Un fallo de cross-site scripting corregido el año pasado reapareció en producción tras una refactorización. El SAST del pipeline no lo detectó porque el patrón vulnerable usa una función interna de plantillas. ¿Qué acciones reflejan MEJOR la mejora continua del pipeline?",
    choices: [
      "Add a regression test that reproduces the original XSS and runs on every build",
      "Move SAST from pull requests to a quarterly manual code review",
      "Disable the SAST tool because it produced a false negative",
      "Require three approvers for every pull request in the repository",
      "Write a custom SAST rule for the templating helper and update the coding standard"
    ],
    answer: [0, 4],
    rationale: [
      "Cada vulnerabilidad corregida debe dejar un test de regresión que la reproduzca: si vuelve, el build falla.",
      "Pasar a revisiones trimestrales retrasa la detección: es lo contrario de shift left.",
      "Un falso negativo se corrige mejorando la regla, no eliminando el control.",
      "Más aprobadores no garantiza que alguien reconozca el patrón; añade fricción sin atacar la causa.",
      "Convertir la lección en una regla SAST personalizada y en el estándar de codificación cierra el hueco para todo el código futuro."
    ],
    explanation: "**Continuous improvement**: cada incidente se convierte en controles automáticos (**regression test**, regla SAST, **coding standard**). Pistas: *reappeared* (regresión) y *SAST did not flag it* (ajustar la herramienta).",
    ref: T + "#mejora-continua",
    tags: ["cicd", "regression", "continuous-improvement"]
  },
  {
    id: "2.2-14", obj: "2.2", type: "order", diff: 2,
    stem: "A DevSecOps team is designing the security gates for a new pipeline. Place the following activities in the order they should occur, from the earliest to the latest.",
    stem_es: "Un equipo DevSecOps diseña los gates de seguridad de un nuevo pipeline. Ordena las siguientes actividades de la más temprana a la más tardía.",
    items: [
      "Pre-commit hooks run the linter and a secrets scan",
      "The pull request triggers SAST and SCA as required status checks",
      "After merge, the artifact is built, signed and given provenance",
      "DAST and IAST run against the staging deployment",
      "A canary release receives a small share of production traffic",
      "RASP and monitoring protect the production workload"
    ],
    explanation: "Del control más barato y temprano al más tardío (*shift left*): lint y secretos en el commit; SAST y SCA como checks obligatorios de la pull request; firma y provenance del artefacto antes de desplegar; DAST e IAST necesitan la aplicación en ejecución (staging); el canary expone una fracción de producción; RASP y la monitorización protegen en producción.",
    ref: T + "#cicd",
    tags: ["cicd", "pipeline", "gates"]
  },
  {
    id: "2.2-15", obj: "2.2", type: "match", diff: 1,
    stem: "Match each software assurance technique with its BEST description.",
    stem_es: "Relaciona cada técnica de software assurance con su MEJOR descripción.",
    pairs: [
      ["SAST", "Analyzes source code without executing it, tracing input from sources to sinks"],
      ["DAST", "Sends malicious requests to the running application from the outside"],
      ["IAST", "Instruments the application during functional tests to confirm vulnerable data flows"],
      ["RASP", "Runs inside the production runtime and blocks attacks as they happen"],
      ["SCA", "Inventories third-party dependencies and matches them against known vulnerabilities"],
      ["Formal methods", "Mathematically proves that a design satisfies its security properties"]
    ],
    extra: ["Randomly mutates inputs to crash the program and expose memory errors"],
    explanation: "Distingue por **qué miran** y **cuándo**: SAST (código, sin ejecutar), DAST (app en marcha, desde fuera), IAST (desde dentro, en pruebas), RASP (desde dentro, en producción, bloquea), SCA (dependencias de terceros) y **formal methods** (demostración matemática). La opción sobrante describe el **fuzzing**.",
    ref: T + "#sast-dast-iast-rasp",
    tags: ["sast", "dast", "iast", "rasp", "sca", "formal-methods"]
  },

  /* =========================================================== 2.3 */
  {
    id: "2.3-01", obj: "2.3", type: "single", diff: 1,
    stem: "A new fleet of Linux web servers is being built from a vendor's default image, which includes FTP, Telnet, a sample application and several unused administrative accounts. Which of the following BEST reduces the servers' attack surface?",
    stem_es: "Se está construyendo una nueva flota de servidores web Linux a partir de la imagen por defecto de un fabricante, que incluye FTP, Telnet, una aplicación de ejemplo y varias cuentas administrativas sin uso. ¿Qué reduce MEJOR la superficie de ataque de los servidores?",
    choices: [
      "Place an IDS on the server VLAN to alert on FTP and Telnet logins",
      "Rename the unused administrative accounts and set complex passwords",
      "Move the servers behind a second firewall from a different vendor",
      "Remove unused services, software and accounts from the base image"
    ],
    answer: 3,
    rationale: [
      "El IDS detecta el uso de servicios inseguros, pero los servicios siguen expuestos: no reduce la superficie.",
      "Renombrar cuentas que no se usan y ponerles contraseñas complejas es peor que eliminarlas: siguen siendo una puerta.",
      "Otro firewall añade una capa (defense in depth), pero no elimina lo que sobra en los servidores.",
      "Least functionality: lo que no existe no se puede atacar. Eliminarlo de la imagen base lo quita de todos los servidores futuros."
    ],
    explanation: "La **attack surface reduction** empieza por la **least functionality**: eliminar servicios, software y cuentas innecesarios, mejor aún en la **golden image**. Pistas: *default image* con *FTP, Telnet, a sample application, unused accounts*.",
    ref: T + "#attack-surface",
    tags: ["attack-surface", "least-functionality", "hardening"]
  },
  {
    id: "2.3-02", obj: "2.3", type: "single", diff: 2,
    stem: "A vulnerability manager reviews the scan summary below and can remediate only one finding this week.<pre>ID   Asset                  Exposure   CVSS   CISA KEV\nV1   test-db-02 (no data)   internal   9.8    no\nV2   portal-web-01          internet   7.5    yes\nV3   hr-app-03              internal   8.1    no\nV4   print-srv-01           internal   6.5    no</pre>Which finding should be remediated FIRST?",
    stem_es: "Un responsable de vulnerabilidades revisa el resumen de escaneo mostrado y solo puede remediar un hallazgo esta semana. ¿Qué hallazgo debería remediarse PRIMERO?",
    choices: [
      "V1, because it has the highest CVSS base score",
      "V2, because it is actively exploited and exposed to the Internet",
      "V3, because it holds HR data and has a high CVSS score of 8.1",
      "V4, because print servers are frequent targets of lateral movement"
    ],
    answer: 1,
    rationale: [
      "Tiene el CVSS más alto, pero está en un servidor interno de pruebas sin datos y sin explotación conocida: menor riesgo real.",
      "Explotación activa confirmada (KEV) + expuesta a Internet + activo crítico de cara al cliente: es el mayor riesgo para la organización.",
      "Los datos de RR. HH. son sensibles, pero el activo es interno y la vulnerabilidad no consta como explotada.",
      "No hay evidencia de explotación ni de exposición que justifique priorizarlo sobre una vulnerabilidad de KEV expuesta a Internet."
    ],
    explanation: "Priorizar = **severidad × explotación real (KEV/EPSS) × exposición × criticidad del activo**. Pistas: *CISA KEV = yes* + *Exposure = internet*.",
    ref: T + "#vuln-management",
    tags: ["vulnerability-management", "kev", "prioritization"]
  },
  {
    id: "2.3-03", obj: "2.3", type: "single", diff: 2,
    stem: "An organization hardened its Windows servers last year, but an audit found that many servers now have SMBv1 re-enabled and unexpected local administrator accounts. The CISO wants continuous assurance that servers stay aligned with the approved baseline. Which of the following BEST meets this goal?",
    stem_es: "Una organización endureció sus servidores Windows el año pasado, pero una auditoría encontró que muchos tienen ahora SMBv1 reactivado y cuentas de administrador local inesperadas. El CISO quiere garantía continua de que los servidores siguen alineados con la baseline aprobada. ¿Qué cumple MEJOR este objetivo?",
    choices: [
      "Enforce a CIS-based baseline by policy and run scheduled SCAP compliance scans",
      "Repeat the manual hardening project every year using the original checklist",
      "Deploy a WAF in front of the servers to block SMB exploitation attempts",
      "Increase the frequency of non-credentialed vulnerability scans from monthly to weekly"
    ],
    answer: 0,
    rationale: [
      "Una baseline reconocida impuesta por política corrige y previene el drift, y los escaneos SCAP programados verifican el cumplimiento de forma continua.",
      "Un proyecto manual anual deja meses de drift sin detectar.",
      "El WAF protege aplicaciones web; no corrige la configuración de los servidores ni detecta SMBv1 reactivado.",
      "Los escaneos sin credenciales no ven bien la configuración interna (cuentas locales, ajustes del sistema)."
    ],
    explanation: "**Hardening** + **configuration drift**: baseline (CIS/STIG) impuesta por política + escaneo de cumplimiento (**SCAP**) continuo. Pistas: *re-enabled*, *unexpected accounts*, *continuous assurance*, *approved baseline*.",
    ref: T + "#hardening",
    tags: ["hardening", "configuration-drift", "scap"]
  },
  {
    id: "2.3-04", obj: "2.3", type: "single", diff: 2,
    stem: "An online banking portal is protected by a WAF, yet attackers are logging in with valid credentials obtained from breaches at other sites. Which of the following BEST applies defense in depth to this threat?",
    stem_es: "Un portal de banca online está protegido por un WAF, pero los atacantes inician sesión con credenciales válidas obtenidas de brechas en otros sitios. ¿Qué aplica MEJOR la defensa en profundidad frente a esta amenaza?",
    choices: [
      "Raise the WAF paranoia level so that more login requests are blocked",
      "Replace the WAF with a different vendor's WAF that has more signatures",
      "Add MFA for customers and rate limiting on the login API as additional layers",
      "Move the portal's servers to a different VLAN behind the internal firewall"
    ],
    answer: 2,
    rationale: [
      "Unas credenciales válidas no tienen firma de ataque: endurecer el WAF solo aumenta los falsos positivos.",
      "Cambiar de WAF mantiene una sola capa que, por diseño, no distingue a un atacante con credenciales legítimas.",
      "MFA neutraliza las credenciales robadas y el rate limiting frena el credential stuffing: capas independientes y de distinto tipo.",
      "Mover los servidores de VLAN no cambia nada para un atacante que entra por el login público."
    ],
    explanation: "**Defense in depth**: capas **independientes** y de distinto tipo (identidad + limitación) cuando una capa (el WAF) no puede ver la amenaza. Pista: *valid credentials obtained from breaches at other sites* = **credential stuffing**.",
    ref: T + "#defense-in-depth",
    tags: ["defense-in-depth", "mfa", "credential-stuffing"]
  },
  {
    id: "2.3-05", obj: "2.3", type: "single", diff: 3,
    stem: "A factory runs a vendor-certified HMI workstation on an unsupported Windows version. The vendor states that installing agents or patches voids the certification, and the workstation must exchange data only with two PLCs and one historian. Engineers from the vendor need occasional remote support. Which of the following is the BEST approach?",
    stem_es: "Una fábrica tiene una estación HMI certificada por el fabricante sobre una versión de Windows sin soporte. El fabricante indica que instalar agentes o parches anula la certificación, y la estación solo debe intercambiar datos con dos PLC y un historian. Los ingenieros del fabricante necesitan soporte remoto ocasional. ¿Cuál es el MEJOR enfoque?",
    choices: [
      "Isolate it with allowlist ACLs, give vendor access via a PAM jump host and monitor it",
      "Install the latest EDR agent anyway, because better detection outweighs the vendor certification",
      "Expose RDP through the perimeter firewall with MFA for the vendor's engineers",
      "Upgrade to a supported Windows version during the next maintenance window"
    ],
    answer: 0,
    rationale: [
      "Encapsular el legacy: segmento con allowlist (solo los PLC y el historian), acceso del fabricante por jump host/PAM con MFA y grabación, y monitorización del segmento. Controles alrededor, no dentro.",
      "Instalar el agente anula la certificación del fabricante, algo que el escenario prohíbe.",
      "Publicar RDP en el perímetro, aunque sea con MFA, expone a Internet un sistema sin soporte.",
      "Actualizar el sistema operativo también anula la certificación; el escenario exige mantener la estación tal cual."
    ],
    explanation: "**Legacy components**: cuando no se puede tocar el sistema, se aplican **compensating controls** alrededor: **segmentación con allowlist**, **jump host/PAM** para terceros y **monitorización**. Pistas: *voids the certification*, *only with two PLCs and one historian*, *occasional remote support*.",
    ref: T + "#legacy",
    tags: ["legacy", "ot", "compensating-control"]
  },
  {
    id: "2.3-06", obj: "2.3", type: "single", diff: 2,
    stem: "During an investigation, the SOC found that branch-office firewall logs were missing for the hours when the WAN link was down, and events from different sources could not be correlated because their timestamps were inconsistent. Which of the following BEST addresses both issues?",
    stem_es: "Durante una investigación, el SOC descubrió que faltaban los logs de los firewalls de las sucursales durante las horas en que el enlace WAN estuvo caído, y que no podía correlacionar eventos de distintas fuentes porque sus marcas de tiempo eran incoherentes. ¿Qué resuelve MEJOR ambos problemas?",
    choices: [
      "Increase SIEM storage and extend log retention to three years",
      "Send branch logs directly to the SIEM over UDP 514 to reduce overhead",
      "Replace the branch firewalls with models that keep logs locally for 30 days",
      "Deploy local collectors with store-and-forward over TLS and enforce NTP"
    ],
    answer: 3,
    rationale: [
      "Más almacenamiento y retención no recuperan eventos que nunca llegaron ni corrigen las marcas de tiempo.",
      "Syslog por UDP no garantiza la entrega: con el enlace caído, los eventos se pierden igual.",
      "Guardar logs en el firewall ayuda a recuperarlos después, pero no los centraliza ni corrige la sincronización horaria.",
      "Un collector local con búfer en disco reenvía lo pendiente cuando vuelve el enlace (con TLS en el transporte), y NTP en todas las fuentes permite correlacionar."
    ],
    explanation: "Un **centralized logging** fiable = **collectors** cerca de la fuente con **store-and-forward**, transporte cifrado y **NTP**. Pistas: *missing for the hours when the WAN link was down* + *timestamps were inconsistent*.",
    ref: T + "#deteccion",
    tags: ["centralized-logging", "collectors", "ntp"]
  },
  {
    id: "2.3-07", obj: "2.3", type: "single", diff: 2,
    stem: "A SOC receives about 4,000 alerts per day, most of them low fidelity, and analysts missed a true positive that had been sitting in the queue for two days. Which of the following is the BEST way to improve alerting?",
    stem_es: "Un SOC recibe unas 4.000 alertas al día, la mayoría de baja fiabilidad, y los analistas pasaron por alto un verdadero positivo que llevaba dos días en la cola. ¿Cuál es la MEJOR forma de mejorar las alertas?",
    choices: [
      "Hire more analysts so that every alert can be reviewed within the shift",
      "Disable all alerts with a medium or low severity rating across all sources",
      "Tune noisy rules and use correlation and risk-based prioritization",
      "Forward all raw events to the analysts' email so nothing is missed"
    ],
    answer: 2,
    rationale: [
      "Más analistas no arreglan las reglas ruidosas: el volumen y la fatiga siguen creciendo.",
      "Desactivar severidades enteras crea falsos negativos: muchos ataques empiezan con señales de severidad media.",
      "El tuning reduce el ruido, y la correlación y la priorización por riesgo (activo, datos, comportamiento) ponen arriba lo que importa: ataca la alert fatigue.",
      "Mandar los eventos crudos por correo multiplica el ruido."
    ],
    explanation: "La **alert fatigue** se combate con **tuning**, **correlación** y **priorización por riesgo**, no con más volumen ni apagando categorías. Pistas: *4,000 alerts per day*, *low fidelity*, *missed a true positive*.",
    ref: T + "#deteccion",
    tags: ["alerting", "alert-fatigue", "tuning"]
  },
  {
    id: "2.3-08", obj: "2.3", type: "single", diff: 3,
    stem: "A threat hunt found the authentication pattern below, which had gone unnoticed for three weeks. The organization's only network sensors are at the Internet edge.<pre>Time      EventID  LogonType  Account       Source        Target\n02:14:07  4624     3          CORP\\jramos   10.20.4.17    FS-01\n02:14:09  4624     3          CORP\\jramos   10.20.4.17    SQL-02\n02:14:12  4624     3          CORP\\jramos   10.20.4.17    HR-APP-03\n02:14:15  4624     3          CORP\\jramos   10.20.4.17    BACKUP-01</pre>Which of the following would MOST improve detection of this activity?",
    stem_es: "Una búsqueda de amenazas encontró el patrón de autenticación mostrado, que llevaba tres semanas sin detectarse. Los únicos sensores de red de la organización están en el borde de Internet. ¿Qué mejoraría MÁS la detección de esta actividad?",
    choices: [
      "Add a second IDS sensor at the Internet edge with updated signatures",
      "Add east-west taps and send EDR and domain controller logs to the SIEM",
      "Deploy a CDN to absorb traffic before it reaches the corporate network",
      "Increase the retention period of the perimeter firewall logs to two years"
    ],
    answer: 1,
    rationale: [
      "Más sensores en el borde no ven las conexiones entre una estación interna y servidores internos.",
      "El movimiento lateral es tráfico east-west: los taps internos (o un NDR) lo ven en la red, el EDR en los equipos y los logs del controlador de dominio (ráfagas de 4624 tipo 3) en la identidad.",
      "La CDN protege servicios publicados; no tiene relación con el tráfico interno.",
      "Retener más logs del perímetro no aporta visibilidad de lo que nunca pasa por él."
    ],
    explanation: "**Sensor placement**: el **lateral movement** se ve en el tráfico **east-west**, en el **EDR** y en los **logs de autenticación**. Pistas: *4624 Logon Type 3* desde un mismo origen hacia muchos servidores en segundos + *only network sensors are at the Internet edge*.",
    ref: T + "#sensor-placement",
    tags: ["sensor-placement", "lateral-movement", "east-west"]
  },
  {
    id: "2.3-09", obj: "2.3", type: "single", diff: 1,
    stem: "A company is launching a data classification program. Which of the following roles is primarily responsible for assigning the classification level of the customer database?",
    stem_es: "Una empresa lanza un programa de clasificación de datos. ¿Qué rol es el principal responsable de asignar el nivel de clasificación de la base de datos de clientes?",
    choices: [
      "The database administrator who maintains the servers",
      "The security analyst who configures the DLP policies",
      "The external auditor who reviews the controls each year",
      "The data owner in the business unit that uses the data"
    ],
    answer: 3,
    rationale: [
      "El DBA es custodio: implementa los controles que exige la clasificación, pero no la decide.",
      "El analista configura la DLP según la clasificación; no la asigna.",
      "El auditor evalúa si los controles son adecuados; no clasifica los datos.",
      "El data owner (responsable de negocio) conoce el valor y el impacto de los datos y es quien los clasifica."
    ],
    explanation: "El **data owner** clasifica; el **data custodian** (TI) aplica los controles. Pista: *primarily responsible for assigning the classification level*.",
    ref: T + "#clasificacion",
    tags: ["classification", "data-owner"]
  },
  {
    id: "2.3-10", obj: "2.3", type: "single", diff: 2,
    stem: "A cloud team wants DLP scanning, encryption and backup policies to apply automatically according to the sensitivity of each storage bucket. Different teams create many buckets every week. Which of the following tagging strategies is BEST?",
    stem_es: "Un equipo cloud quiere que el escaneo DLP, el cifrado y las políticas de backup se apliquen automáticamente según la sensibilidad de cada bucket. Cada semana distintos equipos crean muchos buckets. ¿Qué estrategia de etiquetado es la MEJOR?",
    choices: [
      "Mandatory data-classification tags enforced by policy at creation time",
      "Optional free-text tags that each team defines according to its needs",
      "Tags that include a sample of the sensitive data stored in each bucket",
      "A quarterly spreadsheet maintained by the security team listing all buckets"
    ],
    answer: 0,
    rationale: [
      "Una taxonomía única con tags obligatorios impuestos al crear el recurso garantiza que cada bucket tenga clasificación y que los controles automáticos puedan actuar.",
      "Los tags libres y opcionales producen valores inconsistentes que los controles automáticos no pueden interpretar.",
      "Nunca se pone información sensible dentro de un tag: los tags los ven muchos y aparecen en facturas y logs.",
      "Una hoja trimestral queda desactualizada en días y no dirige ningún control automático."
    ],
    explanation: "**Tagging strategy**: taxonomía única y **tags obligatorios** impuestos por política al crear el recurso, que alimentan la DLP, el cifrado y el backup. Pistas: *apply automatically* + *different teams create many buckets*.",
    ref: T + "#clasificacion",
    tags: ["tagging", "classification", "cloud"]
  },
  {
    id: "2.3-11", obj: "2.3", type: "single", diff: 2,
    stem: "A network DLP appliance connected to a tap at the Internet edge has not generated any alerts for uploads to personal cloud storage, although an insider was later found to have uploaded customer files over HTTPS. Which of the following is the BEST way to close this gap?",
    stem_es: "Un appliance de DLP de red conectado a un tap en el borde de Internet no ha generado ninguna alerta por subidas a almacenamiento cloud personal, aunque después se descubrió que un empleado subió archivos de clientes por HTTPS. ¿Cuál es la MEJOR forma de cerrar este hueco?",
    choices: [
      "Move the DLP appliance to the WAF that protects the customer portal",
      "Add regular expressions for customer IDs to the existing DLP policy",
      "Enable TLS inspection on the forward proxy and send content to DLP via ICAP",
      "Block all HTTPS traffic to cloud storage providers at the perimeter firewall"
    ],
    answer: 2,
    rationale: [
      "El WAF inspecciona el tráfico entrante hacia el portal, no las subidas salientes de los empleados.",
      "Más reglas no sirven si el contenido viaja cifrado: el appliance del tap solo ve bytes opacos.",
      "La DLP necesita ver el contenido en claro: el forward proxy descifra (con la CA corporativa y exclusiones por privacidad) y entrega el contenido a la DLP por ICAP.",
      "Bloquear todo el almacenamiento cloud rompe usos legítimos (incluidos SaaS corporativos) y no es una política de DLP."
    ],
    explanation: "La DLP de red es ciega ante **TLS** sin **TLS inspection**; la colocación correcta para la salida web es el **forward proxy** con **ICAP** (o la DLP de endpoint). Pistas: *tap at the Internet edge* + *over HTTPS* + *not generated any alerts*.",
    ref: T + "#dlp",
    tags: ["dlp", "tls-inspection", "icap"]
  },
  {
    id: "2.3-12", obj: "2.3", type: "single", diff: 1,
    stem: "Before deploying DLP blocking policies, a retailer must determine where cardholder data is stored across file shares, databases and cloud storage, because no current inventory exists. Which of the following should the retailer do FIRST?",
    stem_es: "Antes de desplegar políticas de bloqueo DLP, un comercio debe determinar dónde se almacenan datos de tarjetas en recursos compartidos, bases de datos y almacenamiento cloud, porque no existe un inventario actual. ¿Qué debería hacer PRIMERO?",
    choices: [
      "Enable endpoint DLP in blocking mode on every workstation",
      "Run DLP data discovery scans across the data repositories",
      "Encrypt all file shares and databases with a single key",
      "Configure the email gateway to block messages with card numbers"
    ],
    answer: 1,
    rationale: [
      "Bloquear en los endpoints sin saber dónde están los datos ni haber ajustado las políticas genera falsos positivos e interrupciones.",
      "Data discovery (DLP en reposo) localiza y clasifica los datos sensibles: es el punto de partida para todo lo demás.",
      "Cifrar todo con una sola clave sin inventario no dice dónde están los datos y concentra el riesgo en una clave.",
      "Bloquear en el correo protege un canal de salida, pero no responde a la pregunta de dónde están almacenados los datos."
    ],
    explanation: "Sin inventario, primero **data discovery** (DLP **at rest**); después, clasificación y políticas. Pistas: *determine where cardholder data is stored* + *no current inventory* + *FIRST*.",
    ref: T + "#dlp",
    tags: ["dlp", "data-discovery"]
  },
  {
    id: "2.3-13", obj: "2.3", type: "multi", diff: 2,
    stem: "A company connects its data center to a cloud provider through a dedicated private link and assumes the traffic is encrypted because it does not traverse the Internet. On-premises users authenticate against the local directory, while cloud administrators use separate local cloud accounts. Which of the following should the security architect recommend?",
    stem_es: "Una empresa conecta su data center con un proveedor cloud mediante un enlace privado dedicado y asume que el tráfico está cifrado porque no atraviesa Internet. Los usuarios on-premises se autentican contra el directorio local, mientras que los administradores cloud usan cuentas locales separadas en la nube. ¿Qué debería recomendar el arquitecto de seguridad?",
    choices: [
      "Run IPsec or MACsec over the private link to encrypt the traffic",
      "Replace the private link with a public Internet connection to reduce costs",
      "Keep separate cloud accounts so that a directory breach cannot affect the cloud",
      "Federate cloud access with the corporate IdP and apply the same MFA policies",
      "Disable logging in the cloud environment to avoid duplicating on-premises logs"
    ],
    answer: [0, 3],
    rationale: [
      "Un enlace dedicado es privado, no cifrado: AWS, por ejemplo, documenta que Direct Connect no cifra el tráfico por defecto. IPsec o MACsec añaden la confidencialidad.",
      "Pasar a Internet público no resuelve el cifrado y aumenta la exposición.",
      "Las cuentas locales separadas duplican identidades, complican las bajas y suelen tener controles más débiles.",
      "Un IdP federado único con las mismas políticas de MFA y acceso condicional elimina la inconsistencia de identidades entre ambos entornos.",
      "Los logs del cloud son imprescindibles: deben centralizarse en el mismo SIEM, no desactivarse."
    ],
    explanation: "En **hybrid infrastructures**, «privado» no significa «cifrado» (**IPsec/MACsec** sobre el enlace) y la identidad debe ser **federada** con políticas consistentes. Pistas: *assumes the traffic is encrypted* + *separate local cloud accounts*.",
    ref: T + "#hibrida",
    tags: ["hybrid", "encryption", "federation"]
  },
  {
    id: "2.3-14", obj: "2.3", type: "multi", diff: 3,
    stem: "A hospital is onboarding a vendor that will support its imaging servers remotely and integrate a SaaS scheduling application with staff mailboxes through OAuth and webhooks. Which of the following controls should the architect require?",
    stem_es: "Un hospital incorpora a un proveedor que dará soporte remoto a sus servidores de imagen e integrará una aplicación SaaS de citas con los buzones del personal mediante OAuth y webhooks. ¿Qué controles debería exigir el arquitecto?",
    choices: [
      "A permanent site-to-site VPN that gives the vendor access to the whole network",
      "Vendor access through PAM with just-in-time approval and session recording",
      "OAuth consent limited to the minimum scopes, with revocable tokens",
      "A shared administrator account for all vendor engineers to simplify auditing",
      "Verification of the HMAC signature on every incoming webhook request",
      "Full mailbox access for the SaaS app so that it never fails to read invitations"
    ],
    answer: [1, 2, 4],
    rationale: [
      "Una VPN plana y permanente a toda la red es exactamente como un proveedor comprometido se convierte en la brecha (caso Target, 2013).",
      "PAM con JIT y grabación da acceso solo cuando hace falta, solo a lo necesario y con trazabilidad.",
      "Los scopes mínimos limitan lo que la app puede hacer y los tokens revocables permiten cortar la integración si el proveedor se compromete.",
      "Una cuenta compartida elimina la responsabilidad individual: es lo contrario de facilitar la auditoría.",
      "Verificar la firma HMAC garantiza que el webhook viene del proveedor y no se ha alterado: la entrada del socio se trata como no confiable.",
      "El acceso completo al buzón viola el mínimo privilegio y amplía el impacto de un compromiso del SaaS."
    ],
    explanation: "**Third-party integrations**: acceso de proveedores con **PAM + JIT + grabación de sesión**, OAuth con **least-privilege scopes** y tokens **revocables**, y webhooks con **firma verificada**. Pistas: *support remotely*, *OAuth*, *webhooks*.",
    ref: T + "#terceros",
    tags: ["third-party", "pam", "oauth", "webhooks"]
  },
  {
    id: "2.3-15", obj: "2.3", type: "match", diff: 2,
    stem: "Match each control effectiveness activity or metric with what it BEST demonstrates.",
    stem_es: "Relaciona cada actividad o métrica de efectividad de los controles con lo que MEJOR demuestra.",
    pairs: [
      ["Purple team exercise", "Whether specific attacker techniques are detected and blocked"],
      ["Configuration compliance scan (SCAP)", "How far systems have drifted from the hardened baseline"],
      ["Mean time to remediate critical vulnerabilities", "How quickly the vulnerability management process closes risk"],
      ["Percentage of assets with a reporting EDR agent", "How much of the environment the endpoint control covers"],
      ["Control design review", "Whether a control, as designed, addresses the identified risk"]
    ],
    extra: ["How many alerts the SIEM generated last month"],
    explanation: "La efectividad se prueba con evidencia ligada al riesgo: el **purple team** prueba la detección real de técnicas; el **escaneo de cumplimiento** mide el drift; el **MTTR** de las críticas mide la velocidad del proceso; la **cobertura** del EDR mide su alcance; la **revisión de diseño** verifica que el control cubre el riesgo. El número de alertas es una *vanity metric*.",
    ref: T + "#efectividad",
    tags: ["control-effectiveness", "metrics", "assessments"]
  }
];
