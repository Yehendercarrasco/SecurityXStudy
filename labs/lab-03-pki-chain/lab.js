// labs/lab-03-pki-chain/lab.js — Lab 03: Enterprise PKI end to end (CAS-005 2.4, 3.3)
// Los artefactos openssl son salidas reales de una PKI de laboratorio (nombres ficticios, dominio .example).
LabEngine.init({
  id: "lab-03",
  title: "Lab 03 — Enterprise PKI end to end",
  subtitle_es: "Diseñar, diagnosticar y automatizar una PKI empresarial de dos niveles",
  objectives: ["2.4", "3.3"],
  minutes: 45,
  scenario:
    "<p>Altamira Logistics still runs the single-tier Windows PKI it built in 2014. The API team reports TLS failures, the VPN team needs faster revocation, and an internal audit flagged the certificate templates.</p>" +
    "<p>You lead the project to replace it with a <strong>two-tier PKI</strong> (offline root + issuing CAs), fix the certificate problems, choose a revocation strategy, clean up the templates, plan the replacement of an issuing CA and automate issuance. The <code>openssl</code> outputs in this lab come from a real lab PKI.</p>",
  scenario_es:
    "<p>Altamira usa desde 2014 una PKI Windows de un solo nivel. Hay fallos TLS en las APIs, el equipo de VPN necesita revocación más rápida y una auditoría ha marcado las plantillas. Diriges la migración a una PKI de dos niveles: diseño, diagnóstico de certificados y cadenas, revocación, plantillas, sustitución ordenada de una CA emisora y automatización con ACME.</p>",
  skills: [
    "Detectar los riesgos de una PKI de un nivel y diseñar la jerarquía 2-tier",
    "Leer extensiones en la salida de openssl x509 -text",
    "Diagnosticar una cadena incompleta con openssl s_client",
    "Elegir entre CRL, OCSP, stapling y certificados de vida corta",
    "Corregir una plantilla de AD CS peligrosa",
    "Planificar la sustitución de una CA emisora y automatizar con ACME, CT y CAA"
  ],
  steps: [
    {
      title: "Assess the current PKI",
      body: "<p>Start with the inventory of the existing PKI.</p>",
      artifact: {
        title: "pki-inventory-2026-11-20.txt",
        lang: "text",
        content:
          "CA name      : ALT-CA (Enterprise Root CA, single tier)\n" +
          "Host         : ALT-DC02 (also a domain controller), online 24/7\n" +
          "Key storage  : software key storage provider, key marked exportable, no HSM\n" +
          "CA cert      : RSA 2048, SHA-256, valid 2014-03-10 -> 2034-03-10\n" +
          "Issues to    : all users, computers, web servers, VPN, Wi-Fi and code signing\n" +
          "CRL          : published to LDAP only, validity 7 days\n" +
          "Templates    : 31 published (9 unused since 2019)\n" +
          "Backups      : CA database and private key exported monthly to \\\\files01\\it$\\pki\\"
      },
      task: {
        type: "single",
        stem: "Which finding represents the MOST significant architectural risk?",
        stem_es: "¿Qué hallazgo supone el riesgo de arquitectura MÁS importante?",
        choices: [
          "The CA certificate uses a 2048-bit RSA key",
          "The root CA's private key is online, in software, on a domain controller",
          "The CRL is valid for seven days instead of one",
          "Nine templates are still published although unused"
        ],
        answer: 1,
        rationale: [
          "RSA 2048 sigue siendo aceptable hoy; conviene planificar la agilidad criptográfica de la nueva PKI, pero no es el riesgo principal.",
          "La raíz emite directamente, está siempre encendida, con la clave en software exportable y en un DC (además copiada a un share). Si se compromete no se puede «revocar» la raíz: hay que retirar la confianza en todos los equipos y reemitir todo.",
          "Una CRL de 7 días es lenta para revocaciones urgentes y solo en LDAP no llega a equipos fuera del dominio, pero se corrige con publicación HTTP y OCSP.",
          "Las plantillas sin uso aumentan la superficie y deben retirarse, pero el riesgo estructural está en la raíz."
        ],
        hint: "¿Qué componente, si cae, obliga a reconstruir la confianza en todos los dispositivos?",
        explanation: "Una **raíz online** que emite directamente, con la clave en software y en un DC, concentra todo el riesgo. Es la razón de ser del **2-tier con raíz offline en HSM**."
      },
      debrief: "<p>La copia mensual de la clave privada a un share de ficheros es otro hallazgo grave: el backup de la clave de una CA va cifrado, a un medio offline y bajo custodia dual. Y publicar la CRL solo en LDAP deja sin revocación a los equipos que no están en el dominio: la nueva PKI publicará por HTTP (CDP/AIA).</p>"
    },
    {
      title: "Design the two-tier hierarchy",
      body: "<p>Assign each component of the new design to its correct placement and properties.</p>",
      task: {
        type: "match",
        stem: "Match each PKI component with its design in the new architecture.",
        stem_es: "Empareja cada componente de la PKI con su diseño en la nueva arquitectura.",
        pairs: [
          ["Root CA", "Offline, key in an HSM, ~20-year validity, signs only CA certificates"],
          ["Issuing CA", "Online and domain-joined, issues end-entity certificates from templates"],
          ["Registration authority (NDES)", "Validates device requests from the MDM and relays them via SCEP"],
          ["OCSP responder", "Signs status responses with a delegated OCSPSigning certificate"],
          ["CDP/AIA web servers", "Highly available HTTP publication of CRLs and CA certificates"]
        ],
        extra: ["Domain controller that also hosts the root key for convenience"],
        hint: "La raíz casi nunca está encendida; la emisora trabaja a diario; la RA valida pero no firma.",
        explanation: "**Root offline** en HSM que solo firma CA; **issuing CA** online con plantillas; **RA** (NDES) que valida y reenvía; **OCSP responder** con certificado delegado; y **publicación HTTP** de alta disponibilidad para CRL y certificados de CA."
      },
      debrief: "<p>Microsoft recomienda el diseño de dos niveles para la mayoría de las organizaciones; el de tres niveles (con policy CAs) solo compensa con filiales o niveles de garantía distintos. Planifica dos emisoras para tener capacidad y continuidad.</p>"
    },
    {
      title: "Set the path length",
      body: "<p>This is the extension section the offline root will use to sign the issuing CA during the key ceremony. One value is missing.</p>",
      artifact: {
        title: "root-ca.cnf — section used to sign the issuing CA",
        lang: "ini",
        content:
          "[ v3_issuing ]\n" +
          "basicConstraints      = critical, CA:TRUE, pathlen:__\n" +
          "keyUsage              = critical, digitalSignature, keyCertSign, cRLSign\n" +
          "subjectKeyIdentifier  = hash\n" +
          "authorityKeyIdentifier= keyid:always\n" +
          "crlDistributionPoints = URI:http://pki.altamira.example/crl/altamira-root-g1.crl\n" +
          "authorityInfoAccess   = caIssuers;URI:http://pki.altamira.example/aia/altamira-root-g1.crt\n" +
          "nameConstraints       = critical, permitted;DNS:altamira.example"
      },
      task: {
        type: "input",
        stem: "What pathlen value must the issuing CA certificate carry so that it cannot create subordinate CAs?",
        stem_es: "¿Qué valor de pathlen debe llevar el certificado de la CA emisora para que no pueda crear CA subordinadas?",
        accept: ["0"],
        normalize: "number",
        placeholder: "pathlen",
        hint: "pathLenConstraint cuenta cuántas CA puede haber por debajo de esta.",
        explanation: "**pathlen:0** → por debajo de la emisora solo puede haber certificados finales. Los clientes rechazan cualquier CA firmada por ella."
      },
      debrief: "<p>Fíjate en el resto de la sección: Basic Constraints y Key Usage van <strong>críticas</strong>, la CDP y la AIA apuntan a la CRL y al certificado de la <em>raíz</em> (lo que el cliente necesita para validar a la emisora) y <strong>Name Constraints</strong> limita la emisora a <code>altamira.example</code> y sus subdominios: aunque alguien robara su clave, no podría emitir certificados válidos para otros dominios.</p>"
    },
    {
      title: "Read the leaf certificate",
      body: "<p>The API team sends you the certificate of <code>api.altamira.example</code>, issued by the new Issuing CA 01.</p>",
      artifact: {
        title: "openssl x509 -in api.pem -noout -text (trimmed)",
        lang: "text",
        content:
`Certificate:
    Data:
        Version: 3 (0x2)
        Serial Number: 4857600 (0x4a1f00)
        Signature Algorithm: sha256WithRSAEncryption
        Issuer: CN=Altamira Issuing CA 01, O=Altamira Logistics
        Validity
            Not Before: Dec  1 14:51:53 2026 GMT
            Not After : Mar  1 14:51:53 2027 GMT
        Subject: CN=api.altamira.example, O=Altamira Logistics
        Subject Public Key Info:
            Public Key Algorithm: rsaEncryption
                Public-Key: (2048 bit)
                Modulus: [...]
                Exponent: 65537 (0x10001)
        X509v3 extensions:
            X509v3 Basic Constraints: critical
                CA:FALSE
            X509v3 Key Usage: critical
                Digital Signature, Key Encipherment
            X509v3 Extended Key Usage:
                TLS Web Server Authentication
            X509v3 Subject Alternative Name:
                DNS:api.altamira.example, DNS:api-eu.altamira.example
            X509v3 Subject Key Identifier:
                09:8A:73:7E:D2:31:58:29:A9:B7:C7:08:38:74:84:11:E9:AC:B4:13
            X509v3 Authority Key Identifier:
                72:7C:69:DE:23:2E:A4:0C:6B:4F:30:49:4A:AF:C7:A4:74:CF:82:FD
            X509v3 Certificate Policies:
                Policy: 1.3.6.1.4.1.32473.1.1
            X509v3 CRL Distribution Points:
                Full Name:
                  URI:http://pki.altamira.example/crl/altamira-issuing-ca01.crl
            Authority Information Access:
                OCSP - URI:http://ocsp.altamira.example
                CA Issuers - URI:http://pki.altamira.example/aia/altamira-issuing-ca01.crt
    Signature Algorithm: sha256WithRSAEncryption
    Signature Value: [...]`
      },
      task: {
        type: "multi",
        stem: "Which of the following statements about this certificate are TRUE?",
        stem_es: "¿Qué afirmaciones sobre este certificado son CIERTAS?",
        choices: [
          "Clients connecting to api-eu.altamira.example will find a matching name",
          "The certificate can be used to sign other certificates",
          "Revocation status can be checked with the OCSP responder at ocsp.altamira.example",
          "The certificate is valid for client authentication in mutual TLS",
          "Browsers validate the hostname against the CN, so api-eu will fail",
          "The certificate is valid for one year starting in December 2026"
        ],
        answer: [0, 2],
        rationale: [
          "El SAN incluye DNS:api-eu.altamira.example, y es contra el SAN contra lo que se valida el hostname.",
          "Basic Constraints dice CA:FALSE y Key Usage no incluye keyCertSign: no puede firmar certificados.",
          "La extensión Authority Information Access publica el responder OCSP (y la URL del certificado del emisor).",
          "El EKU solo incluye TLS Web Server Authentication (serverAuth); para mTLS de cliente haría falta clientAuth.",
          "Los clientes modernos validan contra el SAN, no contra el CN; api-eu está en el SAN, así que funciona.",
          "Not Before 1 dic 2026 y Not After 1 mar 2027: son 90 días, no un año."
        ],
        hint: "Busca cada afirmación en una extensión concreta: SAN, Basic Constraints, AIA, EKU y Validity.",
        explanation: "Lectura de extensiones: **SAN** (nombres), **Basic Constraints** (CA o no), **AIA** (OCSP y emisor), **EKU** (propósito) y **Validity** (fechas)."
      },
      debrief: "<p>Detalle útil para depurar cadenas: el <strong>Authority Key Identifier</strong> del leaf (<code>72:7C:69...</code>) debe coincidir con el <strong>Subject Key Identifier</strong> de la CA que lo firmó. El OID de política usa el arco 1.3.6.1.4.1.32473, reservado para documentación (RFC 5612).</p>"
    },
    {
      title: "Diagnose the API outage",
      body: "<p>Since the new certificate was installed, mobile apps and <code>curl</code> fail against the API, while some desktop browsers work. You test from a host that trusts the new root.</p>",
      artifact: {
        title: "openssl s_client -connect api.altamira.example:443 -servername api.altamira.example -CAfile altamira-root-g1.pem (trimmed)",
        lang: "text",
        content:
`CONNECTED(000003F4)
depth=0 CN=api.altamira.example, O=Altamira Logistics
verify error:num=20:unable to get local issuer certificate
verify return:1
depth=0 CN=api.altamira.example, O=Altamira Logistics
verify error:num=21:unable to verify the first certificate
verify return:1
---
Certificate chain
 0 s:CN=api.altamira.example, O=Altamira Logistics
   i:CN=Altamira Issuing CA 01, O=Altamira Logistics
   a:PKEY: rsaEncryption, 2048 (bit); sigalg: RSA-SHA256
   v:NotBefore: Dec  1 14:51:53 2026 GMT; NotAfter: Mar  1 14:51:53 2027 GMT
---
Server certificate
-----BEGIN CERTIFICATE-----
[...]
-----END CERTIFICATE-----
---
Verification error: unable to verify the first certificate
---
New, TLSv1.3, Cipher is TLS_AES_256_GCM_SHA384
Verify return code: 21 (unable to verify the first certificate)`
      },
      task: {
        type: "single",
        stem: "What is the MOST likely cause of the failure?",
        stem_es: "¿Cuál es la causa MÁS probable del fallo?",
        choices: [
          "The client does not trust the Altamira Root CA G1 certificate",
          "The certificate's SAN does not include api.altamira.example",
          "The server is not sending the Issuing CA 01 certificate in the handshake",
          "The server's certificate has been revoked by Issuing CA 01"
        ],
        answer: 2,
        rationale: [
          "El cliente tiene la raíz (-CAfile); el problema está antes: no puede llegar del leaf a la raíz porque le falta el eslabón intermedio.",
          "El SAN incluye api.altamira.example (paso anterior); además, s_client no comprueba el hostname salvo que se le pida.",
          "La cadena enviada solo tiene el certificado 0 (el leaf). Sin la intermedia, el cliente no encuentra el emisor del leaf: error 20, unable to get local issuer certificate.",
          "Una revocación daría otro error (certificate revoked) y solo si el cliente comprueba la CRL u OCSP."
        ],
        hint: "Cuenta los certificados de la sección Certificate chain.",
        explanation: "Error **20/21** con una cadena de un solo certificado = **el servidor no envía la intermedia**. La raíz nunca se envía; la intermedia, siempre."
      },
      debrief: "<p>¿Por qué funcionan algunos navegadores? Porque descargan la intermedia que falta desde la URL <em>CA Issuers</em> de la AIA (AIA fetching) o la tienen en caché de otra visita. curl, Java y muchas apps móviles no lo hacen: el fallo parece «intermitente» pero es de configuración.</p>"
    },
    {
      title: "Fix and verify the chain",
      body: "<p>The web team updates the NGINX configuration and you test again.</p>",
      artifact: {
        title: "openssl s_client ... -CAfile altamira-root-g1.pem (after the fix, trimmed)",
        lang: "text",
        content:
`CONNECTED(000003EC)
depth=2 CN=Altamira Root CA G1, O=Altamira Logistics
verify return:1
depth=1 CN=Altamira Issuing CA 01, O=Altamira Logistics
verify return:1
depth=0 CN=api.altamira.example, O=Altamira Logistics
verify return:1
---
Certificate chain
 0 s:CN=api.altamira.example, O=Altamira Logistics
   i:CN=Altamira Issuing CA 01, O=Altamira Logistics
 1 s:CN=Altamira Issuing CA 01, O=Altamira Logistics
   i:CN=Altamira Root CA G1, O=Altamira Logistics
---
New, TLSv1.3, Cipher is TLS_AES_256_GCM_SHA384
Verify return code: 0 (ok)`
      },
      task: {
        type: "single",
        stem: "Which file must the NGINX ssl_certificate directive now reference?",
        stem_es: "¿A qué archivo debe apuntar ahora la directiva ssl_certificate de NGINX?",
        choices: [
          "The leaf certificate alone, because clients download the rest from the CDP",
          "A file with the leaf certificate followed by the Issuing CA 01 certificate",
          "A file with the root certificate followed by the leaf certificate",
          "The Issuing CA 01 certificate alone, since it is the one that signed the leaf"
        ],
        answer: 1,
        rationale: [
          "La CDP sirve para descargar CRL, no certificados; y confiar en que el cliente complete la cadena es justo lo que falló.",
          "Es el fullchain: primero el leaf y después las intermedias en orden. La raíz no hace falta porque el cliente la tiene en su trust store.",
          "La raíz no se envía y el orden es incorrecto: el primer certificado debe ser el del servidor.",
          "Sin el leaf, el servidor no presentaría su propia identidad (ni coincidiría con su clave privada)."
        ],
        hint: "Mira la nueva sección Certificate chain: ¿qué certificados aparecen y en qué orden?",
        explanation: "**fullchain** = leaf + intermedias, en ese orden. Resultado esperado: dos certificados en la cadena y `Verify return code: 0 (ok)`."
      },
      debrief: "<p>Valida siempre desde un cliente sin cachés y con solo la raíz en su almacén, como en este paso. Añade la comprobación a la monitorización: una cadena incompleta reaparece cada vez que alguien renueva a mano y sube solo el leaf.</p>"
    },
    {
      title: "Choose the revocation strategy",
      body: "<p>Different parts of the business have different revocation needs.</p>",
      task: {
        type: "match",
        stem: "Match each use case with the MOST appropriate revocation approach.",
        stem_es: "Empareja cada caso de uso con el enfoque de revocación MÁS adecuado.",
        pairs: [
          ["Offline root CA revoking a compromised issuing CA", "CRL signed by the root during a key ceremony"],
          ["VPN gateway that must reject departed users' certificates within minutes", "OCSP queried by the VPN gateway"],
          ["Intranet portals visited by 4,000 browsers", "OCSP stapling on the web servers"],
          ["Service-mesh workloads with certificates valid for 24 hours", "Short-lived certificates without revocation checks"]
        ],
        extra: ["Disable revocation checking to improve performance"],
        hint: "Pregúntate quién consulta, con qué frecuencia y si la CA puede estar en línea.",
        explanation: "La raíz offline solo puede publicar **CRL**; un punto central que decide (VPN) usa **OCSP**; servidores web con muchos clientes, **stapling**; workloads efímeros, **vida corta**. Desactivar la revocación nunca es la respuesta."
      },
      debrief: "<p>Para el VPN conviene además que el gateway falle de forma cerrada (hard-fail) si no obtiene respuesta OCSP, con un responder redundante. Y recuerda que la frescura del OCSP depende de cada cuánto se actualiza el responder con la base de datos de la CA.</p>"
    },
    {
      title: "Check the stapled response",
      body: "<p>OCSP stapling is enabled on the API servers (<code>ssl_stapling on; ssl_stapling_verify on;</code>). You check what the server sends.</p>",
      artifact: {
        title: "openssl s_client -connect api.altamira.example:443 -status (trimmed)",
        lang: "text",
        content:
`OCSP response:
======================================
OCSP Response Data:
    OCSP Response Status: successful (0x0)
    Response Type: Basic OCSP Response
    Version: 1 (0x0)
    Responder Id: CN = Altamira Issuing CA 01 OCSP Responder
    Produced At: Dec  1 14:52:15 2026 GMT
    Responses:
    Certificate ID:
      Hash Algorithm: sha1
      Issuer Name Hash: 08EEC3E8B7C0191A5403FDDA79329AFC8EFD7F8B
      Issuer Key Hash: 727C69DE232EA40C6B4F30494AAFC7A474CF82FD
      Serial Number: 4A1F00
    Cert Status: good
    This Update: Dec  1 14:52:15 2026 GMT
    Next Update: Dec  5 14:52:15 2026 GMT

    Signature Algorithm: ecdsa-with-SHA256
    Signature Value: [...]
...
Verify return code: 0 (ok)`
      },
      task: {
        type: "single",
        stem: "What can the client correctly conclude from this output?",
        stem_es: "¿Qué puede concluir correctamente el cliente a partir de esta salida?",
        choices: [
          "The client contacted ocsp.altamira.example directly during the handshake",
          "The response guarantees the certificate will not be revoked before 5 December",
          "The server stapled a CA-signed 'good' status that is valid until 5 December",
          "The web server signed the OCSP response with its own private key"
        ],
        answer: 2,
        rationale: [
          "Con stapling el cliente no consulta al responder: la respuesta la trae el servidor en el handshake (por eso la CA no ve al cliente).",
          "Solo dice que en el momento de producirse estaba good. Si se revoca después, la grapa antigua sigue diciendo good hasta que el servidor obtenga una nueva.",
          "La respuesta llega grapada, la firma el responder delegado de Issuing CA 01 (Responder Id), dice good y su ventana termina el 5 de diciembre (Next Update).",
          "El servidor no puede firmar respuestas OCSP: las firma el responder de la CA, y eso impide falsificarlas."
        ],
        hint: "Fíjate en Responder Id, Cert Status y la pareja This Update / Next Update.",
        explanation: "Una grapa OCSP es una **foto firmada** del estado, válida hasta **nextUpdate**. El `Serial Number` 4A1F00 y el `Issuer Key Hash` (igual al SKI de la emisora) la atan a este certificado."
      },
      debrief: "<p>La ventana de 4 días es un compromiso entre frescura y carga: para revocaciones urgentes conviene acortarla. Si además quieres que el cliente <em>exija</em> la grapa (y no haga soft-fail), existe OCSP Must-Staple (extensión TLS Feature), con soporte desigual en los clientes. En la PKI pública, el ecosistema se ha movido hacia CRL y certificados de vida corta.</p>"
    },
    {
      title: "Fix the dangerous template",
      body: "<p>The audit flagged this template. Web server administrators must keep requesting certificates with custom DNS names.</p>",
      artifact: {
        title: "template-review_Altamira-WebServer-v2.txt",
        lang: "text",
        content:
          "Template review — Altamira-WebServer-v2 (published on ALT-ISSUING-01)\n" +
          "General             Validity: 5 years        Renewal period: 6 weeks\n" +
          "Request Handling    Purpose: Signature and encryption\n" +
          "                    Allow private key to be exported: Yes\n" +
          "Subject Name        (o) Supply in the request\n" +
          "Extensions          Application Policies: Server Authentication, Client Authentication\n" +
          "Issuance Reqs       CA certificate manager approval: No    Authorized signatures: 0\n" +
          "Security            Authenticated Users: Read, Enroll\n" +
          "                    Domain Computers:    Read\n" +
          "                    PKI Admins:          Full Control\n" +
          "Usage (90 days)     43 requests: 41 by members of SG-WebServer-Admins, 2 by other users"
      },
      task: {
        type: "multi",
        stem: "Which of the following changes BEST reduce the risk while keeping that capability?",
        stem_es: "¿Qué cambios reducen MEJOR el riesgo manteniendo esa capacidad?",
        choices: [
          "Remove Client Authentication from the Application Policies",
          "Switch Subject Name to Build from this Active Directory information",
          "Grant Enroll only to SG-WebServer-Admins instead of Authenticated Users",
          "Increase the minimum key size to 4096 bits",
          "Require CA certificate manager approval for this template",
          "Enable auto-enrollment for Domain Computers"
        ],
        answer: [0, 2, 4],
        rationale: [
          "Un certificado de servidor web no necesita clientAuth; sin ese EKU, un SAN falso no sirve para autenticarse en el dominio como otro usuario.",
          "Construir el subject desde AD eliminaría el riesgo, pero rompe el requisito: los web admins necesitan indicar nombres DNS propios.",
          "Enroll solo para quien lo necesita: hoy cualquier usuario autenticado puede pedirlo (y dos ya lo hicieron).",
          "La longitud de clave no cambia quién puede pedir el certificado ni para qué sirve.",
          "Si el solicitante aporta el subject, la aprobación de un CA manager (función de RA) revisa cada SAN antes de emitir.",
          "Dar auto-enrollment a todos los equipos amplía quién obtiene el certificado: empeora el problema."
        ],
        hint: "La combinación peligrosa tiene tres piezas: quién puede pedir, qué identidad puede poner y para qué sirve el certificado.",
        explanation: "Patrón **ESC1**: *Supply in the request* + **Client Authentication** + Enroll amplio + **sin aprobación**. Rompe la combinación con **EKU mínimo**, **Enroll restringido** y **aprobación**."
      },
      debrief: "<p>Revisa también la clave exportable (desactívala) y la validez de 5 años (redúcela y automatiza la renovación). Investiga las 2 peticiones de usuarios ajenos al grupo: qué SAN pidieron y si esos certificados se usaron (eventos 4886/4887 en la CA). Si hubo abuso, revócalos de inmediato.</p>"
    },
    {
      title: "Plan the issuing CA replacement",
      body: "<p>The HSM that hosts Issuing CA 01 reaches end of support next quarter. You must move issuance to a new Issuing CA 02 without breaking the 18,000 certificates in use. There is no evidence of compromise.</p>",
      task: {
        type: "order",
        stem: "Place the following steps of the replacement plan in the correct order.",
        stem_es: "Ordena los pasos del plan de sustitución en el orden correcto.",
        items: [
          "Build Issuing CA 02 on the new HSM and have the offline root sign it in a key ceremony",
          "Publish the CA 02 certificate (AIA) and its first CRL (CDP) before it issues anything",
          "Publish the certificate templates on CA 02 and stop publishing them on CA 01",
          "Let auto-enrollment and ACME renewals move certificates to CA 02 while monitoring the inventory",
          "Keep CA 01 only publishing CRLs until its last certificates expire or are revoked",
          "Publish the final CA 01 CRL, archive its database and destroy its key per policy"
        ],
        hint: "Primero existir y ser verificable, después emitir, al final retirar lo antiguo sin dejar a nadie sin CRL.",
        explanation: "**Construir y firmar → publicar (AIA/CDP) → mover la emisión (plantillas) → migrar por renovación → mantener las CRL de la CA antigua → retirarla con una CRL final.** Así ningún certificado vigente se queda sin poder validarse."
      },
      debrief: "<p>Si el motivo fuera un <strong>compromiso</strong> de CA 01, el orden cambia: primero se revoca su certificado desde la raíz (nueva CRL de la raíz, en ceremonia), después se reemiten con urgencia todos los certificados finales desde CA 02. No hay migración tranquila.</p>"
    },
    {
      title: "Automate with ACME",
      body: "<p>The platform team moved certificate issuance for the Kubernetes ingress to the internal ACME server. The wildcard certificate never becomes ready.</p>",
      artifact: [
        {
          title: "certificate.yaml + ClusterIssuer solver (excerpt)",
          lang: "yaml",
          content:
`apiVersion: cert-manager.io/v1
kind: Certificate
metadata:
  name: apps-wildcard
  namespace: ingress
spec:
  secretName: apps-wildcard-tls
  dnsNames:
    - "*.apps.altamira.example"
  issuerRef:
    name: altamira-acme
    kind: ClusterIssuer
---
# ClusterIssuer altamira-acme (excerpt)
    solvers:
      - http01:
          ingress:
            ingressClassName: nginx`
        },
        {
          title: "kubectl get certificate -n ingress",
          lang: "text",
          content:
`NAME            READY   SECRET              AGE
apps-wildcard   False   apps-wildcard-tls   47m`
        }
      ],
      task: {
        type: "single",
        stem: "What is the BEST fix?",
        stem_es: "¿Cuál es la MEJOR corrección?",
        choices: [
          "Open TCP port 80 on the ingress so that the HTTP-01 token can be fetched",
          "Configure a dns01 solver, because wildcard names require the DNS-01 challenge",
          "Replace ACME with manual CSRs approved by the CA manager every 90 days",
          "Add a tls-alpn-01 solver so the challenge can be answered on port 443"
        ],
        answer: 1,
        rationale: [
          "Aunque el puerto 80 esté abierto, http-01 prueba el control de un nombre concreto en un servidor, no de todo un espacio de nombres: no sirve para wildcards.",
          "Un wildcard se valida demostrando el control de la zona DNS: registro TXT en _acme-challenge. Es el único reto ACME válido para comodines.",
          "Volver a lo manual reintroduce errores y caducidades olvidadas, justo lo que ACME elimina.",
          "tls-alpn-01 también prueba un servidor concreto en el puerto 443; para wildcards se exige dns-01."
        ],
        hint: "¿Cómo demuestras que controlas «todos» los nombres de *.apps.altamira.example?",
        explanation: "**Wildcard + ACME = dns-01.** Los retos http-01 y tls-alpn-01 validan un nombre concreto en un servidor."
      },
      debrief: "<p>Con dns-01, el cliente ACME necesita credenciales para crear registros TXT: limítalas a <code>_acme-challenge</code> en la zona (por ejemplo, una clave TSIG con permisos mínimos). Y pregúntate si de verdad necesitas un wildcard: un certificado por servicio con ACME reduce el impacto si se roba una clave.</p>"
    },
    {
      title: "Close the loop: CT and CAA",
      body: "<p>Altamira's public website and VPN use certificates from one approved public CA. The new Certificate Transparency monitor raised two alerts overnight.</p>",
      artifact: {
        title: "ct-monitor-alerts-2026-11-29.txt",
        lang: "text",
        content:
          "#1  03:12 UTC  SAN: remote.altamira.example\n" +
          "               Issuer: \"Example Public DV CA R7\"  (not an approved Altamira CA)\n" +
          "#2  03:40 UTC  SAN: altamira-logistics-login.example, www.altamira-logistics-login.example\n" +
          "               Issuer: \"Example Public DV CA R7\"\n" +
          "DNS check: altamira.example has no CAA record"
      },
      task: {
        type: "input",
        stem: "Which DNS record type should Altamira publish for altamira.example so that only its approved public CA can issue certificates for that domain?",
        stem_es: "¿Qué tipo de registro DNS debe publicar Altamira en altamira.example para que solo su CA pública aprobada pueda emitir certificados para ese dominio?",
        accept: ["CAA", "CAA record", "DNS CAA"],
        normalize: "text",
        placeholder: "record type",
        hint: "Son tres letras: Certification Authority Authorization.",
        explanation: "**CAA** (RFC 8659) indica qué CA públicas pueden emitir para un dominio; las CA deben consultarlo antes de emitir. Habría evitado la alerta #1."
      },
      debrief: "<p>La alerta #2 es un dominio parecido registrado por un tercero: el CAA de altamira.example no lo cubre. Para eso sirve la monitorización de <strong>CT</strong>: detectar pronto el phishing con dominios parecidos y pedir su retirada. Para la alerta #1, investiga quién validó el control de remote.altamira.example y pide la revocación a esa CA. Recuerda que CT solo ve certificados públicos: los de tu PKI interna no aparecen ahí.</p>"
    }
  ],
  takeaways: [
    "Raíz offline en HSM que solo firma CA; emisoras online con pathlen:0 y, si aplica, Name Constraints.",
    "El servidor envía leaf + intermedias (fullchain); la raíz vive en el trust store del cliente.",
    "Revocación según el caso: CRL para la raíz, OCSP para decisiones centrales rápidas, stapling para servidores web y vida corta para workloads efímeros.",
    "Una grapa OCSP es una foto firmada del estado: vale hasta nextUpdate y el servidor no puede falsificarla.",
    "Plantillas: Enroll mínimo, EKU acotado, aprobación cuando el solicitante aporta el subject y revisión periódica.",
    "Sustituir una emisora: publicar primero, emitir después y retirar al final; un compromiso exige revocar primero.",
    "Wildcard + ACME = dns-01; CAA previene emisiones públicas no autorizadas en tus dominios y CT detecta lo que pasa fuera."
  ],
  theory: [
    { label: "Semana 05 — Arquitectura PKI", href: "../../semana-05-arch-access/teoria.html#pki" },
    { label: "Semana 05 — Jerarquías 2-tier y 3-tier", href: "../../semana-05-arch-access/teoria.html#jerarquias" },
    { label: "Semana 05 — Certificate extensions", href: "../../semana-05-arch-access/teoria.html#extensions" },
    { label: "Semana 05 — Templates", href: "../../semana-05-arch-access/teoria.html#templates" },
    { label: "Semana 05 — OCSP stapling", href: "../../semana-05-arch-access/teoria.html#ocsp-stapling" },
    { label: "Semana 05 — Deployment and integration", href: "../../semana-05-arch-access/teoria.html#pki-deployment" },
    { label: "Semana 01 — Cadena de confianza y revocación", href: "../../semana-01-fundamentos/teoria-cripto-pki.html#cadena-de-confianza" }
  ]
});
