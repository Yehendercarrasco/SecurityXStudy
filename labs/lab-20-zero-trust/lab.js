// labs/lab-20-zero-trust/lab.js — Migración de VPN a Zero Trust en una empresa híbrida (2.6, 2.5)
LabEngine.init({
  id: "lab-20",
  title: "Lab 20 — From VPN to Zero Trust",
  subtitle_es: "Migrar una empresa híbrida de la VPN a Zero Trust: inventario, PE/PA/PEP, señales, microsegmentación, APIs y SASE",
  objectives: ["2.6", "2.5"],
  minutes: 55,
  scenario:
    "<p><strong>Andes Logistics</strong> (1,800 employees) runs its headquarters in Santiago, 40 branches connected over MPLS, an on-premises data center (ERP, payroll, file servers) and workloads in AWS and Microsoft 365. Employees and 250 contractors reach internal applications through an SSL VPN concentrator that has needed two emergency patches this year.</p>" +
    "<p>After a contractor account was used to scan the internal network, the board approved a zero trust roadmap aligned with <strong>NIST SP 800-207</strong> and the <strong>CISA Zero Trust Maturity Model</strong>. You are the security architect leading the design.</p>",
  scenario_es:
    "<p>Andes Logistics (sede, 40 sucursales por MPLS, centro de datos propio, AWS y Microsoft 365) usa una SSL VPN para empleados y contratistas. Tras un escaneo interno desde una cuenta de contratista, el consejo aprueba una hoja de ruta Zero Trust alineada con NIST SP 800-207 y el CISA ZTMM. Diriges el diseño.</p>",
  skills: [
    "Explicar qué principio Zero Trust rompe una VPN de acceso a red",
    "Construir y depurar el inventario de activos",
    "Identificar PE, PA, PEP y fuentes de señal en productos reales",
    "Evaluar una petición de acceso contra una política con contexto",
    "Diseñar microsegmentación a partir de flujos reales",
    "Validar tokens entre APIs, elegir SASE y leer una política de data perimeter",
    "Ordenar una hoja de ruta de migración"
  ],
  steps: [
    {
      title: "Understand why the VPN is the problem",
      body:
        "<p>The incident started with a contractor account. The contractor only needs the <strong>track-and-trace</strong> web app at <code>10.10.9.30:443</code>.</p>",
      body_es: "<p>El contratista solo necesita una app web, pero la VPN le dio acceso a toda la red.</p>",
      artifact: [
        {
          title: "vpn-gw01 — authentication log",
          lang: "text",
          content:
            "2026-04-07T21:02:11Z vpn-gw01 AUTH-SUCCESS user=ext-jlopez src=198.51.100.44 assigned_ip=10.8.0.23 mfa=push\n" +
            "2026-04-07T21:02:12Z vpn-gw01 TUNNEL-UP user=ext-jlopez split_tunnel=no"
        },
        {
          title: "Data center firewall — east-west log",
          lang: "text",
          content:
            "21:03:40 ALLOW TCP 10.8.0.23 -> 10.10.4.11:445\n" +
            "21:03:40 ALLOW TCP 10.8.0.23 -> 10.10.4.12:445\n" +
            "21:03:41 ALLOW TCP 10.8.0.23 -> 10.10.4.13:3389\n" +
            "21:03:41 ALLOW TCP 10.8.0.23 -> 10.10.7.20:1433\n" +
            "21:03:42 ALLOW TCP 10.8.0.23 -> 10.10.7.21:22\n" +
            "... 1,912 more connections to 214 hosts in 10.10.0.0/16 within 4 minutes ..."
        }
      ],
      task: {
        type: "single",
        stem: "Which zero trust principle, had it been applied, would have prevented the contractor from reaching the 214 hosts?",
        stem_es: "¿Qué principio Zero Trust, de haberse aplicado, habría impedido que el contratista alcanzara los 214 equipos?",
        choices: [
          "Treat all data sources and computing services as resources",
          "Encrypt all communication, including traffic inside the corporate network",
          "Grant access to each individual resource per session, based on dynamic policy",
          "Continuously monitor the integrity and security posture of all owned assets"
        ],
        answer: 2,
        rationale: [
          "Considerar todo como recurso es necesario para el inventario, pero no limita por sí mismo a qué se conecta el contratista.",
          "El túnel ya iba cifrado (full tunnel): el problema no es la confidencialidad, sino que autenticarse en la VPN abrió toda la red.",
          "Con acceso por recurso y por sesión, autenticarse para track-and-trace no da acceso a ningún otro servidor: el escaneo no habría llegado a nada.",
          "Vigilar la postura ayuda a detectar y decidir, pero no impide por sí solo el acceso de red que concede la VPN."
        ],
        hint: "La VPN hizo justo una cosa bien (cifrar) y una muy mal (lo que se concedió tras autenticar).",
        explanation: "Tenet 3 de NIST SP 800-207: el acceso a cada recurso se concede por sesión y autenticarse ante uno no da acceso a otro. La VPN concede red, no recursos."
      },
      debrief:
        "<p>El MFA estaba activo (<code>mfa=push</code>) y el túnel cifrado: «tenemos VPN con MFA» no es Zero Trust. El problema es el modelo <em>castle-and-moat</em>: una vez dentro, la red confía en ti por tu ubicación. Además, un empuje MFA aceptado puede venir de fatiga de MFA o de una credencial robada.</p>"
    },
    {
      title: "Build the asset inventory",
      body:
        "<p>You cannot write policy for assets you do not know. You compare the CMDB with what the network actually sees in DHCP leases and NAC data for the Santiago office and data center.</p>",
      body_es: "<p>Compara la CMDB con lo que ve la red para encontrar dispositivos no inventariados.</p>",
      artifact: [
        {
          title: "CMDB export (managed assets)",
          lang: "text",
          content:
            "asset_id  hostname        mac                owner        type\n" +
            "A-1001    SCL-LT-0412     3c:52:82:1a:4f:01  m.rojas      laptop\n" +
            "A-1002    SCL-LT-0413     3c:52:82:1a:4f:02  p.diaz       laptop\n" +
            "A-1003    SCL-LT-0419     3c:52:82:1a:4f:08  m.reyes      laptop\n" +
            "A-1004    SCL-PR-0021     00:1b:a9:44:10:21  facilities   printer\n" +
            "A-1005    SCL-SRV-ERP01   00:50:56:aa:01:10  it-erp       server\n" +
            "A-1006    SCL-SRV-PAY01   00:50:56:aa:01:11  it-payroll   server"
        },
        {
          title: "Network discovery (DHCP leases + NAC)",
          lang: "text",
          content:
            "ip           mac                hostname         first_seen\n" +
            "10.20.1.15   3c:52:82:1a:4f:01  SCL-LT-0412      2024-11-02\n" +
            "10.20.1.16   3c:52:82:1a:4f:02  SCL-LT-0413      2024-11-02\n" +
            "10.20.1.31   3c:52:82:1a:4f:08  SCL-LT-0419      2025-01-15\n" +
            "10.20.1.44   a4:83:e7:5c:20:9b  MacBook-Pro      2026-03-28\n" +
            "10.20.3.21   00:1b:a9:44:10:21  SCL-PR-0021      2023-06-10\n" +
            "10.20.3.60   b8:27:eb:6d:11:02  raspberrypi      2026-04-01\n" +
            "10.10.4.11   00:50:56:aa:01:10  SCL-SRV-ERP01    2022-02-01\n" +
            "10.10.4.12   00:50:56:aa:01:11  SCL-SRV-PAY01    2022-02-01\n" +
            "10.10.4.19   00:50:56:aa:01:3c  WIN-7Q2LKD9      2026-04-03\n" +
            "10.20.5.88   f0:18:98:22:aa:10  iPhone           2026-04-05"
        }
      ],
      task: {
        type: "input",
        stem: "How many devices in the discovery data are NOT in the CMDB?",
        stem_es: "¿Cuántos dispositivos de los datos de descubrimiento NO están en la CMDB?",
        accept: ["4"],
        normalize: "number",
        placeholder: "Número de dispositivos",
        hint: "Compara por dirección MAC, no por nombre: el nombre lo pone cualquiera.",
        explanation: "Cuatro: MacBook-Pro (a4:83:e7…), raspberrypi (b8:27:eb…), WIN-7Q2LKD9 (una VM nueva en el segmento de servidores) e iPhone (f0:18:98…)."
      },
      debrief:
        "<p>Cada uno cuenta una historia distinta: un portátil personal, una Raspberry Pi en la red de oficina (¿un implante?), una VM sin dueño junto a los servidores de nómina y un móvil. En Zero Trust, lo no inventariado recibe <strong>menos acceso o ninguno</strong> hasta que tenga dueño, identidad y postura conocidas. Por eso el inventario es el primer paso de la hoja de ruta (y es el pilar Devices del CISA ZTMM).</p>"
    },
    {
      title: "Choose a strong device identity",
      body:
        "<p>The ZTNA policy must distinguish corporate laptops from personal devices before granting access to internal applications.</p>",
      body_es: "<p>Elige cómo identificar de forma fuerte los portátiles corporativos.</p>",
      task: {
        type: "single",
        stem: "Which method provides the STRONGEST device identity for the policy engine?",
        stem_es: "¿Qué método aporta la identidad de dispositivo MÁS FUERTE al policy engine?",
        choices: [
          "A NAC allowlist of the MAC addresses registered in the CMDB",
          "Device certificates issued at MDM enrollment with private keys protected by the TPM",
          "A hostname prefix such as SCL-LT enforced by the imaging process",
          "DHCP reservations that place corporate laptops in a dedicated IP range"
        ],
        answer: 1,
        rationale: [
          "Las MAC se falsifican con facilidad y aparecen en claro en la red.",
          "Un certificado con la clave privada en el TPM no se puede exportar: prueba criptográficamente que es el equipo inscrito en MDM.",
          "Cualquiera puede poner ese nombre a un equipo personal.",
          "Una IP indica ubicación, no identidad, y se puede suplantar."
        ],
        hint: "Busca algo que el atacante no pueda copiar a otro equipo.",
        explanation: "Identidad de dispositivo fuerte = certificado emitido por la PKI corporativa durante la inscripción en MDM, con clave no exportable en el TPM. La postura (parches, EDR, cifrado) llega aparte, desde MDM/EDR."
      },
      debrief:
        "<p>Identidad y postura son señales distintas: el certificado dice <em>qué</em> equipo es; MDM y EDR dicen <em>cómo está</em>. El PE necesita ambas. En NIST SP 800-207, la PKI corporativa y el sistema CDM aparecen precisamente como fuentes de datos del policy engine.</p>"
    },
    {
      title: "Map the zero trust logical components",
      body:
        "<p>The selected platform combines several products. Map each piece of the design to its NIST SP 800-207 role.</p>",
      body_es: "<p>Asigna a cada pieza de la solución su papel en NIST SP 800-207.</p>",
      task: {
        type: "match",
        stem: "Match each element of the Andes Logistics design to its zero trust role.",
        stem_es: "Empareja cada elemento del diseño con su papel Zero Trust.",
        pairs: [
          ["Cloud service that evaluates identity, device and risk signals and returns allow or deny", "Policy engine (PE)"],
          ["Service that issues the session token and instructs the gateway to open or close the session", "Policy administrator (PA)"],
          ["ZTNA connector and identity-aware proxy in front of the ERP application", "Policy enforcement point (PEP)"],
          ["EDR and MDM feeds that report patch level and threats on each laptop", "CDM system (device posture data source)"],
          ["Directory that stores users, roles and attributes", "ID management system"]
        ],
        extra: ["Implicit trust zone"],
        hint: "Quién decide, quién ejecuta, dónde se aplica y de dónde salen los datos.",
        explanation: "El PE decide; el PA ejecuta la decisión (token de sesión, órdenes al PEP); el PEP aplica delante del recurso; EDR/MDM y el directorio son fuentes de datos (CDM e ID management). La implicit trust zone es el área tras el PEP, no un componente."
      },
      debrief:
        "<p>En muchos productos PE y PA viven en el mismo servicio cloud del proveedor (el «broker»); NIST los separa lógicamente para que entiendas quién decide y quién ejecuta. El PEP puede estar partido en dos: el agente del equipo y el connector delante de la aplicación.</p>"
    },
    {
      title: "Evaluate an access request against policy",
      body:
        "<p>Maria Reyes from HR requests access to payroll while visiting the Lima branch. Here are the payroll policy and the request as the policy engine receives it.</p>",
      body_es: "<p>Aplica la política a la petición y decide qué debe devolver el PE.</p>",
      artifact: [
        {
          title: "Payroll access policy",
          lang: "yaml",
          content:
            "resource: payroll\nrules:\n  - id: R1\n    when: { group: hr-payroll, device.managed: true, device.compliant: true, risk: low }\n    decision: allow\n  - id: R2\n    when: { group: hr-payroll, device.managed: true, device.compliant: true, risk: medium }\n    decision: step_up        # phishing-resistant MFA, then allow\n  - id: R3\n    when: { device.managed: false }\n    decision: deny\ndefault: deny"
        },
        {
          title: "Access request received by the policy engine",
          lang: "json",
          content:
            "{\n  \"subject\": \"maria.reyes\",\n  \"group\": \"hr-payroll\",\n  \"device\": { \"id\": \"SCL-LT-0419\", \"managed\": true, \"compliant\": true },\n  \"context\": { \"location\": \"Lima, PE\", \"usual_location\": \"Santiago, CL\", \"risk\": \"medium\" },\n  \"resource\": \"payroll\",\n  \"last_mfa\": \"3h ago\"\n}"
        }
      ],
      task: {
        type: "single",
        stem: "Which decision should the policy engine return?",
        stem_es: "¿Qué decisión debe devolver el policy engine?",
        choices: [
          "Allow, because the device is managed and compliant",
          "Require step-up authentication with a phishing-resistant method, then allow",
          "Deny, because the request comes from outside the usual country",
          "Allow read-only access without additional verification"
        ],
        answer: 1,
        rationale: [
          "R1 exige riesgo bajo; con riesgo medio no aplica.",
          "Grupo correcto, equipo gestionado y conforme, riesgo medio: coincide con R2, que exige step-up antes de permitir.",
          "Ninguna regla deniega por país; R3 solo deniega equipos no gestionados.",
          "La política no contempla un acceso de solo lectura; inventarlo saltaría la regla R2."
        ],
        hint: "Recorre las reglas en orden y comprueba cada condición, sobre todo el nivel de riesgo.",
        explanation: "Context-based reauthentication: el contexto (ubicación inusual → riesgo medio) no justifica denegar, pero sí volver a verificar con un factor fuerte."
      },
      debrief:
        "<p>Esto es lo que el examen llama <strong>context-based reauthentication</strong>: no se bloquea un viaje legítimo, se eleva la exigencia. Fíjate en que el MFA de hace 3 horas no basta, porque el contexto cambió después. Usa factores resistentes a phishing (FIDO2, <em>passkeys</em>) para el step-up: un push se puede aprobar por fatiga.</p>"
    },
    {
      title: "Continuous authorization in action",
      body:
        "<p>Later that day, the EDR on Maria's laptop raises an alert while her payroll session is still open.</p>",
      body_es: "<p>A mitad de la sesión el EDR detecta una herramienta de volcado de credenciales.</p>",
      artifact: {
        title: "Session and signal timeline",
        lang: "text",
        content:
          "09:02  PE   ALLOW maria.reyes -> payroll (R2 after FIDO2 step-up)   session expires 17:02\n" +
          "10:41  EDR  ALERT SCL-LT-0419 \"Credential dumping tool detected (LSASS access)\" severity=high\n" +
          "10:41  EDR  -> PE  device risk changed: low -> high (signed event over an authenticated API)\n" +
          "10:42  payroll session still active; user downloading \"nomina-marzo.xlsx\""
      },
      task: {
        type: "single",
        stem: "In a zero trust architecture, which component terminates the payroll session, and on whose instruction?",
        stem_es: "En una arquitectura Zero Trust, ¿qué componente corta la sesión de nóminas y por orden de quién?",
        choices: [
          "The EDR agent, which kills the user's browser process",
          "The PEP, on the PA's instruction after the PE revokes access",
          "The IdP, which waits for the access token to expire at 17:02",
          "The SIEM, which blocks the user's IP address on the perimeter firewall"
        ],
        answer: 1,
        rationale: [
          "El EDR es una fuente de señal (y puede aislar el equipo), pero no gestiona la sesión con la aplicación.",
          "El PE revoca al recibir la señal; el PA ordena al PEP (proxy/connector) terminar la sesión y revocar tokens.",
          "Esperar a 17:02 deja seis horas de acceso desde un equipo comprometido: lo contrario de la autorización continua.",
          "Bloquear la IP en el perímetro no corta una sesión que ya pasa por el PEP y puede afectar a otros usuarios."
        ],
        hint: "Repasa el reparto de papeles: quién decide, quién ejecuta y quién aplica.",
        explanation: "Continuous authorization: el PE reevalúa con la nueva señal y revoca; el PA ejecuta; el PEP corta. La sesión no sobrevive a un cambio de riesgo."
      },
      debrief:
        "<p>En paralelo, el SOC debería aislar el equipo desde el EDR y revocar los <em>refresh tokens</em> de la usuaria en el IdP. Estándares como el <strong>Shared Signals Framework</strong> (perfil CAEP) existen para que estas señales viajen entre productos de distintos fabricantes de forma autenticada.</p>"
    },
    {
      title: "Sequence the continuous access evaluation flow",
      body:
        "<p>The operations team wants a runbook that describes, end to end, what happens when a device's risk changes mid-session.</p>",
      body_es: "<p>Ordena el flujo de evaluación continua de acceso.</p>",
      task: {
        type: "order",
        stem: "Place the events in the correct order.",
        stem_es: "Ordena los eventos correctamente.",
        items: [
          "The EDR detects the credential-dumping tool and raises the device risk",
          "A signed risk event reaches the policy engine through an authenticated API",
          "The policy engine recalculates trust with the trust algorithm and revokes access",
          "The policy administrator instructs the PEP to terminate the session and revoke its tokens",
          "The user must reauthenticate from a remediated, compliant device to regain access"
        ],
        hint: "Señal → decisión → ejecución → recuperación.",
        explanation: "Sensor → transporte autenticado de la señal → decisión del PE → ejecución por el PA → aplicación en el PEP → reautenticación cuando el equipo vuelve a ser conforme."
      },
      debrief:
        "<p>Fíjate en que la señal viaja <strong>firmada y por una API autenticada</strong>: si un atacante pudiera falsificar señales de postura, podría «limpiar» un equipo comprometido. La integración entre componentes Zero Trust también es superficie de ataque.</p>"
    },
    {
      title: "Find the flows that the payroll application really needs",
      body:
        "<p>Before enforcing microsegmentation, you collect 14 days of flow logs for the payroll application tiers.</p>",
      body_es: "<p>Elige qué flujos debe permitir la política default deny de nóminas.</p>",
      artifact: {
        title: "Flow summary — payroll application (14 days)",
        lang: "text",
        content:
          "src         dst         port  proto  flows    note\n" +
          "web-pay01   app-pay01   8443  tcp    41,220   web tier -> app tier\n" +
          "app-pay01   db-pay01    1433  tcp    38,904   app tier -> SQL Server\n" +
          "app-pay01   log01       514   udp    12,433   syslog to the collector\n" +
          "web-pay01   db-pay01    1433  tcp       212   web tier -> SQL (direct)\n" +
          "ws-112      db-pay01    1433  tcp        96   workstation -> SQL (Excel ODBC)\n" +
          "ws-112      ws-118      445   tcp     3,310   workstation <-> workstation SMB"
      },
      task: {
        type: "multi",
        stem: "Which flows should be allowed in the default-deny microsegmentation policy for the payroll application?",
        stem_es: "¿Qué flujos deben permitirse en la política de microsegmentación default deny de nóminas?",
        choices: [
          "web-pay01 to app-pay01 on TCP 8443",
          "app-pay01 to db-pay01 on TCP 1433",
          "app-pay01 to log01 on UDP 514",
          "web-pay01 to db-pay01 on TCP 1433",
          "ws-112 to db-pay01 on TCP 1433",
          "ws-112 to ws-118 on TCP 445"
        ],
        answer: [0, 1, 2],
        rationale: [
          "Flujo legítimo entre capas: la web llama a la aplicación.",
          "Flujo legítimo: solo la capa de aplicación habla con la base de datos.",
          "Necesario para la monitorización centralizada (los logs son una fuente de señal).",
          "La web no debe saltarse la capa de aplicación para ir directa a la base de datos: si la web se compromete, llegaría a los datos.",
          "Un puesto con Excel conectado directamente a la base de datos de nóminas es un camino de exfiltración; si hace falta, que pase por un servicio de informes autorizado.",
          "SMB entre puestos es justo el camino lateral del ransomware; no pertenece a la aplicación."
        ],
        hint: "Permite solo la cadena web → app → db y lo imprescindible para operar; todo lo que salte capas sobra.",
        explanation: "Microsegmentación = escribir solo los flujos necesarios (relaciones sujeto-objeto a nivel de red) y denegar el resto. Los flujos con poco volumen suelen ser los atajos que nadie documentó."
      },
      debrief:
        "<p>Por eso se empieza en <strong>modo monitor</strong>: observas, etiquetas y modelas antes de aplicar. Si hubieras aplicado default deny a ciegas, el informe de Excel de RR. HH. habría dejado de funcionar sin explicación; ahora sabes que existe y puedes ofrecer una alternativa segura antes de cortarlo.</p>"
    },
    {
      title: "Choose how to enforce microsegmentation",
      body:
        "<p>Payroll VMs are being migrated from VMware to AWS, where they will autoscale. The same policy must hold in both environments while IP addresses change.</p>",
      body_es: "<p>Elige cómo aplicar la microsegmentación en ambos entornos.</p>",
      task: {
        type: "single",
        stem: "Which approach BEST enforces the selected flows across both environments?",
        stem_es: "¿Qué enfoque aplica MEJOR los flujos elegidos en ambos entornos?",
        choices: [
          "VLAN ACLs on the data center core switches, copied manually to AWS network ACLs",
          "Label-based microsegmentation managed as code (host agents on-prem, tag-based groups in AWS)",
          "A perimeter NGFW at the internet edge with IPS signatures for SMB exploits",
          "802.1X network access control on the access switches of each office"
        ],
        answer: 1,
        rationale: [
          "Las ACL por IP o VLAN no siguen a cargas que escalan y cambian de dirección, y copiarlas a mano garantiza el drift.",
          "Las reglas por etiqueta (app=payroll, tier=db) siguen a la carga aunque cambie su IP y se gestionan como código en ambos entornos.",
          "El firewall perimetral ve el tráfico norte-sur, no los flujos entre capas de la aplicación.",
          "802.1X controla qué equipo se conecta a la red de oficina; no restringe los flujos entre servidores."
        ],
        hint: "Las IP cambian: la regla debe referirse a qué es la carga, no a dónde está.",
        explanation: "Identity-based / software-defined microsegmentation: etiquetas de carga de trabajo, aplicación por software (agentes, security groups referenciados por grupo o etiqueta) y políticas como código."
      },
      debrief:
        "<p>En Kubernetes el equivalente serían NetworkPolicies por etiquetas de pod; en un <em>service mesh</em>, políticas de autorización entre identidades de servicio con mTLS. La idea es siempre la misma: la identidad de la carga sustituye a la IP como criterio.</p>"
    },
    {
      title: "Validate API calls between services",
      body:
        "<p>During testing, a token minted for the inventory service was accepted by the payroll API. This is the payroll API gateway's JWT authorizer configuration.</p>",
      body_es: "<p>Un token emitido para inventario fue aceptado por la API de nóminas. Revisa el autorizador JWT.</p>",
      artifact: [
        {
          title: "payroll-api gateway — JWT authorizer",
          lang: "yaml",
          content:
            "issuer: https://idp.andes.example\njwks_uri: https://idp.andes.example/.well-known/jwks.json\naudience: []          # empty\nrequired_scopes: []   # empty"
        },
        {
          title: "payroll-api access log",
          lang: "text",
          content:
            "2026-04-09T15:20:07Z GET /payroll/employees 200 sub=svc-reporting aud=inventory-api scope=inventory.read"
        }
      ],
      task: {
        type: "single",
        stem: "Which configuration change BEST fixes the issue?",
        stem_es: "¿Qué cambio de configuración corrige MEJOR el problema?",
        choices: [
          "Set the audience to payroll-api and require the payroll.read scope on read routes",
          "Switch token signing from RS256 to HS256 with a secret shared by all services",
          "Encrypt every token with JWE so that its claims are hidden from clients",
          "Reduce the access token lifetime from 60 minutes to 5 minutes"
        ],
        answer: 0,
        rationale: [
          "Validar aud = payroll-api y exigir el scope adecuado hace que un token emitido para otra API sea rechazado.",
          "HS256 con un secreto compartido empeora: cualquier servicio podría fabricar tokens válidos para todos los demás.",
          "Ocultar los claims no impide que la API acepte un token que no es para ella.",
          "Una vida más corta reduce la ventana, pero el token seguiría siendo aceptado mientras esté vigente."
        ],
        hint: "La firma y el emisor ya se validan; ¿qué dos campos del log dicen que el token no era para nóminas?",
        explanation: "API validation en Zero Trust: cada servicio valida el token completo (firma, iss, aud, exp y scopes). Un token válido para un servicio no es una credencial para todos."
      },
      debrief:
        "<p>Es el mismo principio que la autorización por objeto (BOLA) un nivel más arriba: <em>authenticated</em> no significa <em>authorized</em>. Y no confíes ciegamente en el gateway: el propio servicio de nóminas también debería comprobar audiencia y scopes (<em>defense in depth</em>).</p>"
    },
    {
      title: "Redesign branch connectivity",
      body:
        "<p>With remote users moving to ZTNA, the next problem is the branches.</p>",
      body_es: "<p>Elige la arquitectura para las 40 sucursales.</p>",
      artifact: {
        title: "Branch WAN report — March 2026",
        lang: "text",
        content:
          "Branches: 40 · Transport: MPLS 20 Mbps per branch (contract ends 2026-12)\n" +
          "Traffic mix: 68% SaaS/Internet (M365, carrier portals) · 22% data center apps · 10% voice\n" +
          "Path: all Internet and SaaS traffic backhauled to the HQ firewall cluster\n" +
          "Average latency to M365 from branches: 180 ms (estimated direct path: 35 ms)\n" +
          "Remote users: SSL VPN being replaced by ZTNA"
      },
      task: {
        type: "single",
        stem: "Which architecture BEST fits Andes Logistics' goals?",
        stem_es: "¿Qué arquitectura encaja MEJOR con los objetivos de Andes Logistics?",
        choices: [
          "Upgrade MPLS to 100 Mbps per branch and keep backhauling traffic to HQ",
          "SD-WAN with local breakout to a cloud SSE (SWG, CASB, ZTNA, FWaaS) under one policy",
          "SD-WAN with direct internet access at each branch and no additional inspection",
          "A standalone NGFW in each branch, configured and managed by the branch staff"
        ],
        answer: 1,
        rationale: [
          "Más ancho de banda no elimina la latencia del backhaul y encarece una red que vence en diciembre.",
          "SASE: SD-WAN para la salida local y SSE en la nube para aplicar la misma política a sucursales y usuarios remotos, que ya van a ZTNA.",
          "SD-WAN sola no inspecciona: el 68 % del tráfico saldría sin control.",
          "Cuarenta firewalls gestionados por separado generan políticas incoherentes y no cubren a los usuarios remotos."
        ],
        hint: "Tres datos mandan: el 68 % es SaaS/Internet, el backhaul cuesta 145 ms y el MPLS vence.",
        explanation: "SASE = SD-WAN + SSE: seguridad entregada en PoP cercanos y una sola política para sede, sucursales y teletrabajo. La deperimeterization lleva los controles hacia el usuario."
      },
      debrief:
        "<p>Al evaluar proveedores SASE pregunta por la cobertura y latencia de sus PoP en la región, dónde se guardan los logs de inspección (residencia de datos) y cómo se gestiona la inspección TLS de categorías sensibles (banca, salud) por privacidad.</p>"
    },
    {
      title: "Read a data perimeter policy",
      body:
        "<p>For the AWS workloads, the cloud team attached the following resource control policy (RCP) to the organization root.</p>",
      body_es: "<p>Identifica qué objetivo de data perimeter aplica esta RCP.</p>",
      artifact: {
        title: "Resource control policy attached to the organization root",
        lang: "json",
        content:
          "{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [{\n    \"Sid\": \"EnforceOrgIdentities\",\n    \"Effect\": \"Deny\",\n    \"Principal\": \"*\",\n    \"Action\": \"s3:*\",\n    \"Resource\": \"*\",\n    \"Condition\": {\n      \"StringNotEqualsIfExists\": { \"aws:PrincipalOrgID\": \"o-andes12345\" },\n      \"BoolIfExists\": { \"aws:PrincipalIsAWSService\": \"false\" }\n    }\n  }]\n}"
      },
      task: {
        type: "single",
        stem: "Which data perimeter objective does this policy enforce?",
        stem_es: "¿Qué objetivo de data perimeter aplica esta política?",
        choices: [
          "Trusted identities: only principals from the organization can access its S3 resources",
          "Trusted resources: identities can write only to buckets owned by the organization",
          "Expected networks: requests must originate from the corporate IP ranges",
          "Secure zone: buckets can be reached only through an administrative jump host"
        ],
        answer: 0,
        rationale: [
          "Deniega el acceso a los recursos S3 de la organización a cualquier principal cuyo aws:PrincipalOrgID no sea el suyo (salvo servicios de AWS): identidades de confianza.",
          "Eso sería aws:ResourceOrgID en una SCP o en una política de VPC endpoint.",
          "Eso usaría aws:SourceIp o aws:SourceVpc.",
          "La política no habla de rutas de red ni de jump hosts."
        ],
        hint: "Mira qué clave de condición se usa y sobre qué se aplica una RCP: sobre los recursos de la organización.",
        explanation: "Data perimeter: aws:PrincipalOrgID en una RCP = solo identidades de confianza acceden a tus recursos, aunque una bucket policy se configure mal. La excepción para servicios de AWS evita romper, por ejemplo, la entrega de logs."
      },
      debrief:
        "<p>Las tres preguntas del perímetro de datos se complementan: <strong>trusted identities</strong> (RCP, aws:PrincipalOrgID), <strong>trusted resources</strong> (SCP o política de VPC endpoint, aws:ResourceOrgID) y <strong>expected networks</strong> (aws:SourceIp, aws:SourceVpc). Son guardrails de grano grueso: no sustituyen a los permisos finos de IAM.</p>"
    },
    {
      title: "Sequence the zero trust roadmap",
      body:
        "<p>The board wants a phased plan. You base it on the migration steps described in NIST SP 800-207 (Section 7.3).</p>",
      body_es: "<p>Ordena la hoja de ruta de migración a Zero Trust.</p>",
      task: {
        type: "order",
        stem: "Place the roadmap phases in the correct order.",
        stem_es: "Ordena las fases de la hoja de ruta.",
        items: [
          "Identify actors, assets and data flows (protect surfaces)",
          "Identify key business processes and evaluate their risks",
          "Formulate policies for the first candidate process (subject-object relationships)",
          "Select candidate solutions such as ZTNA, microsegmentation and signal sources",
          "Deploy initially in monitor mode and tune the policies",
          "Expand to other processes, decommission the VPN and track maturity with the CISA ZTMM"
        ],
        hint: "No puedes escribir políticas sin saber qué existe y qué importa; no retiras la VPN antes de cubrirlo todo.",
        explanation: "NIST SP 800-207 §7.3: identificar actores y activos → procesos clave y riesgos → políticas para el candidato → soluciones candidatas → despliegue inicial con monitorización → expansión. El CISA ZTMM sirve para medir el avance por pilar."
      },
      debrief:
        "<p>Un buen primer candidato es un proceso de alto valor pero acotado, como el acceso de los contratistas a track-and-trace: demuestra resultados rápido y retira la parte más arriesgada de la VPN. Mide la madurez por pilar (<em>Identity, Devices, Networks, Applications and Workloads, Data</em>) y no esperes llegar a <em>Optimal</em> en todo a la vez.</p>"
    }
  ],
  takeaways: [
    "Una VPN con MFA sigue dando acceso de red: Zero Trust concede cada recurso por sesión.",
    "El inventario es el primer paso: lo no inventariado recibe menos acceso o ninguno.",
    "Identidad de dispositivo fuerte = certificado con clave en el TPM; la postura llega de MDM/EDR.",
    "PE decide, PA ejecuta, PEP aplica; las señales viajan firmadas por APIs autenticadas.",
    "El contexto no siempre implica denegar: a veces implica step-up con un factor resistente a phishing.",
    "Microsegmentar = observar, etiquetar, modelar en modo monitor y aplicar default deny con reglas que siguen a la carga.",
    "Cada API valida audiencia y scopes; SASE lleva la seguridad al usuario; el data perimeter acota quién, a qué y desde dónde."
  ],
  theory: [
    { label: "Semana 06 — Zero Trust y NIST SP 800-207", href: "../../semana-06-arch-cloud-zt/teoria.html#zero-trust" },
    { label: "Semana 06 — Continuous authorization y reautenticación", href: "../../semana-06-arch-cloud-zt/teoria.html#continuous-authorization" },
    { label: "Semana 06 — Microsegmentación, VPN y ZTNA", href: "../../semana-06-arch-cloud-zt/teoria.html#zt-network" },
    { label: "Semana 06 — API integration and validation", href: "../../semana-06-arch-cloud-zt/teoria.html#zt-api" },
    { label: "Semana 06 — Asset identification", href: "../../semana-06-arch-cloud-zt/teoria.html#asset-management" },
    { label: "Semana 06 — Data perimeters y secure zones", href: "../../semana-06-arch-cloud-zt/teoria.html#security-boundaries" },
    { label: "Semana 06 — SASE, SD-WAN y SDN", href: "../../semana-06-arch-cloud-zt/teoria.html#deperimeterization" }
  ]
});
