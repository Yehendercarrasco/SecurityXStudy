// scripts/banks/w05.mjs — Semana 05 · Objetivo 2.4 (access, authN/authZ design + PKI architecture)
const T = "semana-05-arch-access/teoria.html";

export default [
  {
    id: "2.4-01", obj: "2.4", type: "single", diff: 1,
    stem: "During an audit, a company discovers that 37 former employees still have active accounts in several SaaS applications, although their directory accounts were disabled on their last day. The applications use SAML SSO with just-in-time provisioning from the corporate IdP. Which of the following BEST addresses the root cause?",
    stem_es: "En una auditoría, una empresa descubre que 37 ex-empleados siguen teniendo cuentas activas en varias aplicaciones SaaS, aunque sus cuentas de directorio se deshabilitaron su último día. Las aplicaciones usan SSO SAML con aprovisionamiento just-in-time desde el IdP corporativo. ¿Qué opción ataca MEJOR la causa raíz?",
    choices: [
      "Require MFA for all SaaS applications through the IdP",
      "Implement SCIM-based provisioning driven by the HR system of record",
      "Shorten the SAML assertion validity period to five minutes",
      "Run a monthly script that emails application owners a list of leavers"
    ],
    answer: 1,
    rationale: [
      "El MFA protege el inicio de sesión, pero no elimina las cuentas locales que siguen existiendo en cada SaaS (ni sus sesiones o contraseñas locales).",
      "El JIT provisioning de SAML crea cuentas en el primer login pero nunca las da de baja. SCIM desde la fuente autoritativa (RR. HH.) propaga la baja (active=false) a cada aplicación de forma automática.",
      "Acortar la assertion reduce la ventana de replay, pero las cuentas locales y sus sesiones siguen activas.",
      "Un aviso manual y mensual deja ventanas de semanas y depende de que alguien actúe: es justo lo que causó el problema."
    ],
    explanation: "**JIT provisioning** crea cuentas pero no las borra; el **deprovisioning automatizado con SCIM** desde el HRIS ataca la causa raíz. Pistas del enunciado: *former employees*, *still active*, *just-in-time provisioning*.",
    ref: T + "#scim",
    tags: ["provisioning", "scim", "jml"]
  },
  {
    id: "2.4-02", obj: "2.4", type: "single", diff: 2,
    stem: "A healthcare provider is hiring 200 remote clinicians who will receive privileged access to patient records. Attackers recently used stolen personal data and deepfake video calls to obtain accounts at peer organizations. Before credentials are issued, which of the following BEST verifies that each applicant is who they claim to be?",
    stem_es: "Un proveedor sanitario contrata a 200 clínicos en remoto que tendrán acceso privilegiado a historias clínicas. Hace poco, atacantes usaron datos personales robados y videollamadas con deepfakes para conseguir cuentas en organizaciones similares. Antes de emitir credenciales, ¿qué opción verifica MEJOR que cada candidato es quien dice ser?",
    choices: [
      "Ask knowledge-based questions generated from the applicant's public and credit records",
      "Send a one-time enrollment link to the personal email address listed on the application",
      "Require a 20-character passphrase and a FIDO2 security key during the first sign-in",
      "Validate the ID document remotely and match a live selfie using liveness detection"
    ],
    answer: 3,
    rationale: [
      "Las preguntas de conocimiento (KBV) se responden con datos robados o públicos: justo lo que tienen los atacantes del escenario.",
      "Solo prueba el control de un buzón que el propio atacante pudo indicar en la solicitud; no vincula a la persona con una identidad real.",
      "Son autenticadores fuertes, pero se entregan a quien haya superado el alta: si el atacante se registra, recibe una credencial excelente a nombre falso. Primero proofing, después autenticador.",
      "Es identity proofing remoto de nivel IAL2: valida la evidencia (el documento) y verifica que la persona presente es su dueña con biometría y detección de vida, lo que dificulta deepfakes y suplantaciones."
    ],
    explanation: "El **identity proofing** se hace **antes** de emitir credenciales y responde a «¿quién es esta persona?»; un autenticador fuerte no lo sustituye. Pistas: *before credentials are issued*, *stolen personal data*, *deepfake*.",
    ref: T + "#identity-proofing",
    tags: ["identity-proofing", "nist-800-63a"]
  },
  {
    id: "2.4-03", obj: "2.4", type: "single", diff: 2,
    stem: "A Windows reporting service runs on four servers under a domain account whose password is stored in a configuration script and has not changed in six years. The security architect must eliminate manual password handling with minimal application changes. Which of the following is the BEST solution?",
    stem_es: "Un servicio de informes de Windows se ejecuta en cuatro servidores con una cuenta de dominio cuya contraseña está guardada en un script de configuración y no ha cambiado en seis años. El arquitecto debe eliminar el manejo manual de contraseñas con cambios mínimos en la aplicación. ¿Cuál es la MEJOR solución?",
    choices: [
      "Move the password to an encrypted file readable only by local administrators",
      "Enable Kerberos constrained delegation for the account on all four servers",
      "Run the service under a group Managed Service Account (gMSA)",
      "Rotate the password every 90 days through a change ticket on each server"
    ],
    answer: 2,
    rationale: [
      "Cifrar el archivo sigue dejando un secreto estático que alguien debe custodiar y rotar a mano; no elimina la gestión manual.",
      "La delegación restringida controla a qué servicios puede acceder la cuenta en nombre de otros; no tiene nada que ver con quién gestiona su contraseña.",
      "Una gMSA tiene una contraseña aleatoria de 240 bytes que AD genera y rota sola (por defecto cada 30 días) y que solo recuperan los servidores autorizados; varios hosts pueden usarla, como pide el escenario.",
      "La rotación manual con tickets mantiene el problema (manejo humano del secreto) y añade riesgo de errores y caídas."
    ],
    explanation: "Servicio Windows en varios servidores y contraseña estática → **gMSA** (requiere una KDS root key). Pistas: *four servers*, *password in a script*, *eliminate manual password handling*.",
    ref: T + "#service-accounts",
    tags: ["service-accounts", "gmsa", "credential-management"]
  },
  {
    id: "2.4-04", obj: "2.4", type: "single", diff: 1,
    stem: "Badge logs at a data center show that the number of people entering the server hall regularly exceeds the number of badge swipes. Camera footage confirms that visitors follow employees through the door. Which of the following controls would BEST prevent this?",
    stem_es: "Los registros de tarjetas de un centro de datos muestran que el número de personas que entra en la sala de servidores supera con frecuencia al de pases de tarjeta. Las cámaras confirman que los visitantes siguen a los empleados por la puerta. ¿Qué control lo evitaría MEJOR?",
    choices: [
      "Install an access control vestibule with anti-passback",
      "Replace the badge readers with long-range proximity readers",
      "Configure the server hall door to be fail-safe",
      "Increase the retention period of the camera recordings"
    ],
    answer: 0,
    rationale: [
      "Una esclusa (access control vestibule) obliga a que cada persona se autentique entre dos puertas que nunca se abren a la vez, y el anti-passback impide reutilizar un badge: ataca directamente el tailgating.",
      "Un lector de mayor alcance no impide que una segunda persona pase con la puerta abierta; además, las tarjetas de proximidad se clonan con facilidad.",
      "Fail-safe significa que la puerta se abre ante un fallo de energía: prioriza la evacuación y no impide el tailgating (en una sala de servidores se prefiere fail-secure).",
      "Más retención de vídeo ayuda a investigar después, pero es un control detectivo: no evita que ocurra."
    ],
    explanation: "**Tailgating/piggybacking** → **access control vestibule** (antes *mantrap*) + **anti-passback**. Pistas: *entries exceed badge swipes*, *follow employees through the door*.",
    ref: T + "#access-control-systems",
    tags: ["physical", "pacs", "tailgating"]
  },
  {
    id: "2.4-05", obj: "2.4", type: "single", diff: 2,
    stem: `A security engineer reviews a SAML assertion that the corporate IdP issued for the HR portal. Testing shows that the same assertion is also accepted by the payroll application, which trusts the same IdP.<pre>&lt;saml:Conditions NotBefore="2026-12-01T14:59:05Z" NotOnOrAfter="2026-12-01T15:05:05Z"&gt;
  &lt;saml:AudienceRestriction&gt;
    &lt;saml:Audience&gt;https://hr.altamira.example/saml/metadata&lt;/saml:Audience&gt;
  &lt;/saml:AudienceRestriction&gt;
&lt;/saml:Conditions&gt;</pre>Which of the following should be corrected to prevent this?`,
    stem_es: "Un ingeniero revisa una assertion SAML que el IdP corporativo emitió para el portal de RR. HH. Las pruebas muestran que la misma assertion también la acepta la aplicación de nóminas, que confía en el mismo IdP. ¿Qué debe corregirse para evitarlo?",
    choices: [
      "The IdP must encrypt the assertion with its own private key",
      "The payroll SP must validate that the Audience matches its own entity ID",
      "The IdP must switch from the HTTP-POST binding to the HTTP-Redirect binding",
      "The HR portal must shorten the NotOnOrAfter window to 30 seconds"
    ],
    answer: 1,
    rationale: [
      "El cifrado de una assertion se hace con la clave pública del SP destinatario, no con la privada del IdP; y aunque se cifrara, el problema es que nóminas no comprueba para quién se emitió.",
      "La assertion lleva una AudienceRestriction con el entityID del portal de RR. HH.; si nóminas la acepta es porque no valida la audiencia. Cada SP debe rechazar las assertions cuya Audience no sea la suya.",
      "El binding solo cambia cómo viaja el mensaje por el navegador; no afecta a la validación de audiencia (y una Response con assertion firmada se envía por POST precisamente por su tamaño).",
      "Una ventana más corta reduce el replay en el tiempo, pero nóminas seguiría aceptando assertions ajenas dentro de esa ventana; además, el cambio sería en el IdP, no en el portal."
    ],
    explanation: "La **AudienceRestriction** indica para qué SP se emitió la assertion; el SP que no la valida acepta assertions reenviadas desde otras aplicaciones. Pistas: *issued for the HR portal*, *also accepted by payroll*.",
    ref: T + "#saml",
    tags: ["saml", "federation", "sso"]
  },
  {
    id: "2.4-06", obj: "2.4", type: "match", diff: 2,
    stem: "A security architect is reviewing how several applications will integrate with the corporate authorization server. Match each integration scenario with the MOST appropriate OAuth 2.0 grant or token.",
    stem_es: "Un arquitecto revisa cómo se integrarán varias aplicaciones con el authorization server corporativo. Empareja cada escenario con el grant o token de OAuth 2.0 MÁS adecuado.",
    pairs: [
      ["Single-page application where employees sign in and call the HR API", "Authorization code grant with PKCE"],
      ["Nightly batch service that calls the billing API with no user present", "Client credentials grant"],
      ["Conference-room display without a keyboard that needs a user's calendar", "Device authorization grant"],
      ["Mobile app that must keep users signed in without prompting every hour", "Refresh token with rotation"]
    ],
    extra: ["Implicit grant", "Resource owner password credentials grant"],
    explanation: "Apps con usuario (SPA, móvil) → **authorization code + PKCE**; servicio sin usuario → **client credentials**; dispositivo sin teclado → **device authorization grant** (RFC 8628); mantener la sesión → **refresh token** (en public clients, con rotación o ligado al emisor según RFC 9700). Los distractores **implicit** y **password grant** están desaconsejados por RFC 9700 (*SHOULD NOT* y *MUST NOT*).",
    ref: T + "#oauth",
    tags: ["oauth", "grants", "pkce"]
  },
  {
    id: "2.4-07", obj: "2.4", type: "single", diff: 2,
    stem: "A development team built a login feature for a web application: after the user authenticates at the corporate authorization server, the app accepts any valid access token it receives and reads the user's email from an API. A penetration tester signs in to the app with an access token that was issued to a different application. Which of the following is the BEST fix?",
    stem_es: "Un equipo creó el inicio de sesión de una aplicación web: tras autenticarse el usuario en el authorization server corporativo, la app acepta cualquier access token válido que recibe y lee el email del usuario desde una API. Un pentester entra en la app con un access token emitido para otra aplicación. ¿Cuál es la MEJOR corrección?",
    choices: [
      "Use OpenID Connect and validate the ID token's iss, aud and nonce claims",
      "Extend the access token lifetime so users re-authenticate less often",
      "Have the authorization server issue opaque access tokens instead of JWTs",
      "Add the email scope to every access token the authorization server issues"
    ],
    answer: 0,
    rationale: [
      "OAuth es autorización: un access token no prueba quién inició sesión en tu app ni para quién se emitió. OIDC entrega un ID token con aud = tu client_id y un nonce, que evita aceptar tokens de otra aplicación (token substitution).",
      "Alargar la vida del token amplía la ventana de abuso y no evita que la app acepte tokens ajenos.",
      "Que el token sea opaco o JWT no cambia el fondo: sigue siendo un token de autorización para la API, no una prueba de autenticación para la app.",
      "Añadir scopes amplía permisos y no impide aceptar tokens emitidos para otros clientes."
    ],
    explanation: "**«OAuth es autorización; OIDC añade autenticación.»** Para un login, usa el **ID token** y valida *iss*, *aud* y *nonce*. Pistas: *login feature*, *accepts any valid access token*, *issued to a different application*.",
    ref: T + "#oidc",
    tags: ["oauth", "oidc", "jwt"]
  },
  {
    id: "2.4-08", obj: "2.4", type: "single", diff: 3,
    stem: `The payroll web application (client_id <code>payroll-web</code>) receives the following decoded ID token. The signature is valid and was produced with a key published in the IdP's JWKS. The current time is 2026-12-01 15:20 UTC (1796138400), and the authentication request contained the nonce <code>n-0S6_WzA2Mj</code>.<pre>{"alg":"RS256","kid":"2026-11-a","typ":"JWT"}
{"iss":"https://login.altamira.example","sub":"u-8f3a21c7",
 "aud":"expenses-web","exp":1796140800,"iat":1796137200,
 "nonce":"n-0S6_WzA2Mj","amr":["pwd","mfa"]}</pre>What should the application do?`,
    stem_es: "La aplicación web de nóminas (client_id payroll-web) recibe el ID token decodificado que se muestra. La firma es válida y se hizo con una clave publicada en el JWKS del IdP. Son las 15:20 UTC del 1 de diciembre de 2026 y la petición de autenticación incluía el nonce n-0S6_WzA2Mj. ¿Qué debe hacer la aplicación?",
    choices: [
      "Accept it, since the signature, issuer and nonce all validate correctly",
      "Reject the token because it expired before the current time",
      "Reject the token because RS256 is not allowed for ID tokens",
      "Reject the token because the aud claim does not contain payroll-web"
    ],
    answer: 3,
    rationale: [
      "La firma, el iss y el nonce son correctos, pero falta una comprobación obligatoria: el token se emitió para otra aplicación.",
      "exp = 1796140800 (16:00 UTC) es posterior a la hora actual (15:20 UTC): el token todavía no ha caducado.",
      "RS256 es el algoritmo más habitual para ID tokens; lo peligroso sería aceptar alg none o un algoritmo distinto del esperado.",
      "OIDC Core exige que aud contenga el client_id del receptor. Este token es para expenses-web; aceptarlo permitiría reutilizar en nóminas tokens emitidos para otra app."
    ],
    explanation: "Validación del ID token: firma, **iss**, **aud** (debe contener mi client_id), **exp**, *iat* y **nonce**. Aquí todo cuadra salvo **aud**. Pista: *client_id payroll-web* frente a *aud: expenses-web*.",
    ref: T + "#oidc",
    tags: ["oidc", "jwt", "token-validation"]
  },
  {
    id: "2.4-09", obj: "2.4", type: "multi", diff: 2,
    stem: "A company is creating a conditional access policy for all accounts that hold administrative roles in its cloud tenant. Requirements: administrators must use phishing-resistant authenticators from managed devices, and the organization must not lose access to the tenant if the policy is misconfigured or the MFA service fails. Which of the following should the architect include?",
    stem_es: "Una empresa crea una política de acceso condicional para todas las cuentas con roles de administración en su tenant cloud. Requisitos: los administradores deben usar autenticadores resistentes a phishing desde dispositivos gestionados, y la organización no puede perder el acceso al tenant si la política está mal configurada o falla el servicio de MFA. ¿Qué debe incluir el arquitecto?",
    choices: [
      "Require phishing-resistant MFA and a compliant device for the admin roles",
      "Exclude the corporate office IP ranges from the MFA requirement",
      "Allow SMS one-time passcodes as a fallback when FIDO2 keys are unavailable",
      "Exclude two monitored break-glass accounts with strong credentials",
      "Allow legacy authentication protocols for administrative scripts",
      "Set the sign-in frequency to 90 days to reduce prompts for administrators"
    ],
    answer: [0, 3],
    rationale: [
      "Cumple el primer requisito: una authentication strength resistente a phishing (FIDO2, Windows Hello for Business, certificado) más dispositivo conforme, combinados con AND.",
      "Confiar en la IP de la oficina contradice el requisito de MFA resistente a phishing y el principio de Zero Trust.",
      "El OTP por SMS no es resistente a phishing: rompe el primer requisito.",
      "Cumple el segundo requisito: si la política o el MFA fallan, las cuentas break-glass permiten recuperar el tenant; se protegen con credenciales fuertes y alertan en cada uso.",
      "La autenticación heredada no admite MFA; hay que bloquearla, no permitirla.",
      "Una frecuencia de 90 días debilita el control de sesión de las cuentas más sensibles; a los administradores conviene pedirles reautenticación a menudo."
    ],
    explanation: "Diseño típico: **phishing-resistant MFA + compliant device** para administradores y **break-glass accounts** excluidas y vigiladas; despliega primero en **report-only**. Pistas: *phishing-resistant*, *managed devices*, *must not lose access*.",
    ref: T + "#conditional-access",
    tags: ["conditional-access", "break-glass", "mfa"]
  },
  {
    id: "2.4-10", obj: "2.4", type: "single", diff: 3,
    stem: "A defense contractor is rolling out FIDO2 security keys. Policy requires that only FIPS-validated key models purchased by the company can be registered, and users must not be able to enroll personal keys or synced passkeys. Which of the following should the relying party implement?",
    stem_es: "Un contratista de defensa despliega llaves de seguridad FIDO2. La política exige que solo puedan registrarse los modelos validados FIPS comprados por la empresa, y los usuarios no deben poder registrar llaves personales ni passkeys sincronizadas. ¿Qué debe implementar el relying party?",
    choices: [
      "Require user verification with a PIN during every authentication ceremony",
      "Set attestation conveyance to none so authenticators stay anonymous",
      "Require attestation and allow only approved AAGUIDs from FIDO metadata",
      "Bind each new credential to the corporate IP range used during registration"
    ],
    answer: 2,
    rationale: [
      "La user verification prueba que el usuario desbloqueó la llave, pero no dice nada del modelo ni de si la compró la empresa.",
      "Con attestation none el relying party no recibe ninguna prueba del modelo: es lo contrario de lo que exige la política.",
      "La attestation del registro incluye el AAGUID (modelo) y una firma del fabricante que se valida contra el FIDO Metadata Service; aceptar solo los AAGUID aprobados (o usar enterprise attestation) cumple la política.",
      "La IP no tiene relación con el tipo de autenticador y además rompería el uso legítimo desde otras redes."
    ],
    explanation: "«Solo hardware aprobado» → **attestation** (direct o enterprise) validada contra **FIDO MDS** con una lista de **AAGUID** permitidos. Pistas: *only approved key models*, *must not enroll personal keys or synced passkeys*.",
    ref: T + "#attestations",
    tags: ["attestation", "fido2", "webauthn"]
  },
  {
    id: "2.4-11", obj: "2.4", type: "single", diff: 2,
    stem: "A fintech company runs 35 microservices, each with its own hard-coded authorization logic. Auditors found inconsistent rules for who can approve transfers, and changing a rule requires redeploying several services. Which of the following architectural changes BEST addresses these findings?",
    stem_es: "Una fintech tiene 35 microservicios, cada uno con su propia lógica de autorización programada. Los auditores encontraron reglas incoherentes sobre quién puede aprobar transferencias, y cambiar una regla exige redesplegar varios servicios. ¿Qué cambio de arquitectura resuelve MEJOR estos hallazgos?",
    choices: [
      "Move every service to mandatory access control with labels on each record",
      "Use a central PDP for authorization and enforce its decisions at a gateway",
      "Add a web application firewall in front of all microservices to block abuse",
      "Store each service's authorization rules in its own database for faster updates"
    ],
    answer: 1,
    rationale: [
      "MAC impone etiquetas y clearance; es rígido y no resuelve por sí mismo la dispersión de la lógica en 35 servicios.",
      "Separar la decisión (un PDP con políticas como código revisadas en un único sitio) de la aplicación (PEP en el gateway o en sidecars) da reglas coherentes, auditables y modificables sin redesplegar.",
      "Un WAF filtra ataques web, pero no toma decisiones de autorización de negocio como quién puede aprobar una transferencia.",
      "Guardar las reglas en la base de datos de cada servicio mantiene 35 fuentes de verdad distintas: el problema original."
    ],
    explanation: "**Externalized authorization**: PDP central + PEP en cada entrada + PIP para atributos + PAP con *policy as code*. Pistas: *inconsistent rules*, *hard-coded*, *redeploying*.",
    ref: T + "#pdp-pep",
    tags: ["pdp", "pep", "authorization"]
  },
  {
    id: "2.4-12", obj: "2.4", type: "match", diff: 1,
    stem: "A new security analyst is classifying the access controls found during an assessment. Match each access requirement with the access control model it describes.",
    stem_es: "Un analista nuevo clasifica los controles de acceso encontrados en una evaluación. Empareja cada requisito con el modelo de control de acceso que describe.",
    pairs: [
      ["Document owners decide which colleagues can edit their files", "Discretionary access control (DAC)"],
      ["Users with SECRET clearance cannot read TOP SECRET documents", "Mandatory access control (MAC)"],
      ["Accounts payable clerks receive the permissions of the AP-Clerk role", "Role-based access control (RBAC)"],
      ["Access requires the Finance department, a managed device and business hours", "Attribute-based access control (ABAC)"],
      ["The firewall blocks RDP from the internet for every user", "Rule-based access control"]
    ],
    explanation: "Pregúntate **quién fija la regla**: el dueño (**DAC**), las etiquetas del sistema (**MAC**), la función de trabajo (**RBAC**), atributos y contexto (**ABAC**) o una regla global igual para todos (**rule-based**).",
    ref: T + "#modelos",
    tags: ["access-control-models"]
  },
  {
    id: "2.4-13", obj: "2.4", type: "multi", diff: 2,
    stem: "After an incident, investigators could not reconstruct how an attacker moved from the IdP to the payments API: timestamps across systems disagreed by several minutes, and each system used its own request identifiers. Which of the following changes would BEST improve future investigations?",
    stem_es: "Tras un incidente, los investigadores no pudieron reconstruir cómo pasó un atacante del IdP a la API de pagos: las marcas de tiempo de los sistemas diferían varios minutos y cada sistema usaba sus propios identificadores de petición. ¿Qué cambios mejorarían MEJOR las investigaciones futuras?",
    choices: [
      "Log the full bearer token on every request so sessions can be replayed later",
      "Synchronize all systems to a common NTP source and log timestamps in UTC",
      "Record submitted passwords on failed logins to tell typos from attacks",
      "Keep each system's logs locally to avoid network overhead",
      "Propagate a correlation ID from the IdP through the gateway to the app logs",
      "Log only failed authentication events to reduce storage costs"
    ],
    answer: [1, 4],
    rationale: [
      "Un bearer token en un log es una credencial robable; se registra su jti o un hash, nunca el token completo.",
      "Sin un reloj común no se pueden ordenar los eventos ni validar las ventanas de assertions y tokens: resuelve la primera pista del escenario.",
      "Nunca se registran contraseñas, ni siquiera las fallidas: a menudo son la contraseña real con una errata.",
      "Los logs locales se pierden o se manipulan y no se correlacionan; deben centralizarse en el SIEM.",
      "Un identificador común (correlation ID, InResponseTo, jti) permite seguir la misma sesión entre IdP, gateway y API: resuelve la segunda pista.",
      "Los inicios de sesión correctos son los que revelan el uso de credenciales robadas; no pueden omitirse."
    ],
    explanation: "Para investigar: **NTP + UTC**, **correlation IDs** y logs centralizados e íntegros, **sin secretos**. Pistas: *timestamps disagreed*, *own request identifiers*.",
    ref: T + "#logging",
    tags: ["logging", "auditing"]
  },
  {
    id: "2.4-14", obj: "2.4", type: "single", diff: 1,
    stem: "A retailer needs a single TLS certificate for shop.altamira.example, altamira-shop.example and m.altamira.example, all served by the same load balancer. Which of the following certificate types meets this requirement?",
    stem_es: "Un minorista necesita un único certificado TLS para shop.altamira.example, altamira-shop.example y m.altamira.example, todos servidos por el mismo balanceador. ¿Qué tipo de certificado cumple el requisito?",
    choices: [
      "A wildcard certificate for *.altamira.example",
      "An extended validation certificate for altamira.example",
      "A self-signed certificate trusted through the load balancer",
      "A SAN (multi-domain) certificate listing all three names"
    ],
    answer: 3,
    rationale: [
      "El wildcard cubre un nivel de altamira.example (shop y m), pero no un dominio distinto como altamira-shop.example.",
      "EV describe el nivel de validación de la organización, no cuántos nombres cubre; con un solo nombre no cumple.",
      "Los navegadores de los clientes no confían en un autofirmado; sirve como trust anchor o en pruebas, no en una tienda pública.",
      "Un certificado SAN (multi-domain) incluye varios nombres concretos, aunque sean de dominios distintos, en la extensión Subject Alternative Name."
    ],
    explanation: "Varios nombres de **dominios distintos** → **SAN / multi-domain**. Un wildcard cubre un solo nivel de **un** dominio. Pista: *altamira-shop.example* rompe el wildcard.",
    ref: T + "#cert-types",
    tags: ["pki", "certificate-types"]
  },
  {
    id: "2.4-15", obj: "2.4", type: "single", diff: 3,
    stem: "Altamira Logistics will issue a subordinate CA certificate to a subsidiary so that it can run its own issuing CA. The subordinate CA must only be able to issue certificates for names under subsidiary.example and must not be able to create further CAs. Which of the following sets of extensions in the subordinate CA certificate BEST meets these requirements?",
    stem_es: "Altamira Logistics emitirá un certificado de CA subordinada a una filial para que opere su propia CA emisora. La CA subordinada solo debe poder emitir certificados para nombres bajo subsidiary.example y no debe poder crear más CA. ¿Qué conjunto de extensiones en el certificado de la CA subordinada cumple MEJOR estos requisitos?",
    choices: [
      "CA:TRUE with pathLenConstraint 0, plus Name Constraints for subsidiary.example",
      "Basic Constraints CA:FALSE and a SAN that contains subsidiary.example",
      "Extended Key Usage serverAuth and Certificate Policies with the subsidiary's OID",
      "Key Usage keyCertSign and an AIA extension that points to subsidiary.example"
    ],
    answer: 0,
    rationale: [
      "pathLenConstraint 0 impide que la sub-CA cree CA por debajo, y Name Constraints (crítica, solo en certificados de CA) hace que los clientes rechacen cualquier hoja fuera de subsidiary.example aunque la firma sea válida.",
      "Con CA:FALSE el certificado no puede firmar certificados: la filial no podría operar su CA. El SAN describe la identidad del propio certificado, no lo que puede emitir.",
      "EKU y Certificate Policies limitan usos y políticas, no los nombres que la CA puede firmar ni su profundidad.",
      "keyCertSign es necesario para firmar, pero no limita los nombres; la AIA solo indica dónde descargar el certificado del emisor."
    ],
    explanation: "Restringir una sub-CA: **Basic Constraints** (CA:TRUE, **pathLenConstraint 0**) + **Name Constraints**. Pistas: *only names under*, *must not create further CAs*.",
    ref: T + "#extensions",
    tags: ["pki", "extensions", "name-constraints"]
  },
  {
    id: "2.4-16", obj: "2.4", type: "single", diff: 2,
    stem: "An internal PKI's OCSP responder is overwhelmed by queries from thousands of browsers that connect to the corporate intranet portals. Users report slow page loads, and the privacy office objects that the PKI team can see which portal each employee visits. The portals run on NGINX. Which of the following BEST addresses all of these concerns?",
    stem_es: "El responder OCSP de una PKI interna está saturado por las consultas de miles de navegadores que se conectan a los portales de la intranet. Los usuarios se quejan de cargas lentas y la oficina de privacidad objeta que el equipo de PKI puede ver qué portal visita cada empleado. Los portales corren en NGINX. ¿Qué opción resuelve MEJOR todas estas preocupaciones?",
    choices: [
      "Publish the CRL every hour instead of once a day",
      "Disable revocation checking in the browsers through GPO",
      "Enable OCSP stapling on the intranet web servers",
      "Add three more OCSP responders behind a load balancer"
    ],
    answer: 2,
    rationale: [
      "Cambiar la frecuencia de la CRL no reduce las consultas al responder OCSP que hacen los navegadores, que es lo que satura el sistema y expone la privacidad.",
      "Desactivar la revocación elimina un control de seguridad: se aceptarían certificados revocados.",
      "Con stapling, cada servidor pide el estado de su certificado cada pocas horas y lo entrega en el handshake: desaparecen la carga por cliente, la latencia extra y la visibilidad de la CA sobre qué portal visita cada usuario.",
      "Más responders reparten la carga, pero mantienen la consulta por cliente (latencia) y la exposición de privacidad."
    ],
    explanation: "Pistas clásicas de **OCSP stapling**: *overwhelmed responder*, *slow*, *privacy*. En NGINX: `ssl_stapling on;` y `ssl_stapling_verify on;`.",
    ref: T + "#ocsp-stapling",
    tags: ["pki", "ocsp", "stapling"]
  },
  {
    id: "2.4-17", obj: "2.4", type: "single", diff: 3,
    stem: `During a PKI review, an architect finds the following settings on an AD CS template that is published on the issuing CA:<pre>Template:              Altamira-WebServer-v2
Subject Name:          Supply in the request
Application Policies:  Server Authentication, Client Authentication
Issuance Requirements: CA certificate manager approval = No
Security:              Domain Users = Read, Enroll</pre>Web server administrators still need to request certificates with custom DNS names. Which of the following changes BEST reduces the risk?`,
    stem_es: "En una revisión de la PKI, un arquitecto encuentra esta configuración en una plantilla de AD CS publicada en la CA emisora. Los administradores de servidores web siguen necesitando pedir certificados con nombres DNS propios. ¿Qué cambio reduce MEJOR el riesgo?",
    choices: [
      "Increase the key length to 4096 bits and enable private key archival",
      "Remove Client Authentication and limit Enroll to the web admins group",
      "Reduce the validity period of the template from two years to one year",
      "Enable auto-enrollment for Domain Users so that every request is audited"
    ],
    answer: 1,
    rationale: [
      "Una clave más larga no cambia quién puede pedir el certificado ni para qué sirve.",
      "La combinación peligrosa es «Supply in the request» + Client Authentication + Enroll para todos sin aprobación (el patrón ESC1): cualquiera podría pedir un certificado con el UPN de un administrador en el SAN y autenticarse como él. Quitar clientAuth y restringir Enroll rompe la combinación sin impedir que los web admins indiquen sus nombres DNS; exigir aprobación del CA manager sería un refuerzo adicional.",
      "Menos validez reduce la exposición temporal, pero un certificado de un año a nombre de un administrador sigue siendo devastador.",
      "Dar auto-enrollment a Domain Users amplía aún más quién obtiene el certificado: empeora el problema."
    ],
    explanation: "Plantillas seguras: **Enroll mínimo**, **EKU acotado**, subject desde AD (o aprobación si lo aporta el solicitante) y **revisión periódica**. Pistas: *Supply in the request*, *Client Authentication*, *Domain Users: Enroll*, *approval = No*.",
    ref: T + "#templates",
    tags: ["pki", "templates", "ad-cs"]
  },
  {
    id: "2.4-18", obj: "2.4", type: "single", diff: 2,
    stem: "A company must deploy certificates to 3,000 corporate iOS and Android devices for Wi-Fi EAP-TLS authentication. The devices are managed by an MDM, and the internal PKI runs on AD CS. Which of the following is the BEST deployment approach?",
    stem_es: "Una empresa debe desplegar certificados en 3.000 dispositivos iOS y Android corporativos para autenticación Wi-Fi EAP-TLS. Los dispositivos los gestiona un MDM y la PKI interna funciona con AD CS. ¿Cuál es el MEJOR enfoque de despliegue?",
    choices: [
      "Issue one wildcard certificate and push the same key pair to every device",
      "Ask users to generate CSRs on their phones and email them to the PKI team",
      "Use ACME http-01 challenges from each phone against the internal CA",
      "Use the MDM with NDES as a SCEP RA and a unique challenge per device"
    ],
    answer: 3,
    rationale: [
      "Una misma clave en 3.000 dispositivos es un desastre: un solo robo los compromete a todos y no se puede revocar un dispositivo concreto.",
      "Un proceso manual por correo no escala, es propenso a errores y no garantiza que la clave se genere y quede protegida en el dispositivo.",
      "http-01 exige que la CA alcance un servidor web en el nombre validado; un móvil no lo expone, y además AD CS no habla ACME de forma nativa.",
      "Es el patrón habitual: el MDM pide en nombre del dispositivo a través de NDES, que actúa como RA de SCEP ante AD CS; un challenge dinámico por dispositivo evita que un secreto compartido permita pedir certificados a cualquiera."
    ],
    explanation: "Dispositivos móviles gestionados → **SCEP vía MDM** con **NDES como RA** y *challenge* dinámico. Servidores web/Linux → **ACME**; equipos Windows del dominio → **auto-enrollment**. Pistas: *3,000 devices*, *MDM*, *EAP-TLS*, *AD CS*.",
    ref: T + "#pki-deployment",
    tags: ["pki", "scep", "mdm", "deployment"]
  }
];
