# Semana 07 — IAM troubleshooting y seguridad de endpoints y servidores (Identity troubleshooting & endpoint hardening)

> [!KEY] Qué vas a dominar
> Dos mitades con un mismo hilo: **diagnosticar** por qué falla una identidad (Kerberos, SAML, OIDC, MFA, 802.1X, políticas IAM de la nube) y **endurecer y vigilar** el equipo donde esa identidad trabaja (application control, EDR, logging, LAPS, SELinux, MDM). En el examen casi todo llega como un escenario con un mensaje de error o un log: tu trabajo es leer la pista, localizar el punto del flujo donde se rompe y elegir la corrección **más segura**, no la más rápida (no se "desactiva MFA para que funcione").
> **Objetivos CAS-005:** 3.1 (*Given a scenario, troubleshoot common issues with identity and access management (IAM) components in an enterprise environment*) · 3.2 (*Given a scenario, analyze requirements to enhance the security of endpoints and servers*)

:::toc

## 0. Fundamentos previos {#fundamentos}

> [!TIP] Repaso exprés
> Si algo de esta sección te suena nuevo, repásalo en la Semana 00: [Security+ · identidad y acceso](../semana-00-nivelacion/teoria-security-plus.md#sp-iam) · [Security+ · malware](../semana-00-nivelacion/teoria-security-plus.md#sp-malware) · [CySA+ · análisis de endpoint](../semana-00-nivelacion/teoria-cysa-plus.md#cy-endpoint).

| Concepto | Qué necesitas recordar |
|---|---|
| **Authentication vs authorization** | Autenticar es probar quién eres; autorizar es decidir qué puedes hacer. Un fallo de "login" puede ser cualquiera de los dos |
| **IdP / SP (RP)** | El Identity Provider autentica y emite la prueba (assertion o token); el Service Provider / Relying Party la consume. Diseño completo en la [semana 05](../semana-05-arch-access/teoria.md#federacion) |
| **Reloj sincronizado (NTP)** | Kerberos, SAML, JWT y TOTP comparan **timestamps**; un reloj desviado rompe los cuatro |
| **Certificado, CA y cadena** | Quién firma qué y quién confía en quién; ver la [semana 05](../semana-05-arch-access/teoria.md#pki) |
| **Log source** | Origen de eventos (Windows Security log, Sysmon, IdP sign-in logs, CloudTrail, RADIUS accounting) que alimenta el SIEM |

> [!REMEMBER] Método de troubleshooting en cuatro preguntas
> 1. **¿Dónde se rompe?** (¿antes, durante o después de autenticar?) 2. **¿Qué compara el sistema que no coincide?** (hora, URL, nombre, clave, audiencia). 3. **¿Qué dice el log del lado que rechazó?** (siempre el lado receptor). 4. **¿Cuál es la corrección mínima que no baja la seguridad?**

## 1. Subject access control: quién pide acceso {#subject-access}

**La idea en una frase:** en control de acceso, un **subject** (*sujeto*) es la entidad **activa** que pide acceder a un **object** (*objeto*, el recurso pasivo). El sujeto no es solo una persona: es un **user**, un **process**, un **device** o un **service**, y cada uno necesita su propia identidad, su propia credencial y sus propios permisos.

> [!ANALOGY] El edificio de oficinas
> Una persona entra con su tarjeta (user). Pero también entra el servicio de limpieza con una llave maestra (service), el robot de mensajería que abre puertas por sí solo (process) y el portátil que se queda enchufado en la sala de reuniones (device). Si solo controlas a las personas, el resto circula sin identificar.
> *Dónde se rompe:* en un edificio los robots son pocos; en una empresa hay **más identidades no humanas que humanas**, y casi nadie revisa sus permisos.

> [!HOW] Qué ocurre con cada tipo de sujeto
> 1. **User:** se autentica con contraseña + MFA; recibe un token o un ticket que lleva su identidad.
> 2. **Process:** hereda el *access token* del usuario que lo lanzó (en Windows) o el UID/GID (en Linux); un proceso comprometido actúa con **esos** privilegios. Por eso se corre con el menor privilegio posible.
> 3. **Device:** se identifica con un certificado de máquina, una cuenta de equipo o un attestation del TPM; la política puede exigir "equipo conocido y sano".
> 4. **Service:** usa una *service account*, una *managed identity* o un rol asumible; debe tener credenciales rotadas y permisos mínimos.
> 5. El motor de decisión (ver [PDP/PEP](../semana-05-arch-access/teoria.md#pdp-pep)) evalúa **sujeto + acción + objeto + contexto** y permite o niega.

> [!WHY] ¿Por qué lo pregunta el examen?
> Porque los incidentes de IAM más caros vienen de sujetos olvidados: una cuenta de servicio con contraseña de hace ocho años y Domain Admin, un proceso que corre como SYSTEM sin necesidad, un dispositivo no gestionado con el mismo acceso que uno corporativo.

> [!EXAM] Cómo lo verás en inglés
> - *"A service account used by a legacy application has **excessive permissions**..."* → least privilege + gMSA / managed identity + rotación.
> - *"Which of the following identities is a **non-human** identity?"* → service account, workload identity, API key.
> - Colocaciones: *grant / revoke / scope access*, *enforce least privilege*, *an over-privileged account*.

> [!TRAP] Distractores típicos
> - "Es un servicio, no necesita MFA, así que no necesita control": los servicios se protegen con **rotación, vault, permisos mínimos y monitorización**, no con MFA.
> - "Compartir una cuenta de servicio entre aplicaciones simplifica la gestión": destruye la trazabilidad (*accountability*) y amplía el blast radius.

> [!QUIZ] Un script programado en un servidor falla cada 90 días con "invalid credentials". ¿Qué tipo de sujeto es y cuál es la corrección de fondo?
> Es un **service/process** con una contraseña que caduca. La corrección de fondo no es "que no caduque" sino pasar a **gMSA o a una identidad gestionada/secret en vault con rotación automática**, de modo que la credencial cambie sin que nadie la toque.

## 2. Kerberos desde el punto de vista del administrador {#kerberos}

**La idea en una frase:** **Kerberos** (RFC 4120) es un protocolo de autenticación basado en **tickets**: un tercero de confianza, el **Key Distribution Center (KDC)**, que en Active Directory vive en cada domain controller, entrega un ticket que el cliente enseña al servicio; así la contraseña **nunca viaja** hasta el servicio y el servicio no necesita hablar con el directorio en cada petición.

> [!ANALOGY] El parque de atracciones
> En la taquilla (**AS**, Authentication Service) enseñas tu documento y te dan una **pulsera** (**TGT**, Ticket-Granting Ticket) que no puedes leer ni falsificar. Con la pulsera vas al mostrador de fichas (**TGS**, Ticket-Granting Service) y pides una ficha para una atracción concreta (el **service ticket**). En la atracción entregas la ficha; el operador comprueba que es auténtica y que está **fechada hoy**. Nadie vuelve a pedirte el documento.
> *Dónde se rompe:* en el parque la fecha de la ficha la comprueba un humano con calendario; en Kerberos la comparan **dos relojes de máquinas**, y si no coinciden (más de 5 minutos por defecto) la ficha se rechaza aunque sea auténtica.

> [!HOW] Los seis mensajes (diagrama)
> 1. **AS-REQ:** el cliente pide un TGT. Con *pre-authentication* incluye un **timestamp cifrado con la clave derivada de su contraseña**: así el KDC verifica que conoce el secreto sin que viaje.
> 2. **AS-REP:** el KDC devuelve el **TGT** (cifrado con la clave de la cuenta **krbtgt**, ilegible para el cliente) y una **session key** para el cliente.
> 3. **TGS-REQ:** para acceder al servicio `HTTP/app01.corp.local`, el cliente envía el TGT, un **authenticator** (timestamp cifrado con la session key, anti-replay) y el **SPN** (*Service Principal Name*) que quiere.
> 4. **TGS-REP:** el KDC busca qué cuenta tiene ese SPN y emite el **service ticket**, cifrado con la **clave de esa cuenta de servicio**. El cliente tampoco puede leerlo.
> 5. **AP-REQ:** el cliente presenta ticket + authenticator al servicio. El servicio lo descifra con su propia clave (por eso necesita su contraseña o su **keytab** en Linux) y lee la identidad y el PAC (grupos).
> 6. **AP-REP** (opcional): el servicio prueba su identidad al cliente (**mutual authentication**).

![Los seis mensajes de Kerberos y los cuatro puntos de fallo más frecuentes, con su código de error](../shared/img/w07-kerberos-fallos.svg)

> [!WHY] ¿Por qué el reloj, el SPN y el DNS son tan críticos?
> Cada authenticator contiene un timestamp que **evita la reutilización (replay)** de un mensaje capturado; para validarlo, KDC y servicio deben coincidir en la hora con una tolerancia, que en Windows es de **5 minutos** por defecto (*Maximum tolerance for computer clock synchronization*). El **SPN** es la tabla de enrutamiento de la confianza: el KDC solo sabe qué clave usar si **exactamente una cuenta** registra ese nombre. Y el cliente construye el SPN con el nombre que le dio **DNS**, así que un registro erróneo produce un SPN que no existe.

> [!REAL] Diagnóstico de los fallos más comunes
> | Síntoma / error | Causa habitual | Cómo se confirma | Corrección |
> |---|---|---|---|
> | `KRB_AP_ERR_SKEW (37)`, evento 4768/4769 con código `0x25` | Reloj desfasado > 5 min (VM, laptop, Linux sin NTP) | `w32tm /query /status`, comparar horas | Sincronizar con la jerarquía de dominio (el PDC emulator es la raíz); en Linux, `chrony` |
> | `KDC_ERR_PREAUTH_FAILED (24)`, evento 4771 (código `0x18`) | Contraseña errónea o caducada en el cliente | Revisar quién y desde dónde (muchos 4771 = adivinanza) | Reset, o revisar credenciales cacheadas de un servicio |
> | `KDC_ERR_S_PRINCIPAL_UNKNOWN (7)`, 4769 con `0x7` | **SPN ausente**: nadie lo registra | `setspn -Q HTTP/app01.corp.local` | Registrar el SPN en la cuenta del servicio |
> | `KDC_ERR_PRINCIPAL_NOT_UNIQUE (10)` o autenticación que cae a NTLM | **SPN duplicado**: dos cuentas lo registran | `setspn -X` (busca duplicados) | Dejar el SPN en una sola cuenta |
> | `KRB_AP_ERR_MODIFIED (41)` | El servicio no puede descifrar el ticket: cambió la contraseña de la cuenta o el keytab es antiguo | `klist -k /etc/krb5.keytab` y `kvno` en Linux; fecha del último cambio de contraseña | Regenerar keytab o rotar de forma coordinada |
> | `KDC_ERR_ETYPE_NOTSUPP (14)` | Cifrado no soportado (RC4 desactivado y la cuenta solo tiene claves antiguas) | Atributo `msDS-SupportedEncryptionTypes` de la cuenta | Habilitar AES y restablecer la contraseña para generar claves AES |
> | Acceso por IP funciona con NTLM, por nombre falla | DNS apunta a otro host o alias sin SPN | `nslookup`, `klist` para ver el SPN pedido | Corregir el registro DNS o registrar el SPN del alias |

```text Linux: ver qué ve Kerberos (solo diagnóstico)
$ klist -e
Ticket cache: KEYRING:persistent:1000:1000
Default principal: ana@CORP.LOCAL
Valid starting       Expires              Service principal
12/01/2026 09:02:11  12/01/2026 19:02:11  krbtgt/CORP.LOCAL@CORP.LOCAL
        Etype (skey, tkt): aes256-cts-hmac-sha1-96, aes256-cts-hmac-sha1-96
$ KRB5_TRACE=/dev/stderr kinit ana     # muestra cada paso y el error exacto
```

> [!HOW] Delegación y buenas prácticas de cuentas de servicio
> 1. **Delegation** permite que un servicio actúe en nombre del usuario ante otro servicio (típico: web → base de datos). **Unconstrained delegation** guarda el TGT del usuario en el servidor: evítala. Prefiere **constrained** o **resource-based constrained delegation (RBCD)** y marca las cuentas privilegiadas como *"sensitive and cannot be delegated"* (o en el grupo **Protected Users**).
> 2. Usa **gMSA** (*group Managed Service Account*): AD genera y rota una contraseña aleatoria muy larga (por defecto cada 30 días) y los hosts autorizados la recuperan; nadie la conoce.
> 3. Si no hay gMSA: contraseña **larga y aleatoria** (25+ caracteres), cifrado **AES**, SPN mínimos y permisos mínimos.
> 4. Retira **RC4** de forma gradual (mide primero con los eventos 4769 cuyo cifrado sea `0x17`).
> 5. La cuenta **krbtgt** se rota **dos veces** (con espera entre ambas) tras un compromiso, para invalidar los TGT anteriores.

> [!REAL] Qué eventos monitorizar (Domain Controller)
> **4768** (TGT solicitado), **4769** (service ticket solicitado), **4771** (pre-authentication fallida), **4776** (validación NTLM; si hay mucho NTLM donde esperabas Kerberos, algo falla), **4624/4625** (logon correcto/fallido) y **4672** (privilegios especiales). Un pico de 4769 de una misma cuenta pidiendo muchos SPN, o muchos tickets con cifrado RC4 hacia cuentas de servicio, es la huella de **Kerberoasting** (MITRE ATT&CK **T1558.003**): el control es AES + contraseñas largas + gMSA, y la detección es alertar sobre ese patrón.

> [!EXAM] Cómo lo verás en inglés
> - *"Users cannot authenticate to a web application using Kerberos; the logs show **KRB_AP_ERR_SKEW**"* → **clock synchronization** (NTP).
> - *"A newly deployed web farm behind a load balancer alias fails Kerberos; NTLM works"* → **missing or duplicate SPN**.
> - *"A service account's password never expires and is shared..."* → **gMSA**.
> - Colocaciones: *register an SPN*, *a skewed clock*, *ticket lifetime*, *renew a ticket*, *forged ticket*.
> - **Pista:** "works by IP but not by name" → SPN/DNS; "worked yesterday, fails after VM restore" → clock.

> [!TRAP] Distractores típicos
> - "Aumentar la tolerancia de reloj a 60 minutos": abre una ventana larga de replay; la corrección es **sincronizar**.
> - "Desactivar Kerberos y usar NTLM": rebaja la seguridad y oculta el problema real.
> - "El TGT contiene la contraseña": no; la contraseña **nunca** se envía, solo se usa para derivar la clave.

> [!QUIZ] Un administrador crea el alias DNS `intranet.corp.local` (CNAME) hacia `web01`. Los usuarios reciben prompts de contraseña (cae a NTLM). ¿Por qué?
> El cliente pide un ticket para `HTTP/intranet.corp.local`, pero el SPN solo está registrado para `web01`. El KDC responde *principal unknown* y el navegador cae a NTLM. Se corrige **registrando el SPN del alias** en la cuenta del servicio (y solo ahí).

## 3. Troubleshooting de SAML {#saml-ts}

**La idea en una frase:** una **assertion** SAML es un documento XML **firmado** que el IdP entrega al SP a través del navegador; casi todos los fallos son una de estas comparaciones que no coincide: **hora**, **firma**, **audiencia**, **destino** o **atributos**. (El diseño del flujo está en la [semana 05](../semana-05-arch-access/teoria.md#saml).)

> [!ANALOGY] El volante de un médico con sello
> El IdP es el médico que firma y sella un volante para que te atienda el especialista (SP). El especialista comprueba: que el sello es del médico que conoce, que el volante **no ha caducado**, que va dirigido a **su consulta** y que trae los datos que necesita (nombre, aseguradora).
> *Dónde se rompe:* si el médico cambia de sello y el especialista no lo sabe, el volante auténtico se rechaza; en SAML eso es la rotación del certificado de firma sin actualizar la metadata.

> [!HOW] Qué valida el SP, en orden
> 1. **Firma:** verifica la firma con el certificado que tiene en la metadata del IdP. Si el IdP rotó su certificado y el SP guarda el viejo → *signature validation failed*.
> 2. **Issuer:** que `Issuer` sea el `entityID` esperado del IdP.
> 3. **Destination / Recipient:** que la assertion vaya a **su** ACS URL (*Assertion Consumer Service*) y no a otra.
> 4. **Conditions:** que `NotBefore` ≤ ahora < `NotOnOrAfter` (con una pequeña tolerancia, a veces 1-3 minutos), y que **`AudienceRestriction` contenga el `entityID` del SP**.
> 5. **SubjectConfirmation / InResponseTo:** que responda a una petición suya y no sea un replay.
> 6. **Atributos:** que lleguen el `NameID` (en el formato esperado) y los atributos que la aplicación mapea (email, grupos, rol).

```xml Fragmento de una assertion (lo que miras al depurar)
<saml:Assertion ID="_a8f..." IssueInstant="2026-12-01T09:15:02Z">
  <saml:Issuer>https://idp.corp.example/metadata</saml:Issuer>
  <saml:Subject>
    <saml:NameID Format="urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress">ana@corp.example</saml:NameID>
    <saml:SubjectConfirmationData Recipient="https://app.vendor.com/saml/acs" InResponseTo="_req42"/>
  </saml:Subject>
  <saml:Conditions NotBefore="2026-12-01T09:14:32Z" NotOnOrAfter="2026-12-01T09:19:32Z">
    <saml:AudienceRestriction><saml:Audience>https://app.vendor.com/saml/metadata</saml:Audience></saml:AudienceRestriction>
  </saml:Conditions>
</saml:Assertion>
```

![Árbol de decisión de troubleshooting de SSO: según dónde aparece el error (IdP, aplicación, bucle o MFA) se ven las causas más probables en SAML y OIDC](../shared/img/w07-arbol-saml-oidc.svg)

> [!REAL] Tabla de fallos y correcciones
> | Mensaje típico en el SP | Causa | Corrección |
> |---|---|---|
> | "Assertion is not yet valid" / "has expired" (`NotBefore` / `NotOnOrAfter`) | Reloj desviado en IdP o SP (o validez muy corta) | **NTP** en ambos; no ampliar la validez como solución |
> | "Signature validation failed" tras un cambio en el IdP | **Certificado de firma rotado** sin actualizar la metadata del SP | Reimportar la metadata; mejor, publicar **metadata URL** con ambos certificados durante la transición (*overlap*) |
> | "Audience restriction not satisfied" | El SP configurado en el IdP tiene otro `entityID` | Alinear el `entityID` exacto (mayúsculas y barras finales cuentan) |
> | "Invalid destination / ACS URL mismatch" | ACS URL registrada ≠ la que usa la app (http vs https, ruta) | Corregir la ACS URL en el IdP |
> | Login correcto pero sin permisos o con "email missing" | **Attribute mapping**: atributo con otro nombre o NameID en formato distinto | Mapear el claim correcto; verificar `NameID Format` |
> | Funciona para unos y no para otros | Usuarios no asignados a la app, o grupo sin sincronizar | Revisar asignación y reglas de claims |

> [!EXAM] Cómo lo verás en inglés
> - *"After the IdP team renewed its certificate, all users fail to log into the SaaS application with a signature error"* → **update the IdP metadata / signing certificate** on the SP.
> - *"The SAML response is rejected as expired although it was just issued"* → **time synchronization**.
> - Colocaciones: *the assertion is **replayed** / **expired***, *an audience mismatch*, *a claim mapping*.
> - **Pista:** "since last night" + "all users" → algo cambió en el IdP (certificado, metadata); "one app only" → configuración del SP.

> [!TRAP] Distractores típicos
> - "Desactivar la verificación de firma en el SP para que funcione": elimina la garantía de que el IdP emitió la assertion.
> - "Aumentar el `NotOnOrAfter` a 24 h": amplía la ventana de replay sin arreglar el reloj.

> [!QUIZ] El SaaS devuelve "Audience mismatch". El IdP envía `Audience = https://app.vendor.com/saml`, el SP espera `https://app.vendor.com/saml/metadata`. ¿Qué cambias y dónde?
> Se cambia el **Audience / entity ID del SP en la configuración de la aplicación en el IdP** para que coincida carácter por carácter con el `entityID` que publica el SP en su metadata. No se relaja la validación del SP.

## 4. Troubleshooting de OAuth 2.0 y OpenID Connect {#oidc-ts}

**La idea en una frase:** en OIDC y OAuth el IdP (*authorization server*) devuelve un **code** y luego **tokens** (JWT firmados); los fallos vienen de **redirecciones** que no coinciden, **códigos o tokens** caducados o reutilizados, **claves de firma** rotadas y **claims** (`iss`, `aud`, `exp`, `scope`) que no cumplen lo esperado. El diseño (flujos, PKCE, ID token) está en la [semana 05](../semana-05-arch-access/teoria.md#oidc).

> [!ANALOGY] El vale de lavandería
> Entregas la ropa y te dan un **vale** (authorization code) válido una vez y por poco tiempo. Solo puedes canjearlo en **ese mostrador** (`redirect_uri`) y presentando el resguardo que firmaste al entrar (PKCE). Si lo pierdes, lo usas dos veces o llegas tarde: *invalid_grant*.
> *Dónde se rompe:* el vale se canjea una sola vez y por la persona que lo pidió; un access token, en cambio, se puede usar muchas veces hasta que caduca.

> [!HOW] Dónde mirar según el error
> 1. **`redirect_uri mismatch` (error en el IdP, antes de login):** la URI del request debe coincidir **exactamente** con una registrada (esquema, host, puerto, ruta y barra final). Es una defensa anti-redirección maliciosa: no se resuelve con wildcards.
> 2. **`invalid_grant` (al canjear el code):** el code expiró (vive pocos minutos), ya se usó, el `redirect_uri` del canje difiere del inicial o el `code_verifier` de PKCE no corresponde al `code_challenge`. También ocurre con un *refresh token* revocado o caducado.
> 3. **`invalid_client`:** secret caducado o mal copiado (rotación de secretos).
> 4. **Fallo de validación del JWT:** firma no verificable porque el IdP **rotó las claves** y el cliente cachea un **JWKS** antiguo (el `kid` del header no existe); `iss` distinto del esperado (tenant equivocado), `aud` que no es esta API, `exp`/`nbf` fuera de tiempo por reloj.
> 5. **`insufficient_scope` / 403:** el token es válido pero no lleva el **scope** que la API exige: falta pedirlo y que el administrador (o el usuario) dé el *consent*.

```text Un access token rechazado, tal como lo ve la API
WARN  jwt validation failed: kid "2026-11-k2" not found in cached JWKS
WARN  jwt validation failed: aud claim "api://payroll-v1" != expected "api://payroll"
WARN  jwt validation failed: token expired at 1764579912 (now 1764580270, skew 5s)
```

> [!WHY] ¿Por qué hay tantas comparaciones exactas?
> Cada comparación cierra una puerta: `redirect_uri` impide que el code llegue a un atacante, `aud` impide usar el token de una API en otra, `iss` impide aceptar tokens de otro tenant, `exp` limita el daño de un token robado. Un error de "demasiado estricto" casi siempre es una **configuración** que difiere en un carácter, y la corrección es alinear, no relajar.

> [!REAL] Corrección de la rotación de claves (JWKS)
> Las librerías de validación deben obtener las claves desde la `jwks_uri` del documento `/.well-known/openid-configuration` y **refrescar la caché cuando aparezca un `kid` desconocido** (con un límite de frecuencia para no ser un vector de DoS). Si cachean una clave fija "para siempre", cada rotación del IdP tumba la aplicación.

> [!EXAM] Cómo lo verás en inglés
> - *"Users see **redirect_uri mismatch** after the application was moved to a new domain"* → register the new redirect URI in the app registration.
> - *"The API returns 401 after the identity provider rotated its signing keys"* → **refresh the JWKS** / enable automatic key discovery.
> - *"The token is valid but the API returns 403"* → **missing scope** (authorization), not authentication.
> - **Pista:** 401 = no autenticado/token inválido; 403 = autenticado pero sin permiso.

> [!TRAP] Distractores típicos
> - "Registrar `https://*.corp.example/*` como redirect URI": los wildcards son un riesgo (open redirect, robo de code).
> - "Emitir tokens de 24 h para evitar errores de expiración": alarga la utilidad de un token robado; mejor **refresh tokens** con rotación.
> - Confundir **ID token** (para el cliente, identidad) con **access token** (para la API).

> [!QUIZ] Tras un despliegue blue/green, un 5 % de los logins falla con `invalid_grant`. ¿Qué sospechas?
> Que el **code** se canjea desde un nodo que usa otro `redirect_uri` (entorno distinto) o que el `code_verifier` de PKCE se guardó en la sesión de otro nodo (sin *sticky session* ni almacén compartido). El síntoma intermitente apunta a **estado de sesión no compartido** entre nodos.

## 5. MFA, bucles de SSO y SAE {#mfa}

**La idea en una frase:** el **multifactor authentication (MFA)** combina factores distintos (*algo que sabes, tienes, eres*); en troubleshooting los fallos son de **tiempo** (TOTP), de **comportamiento humano** (fatiga de push) y de **eslabón débil** (SMS), y el **SSO** añade los bucles de redirección.

> [!ANALOGY] La caja fuerte con dos llaves
> Para abrirla hacen falta tu llave y un código que cambia cada 30 segundos. Si el reloj de tu llavero se adelanta, el código que muestras **ya no es el que espera** la caja.
> *Dónde se rompe:* una caja real no se cansa; un usuario sí: si le llegan 20 avisos de "¿eres tú?" a las 3 de la mañana, acabará aceptando uno.

> [!HOW] TOTP y push: cómo funcionan y cómo fallan
> 1. **TOTP** (RFC 6238): el servidor y la app comparten un secreto; ambos calculan HMAC(secreto, **tiempo / 30 s**) y truncan a 6 dígitos. No hay red de por medio.
> 2. El servidor acepta normalmente el paso actual y ±1 para tolerar pequeñas derivas. Si el móvil tiene el reloj desviado más allá, **todos** los códigos fallan. Corrección: sincronizar la hora del dispositivo (o resincronizar el token); no desactivar el MFA.
> 3. **Push:** el IdP envía una aprobación al móvil. Si el atacante ya tiene la contraseña, puede **disparar solicitudes repetidas** hasta que el usuario acepte (**MFA fatigue**, ATT&CK **T1621**).
> 4. Contramedidas: **number matching** (el usuario teclea el número que ve en la pantalla de login), mostrar **contexto** (aplicación y ubicación), limitar intentos, alertar por ráfagas y preferir **phishing-resistant MFA** (FIDO2/passkeys o certificados), que no depende de que el usuario "decida" bien.
> 5. **SMS/voz** como *fallback* es el eslabón más débil (SIM swapping, interceptación, phishing en tiempo real): el atacante elige el método más débil que permita la política.

> [!REAL] La huella en los logs del IdP
> ```text
> 02:11:03 user=lmorales result=MFA_DENIED   method=push ip=203.0.113.9  (usuario pulsa "no soy yo")
> 02:11:41 user=lmorales result=MFA_TIMEOUT  method=push ip=203.0.113.9
> 02:12:17 user=lmorales result=MFA_TIMEOUT  method=push ip=203.0.113.9
> 02:13:02 user=lmorales result=MFA_SUCCESS  method=push ip=203.0.113.9  <- tras 6 intentos, país distinto al habitual
> ```
> Respuesta: revocar sesiones y tokens, **resetear la contraseña**, registrar el incidente y activar number matching. No basta con "avisar al usuario".

> [!HOW] Bucles de SSO (redirect loops)
> 1. El usuario va a la app → la app lo redirige al IdP → el IdP lo devuelve a la app → la app **no reconoce la sesión** y vuelve a redirigir.
> 2. Causas: la cookie de sesión no se guarda (`SameSite`, `Secure`, dominio, o un proxy que termina TLS y la app cree que es HTTP); el balanceador manda cada petición a un nodo distinto sin sesión compartida; el `RelayState` o `state` se pierde; el usuario está autenticado pero **sin autorización** (falta el claim de rol) y la app reenvía en lugar de mostrar "acceso denegado".
> 3. Se diagnostica con la pestaña *Network* del navegador (cadena de 302, cabeceras `Set-Cookie`) y los logs de la app.

> [!HOW] SAE (WPA3) frente a PSK
> 1. En **WPA2-Personal (PSK)** la clave de sesión se deriva de la contraseña y del intercambio de nonces. Un atacante que **captura el handshake** puede probar contraseñas fuera de línea (*offline dictionary attack*) hasta acertar.
> 2. **Simultaneous Authentication of Equals (SAE)**, el handshake de WPA3-Personal (basado en Dragonfly), es un **password-authenticated key exchange**: cliente y AP demuestran conocer la contraseña sin exponer nada que permita adivinarla fuera de línea; cada intento exige interacción activa y limitable. Cada sesión obtiene claves independientes (**forward secrecy**), y **Protected Management Frames (PMF)** son obligatorias.
> 3. Troubleshooting típico: clientes antiguos que no soportan SAE no se asocian. La solución transitoria es el **modo de transición WPA2/WPA3**, sabiendo que permite que un atacante fuerce la bajada a PSK en esos clientes; el objetivo es migrar o aislar los clientes legacy en un SSID aparte.

> [!EXAM] Cómo lo verás en inglés
> - *"Users report that the authenticator app codes are always rejected, but only on devices restored from backup"* → **time drift** → sync device time.
> - *"A user approved an MFA prompt at 3 a.m. after dozens of denied requests"* → **MFA fatigue** → number matching + phishing-resistant MFA.
> - *"Prevent offline dictionary attacks against a wireless pre-shared key"* → **WPA3-SAE**.
> - **Pista:** "must not rely on SMS" → FIDO2, passkeys, TOTP o push con number matching.

> [!TRAP] Distractores típicos
> - "Cambiar el MFA a SMS porque es más sencillo para los usuarios": baja el nivel de aseguramiento.
> - "Excluir al usuario afectado de la política de MFA": un *workaround* que se queda para siempre; usa un **break-glass** controlado, no una exclusión.
> - Confundir SAE con "WPA3-Enterprise": SAE es WPA3-**Personal** (sin servidor RADIUS).

> [!QUIZ] ¿Por qué number matching frena el MFA fatigue y un simple "Approve / Deny" no?
> Con "Approve/Deny" el atacante solo necesita que el usuario pulse **sí** una vez. Con number matching, el usuario debe introducir el número que **solo ve quien está delante del login**; un atacante remoto no puede dárselo, y aprobar a ciegas deja de ser posible.

## 6. IEEE 802.1X y EAP: la puerta de la red {#dot1x}

**La idea en una frase:** **IEEE 802.1X** es el control de acceso **por puerto**: el switch o el access point mantiene el puerto cerrado (solo deja pasar tramas de autenticación) hasta que un servidor **RADIUS** confirma que el dispositivo o usuario es quien dice ser. Dentro de 802.1X, el **Extensible Authentication Protocol (EAP)** es el "sobre" que transporta el método de autenticación elegido.

> [!ANALOGY] El portero con interfono
> Llegas a una puerta cerrada. El portero (**authenticator**) no te conoce: solo habla con la central (**RADIUS server**) por el interfono y retransmite lo que dices. Si la central dice "adelante", abre y te asigna planta (VLAN). Tú (**supplicant**) llevas tu tarjeta.
> *Dónde se rompe:* el portero real a veces decide por su cuenta; el switch **nunca** decide, solo obedece al RADIUS (y por eso, si no hay RADIUS alcanzable, el puerto queda cerrado o cae a una VLAN de invitados según la configuración de *fail-open*).

> [!HOW] Los pasos con EAP-TLS
> 1. El puerto arranca en estado **unauthorized**: solo pasa **EAPOL** (EAP over LAN).
> 2. El supplicant envía `EAPOL-Start` (o el switch pide la identidad). El supplicant responde con su identidad.
> 3. El authenticator encapsula el EAP en un **RADIUS Access-Request** (UDP 1812; accounting en 1813) firmado con el **shared secret** que comparte con el servidor.
> 4. Servidor y cliente montan un túnel TLS y se presentan **certificados en los dos sentidos** (autenticación mutua): el cliente verifica el certificado del servidor y la **CA** que lo firmó; el servidor verifica el del cliente.
> 5. Si todo es válido, el servidor responde **Access-Accept**, con atributos de autorización (VLAN, ACL descargable, SGT).
> 6. El switch pasa el puerto a **authorized** y el tráfico fluye. Si algo falla: **Access-Reject**.

![802.1X con EAP-TLS: supplicant, authenticator y RADIUS, y los tres fallos de certificado y secreto compartido más habituales](../shared/img/w07-8021x-eap-tls.svg)

> [!HOW] Comparativa de métodos EAP
> | Método | Qué autentica | Credencial | Cuándo | Riesgo / fallo típico |
> |---|---|---|---|---|
> | **EAP-TLS** | Servidor **y** cliente con certificados | Certificado de cliente (idealmente con clave en TPM) | El más seguro; recomendado para equipos corporativos | Requiere PKI: certificado de cliente caducado o CA no aceptada |
> | **PEAP** (MSCHAPv2) | Servidor con certificado; usuario con contraseña dentro de un túnel TLS | Usuario y contraseña | Entornos Microsoft sin PKI de clientes | Si el cliente **no valida** el certificado del servidor, un RADIUS falso puede capturar credenciales |
> | **EAP-TTLS** | Servidor con certificado; el cliente va dentro del túnel con PAP/CHAP/MSCHAPv2 | Contraseña (certificado de cliente opcional) | Muy flexible; compatible con directorios no Microsoft | Igual: la validación del servidor lo es todo |
> | **EAP-FAST** | Túnel con credenciales protegidas (PAC) | Variable | Entornos Cisco | Gestión del PAC |

> [!REAL] Qué ves en un fallo (log del RADIUS)
> ```text FreeRADIUS (modo depuración), certificado de cliente caducado
> (12) eap_tls: Peer certificate chain verification failed
> (12) eap_tls: ERROR: TLS Alert read:fatal:certificate expired
> (12) Rejecting request: EAP-TLS failed
> (12) Sent Access-Reject Id 87 from 10.20.0.5:1812 to 10.20.4.2:51823
> ```
> En **Microsoft NPS**, los intentos aparecen en el Security log como **6272** (acceso concedido) y **6273** (denegado), con el motivo escrito. Si el log del RADIUS **no muestra nada**, el Access-Request no llegó: revisa el puerto, la IP del authenticator como *RADIUS client* y el **shared secret**.

> [!WHY] ¿Por qué EAP-TLS es la respuesta "BEST"?
> Elimina la contraseña de la ecuación (no hay nada que adivinar ni phishing), autentica **al equipo** y no solo al usuario, y permite ligar la clave del certificado al TPM. Su coste es operativo: necesitas **PKI** con emisión y renovación automática (por ejemplo, por MDM o GPO). El examen suele resolver el dilema así: *"corporate-managed devices + PKI available"* → EAP-TLS; *"no client certificates feasible"* → PEAP con validación estricta del certificado del servidor.

> [!EXAM] Cómo lo verás en inglés
> - *"Wired and wireless access must be restricted to **managed devices** that present a certificate"* → **802.1X with EAP-TLS**.
> - *"Users on the corporate Wi-Fi are asked to accept an unknown server certificate"* → the supplicant is not configured to **validate the RADIUS server certificate** / the **root CA is not trusted**.
> - Colocaciones: *supplicant, authenticator, authentication server*, *RADIUS shared secret*, *MAC authentication bypass (MAB)* para dispositivos sin supplicant (impresoras), *dynamic VLAN assignment*, *quarantine VLAN*.
> - **Pista:** "mutual authentication" + "certificates" → EAP-TLS.

> [!TRAP] Distractores típicos
> - "Sustituir el 802.1X por filtrado de MAC": la MAC se falsifica; MAB es un último recurso para dispositivos que no pueden usar supplicant.
> - "Desactivar la validación del certificado del servidor para que conecten todos": habilita ataques de **evil twin**.
> - "El switch autentica al usuario": lo hace el RADIUS; el switch solo es un *relay*.

> [!QUIZ] Los portátiles dejaron de conectar al Wi-Fi corporativo (EAP-TLS) el día 1; el RADIUS registra `certificate expired`. ¿Qué falló y cómo evitas que se repita?
> Los **certificados de cliente** emitidos hace un año caducaron y no se renovaron. Se evita con **auto-enrollment / renovación automática** (GPO o MDM) y con monitorización de fechas de caducidad con aviso previo (no esperar a que lo detecte el usuario).

## 7. Biometrics: FAR, FRR y CER {#biometrics}

**La idea en una frase:** un sistema **biometric** compara una característica del usuario (huella, rostro, iris) con una plantilla (*template*) y devuelve una **puntuación de parecido**; el sistema decide aceptar o rechazar según un **umbral**, y ese umbral reparte el error entre dos tipos.

> [!ANALOGY] El portero con foto
> Un portero que compara tu cara con la foto. Si es muy estricto, deja fuera a gente legítima (se queja de que "ayer sí me dejaba"); si es muy permisivo, deja pasar a alguien parecido. No existe un portero sin errores: solo se **mueve el cursor**.
> *Dónde se rompe:* un portero entiende "esta persona tiene gafas hoy"; el algoritmo solo ve números, y por eso necesita **liveness detection** para no aceptar una foto.

> [!HOW] Los tres números que debes dominar
> 1. **FAR** (*False Acceptance Rate*): proporción de impostores **aceptados** (error tipo II). Es el riesgo de **seguridad**.
> 2. **FRR** (*False Rejection Rate*): proporción de usuarios legítimos **rechazados** (error tipo I). Es el coste de **usabilidad**.
> 3. **CER / EER** (*Crossover Error Rate / Equal Error Rate*): el punto del umbral donde FAR = FRR. **Cuanto menor sea el CER, más preciso es el sistema** y es la métrica para **comparar** productos.
> 4. Subir la sensibilidad (umbral más estricto) **baja la FAR y sube la FRR**; bajarla hace lo contrario. Una instalación de alta seguridad (centro de datos) tolera más FRR; un acceso de oficina prioriza usabilidad.

> [!REAL] Aspectos de ingeniería
> - La plantilla se guarda **en el dispositivo** (enclave seguro o TPM) siempre que sea posible, no en un servidor central, y se almacena como una representación matemática, no como la imagen.
> - **Presentation attack detection / liveness:** distingue un rostro real de una foto, una máscara o un vídeo.
> - Una biometría **no se puede cambiar** si se filtra: se usa como un factor más (*inherence*), junto a algo que se tiene (el dispositivo con TPM), no como secreto único.
> - Cuestiones de privacidad y cumplimiento (datos biométricos son datos sensibles en muchas normativas) y **accesibilidad**: debe haber una alternativa para quien no puede usarla.

> [!EXAM] Cómo lo verás en inglés
> - *"Which metric should be used to **compare** the accuracy of two biometric systems?"* → **CER (crossover error rate)**.
> - *"Employees are frequently locked out of the secure lab due to fingerprint failures"* → **high FRR** → tune the threshold or improve the sensor/enrolment.
> - *"The system accepted an unauthorized person"* → **high FAR**.
> - **Pista:** "unauthorized person accepted" = FAR (seguridad); "authorized person denied" = FRR (usabilidad).

> [!TRAP] Distractores típicos
> - Invertir FAR y FRR: recuerda "**A**ceptado = FA**R**: el atacante se **A**cepta".
> - "Un CER más alto es mejor": al contrario, **menor** CER = más preciso.
> - "Biometría = no necesita MFA": sigue siendo un factor; para privilegiados se combina con otro.

> [!QUIZ] Un sistema A tiene CER 2 % y un sistema B 6 %. ¿Cuál es más preciso y por qué no basta saber el CER para elegir?
> El **A** (menor CER). Pero el CER es el punto de equilibrio; para elegir también importa **cómo se comporta el sistema en el umbral que necesitas** (en alta seguridad querrás una FAR muy baja, aceptando más FRR) y la usabilidad, accesibilidad y privacidad.

## 8. Secrets management: tokens, certificados, contraseñas y claves {#secrets}

**La idea en una frase:** **secrets management** es el conjunto de prácticas para **almacenar, entregar, rotar y destruir** credenciales no humanas (**tokens**, **certificates**, **passwords**, **keys**) sin dejarlas en código, ficheros de configuración ni variables de entorno persistentes; el elemento central es un **vault**.

> [!ANALOGY] La caja fuerte del hotel con registro
> Los empleados no llevan la llave maestra en el bolsillo: la **piden** en recepción (check-out), recepción apunta quién y para qué, y la llave **se cambia** cuando se devuelve. Si alguien se la dejó olvidada en una taquilla, se sustituye la cerradura, no solo se recoge la llave.
> *Dónde se rompe:* una llave de hotel se cambia con un cerrajero; una credencial filtrada en un repositorio público se considera **ya copiada**: borrar el commit no sirve, hay que **rotarla**.

> [!HOW] Ciclo de vida de un secreto
> 1. **Creación:** generado de forma aleatoria por el sistema, no escogido por una persona.
> 2. **Almacenamiento:** en un **vault** (HashiCorp Vault, AWS Secrets Manager, Azure Key Vault, CyberArk Conjur) cifrado, con **control de acceso por identidad** y auditoría de cada lectura.
> 3. **Entrega:** la aplicación se autentica ante el vault con su **identidad de carga de trabajo** (rol, managed identity, certificado) y recibe el secreto en tiempo de ejecución; mejor aún, **dynamic secrets**: credenciales temporales generadas bajo demanda que caducan solas.
> 4. **Rotación:** periódica y tras cualquier sospecha. Para que no haya caída, se hace **sin corte**: durante un tiempo valen dos versiones (la nueva y la anterior) y la aplicación recoge la nueva sin reiniciarse.
> 5. **Revocación y destrucción (deletion):** al retirar una aplicación o un empleado, se revocan tokens, se invalidan certificados (CRL/OCSP) y se **destruyen** las claves; en cifrado, destruir la clave equivale a destruir los datos (*crypto-shredding*).

> [!REAL] Fallos clásicos y su corrección
> | Síntoma | Causa | Corrección |
> |---|---|---|
> | Una app cae justo tras la rotación del secreto | La app leyó el secreto al arrancar y lo cachea | Recarga periódica o por evento; **ventana de solapamiento** con dos versiones válidas |
> | `x509: certificate has expired` en un servicio interno | Certificado sin renovación automática | ACME/auto-enrollment y alertas de caducidad |
> | Alerta de *secret scanning* con una clave AWS en GitHub | Credencial en el código | **Revocar y rotar primero**, limpiar el historial después, y pasar a roles |
> | Token de API usado desde otro país | Token de larga vida filtrado | Tokens de corta duración, *scopes* mínimos, revocación inmediata |
> | Contraseña compartida entre 10 servidores | Gestión manual | Vault + contraseñas únicas por sistema (LAPS para admin local) |

> [!EXAM] Cómo lo verás en inglés
> - *"Developers hard-coded database credentials in the application source"* → **a secrets vault** with **dynamic/short-lived credentials**.
> - *"After a credential was committed to a public repository"* → **revoke and rotate the credential** immediately.
> - Colocaciones: *rotate a secret*, *revoke a token*, *retrieve secrets at runtime*, *secret sprawl*, *least-privilege access to the vault*.
> - **Pista:** "without restarting the application" + "no downtime" → rotación con solapamiento.

> [!TRAP] Distractores típicos
> - "Cifrar el fichero de configuración con una clave guardada en el mismo servidor": desplaza el problema, no lo resuelve.
> - "Variables de entorno son seguras": aparecen en volcados de proceso y en logs de depuración.
> - "Borrar el secreto del repositorio basta": ya está comprometido; la acción es **rotar**.

> [!QUIZ] ¿Qué ventaja tiene un *dynamic secret* sobre un secreto estático rotado cada 90 días?
> La credencial es **única por consumidor y vive minutos**; si se filtra, expira sola y se sabe exactamente quién la pidió (trazabilidad). La rotación periódica deja una ventana de meses en la que una filtración sigue siendo útil.

## 9. Conditional access, attestation y configuración {#conditional-access-ts}

**La idea en una frase:** el **conditional access** evalúa en cada inicio de sesión el **contexto** (quién, desde qué equipo, desde dónde, a qué hora, con qué riesgo) y decide: permitir, exigir más (MFA) o bloquear. (El diseño está en la [semana 05](../semana-05-arch-access/teoria.md#conditional-access); aquí lo ves **desde el soporte**.)

> [!ANALOGY] El control de aduanas con criterios
> No basta con el pasaporte válido: se mira de dónde vienes, qué llevas y si coincides con alguna alerta. Con el mismo pasaporte, un día pasas sin parar y otro te hacen abrir la maleta.
> *Dónde se rompe:* en aduanas el criterio es visible; en una política de acceso mal documentada el usuario solo ve "acceso bloqueado" y no sabe por qué.

> [!HOW] Las condiciones del temario y cómo se rompen
> 1. **User-to-device binding:** la política exige que la sesión provenga de un dispositivo **registrado y conforme** (cifrado, EDR, parches) vinculado al usuario; el token queda ligado al dispositivo (por ejemplo, con un certificado o un TPM). *Fallo típico:* un portátil recién reinstalado ya no está inscrito y se bloquea todo.
> 2. **Geographic location:** países permitidos y bloqueados, o "imposible travel" (dos logins en lugares incompatibles). *Fallo típico:* un empleado en viaje, o un **VPN/proxy** que cambia la IP de origen y dispara el bloqueo; la corrección es una excepción acotada o una ubicación de confianza, no desactivar la política.
> 3. **Time-based:** acceso solo en horario laboral o ventanas de mantenimiento. *Fallo típico:* zonas horarias mal configuradas; un turno de noche bloqueado.
> 4. **Configuration:** el orden y el alcance de las políticas. *Fallos típicos:* dos políticas contradictorias (**el bloqueo gana**), usuarios no incluidos, la cuenta **break-glass** sin excluir (o excluida sin vigilancia). Buena práctica: probar en **report-only mode** y revisar los *sign-in logs*, que indican qué política se aplicó y por qué.

> [!HOW] Attestation: probar el estado del dispositivo
> 1. Una **attestation** es una declaración **firmada** sobre el estado de algo (un equipo, una carga de trabajo, una identidad). En endpoints, el **TPM** mide el arranque (secure boot, BitLocker, integridad del código) y un servicio de attestation emite un informe firmado.
> 2. La política de acceso consume ese informe: "solo equipos con arranque medido y cifrado".
> 3. Fallos habituales: firmware actualizado que cambia las mediciones, TPM desactivado en BIOS, o equipo no compatible. Detalles de TPM en la semana 08; el diseño de attestations está en la [semana 05](../semana-05-arch-access/teoria.md#attestations).

> [!EXAM] Cómo lo verás en inglés
> - *"Remote employees using personal devices are denied access after the compliance policy changed"* → device **compliance / device registration**.
> - *"Access must be limited to **managed, compliant devices** from approved countries during business hours"* → **conditional access** con device, location y time conditions.
> - *"The policy should be tested without affecting users"* → **report-only mode**.
> - **Pista:** "continuously evaluate" → conditional access dinámico, no una ACL fija.

> [!TRAP] Distractores típicos
> - "Excluir a los directivos de la política": los privilegiados son el objetivo preferente.
> - "Bloquear países extranjeros es suficiente": una VPN comercial o un equipo comprometido local la elude; **combina** con dispositivo y riesgo.

> [!QUIZ] Un administrador no puede entrar al portal cloud en un incidente porque el conditional access exige un dispositivo conforme que está caído. ¿Qué debería existir?
> Una cuenta **break-glass** (emergency access) sin dependencia de esa política ni del MFA habitual, con credenciales muy largas guardadas fuera de línea, **alertas inmediatas** si se usa y pruebas periódicas.

## 10. Cloud IAM: políticas de acceso y de confianza {#cloud-iam}

**La idea en una frase:** en la nube cada petición se decide evaluando **varias políticas a la vez**: las que se pegan a la identidad (**identity-based**), las que se pegan al recurso (**resource-based**), las de **confianza** de un rol (**trust policy**) y los techos de organización; **un explicit deny gana siempre** y, sin un allow, el resultado es *implicit deny*.

> [!ANALOGY] Las normas del edificio y el contrato de cada oficina
> La **identity-based policy** es el carné del empleado ("puedes entrar a plantas 2 y 3"). La **resource-based policy** es la lista de la puerta de una sala ("pueden entrar María y el equipo de auditoría"). La **trust policy** es la autorización que dice quién puede **ponerse el uniforme** de un rol. Y las reglas de la **organización** (SCP) son el reglamento del propio edificio: si prohíbe entrar a la sala X, ningún carné la abre.
> *Dónde se rompe:* en un edificio, un carné concedido abre la puerta; en la nube un allow **no basta** si hay un deny en cualquier capa, y entre cuentas distintas hacen falta permisos **en ambos lados**.

> [!HOW] Cómo se evalúa una petición (modelo AWS)
> 1. Se parte de **deny por defecto**.
> 2. Se reúnen todas las políticas aplicables: identity-based, resource-based, SCP, permissions boundary, session policy.
> 3. Si **cualquiera** contiene un **explicit deny** que coincida → **DENY** (fin).
> 4. Los guardrails (SCP, permissions boundary, session policy) **limitan**, no conceden: la acción debe estar dentro de todos ellos.
> 5. Debe existir un **allow** que cubra la petición: en la misma cuenta basta identity o resource policy; **entre cuentas** hacen falta ambas.
> 6. Si no hay allow: **implicit deny**.

![Evaluación de políticas IAM: explicit deny primero, guardrails después, allow al final; a la derecha, trust policy frente a permissions policy](../shared/img/w07-cloud-iam-evaluacion.svg)

> [!REAL] Una trust policy mal escrita y su corrección
> ```json Trust policy del rol "deploy-role" (cuenta 222222222222) que NO funciona
> {
>   "Version": "2012-10-17",
>   "Statement": [{
>     "Effect": "Allow",
>     "Principal": { "AWS": "arn:aws:iam::111111111111:user/ci-bot" },
>     "Action": "sts:GetSessionToken"
>   }]
> }
> ```
> El error del llamador: `An error occurred (AccessDenied) when calling the AssumeRole operation: User: arn:aws:iam::111111111111:user/ci-bot is not authorized to perform: sts:AssumeRole on resource: arn:aws:iam::222222222222:role/deploy-role`. La **acción** de una trust policy debe ser **`sts:AssumeRole`** (o `AssumeRoleWithWebIdentity` / `AssumeRoleWithSAML` para federación), y además el llamador necesita permiso `sts:AssumeRole` en **su** cuenta. Un bloque correcto añade condiciones, por ejemplo MFA o un `sts:ExternalId` para terceros (protección contra *confused deputy*):
> ```json
> "Action": "sts:AssumeRole",
> "Condition": { "Bool": { "aws:MultiFactorAuthPresent": "true" } }
> ```
> Un **resource-based policy** de S3 con `"Principal": "*"` y sin condiciones es lo que el examen llama *over-permissive*. Un **explicit deny** típico de guardrail: denegar todo lo que no ocurra desde la red o la región autorizadas.

> [!HOW] Cómo se diagnostica un AccessDenied
> 1. Lee el mensaje: dice **quién**, **qué acción** y **sobre qué recurso**; en los mensajes recientes también indica **qué tipo de política** lo negó (por ejemplo "no identity-based policy allows" o "explicit deny in a service control policy").
> 2. Decide: ¿falla al **asumir** el rol (trust policy) o **después** (permissions)?
> 3. Usa el **IAM policy simulator** y **IAM Access Analyzer**, y busca el evento (`errorCode: AccessDenied`) en **CloudTrail**.
> 4. Corrige el mínimo: añade el allow concreto, o ajusta la condición; no uses `"*"` en `Action` ni `Resource` para salir del paso.

> [!EXAM] Cómo lo verás en inglés
> - *"Which policy type defines **who can assume** an IAM role?"* → **trust policy**.
> - *"An engineer has `s3:*` on the identity policy but cannot delete objects"* → **explicit deny** (SCP, bucket policy or boundary) or **permissions boundary**.
> - *"Grant a third party access to the account **without sharing credentials**"* → **cross-account role** con **ExternalId**.
> - Colocaciones: *attach / detach a policy*, *assume a role*, *least-privilege policy*, *wildcard (`*`)*, *guardrail*.
> - **Pista:** "even though the user has full permissions" → deny explícito o límite.

> [!TRAP] Distractores típicos
> - "Añadir otro allow para vencer al deny": no existe; la salida es **quitar o corregir el deny**.
> - "Dar `AdministratorAccess` mientras se diagnostica": rompe el least privilege y suele quedarse.
> - Confundir **trust policy** (quién asume) con **permissions policy** (qué puede hacer).

> [!QUIZ] Un rol tiene una permissions policy con `s3:GetObject` sobre `arn:aws:s3:::reports/*`, y la política del bucket (otra cuenta) no menciona al rol. ¿Puede leer?
> No. Es un acceso **cross-account**: hace falta el allow en la identity policy **y** otro en la resource policy del bucket que nombre al rol (o a su cuenta). Sin el segundo, el resultado es *implicit deny*.

## 11. Logging y monitoring de identidad {#logging-iam}

**La idea en una frase:** una identidad bien diseñada que no se **observa** no se puede defender: los logs de IAM responden a *quién se autenticó, desde dónde, con qué método, qué cambió en sus permisos y qué hizo después*. (El diseño de la capa de auditoría está en la [semana 05](../semana-05-arch-access/teoria.md#logging).)

> [!HOW] Qué registrar y qué alertas son útiles
> 1. **Autenticación:** éxitos y fallos con origen, método (MFA, certificado), dispositivo y resultado. Windows: **4624/4625**, **4768/4769/4771**; IdP: *sign-in logs*; RADIUS: **6272/6273**.
> 2. **Cambios de privilegios:** altas en grupos privilegiados (**4728/4732/4756**), cuentas creadas (**4720**), cambios de contraseña/reset (**4723/4724**), nuevos roles en la nube (`CreateRole`, `AttachRolePolicy`).
> 3. **Uso de privilegio:** activación de roles privilegiados, inicios de sesión de administrador, **4672**.
> 4. **Anomalías:** *impossible travel*, ráfagas de MFA denegado, fuerza bruta/password spraying (muchos usuarios, pocas contraseñas), tokens usados desde IP nuevas, inicio de sesión fuera de horario.
> 5. **Integridad del log:** reenvío al SIEM en tiempo casi real, **hora sincronizada**, retención y alerta si un origen deja de reportar (un log que se apaga es en sí una señal).

> [!EXAM] Cómo lo verás en inglés
> - *"Which log source should be reviewed to determine whether the account was used from an **unusual location**?"* → IdP **sign-in logs**.
> - *"Detect when a user is added to a privileged group"* → alert on **4728/4732** (o equivalente cloud).
> - Colocaciones: *forward logs to the SIEM*, *correlate events*, *baseline normal behavior*, *an alert threshold*.

> [!TRAP] Distractores típicos
> - "Registrar todo en el propio servidor": el atacante con privilegios lo borra; reenvía **fuera** del host.
> - "Alertar por cada fallo de login": genera ruido; alerta por **patrones** (umbral por usuario/IP, ráfaga seguida de éxito).

> [!QUIZ] ¿Qué patrón en 4625/4624 distingue el *password spraying* de un olvido de contraseña?
> En el spraying aparecen **muchas cuentas distintas con pocos intentos cada una** desde un mismo origen (o pocos orígenes) y en poco tiempo; el olvido es **una cuenta con varios fallos** y luego un éxito.

## 12. Privilegios: PIM, PAM, identity proofing y federation {#privileged}

**La idea en una frase:** los accesos privilegiados se gestionan con el principio de **cero privilegio permanente**: la identidad es *elegible* para un rol, lo **activa** cuando lo necesita (con aprobación y por tiempo limitado) y toda sesión queda registrada. **Privileged Identity Management (PIM)** gestiona la *elegibilidad y activación de roles*; **Privileged Access Management (PAM)** gestiona las *credenciales y sesiones* de cuentas privilegiadas.

> [!ANALOGY] La llave de la sala de servidores
> La llave no la lleva nadie en el bolsillo. Quien la necesita **la pide** al responsable (aprobación), la recibe **por dos horas** con un motivo escrito (JIT) y, mientras la usa, **una cámara graba** lo que hace (session recording). Al devolverla, la cerradura se cambia (rotación).
> *Dónde se rompe:* en un edificio la llave abre una sola puerta; en IT un rol privilegiado abre cientos de recursos, de ahí la necesidad de límites de tiempo y grabación.

> [!HOW] PIM y PAM, en pasos
> 1. **PIM / JIT elevation:** el administrador es **eligible** para un rol; solicita la activación con **justificación**, supera **MFA**, un aprobador la autoriza y el rol queda activo un **tiempo limitado**; al vencer se retira solo. Se notifica y se audita.
> 2. **PAM (vault):** las credenciales de cuentas privilegiadas (admin local, root, cuentas de servicio, claves SSH) viven en un vault; el usuario hace **check-out** (con aprobación y motivo) y obtiene la contraseña **o** una sesión intermediada (el usuario nunca ve el secreto); al terminar, **check-in** y rotación automática.
> 3. **Session recording:** el proxy PAM graba pantalla y comandos; permite auditoría forense y terminar sesiones sospechosas.
> 4. **Break-glass:** una cuenta de emergencia fuera del flujo normal, vigilada con alerta inmediata.
> 5. Problemas habituales: aprobador no disponible en una emergencia (definir sustitutos), rol activado pero con *token* antiguo (volver a iniciar sesión para refrescar), cuentas compartidas que rompen la trazabilidad.

> [!HOW] Identity proofing y federation, en breve
> - **Identity proofing** verifica que una persona **es quien afirma ser** al **registrarla** (documento oficial + comparación biométrica + *liveness*, validación contra fuentes autorizadas). Los niveles de aseguramiento (**IAL**) vienen de NIST SP 800-63A. Ver detalles en la [semana 05](../semana-05-arch-access/teoria.md#identity-proofing). *Fallo típico:* recuperación de cuenta por *help desk* sin verificar: ahí se salta todo el MFA.
> - **Federation** es una relación de confianza entre dominios de identidad (tu IdP y el SP de un socio). *Fallos típicos:* certificado de firma o metadata caducados, **claims** que no se transforman al formato del socio, formato de `NameID` distinto, el IdP como **single point of failure** (si cae, caen todas las apps), y la **home realm discovery** que manda al usuario al IdP equivocado. Ver [federación](../semana-05-arch-access/teoria.md#federacion).

> [!EXAM] Cómo lo verás en inglés
> - *"Administrators need elevated rights only occasionally, and the activity must be reviewable"* → **just-in-time (JIT) access** con **approval workflow** y **session recording**.
> - *"Eliminate standing privileges"* → **PIM / zero standing privilege**.
> - *"Service desk reset passwords after a phone call and attackers abused it"* → **identity proofing** en el proceso de recuperación.
> - Colocaciones: *check out a credential*, *elevate privileges*, *time-bound access*, *standing privilege*, *break-glass account*.

> [!TRAP] Distractores típicos
> - "PIM y PAM son lo mismo": PIM limita **cuándo** una identidad tiene un rol; PAM protege **las credenciales y las sesiones** con un vault y grabación.
> - "Con MFA ya no hace falta JIT": MFA protege el inicio de sesión; JIT reduce la **ventana** en la que un privilegio puede abusarse.

> [!QUIZ] ¿Por qué un vault PAM rota la contraseña tras el *check-in*?
> Porque quien la vio (o un malware en su equipo) podría **reutilizarla**; al rotarla, el valor visto queda inservible y cada uso queda ligado a una solicitud aprobada.

## 13. Endpoints y servidores: la mentalidad defensiva {#endpoint-mentalidad}

**La idea en una frase:** un **endpoint** (portátil, servidor, móvil) es donde las identidades **se usan** y donde casi todo ataque deja huella; por eso se defiende en **capas** (*defense in depth*): reducir lo atacable, impedir lo no autorizado, limitar privilegios, filtrar la red local, detectar y responder, y registrar todo.

![Capas de defensa del endpoint: de reducir la superficie a registrar eventos, con MDM y browser isolation como controles transversales](../shared/img/w07-endpoint-capas.svg)

> [!ANALOGY] La casa con varias barreras
> Quitas puertas que no usas (superficie de ataque), pones cerradura que solo abre a los invitados de la lista (application control), no das llaves maestras a todos (privilegios), instalas portero automático (host firewall), cámaras con alarma (EDR) y un libro de visitas (logging). Un ladrón que supera una barrera se topa con la siguiente.
> *Dónde se rompe:* en una casa las barreras son físicas e independientes; en un endpoint **un atacante con privilegios de administrador puede apagar varias a la vez**, por eso privilegio, tamper protection y logs externos son críticos.

> [!REMEMBER] Prevenir, detectar, responder
> Los controles **preventivos** (allow-list, LAPS, firewall) reducen la probabilidad; los **detectivos** (EDR, FIM, logs) aceptan que algo pasará y lo ven rápido; los **correctivos** (aislar el equipo, remote wipe) limitan el daño. El examen premia combinaciones, no un solo producto.

## 14. Application control {#app-control}

**La idea en una frase:** **application control** decide **qué código puede ejecutarse** en un equipo. Una **allow-list** (*whitelist*) permite solo lo aprobado y bloquea todo lo demás; una **deny-list** (*blocklist*) bloquea lo conocido como malo y permite el resto.

> [!ANALOGY] La lista de invitados vs. la lista de vetados
> En una fiesta con **lista de invitados**, quien no figura no entra aunque sea educado: es el modelo seguro y trabajoso (hay que mantener la lista). Con **lista de vetados**, entra cualquiera salvo los fichados: fácil de mantener, pero **un desconocido peligroso pasa** porque aún nadie lo fichó.
> *Dónde se rompe:* una lista de invitados incluye personas; la de aplicaciones debe incluir también **actualizaciones** y **componentes** (DLL, scripts), o el negocio se paraliza.

> [!HOW] Cómo funciona en Windows
> 1. **Windows Defender Application Control (WDAC)**, hoy llamado **App Control for Business**, aplica políticas en el **kernel** para todo el equipo; se basan en reglas de **publisher/firmante**, hash, ruta (con restricciones) o confianza en un *managed installer*. Se despliega como una política binaria por GPO, Intune o MDM.
> 2. **AppLocker** aplica reglas por **usuario o grupo** sobre ejecutables, scripts, instaladores y aplicaciones empaquetadas; tipos de regla: **publisher**, **path**, **file hash**. Necesita el servicio *Application Identity*.
> 3. Despliegue seguro: empieza en **audit mode** (registra lo que se habría bloqueado), analiza los eventos, **completa la política**, y solo entonces pasa a **enforce**. Mantén un proceso de excepciones y de actualización (nuevas versiones firmadas).
> 4. En Linux, el equivalente son **SELinux/AppArmor** y el control de ejecución con *fapolicyd*; en macOS, Gatekeeper y notarización.

> [!REAL] Qué ves en el log
> | Mecanismo | Evento | Significado |
> |---|---|---|
> | AppLocker (EXE/DLL) | **8003** | Se habría bloqueado (modo audit) |
> | AppLocker (EXE/DLL) | **8004** | Bloqueado (modo enforce) |
> | AppLocker (script/MSI) | **8006 / 8007** | Auditado / bloqueado |
> | WDAC (CodeIntegrity/Operational) | **3076 / 3077** | Auditado / bloqueado |
>
> Un 8004 sobre `C:\Users\ana\AppData\Local\Temp\update.exe` es el control funcionando: ejecución desde una ruta de usuario y sin firma de confianza.

> [!WHY] ¿Por qué prefiere el examen la allow-list?
> Porque convierte **lo desconocido en no confiable por defecto**: cubre malware nuevo, binarios "living-off-the-land" mal usados y software no autorizado. La deny-list siempre llega tarde (necesita que alguien ya conozca la amenaza). Su coste es el mantenimiento; se mitiga con firmas por publisher, *managed installers* y despliegue por fases.

> [!EXAM] Cómo lo verás en inglés
> - *"Prevent the execution of **unauthorized software** on kiosk workstations"* → **application allow-listing** (WDAC/AppLocker).
> - *"Only code signed by the company's publisher may run"* → **publisher rule / code-signing enforcement**.
> - *"Roll out the policy without disrupting users"* → **audit mode** first.
> - Colocaciones: *allow-list / deny-list*, *enforce / audit mode*, *block unsigned binaries*, *rule collection*.
> - **Pista:** "zero-day malware" + "strict" → allow-list.

> [!TRAP] Distractores típicos
> - "Reglas por **ruta** en carpetas escribibles por usuarios": un atacante coloca allí su binario; prefiere publisher/hash.
> - "Una deny-list con los hashes de malware conocido es suficiente": no cubre variantes nuevas.
> - "Pasar directo a enforce": rompe aplicaciones legítimas y genera presión para desactivar el control.

> [!QUIZ] El equipo de finanzas necesita una macro de Office y varias DLL propias. ¿Cómo las permites sin abrir la política?
> Firmando el código interno con el **certificado de la empresa** y añadiendo una regla de **publisher** para ese firmante (o hash para binarios concretos) en la política, validada primero en **audit**. Evita reglas por carpeta amplia.

## 15. EDR y anti-malware {#edr}

**La idea en una frase:** el **anti-malware** clásico **reconoce** código malicioso (firmas, heurística, comportamiento) y lo bloquea; el **Endpoint Detection and Response (EDR)** **graba continuamente** lo que hace el equipo (procesos, red, registro, ficheros), lo analiza y permite **investigar y actuar** (aislar, matar procesos, recuperar ficheros).

> [!ANALOGY] El guardia que mira la lista vs. el sistema de cámaras
> El antivirus es un guardia con una lista de caras buscadas: detiene a quien reconoce. El EDR es la sala de cámaras con grabación: aunque nadie reconozca al intruso, puedes ver **qué hizo, por dónde entró** y cerrarle la puerta.
> *Dónde se rompe:* una cámara no detiene sola a nadie; el EDR necesita **reglas, alertas, analistas** y automatización para convertir telemetría en respuesta.

> [!HOW] Cómo trabaja un EDR
> 1. Un **agente** (a menudo con driver de kernel) recoge telemetría: creación de procesos con su línea de comandos y padre, conexiones de red, carga de módulos, accesos al registro, ficheros, accesos a la memoria de otros procesos.
> 2. Se envía a la nube/consola y se **correlaciona** con detecciones de comportamiento (cadenas de procesos sospechosas), inteligencia de amenazas e IOC.
> 3. Ante una detección, el analista (o una **respuesta automática**) puede **aislar el host** de la red dejando solo el canal de gestión, terminar el proceso, poner en cuarentena el fichero o ejecutar un *live response*.
> 4. Se integra con el SIEM/SOAR y con el conditional access: un dispositivo con riesgo alto **pierde acceso** hasta remediarse.
> 5. **Tamper protection** impide que un administrador malicioso desinstale o desactive el agente.

> [!REAL] Anti-malware, EDR y compañeros: qué hace cada uno
> | Control | Qué hace | Limitación |
> |---|---|---|
> | **Anti-malware / antivirus** | Firmas, heurística, reputación, comportamiento: **previene** | Poca visibilidad posterior |
> | **EDR** | Telemetría continua + detección + **respuesta** | Requiere analistas y afinación |
> | **XDR** | Extiende EDR a correo, identidad, red y nube | Más integración y coste |
> | **HIDS/HIPS** | Detecta (HIDS) o bloquea (HIPS) según reglas locales y comportamiento del host | Mantenimiento de reglas; ruido |
> | **FIM** (file integrity monitoring) | Alerta si cambian ficheros críticos (hash/atributos) | Mucho ruido si no acotas rutas |

> [!EXAM] Cómo lo verás en inglés
> - *"Isolate a compromised workstation from the network while preserving evidence"* → **EDR network isolation / containment**.
> - *"The attacker used fileless techniques that evaded signature-based AV"* → **behavioral detection / EDR**.
> - *"Detect unauthorized changes to critical system files"* → **FIM**.
> - Colocaciones: *telemetry*, *containment*, *remediation*, *threat hunting*, *a false positive / negative*.
> - **Pista:** "fileless", "living off the land" → EDR, no antivirus de firmas.

> [!TRAP] Distractores típicos
> - "El EDR sustituye al parcheo y a la configuración": detecta, no corrige la vulnerabilidad.
> - "Excluir directorios del escáner para ganar rendimiento": las **exclusiones** son uno de los huecos que más usa un atacante; vigílalas y limítalas.
> - HIDS (detecta) vs HIPS (bloquea): en **IPS** la clave es *prevent*.

> [!QUIZ] El EDR avisa de que `winword.exe` lanzó `powershell.exe` con una línea de comandos muy larga. ¿Qué pasos das antes de borrar nada?
> **Contener** (aislar el host), **preservar evidencia** (volcado de memoria/telemetría, logs), **investigar** el árbol de procesos y los ficheros, **erradicar** y recuperar. Borrar primero destruye el rastro.

## 16. Event logging y monitoring en el endpoint {#event-logging}

**La idea en una frase:** el endpoint solo puede defenderse (y reconstruirse tras un incidente) si **registra** los eventos correctos y los envía **fuera** del equipo antes de que un atacante los borre.

> [!ANALOGY] La caja negra del avión
> No evita el accidente, pero explica qué ocurrió segundo a segundo. Sin caja negra, el equipo de investigación solo especula.
> *Dónde se rompe:* la caja negra está blindada; el log de un endpoint **puede ser borrado** por quien tiene privilegios, y por eso se reenvía al SIEM.

> [!HOW] Qué activar en Windows y en qué se usa
> 1. **Auditar la creación de procesos con línea de comandos:** evento **4688** (requiere la política *Include command line in process creation events*). Sin la línea de comandos, el evento casi no sirve.
> 2. **Sysmon** (System Monitor, de Sysinternals) añade telemetría muy rica con una configuración (p. ej. SwiftOnSecurity o Olaf Hartong): **ID 1** proceso creado (con hash y padre), **3** conexión de red, **7** imagen cargada, **8** CreateRemoteThread, **10** ProcessAccess (quién abre a quién, p. ej. un acceso a `lsass.exe`), **11** fichero creado, **13** valor de registro, **22** consulta DNS, **25** process tampering.
> 3. **PowerShell:** activar **Script Block Logging** (evento **4104**, en `Microsoft-Windows-PowerShell/Operational`), **Module Logging** (**4103**) y, si procede, *transcription*. 4104 registra el **código ejecutado** aunque estuviera ofuscado, porque lo captura tras su decodificación.
> 4. **Seguridad:** inicios de sesión (4624/4625), servicios nuevos (**7045** en System, **4697**), tareas programadas (**4698**), cambios de grupos, **1102** (se borró el Security log) y **104** (se borró el System log).
> 5. En Linux: **auditd** (reglas sobre `execve`, ficheros críticos), `journald` y syslog hacia un colector central.
> 6. **Reenvío:** Windows Event Forwarding o agente → SIEM; sincronizar la hora; definir retención y alertar si un host deja de enviar.

```text Sysmon: ejemplo de evento 1 (proceso creado) que un analista leería
UtcTime: 2026-12-01 10:42:07.311
Image: C:\Users\ana\AppData\Local\Temp\inv_4821.exe
CommandLine: "C:\Users\ana\AppData\Local\Temp\inv_4821.exe" /s
ParentImage: C:\Program Files\Microsoft Office\root\Office16\WINWORD.EXE
User: CORP\ana          IntegrityLevel: Medium
Hashes: SHA256=9f2c...   <- se busca en la inteligencia de amenazas
```

> [!EXAM] Cómo lo verás en inglés
> - *"Which log would show the **decoded** contents of an obfuscated PowerShell command?"* → **PowerShell Script Block Logging (4104)**.
> - *"Determine which process opened a handle to LSASS"* → **Sysmon Event ID 10**.
> - *"Ensure logs cannot be tampered with by a local administrator"* → **forward to a central SIEM / write-once storage**.
> - Colocaciones: *enable auditing*, *process creation events*, *command-line logging*, *log forwarding*, *log retention*.

> [!TRAP] Distractores típicos
> - "4688 sin línea de comandos es suficiente": solo ves el nombre del ejecutable, no sus argumentos.
> - "Guardar los logs en el mismo disco con una retención de 24 h": el atacante o la rotación los eliminan antes de que alguien mire.

> [!QUIZ] Hallas un 1102 en un servidor a las 03:14. ¿Qué significa y qué haces?
> Que **alguien borró el Security log** (técnica de defensive evasion, ATT&CK **T1070.001**). Se trata como incidente: revisa las copias reenviadas al SIEM, identifica la cuenta que borró y qué ocurrió justo antes, y valora aislar el host.

## 17. Endpoint privilege management, LAPS y credenciales {#epm}

**La idea en una frase:** **endpoint privilege management (EPM)** significa que los usuarios **no son administradores locales** y que, cuando necesitan elevar un proceso concreto, lo hacen con una elevación controlada y registrada; **Windows LAPS** (*Local Administrator Password Solution*) complementa esto dando a cada equipo una **contraseña de administrador local única, aleatoria y rotada**.

> [!ANALOGY] El taller con herramientas bajo llave
> El aprendiz no tiene la llave del armario de herramientas peligrosas: cuando necesita la sierra, el encargado se la presta **para esa tarea** y lo anota. Si todos los armarios del taller tuvieran la **misma llave**, robar una abriría todos.
> *Dónde se rompe:* en un taller la llave prestada se devuelve físicamente; una elevación mal controlada puede persistir como **admin local permanente**.

> [!HOW] Cómo se aplica
> 1. **Quitar el admin local** a los usuarios estándar; usar cuentas separadas para administrar. **UAC** (*User Account Control*) pide confirmación al elevar.
> 2. **Elevación bajo demanda:** una solución de EPM permite ejecutar una aplicación concreta con privilegio, con **justificación**, aprobación opcional y registro.
> 3. **Windows LAPS** (integrado en Windows 11 y Server 2019/2022 con actualizaciones; sustituye a la *Microsoft LAPS* antigua): una política define cuenta administradora gestionada, **longitud y complejidad**, antigüedad máxima y *post-authentication actions* (rotar tras usarse); la contraseña se guarda en **Active Directory** (o **Entra ID**) y se lee solo con permisos delegados y auditados.
> 4. **Protección de credenciales en memoria:** **Credential Guard** (aislamiento por virtualización, VBS) mantiene los secretos de inicio de sesión fuera del alcance del proceso LSASS normal; **LSA protection** (RunAsPPL) impide que procesos no confiables lo abran.
> 5. Otros controles: *Protected Users*, **tiering** de administración (que las cuentas de dominio nunca inicien sesión en estaciones), y bloqueo de accesos remotos con cuentas locales.

> [!REAL] Qué verificar
> | Pregunta | Dónde se ve |
> |---|---|
> | ¿Quién es admin local? | Grupo `Administrators` en cada equipo (auditar con el EDR o con un inventario) |
> | ¿Rota la contraseña de LAPS? | Atributos del equipo en AD / Entra ID y el log de *Microsoft-Windows-LAPS* |
> | ¿Credential Guard activo? | `msinfo32` → *Virtualization-based security services running* |
> | ¿Quién leyó una contraseña LAPS? | Auditoría de lectura del atributo / registro de Entra ID |

> [!EXAM] Cómo lo verás en inglés
> - *"The same local administrator password is used on all workstations, enabling an attacker to **move laterally**"* → **LAPS** (unique, randomized, rotated).
> - *"Developers need to install software occasionally without permanent admin rights"* → **endpoint privilege management / JIT elevation**.
> - *"Protect cached credentials from being read from memory"* → **Credential Guard**.
> - Colocaciones: *standing privileges*, *local administrator*, *privilege elevation*, *least privilege*, *separation of duties*.

> [!TRAP] Distractores típicos
> - "Cambiar la contraseña admin local cada año con un script y la misma para todos": sigue siendo un secreto compartido.
> - "Deshabilitar la cuenta Administrator integrada y ya está": hay otras vías; LAPS gestiona la cuenta que realmente se use.
> - "UAC es una frontera de seguridad": ayuda, pero no sustituye quitar el admin local.

> [!QUIZ] ¿Qué problema resuelve LAPS que no resuelve "quitar el admin local a los usuarios"?
> La **cuenta de administrador local del propio equipo** (la que usa soporte) existe en cada equipo y, si comparte la misma contraseña, un compromiso en uno abre todos. LAPS la hace **única y rotada** por equipo.

## 18. Reducción de la superficie de ataque, host firewall, HIDS/HIPS y FIM {#asr}

**La idea en una frase:** cada servicio, puerto, protocolo antiguo y programa instalado es una puerta; **attack surface reduction** es cerrar las que no necesitas y **monitorizar** las que quedan, mientras el **host firewall** y el HIPS aplican una última barrera en el propio equipo.

> [!ANALOGY] El inventario de puertas del edificio
> Antes de poner alarmas, cuentas cuántas puertas tiene el edificio y cierras con ladrillo las que nadie usa. Después vigilas las que quedan.
> *Dónde se rompe:* un edificio no cambia solo cada semana; un servidor **sí**: un administrador instala algo y la superficie crece (*drift*), de ahí la monitorización continua.

> [!HOW] Qué se hace
> 1. **Inventario y descubrimiento:** qué servicios, puertos abiertos y software hay (escaneos, CMDB, **attack surface monitoring** externo).
> 2. **Reducción:** quitar roles y programas innecesarios, deshabilitar protocolos obsoletos (SMBv1, LLMNR/NetBIOS), cerrar puertos, aplicar parches, limitar macros y scripting (reglas **ASR** de Microsoft Defender).
> 3. **Host-based firewall:** política **default deny** de entrada; permitir solo el servicio y el origen necesarios; en estaciones, **bloquear SMB/RPC/WinRM entre pares** para cortar el movimiento lateral; perfiles *Domain/Private/Public* en Windows; `nftables`/`firewalld` en Linux. Los eventos **5156/5157** (Windows Filtering Platform) registran conexiones permitidas y bloqueadas.
> 4. **HIDS / HIPS:** detectan o bloquean según reglas y comportamiento **local** (Wazuh/OSSEC como HIDS; funciones HIPS en la suite de endpoint). Ven lo que un NIDS en la red no puede: tráfico cifrado ya descifrado en el host, procesos, ficheros.
> 5. **FIM:** calcula un hash de ficheros y claves de registro críticas (binarios del sistema, `/etc`, configuraciones) y alerta ante cambios no autorizados (AIDE, Tripwire, Wazuh, auditd).

> [!REAL] Ejemplo de regla de host firewall y de FIM
> ```powershell Defender Firewall: bloquear SMB entrante en estaciones (excepto servidores de gestión)
> New-NetFirewallRule -DisplayName "Block inbound SMB (workstations)" -Direction Inbound `
>   -Protocol TCP -LocalPort 445 -Action Block -Profile Domain,Private,Public
> ```
> ```text AIDE (FIM en Linux): resultado de una comprobación
> File: /etc/ssh/sshd_config
>  Mtime : 2026-11-30 22:10:04 | 2026-12-01 03:12:55
>  SHA256: 3ac1... | b7d9...        <- cambió fuera de la ventana de cambios: investigar
> ```

> [!EXAM] Cómo lo verás en inglés
> - *"Reduce the **attack surface** of a newly deployed server"* → **disable unnecessary services and ports, apply the baseline, patch**.
> - *"Prevent workstations from communicating with each other over SMB"* → **host-based firewall** rules (microsegmentación en el endpoint).
> - *"Detect unauthorized modification of system binaries"* → **FIM / HIDS**.
> - Colocaciones: *harden a system*, *close unused ports*, *least functionality*, *default deny*, *HIDS vs HIPS*.

> [!TRAP] Distractores típicos
> - "El firewall perimetral ya protege los servidores": no ve el tráfico **este-oeste** ni a un atacante ya dentro.
> - "Desactivar el firewall de Windows porque hay uno de red": elimina la capa que frena el movimiento lateral.
> - "FIM previene": **detecta**; para prevenir hay que bloquear (HIPS, application control).

> [!QUIZ] ¿Qué diferencia hay entre un **NIDS** y un **HIDS** respecto al tráfico cifrado con TLS?
> El NIDS ve solo bytes cifrados; el HIDS corre **en el host**, donde el dato ya está descifrado, y además observa procesos, ficheros y registro.

## 19. SELinux {#selinux}

**La idea en una frase:** **SELinux** (*Security-Enhanced Linux*) es un módulo de seguridad del kernel que implementa **Mandatory Access Control (MAC)**: además de los permisos normales (DAC: propietario, grupo), **cada proceso y cada fichero tienen una etiqueta** y una **política** define qué etiqueta puede hacer qué con cuál otra; ni siquiera `root` puede saltarse la política.

> [!ANALOGY] El badge del edificio frente a la llave maestra
> Los permisos Unix son como que el propietario decide quién entra. SELinux es el **sistema de badges corporativo**: el servidor web lleva un badge `httpd_t` que solo abre las puertas rotuladas `httpd_sys_content_t`; aunque el servidor web sea comprometido y corra como root, su badge **no abre** la puerta de `/etc/shadow`.
> *Dónde se rompe:* un badge se emite por política central; en SELinux una **etiqueta mal puesta** (un fichero copiado a otro sitio) bloquea servicios legítimos, y la tentación es apagar todo el sistema.

> [!HOW] Los conceptos
> 1. **Modos:** **Enforcing** (aplica y registra), **Permissive** (solo registra: útil para depurar), **Disabled** (sin SELinux; cambiarlo exige reinicio). Se consulta con `getenforce` y `sestatus`; se alterna temporalmente con `setenforce 0|1`; el valor persistente está en `/etc/selinux/config`.
> 2. **Contexto:** `usuario:rol:tipo:nivel`, p. ej. `system_u:object_r:httpd_sys_content_t:s0`. Lo que decide casi todo es el **tipo** (*type enforcement*). Se ve con `ls -Z` y `ps -eZ`.
> 3. **Política:** *targeted* (la habitual: confina servicios concretos) o *MLS* (niveles de sensibilidad, entornos de alto nivel).
> 4. **Booleans:** interruptores de la política para ajustes habituales sin reescribirla, p. ej. `httpd_can_network_connect`. Se listan con `getsebool -a` y se activan con `setsebool -P` (el `-P` lo hace persistente).
> 5. **Denegaciones (AVC):** se escriben en `/var/log/audit/audit.log`; se leen con `ausearch -m avc -ts recent` y se explican con `audit2why`.

```text Un servicio web que no puede leer su contenido: cómo se diagnostica
$ ls -Z /var/www/html/index.html
unconfined_u:object_r:user_home_t:s0 /var/www/html/index.html     <- tipo equivocado (copiado desde $HOME)
$ ausearch -m avc -ts recent
type=AVC ... denied { read } for comm="httpd" name="index.html" scontext=system_u:system_r:httpd_t:s0 tcontext=...:user_home_t:s0
$ restorecon -Rv /var/www/html              <- restablece la etiqueta correcta según la política
```

> [!WHY] ¿Por qué no se desactiva?
> Porque SELinux contiene el daño de un servicio comprometido: el atacante hereda el confinamiento del servicio, no los privilegios totales de root. La corrección de un fallo es **etiqueta correcta** (`restorecon`/`semanage fcontext`), **boolean** adecuado o, como último recurso, un **módulo de política** a medida; `setenforce 0` solo se usa **para confirmar** que SELinux es la causa y se revierte.

> [!EXAM] Cómo lo verás en inglés
> - *"A web server is denied access to files after being moved to a new directory; **SELinux is in enforcing mode**"* → **restore the file context** (`restorecon`).
> - *"Enforce **mandatory access control** on a Linux server"* → **SELinux** (o AppArmor).
> - *"An administrator disabled SELinux to fix an application error"* → *wrong approach*: identificar la causa en el AVC y ajustar boolean/contexto.
> - Colocaciones: *enforcing / permissive / disabled*, *security context*, *policy module*, *confined domain*.

> [!TRAP] Distractores típicos
> - "`chmod 777` soluciona el AVC": SELinux es independiente de los permisos Unix; no cambia nada.
> - "Permissive equivale a Disabled": en permissive se **registra** lo que se bloquearía; sirve para afinar.
> - Confundir DAC (propietario decide) con MAC (la política central decide).

> [!QUIZ] Tras mover los ficheros de un sitio web a `/data/site`, Apache falla con 403 aunque los permisos son 755. ¿Primera comprobación?
> `ls -Z /data/site` y `ausearch -m avc`: el directorio nuevo no lleva el tipo `httpd_sys_content_t`. Se corrige con `semanage fcontext -a -t httpd_sys_content_t "/data/site(/.*)?"` seguido de `restorecon -Rv /data/site`.

## 20. Browser isolation, configuration management y MDM {#config-mdm}

**La idea en una frase:** tres controles que mantienen **en pie** los demás: **browser isolation** protege al endpoint del contenido web no confiable; **configuration management** impone y verifica que cada equipo cumple un **baseline** seguro; **Mobile Device Management (MDM)** extiende esa gestión a móviles y portátiles, incluso personales.

> [!ANALOGY] La sala limpia, el plano y el conserje
> **Browser isolation** es abrir los paquetes sospechosos dentro de una **cabina de cristal**: ves el contenido, pero lo que traiga no sale al edificio. **Configuration management** es el plano oficial de cómo debe estar cada habitación, con inspecciones. **MDM** es el conserje que, además, tiene la llave para **vaciar una habitación a distancia** si alguien se la lleva.
> *Dónde se rompe:* la cabina impide que el contenido salga, pero **no impide que un usuario escriba su contraseña** en una página falsa vista dentro de la cabina; hace falta MFA resistente a phishing.

> [!HOW] Browser isolation
> 1. **Remote browser isolation (RBI):** el navegador corre en un contenedor **en la nube**; al equipo solo llega un flujo de píxeles o un DOM saneado. El código activo nunca toca el endpoint.
> 2. **Local isolation:** el navegador se ejecuta en un entorno aislado del sistema (virtualización o *sandbox*).
> 3. Se aplica a **categorías de riesgo** (enlaces de correo, sitios sin categorizar) y puede limitar copiar/pegar, descargas y subidas (política de DLP).

> [!HOW] Configuration management: baselines, drift y herramientas
> 1. Se define un **baseline** (línea base segura) partiendo de referencias: **CIS Benchmarks** (consenso de la industria) o **DISA STIG** (Departamento de Defensa de EE. UU.), adaptadas al entorno y documentadas.
> 2. Se **aplica** con GPO, Intune/MDM, **Ansible/Puppet/Chef/DSC** o una *golden image* firmada (ver semana 09 para automatización).
> 3. Se **mide** con escaneos de cumplimiento (OpenSCAP, Microsoft Security Compliance Toolkit, Tenable, Qualys) y se detecta el **configuration drift**: la diferencia entre lo que **debería** haber y lo que **hay**.
> 4. Todo cambio pasa por **change management** (revisión, prueba, rollback); las excepciones se documentan y caducan.
> 5. Resultado: servidores homogéneos, auditables y reconstruibles.

> [!HOW] MDM: modelos de propiedad y controles
> | Modelo | Quién lo posee | Quién lo usa | Idea de control |
> |---|---|---|---|
> | **COBO** | Empresa | Solo trabajo | Control total |
> | **COPE** | Empresa | Trabajo y uso personal | Control corporativo con perfil personal separado |
> | **BYOD** | Empleado | Todo | Control limitado: **contenedorización** de datos corporativos |
> | **CYOD** | Empleado elige de una lista de la empresa | Mixto | Hardware homogéneo gestionado |
>
> 1. El dispositivo se **inscribe** (enrollment) en el MDM/UEM (Intune, Workspace ONE, Jamf).
> 2. El MDM aplica **políticas**: cifrado de almacenamiento, PIN mínimo, versión mínima de SO, bloqueo ante **jailbreak/root**, lista de apps permitidas, VPN por aplicación.
> 3. **Contenedorización / work profile:** separa datos corporativos de personales; se pueden cifrar, restringir (sin copiar a apps personales) y **borrar solo el contenedor**.
> 4. **Remote lock y remote wipe:** wipe **completo** (equipos corporativos perdidos) o **selectivo** (BYOD: solo datos de la empresa). Se complementa con **geofencing**.
> 5. El estado de **cumplimiento** (*compliance*) se envía al conditional access: un móvil no conforme **pierde acceso** al correo.

> [!REAL] Intune/MDM en la práctica
> Perfil iOS/Android: *Require a passcode (6+)*, *Encrypt device*, *Block jailbroken/rooted*, *Minimum OS version 17*. Fallo típico: "el usuario no puede abrir el correo" → el panel muestra *Not compliant: OS version* y la acción es **actualizar**, no excluirlo del acceso condicional.

> [!EXAM] Cómo lo verás en inglés
> - *"Employees use personal phones for corporate email; the company must be able to **remove corporate data** without affecting personal data"* → **MDM with containerization and selective wipe**.
> - *"Ensure servers match the approved secure configuration and alert on deviations"* → **configuration management / baseline compliance scanning (drift)**.
> - *"Prevent drive-by downloads from untrusted websites"* → **browser isolation**.
> - Colocaciones: *enroll a device*, *remote wipe*, *compliance policy*, *golden image*, *harden according to CIS/STIG*.

> [!TRAP] Distractores típicos
> - "En BYOD, wipe completo si se pierde": borra datos personales y genera problemas legales; prefiere el **selectivo**.
> - "Un baseline se define una vez": sin **escaneo continuo**, el drift lo anula en semanas.
> - "RBI sustituye al antimalware": reduce un vector, no los demás.

> [!QUIZ] ¿Qué diferencia hay entre COPE y BYOD en cuanto al control que puede aplicar la empresa?
> En **COPE** el dispositivo es de la empresa, así que puede gestionar todo el equipo (con un perfil personal separado); en **BYOD** es del empleado, por lo que se limita a un **contenedor corporativo** y a un borrado selectivo.

## 21. TTPs del temario: fichas defensivas {#ttps}

**La idea en una frase:** una **TTP** (*tactics, techniques and procedures*) describe cómo actúan los adversarios; **MITRE ATT&CK** las cataloga con identificadores (T####). Para este examen basta con saber, de cada una: **qué busca el atacante**, **qué rastro deja**, **qué la previene** y **qué la detecta**. Aquí no hay procedimientos: solo la mirada del defensor.

![Fichas defensivas de las seis TTP del temario: ID de ATT&CK, evidencia en logs y control principal](../shared/img/w07-ttp-evidencia.svg)

> [!ANALOGY] La investigación de un robo
> El investigador no necesita aprender a forzar cerraduras: necesita saber **qué marcas dejan** (cerradura arañada, cámara tapada, puerta abierta por dentro) y qué **cerradura o cámara** las habría evitado o notado.
> *Dónde se rompe:* en un robo físico las marcas son únicas; en digital el mismo comportamiento lo usa también software legítimo, y de ahí los **falsos positivos**.

> [!HOW] Ficha por ficha (solo defensa)
> **1. Injections (ATT&CK T1055 Process Injection; T1190 Exploit Public-Facing Application)**
> - *Qué busca:* ejecutar su código dentro de otro proceso de confianza, o hacer que una aplicación interprete datos como instrucciones (SQL, comandos, scripts).
> - *Evidencia:* Sysmon **8** y **10** entre procesos inesperados; un proceso del servidor web que lanza `cmd` o `powershell`; errores de sintaxis y patrones en logs de aplicación/WAF.
> - *Prevención:* parámetros enlazados y validación de entrada (**ver SAST/DAST en semana 04 y 11b**), WAF, EDR con protección de memoria, parches.
> - *Detección:* reglas del EDR sobre árboles de procesos y WAF en modo detección.
>
> **2. Privilege escalation (T1068 Exploitation for Privilege Escalation; T1548 Abuse Elevation Control Mechanism)**
> - *Qué busca:* pasar de un usuario estándar a administrador o SYSTEM.
> - *Evidencia:* **4672** con privilegios especiales para una cuenta inesperada; altas en grupos (**4728/4732**); un proceso hijo que sube de nivel de integridad; servicios nuevos (7045).
> - *Prevención:* sin admin local, EPM, parches del SO y de drivers, configuración correcta de UAC, **least privilege** en servicios.
> - *Detección:* EDR, alertas de auditoría por cambios en grupos privilegiados.
>
> **3. Credential dumping (T1003 OS Credential Dumping; T1558 Steal or Forge Kerberos Tickets)**
> - *Qué busca:* obtener hashes, tickets o contraseñas que viven en la memoria (LSASS) o en bases de datos (SAM, NTDS) para reutilizarlas.
> - *Evidencia:* Sysmon **10** con destino `lsass.exe` y un acceso que no es el de procesos habituales; lecturas anómalas de `ntds.dit`; muchos tickets RC4 hacia cuentas de servicio.
> - *Prevención:* **Credential Guard**, **LSA protection (RunAsPPL)**, regla ASR *Block credential stealing from LSASS*, LAPS, gMSA, AES, sin admin local.
> - *Detección:* EDR y alerta del SIEM sobre accesos a LSASS por procesos no firmados.
>
> **4. Unauthorized execution (T1204 User Execution; T1059 Command and Scripting Interpreter; T1218 System Binary Proxy Execution)**
> - *Qué busca:* hacer correr su código, normalmente engañando al usuario o usando herramientas legítimas del sistema.
> - *Evidencia:* 4688/Sysmon 1 con ruta inusual y **padre sospechoso** (Office → script); **4104**; **8004/3077** si hay application control.
> - *Prevención:* **application control**, reglas ASR (macros, scripts ofuscados), *Constrained Language Mode* de PowerShell, firma de scripts.
> - *Detección:* reglas de comportamiento en el EDR.
>
> **5. Lateral movement (T1021 Remote Services; T1550 Use Alternate Authentication Material)**
> - *Qué busca:* saltar de equipo en equipo hacia uno más valioso, reutilizando credenciales o servicios remotos legítimos.
> - *Evidencia:* **4624** tipo 3 (red) o 10 (remoto interactivo) entre estaciones que no suelen hablar; **4648** (credenciales explícitas); **5140/5145** (acceso a recursos compartidos); **7045**; flujos este-oeste atípicos.
> - *Prevención:* **host firewall** que bloquee SMB/RDP/WinRM entre estaciones, **LAPS**, segmentación, *tiering*, Credential Guard, MFA en accesos administrativos.
> - *Detección:* correlación de logons de red desde un mismo origen hacia muchos destinos.
>
> **6. Defensive evasion (TA0005; T1562 Impair Defenses; T1070 Indicator Removal; T1027 Obfuscated Files or Information)**
> - *Qué busca:* no ser visto: apagar o evadir la seguridad, borrar rastros u ocultar el código.
> - *Evidencia:* **1102/104** (logs borrados); servicio del antivirus/EDR detenido; **nuevas exclusiones**; un host que deja de enviar logs; 4104 con código ofuscado.
> - *Prevención:* **tamper protection**, permisos mínimos sobre las herramientas de seguridad, reenvío de logs en tiempo casi real.
> - *Detección:* alertas por **silencio de sensor** y por cambios en la configuración de seguridad.

> [!WHY] ¿Por qué se organizan así los controles?
> Porque cada TTP depende de un **recurso** que un control puede quitar: la memoria de LSASS (Credential Guard), la ejecución libre (allow-list), el admin local (EPM), el tráfico de pares (host firewall) o el silencio (logging). Un solo control rara vez cubre una TTP completa; **por eso se combinan capas**.

> [!EXAM] Cómo lo verás en inglés
> - *"Which of the following would BEST prevent an attacker from reusing locally cached credentials after compromising a workstation?"* → **Credential Guard** + **LAPS** + no local admin.
> - *"A process unexpectedly opens LSASS..."* → **credential dumping** (T1003.001).
> - *"Multiple workstations authenticate to each other with network logons"* → **lateral movement** → host firewall / segmentation.
> - *"Event log cleared"* → **defensive evasion** (T1070).
> - Colocaciones: *a technique*, *indicators of compromise (IoC)*, *to evade detection*, *to escalate privileges*, *to move laterally*, *persistence*.

> [!TRAP] Distractores típicos
> - "Más AV de firmas detiene el credential dumping": se evita con aislamiento y reducción de privilegios; las firmas solo ayudan con herramientas conocidas.
> - "Parchear basta contra el lateral movement": se movería con credenciales válidas; hay que **quitar la credencial reutilizable** y limitar el tráfico.
> - Confundir **tactic** (el objetivo, p. ej. *Privilege Escalation*) con **technique** (cómo, T####).

> [!QUIZ] El SIEM muestra un solo equipo de contabilidad con 4624 tipo 3 hacia 40 servidores en 10 minutos. ¿TTP, evidencia adicional y control?
> **Lateral movement** (T1021/T1550). Busca 4648, 5140/5145 y 7045 en los destinos y las alertas del EDR; contén aislando el equipo. A largo plazo: **host firewall** entre pares, **LAPS**, segmentación y MFA para accesos administrativos.

## 22. Comparativas y decisiones {#decisiones}

> [!KEY] Si el escenario dice X, piensa en Y
> | El enunciado dice... | Piensa en... |
> |---|---|
> | Kerberos falla con `KRB_AP_ERR_SKEW` | NTP / desfase de reloj (no ampliar la tolerancia) |
> | "Works by IP, fails by name", cae a NTLM | SPN ausente/duplicado o DNS/alias |
> | Tras renovar el certificado del IdP fallan todos los logins | Actualizar la metadata del SP (rotación de firma) |
> | `Audience` / `redirect_uri` mismatch | Alinear entityID o URI registrada exacta |
> | 401 tras rotar claves del IdP | Refrescar JWKS |
> | Token válido, 403 | Falta scope o permiso (autorización) |
> | Aprobaciones push a las 3 a. m. | MFA fatigue → number matching, FIDO2 |
> | Equipos gestionados, mutual authentication en LAN/Wi-Fi | 802.1X + EAP-TLS |
> | Cliente no confía en el certificado del RADIUS | Distribuir la CA raíz / validar servidor |
> | Offline dictionary attack contra Wi-Fi personal | WPA3-SAE |
> | AccessDenied aunque tenga `s3:*` | Explicit deny (SCP/boundary/bucket policy) |
> | Quién puede asumir el rol | Trust policy (`sts:AssumeRole`) |
> | Privilegio solo cuando se necesita, con aprobación | PIM / JIT + PAM con session recording |
> | Misma contraseña de admin local en todos | Windows LAPS |
> | Impedir software desconocido | Application allow-list (WDAC/AppLocker) |
> | Fileless / living off the land | EDR (comportamiento), 4104 |
> | Servidor web denegado tras mover ficheros | SELinux: `restorecon`, no `setenforce 0` |
> | BYOD con datos corporativos | MDM + contenedorización + selective wipe |
> | Desviación respecto al baseline | Configuration management / drift (CIS, STIG) |
> | Logs borrados (1102) | Defensive evasion; reenvío central |

## Resumen en inglés (Read it like the exam) {#resumen-en}

When an **IAM** component fails, locate the break in the flow and find the comparison that does not match. **Kerberos** relies on tickets (**TGT**, **service ticket**) issued by the **KDC**; failures are usually **clock skew** (more than five minutes by default), a **missing or duplicate SPN**, DNS or alias mismatches, or a service key that changed. Prefer **gMSA**, long random passwords and **AES**. In **SAML**, check the signature (a rotated signing certificate requires updated metadata), **NotBefore/NotOnOrAfter**, the **Audience**, the **ACS URL** and attribute mapping. In **OIDC/OAuth**, check **redirect_uri**, **invalid_grant**, **iss/aud/exp**, **JWKS rotation** and **scopes**. For **MFA**, fix time drift, stop **MFA fatigue** with **number matching** and use **phishing-resistant** methods rather than SMS. **802.1X** uses a supplicant, an authenticator and a RADIUS server; **EAP-TLS** gives mutual certificate authentication. **SAE** in WPA3 resists offline dictionary attacks. In the cloud, an **explicit deny** always wins, a **trust policy** says who can assume a role, and cross-account access needs permission on both sides. Use **vaults**, rotation, **PIM/JIT** and **PAM** with session recording, and keep identity logs in the SIEM.

On endpoints, defense is layered: reduce the **attack surface**, enforce **application allow-listing** (WDAC/AppLocker), remove **local admin** and deploy **Windows LAPS**, restrict traffic with a **host-based firewall**, deploy **EDR** and **FIM**, and enable **Sysmon**, command-line auditing and **PowerShell script block logging**. On Linux, keep **SELinux** in enforcing mode and fix contexts instead of disabling it. Manage devices with **MDM**, **containerization** and **selective wipe**, and measure **configuration drift** against **CIS/STIG** baselines. Map each TTP, such as **credential dumping**, **lateral movement** and **defensive evasion**, to its ATT&CK ID, its evidence and its controls.

## Glosario de la semana {#glosario}

:::glossary w07

## Cobertura de objetivos {#cobertura}

| Sub-tema oficial (EN) | Dónde se explica |
|---|---|
| 3.1 Subject access control (user, process, device, service) | [§1](#subject-access) |
| 3.1 Biometrics | [§7](#biometrics) |
| 3.1 Secrets management (tokens, certificates, passwords, keys, rotation, deletion) | [§8](#secrets) |
| 3.1 Conditional access (user-to-device binding, geographic location, time-based, configuration) | [§9](#conditional-access-ts) |
| 3.1 Attestation | [§9](#conditional-access-ts) |
| 3.1 Cloud IAM access and trust policies | [§10](#cloud-iam) |
| 3.1 Logging and monitoring | [§11](#logging-iam) |
| 3.1 Privilege identity management | [§12](#privileged) |
| 3.1 SAML | [§3](#saml-ts) |
| 3.1 OpenID / Open Authorization (OAuth) | [§4](#oidc-ts) |
| 3.1 Multifactor authentication (MFA) | [§5](#mfa) |
| 3.1 Single sign-on (SSO) | [§5](#mfa) |
| 3.1 Kerberos | [§2](#kerberos) |
| 3.1 Simultaneous Authentication of Equals (SAE) | [§5](#mfa) |
| 3.1 Privileged access management (PAM) | [§12](#privileged) |
| 3.1 Extensible Authentication Protocol (EAP) | [§6](#dot1x) |
| 3.1 Identity proofing | [§12](#privileged) |
| 3.1 IEEE 802.1X | [§6](#dot1x) |
| 3.1 Federation | [§12](#privileged) |
| 3.2 Application control | [§14](#app-control) |
| 3.2 Endpoint detection and response (EDR) | [§15](#edr) |
| 3.2 Event logging and monitoring | [§16](#event-logging) |
| 3.2 Endpoint privilege management | [§17](#epm) |
| 3.2 Attack surface monitoring and reduction | [§18](#asr) |
| 3.2 HIPS/HIDS | [§15](#edr), [§18](#asr) |
| 3.2 Anti-malware | [§15](#edr) |
| 3.2 SELinux | [§19](#selinux) |
| 3.2 Host-based firewall | [§18](#asr) |
| 3.2 Browser isolation | [§20](#config-mdm) |
| 3.2 Configuration management | [§20](#config-mdm) |
| 3.2 Mobile device management (MDM) technologies | [§20](#config-mdm) |
| 3.2 TTPs: injections, privilege escalation, credential dumping, unauthorized execution, lateral movement, defensive evasion | [§21](#ttps) |

## Practica {#practica}

- [Preguntas interactivas de 3.1 (IAM troubleshooting)](../evaluaciones/practica.html?obj=3.1)
- [Preguntas interactivas de 3.2 (endpoints y servidores)](../evaluaciones/practica.html?obj=3.2)
- Lab: [Lab 17 — IAM help desk](../labs/lab-17-iam-troubleshooting/index.html)
- Repaso previo: [semana 05 (SAML, OAuth, OIDC, conditional access)](../semana-05-arch-access/teoria.md)
