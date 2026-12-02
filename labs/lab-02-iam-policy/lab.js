// labs/lab-02-iam-policy/lab.js — Lab 02: Enterprise access design (CAS-005 2.4, 3.1)
LabEngine.init({
  id: "lab-02",
  title: "Lab 02 — Enterprise access design",
  subtitle_es: "Diseñar el acceso de una empresa: RBAC vs ABAC, SoD, acceso condicional, service accounts, JML y JIT",
  objectives: ["2.4", "3.1"],
  minutes: 45,
  scenario:
    "<p>You are the new security architect at <strong>Altamira Logistics</strong>, a freight company with 4,200 employees, 600 contractors, three warehouses and a hybrid estate: on-premises Active Directory synchronized to a cloud IdP, AWS and Azure workloads, and 40 SaaS applications.</p>" +
    "<p>After a ransomware near-miss, the CISO asks you to redesign how access is <strong>granted, reviewed and removed</strong>. You will review requirements, policy files, logs and inventories, and make the decisions an architect would defend in front of the audit committee.</p>",
  scenario_es:
    "<p>Eres el nuevo arquitecto de seguridad de Altamira Logistics (4.200 empleados, 600 contractors, entorno híbrido con AD, IdP cloud, AWS, Azure y 40 SaaS). Tras un casi-incidente de ransomware, el CISO te pide rediseñar cómo se concede, revisa y retira el acceso. Revisarás requisitos, políticas, logs e inventarios y tomarás decisiones de arquitectura.</p>",
  skills: [
    "Elegir entre RBAC y ABAC según los requisitos (y detectar la role explosion)",
    "Detectar violaciones de separation of duties",
    "Situar PEP, PDP, PIP y PAP en una arquitectura real",
    "Leer políticas de acceso condicional y sign-in logs",
    "Diseñar service accounts y federación de workloads sin secretos estáticos",
    "Automatizar el ciclo joiner-mover-leaver y eliminar privilegios permanentes"
  ],
  steps: [
    {
      title: "Read the access requirements",
      body: "<p>The business has drafted the requirements for the new access model. The payments platform team asks which model they should build R3 on.</p>",
      artifact: {
        title: "access-requirements-v0.3.txt",
        lang: "text",
        content:
          "ALTAMIRA LOGISTICS — Access requirements (draft v0.3)\n\n" +
          "R1  All employees get email, intranet and HR self-service on day one.\n" +
          "R2  Warehouse supervisors can open the shift-planning app only for their own site.\n" +
          "R3  Payment approvals: the approver must be in Finance, the amount must be within\n" +
          "    the approver's limit, the request must come from a managed device, and the\n" +
          "    approver cannot be the person who created the payment.\n" +
          "R4  Contractors may access project documents only for the projects they are\n" +
          "    assigned to, and only between their contract start and end dates.\n" +
          "R5  Domain and cloud administrators must not hold standing privileges."
      },
      task: {
        type: "single",
        stem: "Which access control model BEST fits requirement R3?",
        stem_es: "¿Qué modelo de control de acceso encaja MEJOR con el requisito R3?",
        choices: [
          "Discretionary access control, letting each payment owner choose the approvers",
          "Mandatory access control with classification labels on every payment",
          "Attribute-based access control evaluated by a central policy engine",
          "Role-based access control with one role per approval limit and device type"
        ],
        answer: 2,
        rationale: [
          "Con DAC el dueño de cada pago decidiría quién aprueba: justo lo contrario de una regla corporativa con límites y segregación.",
          "MAC compara etiquetas y clearance; no expresa límites de importe, estado del dispositivo ni la regla de que creador y aprobador sean distintos.",
          "R3 combina atributos del sujeto (departamento, límite), del objeto (importe, creador) y del entorno (dispositivo gestionado): es la definición de ABAC, evaluado por un PDP.",
          "Un rol por cada límite y tipo de dispositivo es la receta de la role explosion, y aun así no expresaría «creador distinto del aprobador»."
        ],
        hint: "Cuenta cuántos atributos distintos aparecen en R3 y de dónde vienen: la persona, el pago, el dispositivo.",
        explanation: "R3 es un caso de manual de **ABAC**: atributos del sujeto, del objeto y del entorno, con una regla de **separation of duties** incluida."
      },
      debrief: "<p>En la práctica no se elige un único modelo: <strong>RBAC</strong> cubre R1 (birthright access por puesto) y la parte gruesa de R2, y <strong>ABAC</strong> añade las condiciones finas (sede, importe, dispositivo, fechas de contrato en R4). R5 no es un modelo sino una práctica: <strong>JIT access</strong>. Cuando el examen enfrenta «RBAC con muchos roles» a «ABAC», la pista para ABAC son los atributos de contexto.</p>"
    },
    {
      title: "Spot the role explosion",
      body: "<p>The current IGA tool exported the roles used by the accounts payable function. Auditors complain that nobody can explain who has access to what.</p>",
      artifact: {
        title: "iga-role-export.json",
        lang: "json",
        content:
          '{\n  "exportedAt": "2026-11-28T09:12:44Z",\n  "function": "Accounts payable",\n  "roles": [\n' +
          '    { "name": "AP-Clerk-MAD-Day",            "members": 14 },\n' +
          '    { "name": "AP-Clerk-MAD-Night",          "members": 3 },\n' +
          '    { "name": "AP-Clerk-MAD-Day-Contractor", "members": 2 },\n' +
          '    { "name": "AP-Clerk-MAD-Day-Laptop",     "members": 4 },\n' +
          '    { "name": "AP-Clerk-BCN-Day",            "members": 9 },\n' +
          '    { "name": "AP-Clerk-BCN-Night",          "members": 1 },\n' +
          '    { "name": "AP-Clerk-BCN-Day-Laptop",     "members": 2 },\n' +
          '    { "name": "AP-Clerk-VLC-Day",            "members": 6 },\n' +
          '    { "name": "AP-Clerk-VLC-Day-Temp",       "members": 1 }\n  ],\n' +
          '  "rolesInTenant": 1418,\n  "rolesWithOneMember": 611\n}'
      },
      task: {
        type: "single",
        stem: "The tenant holds 1,418 roles, 611 of them with a single member. Which redesign BEST addresses the problem?",
        stem_es: "El tenant tiene 1.418 roles, 611 con un solo miembro. ¿Qué rediseño resuelve MEJOR el problema?",
        choices: [
          "Adopt a stricter naming convention so that new roles are easier to find",
          "Merge them into one AP-Clerk role; move site, shift and device into ABAC rules",
          "Delete every role that has a single member during the next maintenance window",
          "Grant all AP clerks the AP-Supervisor role to reduce the number of roles"
        ],
        answer: 1,
        rationale: [
          "Un nombre más ordenado no reduce el número de roles ni la complejidad: solo la etiqueta mejor.",
          "Es role explosion: el contexto (sede, turno, tipo de trabajador, dispositivo) se ha metido en el nombre del rol. Un rol por función real y las variaciones como condiciones ABAC simplifican y se auditan mejor.",
          "Borrar a ciegas rompe accesos legítimos; antes hay que revisar con los dueños (access review) y rediseñar.",
          "Dar a todos el rol de supervisor viola least privilege: los clerks obtendrían permisos de aprobación."
        ],
        hint: "Compara los nombres: ¿qué cambia entre un rol y otro, la función o el contexto?",
        explanation: "**Role explosion**: roles que codifican contexto en el nombre. Solución: **roles de función + atributos (ABAC)**, con revisión de accesos antes de retirar nada."
      },
      debrief: "<p>Esta ingeniería de roles (<em>role mining</em>) se hace con datos: quién usa qué permiso realmente. El resultado típico es un modelo híbrido: pocos roles de negocio estables y políticas ABAC para sede, turno, dispositivo y tipo de contrato.</p>"
    },
    {
      title: "Find the separation of duties violation",
      body: "<p>Rule <code>SOD-07</code> says that nobody may create vendors and approve payments. Review the current assignments.</p>",
      artifact: {
        title: "finance-role-assignments.csv",
        lang: "csv",
        content:
          "# SoD rule SOD-07: Vendor-Master-Editor and Payment-Approver are mutually exclusive\n" +
          "user,roles,department,manager\n" +
          "a.molina,\"AP-Clerk\",Finance,j.serrano\n" +
          "j.serrano,\"Payment-Approver;AP-Supervisor\",Finance,c.ibarra\n" +
          "l.ortega,\"Vendor-Master-Editor;AP-Clerk\",Finance,j.serrano\n" +
          "p.navarro,\"Vendor-Master-Editor;Payment-Approver\",Finance,c.ibarra\n" +
          "r.campos,\"Treasury-Viewer;Payment-Approver\",Treasury,c.ibarra"
      },
      task: {
        type: "input",
        stem: "Which user violates rule SOD-07? Enter the username.",
        stem_es: "¿Qué usuario viola la regla SOD-07? Escribe el nombre de usuario.",
        accept: ["p.navarro", "pnavarro", "p. navarro"],
        normalize: "text",
        placeholder: "username",
        hint: "Busca a quien tenga a la vez los dos roles de la regla.",
        explanation: "**p.navarro** tiene Vendor-Master-Editor y Payment-Approver: podría dar de alta un proveedor falso y aprobar sus pagos. Es una violación de **static separation of duties**."
      },
      debrief: "<p>La SoD estática se impone en la asignación: el IGA debería impedirla o exigir una excepción aprobada y temporal. La dinámica impide activar ambos roles en la misma sesión. Y la política del PDP de pagos puede añadir una SoD a nivel de transacción: el aprobador no puede ser el creador del pago (requisito R3).</p>"
    },
    {
      title: "Place the decision and enforcement points",
      body: "<p>The payments platform will externalize authorization. Available components: a <strong>Kong API gateway</strong> in front of the services, an <strong>OPA</strong> cluster loaded with Rego policies, <strong>Workday</strong> (HR) and <strong>Intune</strong> (device compliance) as attribute sources, and a <strong>Git repository</strong> where policies are peer-reviewed and versioned.</p>",
      task: {
        type: "match",
        stem: "Match each component with its role in the authorization architecture.",
        stem_es: "Empareja cada componente con su papel en la arquitectura de autorización.",
        pairs: [
          ["Kong API gateway in front of the payment services", "Policy enforcement point (PEP)"],
          ["OPA cluster evaluating Rego policies", "Policy decision point (PDP)"],
          ["Workday and Intune attribute feeds", "Policy information point (PIP)"],
          ["Git repository with peer-reviewed policies", "Policy administration point (PAP)"]
        ],
        extra: ["Registration authority (RA)"],
        hint: "¿Quién está en el camino de la petición, quién decide, quién aporta datos y dónde se escriben las reglas?",
        explanation: "El gateway intercepta y aplica (**PEP**), OPA evalúa (**PDP**), RR. HH. y MDM aportan atributos (**PIP**) y el repositorio con revisión es donde se administran las políticas (**PAP**). La RA pertenece a la PKI, no a esta arquitectura."
      },
      debrief: "<p>En NIST SP 800-207 el PDP se divide en <em>policy engine</em> y <em>policy administrator</em>. Decide qué hace el PEP si OPA no responde: para pagos, <strong>fail-closed</strong> con un PDP redundante o un sidecar local. Y comprueba que ningún servicio de pagos sea accesible sin pasar por el gateway: sin mediación completa, el PDP no sirve.</p>"
    },
    {
      title: "Review the conditional access policy",
      body: "<p>The SOC flags a high-risk sign-in to the payments portal that succeeded without MFA. The relevant policy and the sign-in log entry are below (application IDs replaced by names).</p>",
      artifact: [
        {
          title: "CA-FIN-02.json (conditional access policy)",
          lang: "json",
          content:
            '{\n  "displayName": "CA-FIN-02 Finance apps: MFA + compliant device",\n' +
            '  "state": "enabledForReportingButNotEnforced",\n  "conditions": {\n' +
            '    "users": { "includeGroups": ["SG-Finance"], "excludeUsers": ["bg-admin-01", "bg-admin-02"] },\n' +
            '    "applications": { "includeApplications": ["SAP-Finance", "Payments-Portal"] },\n' +
            '    "signInRiskLevels": ["medium", "high"],\n    "clientAppTypes": ["all"]\n  },\n' +
            '  "grantControls": { "operator": "AND", "builtInControls": ["mfa", "compliantDevice"] }\n}'
        },
        {
          title: "sign-in log (simplified)",
          lang: "text",
          content:
            "2026-11-30T22:41:07Z user=l.ortega@altamira.example app=Payments-Portal\n" +
            "  ip=185.220.101.47 (anonymizer)  location=NL  signInRisk=high\n" +
            "  deviceCompliant=false  mfa=none  result=success\n" +
            "  conditionalAccess: CA-FIN-02 -> reportOnlyFailure"
        }
      ],
      task: {
        type: "single",
        stem: "Why did this high-risk sign-in succeed without MFA?",
        stem_es: "¿Por qué este inicio de sesión de alto riesgo tuvo éxito sin MFA?",
        choices: [
          "The policy is in report-only mode, so it logged the failure without enforcing it",
          "The user is excluded from the policy as one of the break-glass accounts",
          "Sign-in risk was evaluated as low, so the policy conditions did not apply",
          "The AND operator lets the user satisfy either MFA or device compliance"
        ],
        answer: 0,
        rationale: [
          "state = enabledForReportingButNotEnforced es el modo report-only: el log muestra reportOnlyFailure (la política habría bloqueado), pero no se aplicó.",
          "Las cuentas excluidas son bg-admin-01 y bg-admin-02; l.ortega no lo está.",
          "El log dice signInRisk=high, que está en signInRiskLevels: la política sí aplicaba.",
          "AND exige ambos controles; OR sería el que permite elegir uno."
        ],
        hint: "Lee el campo state de la política y el resultado que muestra el log.",
        explanation: "`enabledForReportingButNotEnforced` = **report-only**: registra lo que habría pasado (`reportOnlyFailure`) pero **no protege**."
      },
      debrief: "<p>Report-only es el primer paso correcto para medir el impacto, pero alguien tiene que programar el paso a <code>enabled</code>. Revisa periódicamente las políticas que siguen en report-only. Bien hecho por quien diseñó la exclusión de las dos cuentas break-glass. Y fíjate en el usuario: l.ortega aparecerá de nuevo en este lab.</p>"
    },
    {
      title: "Stop device code phishing",
      body: "<p>A sales employee reports that she typed a \"Teams meeting code\" from an email invitation at 08:01. Minutes later her mailbox was accessed from abroad.</p>",
      artifact: {
        title: "IdP sign-in log export (simplified)",
        lang: "text",
        content:
          "time                  user                       app                  protocol      ip            result\n" +
          "2026-11-29T08:02:11Z  m.ferrer@altamira.example  Microsoft Azure CLI  deviceCode    102.89.34.10  success\n" +
          "2026-11-29T08:02:55Z  m.ferrer@altamira.example  Exchange Online      refreshToken  102.89.34.10  success\n" +
          "2026-11-29T08:03:40Z  m.ferrer@altamira.example  SharePoint Online    refreshToken  102.89.34.10  success\n" +
          "# Nobody in Sales uses CLI tools. The device code flow is used only by 12 meeting-room devices."
      },
      task: {
        type: "single",
        stem: "Which control BEST prevents this attack pattern with minimal business impact?",
        stem_es: "¿Qué control evita MEJOR este patrón de ataque con el mínimo impacto en el negocio?",
        choices: [
          "Force every user in the Sales department to reset their password today",
          "Disable refresh tokens tenant-wide so that stolen sessions expire quickly",
          "Block device code flow via conditional access except for meeting rooms",
          "Add the attacker's IP address to a blocked named location in the IdP"
        ],
        answer: 2,
        rationale: [
          "El atacante no necesita la contraseña: solo que la víctima introduzca el código. Resetear contraseñas no impide que el engaño funcione con la siguiente persona.",
          "Romper los refresh tokens de todo el tenant afecta a todos los usuarios y no evita la emisión inicial del token mediante el código.",
          "La condición de authentication flows permite bloquear el device code flow, que nadie en Ventas necesita, exceptuando solo las cuentas de las salas. Microsoft recomienda bloquearlo donde sea posible.",
          "El atacante cambiará de IP en minutos: es una medida reactiva y frágil."
        ],
        hint: "¿Qué protocolo aparece en la primera línea y quién lo necesita de verdad?",
        explanation: "**Device code phishing**: el atacante inicia el flujo y consigue que la víctima introduzca el código en la página legítima. El control preventivo es **bloquear el device code flow** donde no se necesite."
      },
      debrief: "<p>Respuesta inmediata: revocar las sesiones y refresh tokens de m.ferrer y revisar qué datos se descargaron. Prevención: el bloqueo del flujo más concienciación sobre «códigos de reunión» que piden iniciar sesión.</p>"
    },
    {
      title: "Fix the service accounts",
      body: "<p>The inventory of non-human identities shows four critical accounts. Choose the BEST remediation for each.</p>",
      artifact: {
        title: "non-human-identities.txt",
        lang: "text",
        content:
          "account       platform      used by                          credential                       notes\n" +
          "svc-backup    AD (Windows)  backup agent on 6 file servers   password set in 2019, in script  member of Domain Admins; interactive logon allowed\n" +
          "etl-prod-key  AWS IAM user  GitHub Actions deploy pipeline   access key, 412 days old         stored as a repository secret\n" +
          "app-invoices  Azure VM      invoice API -> Blob storage      storage account key in config    key grants full access to the account\n" +
          "mtls-mesh     Kubernetes    service-to-service calls         one client cert, 2-year validity copied to 30 pods"
      },
      task: {
        type: "match",
        stem: "Match each account with the BEST remediation.",
        stem_es: "Empareja cada cuenta con su MEJOR remediación.",
        pairs: [
          ["svc-backup on six Windows file servers", "Group Managed Service Account with least privilege"],
          ["etl-prod-key used by the GitHub Actions pipeline", "Workload identity federation (OIDC) with a scoped role"],
          ["app-invoices key on the Azure VM", "Managed identity with a data-plane role on the storage"],
          ["mtls-mesh shared client certificate", "Short-lived certificates issued automatically per workload"]
        ],
        extra: ["Longer password stored in an encrypted configuration file"],
        hint: "La MEJOR respuesta no protege mejor el secreto: lo elimina.",
        explanation: "**gMSA** en AD, **workload identity federation** para CI/CD, **managed identity** en Azure y **certificados de vida corta por workload** (p. ej. el mTLS automático de un service mesh). El distractor solo esconde el secreto."
      },
      debrief: "<p>Cambiar el mecanismo no basta: svc-backup debe salir de Domain Admins y tener <em>Deny log on locally</em>; el rol de app-invoices debe ser de solo lectura si solo lee. Y todas las identidades no humanas necesitan dueño, inventario y revisión periódica.</p>"
    },
    {
      title: "Lock down the pipeline trust",
      body: "<p>The platform team proposes this trust policy for the new <code>prod-deploy</code> role, which can deploy to the production AWS account. Only the <code>billing-api</code> repository, in its <code>production</code> environment, should be able to use it.</p>",
      artifact: {
        title: "prod-deploy-trust-policy.json",
        lang: "json",
        content:
          '{\n  "Effect": "Allow",\n' +
          '  "Principal": { "Federated": "arn:aws:iam::111122223333:oidc-provider/token.actions.githubusercontent.com" },\n' +
          '  "Action": "sts:AssumeRoleWithWebIdentity",\n  "Condition": {\n' +
          '    "StringEquals": { "token.actions.githubusercontent.com:aud": "sts.amazonaws.com" },\n' +
          '    "StringLike":   { "token.actions.githubusercontent.com:sub": "repo:altamira/*" }\n  }\n}'
      },
      task: {
        type: "single",
        stem: "What is the MOST important change before approving this trust policy?",
        stem_es: "¿Cuál es el cambio MÁS importante antes de aprobar esta trust policy?",
        choices: [
          "Change the aud condition to the name of the GitHub organization",
          "Add an IP address condition with the GitHub-hosted runner ranges",
          "Restrict sub with StringEquals to repo:altamira/billing-api:environment:production",
          "Replace the OIDC provider with an access key for better stability"
        ],
        answer: 2,
        rationale: [
          "Para AWS STS, aud debe ser sts.amazonaws.com; cambiarlo rompería la federación sin limitar quién la usa.",
          "Los rangos de los runners alojados por GitHub son enormes y compartidos por todos sus clientes: no identifican a tu repositorio.",
          "Con repo:altamira/* cualquier repositorio de la organización, en cualquier rama, puede asumir el rol de despliegue en producción. Atar sub a un repositorio y entorno concretos aplica least privilege a la federación.",
          "Volver a una clave de larga duración reintroduce el problema que la federación eliminó."
        ],
        hint: "El emisor del token es el mismo para todos los repositorios de GitHub. ¿Qué claim distingue el tuyo?",
        explanation: "En **workload identity federation** la seguridad está en las **condiciones sobre los claims** (`sub`), lo más estrechas posible."
      },
      debrief: "<p>Complementos: reglas de protección del entorno <em>production</em> en GitHub (aprobación antes de desplegar) y un rol con permisos mínimos en lugar de permisos de administrador.</p>"
    },
    {
      title: "Trace a mover",
      body: "<p>l.ortega moved from Finance to Logistics planning on 1 October. Two months later, the audit job reports the following.</p>",
      artifact: {
        title: "jml-trace.log",
        lang: "text",
        content:
          "2026-10-01T06:00:12Z HRIS  event=TRANSFER employee=E10442 user=l.ortega\n" +
          "                         from=Finance/AP  to=Logistics/Planning  effective=2026-10-01\n" +
          "2026-10-01T06:00:40Z IGA   recompute E10442: +SG-Logistics-Planning (birthright)\n" +
          "2026-10-01T06:00:41Z SCIM  PATCH /Groups/7d1c03 op=add members=[l.ortega] -> 204\n" +
          "2026-11-28T10:15:03Z AUDIT l.ortega still member of: SG-Finance, AP-Clerk, Vendor-Master-Editor\n" +
          "2026-11-28T10:15:03Z AUDIT last use of Vendor-Master-Editor: 2026-11-27T16:42:10Z"
      },
      task: {
        type: "single",
        stem: "What is the MOST likely design gap?",
        stem_es: "¿Cuál es la carencia de diseño MÁS probable?",
        choices: [
          "The HRIS sent the transfer event with the wrong effective date",
          "SCIM can add members to groups but cannot remove them",
          "The mover workflow grants the new birthright access but never revokes the old one",
          "Vendor-Master-Editor should have been granted through JIT provisioning"
        ],
        answer: 2,
        rationale: [
          "La fecha efectiva coincide con el día en que se procesó el evento: el problema no está en RR. HH.",
          "SCIM PATCH admite op=remove sobre los miembros de un grupo; la limitación no es del protocolo.",
          "El IGA solo recalculó lo que añadir (+SG-Logistics-Planning) y nunca retiró el acceso del puesto anterior: privilege creep por un mover incompleto.",
          "JIT provisioning crea cuentas en el primer login; no tiene que ver con retirar roles antiguos (y no es lo mismo que JIT access)."
        ],
        hint: "Compara lo que el IGA añadió con lo que la auditoría encuentra dos meses después.",
        explanation: "**Privilege creep**: el flujo de mover añade y no quita. El acceso del puesto anterior debe retirarse automáticamente (o quedar pendiente de revisión con fecha límite) y el nuevo manager debe certificarlo."
      },
      debrief: "<p>El último uso de Vendor-Master-Editor fue ayer: alguien que ya no trabaja en Finanzas sigue editando datos maestros de proveedores, y con SG-Finance conserva acceso a aplicaciones financieras (de ahí su sign-in en el paso 5). Corrige el flujo y abre una revisión de accesos de todos los movers de los últimos 12 meses.</p>"
    },
    {
      title: "Order the leaver process",
      body: "<p>An employee is terminated involuntarily, effective immediately. Design the leaver sequence the automation must follow.</p>",
      task: {
        type: "order",
        stem: "Place the following leaver steps in the correct order.",
        stem_es: "Ordena los pasos de la baja (leaver) en el orden correcto.",
        items: [
          "HR records the termination in the HRIS (authoritative source)",
          "The IdP disables the account and revokes all sessions and refresh tokens",
          "SCIM deactivates the user in every connected SaaS application",
          "Shared secrets and service credentials the person knew are rotated",
          "Data ownership is transferred and the account is deleted after the retention period"
        ],
        hint: "Empieza por lo que dispara todo lo demás y termina por lo que solo puede hacerse cuando ya no hay riesgo.",
        explanation: "Primero la **fuente autoritativa** (para que el resto se dispare solo), luego el **corte inmediato en el IdP** (incluidos los tokens), la **propagación por SCIM**, la **rotación** de lo que la persona conocía y, al final, la limpieza tras la **retención**."
      },
      debrief: "<p>En la misma ventana del corte en el IdP se desactiva el badge en el PACS y se recuperan portátil y llaves FIDO2: la baja física también es parte del leaver. No borres la cuenta el primer día: la necesitarás para auditoría y posibles investigaciones.</p>"
    },
    {
      title: "Remove standing privileges",
      body: "<p>Requirement R5 says administrators must not hold standing privileges. This is the current state of privileged roles in the cloud tenant.</p>",
      artifact: {
        title: "privileged-role-assignments.txt",
        lang: "text",
        content:
          "Role                      Assignment  Members  MFA method        Last activation\n" +
          "Global Administrator      Permanent   9        SMS / push        n/a\n" +
          "Privileged Role Admin     Permanent   4        push              n/a\n" +
          "Exchange Administrator    Permanent   6        push              n/a\n" +
          "Security Reader           Permanent   22       push              n/a\n" +
          "Break-glass (2 accounts)  Permanent   2        FIDO2 (in safe)   never used"
      },
      task: {
        type: "single",
        stem: "Which change BEST meets requirement R5?",
        stem_es: "¿Qué cambio cumple MEJOR el requisito R5?",
        choices: [
          "Reduce the Global Administrator role from nine to five permanent members",
          "Make admin roles eligible-only, with time-bound activation, MFA and approval",
          "Replace SMS with push notifications for every administrator account",
          "Convert the two break-glass accounts into eligible assignments as well"
        ],
        answer: 1,
        rationale: [
          "Menos administradores permanentes reduce la superficie, pero sigue habiendo privilegios permanentes: no cumple R5.",
          "Es JIT access: los administradores son elegibles y activan el rol unas horas con MFA (mejor resistente a phishing), justificación y aprobación en los roles críticos. Fuera de esa ventana no hay privilegio que robar.",
          "Push también es vulnerable a phishing y a MFA fatigue, y el cambio no toca el privilegio permanente.",
          "Las break-glass deben seguir siendo permanentes y excluidas: su razón de ser es funcionar cuando todo lo demás (incluido el sistema de JIT o el MFA) falla."
        ],
        hint: "«Standing» significa permanente. ¿Qué opción elimina la permanencia sin romper la recuperación de emergencia?",
        explanation: "**Zero standing privileges** = **JIT access** (asignación elegible + activación temporal) gestionado con PAM/PIM; las break-glass son la excepción documentada y vigilada."
      },
      debrief: "<p>Combina JIT con acceso condicional (MFA resistente a phishing y dispositivo conforme o estación de administración dedicada) y alerta en cada activación. Security Reader (22 personas) también debería ser elegible o asignarse por grupo con revisión periódica.</p>"
    },
    {
      title: "Harden account recovery",
      body: "<p>The CFO's account was taken over last week. The help desk ticket tells the story.</p>",
      artifact: {
        title: "helpdesk-ticket-48213.txt",
        lang: "text",
        content:
          "Ticket #48213   2026-11-26 19:47   Channel: phone\n" +
          "Caller: \"This is Daniel Ruiz, CFO. I'm at the airport, lost my phone, I need my MFA reset now.\"\n" +
          "Agent verification: full name + employee ID + date of birth (all correct)\n" +
          "Action: all MFA methods deleted; temporary access pass sent by SMS to new number +34 6XX XXX 118\n" +
          "2026-11-26 19:52  New FIDO2 key registered for d.ruiz from 45.141.215.x (commercial VPN)"
      },
      task: {
        type: "single",
        stem: "Which control would have BEST prevented this account takeover?",
        stem_es: "¿Qué control habría evitado MEJOR esta toma de la cuenta?",
        choices: [
          "Ask two additional knowledge-based questions about the employee's history",
          "Require identity re-proofing or a callback to the number on file before any MFA reset",
          "Extend the temporary access pass lifetime so that executives are not rushed",
          "Allow MFA resets only during business hours in the employee's time zone"
        ],
        answer: 1,
        rationale: [
          "Más preguntas de conocimiento no ayudan: el atacante ya tenía el ID de empleado y la fecha de nacimiento, datos fáciles de conseguir.",
          "La recuperación debe ser tan fuerte como el alta: re-proofing (documento + biometría con liveness), devolución de llamada al número registrado o aprobación de un tercero verificado.",
          "Alargar la vida del pase temporal aumenta la ventana de abuso.",
          "El horario no verifica a nadie: el atacante simplemente llamaría por la mañana."
        ],
        hint: "¿Qué sabía el agente que no pudiera saber también un atacante?",
        explanation: "**Account recovery** es parte del **credential management** y del **identity proofing**: verificación fuera de banda o re-proofing antes de entregar una credencial nueva."
      },
      debrief: "<p>Es el patrón de muchos ataques recientes de ingeniería social contra el help desk. Añade una alerta para «MFA reset + nuevo método registrado desde una IP anónima» y un procedimiento reforzado para cuentas VIP y privilegiadas.</p>"
    },
    {
      title: "Audit the IAM logs",
      body: "<p>While investigating the payment approved during the risky sign-in, you open the application's authentication log.</p>",
      artifact: {
        title: "payments-app.log",
        lang: "text",
        content:
          "2026-11-30 22:41:07,118 INFO  auth  login ok user=l.ortega ip=185.220.101.47\n" +
          "2026-11-30 22:41:07,120 DEBUG auth  token=eyJhbGciOiJSUzI1NiIsImtpZCI6IjIwMjYtMTEtYSJ9.eyJpc3Mi... (full JWT)\n" +
          "2026-11-30 22:41:09,002 INFO  pay   approve payment=PAY-88121 amount=48200 user=l.ortega\n" +
          "2026-11-30 23:05:52,004 WARN  auth  login failed user=j.serrano password=\"Invierno2026!\""
      },
      task: {
        type: "multi",
        stem: "Which of the following changes to this logging are MOST urgent?",
        stem_es: "¿Qué cambios en este logging son MÁS urgentes?",
        choices: [
          "Stop logging bearer tokens; record the token's jti or a hash instead",
          "Switch the log level from INFO to DEBUG to capture more detail",
          "Never log submitted passwords, including those from failed attempts",
          "Keep these logs only on the application server to limit exposure",
          "Remove the user field from every entry to protect employee privacy",
          "Rotate the log file daily and delete it after 24 hours"
        ],
        answer: [0, 2],
        rationale: [
          "Un JWT completo es un bearer token: cualquiera que lea el log puede usarlo hasta que caduque.",
          "DEBUG es precisamente el nivel que está volcando el token: más detalle aquí significa más secretos.",
          "Una contraseña «fallida» suele ser la real con una errata; nunca se registra.",
          "Los logs locales se pierden, se manipulan y no se correlacionan: deben ir al SIEM, sin secretos.",
          "El usuario es imprescindible para la trazabilidad (accounting); se protege con control de acceso a los logs, no eliminándolo.",
          "Borrar a las 24 horas impide cualquier investigación y no cumple requisitos de retención."
        ],
        hint: "¿Qué dos líneas le darían a un atacante algo que pueda usar directamente?",
        explanation: "Lo más urgente es **dejar de registrar secretos** (tokens y contraseñas). Después: marcas de tiempo en **UTC**, un **correlation ID** y envío centralizado al SIEM."
      },
      debrief: "<p>Además: purga los logs ya escritos (contienen credenciales), rota la contraseña de j.serrano y revoca el token si sigue vigente. Las marcas de tiempo no indican zona horaria: sin UTC y sin un correlation ID costará unir el login de las 22:41 con el pago aprobado dos segundos después, que además merece revisarse con Finanzas.</p>"
    }
  ],
  takeaways: [
    "Elige el modelo por quién fija la regla: función → RBAC; contexto → ABAC. Combinarlos evita la role explosion.",
    "La separation of duties se impone en la asignación (IGA) y en la transacción (PDP).",
    "Report-only no protege: programa el paso a enabled y mantén dos cuentas break-glass vigiladas.",
    "Para service accounts, la MEJOR respuesta elimina el secreto: gMSA, managed identity, workload identity federation o certificados cortos.",
    "En la federación de workloads, la seguridad está en las condiciones sobre los claims (sub).",
    "Mover = añadir y QUITAR; leaver = deshabilitar, revocar tokens y desprovisionar por SCIM.",
    "Zero standing privileges: JIT con aprobación y MFA resistente a phishing; la recuperación de cuenta debe ser tan fuerte como el alta.",
    "Nunca registres secretos en los logs; registra en UTC y con correlation IDs."
  ],
  theory: [
    { label: "Semana 05 — Provisioning y JML", href: "../../semana-05-arch-access/teoria.html#provisioning" },
    { label: "Semana 05 — Service accounts", href: "../../semana-05-arch-access/teoria.html#service-accounts" },
    { label: "Semana 05 — Conditional access", href: "../../semana-05-arch-access/teoria.html#conditional-access" },
    { label: "Semana 05 — PDP y PEP", href: "../../semana-05-arch-access/teoria.html#pdp-pep" },
    { label: "Semana 05 — Access control models", href: "../../semana-05-arch-access/teoria.html#modelos" },
    { label: "Semana 05 — Logging and auditing", href: "../../semana-05-arch-access/teoria.html#logging" }
  ]
});
