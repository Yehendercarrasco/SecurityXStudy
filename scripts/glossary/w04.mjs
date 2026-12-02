// scripts/glossary/w04.mjs — Semana 04: Resilient systems (2.1), secure SDLC (2.2), secure architecture controls (2.3)
export default [
  {
    en: "Fail-open",
    es: "Fallo abierto",
    def: "Si el control falla, el tráfico sigue pasando sin inspección. Prioriza la disponibilidad y la safety (hospitales, OT).",
    ex: "The IPS on the clinical network must **fail open** so that patient monitoring is never interrupted."
  },
  {
    en: "Fail-closed",
    es: "Fallo cerrado",
    def: "Si el control falla, el tráfico se detiene. Prioriza la confidencialidad; exige HA para no convertir el fallo en caída.",
    ex: "No uninspected traffic may reach the CDE, so the inline sensor is configured to **fail closed**."
  },
  {
    en: "Single point of failure (SPOF)",
    es: "Punto único de fallo",
    def: "Componente cuya caída tumba todo el servicio. Todo lo inline es un SPOF potencial salvo que se duplique.",
    ex: "Deploying a single WAF inline introduced a **single point of failure** for the portal."
  },
  {
    en: "Stateful firewall",
    es: "Firewall con estado",
    def: "Registra cada conexión en una state table y solo acepta respuestas de conexiones que vio iniciarse.",
    ex: "Replace the router ACLs with a **stateful firewall** so that return traffic is tracked automatically."
  },
  {
    en: "Next-generation firewall (NGFW)",
    es: "Firewall de nueva generación",
    def: "Firewall stateful que además identifica aplicaciones y usuarios, descifra TLS e integra IPS y filtrado de URL.",
    ex: "The architect recommends an **NGFW** to block the file-sharing application regardless of the port it uses."
  },
  {
    en: "Implicit deny",
    es: "Denegación implícita",
    def: "Regla final de toda política: lo que no está permitido explícitamente se bloquea (default deny).",
    ex: "The rule base should end with an **implicit deny** so that forgotten services are not exposed."
  },
  {
    en: "Intrusion detection system (IDS)",
    es: "Sistema de detección de intrusiones",
    def: "Analiza una copia del tráfico (tap o SPAN) y genera alertas; no añade latencia ni puede bloquear en línea.",
    ex: "Deploy a passive **IDS** fed by a network tap to monitor the segment without adding latency."
  },
  {
    en: "Intrusion prevention system (IPS)",
    es: "Sistema de prevención de intrusiones",
    def: "Sensor inline que decide pasar o descartar cada paquete; añade latencia y debe tener un fail mode definido.",
    ex: "The **IPS** must be deployed **inline** to actively block exploit attempts against the DMZ."
  },
  {
    en: "Network tap",
    es: "TAP de red (derivador)",
    def: "Hardware insertado en un enlace que copia todo el tráfico, incluidas tramas con errores, hacia una herramienta.",
    ex: "Because the SPAN port drops packets at peak hours, **install a network tap** on the core uplink."
  },
  {
    en: "SPAN port (port mirroring)",
    es: "Puerto espejo",
    def: "Función del switch que copia el tráfico de puertos o VLANs a otro puerto; puede descartar copias bajo carga.",
    ex: "The analyst **configured a SPAN port** to mirror the VLAN to the troubleshooting laptop."
  },
  {
    en: "Forward proxy / secure web gateway (SWG)",
    es: "Proxy de salida / pasarela web segura",
    def: "Intermediario que actúa en nombre de los clientes: filtra, inspecciona y registra su tráfico de salida.",
    ex: "Route all user web traffic through a **forward proxy** with URL filtering and TLS inspection."
  },
  {
    en: "Reverse proxy",
    es: "Proxy inverso",
    def: "Intermediario que actúa en nombre de los servidores: termina TLS, oculta el backend y reparte las peticiones.",
    ex: "Place a **reverse proxy** in the DMZ to **terminate TLS** and hide the internal application servers."
  },
  {
    en: "TLS inspection",
    es: "Inspección TLS",
    def: "Descifrar, inspeccionar y volver a cifrar el tráfico con certificados de una CA corporativa; falla con certificate pinning.",
    ex: "Network DLP cannot see the uploads unless **TLS inspection** is enabled on the proxy."
  },
  {
    en: "Web application firewall (WAF)",
    es: "Firewall de aplicaciones web",
    def: "Proxy especializado en HTTP que bloquea ataques de capa 7 (inyección, XSS) con reglas positivas o negativas.",
    ex: "A **WAF** in blocking mode mitigates SQL injection attempts against the legacy portal."
  },
  {
    en: "Virtual patching",
    es: "Parcheo virtual",
    def: "Bloquear la explotación de una vulnerabilidad conocida con una regla (WAF/IPS) mientras llega el arreglo real.",
    ex: "Until the vendor releases a fix, **apply a virtual patch** on the WAF."
  },
  {
    en: "API gateway",
    es: "Pasarela de APIs",
    def: "Punto único de entrada a las APIs: valida tokens, aplica cuotas y validación de esquema, enruta y registra.",
    ex: "An **API gateway** can **enforce rate limiting** and validate OAuth tokens for all microservices."
  },
  {
    en: "Rate limiting",
    es: "Limitación de tasa",
    def: "Limitar las peticiones por cliente en un intervalo; al superarlo se responde HTTP 429 Too Many Requests.",
    ex: "**Implement rate limiting** per API key to stop the partner from scraping the catalog."
  },
  {
    en: "Content delivery network (CDN)",
    es: "Red de distribución de contenido",
    def: "Red de servidores edge que cachean contenido cerca del usuario, terminan TLS y absorben DDoS.",
    ex: "Attackers bypassed the **CDN**, so the origin must only accept connections from the CDN's ranges."
  },
  {
    en: "Split tunnel",
    es: "Túnel dividido",
    def: "VPN en la que solo el tráfico corporativo va por el túnel; el resto sale directo sin pasar por los controles.",
    ex: "Disable **split tunneling** so that remote users' web traffic is inspected by corporate controls."
  },
  {
    en: "Network access control (NAC)",
    es: "Control de acceso a la red",
    def: "Decide si un dispositivo se conecta, a qué segmento y con qué permisos, según identidad y postura (802.1X).",
    ex: "**NAC** should place non-compliant laptops in a remediation VLAN."
  },
  {
    en: "Posture assessment",
    es: "Evaluación de postura",
    def: "Comprobación del estado del equipo (parches, antivirus, cifrado) antes o después de darle acceso.",
    ex: "The NAC **performs a posture assessment** before granting access to the corporate VLAN."
  },
  {
    en: "MAC Authentication Bypass (MAB)",
    es: "Autenticación por MAC",
    def: "Alternativa para dispositivos sin supplicant 802.1X: se autorizan por su MAC (falsificable), con profiling y segmento restringido.",
    ex: "Printers that do not support 802.1X are authorized with **MAB** into a restricted VLAN."
  },
  {
    en: "Credentialed scan",
    es: "Escaneo con credenciales",
    def: "Escaneo de vulnerabilidades que inicia sesión en el host para leer parches y configuración reales.",
    ex: "**Run credentialed scans** to reduce false positives and detect missing patches."
  },
  {
    en: "Collector",
    es: "Colector",
    def: "Componente que recibe logs y flujos, los normaliza, los almacena temporalmente y los reenvía al SIEM.",
    ex: "Deploy a local **collector** with store-and-forward buffering at each branch office."
  },
  {
    en: "Load balancer",
    es: "Balanceador de carga",
    def: "Reparte peticiones entre nodos iguales tras una VIP; L4 por IP y puerto, L7 por URL, cabeceras y cookies.",
    ex: "A **layer 7 load balancer** can route /api requests to a different server pool."
  },
  {
    en: "Health check",
    es: "Comprobación de salud",
    def: "Sondeo periódico (p. ej., GET /healthz esperando 200) que saca de la rotación a los nodos que fallan.",
    ex: "Configure an HTTP **health check** so that nodes returning 500 errors are removed from the pool."
  },
  {
    en: "Session persistence (sticky sessions)",
    es: "Persistencia de sesión",
    def: "Enviar siempre al mismo cliente al mismo nodo; si ese nodo cae, la sesión se pierde. Mejor: sesión compartida.",
    ex: "Instead of **sticky sessions**, store session state in a shared cache."
  },
  {
    en: "Recovery time objective (RTO)",
    es: "Objetivo de tiempo de recuperación",
    def: "Tiempo máximo aceptable para restaurar un proceso tras una interrupción; lo fija el BIA.",
    ex: "The design must **meet an RTO** of 30 minutes for the patient portal."
  },
  {
    en: "Recovery point objective (RPO)",
    es: "Objetivo de punto de recuperación",
    def: "Pérdida de datos máxima aceptable, medida en tiempo; determina la frecuencia de copia o el tipo de replicación.",
    ex: "An **RPO of zero** requires synchronous replication between nearby sites."
  },
  {
    en: "Immutable backup",
    es: "Copia de seguridad inmutable",
    def: "Copia que no puede modificarse ni borrarse durante su retención; permite volver a antes de un ransomware.",
    ex: "Ransomware encrypted the replicas, so recovery relied on **immutable backups**."
  },
  {
    en: "Horizontal scaling (scale out)",
    es: "Escalado horizontal",
    def: "Añadir nodos iguales tras un load balancer; da capacidad y resiliencia, pero exige aplicaciones stateless.",
    ex: "**Scale out** the stateless web tier with an autoscaling group."
  },
  {
    en: "Vertical scaling (scale up)",
    es: "Escalado vertical",
    def: "Dar más CPU y memoria a una misma máquina; sencillo, con techo físico y sin eliminar el SPOF.",
    ex: "**Scaling up** the database server adds capacity but does not remove the single point of failure."
  },
  {
    en: "Non-persistent environment",
    es: "Entorno no persistente",
    def: "Sistema que vuelve a un estado conocido en cada reinicio o sesión (VDI no persistente, contenedores).",
    ex: "Use **non-persistent** virtual desktops that **revert to a known-good state** at logoff."
  },
  {
    en: "Golden image",
    es: "Imagen dorada",
    def: "Imagen base endurecida y aprobada desde la que se despliegan sistemas; se parchea la imagen y se redespliega.",
    ex: "Rebuild the instances from an updated **golden image** instead of patching them in place."
  },
  {
    en: "Data sovereignty",
    es: "Soberanía de los datos",
    def: "Los datos quedan sujetos a las leyes del país donde se almacenan o procesan; condiciona regiones, réplicas y claves.",
    ex: "Due to **data sovereignty** requirements, backups must remain in EU regions."
  },
  {
    en: "Interoperability",
    es: "Interoperabilidad",
    def: "Capacidad de componentes de distintos fabricantes o entornos de funcionar juntos, apoyada en estándares abiertos.",
    ex: "Using open standards such as SAML and syslog improves **interoperability** between the merged companies."
  },
  {
    en: "Non-functional requirement",
    es: "Requisito no funcional",
    def: "Describe cómo de bien funciona el sistema (rendimiento, disponibilidad, cifrado en tránsito), no qué hace.",
    ex: "\"All data in transit shall use TLS 1.2 or later\" is a **non-functional requirement**."
  },
  {
    en: "Static application security testing (SAST)",
    es: "Pruebas estáticas de seguridad",
    def: "Análisis del código fuente sin ejecutarlo (taint analysis source → sink); temprano, pero con muchos falsos positivos.",
    ex: "**Integrate SAST** into pull requests to **shift security left**."
  },
  {
    en: "Dynamic application security testing (DAST)",
    es: "Pruebas dinámicas de seguridad",
    def: "Ataca la aplicación en ejecución desde fuera (black-box); no necesita el código ni señala la línea.",
    ex: "The vendor will not share the source code, so **run a DAST scan** against staging."
  },
  {
    en: "Interactive application security testing (IAST)",
    es: "Pruebas interactivas de seguridad",
    def: "Un agente instrumenta la app durante las pruebas y confirma flujos vulnerables con la petición y la línea.",
    ex: "**IAST** reduces false positives by observing the code while QA runs functional tests."
  },
  {
    en: "Runtime application self-protection (RASP)",
    es: "Autoprotección de la aplicación en ejecución",
    def: "Agente dentro de la app en producción que detecta y bloquea ataques con el contexto del runtime.",
    ex: "**RASP** blocked the query because user input changed the structure of the SQL statement."
  },
  {
    en: "Software composition analysis (SCA)",
    es: "Análisis de composición de software",
    def: "Inventaría dependencias directas y transitivas y las cruza con bases de vulnerabilidades y licencias.",
    ex: "**SCA** flagged a vulnerable transitive dependency in the build."
  },
  {
    en: "Software bill of materials (SBOM)",
    es: "Lista de materiales de software",
    def: "Inventario estándar (SPDX o CycloneDX) de los componentes de un software, con versión e identificadores.",
    ex: "When the new CVE was published, the team **queried the SBOM** to find affected products."
  },
  {
    en: "Vulnerability Exploitability eXchange (VEX)",
    es: "Declaración de explotabilidad",
    def: "Documento que indica si un producto está afectado por una CVE: not_affected (con justificación), affected, fixed o under_investigation.",
    ex: "The vendor's **VEX** statement marks the product as not_affected: vulnerable_code_not_in_execute_path."
  },
  {
    en: "Formal methods",
    es: "Métodos formales",
    def: "Especificación matemática y demostración (model checking, theorem proving) de que un sistema cumple sus propiedades.",
    ex: "**Formal methods** were used to **prove** that the key never leaves the module."
  },
  {
    en: "Branch protection",
    es: "Protección de ramas",
    def: "Reglas del repositorio que exigen revisiones, checks superados y commits firmados antes de fusionar, sin excepciones.",
    ex: "**Enable branch protection** to require reviews and passing status checks before merging to main."
  },
  {
    en: "Canary release",
    es: "Despliegue canario",
    def: "Publicar la versión nueva para una pequeña parte del tráfico real y revertir automáticamente si empeoran las métricas.",
    ex: "A **canary release** to 5% of users limited the impact of the faulty build."
  },
  {
    en: "Regression testing",
    es: "Pruebas de regresión",
    def: "Volver a ejecutar las pruebas para asegurar que un cambio no rompe nada ni reintroduce fallos corregidos.",
    ex: "Add the exploit to the **regression test** suite so the vulnerability is not reintroduced."
  },
  {
    en: "Dependency confusion",
    es: "Confusión de dependencias",
    def: "Ataque que publica en un registro público un paquete con el nombre de uno interno y versión mayor.",
    ex: "Using scoped packages and a private registry prevents **dependency confusion**."
  },
  {
    en: "FIPS 140-3",
    es: "FIPS 140-3",
    def: "Estándar de NIST para módulos criptográficos, validado por el CMVP en 4 niveles de seguridad.",
    ex: "The contract requires HSMs **validated to FIPS 140-3**, operated in approved mode."
  },
  {
    en: "Common Criteria (EAL)",
    es: "Criterios Comunes",
    def: "Esquema ISO/IEC 15408 de evaluación de productos contra un Security Target o Protection Profile; el EAL mide la profundidad de la evaluación.",
    ex: "The firewall is **Common Criteria certified** against the relevant protection profile."
  },
  {
    en: "End of life (EOL)",
    es: "Fin de vida",
    def: "Fase en la que el fabricante deja de dar soporte y parches; exige migrar, soporte extendido o controles compensatorios.",
    ex: "The OS reaches **end of life** next quarter, so the team purchased extended security updates."
  },
  {
    en: "Attack surface",
    es: "Superficie de ataque",
    def: "Todos los puntos por los que un atacante puede interactuar con los sistemas: puertos, servicios, APIs, cuentas.",
    ex: "Disabling unused services **reduces the attack surface** of the new servers."
  },
  {
    en: "Hardening",
    es: "Bastionado",
    def: "Configurar un sistema para minimizar su exposición partiendo de una baseline (CIS Benchmarks, STIGs).",
    ex: "**Harden** the servers using the CIS Benchmark and monitor for configuration drift."
  },
  {
    en: "Defense in depth",
    es: "Defensa en profundidad",
    def: "Capas independientes de controles de distinto tipo para que el fallo de una no exponga el activo.",
    ex: "Adding MFA behind the WAF is an example of **defense in depth**."
  },
  {
    en: "Compensating control",
    es: "Control compensatorio",
    def: "Control alternativo que reduce el riesgo cuando el control principal (p. ej., parchear) no es viable.",
    ex: "Network isolation is a **compensating control** for the unpatchable legacy workstation."
  },
  {
    en: "Sensor placement",
    es: "Ubicación de sensores",
    def: "Decidir dónde ver: borde, enlaces east-west, endpoints e identidad; determina qué ataques se pueden detectar.",
    ex: "Poor **sensor placement** allowed lateral movement to go undetected for weeks."
  },
  {
    en: "Data discovery",
    es: "Descubrimiento de datos",
    def: "Escaneo de repositorios (file servers, bases de datos, nube) para localizar y clasificar datos sensibles.",
    ex: "Run **data discovery** first, because nobody knows where the cardholder data is stored."
  },
  {
    en: "Exact data match (EDM)",
    es: "Coincidencia exacta de datos",
    def: "Técnica DLP que compara contra hashes de valores reales de tus bases de datos: muy pocos falsos positivos.",
    ex: "Switch to **EDM** to stop false positives on random 16-digit numbers."
  },
  {
    en: "Control effectiveness",
    es: "Efectividad de los controles",
    def: "Evidencia de que un control está bien diseñado y opera como se espera, medida con assessments, escaneos y métricas.",
    ex: "A purple team exercise **validated the effectiveness** of the new detection controls."
  }
];
