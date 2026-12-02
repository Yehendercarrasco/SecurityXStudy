// scripts/glossary/w06.mjs — Semana 06: Cloud security (2.5) + Zero Trust (2.6)
export default [
  {
    en: "Shared responsibility model",
    es: "Modelo de responsabilidad compartida",
    def: "Reparto de tareas de seguridad entre proveedor y cliente según el modelo (IaaS, PaaS, SaaS). Datos, identidades y configuración son siempre del cliente.",
    ex: "Under the **shared responsibility model**, the customer remains responsible for data classification in the SaaS application."
  },
  {
    en: "Cloud access security broker (CASB)",
    es: "Intermediario de seguridad de acceso a la nube",
    def: "Punto de control entre usuarios y servicios cloud que aporta visibilidad, cumplimiento, DLP y protección frente a amenazas.",
    ex: "The company deployed a **CASB** to gain visibility into cloud usage and enforce DLP policies."
  },
  {
    en: "API-based CASB",
    es: "CASB basado en API (fuera de banda)",
    def: "Modo de CASB que se conecta a la API del tenant SaaS: ve datos en reposo y el histórico y remedia después, pero no bloquea en línea.",
    ex: "An **API-based CASB** can retroactively scan files that were shared publicly before it was deployed."
  },
  {
    en: "Forward proxy (CASB)",
    es: "Proxy de salida",
    def: "Modo inline en el que el tráfico del equipo gestionado pasa por el CASB/SWG antes de llegar a cualquier app cloud; ve también el shadow IT.",
    ex: "A **forward proxy** with TLS inspection can block uploads to personal storage from managed laptops."
  },
  {
    en: "Reverse proxy (CASB)",
    es: "Proxy inverso delante de la app",
    def: "Modo inline en el que el IdP redirige la sesión de una app sancionada a través del CASB; aplica controles de sesión sin agente.",
    ex: "A **reverse proxy** CASB lets contractors view the CRM from unmanaged devices but blocks downloads."
  },
  {
    en: "Shadow IT",
    es: "TI en la sombra",
    def: "Uso de servicios o aplicaciones sin aprobación de IT; se detecta analizando logs de firewall, proxy y DNS con la función de discovery del CASB.",
    ex: "Analyzing proxy logs revealed significant **shadow IT**, including unsanctioned file-sharing apps."
  },
  {
    en: "CI/CD pipeline",
    es: "Pipeline de integración y despliegue continuos",
    def: "Cadena automatizada que construye, prueba y despliega código e infraestructura; debe protegerse como un sistema de producción.",
    ex: "The **CI/CD pipeline** should use short-lived OIDC tokens instead of long-lived cloud access keys."
  },
  {
    en: "Infrastructure as code (IaC)",
    es: "Infraestructura como código",
    def: "Definir infraestructura en archivos versionados (Terraform, CloudFormation) para crearla de forma repetible, revisable y auditable.",
    ex: "Using **IaC**, the team can scan templates for misconfigurations before anything is provisioned."
  },
  {
    en: "Terraform state",
    es: "Archivo de estado de Terraform",
    def: "Registro del mapeo entre el código y los recursos reales; puede contener secretos en claro, así que va a un backend remoto cifrado, versionado y con bloqueo.",
    ex: "The **state file** contained plaintext database credentials and was moved to an encrypted remote backend with **state locking**."
  },
  {
    en: "Configuration drift (to detect / remediate drift)",
    es: "Deriva de configuración",
    def: "Diferencia entre el estado declarado en el código y la configuración real, normalmente por cambios manuales.",
    ex: "A scheduled `terraform plan -refresh-only` helps **detect drift** caused by manual console changes."
  },
  {
    en: "Policy as code",
    es: "Política como código",
    def: "Reglas de seguridad escritas como código (OPA/Rego, Sentinel) que el pipeline evalúa automáticamente sobre planes o manifiestos.",
    ex: "**Policy as code** failed the pipeline because the plan created a publicly accessible bucket."
  },
  {
    en: "Idempotent",
    es: "Idempotente",
    def: "Operación que produce el mismo resultado se ejecute una o varias veces; los módulos de Ansible describen el estado deseado.",
    ex: "Because the playbook is **idempotent**, running it again reports no changes on compliant servers."
  },
  {
    en: "Ansible Vault",
    es: "Bóveda de Ansible",
    def: "Función de Ansible que cifra variables y archivos con secretos (AES256) para poder guardarlos junto a los playbooks.",
    ex: "Store the database password with **Ansible Vault** and set `no_log: true` on the task."
  },
  {
    en: "Package monitoring",
    es: "Monitorización de paquetes",
    def: "Vigilancia continua de las dependencias de software: origen, versiones, CVE nuevas y paquetes maliciosos.",
    ex: "**Package monitoring** alerted the team that a dependency had published a malicious version."
  },
  {
    en: "Dependency confusion",
    es: "Confusión de dependencias",
    def: "Ataque que publica en un registro público un paquete con el nombre de uno interno y versión mayor para que el resolvedor lo prefiera.",
    ex: "Using scoped packages and a private registry with no public fallback prevents **dependency confusion**."
  },
  {
    en: "Typosquatting",
    es: "Typosquatting (suplantación por errata)",
    def: "Publicar paquetes o dominios con nombres casi idénticos a los legítimos para aprovechar errores al teclear.",
    ex: "The malicious library was a **typosquatting** variant of a popular HTTP package."
  },
  {
    en: "Software bill of materials (SBOM)",
    es: "Lista de materiales de software",
    def: "Inventario legible por máquina de los componentes de un software (formatos SPDX y CycloneDX).",
    ex: "With an **SBOM** for every release, the team identified the affected applications within minutes."
  },
  {
    en: "Image signing (to sign / verify an image)",
    es: "Firma de imágenes de contenedor",
    def: "Firmar criptográficamente una imagen (p. ej., con Sigstore/cosign) para que el clúster verifique quién la construyó antes de ejecutarla.",
    ex: "The admission policy **verifies the image signature** and rejects images not built by the CI pipeline."
  },
  {
    en: "Admission controller",
    es: "Controlador de admisión",
    def: "Componente de Kubernetes que intercepta peticiones a la API tras la autorización y puede modificarlas o rechazarlas según políticas.",
    ex: "A validating **admission controller** blocks pods that run as root."
  },
  {
    en: "Pod Security Standards",
    es: "Estándares de seguridad de pods",
    def: "Tres niveles de Kubernetes (privileged, baseline, restricted) que Pod Security Admission aplica por etiqueta de namespace.",
    ex: "Label the namespace to enforce the restricted **Pod Security Standard**."
  },
  {
    en: "NetworkPolicy",
    es: "Política de red de Kubernetes",
    def: "Objeto de Kubernetes que restringe el tráfico entre pods; sin políticas todo está permitido y requiere un CNI compatible.",
    ex: "Apply a default-deny **NetworkPolicy** and then allow only frontend-to-API traffic."
  },
  {
    en: "Execution role",
    es: "Rol de ejecución",
    def: "Identidad IAM con la que se ejecuta una función serverless; debe tener solo los permisos de esa función.",
    ex: "Each Lambda function should have its own least-privilege **execution role**."
  },
  {
    en: "Broken object level authorization (BOLA)",
    es: "Autorización a nivel de objeto rota",
    def: "Fallo de API (OWASP API1:2023) en el que el servidor no comprueba que el objeto pedido pertenece al usuario; el IDOR de las API.",
    ex: "Changing the invoice ID returned another customer's data, a clear case of **BOLA**."
  },
  {
    en: "OAuth scope",
    es: "Alcance OAuth",
    def: "Permiso grueso que limita lo que una aplicación cliente puede hacer con un token; no sustituye la autorización por objeto.",
    ex: "The token only includes the `invoices.read` **scope**, so write requests are rejected."
  },
  {
    en: "Rate limiting (to throttle requests)",
    es: "Limitación de tasa",
    def: "Limitar cuántas peticiones acepta una API por cliente e intervalo; al superarlo responde HTTP 429.",
    ex: "**Rate limiting** at the API gateway returned HTTP 429 to the client generating excessive requests."
  },
  {
    en: "Customer-managed key (CMK)",
    es: "Clave gestionada por el cliente",
    def: "Clave en el KMS del proveedor cuya política, rotación, deshabilitación y borrado controla el cliente.",
    ex: "A **customer-managed key** allows the security team to disable access to the data immediately."
  },
  {
    en: "Bring your own key (BYOK)",
    es: "Trae tu propia clave",
    def: "El cliente genera el material de clave en su HSM y lo importa al KMS del proveedor, que conserva una copia activa.",
    ex: "Compliance required **BYOK**, so the keys are generated on premises and imported into the cloud KMS."
  },
  {
    en: "Hold your own key (HYOK) / external key manager",
    es: "Mantén tu propia clave / gestor externo",
    def: "La clave nunca sale del HSM del cliente; el proveedor la solicita en cada operación. Si el gestor externo cae, los datos no se pueden leer.",
    ex: "With **HYOK**, the provider cannot decrypt the data without calling the company's external key manager."
  },
  {
    en: "Crypto-shredding (to crypto-shred)",
    es: "Borrado criptográfico",
    def: "Hacer ilegibles los datos destruyendo las claves que los cifran; útil cuando no puedes destruir físicamente los soportes.",
    ex: "Scheduling deletion of the CMK **crypto-shreds** all backups encrypted with it."
  },
  {
    en: "Bring your own license (BYOL)",
    es: "Trae tu propia licencia",
    def: "Usar en la nube licencias ya adquiridas; el cliente sigue respondiendo del cumplimiento de los términos del fabricante.",
    ex: "Moving the database under **BYOL** required dedicated hosts to stay compliant with per-core licensing."
  },
  {
    en: "Data exposure",
    es: "Exposición de datos",
    def: "Datos accesibles a quien no debería por una mala configuración (bucket público, snapshot compartido).",
    ex: "A CSPM alert flagged **data exposure** from a storage bucket with a public read policy."
  },
  {
    en: "Data leakage",
    es: "Fuga de datos",
    def: "Salida de datos por canales aparentemente legítimos (subidas a cuentas personales, chatbots); se combate con DLP.",
    ex: "Inline DLP on the CASB reduced **data leakage** to personal cloud storage."
  },
  {
    en: "Data remanence",
    es: "Remanencia de datos",
    def: "Datos residuales tras un borrado (snapshots, réplicas, discos reutilizados); se mitiga con crypto-shredding y borrado de copias.",
    ex: "To address **data remanence**, the team deleted all snapshots and destroyed the encryption key."
  },
  {
    en: "IMDSv2",
    es: "Servicio de metadatos de instancia v2",
    def: "Versión de sesión del metadata service de EC2: exige un token obtenido con PUT, lo que frena el robo de credenciales vía SSRF.",
    ex: "Enforcing **IMDSv2** with HttpTokens set to required mitigates SSRF attacks against instance metadata."
  },
  {
    en: "Preventative control (guardrail)",
    es: "Control preventivo",
    def: "Control que impide la acción en el momento de la llamada a la API, venga de donde venga (SCP, RCP, Azure Policy deny).",
    ex: "A **preventative** SCP denies disabling S3 Block Public Access in every account."
  },
  {
    en: "Detective control",
    es: "Control detectivo",
    def: "Control que identifica configuraciones o actividades no conformes después de que ocurren (Config rules, CSPM, alertas).",
    ex: "A **detective control** flags any instance launched without IMDSv2."
  },
  {
    en: "Proactive control",
    es: "Control proactivo",
    def: "Control que evalúa los recursos antes de aprovisionarlos y bloquea los no conformes (policy as code, CloudFormation Hooks).",
    ex: "A **proactive control** in the pipeline rejected the template before the bucket was created."
  },
  {
    en: "Cloud security posture management (CSPM)",
    es: "Gestión de la postura de seguridad cloud",
    def: "Herramienta que revisa de forma continua la configuración de las cuentas cloud contra benchmarks y normativas.",
    ex: "The **CSPM** identified 40 misconfigured resources across three cloud accounts."
  },
  {
    en: "Cloud-native application protection platform (CNAPP)",
    es: "Plataforma de protección de aplicaciones cloud-native",
    def: "Plataforma que une CSPM, CWPP, CIEM y escaneo de IaC para cubrir del código al runtime.",
    ex: "The CISO chose a **CNAPP** to consolidate posture, workload and entitlement findings."
  },
  {
    en: "Dedicated interconnect",
    es: "Interconexión dedicada",
    def: "Enlace privado entre la red del cliente y el proveedor (Direct Connect, ExpressRoute, Cloud Interconnect); no va cifrado por defecto.",
    ex: "Add MACsec or an IPsec VPN over the **dedicated interconnect** to encrypt traffic in transit."
  },
  {
    en: "Private endpoint",
    es: "Punto de conexión privado",
    def: "Interfaz con IP privada dentro de tu red para consumir un servicio PaaS/SaaS sin pasar por Internet (PrivateLink, Private Service Connect).",
    ex: "A **private endpoint** lets the application reach the storage service without traversing the internet."
  },
  {
    en: "CSA STAR / CAIQ",
    es: "Registro STAR / cuestionario CAIQ de la CSA",
    def: "Programa de garantía de la Cloud Security Alliance: el CAIQ es la autoevaluación (nivel 1) y el nivel 2 añade auditoría de terceros.",
    ex: "The vendor's **CSA STAR** Level 2 certification provided stronger assurance than its CAIQ answers."
  },
  {
    en: "Zero Trust architecture (ZTA)",
    es: "Arquitectura Zero Trust",
    def: "Arquitectura que elimina la confianza implícita por ubicación de red y decide cada acceso por sesión con política dinámica (NIST SP 800-207).",
    ex: "Moving to a **zero trust architecture**, every request is authenticated and authorized regardless of network location."
  },
  {
    en: "Policy engine (PE)",
    es: "Motor de políticas",
    def: "Componente de ZT que toma la decisión final de conceder, denegar o revocar el acceso usando el trust algorithm.",
    ex: "The **policy engine** denied access because the device was reported as noncompliant."
  },
  {
    en: "Policy administrator (PA)",
    es: "Administrador de políticas",
    def: "Componente de ZT que ejecuta la decisión del PE: establece o cierra la sesión dando órdenes al PEP y emite el token de sesión.",
    ex: "After the decision, the **policy administrator** instructed the gateway to terminate the session."
  },
  {
    en: "Policy enforcement point (PEP)",
    es: "Punto de aplicación de políticas",
    def: "Componente que habilita, vigila y corta la conexión entre el sujeto y el recurso (agente, gateway, proxy o portal).",
    ex: "The ZTNA connector acts as the **policy enforcement point** in front of the ERP application."
  },
  {
    en: "Implicit trust zone",
    es: "Zona de confianza implícita",
    def: "Área tras el PEP donde las entidades se consideran confiables; Zero Trust intenta que sea lo más pequeña posible.",
    ex: "Microsegmentation shrinks the **implicit trust zone** to a single application tier."
  },
  {
    en: "Continuous authorization",
    es: "Autorización continua",
    def: "Reevaluar la autorización durante toda la sesión cuando cambian las señales (riesgo, postura, ubicación), no solo al iniciar sesión.",
    ex: "With **continuous authorization**, the session was revoked minutes after the EDR flagged the laptop."
  },
  {
    en: "Step-up authentication (context-based reauthentication)",
    es: "Autenticación reforzada / reautenticación por contexto",
    def: "Pedir de nuevo un factor fuerte cuando el contexto cambia o el recurso es más sensible.",
    ex: "Accessing payroll from a new country triggers **step-up authentication** with a FIDO2 key."
  },
  {
    en: "Microsegmentation",
    es: "Microsegmentación",
    def: "Política de red a nivel de carga de trabajo, basada en identidad o etiquetas y aplicada por software, con default deny este-oeste.",
    ex: "**Microsegmentation** prevented the ransomware from moving laterally between application servers."
  },
  {
    en: "Zero Trust Network Access (ZTNA)",
    es: "Acceso a red Zero Trust",
    def: "Acceso por aplicación y por sesión mediante un broker que evalúa identidad y postura; las apps quedan ocultas tras conectores de salida.",
    ex: "The company replaced its remote-access VPN with **ZTNA** to stop exposing the VPN concentrator."
  },
  {
    en: "Always-on VPN",
    es: "VPN siempre activa",
    def: "VPN que se conecta automáticamente y que el usuario no puede desactivar; garantiza la inspección pero sigue dando acceso de red.",
    ex: "An **always-on VPN** device tunnel connects before the user signs in, so management tools always reach the laptop."
  },
  {
    en: "Data perimeter",
    es: "Perímetro de datos",
    def: "Guardrails que aseguran que solo identidades y recursos de confianza, desde redes esperadas, acceden a los datos.",
    ex: "The **data perimeter** blocks employees from copying data to buckets owned by other organizations."
  },
  {
    en: "Secure zone",
    es: "Zona segura (enclave)",
    def: "Segmento con controles reforzados (p. ej., el entorno de tarjetas) al que solo se accede a través de un PEP y con monitorización.",
    ex: "Administrators reach the cardholder **secure zone** only through a PAM-controlled jump host."
  },
  {
    en: "Deperimeterization",
    es: "Desperimetrización",
    def: "Reconocer que el perímetro de red ya no delimita la confianza y mover los controles a identidad, datos y dispositivos.",
    ex: "Cloud adoption and remote work accelerated **deperimeterization** across the enterprise."
  },
  {
    en: "Secure access service edge (SASE)",
    es: "Borde de servicio de acceso seguro",
    def: "Convergencia de SD-WAN y seguridad entregada desde la nube (SSE) en PoP cercanos al usuario, con una sola política.",
    ex: "**SASE** removed the need to backhaul branch traffic to headquarters for inspection."
  },
  {
    en: "Security service edge (SSE)",
    es: "Borde de servicio de seguridad",
    def: "La parte de seguridad de SASE: SWG, CASB y ZTNA (a menudo con FWaaS y DLP) entregados como servicio cloud.",
    ex: "The **SSE** platform consolidated the web gateway, CASB and ZTNA under one policy."
  },
  {
    en: "Software-defined wide area network (SD-WAN)",
    es: "WAN definida por software",
    def: "Overlay gestionado de forma central sobre varios transportes, con enrutamiento por aplicación; por sí solo no inspecciona el tráfico.",
    ex: "**SD-WAN** steers voice traffic over the best-performing link and enables local internet breakout."
  },
  {
    en: "Software-defined networking (SDN)",
    es: "Redes definidas por software",
    def: "Separación del control plane (controlador central) y el data plane (equipos que reenvían), programables por API.",
    ex: "Compromise of the **SDN** controller would give an attacker control over the entire data plane."
  },
  {
    en: "Subject-object relationship (to define / map)",
    es: "Relación sujeto-objeto",
    def: "Qué sujeto (usuario, servicio, dispositivo) puede hacer qué operación sobre qué objeto y en qué condiciones; base de las políticas ZT.",
    ex: "The architect **mapped subject-object relationships** for the payroll system before writing least-privilege policies."
  }
];
