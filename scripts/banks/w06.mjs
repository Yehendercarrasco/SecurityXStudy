// scripts/banks/w06.mjs — Semana 06: Cloud security (2.5) + Zero Trust (2.6)
const T = "semana-06-arch-cloud-zt/teoria.html#";

export default [
  /* ------------------------------------------------------------------ 2.5 */
  {
    id: "2.5-01",
    obj: "2.5",
    type: "single",
    diff: 2,
    stem: "A healthcare provider allows contracted physicians to access the sanctioned EHR SaaS portal from personal laptops that the organization does not manage. Compliance requires that patient records can be viewed but not downloaded on these devices, enforced in real time. Installing software on the physicians' laptops is not permitted. Which of the following BEST meets these requirements?",
    stem_es: "Un proveedor sanitario permite a médicos contratados acceder al portal SaaS sancionado de historia clínica desde portátiles personales que la organización no gestiona. Cumplimiento exige que los registros se puedan ver pero no descargar en esos equipos, aplicado en tiempo real. No se permite instalar software en los portátiles. ¿Qué opción cumple MEJOR estos requisitos?",
    choices: [
      "Deploy an API-based CASB connector that scans the EHR tenant and quarantines downloaded records",
      "Require the physicians to connect through the corporate forward proxy with TLS inspection",
      "Integrate the EHR with the IdP and route unmanaged-device sessions through a reverse proxy CASB",
      "Enable DLP on the corporate email gateway to block attachments that contain patient data"
    ],
    answer: 2,
    rationale: [
      "El modo API trabaja fuera de banda y después del hecho: puede detectar o remediar, pero no impedir una descarga en tiempo real.",
      "El forward proxy exige configurar el dispositivo (agente o PAC y confiar en el certificado de inspección), y la restricción prohíbe instalar nada en equipos no gestionados.",
      "Con el IdP redirigiendo la sesión al reverse proxy, el CASB aplica session controls (ver sí, descargar no) a cualquier dispositivo y sin agente.",
      "El DLP de correo protege otro canal; no ve las descargas que se hacen desde el portal SaaS."
    ],
    explanation: "**Reverse proxy CASB** = session controls en apps sancionadas desde dispositivos no gestionados, sin agente. Pistas del enunciado: *personal laptops that the organization does not manage* + *in real time* + *installing software is not permitted*.",
    ref: T + "casb-proxy",
    tags: ["casb", "reverse-proxy", "byod"]
  },
  {
    id: "2.5-02",
    obj: "2.5",
    type: "match",
    diff: 2,
    stem: "A security architect is mapping CASB capabilities to business requirements. Match each requirement to the deployment mode or feature that BEST satisfies it.",
    stem_es: "Un arquitecto relaciona capacidades de CASB con requisitos de negocio. Empareja cada requisito con el modo de despliegue o la función que mejor lo cumple.",
    pairs: [
      ["Find sensitive files that were shared publicly in the sanctioned tenant before the CASB was purchased", "API-based CASB"],
      ["Block uploads from corporate laptops to personal cloud storage accounts", "Forward proxy CASB"],
      ["Prevent contractors on unmanaged devices from downloading reports from the sanctioned CRM", "Reverse proxy CASB"],
      ["Build an inventory of the cloud applications employees use, based on existing firewall logs", "Log-based shadow IT discovery"]
    ],
    extra: ["Cloud security posture management (CSPM)"],
    explanation: "El modo **API** ve datos en reposo y el histórico (retroactivo). El **forward proxy** inspecciona el tráfico saliente de equipos gestionados y distingue cuentas personales de corporativas. El **reverse proxy** aplica session controls en apps sancionadas sin agente. El **discovery por logs** descubre el shadow IT. El CSPM revisa la configuración de cuentas cloud, no el uso de SaaS por los usuarios.",
    ref: T + "casb",
    tags: ["casb", "shadow-it"]
  },
  {
    id: "2.5-03",
    obj: "2.5",
    type: "single",
    diff: 1,
    stem: "A sales team uses a SaaS file-sharing platform. An auditor discovers that several folders containing customer contracts are shared with \"anyone with the link.\" Under the shared responsibility model, who is responsible for this exposure, and what should be done?",
    stem_es: "Un equipo de ventas usa una plataforma SaaS para compartir archivos. Un auditor descubre que varias carpetas con contratos de clientes están compartidas con «cualquiera que tenga el enlace». Según el modelo de responsabilidad compartida, ¿quién es responsable de esta exposición y qué debe hacerse?",
    choices: [
      "The customer; restrict external sharing in the tenant settings and review existing links",
      "The SaaS provider; open a support case so the provider corrects its platform access controls",
      "The SaaS provider; request its SOC 2 Type II report to confirm the issue was remediated",
      "Both parties equally; rely on the provider's encryption at rest to protect the contracts"
    ],
    answer: 0,
    rationale: [
      "En SaaS, la configuración de compartición y los permisos sobre los datos son del cliente: hay que restringir el sharing externo y revisar los enlaces existentes.",
      "El proveedor ofrece el control, pero no decide qué comparte el cliente; no es un fallo de su plataforma.",
      "El informe SOC 2 describe los controles del proveedor; no corrige una configuración del cliente.",
      "El cifrado en reposo no impide la lectura por quien tenga el enlace: los archivos se sirven ya descifrados."
    ],
    explanation: "Datos, identidades y **configuración del servicio** son siempre del cliente, también en SaaS. Pista: *shared with anyone with the link* es una decisión de configuración del cliente (*data exposure*).",
    ref: T + "shared-responsibility",
    tags: ["shared-responsibility", "saas", "data-exposure"]
  },
  {
    id: "2.5-04",
    obj: "2.5",
    type: "multi",
    diff: 2,
    stem: "A DevOps team deploys infrastructure to production through a CI/CD pipeline. A review finds long-lived cloud access keys stored as pipeline variables and Terraform changes applied without any security checks. Which of the following should the security architect recommend to address these findings?",
    stem_es: "Un equipo DevOps despliega infraestructura en producción mediante un pipeline CI/CD. Una revisión encuentra claves de acceso cloud de larga duración guardadas como variables del pipeline y cambios de Terraform aplicados sin ningún control de seguridad. ¿Qué debería recomendar el arquitecto para resolver estos hallazgos?",
    choices: [
      "Rotate the stored access keys every 90 days and keep them as masked pipeline variables",
      "Replace the stored keys with OIDC federation that issues short-lived credentials to each job",
      "Allow senior engineers to apply Terraform changes from their workstations during emergencies",
      "Run terraform apply with the -auto-approve flag so that every deployment is consistent",
      "Evaluate every Terraform plan with policy as code and fail the pipeline on violations",
      "Disable branch protection so that security fixes can be merged without delays"
    ],
    answer: [1, 4],
    rationale: [
      "Rotar acorta la ventana, pero las claves siguen siendo de larga duración y se pueden robar del pipeline.",
      "La federación OIDC entrega a cada job un token de minutos ligado al repositorio y la rama: no queda ninguna clave que robar.",
      "Aplicar desde estaciones de trabajo se salta los controles del pipeline y genera drift.",
      "-auto-approve elimina la revisión; no añade ningún control de seguridad.",
      "Policy as code sobre el plan bloquea configuraciones inseguras antes de aprovisionarlas (control proactivo).",
      "Quitar branch protection debilita la integridad del código que llega a producción."
    ],
    explanation: "Dos hallazgos, dos controles: **credenciales efímeras** (OIDC workload identity federation) y **policy as code** sobre el plan de Terraform. Pistas: *long-lived cloud access keys* y *applied without any security checks*.",
    ref: T + "cicd",
    tags: ["cicd", "oidc", "policy-as-code", "terraform"]
  },
  {
    id: "2.5-05",
    obj: "2.5",
    type: "single",
    diff: 3,
    stem: "During a code review, a security engineer runs the following commands in an internal Git repository that 120 developers can read:<pre>$ git log --oneline -- terraform.tfstate\n3f9c2e1 update prod orders database\n$ grep -n '\"password\"' terraform.tfstate\n212:            \"password\": \"Ord3rs-Prod-2026!\",</pre>The Terraform variable for this password is already marked <code>sensitive = true</code>. Which of the following is the BEST course of action?",
    stem_es: "Durante una revisión de código, un ingeniero ejecuta estos comandos en un repositorio Git interno que pueden leer 120 desarrolladores (se muestra el resultado). La variable de Terraform de esa contraseña ya está marcada como sensitive = true. ¿Cuál es la MEJOR acción?",
    choices: [
      "Add terraform.tfstate to .gitignore and keep the password variable marked as sensitive",
      "Encode the password with base64 in the configuration files and rerun terraform apply to refresh the state",
      "Rewrite the repository history to remove the file and require MFA for repository access",
      "Rotate the password, purge the file from history and move state to an encrypted, locked remote backend"
    ],
    answer: 3,
    rationale: [
      ".gitignore evita commits futuros, pero el secreto ya está en el historial y en los clones; sensitive solo oculta la salida del CLI, no cifra el state.",
      "Base64 es codificación reversible y Terraform volvería a guardar el valor real en el state.",
      "Purgar el historial es necesario, pero la contraseña ya la vieron 120 personas y cualquier clon: sin rotarla sigue siendo válida, y el MFA no lo arregla.",
      "Asume la credencial comprometida (rotar), elimina la exposición (purgar) y evita que se repita (backend remoto cifrado, versionado, con locking y acceso mínimo)."
    ],
    explanation: "El **state de Terraform** guarda los valores sensibles en claro aunque estén marcados `sensitive`. Respuesta completa: **rotar + purgar + remote backend** cifrado con locking. Pistas: *120 developers can read* (la exposición ya ocurrió) y *already marked sensitive* (la trampa).",
    ref: T + "terraform",
    tags: ["terraform", "state", "secrets", "insecure-storage"]
  },
  {
    id: "2.5-06",
    obj: "2.5",
    type: "single",
    diff: 1,
    stem: "An operations team must enforce a hardened SSH configuration on 400 Linux servers and keep it from drifting. Policy prohibits installing additional agents on servers, and the automation needs a database password. Which approach BEST meets these requirements?",
    stem_es: "Un equipo de operaciones debe imponer una configuración SSH endurecida en 400 servidores Linux y evitar que derive. La política prohíbe instalar agentes adicionales y la automatización necesita una contraseña de base de datos. ¿Qué enfoque cumple MEJOR estos requisitos?",
    choices: [
      "Install a configuration management agent on each server that pulls settings every hour",
      "Run idempotent Ansible playbooks over SSH on a schedule, with the password in Ansible Vault",
      "Store the password in a plaintext group_vars file and restrict the Git repository to administrators",
      "Build new golden images every month and redeploy every server to reset its configuration"
    ],
    answer: 1,
    rationale: [
      "Viola la restricción de no instalar agentes.",
      "Ansible es agentless (SSH), sus módulos idempotentes corrigen el drift en cada ejecución y Vault cifra el secreto.",
      "Un secreto en claro en Git queda expuesto a quien acceda al repositorio y a su historial; restringir el acceso no lo cifra.",
      "Las imágenes doradas ayudan, pero redesplegar 400 servidores al mes no corrige el drift entre ciclos y es costoso."
    ],
    explanation: "**Ansible**: agentless por SSH/WinRM, playbooks **idempotentes** (sirven para corregir drift) y **Ansible Vault** para los secretos. Pistas: *prohibits installing additional agents* + *keep it from drifting* + *needs a database password*.",
    ref: T + "ansible",
    tags: ["ansible", "idempotency", "vault"]
  },
  {
    id: "2.5-07",
    obj: "2.5",
    type: "single",
    diff: 2,
    stem: "A build server started pulling a package named <code>acme-billing-utils</code> version 99.0.0 from the public npm registry, although the company's internal package with the same name is at version 2.4.1. The package ran an install script that exfiltrated environment variables. Which control would have MOST effectively prevented this?",
    stem_es: "Un servidor de build empezó a descargar el paquete acme-billing-utils versión 99.0.0 desde el registro público de npm, aunque el paquete interno de la empresa con el mismo nombre está en la versión 2.4.1. El paquete ejecutó un script de instalación que exfiltró variables de entorno. ¿Qué control lo habría evitado de forma MÁS eficaz?",
    choices: [
      "Running static application security testing on all of the company's source code before each build",
      "Pinning every dependency to its latest major version in the package.json file",
      "Using a private scope resolved only from an internal registry with no public fallback",
      "Scanning the build server with an antivirus engine after every successful build"
    ],
    answer: 2,
    rationale: [
      "SAST analiza tu código; no detecta que el resolvedor descargó un paquete externo malicioso.",
      "Fijar la major sigue permitiendo cualquier versión compatible y no controla de qué registro viene el paquete.",
      "Con un scope privado y un registro interno como única fuente, el resolvedor nunca consulta el público para ese nombre: desaparece la dependency confusion.",
      "Un antivirus posterior llega tarde (el script ya se ejecutó) y no evita la resolución errónea."
    ],
    explanation: "**Dependency confusion**: mismo nombre y versión mayor en el registro público. Se previene con **scoped packages + private registry** sin fallback, más lockfiles con hashes. Pistas: *same name* + *version 99.0.0 from the public registry*.",
    ref: T + "package-monitoring",
    tags: ["package-monitoring", "supply-chain", "dependency-confusion"]
  },
  {
    id: "2.5-08",
    obj: "2.5",
    type: "single",
    diff: 3,
    stem: "A company runs a managed Kubernetes cluster. After an incident in which an attacker pushed a backdoored image with a valid tag to the private registry, the CISO requires that only images built by the release pipeline can run in production, without slowing deployments. Which of the following BEST meets this requirement?",
    stem_es: "Una empresa usa un clúster Kubernetes gestionado. Tras un incidente en el que un atacante subió al registro privado una imagen con puerta trasera y un tag válido, el CISO exige que en producción solo se ejecuten imágenes construidas por el pipeline de release, sin ralentizar los despliegues. ¿Qué opción cumple MEJOR el requisito?",
    choices: [
      "Sign images in the pipeline with cosign and verify signatures in an admission policy",
      "Scan every image in the registry daily and alert on critical vulnerabilities",
      "Restrict registry push permissions to the platform team and enable immutable tags for all repositories",
      "Run all containers as non-root with a read-only root filesystem"
    ],
    answer: 0,
    rationale: [
      "La firma prueba la procedencia y el admission controller rechaza cualquier imagen no firmada por la identidad del pipeline, aunque alguien logre subirla al registro.",
      "El escaneo busca CVE conocidas: una imagen con puerta trasera y sin CVE pasaría, y no prueba quién la construyó.",
      "Reduce quién puede subir y evita sobrescribir tags, pero si una credencial con permiso se compromete el clúster seguiría aceptando la imagen: no se verifica al desplegar.",
      "Reduce el impacto en runtime, pero no impide ejecutar una imagen no autorizada."
    ],
    explanation: "Para *only images built by the release pipeline* necesitas **procedencia verificable**: firma (Sigstore/cosign) + **verificación en admission** (Kyverno, policy-controller, Gatekeeper). Los controles del registro ayudan, pero el punto de aplicación es el clúster.",
    ref: T + "container-security",
    tags: ["containers", "kubernetes", "image-signing", "admission"]
  },
  {
    id: "2.5-09",
    obj: "2.5",
    type: "order",
    diff: 2,
    stem: "A business unit wants to adopt a new SaaS analytics platform that will process customer data. Place the following steps of a secure cloud service adoption process in the correct order.",
    stem_es: "Una unidad de negocio quiere adoptar una plataforma SaaS de analítica que tratará datos de clientes. Ordena los pasos de un proceso de adopción segura de un servicio cloud.",
    items: [
      "Classify the data the service will process and document the business need",
      "Assess the provider's evidence, such as its SOC 2 Type II report and CSA STAR entry",
      "Negotiate contract terms: breach notification, right to audit, data location and exit",
      "Integrate the service with SSO/SCIM, the CASB and the SIEM",
      "Monitor the service continuously and reassess the provider periodically"
    ],
    explanation: "Primero sabes **qué datos** tratará y por qué; con eso evalúas al proveedor (*due diligence*), fijas obligaciones en el **contrato**, **integras** el servicio con tus controles (identidad, CASB, logs) y lo **monitorizas** de forma continua. Integrar antes de evaluar y contratar expone datos a un proveedor no validado.",
    ref: T + "cloud-adoption",
    tags: ["cloud-adoption", "cloud-integration", "third-party"]
  },
  {
    id: "2.5-10",
    obj: "2.5",
    type: "single",
    diff: 2,
    stem: "An application uses 12 serverless functions that all share a single execution role with full access to object storage and to the customer database. A vulnerability in the image-thumbnail function, which is triggered by uploads to a storage bucket, allowed an attacker to read customer records. Which change would BEST reduce the impact of a similar vulnerability in the future?",
    stem_es: "Una aplicación usa 12 funciones serverless que comparten un único rol de ejecución con acceso total al almacenamiento de objetos y a la base de datos de clientes. Una vulnerabilidad en la función de miniaturas, que se dispara con las subidas a un bucket, permitió a un atacante leer registros de clientes. ¿Qué cambio reduciría MEJOR el impacto de una vulnerabilidad similar?",
    choices: [
      "Increase the timeout and memory of each function to reduce failed invocations",
      "Place all functions inside a private VPC subnet with no internet access",
      "Add a web application firewall in front of the API gateway that invokes the functions",
      "Assign each function its own execution role scoped to the resources it uses"
    ],
    answer: 3,
    rationale: [
      "Es rendimiento, no seguridad.",
      "Aislar la red frena la exfiltración directa, pero la función seguiría teniendo permisos IAM para leer la base de datos.",
      "La función de miniaturas se dispara por eventos del bucket, no por la API; y un WAF no limita los permisos de la función comprometida.",
      "Least privilege por función: la de miniaturas solo tocaría sus prefijos del bucket; un fallo en ella no daría acceso a la base de datos."
    ],
    explanation: "En serverless la identidad de la función es su **execution role**: uno por función y con lo mínimo. Pistas: *all share a single execution role* + *the thumbnail function read customer records* → radio de impacto por permisos excesivos.",
    ref: T + "serverless",
    tags: ["serverless", "least-privilege", "iam"]
  },
  {
    id: "2.5-11",
    obj: "2.5",
    type: "multi",
    diff: 3,
    stem: "A SOC analyst reviews the following API gateway log for a customer portal:<pre>2026-05-11T09:14:02Z sub=cust-4471 GET /api/v2/orders/880121 200\n2026-05-11T09:14:02Z sub=cust-4471 GET /api/v2/orders/880122 200\n2026-05-11T09:14:02Z sub=cust-4471 GET /api/v2/orders/880123 200\n... 18,000 similar requests in 6 minutes ...</pre>Order 880121 belongs to cust-4471; the other orders belong to different customers. Which of the following should be implemented?",
    stem_es: "Un analista del SOC revisa este log del API gateway de un portal de clientes. El pedido 880121 pertenece a cust-4471; el resto pertenece a otros clientes. ¿Qué debería implementarse?",
    choices: [
      "Enforce object-level authorization so the API returns only orders owned by the caller",
      "Apply per-client rate limiting at the gateway and return HTTP 429 when limits are exceeded",
      "Rotate the TLS certificate presented by the API gateway",
      "Require customers to send an API key in addition to their OAuth access tokens",
      "Configure CORS so that only the portal domain can call the API from browsers",
      "Replace sequential order numbers with random identifiers as the primary fix"
    ],
    answer: [0, 1],
    rationale: [
      "Es la corrección de fondo del BOLA: el backend debe comprobar en cada petición que el pedido pertenece al sub del token.",
      "18.000 peticiones en 6 minutos de un mismo cliente: el rate limiting frena la enumeración y protege la disponibilidad mientras se corrige la autorización.",
      "El certificado TLS no tiene relación con la autorización ni con el volumen.",
      "El atacante ya es un cliente autenticado; añadir una API key no cambia qué objetos puede pedir.",
      "CORS lo aplica el navegador; un script o curl lo ignora.",
      "Los identificadores aleatorios dificultan adivinar, pero no son autorización; como corrección principal es insuficiente."
    ],
    explanation: "Log de manual de **BOLA** (OWASP API1:2023): mismo `sub`, IDs consecutivos y todo `200`. La corrección es **object-level authorization**; el **rate limiting** (HTTP 429) contiene el abuso. Fíjate en que es el **logging** con sujeto, objeto y resultado lo que permite detectarlo.",
    ref: T + "api-security",
    tags: ["api", "bola", "rate-limiting", "logging"]
  },
  {
    id: "2.5-12",
    obj: "2.5",
    type: "single",
    diff: 2,
    stem: "A European bank is migrating document storage to a public cloud. The regulator requires that the cloud provider never holds the key material, and that the bank can make all stored copies unreadable immediately if the contract ends. The bank operates its own HSM cluster and accepts some added latency. Which key management model BEST meets these requirements?",
    stem_es: "Un banco europeo migra su almacenamiento documental a una nube pública. El regulador exige que el proveedor nunca tenga el material de clave y que el banco pueda dejar ilegibles al instante todas las copias si termina el contrato. El banco opera su propio clúster de HSM y acepta algo más de latencia. ¿Qué modelo de gestión de claves cumple MEJOR?",
    choices: [
      "Customer-managed keys stored in the provider's KMS with automatic annual rotation",
      "Hold your own key using an external key manager backed by the bank's HSMs",
      "Bring your own key by importing key material generated in the bank's HSMs",
      "Provider-managed keys with the provider's default encryption at rest"
    ],
    answer: 1,
    rationale: [
      "La CMK vive en los HSM del proveedor: da control de política, pero no cumple que el proveedor nunca tenga el material.",
      "Con HYOK/external key manager la clave no sale de los HSM del banco; cortar el acceso deja ilegibles todas las copias al instante (crypto-shredding efectivo frente a la remanencia).",
      "Con BYOK se importa una copia al KMS del proveedor: el proveedor sí tiene el material mientras esté activo.",
      "El proveedor controla la clave por completo; no permite ninguna de las dos exigencias."
    ],
    explanation: "*Never holds the key material* descarta CMK y BYOK; *unreadable immediately* + *own HSM cluster* + *accepts latency* apuntan a **HYOK / external key manager**. El precio: si el gestor externo cae, nadie lee los datos.",
    ref: T + "encryption-keys",
    tags: ["kms", "hyok", "crypto-shredding", "data-remanence"]
  },
  {
    id: "2.5-13",
    obj: "2.5",
    type: "single",
    diff: 1,
    stem: "A company plans to move a database cluster to IaaS. It owns perpetual database licenses that the vendor counts per physical core, and finance wants to reuse them instead of paying license-included rates. Which consideration is MOST important?",
    stem_es: "Una empresa planea mover un clúster de base de datos a IaaS. Tiene licencias perpetuas que el fabricante cuenta por núcleo físico y finanzas quiere reutilizarlas en lugar de pagar tarifas con licencia incluida. ¿Qué consideración es la MÁS importante?",
    choices: [
      "License-included instances always cost less than reusing existing licenses",
      "Under BYOL, the company stays responsible for license compliance and may need dedicated hosts",
      "The cloud provider automatically becomes responsible for any license audits once the workload is migrated",
      "Licenses are irrelevant in IaaS because the provider owns the underlying hardware"
    ],
    answer: 1,
    rationale: [
      "No siempre: reutilizar licencias suele abaratar, y la decisión depende de los términos y del uso.",
      "Con BYOL el cliente sigue respondiendo de los términos del fabricante; si cuenta núcleos físicos, suele hacer falta dedicated hosts para demostrar el cumplimiento.",
      "El proveedor no asume las auditorías de las licencias que aporta el cliente.",
      "Que el hardware sea del proveedor no anula los términos de licencia del software del cliente."
    ],
    explanation: "Cloud vs customer-managed **licenses**: *license included* (el proveedor gestiona el cumplimiento) frente a **BYOL** (el cliente sigue siendo responsable). Pista: *counts per physical core* → dedicated hosts.",
    ref: T + "licenses",
    tags: ["licenses", "byol"]
  },
  {
    id: "2.5-14",
    obj: "2.5",
    type: "match",
    diff: 2,
    stem: "A cloud governance team is classifying its controls. Match each control to its control strategy.",
    stem_es: "Un equipo de gobierno cloud clasifica sus controles. Empareja cada control con su estrategia.",
    pairs: [
      ["A policy-as-code check that fails the pipeline when a Terraform plan creates a public bucket", "Proactive"],
      ["An organization-wide SCP that denies disabling S3 Block Public Access", "Preventative"],
      ["A configuration rule that flags existing instances that still allow IMDSv1", "Detective"],
      ["A function that automatically removes a public ACL minutes after it is detected", "Corrective"]
    ],
    extra: ["Deterrent"],
    explanation: "**Proactive** actúa antes de aprovisionar (sobre el plan o la plantilla); **preventative** impide la acción en la API, venga de donde venga; **detective** encuentra lo que ya existe; **corrective** remedia tras detectar. AWS Control Tower usa la misma clasificación: proactive con CloudFormation Hooks, preventive con SCP/RCP, detective con Config rules.",
    ref: T + "control-strategies",
    tags: ["control-strategies", "scp", "policy-as-code"]
  },
  {
    id: "2.5-15",
    obj: "2.5",
    type: "single",
    diff: 2,
    stem: "A manufacturer will replicate 40 TB of design data per week from its data center to a cloud provider. Engineering requires consistent latency, and the security policy requires all data in transit to be encrypted. Which solution BEST meets these requirements?",
    stem_es: "Un fabricante replicará 40 TB semanales de datos de diseño desde su centro de datos a un proveedor cloud. Ingeniería exige latencia estable y la política de seguridad exige cifrar todos los datos en tránsito. ¿Qué solución cumple MEJOR estos requisitos?",
    choices: [
      "A site-to-site IPsec VPN over the existing internet connection with two redundant tunnels",
      "A private endpoint for the storage service inside the cloud virtual network",
      "A dedicated interconnect (Direct Connect or ExpressRoute) with MACsec or IPsec on top",
      "A dedicated interconnect (Direct Connect or ExpressRoute), relying on its private path"
    ],
    answer: 2,
    rationale: [
      "Cifra, pero por Internet la latencia es variable y el ancho de banda limitado para 40 TB semanales.",
      "Un private endpoint da acceso privado al servicio desde la red cloud; no es el enlace entre el centro de datos y la nube.",
      "El enlace dedicado da latencia estable y volumen; MACsec o IPsec sobre él cumplen el cifrado en tránsito.",
      "Un camino privado no es un camino cifrado: Direct Connect y ExpressRoute no cifran por defecto."
    ],
    explanation: "*Consistent latency* + volumen → **dedicated interconnect**; *encrypted in transit* → añadir **MACsec o IPsec**, porque el enlace privado no cifra por defecto. El distractor clave confunde «privado» con «cifrado».",
    ref: T + "customer-to-cloud",
    tags: ["connectivity", "direct-connect", "expressroute", "encryption"]
  },

  /* ------------------------------------------------------------------ 2.6 */
  {
    id: "2.6-01",
    obj: "2.6",
    type: "single",
    diff: 1,
    stem: "In a zero trust architecture based on NIST SP 800-207, which component makes the final decision to grant, deny or revoke a subject's access to a resource?",
    stem_es: "En una arquitectura Zero Trust basada en NIST SP 800-207, ¿qué componente toma la decisión final de conceder, denegar o revocar el acceso de un sujeto a un recurso?",
    choices: [
      "Policy enforcement point",
      "Policy engine",
      "Policy administrator",
      "Continuous diagnostics and mitigation system"
    ],
    answer: 1,
    rationale: [
      "El PEP aplica la decisión: habilita, vigila y corta la conexión, pero no decide.",
      "El PE decide con el trust algorithm, la política y las señales, y registra la decisión.",
      "El PA ejecuta la decisión del PE: establece o cierra la sesión y configura el PEP.",
      "El CDM es una fuente de señal (postura del activo) que alimenta al PE."
    ],
    explanation: "NIST divide el PDP en **policy engine (decide)** y **policy administrator (ejecuta)**; el **PEP** aplica. Pista: *final decision* → policy engine.",
    ref: T + "zt-components",
    tags: ["zero-trust", "nist-800-207", "pe-pa-pep"]
  },
  {
    id: "2.6-02",
    obj: "2.6",
    type: "single",
    diff: 2,
    stem: "An employee authenticated with phishing-resistant MFA at 09:00 and received a session to the finance application that is valid until 17:00. At 11:20, the EDR platform reports a credential-theft tool running on the employee's laptop. In a zero trust architecture, what should happen NEXT?",
    stem_es: "Un empleado se autenticó a las 09:00 con MFA resistente a phishing y obtuvo una sesión en la aplicación financiera válida hasta las 17:00. A las 11:20, el EDR detecta una herramienta de robo de credenciales en su portátil. En una arquitectura Zero Trust, ¿qué debería ocurrir A CONTINUACIÓN?",
    choices: [
      "The session stays valid until 17:00, and the user will be required to reauthenticate at the next sign-in",
      "The help desk contacts the user by phone and asks them to restart the laptop and run a scan",
      "The user is prompted to change the password at the next scheduled sign-in",
      "The policy engine reevaluates trust and the policy administrator has the PEP end the session"
    ],
    answer: 3,
    rationale: [
      "Esperar a que caduque la sesión deja casi seis horas de acceso desde un equipo comprometido: justo lo que Zero Trust quiere evitar.",
      "Reiniciar no elimina la amenaza ni corta la sesión activa.",
      "Un cambio de contraseña diferido no revoca el acceso actual, y el robo puede ser de tokens, no de la contraseña.",
      "Continuous authorization: la señal del EDR llega al PE, que revoca; el PA ordena al PEP cerrar la sesión."
    ],
    explanation: "**Continuous authorization**: la autorización se reevalúa cuando cambian las señales, no solo al iniciar sesión (tenet 6 de NIST). Pista: *at 11:20 the EDR reports* → evento a mitad de sesión.",
    ref: T + "continuous-authorization",
    tags: ["zero-trust", "continuous-authorization", "edr"]
  },
  {
    id: "2.6-03",
    obj: "2.6",
    type: "single",
    diff: 2,
    stem: "A sales manager travels abroad frequently and occasionally uses the payroll application. The security team wants to protect payroll without blocking her legitimate access while traveling. Which control BEST aligns with zero trust principles?",
    stem_es: "Una directora comercial viaja al extranjero con frecuencia y usa de vez en cuando la aplicación de nóminas. Seguridad quiere protegerla sin bloquear su acceso legítimo durante los viajes. ¿Qué control se alinea MEJOR con los principios Zero Trust?",
    choices: [
      "Require step-up authentication with a FIDO2 key when access comes from a new location or device",
      "Block all access to the payroll application from any country outside the headquarters region",
      "Extend the session lifetime so the manager needs to authenticate less often while abroad",
      "Allow access only through the corporate VPN and trust every session that arrives through it"
    ],
    answer: 0,
    rationale: [
      "Context-based reauthentication: el cambio de contexto (ubicación o equipo nuevo) exige un factor resistente a phishing sin impedir el viaje legítimo.",
      "Bloquear por país incumple el requisito de no impedir el acceso legítimo en viajes.",
      "Alargar la sesión reduce la seguridad justo cuando el contexto es más arriesgado.",
      "Confiar en todo lo que llega por la VPN es confianza implícita por ubicación de red: lo contrario de Zero Trust."
    ],
    explanation: "**Context-based reauthentication** (*step-up*): pedir de nuevo un factor fuerte cuando cambia el riesgo. Pistas: *without blocking legitimate access* + *new location or device*.",
    ref: T + "context-reauth",
    tags: ["zero-trust", "step-up", "context-reauth"]
  },
  {
    id: "2.6-04",
    obj: "2.6",
    type: "single",
    diff: 2,
    stem: "A company's application servers autoscale across two cloud regions and an on-premises VMware cluster, so their IP addresses change several times a day. After a ransomware incident spread laterally over SMB, the architect must restrict east-west traffic to approved application flows. Which approach is MOST appropriate?",
    stem_es: "Los servidores de aplicación de una empresa escalan automáticamente entre dos regiones cloud y un clúster VMware local, de modo que sus IP cambian varias veces al día. Tras un ransomware que se propagó lateralmente por SMB, el arquitecto debe limitar el tráfico este-oeste a los flujos aprobados. ¿Qué enfoque es el MÁS apropiado?",
    choices: [
      "Create one VLAN per department and filter traffic between VLANs on the core firewall",
      "Upgrade the perimeter next-generation firewall and enable intrusion prevention",
      "Deploy identity-based microsegmentation that enforces policy by workload labels with default deny",
      "Maintain IP-based allowlists on each server's host firewall and update them in a weekly change window"
    ],
    answer: 2,
    rationale: [
      "Las VLAN son segmentación gruesa: dentro de cada una todo sigue hablando con todo, y no siguen a cargas que cambian de IP.",
      "El firewall perimetral ve el tráfico norte-sur; el movimiento lateral este-oeste no pasa por él.",
      "La microsegmentación por identidad o etiquetas sigue a la carga aunque cambie su IP y deja el este-oeste en default deny salvo los flujos aprobados.",
      "Si las IP cambian varias veces al día, una lista semanal estará siempre desfasada."
    ],
    explanation: "*IP addresses change several times a day* + *east-west* + *spread laterally* → **microsegmentación identity-based / software-defined**.",
    ref: T + "microsegmentation",
    tags: ["zero-trust", "microsegmentation", "lateral-movement"]
  },
  {
    id: "2.6-05",
    obj: "2.6",
    type: "single",
    diff: 2,
    stem: "A company gives 300 contractors remote access through an SSL VPN concentrator that is exposed to the internet and has been targeted by repeated exploit attempts. Contractors need only two internal web applications, often from devices the company does not manage. Which solution BEST addresses these issues?",
    stem_es: "Una empresa da acceso remoto a 300 contratistas mediante un concentrador SSL VPN expuesto a Internet que sufre intentos de explotación repetidos. Los contratistas solo necesitan dos aplicaciones web internas, a menudo desde equipos que la empresa no gestiona. ¿Qué solución resuelve MEJOR estos problemas?",
    choices: [
      "Add MFA to the SSL VPN and restrict all contractors to a dedicated VPN address pool with ACLs",
      "Deploy clientless ZTNA that brokers access to the two applications through outbound-only connectors",
      "Replace the SSL VPN with an always-on VPN client installed on every contractor device",
      "Publish both applications directly on the internet behind a cloud web application firewall with geo-blocking"
    ],
    answer: 1,
    rationale: [
      "El MFA mejora la autenticación, pero el concentrador sigue expuesto y la VPN sigue dando acceso de red.",
      "ZTNA da acceso solo a esas dos apps y por sesión; el connector solo sale hacia el broker (sin puertos expuestos) y el modo clientless sirve para equipos no gestionados.",
      "Always-on VPN obliga a instalar el cliente en equipos que la empresa no gestiona y sigue dando acceso de red.",
      "Publicar las apps amplía la superficie de ataque y no aplica identidad ni postura por sesión."
    ],
    explanation: "Tres pistas llevan a **ZTNA clientless**: *exposed concentrator* (connectors de salida), *only two internal web applications* (acceso por app) y *devices the company does not manage* (sin agente).",
    ref: T + "vpn-ztna",
    tags: ["zero-trust", "ztna", "vpn"]
  },
  {
    id: "2.6-06",
    obj: "2.6",
    type: "single",
    diff: 1,
    stem: "A government agency requires that its managed laptops always send traffic through corporate inspection, even on hotel Wi-Fi and before the user signs in, so that management tools can reach the device. Users must not be able to disable this. Which technology BEST meets the requirement?",
    stem_es: "Una agencia gubernamental exige que sus portátiles gestionados envíen siempre el tráfico por la inspección corporativa, incluso en el Wi-Fi de un hotel y antes de que el usuario inicie sesión, para que las herramientas de gestión lleguen al equipo. Los usuarios no deben poder desactivarlo. ¿Qué tecnología cumple MEJOR?",
    choices: [
      "Split-tunnel remote-access VPN that users start on demand",
      "Clientless ZTNA portal for each internal web application",
      "Reverse proxy CASB integrated with the identity provider",
      "Always-on VPN with a device tunnel"
    ],
    answer: 3,
    rationale: [
      "A demanda y con split tunnel: el usuario decide cuándo conecta y no todo el tráfico pasa por la inspección.",
      "El ZTNA clientless da acceso a apps web concretas; no fuerza todo el tráfico ni conecta antes del login.",
      "El reverse proxy CASB controla sesiones de apps sancionadas, no el tráfico del dispositivo.",
      "La always-on VPN conecta sola y el usuario no la desactiva; el device tunnel se establece antes del inicio de sesión para la gestión."
    ],
    explanation: "**Always-on VPN**: conexión automática, no desactivable y, con *device tunnel*, anterior al login. Ojo: sigue siendo acceso de red; no sustituye a ZTNA para el acceso por aplicación.",
    ref: T + "vpn-ztna",
    tags: ["always-on-vpn", "network-architecture"]
  },
  {
    id: "2.6-07",
    obj: "2.6",
    type: "single",
    diff: 3,
    stem: "During a zero trust assessment, a tester replays a token obtained from the inventory API against the payroll API and receives employee data. The decoded token payload is shown below.<pre>{\n  \"iss\": \"https://idp.example.com\",\n  \"sub\": \"svc-reporting\",\n  \"aud\": \"inventory-api\",\n  \"scope\": \"inventory.read\",\n  \"exp\": 1767225600\n}</pre>The signature is valid and the token has not expired. Which of the following is the MOST likely root cause?",
    stem_es: "En una evaluación Zero Trust, un tester reutiliza contra la API de nóminas un token obtenido de la API de inventario y recibe datos de empleados. Se muestra el payload decodificado. La firma es válida y el token no ha caducado. ¿Cuál es la causa raíz MÁS probable?",
    choices: [
      "The payroll API does not validate the audience and scope claims of incoming tokens",
      "The identity provider signs its tokens with RS256 instead of a shared symmetric algorithm",
      "The token is not encrypted with JWE, so its claims are visible to the tester",
      "The token lifetime is too long, which allows the token to be replayed"
    ],
    answer: 0,
    rationale: [
      "El token dice aud = inventory-api y scope inventory.read: la API de nóminas debería rechazarlo. Si lo acepta, no valida audience ni scopes.",
      "RS256 (asimétrico) es buena práctica: el emisor firma con su clave privada y cada API verifica con la pública.",
      "Cifrar el token oculta los claims, pero no impide que una API acepte un token que no es para ella.",
      "El token estaba vigente; su duración no explica que otra API lo acepte."
    ],
    explanation: "**API integration and validation**: cada servicio valida el token completo (firma, iss, **aud**, exp, scopes) y no confía en él solo porque «viene de dentro». Pista: *token from the inventory API … against the payroll API*.",
    ref: T + "zt-api",
    tags: ["zero-trust", "api-validation", "jwt"]
  },
  {
    id: "2.6-08",
    obj: "2.6",
    type: "multi",
    diff: 2,
    stem: "A zero trust policy engine must reliably determine whether a device requesting access is a corporate-managed laptop in a healthy state. Which of the following provide the STRONGEST signals for this decision?",
    stem_es: "Un policy engine Zero Trust debe determinar con fiabilidad si el dispositivo que pide acceso es un portátil corporativo gestionado y en buen estado. ¿Qué opciones aportan las señales MÁS FUERTES para esa decisión?",
    choices: [
      "A device certificate issued at MDM enrollment and bound to the laptop's TPM",
      "The device's MAC address compared against an allowlist",
      "MDM compliance status consumed by the policy engine through an authenticated API",
      "A hostname that follows the corporate naming convention",
      "A source IP address inside the corporate network range",
      "A browser user-agent string that reports a supported operating system"
    ],
    answer: [0, 2],
    rationale: [
      "Un certificado ligado al TPM no se puede exportar ni copiar: identifica de forma fuerte al equipo gestionado.",
      "La MAC se falsifica con facilidad.",
      "El estado de cumplimiento de MDM (parches, cifrado, EDR) es la señal de postura que pide NIST, y llega íntegra por una API autenticada.",
      "El nombre de equipo lo puede poner cualquiera.",
      "La IP indica ubicación, no identidad, y Zero Trust no confía en la ubicación de red.",
      "El user-agent lo controla el cliente y se cambia trivialmente."
    ],
    explanation: "**Asset identification**: identidad criptográfica del dispositivo (certificado en TPM) + **postura** desde MDM/EDR. MAC, hostname, IP y user-agent son falsificables o solo indican ubicación.",
    ref: T + "asset-management",
    tags: ["zero-trust", "asset-management", "device-identity"]
  },
  {
    id: "2.6-09",
    obj: "2.6",
    type: "single",
    diff: 3,
    stem: "A cloud architect attaches the following policy to the S3 VPC endpoint used by all workloads:<pre>{\n  \"Statement\": [{\n    \"Effect\": \"Allow\",\n    \"Principal\": \"*\",\n    \"Action\": \"s3:*\",\n    \"Resource\": \"*\",\n    \"Condition\": {\n      \"StringEquals\": { \"aws:ResourceOrgID\": \"o-a1b2c3d4e5\" }\n    }\n  }]\n}</pre>Which data perimeter objective does this policy primarily enforce?",
    stem_es: "Un arquitecto cloud asocia esta política al VPC endpoint de S3 que usan todas las cargas de trabajo. ¿Qué objetivo de data perimeter aplica principalmente?",
    choices: [
      "Only identities from the organization can access the organization's buckets",
      "Requests to the organization's buckets must come from expected networks",
      "Traffic from the company's networks can reach only buckets owned by the organization",
      "All objects in the organization's buckets are encrypted at rest with customer-managed keys"
    ],
    answer: 2,
    rationale: [
      "Eso es trusted identities: se implementa con aws:PrincipalOrgID en políticas de recursos o RCP.",
      "Eso es expected networks: aws:SourceIp o aws:SourceVpc en SCP o RCP.",
      "aws:ResourceOrgID en la política del endpoint solo permite, desde tus redes, peticiones a recursos de tu organización: frena la exfiltración a buckets de terceros (trusted resources).",
      "La política no menciona cifrado ni claves."
    ],
    explanation: "**Data perimeter**: `aws:ResourceOrgID` = **trusted resources**; `aws:PrincipalOrgID` = trusted identities; `aws:SourceIp`/`aws:SourceVpc` = expected networks. Pista: la política está en el **VPC endpoint** (tus redes) y condiciona el **recurso**.",
    ref: T + "data-perimeter",
    tags: ["zero-trust", "data-perimeter", "aws"]
  },
  {
    id: "2.6-10",
    obj: "2.6",
    type: "single",
    diff: 3,
    stem: "A retailer's cardholder data environment (CDE) is reachable from the entire administrator subnet through the corporate VPN. As part of a zero trust redesign, the architect must reduce the risk posed by compromised administrator credentials while keeping administration possible. Which design BEST applies zero trust to this secure zone?",
    stem_es: "El entorno de datos de tarjetas (CDE) de un minorista es alcanzable desde toda la subred de administradores a través de la VPN corporativa. En un rediseño Zero Trust, el arquitecto debe reducir el riesgo de credenciales de administrador comprometidas sin impedir la administración. ¿Qué diseño aplica MEJOR Zero Trust a esta zona segura?",
    choices: [
      "Move the CDE to its own VLAN and allow the whole administrator subnet through a stateful firewall ACL",
      "Make a PAM gateway the only PEP into the CDE, with per-session authorization and recording",
      "Encrypt the CDE databases at rest with customer-managed keys and rotate the keys quarterly",
      "Require administrators to change their passwords every 30 days and enforce stronger complexity rules"
    ],
    answer: 1,
    rationale: [
      "Una VLAN con una ACL para toda la subred de administración mantiene la confianza implícita por ubicación: cualquier credencial robada en esa subred llega al CDE.",
      "La secure zone solo se cruza por un PEP: cada sesión se autoriza (identidad, MFA, postura, justificación), se graba y se puede cortar; una credencial robada ya no basta.",
      "El cifrado en reposo no controla quién administra el entorno.",
      "Cambiar contraseñas cada poco no detiene el uso de una credencial ya robada y hoy se desaconseja como control principal."
    ],
    explanation: "**Secure zone** en Zero Trust: un enclave pequeño al que solo se entra por un **PEP** con autorización por sesión y monitorización (PAM o ZTNA). Pista: *reachable from the entire administrator subnet* = implicit trust zone demasiado grande.",
    ref: T + "secure-zones",
    tags: ["zero-trust", "secure-zone", "pam"]
  },
  {
    id: "2.6-11",
    obj: "2.6",
    type: "single",
    diff: 2,
    stem: "A retailer with 150 stores backhauls all store internet and SaaS traffic over MPLS to a headquarters firewall stack. SaaS performance is poor, the MPLS contracts expire next year, and remote employees use a separate VPN. The CIO wants a consistent security policy for stores and remote users. Which architecture BEST meets these goals?",
    stem_es: "Un minorista con 150 tiendas envía todo el tráfico de Internet y SaaS por MPLS hasta los firewalls de la sede. El rendimiento de SaaS es malo, los contratos MPLS vencen el año que viene y los teletrabajadores usan una VPN aparte. El CIO quiere una política de seguridad coherente para tiendas y usuarios remotos. ¿Qué arquitectura cumple MEJOR estos objetivos?",
    choices: [
      "SASE: SD-WAN with local breakout at each store and cloud-delivered SWG, CASB, ZTNA and FWaaS",
      "Larger MPLS circuits to headquarters and an additional firewall cluster for capacity",
      "SD-WAN with direct internet access at each store and no additional inspection",
      "A standalone next-generation firewall at every store, each one configured and managed by local IT staff"
    ],
    answer: 0,
    rationale: [
      "SASE combina SD-WAN (salida local, menos latencia, adiós al MPLS) con SSE en la nube: la misma política para tiendas y teletrabajadores.",
      "Mantiene el backhaul y la latencia hacia SaaS y no unifica a los usuarios remotos.",
      "SD-WAN sola no inspecciona: la salida directa sin seguridad abre un agujero.",
      "Firewalls locales gestionados por separado dan políticas incoherentes y no cubren a los usuarios remotos."
    ],
    explanation: "*Backhauls … SaaS performance is poor* + *MPLS contracts expire* + *consistent policy for stores and remote users* → **SASE = SD-WAN + SSE**.",
    ref: T + "sase",
    tags: ["deperimeterization", "sase", "sd-wan"]
  },
  {
    id: "2.6-12",
    obj: "2.6",
    type: "single",
    diff: 1,
    stem: "A data center team wants a centralized controller to program forwarding rules on all switches through APIs, so that security policies such as workload isolation can be pushed automatically. Which technology does this describe?",
    stem_es: "Un equipo de centro de datos quiere un controlador centralizado que programe por API las reglas de reenvío de todos los switches, para desplegar automáticamente políticas como el aislamiento de cargas. ¿Qué tecnología describe?",
    choices: [
      "Security service edge (SSE)",
      "Network access control (NAC)",
      "Software-defined networking (SDN)",
      "Software-defined wide area network (SD-WAN)"
    ],
    answer: 2,
    rationale: [
      "SSE es un conjunto de servicios de seguridad entregados desde la nube (SWG, CASB, ZTNA).",
      "NAC decide qué dispositivos se conectan a la red; no programa el reenvío de los switches.",
      "SDN separa el control plane (controller central) del data plane y lo programa mediante APIs northbound y southbound.",
      "SD-WAN aplica ideas de SDN al WAN entre sedes, no al reenvío dentro del centro de datos."
    ],
    explanation: "*Centralized controller* + *program forwarding rules through APIs* → **SDN**. Riesgo asociado: el controller es un objetivo de alto valor que hay que proteger.",
    ref: T + "sdn",
    tags: ["deperimeterization", "sdn"]
  },
  {
    id: "2.6-13",
    obj: "2.6",
    type: "single",
    diff: 2,
    stem: "Before writing access policies for a new claims-processing platform, a zero trust architect documents which users, services and devices need which operations on which data objects, and under what conditions. Which activity is the architect performing?",
    stem_es: "Antes de escribir las políticas de acceso de una nueva plataforma de siniestros, un arquitecto Zero Trust documenta qué usuarios, servicios y dispositivos necesitan qué operaciones sobre qué objetos de datos y en qué condiciones. ¿Qué actividad está realizando?",
    choices: [
      "Data classification and labeling",
      "Network segmentation by subnet",
      "Vulnerability assessment of the platform",
      "Defining subject-object relationships"
    ],
    answer: 3,
    rationale: [
      "Clasificar indica qué datos son sensibles, pero no quién puede hacer qué con ellos.",
      "Segmentar por subred es una decisión de red basada en ubicación, no un mapa de quién accede a qué.",
      "La evaluación de vulnerabilidades busca debilidades técnicas; no define accesos.",
      "Sujeto + operación + objeto + condiciones es exactamente definir relaciones sujeto-objeto, la base de las políticas de mínimo privilegio."
    ],
    explanation: "**Defining subject-object relationships** (mapeo de flujos de transacción, método Kipling) precede a las políticas Zero Trust.",
    ref: T + "subject-object",
    tags: ["zero-trust", "subject-object", "least-privilege"]
  },
  {
    id: "2.6-14",
    obj: "2.6",
    type: "order",
    diff: 2,
    stem: "A hybrid company is replacing its remote-access VPN with zero trust. Place the following roadmap steps in the MOST logical order.",
    stem_es: "Una empresa híbrida sustituye su VPN de acceso remoto por Zero Trust. Ordena los pasos de la hoja de ruta de la forma MÁS lógica.",
    items: [
      "Inventory subjects, devices, applications and data flows",
      "Define subject-object relationships and draft access policies",
      "Integrate identity and device-posture signals with the policy engine",
      "Pilot ZTNA for a few applications with policies in monitor mode",
      "Enforce the policies, extend microsegmentation and migrate the remaining users",
      "Decommission the VPN concentrator and measure maturity against the CISA ZTMM"
    ],
    explanation: "Sin inventario no hay políticas; sin relaciones sujeto-objeto no sabes qué permitir; el PE necesita señales antes de decidir; se pilota en modo monitor antes de aplicar; y la VPN se retira cuando todo está cubierto. NIST SP 800-207 (§7.3) sigue la misma lógica: actores y activos, procesos y riesgos, políticas, soluciones candidatas, despliegue inicial con monitorización y expansión.",
    ref: T + "zero-trust",
    tags: ["zero-trust", "roadmap", "cisa-ztmm"]
  },
  {
    id: "2.6-15",
    obj: "2.6",
    type: "multi",
    diff: 2,
    stem: "A company is evaluating a security service edge (SSE) platform to protect users wherever they work. Which of the following are core SSE capabilities?",
    stem_es: "Una empresa evalúa una plataforma de security service edge (SSE) para proteger a los usuarios trabajen donde trabajen. ¿Cuáles de las siguientes son capacidades centrales de SSE?",
    choices: [
      "Secure web gateway (SWG)",
      "SD-WAN edge appliances",
      "Cloud access security broker (CASB)",
      "MPLS circuit management",
      "Zero trust network access (ZTNA)",
      "SDN controller for the data center"
    ],
    answer: [0, 2, 4],
    rationale: [
      "SWG: filtrado y protección web desde la nube; pieza central de SSE.",
      "SD-WAN es la parte de red de SASE, no de SSE.",
      "CASB: visibilidad y control del uso de SaaS; pieza central de SSE.",
      "La gestión de circuitos MPLS es conectividad, no un servicio de seguridad.",
      "ZTNA: acceso por aplicación a recursos privados; pieza central de SSE.",
      "Un controller SDN pertenece a la red del centro de datos, no a SSE."
    ],
    explanation: "**SSE = SWG + CASB + ZTNA** (a menudo con FWaaS y DLP). **SASE = SSE + SD-WAN**.",
    ref: T + "sase",
    tags: ["deperimeterization", "sse", "sase"]
  }
];
