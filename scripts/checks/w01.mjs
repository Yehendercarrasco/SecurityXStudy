// Preguntas de repaso del modulo "Criptografia y PKI desde cero" (semana 01).
const R = "semana-01-fundamentos/teoria-cripto-pki.html";

export default [
  {
    id: "f-01", type: "single", diff: 1, ref: R + "#para-que",
    stem: "A customer signed a contract electronically, and the company must be able to prove that the customer cannot later deny having signed it. Which of the following provides this?",
    stem_es: "Un cliente firmó un contrato electrónicamente y la empresa debe poder demostrar que el cliente no puede negar después haberlo firmado. ¿Cuál de las siguientes opciones lo proporciona?",
    choices: [
      "An HMAC calculated with a key shared by both parties",
      "A SHA-256 hash of the contract",
      "AES-256 encryption of the contract",
      "A digital signature created with the customer's private key"
    ],
    answer: 3,
    rationale: [
      "Con HMAC ambas partes tienen la misma clave, así que cualquiera pudo generar el código: no hay no repudio.",
      "Un hash no tiene clave: cualquiera puede calcularlo, así que no vincula el documento a una persona.",
      "El cifrado simétrico da confidencialidad, no prueba quién firmó.",
      "Solo el cliente posee su clave privada; por eso la firma digital da non-repudiation además de integridad y autenticidad."
    ],
    explanation: "Pista del enunciado: *cannot deny* = **non-repudiation** = **digital signature**. Solo la firma da no repudio."
  },
  {
    id: "f-02", type: "single", diff: 1, ref: R + "#encoding",
    stem: "A developer stores user passwords in a database after converting them to Base64 and claims they are now protected. Which of the following is the BEST assessment?",
    stem_es: "Un desarrollador guarda las contraseñas de los usuarios en una base de datos tras convertirlas a Base64 y afirma que ya están protegidas. ¿Cuál es la MEJOR valoración?",
    choices: [
      "Base64 is only an encoding: anyone can reverse it, so the passwords are in cleartext",
      "Base64 is a weak cipher, but it is acceptable if the database server sits behind a firewall",
      "Base64 is a hash, so the passwords cannot be recovered by an attacker",
      "Base64 provides integrity but not confidentiality for the stored passwords"
    ],
    answer: 0,
    rationale: [
      "Base64 solo cambia la representación de los datos: no tiene clave y se revierte al instante, igual que `base64 -d`.",
      "Base64 no es un cifrado, ni débil ni fuerte, y el firewall no cambia que los datos estén en claro.",
      "Base64 no es un hash: es reversible, mientras que un hash es unidireccional.",
      "Tampoco da integridad: cualquiera puede modificar el valor y recodificarlo sin dejar rastro."
    ],
    explanation: "**Encoding** no es cifrado: no hay clave. En el examen, *encoding* y *obfuscation* son distractores cuando se pide **confidentiality**."
  },
  {
    id: "f-03", type: "single", diff: 1, ref: R + "#hash",
    stem: "A user downloads an installer and compares it with the SHA-256 hash published on the same website. An attacker who controls the website replaced both files. Why does the hash fail to protect the user?",
    stem_es: "Un usuario descarga un instalador y lo compara con el hash SHA-256 publicado en la misma web. Un atacante que controla la web reemplazó ambos archivos. ¿Por qué el hash no protege al usuario?",
    choices: [
      "SHA-256 is reversible, so the attacker can recover the original file",
      "SHA-256 only provides confidentiality for the file contents, not integrity or authenticity",
      "The hash came through the same untrusted channel, so the attacker could recompute it",
      "SHA-256 produces the same output for every file of the same size"
    ],
    answer: 2,
    rationale: [
      "Un hash es unidireccional; el problema no es revertirlo, sino que el atacante puede calcular uno nuevo.",
      "Es al revés: el hash da integridad, no confidencialidad.",
      "Un hash solo prueba integridad si se obtiene por un canal confiable. Si el atacante controla ambos, hace falta una firma digital.",
      "Falso: el hash depende del contenido, no del tamaño, y una colisión práctica en SHA-256 no existe."
    ],
    explanation: "Un hash sin canal confiable no autentica nada. La solución es una **digital signature**: el atacante no tiene la clave privada del publicador."
  },
  {
    id: "f-04", type: "single", diff: 1, ref: R + "#hash",
    stem: "Changing a single character in a document produces a SHA-256 output that looks completely different from the original. Which term describes this property?",
    stem_es: "Cambiar un solo carácter de un documento produce una salida SHA-256 completamente distinta de la original. ¿Qué término describe esta propiedad?",
    choices: [
      "Key stretching",
      "Avalanche effect",
      "Forward secrecy",
      "Salting"
    ],
    answer: 1,
    rationale: [
      "Key stretching hace lento el cálculo del hash de contraseñas; no describe el cambio de salida.",
      "Es la analogía de la licuadora: una sola semilla distinta y el batido sabe completamente diferente. Permite detectar cualquier alteración.",
      "Forward secrecy se refiere a que robar una clave a largo plazo no exponga sesiones pasadas.",
      "El salt es un valor aleatorio que se mezcla con la contraseña; no explica este comportamiento."
    ],
    explanation: "**Avalanche effect**: una entrada ligeramente distinta da un hash totalmente distinto, lo que hace útil al hash para detectar cambios."
  },
  {
    id: "f-05", type: "multi", diff: 2, ref: R + "#salt",
    stem: "A security engineer is designing password storage so that passwords remain hard to crack even if the database is stolen. Which of the following measures should be implemented?",
    stem_es: "Un ingeniero de seguridad diseña el almacenamiento de contraseñas para que sigan siendo difíciles de descifrar aunque roben la base de datos. ¿Qué medidas debe implementar?",
    choices: [
      "Add a unique random salt to each password before hashing",
      "Encrypt the passwords with AES-256 and keep the key on the same server",
      "Use a deliberately slow algorithm such as bcrypt or Argon2id",
      "Store a plain SHA-256 hash of each password",
      "Encode each password with Base64"
    ],
    answer: [0, 2],
    rationale: [
      "Un salt único por usuario hace que mismas contraseñas den huellas distintas y anula las rainbow tables.",
      "El cifrado es reversible y la clave está junto a los datos: si roban el servidor, caen todas las contraseñas.",
      "Los algoritmos lentos (key stretching) encarecen cada intento al atacante, aunque para el usuario sean 50 ms.",
      "SHA-256 sin salt es rápido: una GPU prueba miles de millones por segundo y hay tablas precalculadas.",
      "Base64 es encoding, no protege nada."
    ],
    explanation: "Contraseñas: **salted hash + key stretching** (bcrypt, scrypt, PBKDF2, Argon2id). Nunca cifrado reversible ni hash rápido sin salt."
  },
  {
    id: "f-06", type: "single", diff: 2, ref: R + "#hmac",
    stem: "Why can an HMAC provide integrity and authenticity between two systems but NOT non-repudiation?",
    stem_es: "¿Por qué un HMAC puede dar integridad y autenticidad entre dos sistemas pero NO no repudio?",
    choices: [
      "Both parties hold the same key, so either could have generated it",
      "An HMAC is calculated without any secret key, so anyone can recompute it for a modified message",
      "An HMAC uses the receiver's public key, which is known to everyone",
      "An HMAC cannot detect changes made to the message in transit"
    ],
    answer: 0,
    rationale: [
      "Al compartir la clave, no se puede demostrar a un tercero cuál de los dos lo generó.",
      "Eso describe un hash simple; el HMAC mezcla el hash con una clave secreta.",
      "El HMAC es simétrico: usa un secreto compartido, no claves públicas.",
      "Sí detecta cambios: si el mensaje se altera, el HMAC recalculado no coincide."
    ],
    explanation: "**HMAC** = integrity + authenticity con secreto compartido. Para **non-repudiation** hace falta una firma digital con clave privada individual."
  },
  {
    id: "f-07", type: "single", diff: 1, ref: R + "#simetrica",
    stem: "Two employees who have never met want to exchange AES-encrypted messages over an untrusted network. What is the main challenge of this symmetric approach?",
    stem_es: "Dos empleados que nunca se han visto quieren intercambiar mensajes cifrados con AES por una red no confiable. ¿Cuál es el principal reto de este enfoque simétrico?",
    choices: [
      "AES cannot encrypt data larger than 190 bytes",
      "AES is too slow for large volumes of data",
      "AES does not provide confidentiality without a certificate",
      "Securely distributing the shared key to the other party"
    ],
    answer: 3,
    rationale: [
      "El límite de unos 190 bytes es de RSA-2048 con OAEP, no de AES.",
      "AES es rapidísimo, incluso con aceleración por hardware (AES-NI).",
      "AES da confidencialidad con solo la clave; los certificados son de otra capa.",
      "Si la clave viaja por la red, quien escuche la tiene. Es el problema de key distribution que la criptografía asimétrica ayuda a resolver."
    ],
    explanation: "Simétrico = rápido pero con el problema de la **key distribution**; además escala mal: n·(n−1)/2 claves."
  },
  {
    id: "f-08", type: "single", diff: 1, ref: R + "#asimetrica",
    stem: "Which of the following statements about an asymmetric key pair is correct?",
    stem_es: "¿Cuál de las siguientes afirmaciones sobre un par de claves asimétrico es correcta?",
    choices: [
      "Both keys are identical copies, one for each communicating party",
      "The public key must be kept secret, while the private key is shared with anyone who needs to decrypt",
      "The keys are mathematically linked, but the private one cannot feasibly be derived from the public",
      "The private key is generated by the CA and delivered to the owner"
    ],
    answer: 2,
    rationale: [
      "Esa es la descripción de una clave simétrica; en el par asimétrico son dos claves distintas.",
      "Es al revés: la pública se reparte libremente y la privada nunca se comparte.",
      "Las dos claves nacen juntas; conocer la pública no permite deducir la privada (factorizar o el logaritmo discreto son inviables).",
      "El propietario genera el par; la CA solo firma la clave pública."
    ],
    explanation: "**Public key** se publica; **private key** se guarda. Están unidas matemáticamente, pero la privada no se deduce de la pública."
  },
  {
    id: "f-09", type: "single", diff: 1, ref: R + "#que-es-una-clave",
    stem: "A junior administrator says that a public key is \"a file encrypted with SHA-256\". Which of the following statements BEST corrects this misconception?",
    stem_es: "Un administrador junior dice que una clave pública es \"un archivo cifrado con SHA-256\". ¿Qué afirmación corrige MEJOR esta idea errónea?",
    choices: [
      "A number or curve point generated together with the private key",
      "A public key is the private key after it has been hashed with SHA-256 so it can be shared safely",
      "A public key is a random AES key that has been encrypted with a password",
      "A public key is a certificate that the CA has encrypted with SHA-256"
    ],
    answer: 0,
    rationale: [
      "Las claves RSA/ECC son números generados con matemáticas; SHA-256 aparece en la firma del certificado y en la huella.",
      "Si la pública fuera el hash de la privada, no habría relación matemática utilizable para cifrar o verificar firmas.",
      "Una clave AES es simétrica; la pública pertenece a un par asimétrico y no está cifrada con contraseña.",
      "El certificado contiene la clave pública y está firmado por la CA, pero la clave no es un certificado cifrado."
    ],
    explanation: "El par de claves **nace junto** de un algoritmo (RSA o ECC). El **hash** participa en la firma, no en la creación de la clave."
  },
  {
    id: "f-10", type: "single", diff: 1, ref: R + "#buzon-y-sello",
    stem: "Beto wants to send Ana a message that only Ana can read. Which key should Beto use to encrypt it?",
    stem_es: "Beto quiere enviar a Ana un mensaje que solo Ana pueda leer. ¿Qué clave debe usar Beto para cifrarlo?",
    choices: [
      "Beto's private key",
      "Beto's public key",
      "Ana's public key",
      "Ana's private key"
    ],
    answer: 2,
    rationale: [
      "Lo cifrado con la privada de Beto lo descifra cualquiera con su pública: no hay confidencialidad (eso es una firma).",
      "Con la pública de Beto solo Beto podría leerlo; Ana no.",
      "La pública de Ana es la ranura del buzón: cualquiera puede meter cartas, pero solo Ana las saca con su privada.",
      "Beto no tiene la privada de Ana, y no debe tenerla: nunca se comparte."
    ],
    explanation: "Confidencialidad: **la pública del destinatario**. Regla: la pública es para cerrarle algo a alguien; la privada, para demostrar que eres tú."
  },
  {
    id: "f-11", type: "multi", diff: 1, ref: R + "#buzon-y-sello",
    stem: "Ana wants to sign a document so that any recipient can verify it really came from her. Which of the following statements are correct?",
    stem_es: "Ana quiere firmar un documento para que cualquier destinatario pueda verificar que viene realmente de ella. ¿Qué afirmaciones son correctas?",
    choices: [
      "Ana signs with her own private key",
      "Ana signs with the recipient's public key",
      "Recipients verify the signature with Ana's private key",
      "Recipients verify the signature with Ana's public key",
      "Ana signs with her own public key"
    ],
    answer: [0, 3],
    rationale: [
      "El sello de lacre es la privada de Ana: solo ella puede sellar.",
      "La pública del destinatario sirve para cifrar para él, no para firmar.",
      "La privada de Ana nunca se comparte, así que los destinatarios no la tienen.",
      "La muestra pública del sello: cualquiera comprueba la firma con la pública de Ana.",
      "La pública la conoce todo el mundo; si bastara para firmar, cualquiera podría suplantar a Ana."
    ],
    explanation: "Firmar = **privada del firmante**; verificar = **pública del firmante**. Cifrar = **pública del destinatario**."
  },
  {
    id: "f-12", type: "single", diff: 1, ref: R + "#por-que-lenta",
    stem: "Why do systems normally avoid encrypting large files directly with RSA?",
    stem_es: "¿Por qué los sistemas normalmente evitan cifrar archivos grandes directamente con RSA?",
    choices: [
      "RSA is much slower than AES and can only encrypt small data",
      "RSA keys expire after a short period, so files encrypted long ago can no longer be opened",
      "RSA is a hashing algorithm, so the file could not be recovered",
      "RSA requires the sender and receiver to share the same key beforehand"
    ],
    answer: 0,
    rationale: [
      "Las operaciones con números enormes son cientos o miles de veces más costosas que AES, y RSA-2048 con OAEP cifra solo unos 190 bytes.",
      "Las claves RSA no caducan por sí mismas; lo que caduca es el certificado.",
      "RSA es un algoritmo asimétrico de cifrado y firma, no un hash.",
      "Compartir la misma clave es propio de la criptografía simétrica, no de RSA."
    ],
    explanation: "Asimétrica = **lenta y con límite de tamaño**. Se usa para mover o acordar una clave simétrica y para firmar."
  },
  {
    id: "f-13", type: "single", diff: 2, ref: R + "#hibrido",
    stem: "An S/MIME email is sent encrypted to three recipients. How is the message body protected?",
    stem_es: "Un correo S/MIME se envía cifrado a tres destinatarios. ¿Cómo se protege el cuerpo del mensaje?",
    choices: [
      "It is encrypted separately three times, once with each recipient's public key",
      "It is encrypted once with the sender's private key",
      "It is encrypted once with the CA's public key",
      "Once with a random session key, which is wrapped with each recipient's public key"
    ],
    answer: 3,
    rationale: [
      "Cifrar el cuerpo tres veces con RSA sería lento y aumentaría mucho el tamaño; lo que se cifra tres veces es la clave de sesión.",
      "Lo cifrado con la privada del remitente lo lee cualquiera con su pública: no hay confidencialidad.",
      "La CA no interviene en el cifrado del mensaje; solo certifica claves públicas.",
      "Es el sobre digital: una session key simétrica cifra el cuerpo una sola vez y se envuelve (wrapped key) para cada destinatario."
    ],
    explanation: "**Hybrid encryption**: contenido con clave simétrica aleatoria; solo esa clave pequeña se protege con la **pública del destinatario**."
  },
  {
    id: "f-14", type: "single", diff: 2, ref: R + "#diffie-hellman",
    stem: "Two hosts perform a Diffie-Hellman key exchange, but neither one authenticates the other. Which attack becomes possible?",
    stem_es: "Dos equipos realizan un intercambio Diffie-Hellman, pero ninguno autentica al otro. ¿Qué ataque se hace posible?",
    choices: [
      "Rainbow table attack",
      "Man-in-the-middle attack",
      "Hash collision attack",
      "Downgrade of the hash algorithm"
    ],
    answer: 1,
    rationale: [
      "Las rainbow tables atacan hashes de contraseñas sin salt, no intercambios de claves.",
      "DH no sabe con quién habla: Eve puede hacer un intercambio con cada parte, y cada uno cree hablar con el otro. Por eso TLS firma los valores DH con el certificado.",
      "Las colisiones afectan a funciones hash rotas como MD5 o SHA-1, no al intercambio DH.",
      "No es un ataque de degradación de hash; el fallo es la falta de autenticación de las partes."
    ],
    explanation: "**Diffie-Hellman** acuerda un secreto en público pero no autentica: sin firma ni certificado es vulnerable a **MITM**."
  },
  {
    id: "f-15", type: "single", diff: 2, ref: R + "#forward-secrecy",
    stem: "A company wants to ensure that if the web server's private key is stolen later, previously recorded HTTPS sessions still cannot be decrypted. Which of the following provides this?",
    stem_es: "Una empresa quiere asegurar que, si más adelante roban la clave privada del servidor web, las sesiones HTTPS grabadas antes sigan sin poder descifrarse. ¿Qué lo proporciona?",
    choices: [
      "A longer RSA key on the server certificate",
      "A wildcard certificate for all subdomains",
      "Ephemeral key exchange (ECDHE)",
      "OCSP stapling on the web server"
    ],
    answer: 2,
    rationale: [
      "Una clave más larga no cambia que, si se roba, abre el tráfico grabado en un esquema sin claves efímeras.",
      "El wildcard afecta a qué nombres cubre el certificado, no a la protección del tráfico pasado.",
      "Con valores DH nuevos por sesión, borrados al terminar, la clave robada no sirve para sesiones pasadas: forward secrecy.",
      "OCSP stapling sirve para comprobar la revocación, no protege sesiones grabadas."
    ],
    explanation: "**Forward secrecy** = claves **ephemeral** (DHE/ECDHE). Frena la estrategia *harvest now, decrypt later*."
  },
  {
    id: "f-16", type: "single", diff: 1, ref: R + "#firma-digital",
    stem: "A sender digitally signs a 10 GB file. What does the sender's private key actually process?",
    stem_es: "Un emisor firma digitalmente un archivo de 10 GB. ¿Qué procesa realmente la clave privada del emisor?",
    choices: [
      "The SHA-256 hash of the file",
      "The entire 10 GB file, block by block",
      "The recipient's public key",
      "A random AES session key"
    ],
    answer: 0,
    rationale: [
      "Se firma el hash, que siempre mide 256 bits; como cualquier cambio altera el hash, firmar el hash equivale a firmar el documento.",
      "La operación asimétrica es cara; firmar 10 GB bloque a bloque sería inviable.",
      "La pública del destinatario se usa para cifrar, no para firmar.",
      "La clave de sesión interviene en el cifrado híbrido, no en la firma."
    ],
    explanation: "Firmar: **hash del documento + clave privada** del firmante. Verificar: recalcular el hash y usar la **clave pública**."
  },
  {
    id: "f-17", type: "single", diff: 1, ref: R + "#certificados",
    stem: "Which of the following does an X.509 certificate for a web server contain?",
    stem_es: "¿Cuál de las siguientes opciones contiene un certificado X.509 de un servidor web?",
    choices: [
      "The server's private key, protected by a password that the CA keeps in escrow",
      "The CA's private key, so clients can verify it",
      "A hash of the administrator's password",
      "Its public key, identity, validity dates and the CA's signature"
    ],
    answer: 3,
    rationale: [
      "El certificado es público y se envía a cualquiera; la privada se queda en el servidor.",
      "La privada de la CA jamás se distribuye; los clientes usan su clave pública.",
      "Un certificado no contiene credenciales de administración.",
      "Es el pasaporte de una clave pública: identidad, la clave pública, caducidad y la firma de la CA, que impide alterar cualquier campo."
    ],
    explanation: "El certificado **vincula una clave pública a una identidad**. Es público; la clave privada nunca va dentro."
  },
  {
    id: "f-18", type: "single", diff: 2, ref: R + "#cadena-de-confianza",
    stem: "A web server works in Chrome, but curl reports \"unable to get local issuer certificate\". The server presents only its own leaf certificate. What is the BEST fix?",
    stem_es: "Un servidor web funciona en Chrome, pero curl indica \"unable to get local issuer certificate\". El servidor presenta solo su propio certificado leaf. ¿Cuál es la MEJOR solución?",
    choices: [
      "Replace the certificate with a self-signed certificate",
      "Configure the server to send the full chain, including the intermediate CA certificates",
      "Install the server's private key on every client",
      "Disable certificate validation in curl and other clients"
    ],
    answer: 1,
    rationale: [
      "Un certificado autofirmado provocaría avisos en todos los clientes que no lo tengan como raíz.",
      "Falta la intermedia: Chrome la completa por AIA o caché, pero otros clientes no. Con la full chain pueden construir la cadena hasta la raíz.",
      "La clave privada jamás debe salir del servidor ni distribuirse.",
      "Desactivar la validación elimina la protección contra suplantación; no arregla la cadena."
    ],
    explanation: "El servidor debe enviar **leaf + intermedias** (la raíz ya está en el *trust store*). \"En mi navegador funciona\" no prueba que la cadena esté bien."
  },
  {
    id: "f-19", type: "multi", diff: 2, ref: R + "#cadena-de-confianza",
    stem: "During certificate path validation of a web server's certificate, which of the following does the browser verify?",
    stem_es: "Durante la validación de la ruta del certificado de un servidor web, ¿cuáles de las siguientes comprobaciones realiza el navegador?",
    choices: [
      "That the hostname appears in the certificate's SAN",
      "That the chain ends at a root certificate present in its trust store",
      "That the web server's private key matches the one stored in the browser",
      "That the root certificate sent by the server is trusted automatically",
      "That the certificate was signed with the server's own public key"
    ],
    answer: [0, 1],
    rationale: [
      "El navegador compara el hostname con el SAN (el CN ya no basta), además de fechas y usos.",
      "La raíz debe estar ya en el trust store: es el trust anchor.",
      "El navegador nunca tiene la clave privada del servidor.",
      "La raíz no se envía y, aunque se enviara, solo se confía en las que el cliente ya tiene preinstaladas.",
      "El certificado lo firma la CA con su clave privada, no el servidor con su pública."
    ],
    explanation: "Path validation: firmas encadenadas hasta un **trust anchor**, y comprobación de fechas, **SAN**, usos y revocación."
  },
  {
    id: "f-20", type: "single", diff: 1, ref: R + "#csr",
    stem: "An administrator requests a certificate for a new web server. What is sent to the CA inside the CSR?",
    stem_es: "Un administrador solicita un certificado para un nuevo servidor web. ¿Qué se envía a la CA dentro de la CSR?",
    choices: [
      "The private key and the server name",
      "The CA's root certificate and the server name",
      "The public key and the requested names, signed with the server's own private key",
      "The server's password hash and its IP address"
    ],
    answer: 2,
    rationale: [
      "La privada nunca sale del servidor; la CA no debe conocerla.",
      "La CA ya tiene su propio certificado; no es algo que el solicitante le envíe.",
      "La CSR lleva la pública y los nombres (CN/SAN), firmada con la privada como proof of possession. No contiene nada secreto.",
      "Una CSR no incluye credenciales ni direcciones IP como prueba de identidad."
    ],
    explanation: "**CSR** = clave pública + nombre, firmada con la privada (*proof of possession*). La CA firma tu **pública**."
  },
  {
    id: "f-21", type: "single", diff: 2, ref: R + "#tls",
    stem: "In a TLS 1.3 handshake, what is the public key in the server's certificate used for?",
    stem_es: "En un handshake TLS 1.3, ¿para qué se usa la clave pública del certificado del servidor?",
    choices: [
      "To verify the signature in the server's CertificateVerify message",
      "To encrypt the pre-master secret sent by the client",
      "To encrypt all application data",
      "To sign the OCSP response"
    ],
    answer: 0,
    rationale: [
      "El servidor firma el handshake con su privada y el cliente lo comprueba con la pública del certificado: prueba que es el dueño legítimo.",
      "Eso era el RSA key exchange de TLS 1.2, eliminado en TLS 1.3 por no dar forward secrecy.",
      "Los datos se cifran con AES-GCM o ChaCha20-Poly1305, con claves derivadas de ECDHE.",
      "La respuesta OCSP la firma el responder, no el servidor web con la clave de su certificado."
    ],
    explanation: "En **TLS 1.3** el secreto sale de **ECDHE**; la clave pública del certificado sirve para **verificar la firma** (*CertificateVerify*)."
  },
  {
    id: "f-22", type: "multi", diff: 2, ref: R + "#tls",
    stem: "Which of the following statements about the TLS 1.3 handshake are true?",
    stem_es: "¿Cuáles de las siguientes afirmaciones sobre el handshake de TLS 1.3 son verdaderas?",
    choices: [
      "The session keys are derived from an ephemeral ECDHE exchange",
      "The server signs the handshake with the private key of its certificate",
      "The client encrypts a pre-master secret with the server's public key",
      "Application data is encrypted with the server's RSA public key",
      "The handshake cannot provide forward secrecy"
    ],
    answer: [0, 1],
    rationale: [
      "Ambos lados calculan el mismo secreto con ECDHE y derivan las claves con HKDF.",
      "El mensaje CertificateVerify es esa firma: demuestra que el servidor posee la privada.",
      "Ese era el modo RSA key exchange de TLS 1.2; TLS 1.3 lo eliminó.",
      "Los datos van con cifrado simétrico AEAD (AES-GCM o ChaCha20-Poly1305), no con RSA.",
      "Al ser efímero, TLS 1.3 sí proporciona forward secrecy."
    ],
    explanation: "TLS 1.3: **ECDHE efímero** para las claves, **firma** del servidor para autenticarse y **AEAD** para los datos."
  },
  {
    id: "f-23", type: "single", diff: 2, ref: R + "#revocacion",
    stem: "A web server should give clients a fresh, signed proof that its certificate has not been revoked, without every client contacting the CA and revealing the sites it visits. Which mechanism meets this requirement?",
    stem_es: "Un servidor web debe dar a los clientes una prueba firmada y reciente de que su certificado no está revocado, sin que cada cliente contacte con la CA y revele los sitios que visita. ¿Qué mecanismo lo cumple?",
    choices: [
      "A CRL published once a day",
      "Certificate pinning in the client application",
      "A direct OCSP query from each client to the responder",
      "OCSP stapling"
    ],
    answer: 3,
    rationale: [
      "Una CRL diaria queda desactualizada entre publicaciones y puede ser enorme.",
      "El pinning fija qué clave se acepta, pero no comunica revocaciones.",
      "El OCSP directo añade latencia y la CA ve qué sitios visita cada cliente.",
      "El servidor obtiene periódicamente su respuesta OCSP firmada y la grapa en el handshake: fresca, rápida y privada."
    ],
    explanation: "Pistas: *fresh status* + *privacy* + *latency* → **OCSP stapling**. OCSP clásico = tiempo real pero con latencia y privacidad."
  },
  {
    id: "f-24", type: "single", diff: 1, ref: R + "#revocacion",
    stem: "The private key of a production web server was exposed in a public repository. Which action is REQUIRED?",
    stem_es: "La clave privada de un servidor web de producción se expuso en un repositorio público. ¿Qué acción es NECESARIA?",
    choices: [
      "Renew the certificate with the same key pair",
      "Revoke the certificate, generate a new key pair and request a new certificate",
      "Extend the validity period of the current certificate",
      "Move the existing private key to a password-protected file"
    ],
    answer: 1,
    rationale: [
      "Renovar con la misma clave deja la privada comprometida en uso.",
      "La clave expuesta ya no es de fiar: se revoca el certificado, se genera un par nuevo con una CSR nueva y se instala el certificado nuevo.",
      "Alargar la validez aumenta el tiempo de exposición.",
      "Una copia protegida no sirve: la clave ya se filtró y cualquiera pudo copiarla."
    ],
    explanation: "Clave comprometida: **revocar + par de claves nuevo + certificado nuevo**. Renovar con la misma clave no sirve."
  },
  {
    id: "f-25", type: "single", diff: 1, ref: R + "#tipos-de-certificado",
    stem: "A wildcard certificate for *.example.com is installed on a web server. Which of the following names is NOT covered by it?",
    stem_es: "Se instala en un servidor web un certificado wildcard para *.example.com. ¿Cuál de los siguientes nombres NO queda cubierto?",
    choices: [
      "mail.example.com",
      "www.example.com",
      "a.b.example.com",
      "api.example.com"
    ],
    answer: 2,
    rationale: [
      "Es un subdominio de un nivel: lo cubre el wildcard.",
      "También es de un nivel: lo cubre.",
      "El wildcard cubre solo un nivel de subdominio; a.b.example.com tiene dos y requiere otro certificado o un SAN explícito.",
      "Subdominio de un nivel: lo cubre."
    ],
    explanation: "**Wildcard** = un solo nivel. No cubre `a.b.example.com` ni `example.com`, y si roban la clave caen todos los subdominios."
  },
  {
    id: "f-26", type: "single", diff: 1, ref: R + "#tipos-de-certificado",
    stem: "An administrator must move a certificate together with its private key to another server in a single password-protected file. Which format should be used?",
    stem_es: "Un administrador debe mover un certificado junto con su clave privada a otro servidor en un único archivo protegido con contraseña. ¿Qué formato debe usar?",
    choices: [
      "PFX / PKCS#12",
      "P7B / PKCS#7",
      "DER-encoded .cer file",
      "PEM-encoded public certificate (.crt)"
    ],
    answer: 0,
    rationale: [
      "El PFX/PKCS#12 empaqueta certificado, clave privada y cadena, protegido con contraseña.",
      "El P7B contiene certificados de la cadena sin clave privada.",
      "Un .cer en DER es solo el certificado en binario: no lleva la privada.",
      "Un .crt en PEM es el certificado público en texto Base64, sin clave privada."
    ],
    explanation: "**PFX/PKCS#12** es el formato que lleva la **clave privada** junto al certificado; protégelo con contraseña fuerte."
  },
  {
    id: "f-27", type: "single", diff: 1, ref: R + "#donde-viven-las-claves",
    stem: "An organization must store its root CA private key with the HIGHEST level of protection. Which of the following is the BEST choice?",
    stem_es: "Una organización debe guardar la clave privada de su root CA con el MÁXIMO nivel de protección. ¿Cuál es la MEJOR opción?",
    choices: [
      "An encrypted .key file on a shared file server",
      "The Windows certificate store of the CA server",
      "The TPM chip of an administrator's laptop",
      "An offline hardware security module (HSM)"
    ],
    answer: 3,
    rationale: [
      "Un archivo en disco depende de permisos y contraseña: es el nivel más bajo.",
      "El almacén del SO ofrece protección media, insuficiente para una raíz.",
      "El TPM protege claves de un dispositivo concreto, pero no es el estándar para una root CA.",
      "Un HSM certificado (FIPS 140-3), y offline, limita la exposición y el blast radius de la raíz."
    ],
    explanation: "Root CA → **HSM offline**. La escalera: archivo < almacén del SO < TPM / smart card < **HSM**."
  },
  {
    id: "f-28", type: "single", diff: 1, ref: R + "#malentendidos",
    stem: "A user sees a padlock in the browser for a website and concludes the site is trustworthy and honest. What does the padlock actually prove?",
    stem_es: "Un usuario ve un candado en el navegador y concluye que el sitio es fiable y honrado. ¿Qué demuestra realmente el candado?",
    choices: [
      "That the site has been audited and is free of malware",
      "The user reached the domain's owner over an encrypted channel, not that it is honest",
      "That the site's operator has been legally verified in every single case by the CA",
      "That the site is not a phishing site"
    ],
    answer: 1,
    rationale: [
      "El certificado no certifica ausencia de malware ni auditorías del sitio.",
      "El candado indica que hablas con el dueño del dominio y que el tráfico va cifrado; no dice nada de sus intenciones.",
      "Con certificados DV solo se verifica el control del dominio, no la organización.",
      "Hay sitios de phishing con certificados DV válidos."
    ],
    explanation: "Candado = **dominio autenticado + cifrado**. No implica que el sitio sea seguro ni honrado."
  },
  {
    id: "f-29", type: "single", diff: 1, ref: R + "#decisiones",
    stem: "A security engineer must encrypt several terabytes of backups while minimizing the performance impact. Which of the following is the BEST choice?",
    stem_es: "Un ingeniero de seguridad debe cifrar varios terabytes de copias de seguridad minimizando el impacto en rendimiento. ¿Cuál es la MEJOR opción?",
    choices: [
      "RSA-4096 applied directly to the backup files",
      "SHA-512 hashing of the backup files",
      "AES-256-GCM symmetric encryption",
      "Base64 encoding of the backup files"
    ],
    answer: 2,
    rationale: [
      "RSA es lento y limitado en tamaño por operación: inviable para terabytes.",
      "Un hash es irreversible: no se podrían recuperar las copias.",
      "AES es simétrico, rápido (AES-NI) y GCM es AEAD, con confidencialidad e integridad.",
      "Base64 es encoding, no cifrado."
    ],
    explanation: "Confidencialidad de grandes volúmenes → **AES** (simétrico, **AEAD** con GCM)."
  },
  {
    id: "f-30", type: "single", diff: 2, ref: R + "#decisiones",
    stem: "Two microservices must authenticate each other over the network without using passwords. Which of the following is the BEST solution?",
    stem_es: "Dos microservicios deben autenticarse mutuamente a través de la red sin usar contraseñas. ¿Cuál es la MEJOR solución?",
    choices: [
      "Mutual TLS (mTLS) with client and server certificates",
      "HTTP Basic authentication over TLS",
      "A SHA-256 hash of a shared password in each request",
      "Base64-encoded API keys in the request headers"
    ],
    answer: 0,
    rationale: [
      "En mTLS el servidor también pide certificado al cliente, que lo envía y firma con su privada: ambos se autentican sin contraseñas.",
      "Basic authentication envía usuario y contraseña, justo lo que se quiere evitar.",
      "Sigue siendo una contraseña compartida, y un hash rápido sin salt es débil.",
      "Base64 es encoding: las claves viajarían en claro a todos los efectos."
    ],
    explanation: "Máquina a máquina sin contraseñas → **mTLS** con certificados de cliente."
  }
];
