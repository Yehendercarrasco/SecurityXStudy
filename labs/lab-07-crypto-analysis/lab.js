// labs/lab-07-crypto-analysis/lab.js — Crypto architecture review (3.7, 3.8)
LabEngine.init({
  id: "lab-07",
  title: "Lab 07 — Crypto architecture review",
  subtitle_es: "Revisar la criptografía de una empresa de pagos sanitarios: algoritmos, nonces, forward secrecy, PQC, envelope encryption, tokenización, borrado, firma de código y passkeys",
  objectives: ["3.7", "3.8"],
  minutes: 50,
  scenario:
    "<p>You are the security architect at <strong>Brightline Health Payments</strong>, a company that processes card payments and patient billing for 140 outpatient clinics. Brightline runs a claims microservice, an invoice archive in object storage, a partner API for insurers, a site-to-site VPN to every clinic and a Windows agent installed on clinic PCs.</p>" +
    "<p>Before next quarter's PCI DSS assessment, the board asked for a <strong>crypto architecture review</strong> and a post-quantum readiness plan. In the same week, two executives fell for a phishing campaign and a leased storage array must be returned. Work through the findings, decide what matters most and recommend fixes that an auditor would accept.</p>",
  scenario_es:
    "<p>Eres el arquitecto de seguridad de Brightline Health Payments, que procesa pagos con tarjeta y facturación de 140 clínicas (microservicio de reclamaciones, archivo de facturas, API de aseguradoras, VPN con cada clínica y un agente Windows). Antes de la evaluación PCI DSS, la dirección pide una revisión de la arquitectura criptográfica y un plan de preparación post-cuántica; además hay una campaña de phishing y un array de almacenamiento alquilado que devolver.</p>",
  skills: [
    "Elegir algoritmo y modo según la restricción de cada carga (AES-NI, IoT, contraseñas)",
    "Detectar la reutilización de nonce en AES-GCM a partir de datos reales",
    "Leer una salida de openssl s_client y reconocer la falta de forward secrecy",
    "Priorizar una migración post-cuántica con inventario y riesgo HNDL",
    "Diseñar envelope encryption con KMS, encryption context y crypto-shredding",
    "Reducir el alcance PCI DSS con tokenización",
    "Sanitizar soportes alquilados con cryptographic erase",
    "Endurecer la firma de código y elegir MFA resistente al phishing"
  ],
  steps: [
    /* 1 ------------------------------------------------------------ */
    {
      title: "Choose algorithms for three new workloads",
      body: "<p>The review starts with three workloads that are about to go live. The architecture worksheet lists their constraints. Pick the combination that fits all three.</p>",
      body_es: "<p>Tres cargas nuevas con restricciones distintas: elige la combinación que encaja con todas.</p>",
      artifact: {
        title: "architecture-worksheet.txt",
        lang: "text",
        content: "WORKLOAD A  Invoice archive (object storage)\n  - About 40 TB per year, x86 servers with AES-NI\n  - Needs confidentiality and integrity at high throughput\n\nWORKLOAD B  Smart medication cabinets (clinic IoT)\n  - Battery powered, 32-bit MCU, 64 KB RAM, no AES hardware\n  - Small telemetry messages that must be encrypted and authenticated\n\nWORKLOAD C  Clinic staff portal passwords\n  - 9,000 users; offline cracking risk if the user table leaks\n  - Login latency budget: 300 ms"
      },
      task: {
        type: "single",
        stem: "Which combination of choices BEST fits workloads A, B, and C?",
        stem_es: "¿Qué combinación encaja MEJOR con las cargas A, B y C?",
        choices: [
          "A: AES-256-ECB · B: AES-256-GCM in software · C: SHA-256 with a per-user salt",
          "A: AES-256-GCM · B: Ascon-AEAD128 · C: Argon2id with a per-user salt",
          "A: RSA-4096 · B: ChaCha20 without Poly1305 · C: bcrypt with a cost of 4",
          "A: AES-256-CBC without a MAC · B: RSA-2048 · C: PBKDF2 with 1,000 iterations"
        ],
        answer: 1,
        rationale: [
          "ECB revela patrones y no autentica; AES por software en un MCU sin hardware es caro; SHA-256 con sal es rapidísimo frente a una GPU.",
          "AES-256-GCM aprovecha AES-NI y es AEAD; Ascon-AEAD128 (NIST SP 800-232) está hecho para MCU sin aceleración; Argon2id con sal única encarece el crackeo dentro de 300 ms.",
          "RSA no sirve para cifrar volumen; ChaCha20 sin Poly1305 no da integridad; bcrypt con coste 4 es demasiado barato para el atacante.",
          "CBC sin MAC es vulnerable a padding oracle; RSA en un MCU con batería es inviable; 1.000 iteraciones de PBKDF2 están muy por debajo de lo recomendado (600.000 con SHA-256)."
        ],
        hint: "Para cada carga busca: AEAD con hardware, AEAD ligero sin hardware y una función de contraseñas lenta y memory-hard.",
        explanation: "La elección depende de la restricción: **AES-GCM** con AES-NI, **lightweight AEAD** (Ascon) sin hardware y **key stretching** (Argon2id) para contraseñas."
      },
      debrief: "<p>La pregunta del examen casi nunca es \"¿qué algoritmo es más fuerte?\" sino \"¿cuál encaja con la restricción?\". En el MCU, ChaCha20-<strong>Poly1305</strong> también sería defendible; sin Poly1305, no. Para contraseñas, el objetivo es que cada intento del atacante cueste memoria y tiempo, y la latencia de 300 ms da margen para los parámetros de OWASP (19 MiB, t = 2).</p>"
    },

    /* 2 ------------------------------------------------------------ */
    {
      title: "Inspect the claims-service ciphertexts",
      body: "<p>The claims microservice encrypts each claim with AES-256-GCM before writing it to the database. A DBA exported four consecutive records for you.</p>",
      body_es: "<p>Cuatro registros cifrados reales del microservicio de reclamaciones. Fíjate en los campos iv y ct.</p>",
      artifact: {
        title: "claims_encrypted.jsonl (export, 4 rows)",
        lang: "json",
        content: "{\"ts\":\"2026-11-20T10:10:07Z\",\"kid\":\"claims-dek-2025-11\",\"iv\":\"000000000000000000000000\",\"ct\":\"78c70c2582cf2222f36fb7beb435e24aef6c28b1938ac7f80389865bbccc8c09e30ea98122ce98215968b2667dd389c26171c695f174c88199a8188de377c11a2071f85100c11c640226802ed3\",\"tag\":\"51169fa37afbbc6d21fe40dbb0258ef0\"}\n{\"ts\":\"2026-11-21T10:11:07Z\",\"kid\":\"claims-dek-2025-11\",\"iv\":\"000000000000000000000000\",\"ct\":\"78c70c2582cf2222f36fb7beb435e24aef6c2bb1938ac7f80389865bbccc8c09e30ea98122cf9f225968b2667dd389c26171c695f175c28499ad188de377c11a2071f85100c11c640226802ed3\",\"tag\":\"277a8c03b7f31912b4cc72bef3f57f78\"}\n{\"ts\":\"2026-11-22T10:12:07Z\",\"kid\":\"claims-dek-2025-11\",\"iv\":\"000000000000000000000000\",\"ct\":\"78c70c2582cf2222f36fb7beb435e24aef6c2ab1938ac7f80389865bbccc8c09e30ea9822ac59c215968b2667dd389c26171c695f376cb8199a8188de377c11a2071f85100c11c7c0c23802ed3\",\"tag\":\"39bc8cd517e5d83a795d4bf043c606d8\"}\n{\"ts\":\"2026-11-23T10:13:07Z\",\"kid\":\"claims-dek-2025-11\",\"iv\":\"000000000000000000000000\",\"ct\":\"78c70c2582cf2222f36fb7beb435e24aef6c2db1938ac7f80389865bbccc8c09e30ea98122ce98215968b2667dd389c26171c695f174c88199a8188de377c11a2071f85100c11c640226802ed3\",\"tag\":\"d07e7d52ee40bd03df5e2333f51ae692\"}"
      },
      task: {
        type: "single",
        stem: "What is the MOST significant finding in these records?",
        stem_es: "¿Cuál es el hallazgo MÁS importante en estos registros?",
        choices: [
          "The 16-byte authentication tags are too short for AES-256-GCM",
          "The ciphertexts are hex-encoded instead of Base64, which weakens them",
          "The same key and the same all-zero IV are used for every record",
          "The data key has not been rotated for a month, which is the root weakness"
        ],
        answer: 2,
        rationale: [
          "128 bits es el tamaño de tag recomendado (el máximo de GCM); no es el problema.",
          "Hex o Base64 son solo codificaciones del mismo ciphertext; no cambian su seguridad.",
          "Misma clave (kid) y mismo IV en todos los registros: los ciphertexts comparten prefijo y el 1 y el 4 solo difieren en un byte, señal de keystream repetido.",
          "Un mes con la misma DEK no es en sí un fallo; el fallo es repetir el nonce con esa DEK."
        ],
        hint: "Compara el campo iv de las cuatro filas y luego los primeros bytes de ct.",
        explanation: "**Nonce reuse** en AES-GCM: con la misma clave y el mismo IV, el keystream se repite (C₁ ⊕ C₂ = P₁ ⊕ P₂) y la subclave de autenticación puede recuperarse para forjar tags."
      },
      debrief: "<p>Los ciphertexts 1 y 4 son idénticos salvo un byte: sus plaintexts solo difieren en el número de reclamación. Con un keystream repetido, un atacante que conozca o adivine un registro (los JSON tienen estructura fija) lee los demás haciendo XOR, y con dos tags bajo el mismo nonce puede forjar registros que el servicio aceptará. Es un incidente, no solo un bug.</p>"
    },

    /* 3 ------------------------------------------------------------ */
    {
      title: "Remediate the nonce reuse",
      body: "<p>The developers show you the encryption routine. They propose several fixes.</p>",
      artifact: {
        title: "claims-service/src/crypto.js (excerpt)",
        lang: "js",
        content: "const dek = await keyCache.get('claims-dek-2025-11');   // same data key since 2025-11\nconst iv  = Buffer.alloc(12, 0);                         // TODO: randomize?\nconst cipher = crypto.createCipheriv('aes-256-gcm', dek, iv);\ncipher.setAAD(Buffer.from(claim.id));\nconst ct = Buffer.concat([cipher.update(JSON.stringify(claim)), cipher.final()]);"
      },
      task: {
        type: "multi",
        stem: "Which actions BEST remediate the issue?",
        stem_es: "¿Qué acciones corrigen MEJOR el problema?",
        choices: [
          "Generate a unique 96-bit nonce for every encryption and store it with the record",
          "Rotate the data key and re-encrypt the existing records with unique nonces",
          "Keep the static IV and rely on the claim ID that is already passed as AAD",
          "Encrypt the IV with the KMS key before storing it next to the ciphertext",
          "Switch to AES-256-CBC while keeping the same fixed IV",
          "Increase the GCM authentication tag length to 256 bits"
        ],
        answer: [0, 1],
        rationale: [
          "Un nonce único por mensaje (aleatorio de 96 bits dentro de los límites de SP 800-38D, o un contador persistente) elimina la reutilización de keystream.",
          "La clave actual está comprometida a efectos de integridad (la subclave H puede haberse recuperado): hay que rotarla y re-cifrar lo existente.",
          "La AAD se autentica, pero no cambia el keystream: con el mismo IV el XOR de plaintexts sigue filtrándose.",
          "El nonce no necesita ser secreto, solo único; cifrarlo no arregla nada.",
          "CBC con IV fijo también filtra información (mismos prefijos dan mismos bloques) y además pierde la autenticación.",
          "GCM tiene un tag máximo de 128 bits, y la longitud del tag no evita la reutilización del nonce."
        ],
        hint: "Hay que arreglar el código y también lo que ya está cifrado con la clave expuesta.",
        explanation: "Corregir el **nonce** (único por clave) y **rotar la clave** re-cifrando: la AAD no compensa un nonce repetido."
      },
      debrief: "<p>La AAD con el ID de reclamación es buena idea (impide mover ciphertexts entre filas), pero solo si el nonce es único. Con un volumen alto, un contador por clave o la rotación periódica de la DEK mantienen el uso muy por debajo de 2³² mensajes por clave con nonces aleatorios. Si el equipo no puede garantizar la unicidad, AES-GCM-SIV tolera mejor el error.</p>"
    },

    /* 4 ------------------------------------------------------------ */
    {
      title: "Review TLS on the partner API",
      body: "<p>The CISO worries that an adversary could record insurer traffic today and steal the partner API's private key later. You scan two endpoints.</p>",
      artifact: {
        title: "openssl s_client (abridged)",
        lang: "text",
        content: "$ openssl s_client -connect partner-api.brightline.example:443 -tls1_2\n...\nNew, TLSv1.2, Cipher is AES256-GCM-SHA384\nSecure Renegotiation IS supported\n\n$ openssl s_client -connect portal.brightline.example:443\n...\nServer Temp Key: X25519, 253 bits\nNew, TLSv1.3, Cipher is TLS_AES_256_GCM_SHA384"
      },
      task: {
        type: "single",
        stem: "Which statement BEST describes the partner API?",
        stem_es: "¿Qué afirmación describe MEJOR la API de socios?",
        choices: [
          "It is safe, because AES-256-GCM is an authenticated cipher",
          "It lacks integrity, because GCM cannot be used with TLS 1.2",
          "It is safe, because secure renegotiation rotates the session keys",
          "It lacks forward secrecy: the session key is protected by the server's RSA key"
        ],
        answer: 3,
        rationale: [
          "El cifrado del registro es fuerte, pero la clave de sesión se puede recuperar si roban la clave RSA del servidor.",
          "TLS 1.2 admite suites GCM; la integridad del registro no es el problema.",
          "La renegociación segura evita un ataque de inyección concreto; no protege sesiones pasadas.",
          "AES256-GCM-SHA384 es TLS_RSA_WITH_AES_256_GCM_SHA384: intercambio RSA estático, sin clave efímera (no hay Server Temp Key)."
        ],
        hint: "Compara qué línea aparece en el portal y no aparece en la API.",
        explanation: "Sin **ECDHE** (o TLS 1.3) no hay **forward secrecy**: robar la clave del servidor descifra todo lo grabado."
      },
      debrief: "<p>Remedio: TLS 1.3, o en TLS 1.2 solo suites ECDHE, y desactivar las suites <code>TLS_RSA_*</code>. Ojo: el portal sí tiene forward secrecy, pero su ECDHE con X25519 sigue expuesto a harvest-now-decrypt-later frente a un ordenador cuántico; eso lo resuelve el intercambio híbrido del paso siguiente.</p>"
    },

    /* 5 ------------------------------------------------------------ */
    {
      title: "Prioritize the post-quantum migration",
      body: "<p>The board wants a PQC plan. The platform team produced a first CBOM excerpt.</p>",
      artifact: {
        title: "cbom-excerpt.yaml (summary)",
        lang: "yaml",
        content: "- asset: partner-api TLS (internet)\n  key_exchange: RSA (TLS 1.2)\n  data_lifetime: 10y   # payment disputes\n- asset: clinic site-to-site VPN\n  key_exchange: ECDH P-256 (IKEv2)\n  data_lifetime: 25y   # patient billing records\n- asset: release code signing (Windows agent)\n  signature: RSA-3072\n  trust_lifetime: 10y  # installed base in clinics\n- asset: internal session cookies\n  algorithm: HMAC-SHA256\n  data_lifetime: 8h"
      },
      task: {
        type: "order",
        stem: "Place the post-quantum migration activities in the order the architect should perform them.",
        stem_es: "Ordena las actividades de migración post-cuántica en el orden en que debería realizarlas el arquitecto.",
        items: [
          "Complete the cryptographic inventory (CBOM) and assign an owner to each asset",
          "Rank the assets by data lifetime and exposure to harvest-now-decrypt-later",
          "Pilot hybrid ML-KEM key exchange in a test environment and confirm vendor support",
          "Deploy hybrid key exchange on the clinic VPN and the partner API",
          "Migrate the code-signing hierarchy to ML-DSA or SLH-DSA",
          "Keep algorithms configurable and monitor what clients negotiate"
        ],
        hint: "Primero saber qué hay, luego qué urge, luego probar, y el intercambio de claves antes que las firmas.",
        explanation: "Inventario → priorización (Mosca + HNDL) → piloto híbrido → **hybrid key exchange** en lo expuesto y de larga vida → firmas y PKI → **crypto agility** continua."
      },
      debrief: "<p>La VPN (25 años de vida del dato) y la API expuesta a Internet son las prioridades por HNDL. La firma de código va después: no se descifra \"hacia atrás\", pero su ancla de confianza dura diez años en el parque instalado, así que hay que planificarla. Las cookies con HMAC-SHA256 son simétricas y de vida corta: no requieren migración PQC.</p>"
    },

    /* 6 ------------------------------------------------------------ */
    {
      title: "Design envelope encryption for the invoice archive",
      body: "<p>The invoice archive must meet the following requirements before go-live.</p>",
      artifact: {
        title: "invoice-archive-requirements.txt",
        lang: "text",
        content: "REQ-1  Each clinic's invoices must be crypto-shreddable when the clinic leaves\nREQ-2  The master key must never leave the HSM-backed KMS\nREQ-3  An invoice copied under another clinic's prefix must fail to decrypt\nREQ-4  Key administrators must not be able to decrypt invoices\nREQ-5  Every decryption must be logged"
      },
      task: {
        type: "order",
        stem: "Place the steps of the envelope encryption design in the correct order, from setup to reading an invoice.",
        stem_es: "Ordena los pasos del diseño de envelope encryption, desde la configuración hasta la lectura de una factura.",
        items: [
          "Create one KMS key (KEK) per clinic, separating key-admin and key-user permissions",
          "For each new invoice, request a data key (DEK) from that clinic's KMS key",
          "Encrypt the invoice locally with AES-256-GCM, passing the clinic ID as encryption context",
          "Store the ciphertext with the wrapped DEK and erase the plaintext DEK",
          "To read, send the wrapped DEK and the same encryption context to KMS Decrypt"
        ],
        hint: "La KEK existe antes que cualquier DEK; la DEK en claro solo vive en memoria.",
        explanation: "KEK por clínica (REQ-1, REQ-2, REQ-4) → **DEK** por factura → cifrado local con **encryption context** como AAD (REQ-3) → guardar la DEK envuelta → `Decrypt` auditado (REQ-5)."
      },
      debrief: "<p>Cada requisito se cumple con una pieza: la KEK por clínica permite crypto-shredding selectivo; la KEK no sale del HSM; el encryption context hace que una factura movida de prefijo falle al descifrar; separar permisos de administración y de uso en la key policy impide que los administradores descifren; y cada <code>Decrypt</code> queda en el log del KMS.</p>"
    },

    /* 7 ------------------------------------------------------------ */
    {
      title: "Reduce PCI DSS scope for subscription billing",
      body: "<p>The QSA left a preliminary note about the subscription billing platform.</p>",
      artifact: {
        title: "qsa-preliminary-note.txt",
        lang: "text",
        content: "QSA preliminary note - Brightline subscription billing\n- PAN stored in table billing.cards (AES-256; key kept in app.config)\n- 14 systems read billing.cards: CRM, analytics, support portal, batch jobs\n- Business need: monthly recurring charges; agents confirm the last 4 digits\n- Recommendation: reduce the number of system components in scope"
      },
      task: {
        type: "single",
        stem: "Which approach BEST reduces PCI DSS scope while preserving recurring billing?",
        stem_es: "¿Qué enfoque reduce MEJOR el alcance PCI DSS manteniendo los cobros recurrentes?",
        choices: [
          "Store processor vault tokens instead of PANs; agents see only the last 4",
          "Move the AES key from app.config into an environment variable on each server",
          "Hash each PAN with SHA-256 and use the hash to charge the customers",
          "Mask the PAN in the support portal but keep the encrypted card column as is"
        ],
        answer: 0,
        rationale: [
          "Con tokens del vault del procesador, los 14 sistemas dejan de almacenar PAN y pueden salir del CDE si están segmentados; el procesador detokeniza para cobrar.",
          "Mejora poco la gestión de claves y no reduce el alcance: el PAN sigue almacenado y leído por los 14 sistemas.",
          "Un hash no se revierte para cobrar y, sin clave, el espacio de PAN se puede atacar por fuerza bruta.",
          "El masking cambia lo que ven los agentes, pero el PAN cifrado sigue en la tabla y los sistemas siguen en alcance."
        ],
        hint: "La pregunta pide sacar sistemas del alcance, no proteger mejor el PAN que ya guardas.",
        explanation: "**Tokenization** reduce el alcance (los sistemas solo ven tokens); el **masking** cubre la necesidad de mostrar los últimos 4."
      },
      debrief: "<p>La tokenización no elimina PCI DSS: el vault del procesador y cualquier sistema que pueda detokenizar siguen en alcance, y Brightline debe validar la segmentación. Pero pasar de 14 sistemas con PAN a cero es la mayor reducción de riesgo y de coste de auditoría posible. Si la clave siguiera en <code>app.config</code>, además incumpliría los requisitos de gestión de claves (3.6 y 3.7).</p>"
    },

    /* 8 ------------------------------------------------------------ */
    {
      title: "Check the root CA key backup",
      body: "<p>The PKI team shows you the record of last summer's key ceremony for the offline root CA.</p>",
      artifact: {
        title: "ceremony-record-CR-2026-07.txt",
        lang: "text",
        content: "ROOT CA KEY BACKUP - ceremony record CR-2026-07\nScheme ......... Shamir's Secret Sharing\nShares ......... 5 (one smart card per custodian)\nThreshold ...... 3\nCustodians ..... CISO, Head of PKI, IT Ops Lead, Internal Audit, DR Site Manager\nWitnesses ...... 2 (external auditor present, session recorded)"
      },
      task: {
        type: "input",
        stem: "What is the maximum number of shares that can be lost or destroyed while the root CA key remains recoverable?",
        stem_es: "¿Cuántas partes, como máximo, pueden perderse o destruirse sin que la clave de la CA raíz deje de ser recuperable?",
        accept: ["2", "two", "dos", "2 shares", "2 partes", "two shares", "dos partes"],
        normalize: "text",
        placeholder: "Número de partes",
        hint: "Con un esquema M-of-N necesitas M partes de N.",
        explanation: "Con un **3-of-5**, la clave se reconstruye con 3 partes cualesquiera, así que se pueden perder **N − M = 2**. Con 2 partes no se aprende nada de la clave."
      },
      debrief: "<p>El umbral fija el equilibrio: M = 3 impide que dos custodios confabulados reconstruyan la clave, y N − M = 2 tolera bajas o pérdidas. Revisa también que las tarjetas estén en ubicaciones distintas (si tres viajan juntas, el umbral es teórico) y que al reconstruir se haga dentro del HSM y en ceremonia controlada, porque en ese momento la clave vuelve a existir entera.</p>"
    },

    /* 9 ------------------------------------------------------------ */
    {
      title: "Harden code signing in the release pipeline",
      body: "<p>The Windows agent runs on every clinic PC. This is the current release job.</p>",
      artifact: {
        title: ".ci/release.yml (excerpt)",
        lang: "yaml",
        content: "release:\n  steps:\n    - run: msbuild Agent.sln /p:Configuration=Release\n    - run: signtool sign /f certs/codesign.pfx /p %PFX_PASSWORD% /fd SHA256 out\\agent-setup.exe\n    - run: certutil -hashfile out\\agent-setup.exe MD5 > out\\agent-setup.md5\n    - run: publish out\\agent-setup.exe out\\agent-setup.md5 https://downloads.brightline.example/"
      },
      task: {
        type: "multi",
        stem: "Which changes BEST improve the integrity and provenance of the agent releases?",
        stem_es: "¿Qué cambios mejoran MÁS la integridad y la procedencia de las versiones del agente?",
        choices: [
          "Move the signing key into an HSM or managed signing service and remove the PFX from the repository",
          "Add an RFC 3161 timestamp to every signature",
          "Generate signed build provenance and verify signature and provenance before installation",
          "Replace the MD5 file with a CRC32 checksum for faster verification",
          "Allow unsigned hotfix builds when a release is urgent",
          "Rename the PFX file so that attackers cannot find it in the repository"
        ],
        answer: [0, 1, 2],
        rationale: [
          "Una clave en un PFX dentro del repositorio la puede robar cualquiera con acceso; las CA exigen además que las claves de code signing vivan en hardware.",
          "Con timestamp (/tr y /td en signtool) la firma sigue siendo válida cuando el certificado caduque y se puede acotar el impacto de una revocación.",
          "La provenance firmada liga el binario al commit y al build oficial, y verificarla antes de instalar detecta un build manipulado aunque vaya firmado.",
          "CRC32 ni siquiera es criptográfico; y un checksum publicado en la misma web no protege si el atacante controla la web.",
          "Las excepciones \"urgentes\" son justo la vía que aprovecha un atacante de la cadena de suministro.",
          "Ocultar el archivo es security through obscurity: la clave sigue expuesta."
        ],
        hint: "Piensa en tres preguntas: quién firma (y dónde está su clave), si la firma sobrevive a la caducidad, y cómo se construyó el binario.",
        explanation: "**Code signing** con clave en **HSM**, **timestamping** RFC 3161 y **software provenance** verificada antes de instalar."
      },
      debrief: "<p>Recuerda SolarWinds: el binario malicioso salió firmado porque el ataque ocurrió durante el build. Por eso la firma prueba quién publica, pero hace falta provenance (SLSA) para probar cómo se construyó. Una alternativa moderna a gestionar la clave es la firma keyless con Sigstore, ligada a la identidad del pipeline de CI.</p>"
    },

    /* 10 ----------------------------------------------------------- */
    {
      title: "Stop the adversary-in-the-middle phishing campaign",
      body: "<p>An executive reports that she entered her password on a page that looked like the corporate sign-in and approved the push notification. These are her sign-in events.</p>",
      artifact: {
        title: "signin-events.log",
        lang: "text",
        content: "2026-11-28T08:02:11Z user=dmartin@brightline.example app=Office365 ip=203.0.113.45 mfa=push(approved) result=success ua=Chrome/131 Windows\n2026-11-28T08:02:19Z user=dmartin@brightline.example app=Office365 ip=198.51.100.23 mfa=none(existing session cookie) result=success ua=python-requests/2.31\n2026-11-28T08:05:47Z user=dmartin@brightline.example action=New-InboxRule name=\".\" forwardTo=external"
      },
      task: {
        type: "single",
        stem: "Which control would BEST prevent this attack pattern?",
        stem_es: "¿Qué control evitaría MEJOR este patrón de ataque?",
        choices: [
          "Enforce number matching on all push notifications",
          "Block sign-ins that use python-requests user agents",
          "Require phishing-resistant FIDO2 passkeys or security keys",
          "Shorten the session cookie lifetime to one hour"
        ],
        answer: 2,
        rationale: [
          "El number matching frena la MFA fatigue, pero aquí la usuaria aprobó de buena fe una sesión real que el proxy estaba retransmitiendo.",
          "El user agent lo controla el atacante y lo cambia en segundos.",
          "La firma FIDO2 cubre el origin y el RP ID: en el dominio del proxy no existe credencial válida, así que no hay nada que retransmitir.",
          "Reduce la ventana de uso de la cookie robada, pero el atacante la usó a los 8 segundos."
        ],
        hint: "El atacante no adivinó nada: retransmitió en tiempo real lo que la usuaria hizo.",
        explanation: "Contra un **AitM** que retransmite contraseña y push, solo la **phishing-resistant MFA** (FIDO2/WebAuthn, passkeys) rompe el ataque gracias al **origin binding**."
      },
      debrief: "<p>El patrón es típico: inicio de sesión aparentemente legítimo (en realidad desde el proxy del atacante), reutilización de la cookie desde otra IP y regla de reenvío del buzón para fraude BEC. Además del despliegue de passkeys, revoca las sesiones de la usuaria, elimina la regla y revisa qué se reenvió. El acceso condicional por dispositivo gestionado ayuda, pero es un complemento.</p>"
    },

    /* 11 ----------------------------------------------------------- */
    {
      title: "Decommission the leased storage array",
      body: "<p>A change ticket asks you to approve the decommissioning of SAN-02.</p>",
      artifact: {
        title: "CHG-48211 Decommission SAN-02 (leased)",
        lang: "text",
        content: "Drives ........ 48 x 3.84 TB SSD, TCG Opal self-encrypting drives, healthy\n                3 x failed drives (do not power on)\nLease ......... healthy drives must be returned to the lessor within 10 days\nClause 7.4 .... \"keep your drive\": failed drives may be retained for a fee\nData .......... PHI and cardholder data"
      },
      task: {
        type: "single",
        stem: "Which approach BEST sanitizes the media while meeting the lease terms?",
        stem_es: "¿Qué enfoque sanitiza MEJOR los soportes cumpliendo las condiciones del alquiler?",
        choices: [
          "Crypto-erase and certify the 48 SEDs; keep and shred the 3 failed drives",
          "Quick-format all 51 drives and return them to the lessor",
          "Degauss all 51 drives before shipping them back to the lessor",
          "Overwrite the 48 healthy drives three times and send the failed ones back for warranty"
        ],
        answer: 0,
        rationale: [
          "El cryptographic erase (Purge en SP 800-88) regenera la clave de medio de cada SED en segundos, vale para devolverlos y se documenta con certificado; los discos que no arrancan no se pueden borrar, así que se retienen (cláusula 7.4) y se destruyen.",
          "Formatear no sanitiza: los datos siguen recuperables.",
          "Desmagnetizar no afecta a los SSD y devolvería datos legibles.",
          "Sobrescribir un SSD no garantiza alcanzar las celdas de reserva (wear leveling) y devolver los discos fallidos entrega PHI y datos de tarjeta legibles en laboratorio."
        ],
        hint: "Hay dos grupos de discos con dos soluciones distintas.",
        explanation: "**Cryptographic erase** (Purge) para los SED que se devuelven y **Destroy** para lo que no se puede borrar, con verificación y certificado."
      },
      debrief: "<p>Antes de ejecutar, confirma con legal que no hay retenciones (legal hold) sobre esos datos. Registra en el certificado de sanitización número de serie, técnica, nivel (Purge o Destroy), fecha, responsable y verificación. El crypto erase solo es fiable si los discos cifraron todo desde el primer día y la clave de medio no existe en ningún otro sitio.</p>"
    },

    /* 12 ----------------------------------------------------------- */
    {
      title: "Map techniques to the remaining findings",
      body: "<p>Six findings remain open in the review. Assign the technique that best addresses each one.</p>",
      task: {
        type: "match",
        stem: "Match each finding with the MOST appropriate technique.",
        stem_es: "Relaciona cada hallazgo con la técnica MÁS apropiada.",
        pairs: [
          ["Insurer systems must authenticate to the API without shared secrets", "Mutual TLS with client certificates"],
          ["Analysts must link visits by patient without seeing names, and legal may re-identify", "Pseudonymization"],
          ["Publish clinic statistics that cannot be traced back to any individual", "Anonymization"],
          ["An encrypted claim copied into another row must fail to decrypt", "AEAD with the record ID as associated data"],
          ["Database administrators must not read diagnosis codes", "Field-level encryption"],
          ["A refund approver must not be able to deny the approval later", "Digital signature with a trusted timestamp"]
        ],
        extra: ["Obfuscation"],
        hint: "Fíjate en el verbo clave de cada hallazgo: autenticar, enlazar, publicar, impedir el intercambio, ocultar al DBA, no poder negar.",
        explanation: "**mTLS** autentica sin secretos compartidos; **pseudonymization** permite enlazar y reidentificar; **anonymization** lo impide; la **AAD** liga el ciphertext a su fila; el **field-level encryption** protege frente al DBA; la **firma digital** con timestamp da **non-repudiation**. La ofuscación no resuelve ninguno."
      },
      debrief: "<p>Fíjate en la pareja seudonimizar/anonimizar: la diferencia es si se puede reidentificar. Y en la firma frente al HMAC: un HMAC lo podrían haber generado las dos partes, así que no da no repudio. Con esto la revisión queda lista para presentarla al comité.</p>"
    }
  ],
  takeaways: [
    "Elige el algoritmo por la restricción: AES-GCM con AES-NI, Ascon-AEAD128 o ChaCha20-Poly1305 sin hardware, Argon2id para contraseñas.",
    "En AES-GCM el nonce debe ser único por clave: un IV fijo rompe confidencialidad e integridad. Corrige el código, rota la clave y re-cifra.",
    "Sin ECDHE (suites TLS_RSA_*) no hay forward secrecy: robar la clave del servidor descifra todo lo grabado.",
    "PQC: inventario (CBOM) → prioridad por vida del dato y exposición → piloto híbrido → intercambio híbrido → firmas → agilidad.",
    "Envelope encryption: KEK por cliente en el KMS, DEK por objeto y encryption context como AAD; rotar la KEK no re-cifra datos.",
    "La tokenización reduce el alcance PCI DSS; el masking solo cambia lo que se muestra; un hash del PAN no permite cobrar.",
    "Cryptographic erase (Purge) para SED que se devuelven; lo que no se puede borrar se destruye, y todo se certifica.",
    "Firma de código con clave en HSM, timestamp RFC 3161 y provenance verificada; MD5 o CRC32 no prueban nada.",
    "Contra el phishing AitM, solo la MFA resistente al phishing (FIDO2/passkeys) corta la cadena."
  ],
  theory: [
    { label: "Semana 10 — AEAD y nonce reuse", href: "../../semana-10-eng-crypto/teoria.html#aead" },
    { label: "Semana 10 — Forward secrecy", href: "../../semana-10-eng-crypto/teoria.html#forward-secrecy" },
    { label: "Semana 10 — Post-quantum cryptography", href: "../../semana-10-eng-crypto/teoria.html#pqc" },
    { label: "Semana 10 — Envelope encryption", href: "../../semana-10-eng-crypto/teoria.html#envelope" },
    { label: "Semana 10 — Key splitting (Shamir)", href: "../../semana-10-eng-crypto/teoria.html#key-splitting" },
    { label: "Semana 10 — Tokenization", href: "../../semana-10-eng-crypto/teoria.html#tokenizacion" },
    { label: "Semana 10 — Data sanitization", href: "../../semana-10-eng-crypto/teoria.html#sanitizacion" },
    { label: "Semana 10 — Software provenance y code signing", href: "../../semana-10-eng-crypto/teoria.html#provenance" },
    { label: "Semana 10 — Passwordless (FIDO2)", href: "../../semana-10-eng-crypto/teoria.html#passwordless" },
    { label: "Semana 01 — Fundamentos de criptografía y PKI", href: "../../semana-01-fundamentos/teoria-cripto-pki.html" }
  ]
});
