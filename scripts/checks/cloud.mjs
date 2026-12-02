// Preguntas de repaso del modulo "Cloud+ expres" (semana 00).
const R = "semana-00-nivelacion/teoria-cloud-plus.html";
const D = "Cloud+";

export default [
  {
    id: "cloud-01", type: "single", diff: 1, domain: D, ref: R + "#cl-modelos",
    stem: "A company moves its internal web application from VMs it manages to a managed application platform. The security team wants to know which task the company no longer performs. Which of the following is it?",
    stem_es: "Una empresa mueve su aplicación web interna de VMs que gestiona a una plataforma de aplicaciones gestionada. El equipo de seguridad quiere saber qué tarea deja de realizar. ¿Cuál es?",
    choices: ["Patching the underlying operating system", "Managing user access to the application", "Classifying the data the application stores", "Reviewing the application code for flaws"],
    answer: 0,
    rationale: [
      "En PaaS el proveedor mantiene y parchea el sistema operativo y el runtime.",
      "Las identidades y accesos son siempre responsabilidad del cliente, sea cual sea el modelo.",
      "La clasificación y protección de los datos sigue siendo del cliente.",
      "El código de la aplicación lo escribe y lo revisa el cliente también en PaaS."
    ],
    explanation: "En **PaaS** el proveedor se queda con el SO y el runtime; el cliente conserva **código, configuración, identidades y datos**. Pista: *managed platform*."
  },
  {
    id: "cloud-02", type: "single", diff: 2, domain: D, ref: R + "#cl-modelos",
    stem: "A regulated firm must keep customer records in its own datacenter but wants to use a public provider for seasonal compute peaks, and it wants to avoid dependence on a single provider's proprietary services. Which of the following approaches BEST fits?",
    stem_es: "Una firma regulada debe mantener los registros de clientes en su propio datacenter, pero quiere usar un proveedor público para picos estacionales y evitar depender de servicios propietarios de un solo proveedor. ¿Qué enfoque encaja MEJOR?",
    choices: ["A single public cloud using only SaaS applications", "A hybrid cloud using portable containers", "A community cloud shared with unrelated companies", "A private cloud with no connection to any provider"],
    answer: 1,
    rationale: [
      "Un único proveedor SaaS no mantiene los datos on-premises y aumenta el lock-in.",
      "Hybrid permite datos on-premises y *cloud bursting*; los contenedores y estándares abiertos reducen el vendor lock-in.",
      "Una community cloud es para organizaciones con requisitos comunes, no resuelve el pico ni el lock-in.",
      "Sin conexión a ningún proveedor no hay capacidad elástica para los picos."
    ],
    explanation: "*Keep data on-premises* + *peaks* = **hybrid** con **bursting**; *avoid dependence* = portabilidad (contenedores, estándares abiertos)."
  },
  {
    id: "cloud-03", type: "single", diff: 1, domain: D, ref: R + "#cl-virtualizacion",
    stem: "A systems engineer installs a hypervisor that runs directly on the server hardware with no host operating system underneath, to host production virtual machines. Which of the following describes this hypervisor?",
    stem_es: "Un ingeniero de sistemas instala un hipervisor que corre directamente sobre el hardware del servidor, sin sistema operativo anfitrión, para alojar VMs de producción. ¿Cómo se describe este hipervisor?",
    choices: ["Type 2 (hosted)", "Type 1 (bare-metal)", "A container runtime", "A virtual machine snapshot"],
    answer: 1,
    rationale: [
      "El tipo 2 se ejecuta como aplicación sobre un SO anfitrión, justo lo que el escenario descarta.",
      "El tipo 1 o *bare-metal* corre directamente sobre el hardware; es el usado en datacenters y nubes.",
      "Un container runtime comparte el kernel del host y no virtualiza hardware.",
      "Un snapshot es una copia puntual del estado de una VM; no es un hipervisor."
    ],
    explanation: "*Directly on the hardware* = **Type 1 (bare-metal)**. Type 2 = *hosted*, sobre un SO."
  },
  {
    id: "cloud-04", type: "single", diff: 2, domain: D, ref: R + "#cl-virtualizacion",
    stem: "A security architect must run workloads from two business units that distrust each other on the same physical hosts. Strong isolation is the top priority, and fast startup is secondary. Which of the following is the BEST choice?",
    stem_es: "Un arquitecto de seguridad debe ejecutar cargas de dos unidades de negocio que desconfían entre sí en los mismos hosts físicos. Lo prioritario es un aislamiento fuerte; el arranque rápido es secundario. ¿Cuál es la MEJOR opción?",
    choices: ["Containers sharing the host kernel in one namespace", "Containers running in privileged mode for flexibility", "Separate virtual machines, one set per business unit", "A single VM with both workloads in different folders"],
    answer: 2,
    rationale: [
      "Los contenedores comparten kernel; un mismo namespace da aislamiento aún menor.",
      "El modo privilegiado debilita el aislamiento: es lo contrario de lo pedido.",
      "Las VMs aíslan con hardware virtual y un kernel propio por carga: mayor aislamiento que los contenedores.",
      "Una sola VM no separa las cargas; carpetas no son un límite de seguridad."
    ],
    explanation: "Los contenedores comparten el **kernel**; las **VMs** dan un aislamiento más fuerte. Pista: *strong isolation* + *distrust*."
  },
  {
    id: "cloud-05", type: "single", diff: 1, domain: D, ref: R + "#cl-almacenamiento",
    stem: "A company needs a storage service for petabytes of log files and backups, accessed through an HTTP API, with versioning and automatic transition to cheaper tiers. Which of the following is the BEST fit?",
    stem_es: "Una empresa necesita almacenamiento para petabytes de logs y backups, accedido por API HTTP, con versionado y paso automático a niveles más baratos. ¿Qué encaja MEJOR?",
    choices: ["Block storage attached to a VM", "File storage mounted over SMB", "Object storage with lifecycle policies", "Instance-local ephemeral disks"],
    answer: 2,
    rationale: [
      "El block storage se acopla a una VM y no escala a petabytes con tiers por API.",
      "El file storage se monta como carpeta; no ofrece el versionado y los tiers del object storage a esa escala.",
      "El object storage es plano, escala enormemente, se accede por API y admite versionado y lifecycle.",
      "Los discos efímeros se pierden al parar la instancia: inadecuados para backups."
    ],
    explanation: "*Petabytes* + *HTTP API* + *tiers/versioning* = **object storage** con **lifecycle policy**."
  },
  {
    id: "cloud-06", type: "single", diff: 2, domain: D, ref: R + "#cl-almacenamiento",
    stem: "After a ransomware incident deleted production data and replicated the deletion to a second region, an architect must redesign data protection. Which of the following would have BEST allowed recovery?",
    stem_es: "Tras un ransomware que borró datos de producción y replicó el borrado a una segunda región, un arquitecto debe rediseñar la protección de datos. ¿Qué habría permitido MEJOR la recuperación?",
    choices: ["Synchronous replication to a third region", "Immutable backups in a separate account", "Switching to a higher storage performance tier", "Enabling encryption at rest with provider-managed keys"],
    answer: 1,
    rationale: [
      "La replicación copia también el borrado y la corrupción; no sustituye al backup.",
      "Las copias inmutables (WORM) en otra cuenta no pueden borrarse ni cifrarse por el atacante.",
      "Un tier más rápido no afecta a la recuperabilidad.",
      "El cifrado en reposo no impide que una identidad autorizada borre o cifre los datos."
    ],
    explanation: "*Replication ≠ backup*. Contra ransomware: **immutable backups / object lock** en un dominio de fallo separado."
  },
  {
    id: "cloud-07", type: "multi", diff: 2, domain: D, ref: R + "#cl-almacenamiento",
    stem: "A cloud team must ensure a storage bucket holding sensitive reports cannot be exposed accidentally and that data is unrecoverable once its retention period ends. Which of the following controls BEST address these requirements?",
    stem_es: "Un equipo cloud debe asegurar que un bucket con informes sensibles no se exponga por accidente y que los datos sean irrecuperables al terminar su retención. ¿Qué controles lo cubren MEJOR?",
    choices: ["Block public access at the account level", "Replicate the bucket to a second region with cross-region versioning enabled", "Use a customer-managed key and destroy it at end of life", "Move the objects to the hot tier", "Enable verbose application logging"],
    answer: [0, 2],
    rationale: [
      "El bloqueo de acceso público a nivel de cuenta evita que un bucket se haga público por error.",
      "La replicación crea otra copia: no evita la exposición ni garantiza el borrado.",
      "Con una clave del cliente, destruirla (*crypto-shredding*) hace los datos irrecuperables aunque queden copias.",
      "El hot tier es solo un nivel de coste y rendimiento; no aporta seguridad ni borrado.",
      "Los logs de aplicación no previenen exposición ni destruyen datos."
    ],
    explanation: "Exposición accidental = **block public access**; irrecuperable = **crypto-shredding** con **CMK**."
  },
  {
    id: "cloud-08", type: "single", diff: 1, domain: D, ref: R + "#cl-red",
    stem: "Application servers in a private subnet must download operating system patches from the Internet, but they must not accept connections initiated from the Internet. Which of the following should be deployed?",
    stem_es: "Los servidores de aplicación en una subnet privada deben descargar parches del SO desde Internet, pero no aceptar conexiones iniciadas desde Internet. ¿Qué se debe desplegar?",
    choices: ["An Internet gateway with public IPs on every server", "A NAT gateway in a public subnet", "A VPC peering connection to the update vendor", "A network ACL allowing all inbound traffic"],
    answer: 1,
    rationale: [
      "Dar IP pública y ruta directa al IGW permite conexiones entrantes: justo lo que se prohíbe.",
      "El NAT gateway permite solo tráfico saliente iniciado desde dentro, sin exponer los servidores.",
      "El peering conecta VPCs entre sí; un proveedor externo no es una VPC tuya.",
      "Permitir todo el tráfico entrante contradice el requisito."
    ],
    explanation: "*Outbound only* desde una subnet privada = **NAT gateway** (en subnet pública)."
  },
  {
    id: "cloud-09", type: "single", diff: 2, domain: D, ref: R + "#cl-red",
    stem: "An analyst finds a malicious IP range scanning the subnet and must block it explicitly for every resource in the subnet, including future instances, while existing allow rules stay unchanged. Which of the following is the BEST solution?",
    stem_es: "Un analista detecta un rango de IP malicioso que escanea la subnet y debe bloquearlo explícitamente para todos los recursos de la subnet, incluidas futuras instancias, sin cambiar las reglas de permitir existentes. ¿Cuál es la MEJOR solución?",
    choices: ["Add a deny rule to the subnet's network ACL", "Add a deny rule to each instance's security group", "Remove the route to the Internet gateway", "Enable autoscaling on the affected instances"],
    answer: 0,
    rationale: [
      "Las NACL operan a nivel de subnet y admiten reglas deny explícitas (con número menor que los allow que coincidan) que afectan a todo lo presente y futuro.",
      "Los security groups solo admiten reglas allow; no se puede escribir un deny.",
      "Quitar la ruta cortaría también al tráfico legítimo, no solo al rango malicioso.",
      "El autoescalado no bloquea tráfico."
    ],
    explanation: "*Explicit deny* + *subnet level* = **NACL**. Los **security groups** solo permiten (deny implícito)."
  },
  {
    id: "cloud-10", type: "single", diff: 2, domain: D, ref: R + "#cl-red",
    stem: "An application in a VPC reads from a managed storage service. The security policy forbids this traffic from traversing the public Internet. Which of the following BEST meets the requirement?",
    stem_es: "Una aplicación en una VPC lee de un servicio de almacenamiento gestionado. La política prohíbe que este tráfico cruce Internet. ¿Qué cumple MEJOR el requisito?",
    choices: ["Place the application in a public subnet with a restrictive security group", "Route traffic through a NAT gateway", "Create a private endpoint for the storage service", "Use a CDN in front of the storage service"],
    answer: 2,
    rationale: [
      "Una subnet pública y un SG restrictivo siguen enviando el tráfico por Internet hacia el servicio.",
      "El NAT gateway saca el tráfico a Internet (salida): no cumple la restricción.",
      "El private endpoint da una IP privada en la VPC al servicio PaaS: el tráfico no sale a Internet.",
      "Una CDN está pensada para distribuir contenido público y no resuelve el requisito."
    ],
    explanation: "*Without traversing the Internet* hacia un PaaS = **private endpoint / PrivateLink**."
  },
  {
    id: "cloud-11", type: "single", diff: 1, domain: D, ref: R + "#cl-iam",
    stem: "A web application on a cloud VM must read objects from a storage bucket. A developer proposes embedding an access key in the application configuration. Which of the following is the BEST alternative?",
    stem_es: "Una aplicación web en una VM cloud debe leer objetos de un bucket. Un desarrollador propone incrustar una access key en la configuración. ¿Cuál es la MEJOR alternativa?",
    choices: ["Store the key in an environment variable on the VM", "Attach a role to the VM for temporary credentials", "Share a single administrator account among applications", "Encode the key in Base64 in the configuration file"],
    answer: 1,
    rationale: [
      "Una variable de entorno sigue siendo una credencial estática de larga vida en la máquina.",
      "Un rol asignado a la VM entrega credenciales temporales que caducan y no se almacenan.",
      "Compartir un administrador viola el least privilege y la trazabilidad.",
      "Base64 es *encoding*, no protege nada."
    ],
    explanation: "*Without storing credentials* = **role / managed identity** con **temporary credentials**."
  },
  {
    id: "cloud-12", type: "single", diff: 2, domain: D, ref: R + "#cl-iam",
    stem: "A cloud administrator is asked to reduce the risk of a compromised daily-use admin account. The administrator needs elevated rights only a few times per month. Which of the following BEST applies?",
    stem_es: "Se pide a un administrador cloud reducir el riesgo de que se comprometa su cuenta de uso diario. Solo necesita privilegios elevados unas pocas veces al mes. ¿Qué aplica MEJOR?",
    choices: ["Grant permanent administrator rights with a strong password", "Use the root account with MFA for daily tasks", "Provide just-in-time elevation to a scoped role with MFA", "Create a shared administrator account for the team"],
    answer: 2,
    rationale: [
      "Los privilegios permanentes mantienen una ventana de ataque abierta todo el tiempo.",
      "La cuenta root no se usa a diario, ni siquiera con MFA.",
      "La elevación **just-in-time** a un rol acotado, con MFA y caducidad, minimiza el privilegio permanente.",
      "Una cuenta compartida elimina la trazabilidad individual."
    ],
    explanation: "*Elevated rights only when needed* = **JIT** + **least privilege** + MFA."
  },
  {
    id: "cloud-13", type: "multi", diff: 2, domain: D, ref: R + "#cl-iam",
    stem: "A company wants employees to reach the cloud console with their corporate identity and wants any leaked credential to have a short useful life. Which of the following should the cloud engineer implement?",
    stem_es: "Una empresa quiere que los empleados accedan a la consola cloud con su identidad corporativa y que cualquier credencial filtrada tenga una vida útil corta. ¿Qué debe implementar el ingeniero?",
    choices: ["Federation with the corporate IdP using SAML or OIDC", "A local user with a static password per employee in each account", "Role assumption with short-lived session tokens", "Long-lived access keys rotated once a year", "A shared break-glass account for all staff"],
    answer: [0, 2],
    rationale: [
      "La federación usa el IdP corporativo: una sola identidad, altas y bajas centralizadas y MFA.",
      "Usuarios locales por cuenta fragmentan la identidad y no cumplen el requisito de credenciales cortas.",
      "Los roles con tokens de sesión caducan solos y limitan el daño de una filtración.",
      "Las keys de larga vida rotadas anualmente dejan una ventana enorme.",
      "Una cuenta compartida elimina la trazabilidad y no es de uso general."
    ],
    explanation: "**Federation** (identidad corporativa) + **temporary credentials** (vida corta)."
  },
  {
    id: "cloud-14", type: "single", diff: 1, domain: D, ref: R + "#cl-despliegue",
    stem: "A company must migrate a legacy application to the cloud within weeks, with minimal changes to the code, even if it does not use cloud-native features yet. Which of the following migration strategies BEST fits?",
    stem_es: "Una empresa debe migrar una aplicación legada a la nube en semanas, con cambios mínimos en el código, aunque aún no use funciones cloud-native. ¿Qué estrategia de migración encaja MEJOR?",
    choices: ["Refactor into microservices", "Rehost (lift-and-shift)", "Repurchase as a SaaS product", "Rebuild as serverless functions"],
    answer: 1,
    rationale: [
      "Refactor es lento y caro: contradice 'semanas' y 'cambios mínimos'.",
      "Rehost mueve la VM tal cual: rápido y de bajo cambio.",
      "Repurchase implica sustituir y migrar datos: no es 'minimal changes' en semanas.",
      "Reconstruir como serverless es un rediseño completo."
    ],
    explanation: "*Minimal changes* + *quickly* = **rehost / lift-and-shift**."
  },
  {
    id: "cloud-15", type: "single", diff: 2, domain: D, ref: R + "#cl-despliegue",
    stem: "Auditors found that production servers differ from the approved templates because engineers made manual changes in the console. Which of the following BEST addresses the root cause?",
    stem_es: "Los auditores descubren que los servidores de producción difieren de las plantillas aprobadas porque los ingenieros hicieron cambios manuales en la consola. ¿Qué aborda MEJOR la causa raíz?",
    choices: ["Increase the frequency of vulnerability scans across all production servers", "Declarative IaC with drift detection and no console changes", "Add more administrators to review changes", "Move the servers to a larger instance type"],
    answer: 1,
    rationale: [
      "Los escaneos detectan vulnerabilidades, no el desvío respecto a la plantilla.",
      "Con IaC declarativa, detección de drift y cambios solo por pipeline, la configuración real vuelve al código aprobado.",
      "Más administradores no impide los cambios manuales ni los hace repetibles.",
      "El tamaño de instancia no tiene relación con la deriva de configuración."
    ],
    explanation: "*Manual changes* + *differ from templates* = **configuration drift** → **IaC** y control de cambios."
  },
  {
    id: "cloud-16", type: "single", diff: 2, domain: D, ref: R + "#cl-despliegue",
    stem: "A team releases a new version of a payment service. They want to expose the release to about 5 percent of users first and expand only if error rates remain low. Which of the following deployment strategies is this?",
    stem_es: "Un equipo publica una nueva versión de un servicio de pagos. Quiere exponerla primero a un 5 % de usuarios y ampliarla solo si las tasas de error son bajas. ¿Qué estrategia de despliegue es?",
    choices: ["Blue/green", "In-place upgrade", "Canary", "Big-bang cutover"],
    answer: 2,
    rationale: [
      "Blue/green cambia todo el tráfico de golpe entre dos entornos completos.",
      "In-place actualiza el mismo servidor sin exposición gradual.",
      "Canary envía un pequeño porcentaje de tráfico a la versión nueva y lo amplía si las métricas son buenas.",
      "Big-bang cambia todo a la vez: el máximo impacto potencial."
    ],
    explanation: "*A small percentage first* + *expand if metrics are good* = **canary** (limita el *blast radius*)."
  },
  {
    id: "cloud-17", type: "single", diff: 1, domain: D, ref: R + "#cl-operaciones",
    stem: "After an administrator deleted a production database instance through the cloud console, the security team must determine which identity issued the delete call and when. Which of the following is the BEST source?",
    stem_es: "Tras borrar un administrador una instancia de base de datos de producción desde la consola cloud, el equipo de seguridad debe determinar qué identidad emitió la llamada de borrado y cuándo. ¿Cuál es la MEJOR fuente?",
    choices: ["Application error logs from the database", "VPC flow logs", "The cloud provider's control-plane audit log", "CPU utilization metrics"],
    answer: 2,
    rationale: [
      "Los logs de la aplicación no registran quién llamó a la API de gestión del recurso.",
      "Los flow logs muestran tráfico de red, no identidades ni acciones de gestión.",
      "El audit log del control plane registra quién ejecutó qué acción sobre qué recurso y cuándo.",
      "Las métricas de CPU no identifican al autor."
    ],
    explanation: "*Who deleted the resource* = **audit log** (CloudTrail / Activity Log)."
  },
  {
    id: "cloud-18", type: "single", diff: 2, domain: D, ref: R + "#cl-operaciones",
    stem: "An e-commerce site must remain available if a single data center fails and must handle traffic spikes during sales. The application servers are stateless. Which of the following BEST meets these requirements?",
    stem_es: "Un comercio electrónico debe seguir disponible si cae un único datacenter y soportar picos de tráfico en las ofertas. Los servidores de aplicación son stateless. ¿Qué cumple MEJOR estos requisitos?",
    choices: ["One large instance with vertical scaling", "An autoscaling group and load balancer across multiple AZs", "A single-AZ deployment with daily snapshots and a cold standby script", "A manually provisioned standby in the same rack"],
    answer: 1,
    rationale: [
      "Una sola instancia grande es un punto único de fallo y el escalado vertical suele requerir reinicio.",
      "Autoescalado horizontal + balanceador + varias AZ da elasticidad y tolera la caída de un datacenter.",
      "Una sola AZ cae con su datacenter; los snapshots no dan disponibilidad.",
      "Un standby en el mismo rack comparte el dominio de fallo."
    ],
    explanation: "*Data center fails* = **multi-AZ**; *spikes* = **autoscaling** (+ **load balancer**)."
  },
  {
    id: "cloud-19", type: "single", diff: 2, domain: D, ref: R + "#cl-operaciones",
    stem: "A company's disaster recovery plan must restore service within about 30 minutes in another region, while keeping costs well below a full active-active deployment. Which of the following strategies is the BEST fit?",
    stem_es: "El plan de DR de una empresa debe restaurar el servicio en unos 30 minutos en otra región, con costos muy inferiores a un despliegue active-active completo. ¿Qué estrategia encaja MEJOR?",
    choices: ["Backup and restore from archive storage", "Active-active in two regions", "Pilot light with replicated data", "Manually rebuilding from documentation"],
    answer: 2,
    rationale: [
      "Restaurar desde archivo suele tardar horas: supera los 30 minutos.",
      "Active-active cumple el RTO, pero es la opción más cara, contraria al requisito de costos.",
      "Pilot light mantiene datos replicados y un núcleo mínimo listo para escalar: RTO de decenas de minutos con costo bajo.",
      "Reconstruir manualmente no es fiable y tardaría mucho más."
    ],
    explanation: "*RTO ≈ 30 min* + *costo contenido* = **pilot light / warm standby**."
  },
  {
    id: "cloud-20", type: "single", diff: 1, domain: D, ref: R + "#cl-seguridad",
    stem: "A security team wants to continuously detect cloud misconfigurations, such as publicly accessible buckets and open management ports, and compare them against a compliance benchmark. Which of the following tools BEST meets this need?",
    stem_es: "Un equipo de seguridad quiere detectar de forma continua errores de configuración cloud, como buckets públicos y puertos de gestión abiertos, comparándolos con un benchmark de cumplimiento. ¿Qué herramienta lo cubre MEJOR?",
    choices: ["CASB", "CSPM", "HSM", "WAF"],
    answer: 1,
    rationale: [
      "El CASB gobierna el uso de SaaS (visibilidad, DLP, shadow IT), no la configuración de IaaS.",
      "El CSPM evalúa continuamente la configuración contra buenas prácticas y normativas.",
      "El HSM custodia claves; no analiza configuraciones.",
      "El WAF filtra tráfico web; no audita configuración."
    ],
    explanation: "*Detect misconfigurations* = **CSPM**."
  },
  {
    id: "cloud-21", type: "single", diff: 2, domain: D, ref: R + "#cl-seguridad",
    stem: "Employees are uploading customer files to unsanctioned file-sharing SaaS applications. The CISO needs visibility into which applications are used and the ability to block uploads of sensitive data. Which of the following BEST addresses this?",
    stem_es: "Los empleados suben ficheros de clientes a aplicaciones SaaS de intercambio no autorizadas. El CISO necesita visibilidad de qué aplicaciones se usan y poder bloquear la subida de datos sensibles. ¿Qué lo resuelve MEJOR?",
    choices: ["CSPM", "CWPP", "KMS with customer-managed keys", "CASB"],
    answer: 3,
    rationale: [
      "El CSPM revisa la configuración de tu infraestructura cloud, no el uso de SaaS no autorizado.",
      "El CWPP protege cargas de trabajo en ejecución, no el uso de aplicaciones SaaS por usuarios.",
      "Un KMS gestiona claves; no descubre aplicaciones ni bloquea subidas.",
      "El CASB descubre *shadow IT* y aplica DLP y control de acceso sobre SaaS."
    ],
    explanation: "*Unsanctioned SaaS* + *block uploads of sensitive data* = **CASB**."
  },
  {
    id: "cloud-22", type: "multi", diff: 2, domain: D, ref: R + "#cl-seguridad",
    stem: "A company processes payment card data in the cloud and uses an IaaS provider that holds a SOC 2 report and PCI DSS attestation. The compliance officer asks what these facts mean for the company. Which of the following statements are accurate?",
    stem_es: "Una empresa procesa datos de tarjetas de pago en la nube con un proveedor IaaS que posee un informe SOC 2 y una atestación PCI DSS. El responsable de cumplimiento pregunta qué implican estos hechos. ¿Qué afirmaciones son correctas?",
    choices: ["The provider's attestation covers only the provider's share", "The company's workloads inherit compliance automatically from the provider", "The company must still prove compliance for its own configuration", "The company no longer needs to protect cardholder data in the cloud environment", "Compliance only matters for on-premises systems"],
    answer: [0, 2],
    rationale: [
      "El alcance de la atestación del proveedor cubre su parte del modelo de responsabilidad compartida.",
      "La certificación del proveedor no hace conformes las cargas del cliente.",
      "El cliente debe configurar y demostrar sus propios controles (acceso, cifrado, segmentación, logging).",
      "Los datos de titulares de tarjeta siguen siendo responsabilidad del cliente.",
      "La conformidad aplica igualmente en la nube."
    ],
    explanation: "La certificación del proveedor cubre **su** mitad; la del cliente debe demostrarse aparte."
  },
  {
    id: "cloud-23", type: "single", diff: 1, domain: D, ref: R + "#cl-troubleshooting",
    stem: "A developer accidentally commits a long-lived cloud access key to a public repository and notices it a few minutes later. Which of the following should the team do FIRST?",
    stem_es: "Un desarrollador sube por error una access key de larga vida a un repositorio público y lo nota unos minutos después. ¿Qué debe hacer el equipo PRIMERO?",
    choices: ["Delete the commit and force-push the repository history", "Deactivate the key, then review the audit logs", "Notify all developers by email to avoid using the key", "Wait until the security scan confirms an abuse attempt"],
    answer: 1,
    rationale: [
      "Reescribir el historial no invalida la clave: ya pudo ser copiada por bots.",
      "Revocar la clave corta el acceso; después se revisa el audit log, se contiene y se rota.",
      "Avisar no detiene a un atacante que ya tenga la clave.",
      "Esperar a un abuso confirmado deja una ventana abierta innecesaria."
    ],
    explanation: "Credencial expuesta = **revoke first**, luego audit log, contención, rotación y causa raíz."
  },
  {
    id: "cloud-24", type: "single", diff: 2, domain: D, ref: R + "#cl-troubleshooting",
    stem: "A new application tier cannot connect to the database. The connection attempt times out with no error message. The IAM policies are correct and DNS resolves the database name properly. Which of the following should the engineer check NEXT?",
    stem_es: "Una nueva capa de aplicación no puede conectarse a la base de datos. El intento se agota por timeout sin mensaje de error. Las políticas IAM son correctas y el DNS resuelve bien el nombre. ¿Qué debe comprobar el ingeniero a continuación?",
    choices: ["The database encryption algorithm", "The load balancer's TLS certificate expiry date", "Security group, NACL and route table rules", "The CI/CD pipeline's artifact signature"],
    answer: 2,
    rationale: [
      "El algoritmo de cifrado no provoca un timeout de conexión.",
      "Un certificado caducado genera errores TLS, no un timeout silencioso.",
      "Un timeout apunta a red: reglas de SG o NACL ausentes (o sin retorno) o rutas incorrectas; los flow logs lo confirman.",
      "La firma del artefacto afecta al despliegue, no a la conectividad en ejecución."
    ],
    explanation: "**Timeout** = piensa en **red** (SG/NACL/rutas); **403/denied** = piensa en **identidad**."
  },
  {
    id: "cloud-25", type: "single", diff: 2, domain: D, ref: R + "#cl-securityx",
    stem: "A security architect reviews a cloud design and is asked which foundational concept lets a workload obtain access to a storage bucket without any long-lived secret, and also supports Zero Trust continuous authorization. Which of the following is the BEST answer?",
    stem_es: "Un arquitecto de seguridad revisa un diseño cloud y debe indicar qué concepto básico permite a una carga acceder a un bucket sin ningún secreto de larga vida y apoya la autorización continua de Zero Trust. ¿Cuál es la MEJOR respuesta?",
    choices: ["A shared service account password stored in a vault", "A workload identity with temporary credentials", "A VPN tunnel with a static pre-shared key", "A security group that allows all outbound traffic"],
    answer: 1,
    rationale: [
      "Una contraseña compartida sigue siendo un secreto estático y de larga vida, aunque esté en un vault.",
      "La identidad de carga de trabajo con credenciales temporales evita secretos fijos y permite reevaluar el acceso con frecuencia.",
      "Una clave precompartida estática es un secreto de larga vida y la VPN no identifica a la carga.",
      "Un SG es control de red; no autentica ni autoriza la carga frente al bucket."
    ],
    explanation: "Base de la semana 06 y 07: **workload identity** + **temporary credentials** = menos secretos y autorización continua."
  }
];
