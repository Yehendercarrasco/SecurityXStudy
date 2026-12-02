// scripts/banks/w07.mjs — Semana 07: IAM troubleshooting (3.1) + Endpoint & server security (3.2)
const T = "semana-07-eng-iam/teoria.html#";

export default [
  /* ------------------------------------------------------------------ 3.1 */
  {
    id: "3.1-01",
    obj: "3.1",
    type: "single",
    diff: 1,
    stem: "After a virtual machine was restored from a snapshot, users cannot authenticate to an internal web application that uses Kerberos. The domain controller logs the following error for the application server's account:<pre>Event 4769 - Kerberos service ticket request failed\nFailure code: 0x25\nClient: APP01$   Service: krbtgt/CORP.LOCAL</pre>Which of the following is the MOST likely cause?",
    stem_es: "Tras restaurar una máquina virtual desde un snapshot, los usuarios no pueden autenticarse en una aplicación web interna que usa Kerberos. El controlador de dominio registra el error 4769 con el código 0x25 para la cuenta del servidor. ¿Cuál es la causa MÁS probable?",
    choices: [
      "The service principal name was registered on two different service accounts",
      "The application server's computer account password was changed in Active Directory",
      "The restored virtual machine has a clock that is far from the domain controller time",
      "RC4 encryption was disabled and the account only has legacy encryption keys"
    ],
    answer: 2,
    rationale: [
      "Un SPN duplicado produciría KDC_ERR_PRINCIPAL_NOT_UNIQUE (10) o una caída a NTLM, no el código 0x25.",
      "Un cambio de contraseña da KRB_AP_ERR_MODIFIED (41) cuando el servicio no descifra el ticket; no aparece un 0x25 al pedir el ticket.",
      "0x25 es 37 en decimal: KRB_AP_ERR_SKEW. Un snapshot restaurado arrastra la hora antigua y supera la tolerancia de 5 minutos del KDC.",
      "Un problema de cifrado devuelve KDC_ERR_ETYPE_NOTSUPP (14), no 0x25."
    ],
    explanation: "El código **0x25 = KRB_AP_ERR_SKEW** (desfase de reloj). Kerberos compara los timestamps de los authenticators con una tolerancia de **5 minutos** por defecto. La corrección es **sincronizar la hora** (NTP / jerarquía de dominio), no ampliar la tolerancia. Pistas: *restored from a snapshot* + *0x25*.",
    ref: T + "kerberos",
    tags: ["kerberos", "clock-skew"]
  },
  {
    id: "3.1-02",
    obj: "3.1",
    type: "single",
    diff: 2,
    stem: "A systems administrator creates the DNS alias intranet.corp.local (CNAME) that points to web01. The site runs under a service account and Integrated Windows Authentication worked when users browsed to web01. Now users who browse to the alias are prompted for a password, and the domain controller shows KDC_ERR_S_PRINCIPAL_UNKNOWN for HTTP/intranet.corp.local. Which of the following should the administrator do to restore single sign-on while maintaining Kerberos?",
    stem_es: "Un administrador crea el alias DNS intranet.corp.local hacia web01. El sitio corre bajo una cuenta de servicio y la autenticación integrada funcionaba por web01. Ahora, con el alias, se pide contraseña y el DC muestra KDC_ERR_S_PRINCIPAL_UNKNOWN para HTTP/intranet.corp.local. ¿Qué debe hacer para restaurar el SSO manteniendo Kerberos?",
    choices: [
      "Register the HTTP/intranet.corp.local SPN on the web service account",
      "Increase the maximum tolerance for clock synchronization to 30 minutes",
      "Enable unconstrained delegation on the web server computer account",
      "Configure the browsers to fall back to NTLM for the entire intranet zone"
    ],
    answer: 0,
    rationale: [
      "El cliente pide un ticket para el nombre que resolvió (el alias); el KDC solo emite tickets para SPN registrados, y debe estar en una única cuenta.",
      "El error es de principal desconocido, no de desfase; ampliar la tolerancia solo abriría una ventana de replay.",
      "La delegación no crea SPN y la unconstrained delegation es una práctica a evitar: expone los TGT de los usuarios.",
      "Forzar NTLM esconde el problema y rebaja la seguridad (sin autenticación mutua, más expuesto a relay)."
    ],
    explanation: "**SPN ausente** → *principal unknown*. Los alias CNAME necesitan su propio SPN en la cuenta de servicio (`setspn -S HTTP/intranet.corp.local cuenta`), y en una sola cuenta para evitar duplicados. Pista: *works by one name, fails by the alias*.",
    ref: T + "kerberos",
    tags: ["kerberos", "spn", "dns"]
  },
  {
    id: "3.1-03",
    obj: "3.1",
    type: "single",
    diff: 2,
    stem: "The identity team renewed the signing certificate of the corporate IdP last night. This morning, every user fails to sign in to a SaaS application that is federated with SAML, and the application log shows 'Signature validation failed'. Other SaaS applications that consume the IdP metadata URL work correctly. Which of the following BEST resolves the issue?",
    stem_es: "El equipo de identidad renovó anoche el certificado de firma del IdP corporativo. Esta mañana nadie puede entrar en una aplicación SaaS federada con SAML y el log dice 'Signature validation failed'. Otras aplicaciones que consumen la URL de metadata funcionan. ¿Qué lo resuelve MEJOR?",
    choices: [
      "Extend the NotOnOrAfter value of every assertion to 24 hours for all users",
      "Disable signature validation on the SaaS application temporarily",
      "Change the NameID format from email address to a persistent identifier",
      "Import the new IdP signing certificate into the SaaS SAML configuration"
    ],
    answer: 3,
    rationale: [
      "El problema es la firma, no el tiempo; ampliar la validez solo agranda la ventana de replay.",
      "Desactivar la validación elimina la garantía de que la assertion la emitió el IdP; es una degradación de seguridad.",
      "El formato de NameID afecta a la identificación del usuario, no a la verificación de la firma.",
      "La app guarda el certificado antiguo del IdP. Importar el nuevo certificado (o la metadata actual, idealmente por URL) restaura la verificación."
    ],
    explanation: "Tras una **rotación del certificado de firma**, los SP que tienen una copia estática de la metadata rechazan las assertions. Se actualiza la metadata y, a futuro, se usa metadata URL y un periodo de **solapamiento** con ambos certificados. Pistas: *renewed certificate* + *all users* + *only one app*.",
    ref: T + "saml-ts",
    tags: ["saml", "federation", "metadata"]
  },
  {
    id: "3.1-04",
    obj: "3.1",
    type: "single",
    diff: 2,
    stem: "An API gateway validates JWT access tokens issued by the corporate identity provider. At 02:00 the provider rotated its signing keys, and all API calls now return HTTP 401. The gateway logs show: 'kid 2026-12-k2 not found in cached JWKS'. Which of the following is the BEST long-term fix?",
    stem_es: "Un API gateway valida los JWT emitidos por el IdP corporativo. A las 02:00 el IdP rotó sus claves de firma y todas las llamadas devuelven 401. El log dice que el kid no se encuentra en el JWKS en caché. ¿Cuál es la MEJOR solución a largo plazo?",
    choices: [
      "Configure the gateway to skip signature validation for tokens from the corporate issuer",
      "Fetch keys from the issuer's jwks_uri and refresh the cache on an unknown kid",
      "Pin the previous public key in the gateway and rotate it manually each quarter",
      "Increase the token lifetime to 24 hours so that fewer tokens are validated"
    ],
    answer: 1,
    rationale: [
      "Sin verificar la firma, cualquiera podría fabricar tokens: se elimina el control central.",
      "El descubrimiento automático desde jwks_uri, con refresco ante un kid desconocido (y límite de frecuencia), absorbe las rotaciones sin intervención.",
      "Fijar la clave a mano reproduce el fallo en cada rotación y exige un proceso manual propenso a errores.",
      "Un token más largo no arregla la validación y amplía el daño si un token se roba."
    ],
    explanation: "El 401 viene de una **JWKS caché obsoleta**. Las librerías deben leer las claves de la `jwks_uri` (`/.well-known/openid-configuration`) y refrescar ante un `kid` nuevo. Pista: *rotated its signing keys* + *kid not found*.",
    ref: T + "oidc-ts",
    tags: ["oidc", "jwt", "jwks"]
  },
  {
    id: "3.1-05",
    obj: "3.1",
    type: "single",
    diff: 2,
    stem: "A conditional access policy blocks sign-ins from outside the home country. A salesperson on a business trip uses the company-approved always-on VPN, which exits in a third country, and is blocked even though the laptop is compliant and MFA succeeds. The sign-in log reports 'Blocked by location condition'. The security team wants to keep the geographic control for everyone else. Which of the following is the BEST action?",
    stem_es: "Una política de acceso condicional bloquea inicios de sesión desde fuera del país. Un comercial de viaje usa la VPN corporativa, que sale por un tercer país, y es bloqueado aunque el portátil es conforme y el MFA se superó. El equipo quiere mantener el control geográfico para el resto. ¿Cuál es la MEJOR acción?",
    choices: [
      "Remove the location condition from the policy for all users in the company",
      "Exclude the salesperson's account from all of the conditional access policies",
      "Add the VPN egress IP ranges as a trusted named location in the policy",
      "Replace MFA with SMS codes so the policy is satisfied from any country"
    ],
    answer: 2,
    rationale: [
      "Elimina el control geográfico para todos, justo lo que se quiere conservar.",
      "Excluir la cuenta de todas las políticas deja a un usuario de alto valor sin controles y se olvida con facilidad.",
      "Las IP de salida de la VPN corporativa son un origen conocido; marcarlas como ubicación de confianza mantiene el control geográfico y respeta el resto de condiciones (dispositivo conforme, MFA).",
      "SMS no influye en la condición de ubicación y además es un factor más débil."
    ],
    explanation: "El bloqueo es un **falso positivo de ubicación** por el punto de salida de la VPN. Se corrige con una **named/trusted location** acotada, sin desactivar la política. Pista: *always-on VPN* + *blocked by location*.",
    ref: T + "conditional-access-ts",
    tags: ["conditional-access", "geolocation", "vpn"]
  },
  {
    id: "3.1-06",
    obj: "3.1",
    type: "multi",
    diff: 2,
    stem: "The IdP sign-in log for a finance employee shows six push notifications sent between 02:11 and 02:13, five of them denied or unanswered, followed by an approval from an IP address in another country. The employee was asleep. Which of the following controls would BEST reduce the likelihood of this attack in the future?",
    stem_es: "El log del IdP muestra seis notificaciones push entre las 02:11 y las 02:13, cinco rechazadas o sin respuesta, seguidas de una aprobación desde una IP de otro país. El empleado dormía. ¿Qué controles reducirían MEJOR la probabilidad de este ataque?",
    choices: [
      "Require number matching and show the application and location in the MFA prompt",
      "Allow SMS codes as the fallback method when the push is not answered",
      "Increase the password complexity requirements to 20 characters",
      "Move privileged users to phishing-resistant authenticators such as FIDO2 security keys",
      "Extend the push notification timeout to five minutes"
    ],
    answer: [0, 3],
    rationale: [
      "Number matching exige teclear un número que solo ve quien tiene delante la pantalla de login; un atacante remoto no puede facilitarlo y aprobar a ciegas deja de funcionar.",
      "SMS añade un método más débil como alternativa: el atacante elegirá el eslabón más débil.",
      "La contraseña ya era conocida por el atacante (por eso llega al MFA); más complejidad no frena el abuso del segundo factor.",
      "FIDO2 está ligado al origen legítimo y no depende de que el usuario 'apruebe' correctamente: elimina la fatiga y el phishing del segundo factor.",
      "Un tiempo de espera mayor da más ocasión de que el usuario acepte por cansancio."
    ],
    explanation: "Es **MFA fatigue** (ATT&CK T1621). Se mitiga con **number matching + contexto**, límites de intentos y **phishing-resistant MFA**. Además: revocar sesiones y rotar la contraseña de la cuenta. Pista: *repeated pushes* + *asleep*.",
    ref: T + "mfa",
    tags: ["mfa", "mfa-fatigue", "fido2"]
  },
  {
    id: "3.1-07",
    obj: "3.1",
    type: "single",
    diff: 2,
    stem: "A company deploys 802.1X with PEAP on the corporate wireless network. After a RADIUS server certificate was replaced with one issued by a new internal CA, managed laptops display a warning and refuse to connect. The RADIUS log shows: 'TLS Alert read: fatal: unknown ca'. Which of the following is the MOST likely cause?",
    stem_es: "Una empresa usa 802.1X con PEAP en la Wi-Fi corporativa. Tras sustituir el certificado del servidor RADIUS por uno emitido por una nueva CA interna, los portátiles gestionados muestran una advertencia y no conectan. El log del RADIUS dice 'TLS Alert read: fatal: unknown ca'. ¿Cuál es la causa MÁS probable?",
    choices: [
      "The access points and the RADIUS server no longer share the same RADIUS secret value",
      "The supplicant does not trust the CA of the RADIUS server certificate",
      "The user passwords have expired in the corporate directory service",
      "The client certificates have expired on all of the managed laptops"
    ],
    answer: 1,
    rationale: [
      "Un shared secret incorrecto haría que el RADIUS descartara la petición; no habría un TLS alert del cliente en el log.",
      "El alert 'unknown ca' lo envía el cliente: no puede validar la cadena del certificado del servidor porque la CA nueva no está en su almacén de confianza. Se corrige distribuyendo la CA raíz por GPO/MDM.",
      "Una contraseña caducada produciría un fallo de MSCHAPv2 dentro del túnel, después de montar el TLS.",
      "PEAP no usa certificado de cliente; ese fallo corresponde a EAP-TLS y daría 'certificate expired'."
    ],
    explanation: "El **supplicant** debe confiar en la **CA que firmó el certificado del RADIUS**; si no, rechaza el túnel TLS (*unknown ca*). Solución: desplegar la raíz por GPO/MDM y mantener validación estricta del servidor (no 'aceptar cualquiera'). Pista: *new internal CA* + *unknown ca*.",
    ref: T + "dot1x",
    tags: ["802.1x", "peap", "radius", "pki"]
  },
  {
    id: "3.1-08",
    obj: "3.1",
    type: "single",
    diff: 1,
    stem: "A security analyst is concerned that an attacker in the parking lot can capture the WPA2-Personal handshake of the office wireless network and then try millions of passphrases offline. A RADIUS infrastructure is not available. Which of the following changes BEST mitigates this specific risk?",
    stem_es: "A un analista le preocupa que un atacante en el aparcamiento capture el handshake de la Wi-Fi WPA2-Personal y pruebe millones de contraseñas fuera de línea. No hay infraestructura RADIUS. ¿Qué cambio mitiga MEJOR este riesgo concreto?",
    choices: [
      "Hide the SSID and enable MAC address filtering",
      "Reduce the transmit power of the access points",
      "Migrate the network to WPA3-Personal, which uses SAE",
      "Switch to TKIP encryption with a longer rekey interval"
    ],
    answer: 2,
    rationale: [
      "Ocultar el SSID y filtrar MAC son controles triviales de evadir y no impiden capturar el handshake.",
      "Reducir la potencia disminuye el alcance pero no elimina el riesgo de un atacante cercano.",
      "SAE es un intercambio de claves autenticado por contraseña: lo capturado no permite probar contraseñas fuera de línea y cada sesión tiene claves independientes (forward secrecy).",
      "TKIP es un cifrado antiguo, vulnerable y obsoleto; empeora la situación."
    ],
    explanation: "**WPA3-Personal usa SAE**, que resiste los **offline dictionary attacks** que sí afectan al handshake de WPA2-PSK. Sin RADIUS no se puede usar WPA3-Enterprise. Pista: *offline* + *no RADIUS*.",
    ref: T + "mfa",
    tags: ["sae", "wpa3", "wireless"]
  },
  {
    id: "3.1-09",
    obj: "3.1",
    type: "single",
    diff: 2,
    stem: "A company evaluates two fingerprint readers for a data center. Vendor A reports a crossover error rate (CER) of 1.5%, and vendor B reports 4%. The security team requires that unauthorized persons are almost never accepted, even if authorized staff must occasionally retry. Which of the following statements is MOST accurate?",
    stem_es: "Una empresa evalúa dos lectores de huellas para un centro de datos. El proveedor A informa de un CER del 1,5 % y el B del 4 %. Se exige que casi nunca se acepte a personas no autorizadas, aunque el personal autorizado deba reintentar. ¿Qué afirmación es MÁS exacta?",
    choices: [
      "Reader B is more accurate because a higher CER means fewer false acceptances overall",
      "The CER is irrelevant because only the false rejection rate affects security risk",
      "A higher false acceptance rate is acceptable if the false rejection rate is also high",
      "Reader A is more accurate; tune it toward a lower FAR even if the FRR rises"
    ],
    answer: 3,
    rationale: [
      "Es al revés: un CER menor indica un sistema más preciso.",
      "La FRR afecta a la usabilidad; la que afecta a la seguridad es la FAR.",
      "Un FAR alto significa aceptar impostores, lo contrario de lo que pide el requisito.",
      "El menor CER (A) indica mayor precisión global; para alta seguridad se ajusta el umbral hacia una FAR baja aceptando más rechazos de personal legítimo (FRR)."
    ],
    explanation: "**CER/EER** compara la precisión (menor es mejor). **FAR** = impostores aceptados (seguridad); **FRR** = legítimos rechazados (usabilidad). Mover el umbral baja una y sube la otra. Pista: *unauthorized almost never accepted*.",
    ref: T + "biometrics",
    tags: ["biometrics", "far", "frr", "cer"]
  },
  {
    id: "3.1-10",
    obj: "3.1",
    type: "single",
    diff: 3,
    stem: "A cloud engineer has an identity-based policy that allows s3:* on all resources, yet delete requests to the bucket 'finance-archive' return AccessDenied. The bucket belongs to the same account, and there are no permission boundary or session policy attached to the engineer's role. The account is a member of an organization. Which of the following is the MOST likely reason?",
    stem_es: "Un ingeniero cloud tiene una política basada en identidad que permite s3:* sobre todos los recursos, pero las peticiones de borrado al bucket finance-archive devuelven AccessDenied. El bucket es de la misma cuenta y no hay permissions boundary ni session policy. La cuenta pertenece a una organización. ¿Cuál es el motivo MÁS probable?",
    choices: [
      "An explicit deny in the bucket policy or in a service control policy overrides the allow",
      "The identity-based policy must also be copied into the bucket policy for same-account access",
      "S3 requires an additional implicit allow before an explicit allow takes effect",
      "The trust policy of the role does not include the s3:DeleteObject action"
    ],
    answer: 0,
    rationale: [
      "Un explicit deny (en la resource policy del bucket o en una SCP de la organización) prevalece sobre cualquier allow, incluido s3:*.",
      "En la misma cuenta basta con un allow en la identity o en la resource policy; no hay que duplicarlo.",
      "El 'implicit allow' no existe: el modelo es deny por defecto, allow explícito y deny explícito que gana.",
      "La trust policy define quién puede asumir el rol (sts:AssumeRole), no las acciones sobre S3."
    ],
    explanation: "La lógica de evaluación es: **explicit deny > allow > implicit deny**. Con un allow amplio y un AccessDenied, busca un **deny** (bucket policy, SCP) y usa el policy simulator y CloudTrail. Pista: *even though* the user has full permissions.",
    ref: T + "cloud-iam",
    tags: ["cloud-iam", "explicit-deny", "scp"]
  },
  {
    id: "3.1-11",
    obj: "3.1",
    type: "multi",
    diff: 2,
    stem: "A secret-scanning tool alerts that a long-lived access key for a production cloud service account was committed to a public code repository 40 minutes ago. Which of the following actions should the security team take FIRST? ",
    stem_es: "Una herramienta de secret scanning avisa de que una clave de acceso de larga duración de una cuenta de servicio de producción se subió a un repositorio público hace 40 minutos. ¿Qué acciones debe tomar el equipo PRIMERO?",
    choices: [
      "Delete the commit and force-push the repository history",
      "Revoke the exposed key immediately and issue a new one stored in a vault",
      "Ask the developer to change the repository visibility to private and take no further action",
      "Review the cloud audit logs for use of the key since the commit time",
      "Wait for the next scheduled 90-day rotation window"
    ],
    answer: [1, 3],
    rationale: [
      "Limpiar el historial es recomendable después, pero el secreto ya pudo ser copiado por bots; no neutraliza el riesgo.",
      "Revocar y rotar es la contención inmediata: invalida la clave expuesta y la nueva se entrega desde un vault, no desde el código.",
      "Pasar a privado no deshace lo que ya se copió; sin revocar, la clave sigue siendo válida.",
      "Hay que determinar si la clave se usó (origen, acciones, recursos) para evaluar el impacto y contener el incidente.",
      "Esperar a la rotación programada deja la clave válida durante semanas."
    ],
    explanation: "Un secreto publicado se considera **comprometido**: primero **revocar/rotar**, luego **investigar el uso** en los logs y después limpiar el repositorio y mover a roles/vault. Pista: *committed to a public repository*.",
    ref: T + "secrets",
    tags: ["secrets", "rotation", "incident-response"]
  },
  {
    id: "3.1-12",
    obj: "3.1",
    type: "single",
    diff: 2,
    stem: "Domain administrators currently hold permanent membership in privileged groups. Auditors require that elevated rights are available only when needed, are approved by a second person, expire automatically, and that the administrator's session on critical servers is reviewable afterwards. Which of the following solutions BEST meets these requirements?",
    stem_es: "Los administradores de dominio tienen pertenencia permanente a grupos privilegiados. Auditoría exige que los privilegios elevados estén disponibles solo cuando se necesiten, con aprobación de una segunda persona, caduquen solos y que la sesión en servidores críticos pueda revisarse después. ¿Qué solución cumple MEJOR estos requisitos?",
    choices: [
      "Enforce a 60-day password rotation for all of the privileged accounts",
      "Add MFA to the administrators' standard sign-in and keep the memberships",
      "Implement PIM with JIT activation and approval, plus PAM session recording",
      "Create shared administrator accounts and log their usage in a spreadsheet file"
    ],
    answer: 2,
    rationale: [
      "Rotar la contraseña no elimina el privilegio permanente ni aporta aprobación ni grabación.",
      "MFA protege el inicio de sesión, pero los privilegios siguen permanentes y sin aprobación.",
      "PIM aporta elegibilidad, activación JIT con aprobación y caducidad; PAM protege las credenciales (check-out) y graba la sesión para su revisión.",
      "Las cuentas compartidas destruyen la trazabilidad individual; una hoja de cálculo no es un control fiable."
    ],
    explanation: "**PIM** (activación *just-in-time*, con aprobación y tiempo) + **PAM** (vault, check-out, **session recording**) implementa **zero standing privilege**. Pistas: *only when needed* + *approved* + *expire* + *reviewable*.",
    ref: T + "privileged",
    tags: ["pim", "pam", "jit"]
  },
  {
    id: "3.1-13",
    obj: "3.1",
    type: "match",
    diff: 2,
    stem: "Match each help desk symptom to its MOST likely root cause.",
    stem_es: "Empareja cada síntoma del help desk con su causa raíz MÁS probable.",
    pairs: [
      ["SAML login fails with 'Audience restriction not satisfied'", "The SP entity ID configured in the IdP differs from the one the SP publishes"],
      ["OIDC login fails at the IdP with 'redirect_uri mismatch'", "The redirect URI sent by the app is not registered exactly in the app registration"],
      ["AssumeRole returns AccessDenied for a user who has full S3 permissions", "The role's trust policy does not list the caller as a principal"],
      ["Authenticator app codes are always rejected on one phone", "The device clock is out of sync with the server (TOTP time drift)"],
      ["Switch port stays unauthorized and the RADIUS server logs nothing", "The authenticator and the RADIUS server do not share the same secret or client entry"]
    ],
    extra: ["The IdP signing certificate is not trusted by the browser"],
    explanation: "Cada síntoma señala una **comparación que no coincide**: audiencia/entityID (SAML), URI exacta (OIDC), **trust policy** (quién puede asumir el rol), reloj (TOTP) y **shared secret/RADIUS client** (802.1X; si el RADIUS no registra nada, la petición no llegó o se descartó).",
    ref: T + "decisiones",
    tags: ["troubleshooting", "saml", "oidc", "radius"]
  },

  /* ------------------------------------------------------------------ 3.2 */
  {
    id: "3.2-01",
    obj: "3.2",
    type: "single",
    diff: 1,
    stem: "A manufacturer uses fixed-function Windows workstations on the production floor. They run five approved applications and never need new software. A recent report showed that signature-based antivirus missed a newly compiled malware sample. Which of the following controls BEST prevents this type of event on these systems?",
    stem_es: "Un fabricante usa estaciones Windows de función fija en la planta con cinco aplicaciones aprobadas y sin necesidad de software nuevo. Un informe mostró que el antivirus por firmas no detectó un malware recién compilado. ¿Qué control previene MEJOR este tipo de evento en esos equipos?",
    choices: [
      "A deny-list with the hashes of known malware samples, updated daily",
      "An application allow-list that permits only the approved binaries",
      "A weekly full-disk scan with a second antivirus engine and new signatures",
      "A host-based firewall rule that blocks outbound traffic on TCP 445"
    ],
    answer: 1,
    rationale: [
      "Una deny-list solo bloquea lo ya conocido; un binario nuevo no está en la lista.",
      "En equipos de función fija, la allow-list (WDAC/AppLocker) bloquea todo lo que no esté aprobado, incluido el malware desconocido.",
      "Un segundo motor de firmas sigue dependiendo de que la muestra se conozca y el escaneo semanal actúa tarde.",
      "El firewall en el puerto 445 limita un vector de propagación, pero no impide la ejecución del binario."
    ],
    explanation: "**Application allow-listing** convierte lo desconocido en no confiable; ideal en equipos de función fija. La deny-list siempre llega tarde. Pistas: *newly compiled malware* + *five approved applications*.",
    ref: T + "app-control",
    tags: ["application-control", "allow-list"]
  },
  {
    id: "3.2-02",
    obj: "3.2",
    type: "single",
    diff: 2,
    stem: "A security engineer plans to enforce AppLocker rules for the finance department, which uses several in-house tools. In a pilot, the engineer sets the rules to audit-only mode and reviews the following events:<pre>EventID 8003  C:\\Finance\\Tools\\recon.exe  was allowed to run but would have been blocked\nEventID 8003  C:\\Users\\ana\\Downloads\\invoice_view.exe  would have been blocked\n</pre>Which of the following is the BEST next step before switching to enforce mode?",
    stem_es: "Un ingeniero va a imponer reglas de AppLocker en finanzas, que usa herramientas propias. En el piloto en modo audit ve dos eventos 8003: una herramienta interna en C:\\Finance\\Tools y un ejecutable descargado por un usuario. ¿Cuál es el MEJOR siguiente paso antes de pasar a enforce?",
    choices: [
      "Add a path rule that allows every executable stored under C:\\Users",
      "Switch to enforce mode now because both events appear to be legitimate software",
      "Sign the in-house tool, add a publisher rule, and investigate the downloaded file",
      "Disable the Application Identity service so that users are never blocked again"
    ],
    answer: 2,
    rationale: [
      "Permitir todo C:\\Users anula la protección: es justo donde el usuario (y el malware) puede escribir.",
      "Un ejecutable descargado de una ruta de usuario no es automáticamente legítimo; pasar a enforce sin revisar rompería la herramienta y no investigaría el otro.",
      "Se resuelve la herramienta legítima con una regla de publisher (firmando el código) o hash, y se revisa el ejecutable descargado antes de decidir si se permite.",
      "Sin el servicio Application Identity AppLocker no se aplica: es desactivar el control, no ajustarlo."
    ],
    explanation: "El modo **audit (8003)** sirve para **completar la política** con reglas de **publisher/hash** y revisar lo desconocido antes de **enforce (8004)**. Evita reglas por rutas escribibles por usuarios. Pista: *audit-only* + *in-house tools*.",
    ref: T + "app-control",
    tags: ["applocker", "audit-mode", "wdac"]
  },
  {
    id: "3.2-03",
    obj: "3.2",
    type: "single",
    diff: 2,
    stem: "An EDR console raises a high-severity alert: winword.exe on a finance laptop launched powershell.exe with a long encoded command that downloaded a script and started connecting to an unfamiliar external IP address. The SOC wants to stop further spread while preserving forensic evidence. Which of the following should the analyst do FIRST?",
    stem_es: "Una consola EDR avisa de que winword.exe lanzó powershell.exe con un comando codificado que descargó un script y empezó a conectar a una IP externa desconocida. El SOC quiere frenar la propagación conservando la evidencia. ¿Qué debe hacer el analista PRIMERO?",
    choices: [
      "Isolate the laptop from the network using the EDR containment feature",
      "Reimage the laptop immediately and issue a replacement laptop to the user",
      "Delete the downloaded script file and close the alert as remediated",
      "Ask the user to restart the computer to stop the running PowerShell process"
    ],
    answer: 0,
    rationale: [
      "El aislamiento de red del EDR corta la comunicación con el atacante y con otros equipos, pero mantiene el equipo encendido y accesible para recoger evidencia.",
      "Reinstalar destruye evidencia y la causa raíz se quedaría sin investigar.",
      "Borrar el script elimina un artefacto y no confirma si hay persistencia ni otros ficheros.",
      "Reiniciar borra la memoria volátil, que contiene evidencia valiosa, y puede activar persistencia."
    ],
    explanation: "Orden de respuesta: **contener** (aislar con EDR), **preservar evidencia**, investigar, erradicar y recuperar. La cadena Office → PowerShell codificado es un patrón de **unauthorized execution** (T1059).",
    ref: T + "edr",
    tags: ["edr", "containment", "incident-response"]
  },
  {
    id: "3.2-04",
    obj: "3.2",
    type: "single",
    diff: 2,
    stem: "After a help desk laptop was compromised, an incident responder found that the attacker authenticated to 60 other workstations using the same built-in local administrator credentials. The company wants to stop this movement without changing how support staff perform remote assistance. Which of the following is the BEST solution?",
    stem_es: "Tras comprometer un portátil del help desk, el equipo de respuesta descubrió que el atacante se autenticó en otras 60 estaciones con las mismas credenciales del administrador local integrado. La empresa quiere frenar esto sin cambiar cómo soporte da asistencia remota. ¿Cuál es la MEJOR solución?",
    choices: [
      "Disable the built-in local administrator account on all of the workstations",
      "Deploy Windows LAPS to give each workstation a unique, rotated admin password",
      "Require a change of the shared local administrator password every 180 days",
      "Block all remote desktop traffic at the perimeter firewall of the company network"
    ],
    answer: 1,
    rationale: [
      "Deshabilitar la cuenta impide el uso por soporte para recuperar equipos y no elimina otras cuentas locales reutilizadas.",
      "LAPS genera una contraseña aleatoria y única por equipo, se rota y se guarda en AD/Entra ID con acceso delegado; el compromiso de un equipo ya no abre los demás.",
      "Una contraseña compartida sigue siendo compartida; rotarla cada 180 días mantiene el riesgo.",
      "El tráfico es interno (este-oeste); el firewall perimetral no lo ve."
    ],
    explanation: "**Windows LAPS** elimina la **reutilización de credenciales locales** (lateral movement, T1550/T1021) con contraseñas únicas y rotadas. Se complementa con host firewall entre estaciones. Pista: *same local administrator credentials* en muchos equipos.",
    ref: T + "epm",
    tags: ["laps", "lateral-movement", "privilege"]
  },
  {
    id: "3.2-05",
    obj: "3.2",
    type: "single",
    diff: 3,
    stem: "Sysmon on a file server records the following event, and the EDR classifies it as credential dumping:<pre>EventID 10 ProcessAccess\nSourceImage: C:\\Users\\Public\\svc.exe\nTargetImage: C:\\Windows\\System32\\lsass.exe\nGrantedAccess: 0x1010</pre>The team wants a preventive control that makes this memory read ineffective even if an attacker obtains local administrator privileges on Windows Server 2022. Which of the following is the BEST choice?",
    stem_es: "Sysmon registra en un servidor de ficheros un evento 10 en el que un binario desconocido accede a lsass.exe y el EDR lo clasifica como credential dumping. Se quiere un control preventivo que haga ineficaz esa lectura de memoria aunque el atacante tenga privilegios de administrador local en Windows Server 2022. ¿Cuál es la MEJOR opción?",
    choices: [
      "Add the hash of the binary to the antivirus deny-list of the endpoint",
      "Increase the Security log size to 1 GB so more events are retained",
      "Enable Credential Guard and LSA protection on the server",
      "Rename the local administrator account to a non-default name on each server"
    ],
    answer: 2,
    rationale: [
      "Bloquear un hash no cubre variantes ni otras herramientas; es reactivo.",
      "Mayor tamaño de log mejora la retención, pero no impide la lectura ni protege las credenciales.",
      "Credential Guard aísla los secretos con virtualización (VBS) y LSA protection impide que procesos no confiables abran LSASS: el acceso, incluso con admin local, no obtiene credenciales utilizables.",
      "Renombrar la cuenta es seguridad por oscuridad: el SID sigue siendo el mismo."
    ],
    explanation: "Control **preventivo** contra **credential dumping (T1003.001)**: **Credential Guard + LSA protection (RunAsPPL)** (y la regla ASR para LSASS). La detección es el evento 10 de Sysmon. Pista: *even if the attacker has local administrator*.",
    ref: T + "ttps",
    tags: ["credential-dumping", "credential-guard", "lsass"]
  },
  {
    id: "3.2-06",
    obj: "3.2",
    type: "single",
    diff: 2,
    stem: "A threat hunter suspects that attackers are running obfuscated PowerShell commands on several servers. Process creation logs show only 'powershell.exe -enc ...' with a long Base64 string, which the analyst cannot read. Which of the following should be enabled to capture the actual decoded code that was executed?",
    stem_es: "Un cazador de amenazas sospecha que se ejecutan comandos PowerShell ofuscados en varios servidores. Los logs de creación de procesos solo muestran powershell.exe -enc con una cadena Base64 ilegible. ¿Qué debe habilitarse para capturar el código decodificado que se ejecutó?",
    choices: [
      "Process creation auditing without command-line data",
      "NetFlow collection on the server VLAN and its uplinks",
      "Windows Firewall logging for dropped inbound packets",
      "PowerShell Script Block Logging forwarded to the SIEM"
    ],
    answer: 3,
    rationale: [
      "Sin línea de comandos solo se ve el nombre del ejecutable, y aun con ella el contenido sigue codificado.",
      "NetFlow muestra conexiones, no el código ejecutado.",
      "Los paquetes descartados no revelan el contenido de scripts.",
      "Script Block Logging registra el bloque de código tras decodificarlo (4104), incluso si venía ofuscado; reenviarlo al SIEM evita que se pierda."
    ],
    explanation: "**4104** captura el script ya desofuscado; **4688** con command line da el contexto de ejecución. Pista: *obfuscated PowerShell* + *capture the actual code*.",
    ref: T + "event-logging",
    tags: ["logging", "powershell", "script-block"]
  },
  {
    id: "3.2-07",
    obj: "3.2",
    type: "single",
    diff: 2,
    stem: "A Linux administrator moves a website from /home/web to /srv/site on a server where SELinux is in enforcing mode. Apache now returns 403 for every page even though the file permissions are 755. The audit log contains an AVC denial for httpd_t reading user_home_t files. To fix the issue while keeping the security model, which of the following should the administrator do?",
    stem_es: "Un administrador Linux mueve un sitio web de /home/web a /srv/site en un servidor con SELinux en enforcing. Apache devuelve 403 aunque los permisos son 755 y el log de auditoría muestra una denegación AVC de httpd_t leyendo ficheros user_home_t. Para corregirlo manteniendo el modelo de seguridad, ¿qué debe hacer?",
    choices: [
      "Run chmod -R 777 on the /srv/site directory tree",
      "Set SELinux to disabled in /etc/selinux/config and reboot the server",
      "Run setenforce 0 and leave the server in permissive mode permanently",
      "Set the httpd_sys_content_t context on /srv/site and run restorecon"
    ],
    answer: 3,
    rationale: [
      "SELinux es independiente de los permisos Unix; cambiar el modo no afecta a la denegación y además abre permisos.",
      "Desactivar SELinux elimina el confinamiento de todo el sistema para resolver una etiqueta mal puesta.",
      "Permissive sirve para confirmar el diagnóstico de forma temporal, pero dejarlo así elimina la protección.",
      "Los ficheros movidos conservan el tipo user_home_t; se define el contexto correcto con semanage fcontext y se aplica con restorecon."
    ],
    explanation: "La causa es la **etiqueta (type)** equivocada, no los permisos. Se corrige con `semanage fcontext` + `restorecon`; `ausearch -m avc` / `audit2why` ayudan al diagnóstico. Pista: *enforcing* + *AVC denial* + *403 with 755*.",
    ref: T + "selinux",
    tags: ["selinux", "mac", "linux"]
  },
  {
    id: "3.2-08",
    obj: "3.2",
    type: "single",
    diff: 2,
    stem: "A company lets employees read corporate email on their personal smartphones. When an employee leaves, the company must remove corporate data from the phone without deleting the employee's photos or personal apps, and must block access from phones that are jailbroken. Which of the following BEST meets these requirements?",
    stem_es: "Una empresa permite leer el correo corporativo en smartphones personales. Cuando un empleado se va debe eliminar los datos corporativos sin borrar fotos ni apps personales, y bloquear los móviles con jailbreak. ¿Qué cumple MEJOR estos requisitos?",
    choices: [
      "A full remote wipe command issued by the MDM administrator console",
      "MDM with a corporate container, selective wipe and a jailbreak compliance policy",
      "A VPN client that tunnels all of the phone traffic through the data center",
      "A mobile antivirus application installed and managed by the employee"
    ],
    answer: 1,
    rationale: [
      "Un wipe completo borra también los datos personales y no es apropiado en BYOD.",
      "La contenedorización separa datos corporativos, el selective wipe elimina solo el contenedor y la política de cumplimiento permite bloquear jailbreak/root (y el acceso condicional lo aplica).",
      "La VPN protege el tráfico, pero no permite borrar datos ni comprobar el estado del dispositivo.",
      "Un antivirus gestionado por el empleado no ofrece control corporativo ni borrado."
    ],
    explanation: "BYOD → **MDM + containerization + selective wipe + compliance policy** (alimenta el conditional access). Pistas: *personal smartphones* + *without deleting personal data*.",
    ref: T + "config-mdm",
    tags: ["mdm", "byod", "selective-wipe"]
  },
  {
    id: "3.2-09",
    obj: "3.2",
    type: "single",
    diff: 2,
    stem: "A compliance scan of 200 Linux servers shows that 35 of them no longer match the approved CIS-based baseline: SSH root login is enabled and an unneeded FTP service is running. All servers matched the baseline at deployment six months ago. Which of the following would BEST prevent this situation from recurring?",
    stem_es: "Un escaneo de cumplimiento de 200 servidores Linux muestra que 35 ya no cumplen el baseline basado en CIS: SSH root habilitado y un servicio FTP innecesario. Todos cumplían el baseline en el despliegue hace seis meses. ¿Qué evitaría MEJOR que se repita?",
    choices: [
      "Redeploy all of the servers from the golden image once a year",
      "Reduce the number of administrators to a single trusted person",
      "Enforce the baseline with configuration management, drift detection and change control",
      "Apply the baseline again with a manual checklist after every audit"
    ],
    answer: 2,
    rationale: [
      "Un despliegue anual deja once meses de exposición al drift.",
      "Un único administrador crea un punto único de fallo y no impide cambios incorrectos.",
      "Una herramienta de configuration management (Ansible, DSC, Intune) reaplica y verifica el baseline continuamente, detecta el drift y exige change control para las excepciones.",
      "Un checklist manual después de cada auditoría es reactivo y propenso a errores."
    ],
    explanation: "Es **configuration drift**: la configuración real se aleja del baseline (CIS/STIG). Se resuelve con **aplicación automática, medición continua y change management**. Pista: *matched the baseline at deployment*.",
    ref: T + "config-mdm",
    tags: ["configuration-management", "drift", "cis"]
  },
  {
    id: "3.2-10",
    obj: "3.2",
    type: "multi",
    diff: 2,
    stem: "A new internet-facing web server will be deployed. The security architect must reduce its attack surface before it goes live. Which of the following actions should be included in the hardening plan?",
    stem_es: "Se desplegará un nuevo servidor web expuesto a Internet. El arquitecto debe reducir su superficie de ataque antes de ponerlo en producción. ¿Qué acciones debe incluir el plan de hardening?",
    choices: [
      "Disable unused services and close all ports except 443 and the management port from the admin subnet",
      "Leave the default accounts enabled so that the vendor can support the system",
      "Apply a host-based firewall with default deny for inbound traffic",
      "Install the full desktop environment to simplify administration",
      "Allow SMBv1 for compatibility with older file shares"
    ],
    answer: [0, 2],
    rationale: [
      "Eliminar servicios y puertos innecesarios aplica el principio de *least functionality* y reduce lo atacable.",
      "Dejar cuentas por defecto es una puerta conocida; se deben deshabilitar o cambiar.",
      "Un firewall de host con denegación por defecto permite solo lo imprescindible y limita el movimiento si algo falla.",
      "Un entorno de escritorio añade software y servicios sin necesidad, aumentando la superficie.",
      "SMBv1 es un protocolo obsoleto y vulnerable que debe deshabilitarse."
    ],
    explanation: "**Attack surface reduction**: quitar servicios/puertos innecesarios, **default deny** en el host firewall, cuentas por defecto fuera, protocolos antiguos fuera, parches y baseline CIS/STIG. Pista: *before it goes live* + *reduce its attack surface*.",
    ref: T + "asr",
    tags: ["attack-surface", "host-firewall", "hardening"]
  },
  {
    id: "3.2-11",
    obj: "3.2",
    type: "multi",
    diff: 2,
    stem: "A SOC lead wants to address two issues on corporate laptops: employees open phishing links that load malicious web content, and there is no alerting when critical system binaries are modified. Which of the following controls should be implemented?",
    stem_es: "Un responsable de SOC quiere abordar dos problemas en los portátiles: los empleados abren enlaces de phishing que cargan contenido web malicioso y no hay alertas cuando se modifican binarios críticos del sistema. ¿Qué controles debe implantar?",
    choices: [
      "Remote browser isolation for links from email and uncategorized sites",
      "A DNS sinkhole for newly registered domains only",
      "File integrity monitoring on system directories and critical registry keys",
      "A deny-list of ransomware file extensions on file shares",
      "Full-disk encryption with a pre-boot PIN"
    ],
    answer: [0, 2],
    rationale: [
      "El aislamiento del navegador ejecuta el contenido fuera del endpoint, de modo que un enlace malicioso no entrega código al equipo.",
      "Un sinkhole de dominios nuevos ayuda, pero solo cubre una parte del problema y no aborda la modificación de binarios.",
      "FIM calcula hashes de ficheros y claves críticas y alerta cuando cambian sin autorización.",
      "Una lista de extensiones de ransomware es un control de otro problema y fácil de evadir.",
      "El cifrado protege datos en reposo ante robo del equipo, no ante contenido web malicioso ni cambios de binarios."
    ],
    explanation: "**Browser isolation** protege la ruta navegador → endpoint; **FIM** (HIDS) **detecta** cambios no autorizados en ficheros críticos. Pistas: *phishing links* + *critical binaries modified*.",
    ref: T + "config-mdm",
    tags: ["browser-isolation", "fim", "hids"]
  },
  {
    id: "3.2-12",
    obj: "3.2",
    type: "order",
    diff: 2,
    stem: "A security engineer is rolling out application control (WDAC) to an enterprise fleet. Place the following steps in the correct order.",
    stem_es: "Un ingeniero implanta application control (WDAC) en toda la flota. Ordena los pasos correctamente.",
    items: [
      "Inventory the approved applications and define publisher and hash rules",
      "Deploy the policy to a pilot group in audit mode",
      "Review the audit events and add the missing legitimate applications",
      "Switch the policy to enforce mode for the pilot, then expand in rings",
      "Monitor block events and maintain an exception and update process"
    ],
    explanation: "Despliegue seguro: **inventariar → auditar → analizar eventos (3076) → completar reglas → enforce por anillos (3077) → mantener**. Pasar directamente a enforce rompe aplicaciones y empuja a desactivar el control.",
    ref: T + "app-control",
    tags: ["wdac", "rollout", "audit-mode"]
  },
  {
    id: "3.2-13",
    obj: "3.2",
    type: "match",
    diff: 2,
    stem: "Match each threat-actor technique with the control that BEST prevents or limits it.",
    stem_es: "Empareja cada técnica del atacante con el control que MEJOR la previene o limita.",
    pairs: [
      ["Credential dumping from LSASS memory", "Credential Guard and LSA protection"],
      ["Lateral movement over SMB between workstations", "Host-based firewall rules that block peer-to-peer SMB"],
      ["Unauthorized execution of an unknown binary", "Application control in enforce mode"],
      ["Defensive evasion by stopping the EDR agent", "Tamper protection and log forwarding to the SIEM"],
      ["Privilege escalation from a standard user account", "Endpoint privilege management and removal of local admin rights"]
    ],
    extra: ["Remote browser isolation"],
    explanation: "Cada TTP depende de un recurso que un control puede quitar: la memoria de LSASS (**Credential Guard**), el tráfico entre pares (**host firewall**), la ejecución libre (**allow-list**), el silencio de sensores (**tamper protection**/SIEM) y el admin local (**EPM**). Browser isolation protege otra ruta (navegador).",
    ref: T + "ttps",
    tags: ["ttp", "mitre-attack", "controls"]
  }
];
