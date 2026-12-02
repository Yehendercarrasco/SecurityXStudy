// scripts/banks/w10.mjs — Semana 10: Advanced cryptography (3.7) + Cryptographic use cases and techniques (3.8)
const T = "semana-10-eng-crypto/teoria.html#";

export default [
  /* ------------------------------------------------------------------ 3.7 */
  {
    id: "3.7-01",
    obj: "3.7",
    type: "single",
    diff: 2,
    stem: "A defense contractor shares engineering designs with a partner over a site-to-site VPN that uses IKEv2 with ECDH (group 20) and AES-256-GCM. The designs must remain confidential for at least 25 years, and threat intelligence indicates that a nation-state actor is capturing the encrypted traffic. Which of the following should the security architect prioritize?",
    stem_es: "Un contratista de defensa comparte diseños de ingeniería con un socio mediante una VPN site-to-site con IKEv2, ECDH (grupo 20) y AES-256-GCM. Los diseños deben seguir siendo confidenciales al menos 25 años y la inteligencia de amenazas indica que un actor estatal está capturando el tráfico cifrado. ¿Qué debería priorizar el arquitecto de seguridad?",
    choices: [
      "Shorten the IKE SA lifetime so that ECDH keys are renegotiated every hour",
      "Add an ML-KEM key exchange to IKEv2 in hybrid mode with ECDH",
      "Replace the gateways' RSA certificates with ML-DSA certificates",
      "Move from ECDH group 20 (P-384) to group 21 (P-521)"
    ],
    answer: 1,
    rationale: [
      "Renegociar más a menudo no cambia el problema: cada intercambio ECDH grabado sigue siendo vulnerable a Shor; solo habrá más claves que romper con el mismo ataque.",
      "El intercambio híbrido (ECDH + ML-KEM, mediante los intercambios adicionales de IKEv2 de RFC 9370) hace que la clave de sesión dependa también de un KEM post-cuántico: lo que se graba hoy no podrá descifrarse con un ordenador cuántico.",
      "Las firmas solo autentican a los gateways. Cambiarlas no protege la confidencialidad del tráfico ya grabado, que depende del intercambio de claves; las firmas pueden migrarse después.",
      "Shor resuelve el logaritmo discreto en curvas de cualquier tamaño práctico: pasar a P-521 apenas retrasa el ataque."
    ],
    explanation: "Es un caso de **harvest now, decrypt later**: lo urgente es proteger el **key establishment** de los canales con datos de vida larga mediante un **hybrid PQC key exchange** (ML-KEM). AES-256 no es el punto débil (Grover solo lo debilita). Pistas del enunciado: *confidential for at least 25 years* + *capturing the encrypted traffic*.",
    ref: T + "hndl",
    tags: ["pqc", "hndl", "ml-kem", "vpn"]
  },
  {
    id: "3.7-02",
    obj: "3.7",
    type: "single",
    diff: 1,
    stem: "A security analyst is preparing an executive briefing on how a large-scale quantum computer would affect the organization's current cryptography. Which of the following statements is MOST accurate?",
    stem_es: "Un analista prepara una sesión para la dirección sobre cómo afectaría un ordenador cuántico a gran escala a la criptografía actual de la organización. ¿Qué afirmación es la MÁS precisa?",
    choices: [
      "AES-256 and SHA-384 would be broken, while RSA-4096 would remain secure",
      "Only RSA would be affected, because elliptic curves resist quantum attacks",
      "RSA, Diffie-Hellman, and ECC would be broken, while AES-256 would remain secure",
      "Every current algorithm would be broken, so only quantum key distribution would remain"
    ],
    answer: 2,
    rationale: [
      "Es justo al revés: Shor rompe RSA de cualquier tamaño, mientras que Grover solo reduce a la mitad el margen de AES-256 y SHA-384, que siguen siendo seguros.",
      "Shor resuelve también el logaritmo discreto sobre curvas elípticas: ECDH, ECDSA y EdDSA caen igual que RSA.",
      "Shor factoriza y resuelve logaritmos discretos (RSA, DH, ECC); Grover solo debilita la simétrica, así que AES-256 mantiene un margen de unos 128 bits.",
      "La simétrica y los hashes sobreviven, y la respuesta estándar es la criptografía post-cuántica en software, no depender de QKD."
    ],
    explanation: "Regla para el examen: **Shor** rompe la criptografía de clave pública basada en factorización y logaritmo discreto; **Grover** solo debilita la simétrica, que se compensa con **AES-256**. Pista del enunciado: *MOST accurate* obliga a distinguir qué se rompe y qué solo se debilita.",
    ref: T + "shor-grover",
    tags: ["pqc", "shor", "grover"]
  },
  {
    id: "3.7-03",
    obj: "3.7",
    type: "multi",
    diff: 2,
    stem: "A software vendor must prepare its products for the transition to post-quantum algorithms while minimizing rework when standards and recommendations change again. Which of the following actions BEST support this goal?",
    stem_es: "Un fabricante de software debe preparar sus productos para la transición a algoritmos post-cuánticos minimizando el retrabajo cuando cambien de nuevo los estándares y recomendaciones. ¿Qué acciones apoyan MEJOR este objetivo?",
    choices: [
      "Create a cryptographic inventory (CBOM) of the algorithms, keys, and libraries in each product",
      "Hard-code ML-KEM-768 in every product to replace the current key exchange immediately",
      "Move cryptographic operations behind an abstraction layer with algorithms chosen by configuration",
      "Double all RSA key lengths to delay the need for migration",
      "Stop using TLS until NIST finalizes every post-quantum standard",
      "Encrypt the source code repositories with AES-256"
    ],
    answer: [0, 2],
    rationale: [
      "Sin inventario no hay plan: la CBOM dice dónde hay criptografía vulnerable, qué depende de terceros y qué priorizar.",
      "Fijar un algoritmo en el código es lo contrario de la agilidad: la próxima transición volvería a exigir cambiar código, y sustituir sin modo híbrido rompe la compatibilidad.",
      "Una capa de abstracción con algoritmos por configuración es la esencia de la crypto agility: cambiar de algoritmo pasa a ser un cambio de configuración.",
      "Más bits no protegen frente a Shor; solo aumentan el coste de rendimiento.",
      "Dejar de cifrar expone los datos hoy; los estándares principales (FIPS 203, 204 y 205) ya están publicados.",
      "Cifrar el repositorio protege el código fuente, pero no tiene relación con la preparación criptográfica de los productos."
    ],
    explanation: "Preparación PQC = **cryptographic inventory (CBOM)** + **crypto agility** (*abstraction layer*, *configurable algorithms*). Pistas del enunciado: *minimizing rework* y *when standards change again* apuntan a agilidad, no a cambiar un algoritmo por otro de forma rígida.",
    ref: T + "crypto-agility",
    tags: ["pqc", "crypto-agility", "cbom"]
  },
  {
    id: "3.7-04",
    obj: "3.7",
    type: "single",
    diff: 3,
    stem: "After the X25519MLKEM768 group is enabled on an internet-facing load balancer, a few enterprise customers report that TLS connections time out, while all other clients connect normally. Packet captures show that the affected clients send a ClientHello of about 1.8 KB split across two TCP segments, and the connections stall after the first segment crosses the customers' legacy security appliances. Which of the following is the MOST likely cause?",
    stem_es: "Tras habilitar el grupo X25519MLKEM768 en un balanceador expuesto a Internet, algunos clientes empresariales informan de que las conexiones TLS agotan el tiempo, mientras el resto conecta con normalidad. Las capturas muestran que los clientes afectados envían un ClientHello de unos 1,8 KB repartido en dos segmentos TCP y que la conexión se detiene después de que el primer segmento atraviesa sus appliances de seguridad antiguos. ¿Cuál es la causa MÁS probable?",
    choices: [
      "ML-KEM needs far more CPU than X25519, so the load balancer drops the handshakes",
      "The affected clients do not support TLS 1.3, so negotiation fails before key exchange",
      "The load balancer must first replace its certificate with an ML-DSA certificate",
      "Legacy middleboxes mishandle the larger ClientHello split across two packets"
    ],
    answer: 3,
    rationale: [
      "ML-KEM es rápido (del orden de X25519 en CPU) y el resto de clientes conecta bien: el problema no está en el balanceador.",
      "Si no soportaran TLS 1.3 no enviarían el key share híbrido; las capturas muestran que sí lo envían.",
      "El intercambio híbrido funciona con certificados clásicos: el KEM y la firma del certificado son independientes.",
      "La clave de ML-KEM-768 (1184 B) hace que el ClientHello no quepa en un paquete; middleboxes que asumían lo contrario fallan (protocol ossification). Se corrige actualizando esos equipos."
    ],
    explanation: "El coste práctico de PQC frente a ECC son **los bytes**, no la CPU: el key share de X25519MLKEM768 ocupa 1216 bytes. Pistas del enunciado: *only a few customers*, *ClientHello split across two TCP segments*, *legacy security appliances* → **protocol ossification** de middleboxes.",
    ref: T + "pqc-vs-ecc",
    tags: ["pqc", "ml-kem", "tls", "troubleshooting"]
  },
  {
    id: "3.7-05",
    obj: "3.7",
    type: "single",
    diff: 1,
    stem: "A web application stored user passwords as unsalted SHA-256 hashes, and its database was recently stolen. The security team must change the storage scheme so that offline cracking of any future breach is as expensive as possible. Which of the following is the BEST choice?",
    stem_es: "Una aplicación web guardaba las contraseñas como hashes SHA-256 sin sal y su base de datos fue robada. El equipo debe cambiar el esquema para que el crackeo offline de una futura brecha sea lo más costoso posible. ¿Cuál es la MEJOR opción?",
    choices: [
      "Argon2id with a unique salt per user and a tuned memory cost",
      "AES-256-GCM encryption with the key stored on the application server",
      "SHA-512 with a single salt value that is shared by all users",
      "Base64 encoding of the existing hashes before they are stored"
    ],
    answer: 0,
    rationale: [
      "Argon2id es memory-hard: cada intento cuesta tiempo y memoria, lo que frena GPU y ASIC; la sal única evita rainbow tables y que contraseñas iguales coincidan.",
      "Cifrar es reversible: quien robe la base de datos y la clave del servidor de aplicaciones obtiene todas las contraseñas a la vez.",
      "SHA-512 es rapidísimo en GPU y una sal común permite atacar a todos los usuarios con el mismo cálculo.",
      "Base64 es una codificación, no protege nada: se revierte sin clave."
    ],
    explanation: "Contraseñas → **key stretching** con sal única: **Argon2id** (o bcrypt/scrypt; PBKDF2 si se exige FIPS). Pista del enunciado: *offline cracking ... as expensive as possible* = encarecer cada intento.",
    ref: T + "key-stretching",
    tags: ["key-stretching", "argon2", "passwords"]
  },
  {
    id: "3.7-06",
    obj: "3.7",
    type: "single",
    diff: 2,
    stem: "A certificate authority must back up its offline root CA private key. Policy states that no two employees acting together can recover the key, but recovery must still be possible if up to two of the five designated custodians are unavailable. Which of the following BEST meets these requirements?",
    stem_es: "Una autoridad de certificación debe hacer copia de seguridad de la clave privada de su CA raíz offline. La política dice que dos empleados juntos no pueden recuperarla, pero que la recuperación debe seguir siendo posible aunque falten hasta dos de los cinco custodios designados. ¿Qué opción cumple MEJOR estos requisitos?",
    choices: [
      "Split the key into five XOR components that must all be combined",
      "Escrow a complete copy of the key with a trusted third-party provider",
      "Keep the key in two HSMs that require dual control to export it",
      "Use Shamir's Secret Sharing with a threshold of three of five shares"
    ],
    answer: 3,
    rationale: [
      "Cinco componentes XOR son un 5-of-5: si falta un solo custodio, la clave es irrecuperable; no tolera las dos ausencias.",
      "El escrow entrega una copia completa a un tercero, que podría usarla solo: incumple el principio de que nadie la recupere en solitario.",
      "El control dual exige dos personas: justo lo que la política prohíbe (dos empleados juntos no deben poder recuperarla).",
      "Con umbral M = 3 y N = 5, dos custodios no bastan (M−1 partes no revelan nada) y se pueden perder dos partes sin perder la clave."
    ],
    explanation: "**Key splitting M-of-N** con **Shamir's Secret Sharing**: M fija cuántos deben coincidir (confidencialidad) y N − M cuántos pueden faltar (disponibilidad). Pistas del enunciado: *no two employees* → M = 3; *two of the five unavailable* → N = 5.",
    ref: T + "key-splitting",
    tags: ["key-splitting", "shamir", "pki"]
  },
  {
    id: "3.7-07",
    obj: "3.7",
    type: "single",
    diff: 2,
    stem: "A retailer wants a cloud analytics provider to compute aggregated purchase statistics on customer data. The contract prohibits the provider from ever accessing the data in plaintext, including during processing, and the retailer does not want to rely on trust in the provider's hardware. Batch jobs that take several hours are acceptable. Which of the following BEST meets these requirements?",
    stem_es: "Un minorista quiere que un proveedor de analítica en la nube calcule estadísticas agregadas de compras sobre datos de clientes. El contrato prohíbe que el proveedor acceda nunca a los datos en claro, ni siquiera durante el procesamiento, y el minorista no quiere depender de confiar en el hardware del proveedor. Se aceptan trabajos por lotes de varias horas. ¿Qué opción cumple MEJOR estos requisitos?",
    choices: [
      "Tokenize the customer identifiers before uploading the data set",
      "Run the analytics in confidential VMs with remote attestation",
      "Encrypt the data homomorphically so the provider computes on ciphertext",
      "Encrypt the data with AES-256 and share the key with the provider under an NDA"
    ],
    answer: 2,
    rationale: [
      "Tokenizar los identificadores deja los importes y demás datos en claro para el proveedor.",
      "El confidential computing protege el dato en uso, pero se basa en confiar en el hardware del proveedor (el TEE), justo lo que el minorista quiere evitar.",
      "Con cifrado homomórfico el proveedor calcula sobre ciphertexts y nunca ve el plaintext; su gran coste (rendimiento) encaja con lotes de varias horas.",
      "Si el proveedor tiene la clave, puede descifrar: un NDA es un control contractual, no técnico."
    ],
    explanation: "**Homomorphic encryption** = calcular sobre datos cifrados sin confiar en el procesador; su pega es el **performance overhead**. Pistas del enunciado: *never ... in plaintext, including during processing*, *not rely on the provider's hardware* (descarta el TEE) y *several hours are acceptable*.",
    ref: T + "homomorphic",
    tags: ["homomorphic", "data-in-use", "cloud"]
  },
  {
    id: "3.7-08",
    obj: "3.7",
    type: "single",
    diff: 2,
    stem: "Four regional hospitals want to calculate the average readmission rate for a rare condition across all of their patients. Each hospital is prohibited from disclosing patient-level data to the others or to any third party, and no trusted intermediary is available. Which of the following BEST meets this requirement?",
    stem_es: "Cuatro hospitales regionales quieren calcular la tasa media de reingresos de una enfermedad rara sobre todos sus pacientes. Cada hospital tiene prohibido revelar datos a nivel de paciente a los demás o a terceros, y no hay ningún intermediario de confianza. ¿Qué opción cumple MEJOR este requisito?",
    choices: [
      "Secure multiparty computation",
      "Homomorphic encryption with a single key held by one of the hospitals",
      "Pseudonymization of patient identifiers before the records are shared",
      "Envelope encryption of each data set with a shared KMS key"
    ],
    answer: 0,
    rationale: [
      "SMPC permite que varias partes calculen juntas una función (la media) sin revelarse sus entradas: solo se conoce el resultado.",
      "El hospital que tuviera la clave podría descifrar los datos de los demás: se necesitaría un tercero de confianza que no existe.",
      "La seudonimización sigue compartiendo registros a nivel de paciente, que es justo lo prohibido.",
      "Quien descifre para calcular verá los datos de todos; el cifrado de sobre protege el almacenamiento, no el cálculo conjunto."
    ],
    explanation: "Varias partes + cálculo conjunto + nadie ve los datos de nadie = **secure multiparty computation**. Pistas del enunciado: *across all of their patients*, *prohibited from disclosing ... to the others*, *no trusted intermediary*.",
    ref: T + "smpc",
    tags: ["smpc", "privacy", "healthcare"]
  },
  {
    id: "3.7-09",
    obj: "3.7",
    type: "single",
    diff: 2,
    stem: "An attacker stole the private key of a web server's certificate and is believed to have recorded the site's HTTPS traffic for months. A scan of the server returns the following:<pre>New, TLSv1.2, Cipher is AES256-GCM-SHA384\nSecure Renegotiation IS supported</pre>Which of the following BEST describes the impact and the long-term remediation?",
    stem_es: "Un atacante robó la clave privada del certificado de un servidor web y se cree que lleva meses grabando su tráfico HTTPS. Un escaneo del servidor devuelve la salida mostrada. ¿Qué opción describe MEJOR el impacto y la remediación a largo plazo?",
    choices: [
      "Recorded sessions are safe because AES-256-GCM protects them; only rotate the certificate",
      "Recorded sessions are exposed; rotate the key and require ECDHE or TLS 1.3",
      "Recorded sessions are exposed; increase the RSA key size to 4096 bits",
      "Recorded sessions are safe because secure renegotiation protects past keys"
    ],
    answer: 1,
    rationale: [
      "AES-256-GCM cifra el tráfico, pero la clave de sesión se transportó cifrada con la clave RSA robada: el atacante puede recuperarla.",
      "La suite usa intercambio RSA estático (no aparece Server Temp Key): sin forward secrecy, todo lo grabado se descifra. Tras rotar la clave, ECDHE o TLS 1.3 evitan que vuelva a ocurrir.",
      "Una clave RSA más larga no aporta forward secrecy: si vuelve a filtrarse, las sesiones grabadas volverán a quedar expuestas.",
      "La renegociación segura evita ataques de inyección en la renegociación; no protege las claves de sesiones pasadas."
    ],
    explanation: "`AES256-GCM-SHA384` en OpenSSL es `TLS_RSA_WITH_AES_256_GCM_SHA384`: **RSA key exchange**, sin **forward secrecy**. Remedio: intercambio **ephemeral** (ECDHE) o TLS 1.3, que lo exige. Pistas del enunciado: *stole the private key* + *recorded ... for months*.",
    ref: T + "forward-secrecy",
    tags: ["forward-secrecy", "tls", "ecdhe"]
  },
  {
    id: "3.7-10",
    obj: "3.7",
    type: "multi",
    diff: 3,
    stem: "A code review of a payment microservice finds the following code, which has encrypted every record under the same key for one year:<pre>const iv = Buffer.alloc(12, 0);   // same IV for every record\nconst c = crypto.createCipheriv('aes-256-gcm', key, iv);</pre>Which of the following are the MOST likely consequences?",
    stem_es: "Una revisión de código de un microservicio de pagos encuentra el fragmento mostrado, que lleva un año cifrando todos los registros con la misma clave. ¿Cuáles son las consecuencias MÁS probables?",
    choices: [
      "An attacker who knows one plaintext can recover others encrypted under the same key",
      "An attacker can forge ciphertexts that carry valid authentication tags",
      "The AES-256 key can be recovered directly from a single ciphertext",
      "Only the associated data is exposed while the payloads stay confidential",
      "The service can no longer decrypt the records it encrypted",
      "Throughput degrades because GCM must recompute the key schedule"
    ],
    answer: [0, 1],
    rationale: [
      "Con la misma clave y el mismo nonce el keystream de CTR se repite: C1 ⊕ C2 = P1 ⊕ P2, así que conocer un plaintext revela los demás.",
      "Con dos tags bajo el mismo nonce se puede despejar la subclave H de GHASH (ataque de Joux) y forjar mensajes que el receptor acepta.",
      "La clave AES no se obtiene del ciphertext; lo que se pierde es el keystream y la subclave de autenticación H.",
      "La associated data viaja en claro siempre; el problema afecta precisamente al payload cifrado.",
      "El servicio sigue descifrando sin problema: el nonce repetido no rompe la operación, rompe la seguridad.",
      "El nonce fijo no tiene impacto en el rendimiento."
    ],
    explanation: "**Nonce reuse** en un AEAD tipo GCM = pérdida de **confidentiality** (XOR de plaintexts) y de **integrity** (**forgery**). Remedio: nonce único por mensaje (contador o aleatorio de 96 bits dentro de los límites de SP 800-38D), **rotar la clave** y re-cifrar. Pista del enunciado: *same IV for every record*.",
    ref: T + "aead",
    tags: ["aead", "gcm", "nonce-reuse", "code-review"]
  },
  {
    id: "3.7-11",
    obj: "3.7",
    type: "order",
    diff: 2,
    stem: "A developer is implementing envelope encryption with a cloud KMS for documents stored in object storage. Place the steps for encrypting a new document in the correct order.",
    stem_es: "Un desarrollador implementa envelope encryption con un KMS en la nube para documentos guardados en almacenamiento de objetos. Ordena los pasos para cifrar un documento nuevo.",
    items: [
      "Call GenerateDataKey for the tenant's KMS key",
      "Receive the plaintext data key and its wrapped copy",
      "Encrypt the document locally with AES-256-GCM using the data key",
      "Erase the plaintext data key from memory",
      "Store the ciphertext together with the wrapped data key"
    ],
    explanation: "En **envelope encryption** el KMS genera la **DEK** y la devuelve en claro y envuelta por la **KEK**, que nunca sale del HSM. La app cifra en local (rápido y sin el límite de 4 KB de `Encrypt`), borra la DEK en claro y guarda la DEK envuelta junto al ciphertext para poder pedir `Decrypt` más tarde. Rotar la KEK no obliga a re-cifrar los documentos.",
    ref: T + "envelope",
    tags: ["envelope-encryption", "kms", "dek-kek"]
  },
  {
    id: "3.7-12",
    obj: "3.7",
    type: "single",
    diff: 2,
    stem: "A company exposes an API that partner systems call over the internet. The security architect must ensure that only approved partner systems can connect, without relying on shared secrets that could be copied into logs or code repositories. Which of the following BEST meets this requirement?",
    stem_es: "Una empresa expone una API a la que llaman sistemas de socios por Internet. El arquitecto debe garantizar que solo puedan conectarse los sistemas de socios aprobados, sin depender de secretos compartidos que puedan acabar copiados en logs o repositorios de código. ¿Qué opción cumple MEJOR este requisito?",
    choices: [
      "Issue each partner a long random API key that must be sent in an HTTP header",
      "Restrict access with an allow list of the partners' egress IP addresses",
      "Require mutual TLS with client certificates issued by a private partner CA",
      "Enforce TLS 1.3 and HSTS on the public API endpoint"
    ],
    answer: 2,
    rationale: [
      "Una API key es un bearer secret: viaja en cada petición, acaba en logs y repositorios, y quien la copia la usa.",
      "Una IP no identifica al sistema: cambia, se comparte tras NAT o proxies y no prueba posesión de nada.",
      "Con mTLS cada socio demuestra poseer su clave privada (CertificateVerify) y el servidor valida la cadena contra su propia CA de socios: no hay secreto que copiar.",
      "TLS 1.3 con HSTS autentica al servidor ante el cliente, pero no al cliente ante el servidor."
    ],
    explanation: "**Mutual authentication** sin secretos compartidos → **mTLS** con certificados de cliente de una **CA privada** (no del root store público). Pistas del enunciado: *only approved partner systems* + *without relying on shared secrets*.",
    ref: T + "mtls",
    tags: ["mtls", "api", "certificates"]
  },
  {
    id: "3.7-13",
    obj: "3.7",
    type: "single",
    diff: 2,
    stem: "After TLS is enabled on all internal microservices, an older virtualization cluster shows high CPU usage. The physical hosts support AES-NI, but the guest operating systems do not see the AES-NI CPU flag. Management proposes disabling TLS for internal traffic. Which of the following is the BEST recommendation?",
    stem_es: "Tras habilitar TLS en todos los microservicios internos, un clúster de virtualización antiguo muestra un uso alto de CPU. Los hosts físicos soportan AES-NI, pero los sistemas invitados no ven el flag de CPU AES-NI. La dirección propone desactivar TLS en el tráfico interno. ¿Cuál es la MEJOR recomendación?",
    choices: [
      "Disable internal TLS and rely on network segmentation instead",
      "Switch the cipher suites to 3DES, which needs fewer CPU cycles",
      "Replace AES-GCM with AES-CBC and HMAC to reduce the overhead",
      "Expose the hosts' AES-NI instruction set to the guest VMs"
    ],
    answer: 3,
    rationale: [
      "Quitar el cifrado deja el tráfico este-oeste expuesto: la respuesta correcta a un problema de rendimiento es acelerar, no eliminar el control.",
      "3DES está obsoleto y además es mucho más lento que AES por software.",
      "CBC + HMAC no es más rápido (dos pasadas) y pierde las ventajas de un AEAD.",
      "Si las VM ven AES-NI (y PCLMULQDQ), AES-GCM se ejecuta en hardware: en este equipo la diferencia medida es de unas 16 veces."
    ],
    explanation: "**Performance vs. security**: ante coste de CPU, la respuesta del examen es la **hardware acceleration** (AES-NI, offload), no rebajar la seguridad. Pistas del enunciado: *hosts support AES-NI* + *guests do not see the flag*.",
    ref: T + "hardware-acceleration",
    tags: ["hardware-acceleration", "aes-ni", "performance"]
  },

  /* ------------------------------------------------------------------ 3.8 */
  {
    id: "3.8-01",
    obj: "3.8",
    type: "single",
    diff: 2,
    stem: "A healthcare SaaS provider stores national ID numbers in a SQL database that already uses transparent data encryption (TDE). An audit finding states that database administrators can still query the identifiers in plaintext. The application must continue to retrieve the original values. Which of the following BEST addresses the finding?",
    stem_es: "Un proveedor SaaS sanitario guarda números de identificación nacional en una base de datos SQL que ya usa transparent data encryption (TDE). Una auditoría indica que los administradores de la base de datos pueden seguir consultando los identificadores en claro. La aplicación debe seguir recuperando los valores originales. ¿Qué opción resuelve MEJOR el hallazgo?",
    choices: [
      "Enable full-disk encryption on the database servers",
      "Implement column-level encryption with keys that the DBAs cannot access",
      "Rotate the TDE database encryption key and its protecting certificate",
      "Hash the identifiers with SHA-256 inside the database"
    ],
    answer: 1,
    rationale: [
      "FDE protege los discos si los roban, igual que TDE: al leer, los datos se descifran y el DBA los ve.",
      "El cifrado de columna o de campo (p. ej., Always Encrypted) cifra en el cliente o la aplicación con claves fuera del alcance del DBA, y la app sigue pudiendo descifrar.",
      "Rotar la clave de TDE no cambia quién ve los datos descifrados.",
      "Un hash no se puede revertir: la aplicación dejaría de recuperar el valor original."
    ],
    explanation: "**Data at rest** por capas: FDE/TDE protegen soportes y ficheros; contra el **DBA** hace falta **field-level encryption** (o tokenización). Pistas del enunciado: *already uses TDE*, *DBAs can still query* y *must continue to retrieve*.",
    ref: T + "data-at-rest",
    tags: ["data-at-rest", "tde", "field-level-encryption"]
  },
  {
    id: "3.8-02",
    obj: "3.8",
    type: "single",
    diff: 2,
    stem: "A bank plans to run a credit-risk model on customer data in a public cloud. The regulator requires assurance that neither the provider's administrators nor a compromised hypervisor can read the data while it is being processed, and that decryption keys are released only to approved code. Which of the following BEST meets these requirements?",
    stem_es: "Un banco quiere ejecutar un modelo de riesgo de crédito sobre datos de clientes en una nube pública. El regulador exige garantías de que ni los administradores del proveedor ni un hipervisor comprometido puedan leer los datos mientras se procesan, y de que las claves de descifrado solo se entreguen a código aprobado. ¿Qué opción cumple MEJOR estos requisitos?",
    choices: [
      "Confidential computing in a TEE with keys released after remote attestation",
      "Server-side encryption of the storage volumes with customer-managed keys",
      "TLS 1.3 between the application servers and the managed database",
      "Tokenization of the customer identifiers before the data is uploaded"
    ],
    answer: 0,
    rationale: [
      "El TEE cifra la memoria y aísla el cálculo del hipervisor; la remote attestation demuestra qué código se ejecuta antes de que el KMS libere la clave.",
      "Protege el dato en reposo; durante el procesamiento está descifrado en la memoria de la VM.",
      "Protege el dato en tránsito, no en uso.",
      "El modelo necesita los datos para calcular, y los datos no tokenizados seguirían en claro en memoria."
    ],
    explanation: "**Data in use** → **confidential computing** (TEE) con **remote attestation**. Pistas del enunciado: *while it is being processed*, *compromised hypervisor* y *released only to approved code*.",
    ref: T + "data-in-use",
    tags: ["data-in-use", "confidential-computing", "attestation"]
  },
  {
    id: "3.8-03",
    obj: "3.8",
    type: "multi",
    diff: 1,
    stem: "A law firm uses S/MIME to email contract drafts to an external client. Only the client must be able to read the message, and the client must be able to verify that it came from the assigned attorney and was not altered. Which of the following keys does the attorney's email client use?",
    stem_es: "Un bufete usa S/MIME para enviar por email borradores de contratos a un cliente externo. Solo el cliente debe poder leer el mensaje y debe poder verificar que procede del abogado asignado y que no se alteró. ¿Qué claves usa el cliente de correo del abogado?",
    choices: [
      "The client's public key, to encrypt the message session key",
      "The attorney's private key, to sign the message digest",
      "The attorney's public key, to encrypt the message body",
      "The client's private key, to sign the outgoing message",
      "The firm's DKIM private key, to encrypt the message end to end"
    ],
    answer: [0, 1],
    rationale: [
      "Confidencialidad para el destinatario: la clave de sesión que cifra el cuerpo se envuelve con la clave pública del cliente; solo su privada la abre.",
      "Integridad, autenticidad y no repudio: el hash del mensaje se firma con la clave privada del abogado y el cliente lo verifica con la pública.",
      "Cifrar con la pública del abogado haría que solo el abogado pudiera leerlo.",
      "La clave privada del cliente nunca sale del cliente; el remitente no puede usarla.",
      "DKIM firma a nivel de dominio para autenticar el envío; no cifra el contenido."
    ],
    explanation: "Regla del email seguro: **cifrar con la pública del destinatario** y **firmar con la privada del remitente**. Pistas del enunciado: *only the client must be able to read* (cifrado) y *verify that it came from the attorney* (firma).",
    ref: T + "secure-email",
    tags: ["secure-email", "s-mime", "non-repudiation"]
  },
  {
    id: "3.8-04",
    obj: "3.8",
    type: "single",
    diff: 2,
    stem: "A consortium of logistics companies plans a shared blockchain ledger to record container custody events because no single member is trusted to operate the database. The CIO states that the blockchain will guarantee that all shipment data is accurate and confidential. Which of the following is the MOST accurate response?",
    stem_es: "Un consorcio de empresas logísticas planea un registro blockchain compartido para anotar los eventos de custodia de contenedores, porque ningún miembro tiene la confianza de todos para operar la base de datos. El CIO afirma que la blockchain garantizará que todos los datos de envío sean exactos y confidenciales. ¿Cuál es la respuesta MÁS precisa?",
    choices: [
      "It guarantees confidentiality because every block is hashed with SHA-256",
      "It guarantees accuracy because the consensus process validates each shipment",
      "It provides no integrity unless every member also enables database TDE",
      "Entries become tamper-evident, but not necessarily true or confidential"
    ],
    answer: 3,
    rationale: [
      "Un hash no cifra: en un ledger compartido todos los participantes leen las entradas.",
      "El consenso acuerda el orden de lo registrado, no comprueba que el evento físico ocurriera: lo falso queda registrado para siempre.",
      "La integridad la aporta el encadenamiento por hash y las firmas; TDE no tiene nada que ver.",
      "El ledger hace evidente cualquier manipulación posterior, pero no valida la verdad de lo que se escribe ni lo oculta (hay que cifrar o guardar fuera los datos sensibles)."
    ],
    explanation: "**Immutable ledger / blockchain** = **tamper-evident**, orden y no repudio de transacciones firmadas; **no** confidencialidad por defecto ni exactitud de los datos de entrada (*garbage in, garbage forever*). Pista del enunciado: *guarantee ... accurate and confidential*.",
    ref: T + "blockchain",
    tags: ["blockchain", "immutable-ledger", "integrity"]
  },
  {
    id: "3.8-05",
    obj: "3.8",
    type: "single",
    diff: 2,
    stem: "An online subscription service stores customers' PANs in its order database to process monthly renewals. A QSA recommends reducing the number of systems in PCI DSS scope without losing the ability to charge customers automatically. Which of the following is the BEST approach?",
    stem_es: "Un servicio de suscripción online guarda los PAN de los clientes en su base de datos de pedidos para procesar las renovaciones mensuales. Un QSA recomienda reducir el número de sistemas en el alcance de PCI DSS sin perder la capacidad de cobrar automáticamente. ¿Cuál es el MEJOR enfoque?",
    choices: [
      "Encrypt the PAN column with AES-256 and keep the key in the application configuration",
      "Store processor-issued tokens instead of PANs and charge with the tokens",
      "Store only a SHA-256 hash of each PAN and use it for the renewals",
      "Mask the PANs so the application displays only the last four digits"
    ],
    answer: 1,
    rationale: [
      "El PAN cifrado sigue siendo dato de tarjeta: la base de datos y todo lo que accede a la clave siguen en alcance, y una clave en la configuración es una mala gestión de claves.",
      "Con tokens del vault del procesador, los sistemas propios no almacenan PAN y pueden salir del CDE; el procesador detokeniza para cobrar.",
      "Un hash no se puede revertir para cobrar y, sin clave, el espacio de PAN es atacable por fuerza bruta.",
      "Enmascarar solo cambia lo que se muestra: el PAN completo sigue almacenado."
    ],
    explanation: "**Tokenization** = valor sustituto sin relación matemática + vault: **reduce el alcance de PCI DSS** (no elimina la obligación de cumplir). Pistas del enunciado: *reducing the number of systems in scope* + *charge customers automatically*.",
    ref: T + "tokenizacion",
    tags: ["tokenization", "pci-dss", "pan"]
  },
  {
    id: "3.8-06",
    obj: "3.8",
    type: "single",
    diff: 3,
    stem: "A SaaS provider is decommissioning a former customer's tenant. All tenant data, including immutable backups, is protected with envelope encryption under a tenant-specific KMS key. The customer has already received an export of its data, and the contract requires the remaining data to be rendered unrecoverable within 30 days. Which of the following should the provider do FIRST?",
    stem_es: "Un proveedor SaaS está dando de baja el tenant de un antiguo cliente. Todos sus datos, incluidos backups inmutables, están protegidos con envelope encryption bajo una clave KMS exclusiva del tenant. El cliente ya recibió una exportación de sus datos y el contrato exige que el resto quede irrecuperable en 30 días. ¿Qué debe hacer PRIMERO el proveedor?",
    choices: [
      "Confirm with legal that no litigation hold or retention obligation applies",
      "Schedule deletion of the tenant's KMS key to crypto-shred all of its data",
      "Overwrite the tenant's storage volumes three times before deleting them",
      "Request a certificate of destruction for the underlying physical disks"
    ],
    answer: 0,
    rationale: [
      "El crypto-shredding es irreversible: antes hay que confirmar que ningún legal hold, investigación o retención obligatoria afecta a esos datos.",
      "Es la técnica correcta para hacerlos irrecuperables (incluidos los backups inmutables), pero va después de la comprobación legal.",
      "Sobrescribir volúmenes lógicos en la nube no garantiza nada (SSD, wear leveling, réplicas) y no alcanza a los backups inmutables.",
      "Los discos físicos son compartidos por muchos clientes: no se destruyen por un tenant; el borrado criptográfico es el método aplicable."
    ],
    explanation: "Secuencia defendible: **legal hold / retention check** → **crypto-shredding** (borrar la KEK del tenant) → evidencia documentada. Pistas del enunciado: *FIRST*, *immutable backups* (solo el borrado criptográfico los alcanza) y *unrecoverable*.",
    ref: T + "sanitizacion",
    tags: ["data-sanitization", "crypto-shredding", "legal-hold"]
  },
  {
    id: "3.8-07",
    obj: "3.8",
    type: "single",
    diff: 3,
    stem: "A retailer wants to share a customer purchase data set with an external research university, and legal requires the data set to fall outside the scope of the GDPR. The current plan replaces each customer's email address with its SHA-256 hash and keeps ZIP code, birth date, and gender for analysis. Which of the following BEST describes the plan?",
    stem_es: "Un minorista quiere compartir un conjunto de datos de compras con una universidad externa y legal exige que quede fuera del alcance del GDPR. El plan actual sustituye el email de cada cliente por su hash SHA-256 y mantiene código postal, fecha de nacimiento y sexo para el análisis. ¿Qué opción describe MEJOR el plan?",
    choices: [
      "It is anonymization, because SHA-256 is a one-way function",
      "It is tokenization, so the data set is out of scope for the GDPR",
      "It is at most pseudonymization, because individuals can be re-identified",
      "It is anonymization, provided the hash values are stored in a separate database"
    ],
    answer: 2,
    rationale: [
      "Que el hash no se pueda invertir no impide comparar: cualquiera con una lista de emails los hashea y encuentra coincidencias.",
      "No es tokenización (no hay vault) y, aunque lo fuera, los tokens reversibles son seudonimización: siguen siendo datos personales.",
      "El hash determinista se ataca por diccionario y código postal + fecha de nacimiento + sexo identifican a la mayoría de las personas: sigue habiendo datos personales.",
      "Guardar los hashes aparte no cambia que los datos publicados permitan reidentificar."
    ],
    explanation: "**Anonymization** (fuera del GDPR) exige que no se pueda reidentificar por medios razonables: agregación, generalización o **differential privacy**. Un hash sin clave más cuasi-identificadores es, como mucho, **pseudonymization**. Pistas del enunciado: *outside the scope of the GDPR* + *ZIP code, birth date, and gender*.",
    ref: T + "privacidad",
    tags: ["anonymization", "pseudonymization", "gdpr"]
  },
  {
    id: "3.8-08",
    obj: "3.8",
    type: "single",
    diff: 2,
    stem: "Several executives approved push MFA prompts and still had their sessions hijacked. Investigators found a reverse-proxy phishing kit that relayed the credentials and MFA approvals to the real identity provider in real time and captured the session cookies. Which of the following controls would BEST prevent this attack?",
    stem_es: "Varios directivos aprobaron notificaciones push de MFA y aun así les secuestraron la sesión. La investigación encontró un kit de phishing de proxy inverso que retransmitía en tiempo real credenciales y aprobaciones MFA al proveedor de identidad real y capturaba las cookies de sesión. ¿Qué control evitaría MEJOR este ataque?",
    choices: [
      "Enable number matching for the push notifications",
      "Replace push notifications with TOTP codes from an authenticator app",
      "Shorten the lifetime of session cookies to 15 minutes",
      "Require FIDO2 security keys or passkeys bound to the IdP's origin"
    ],
    answer: 3,
    rationale: [
      "Number matching frena la MFA fatigue, pero el usuario engañado sigue aprobando y el proxy retransmite.",
      "Un código TOTP se teclea en el sitio falso y el proxy lo reenvía al IdP real en segundos: también es phishable.",
      "Reduce la ventana de uso de la cookie robada, pero no impide el robo ni el acceso inicial.",
      "La firma FIDO2 cubre el origin y el RP ID: en el dominio del proxy no hay credencial válida y la respuesta no sirve en el sitio real (phishing-resistant MFA)."
    ],
    explanation: "Contra el **adversary-in-the-middle (AitM)**, solo la **phishing-resistant MFA** (FIDO2/WebAuthn, passkeys, PKI) rompe la cadena gracias al **origin binding**. Pistas del enunciado: *reverse-proxy phishing kit* + *relayed ... in real time*.",
    ref: T + "passwordless",
    tags: ["passwordless", "fido2", "phishing"]
  },
  {
    id: "3.8-09",
    obj: "3.8",
    type: "single",
    diff: 1,
    stem: "A manufacturer must replicate data from a legacy historian at a plant to a data center across the WAN. The historian uses a cleartext protocol that cannot be modified, and policy requires mutual device authentication with certificates. Which of the following BEST meets these requirements?",
    stem_es: "Un fabricante debe replicar datos de un historian antiguo de una planta a un centro de datos a través de la WAN. El historian usa un protocolo en claro que no se puede modificar y la política exige autenticación mutua de dispositivos con certificados. ¿Qué opción cumple MEJOR estos requisitos?",
    choices: [
      "Enable TLS 1.3 in the historian's replication service",
      "Use IKEv2 IPsec between gateways that authenticate with certificates",
      "Deploy 802.1X with EAP-TLS on the plant's switch ports",
      "Tunnel the protocol through SSH with a shared administrator password"
    ],
    answer: 1,
    rationale: [
      "Exige cambiar el servicio del historian, y el enunciado dice que no se puede modificar.",
      "Un túnel IPsec site-to-site cifra el tráfico sin tocar la aplicación y los gateways se autentican mutuamente con certificados.",
      "EAP-TLS autentica el acceso a la LAN de la planta, pero no cifra el tráfico que cruza la WAN.",
      "Un túnel SSH con contraseña compartida no cumple la autenticación con certificados y depende de un secreto que se puede filtrar."
    ],
    explanation: "**Data in transit** sin poder tocar la aplicación → **encrypted tunnel** (IPsec IKEv2 + ESP) con **certificate-based authentication** entre gateways. Pistas del enunciado: *cannot be modified* + *mutual device authentication with certificates*.",
    ref: T + "data-in-transit",
    tags: ["data-in-transit", "ipsec", "certificate-based-authentication"]
  },
  {
    id: "3.8-10",
    obj: "3.8",
    type: "multi",
    diff: 3,
    stem: "After a supply chain attack at a peer company, a platform team wants Kubernetes to admit only container images that were built by the organization's official CI pipeline from the expected source repository. Which of the following controls BEST achieve this goal?",
    stem_es: "Tras un ataque a la cadena de suministro en otra empresa del sector, un equipo de plataforma quiere que Kubernetes solo admita imágenes de contenedor construidas por el pipeline de CI oficial a partir del repositorio esperado. ¿Qué controles logran MEJOR este objetivo?",
    choices: [
      "Generate signed SLSA provenance attestations in the build pipeline",
      "Enforce an admission policy that verifies the signer's OIDC identity and issuer",
      "Publish the SHA-256 digest of each image on the internal wiki",
      "Scan every image for known CVEs before it is deployed",
      "Have developers sign images with a shared GPG key stored in the repository",
      "Pull images from the registry only over TLS"
    ],
    answer: [0, 1],
    rationale: [
      "La provenance firmada registra qué repositorio, commit y plataforma de build produjeron la imagen: es la prueba de cómo se construyó.",
      "Verificar en la admisión la firma y la identidad del firmante (p. ej., cosign con el workflow de CI como identidad OIDC) asegura que solo entra lo firmado por el pipeline oficial.",
      "Un digest publicado en una wiki no dice quién ni cómo construyó la imagen, y quien edite la wiki puede cambiarlo.",
      "El escaneo de CVE busca vulnerabilidades conocidas; no prueba la procedencia.",
      "Una clave compartida guardada en el repositorio la puede usar cualquiera con acceso: no identifica al pipeline.",
      "TLS protege la descarga, no el origen ni el proceso de build de la imagen."
    ],
    explanation: "**Software provenance** (SLSA) + **verificación de firma e identidad** en la admisión = solo entra lo que construyó el pipeline oficial. Firmar no basta sin provenance (SolarWinds salió firmado). Pistas del enunciado: *built by the official CI pipeline* + *expected source repository*.",
    ref: T + "provenance",
    tags: ["software-provenance", "slsa", "code-signing", "sigstore"]
  },
  {
    id: "3.8-11",
    obj: "3.8",
    type: "single",
    diff: 1,
    stem: "A utility is deploying battery-powered water-meter sensors with low-power microcontrollers, a few kilobytes of RAM, and no AES hardware. Each reading must be encrypted and integrity-protected, and the batteries must last ten years. Which of the following is the BEST choice?",
    stem_es: "Una empresa de aguas despliega sensores de contadores a batería con microcontroladores de bajo consumo, pocos kilobytes de RAM y sin hardware AES. Cada lectura debe ir cifrada y con protección de integridad, y las baterías deben durar diez años. ¿Cuál es la MEJOR opción?",
    choices: [
      "RSA-4096 encryption of each reading with the utility's public key",
      "AES-256-CBC with a separate HMAC-SHA-512 computed for each reading",
      "Ascon-AEAD128 lightweight authenticated encryption",
      "A proprietary XOR scheme optimized by the sensor vendor"
    ],
    answer: 2,
    rationale: [
      "RSA-4096 por lectura es lentísimo y consume mucha energía en un microcontrolador; además no da integridad por sí solo.",
      "Dos algoritmos y dos pasadas por mensaje, sin aceleración AES: más código, más memoria y más batería que un AEAD ligero.",
      "Ascon-AEAD128 (NIST SP 800-232) cifra y autentica en una sola operación con muy poco código y memoria: diseñado para dispositivos limitados.",
      "Un XOR propietario es ofuscación, no criptografía: se rompe en cuanto se conoce un mensaje."
    ],
    explanation: "**Resource considerations** → **lightweight cryptography** estándar (Ascon-AEAD128) en lugar de RSA pesado o cifrado casero. Pistas del enunciado: *battery-powered*, *a few kilobytes of RAM*, *no AES hardware*.",
    ref: T + "lightweight",
    tags: ["lightweight-cryptography", "ascon", "iot"]
  },
  {
    id: "3.8-12",
    obj: "3.8",
    type: "single",
    diff: 2,
    stem: "An audit at a financial services company finds that more than 200 application teams store encryption keys in configuration files, rotate them inconsistently, and cannot prove who used them. Regulators require auditable key usage and FIPS 140-3 validated key storage. Which of the following BEST addresses the findings?",
    stem_es: "Una auditoría en una empresa de servicios financieros descubre que más de 200 equipos guardan claves de cifrado en ficheros de configuración, las rotan de forma desigual y no pueden demostrar quién las usó. El regulador exige uso de claves auditable y almacenamiento validado FIPS 140-3. ¿Qué opción resuelve MEJOR los hallazgos?",
    choices: [
      "Move the keys to a central KMS on FIPS 140-3 validated HSMs with per-team policies",
      "Require each team to purchase and operate its own HSM appliance",
      "Encrypt the configuration files with a password known only to each team lead",
      "Confirm that every application uses FIPS-approved algorithms such as AES and SHA-256"
    ],
    answer: 0,
    rationale: [
      "Un KMS centralizado sobre HSM validados da política y rotación uniformes, registro de cada uso y separación de funciones mediante políticas por equipo.",
      "200 HSM gestionados por separado multiplican el coste y mantienen la inconsistencia y la falta de auditoría central.",
      "Una contraseña por responsable es otro secreto compartido sin auditoría ni rotación, y no es almacenamiento validado.",
      "Usar algoritmos aprobados (FIPS-compliant) no significa usar módulos validados por el CMVP ni resuelve la rotación o la auditoría."
    ],
    explanation: "**Centralized key management** respaldado por **HSM validados FIPS 140-3** resuelve sprawl, rotación y auditoría. Trampa clásica: *FIPS-approved algorithms* ≠ *FIPS 140-3 validated module*. Pistas del enunciado: *more than 200 teams*, *cannot prove who used them*, *validated key storage*.",
    ref: T + "key-management",
    tags: ["key-management", "fips-140-3", "kms"]
  },
  {
    id: "3.8-13",
    obj: "3.8",
    type: "match",
    diff: 2,
    stem: "Match each requirement with the MOST appropriate cryptographic technique.",
    stem_es: "Relaciona cada requisito con la técnica criptográfica MÁS apropiada.",
    pairs: [
      ["Replace stored card numbers with surrogate values that have no mathematical relationship to them", "Tokenization"],
      ["Keep driver signatures valid after the signing certificate expires", "Code signing with timestamping"],
      ["Ensure two services produce byte-identical JSON before a signature is computed", "Canonical serialization"],
      ["Make a mobile app harder to reverse engineer without claiming confidentiality", "Obfuscation"],
      ["Achieve perfect secrecy for a short message using a truly random key used only once", "One-time pad"],
      ["Detect any change to configuration files compared with an approved baseline", "Hashing"]
    ],
    extra: ["Homomorphic encryption"],
    explanation: "**Tokenization**: sustituto sin relación matemática (vault). **Timestamping** RFC 3161: la firma sigue verificando tras caducar el certificado. **Canonicalization**: mismos bytes antes de firmar o hashear. **Obfuscation**: dificulta la ingeniería inversa, no da confidencialidad. **One-time pad**: perfect secrecy con clave aleatoria, tan larga como el mensaje y de un solo uso. **Hashing**: integridad frente a una línea base (FIM). El cifrado homomórfico (calcular sobre datos cifrados) no encaja con ningún requisito.",
    ref: T + "tecnicas",
    tags: ["techniques", "tokenization", "serialization", "one-time-pad"]
  }
];
