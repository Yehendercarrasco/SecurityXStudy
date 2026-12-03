# Semana 10 — Criptografía avanzada y casos de uso (Advanced cryptography and use cases)

> [!KEY] Qué vas a dominar
> Pasas de "cómo funciona la criptografía" a "qué criptografía elige un arquitecto y por qué". Verás por qué un equipo cuántico obliga a migrar RSA y ECC mientras AES-256 aguanta, cómo se envuelven claves con un KMS y por qué repetir un nonce en AES-GCM es catastrófico. Después lo aplicarás a casos reales: datos en reposo, en tránsito y en uso, PCI, borrado criptográfico, passkeys y firma de código.
> **Objetivos CAS-005:** 3.7 (*Explain the importance of advanced cryptographic concepts*) y 3.8 (*Given a scenario, apply the appropriate cryptographic use case and/or technique*)

:::toc

## 0. Fundamentos previos {#fundamentos}

> [!TIP] Repaso exprés
> Si algo de esta sección te suena nuevo, repásalo en la Semana 00: [Cripto y PKI desde cero](../semana-01-fundamentos/teoria-cripto-pki.md) · [Security+ · criptografía](../semana-00-nivelacion/teoria-security-plus.md#sp-cripto).

Esta semana se apoya en [Fundamentos de criptografía y PKI desde cero](../semana-01-fundamentos/teoria-cripto-pki.md). Antes de seguir, repasa lo que no te resulte evidente. Cada punto enlaza con el apartado exacto:

- **Hash, simétrica y asimétrica.** Recuerda la imagen de la pública como el buzón donde todos meten cartas y la privada como la única llave que lo abre: [hash](../semana-01-fundamentos/teoria-cripto-pki.md#hash), [simétrica](../semana-01-fundamentos/teoria-cripto-pki.md#simetrica), [asimétrica](../semana-01-fundamentos/teoria-cripto-pki.md#asimetrica).
- **Firma digital, Diffie-Hellman y cifrado híbrido:** [firma](../semana-01-fundamentos/teoria-cripto-pki.md#firma-digital), [DH](../semana-01-fundamentos/teoria-cripto-pki.md#diffie-hellman), [híbrido](../semana-01-fundamentos/teoria-cripto-pki.md#hibrido).
- **Certificados, cadena, CSR y tipos:** [certificados](../semana-01-fundamentos/teoria-cripto-pki.md#certificados), [cadena](../semana-01-fundamentos/teoria-cripto-pki.md#cadena-de-confianza), [CSR](../semana-01-fundamentos/teoria-cripto-pki.md#csr), [tipos](../semana-01-fundamentos/teoria-cripto-pki.md#tipos-de-certificado).
- **TLS, revocación y dónde viven las claves:** [TLS](../semana-01-fundamentos/teoria-cripto-pki.md#tls), [revocación](../semana-01-fundamentos/teoria-cripto-pki.md#revocacion), [TPM, HSM y KMS](../semana-01-fundamentos/teoria-cripto-pki.md#donde-viven-las-claves).

> [!EXAM] Cómo pregunta el examen estos objetivos
> - **3.7 (*Explain*, §1-§11):** preguntas conceptuales (*"Which of the following BEST explains..."*). Lo que se evalúa es qué problema resuelve cada concepto.
> - **3.8 (*Given a scenario*, §12-§23):** un caso con restricciones (PCI, IoT, phishing) en el que eliges la técnica según las **pistas del enunciado**.

## 1. Post-quantum cryptography (PQC) {#pqc}

Hoy casi todo lo que protege tu navegación, tu VPN y tus certificados descansa en unos pocos problemas matemáticos que un equipo clásico no resuelve en un tiempo razonable. Un equipo cuántico lo bastante grande sí resolvería algunos de ellos. La **post-quantum cryptography** nace para tener recambio antes de que eso ocurra.

**La idea en una frase:** son algoritmos de clave pública que corren en los equipos de hoy, pero se apoyan en problemas que ni un equipo cuántico resuelve con rapidez. Sustituyen a RSA, Diffie-Hellman y ECC, que sí caerían.

### 1.1 Shor y Grover: qué rompe un ordenador cuántico {#shor-grover}

Para entender qué hay que reemplazar, primero conviene saber qué hace exactamente un equipo cuántico y qué no. La respuesta depende del tipo de problema.

> [!ANALOGY] El collar con un patrón escondido
> Imagina un collar de billones de cuentas cuyo patrón se repite cada *r* cuentas, aunque nadie puede recorrerlo entero. En RSA, conocer ese *r* equivale a tener la llave. Un equipo clásico avanza cuenta a cuenta. Uno cuántico se parece más a golpear un diapasón: pone el collar entero en **superposition** y la **quantum Fourier transform** hace "resonar" la frecuencia del patrón.
> *Dónde se rompe:* el equipo cuántico no "prueba todas las respuestas a la vez". Al medir sale un único resultado, y la **interference** concentra la probabilidad en los resultados útiles. Por eso solo acelera problemas que tienen estructura.

> [!HOW] Shor con números de juguete (N = 15)
> El algoritmo de Shor parte un problema en dos mitades: una cuántica (encontrar un periodo) y otra clásica (convertir ese periodo en factores). Con N = 15 se ve entero.
>
> 1. Eliges *a* = 7. **Parte cuántica:** el equipo cuántico halla el periodo de 7ˣ mod 15. Los valores 7, 4, 13, 1 se repiten cada r = 4, y ese periodo es lo único que el equipo clásico no sabría sacar rápido.
> 2. **Parte clásica:** con r = 4 calculas mcd(7² − 1, 15) = mcd(48, 15) = **3** y mcd(7² + 1, 15) = **5**. Ya tienes los dos factores de 15 y, con ellos, puedes recalcular la clave privada RSA.
> 3. Una variante del mismo algoritmo resuelve el **discrete logarithm**. Por eso caen también DH, ECDH, ECDSA y EdDSA, y alargar la clave no ayuda.
> 4. Lo que falta es el hardware, un **cryptographically relevant quantum computer (CRQC)**. No existe todavía, pero las estimaciones bajan: Gidney (2025) calcula menos de un millón de cúbits ruidosos durante menos de una semana para romper RSA-2048.

**Grover** es otra historia. Solo reduce una búsqueda sin estructura de N posibilidades a √N intentos. Así, AES-128 queda en unas 2⁶⁴ operaciones cuánticas teóricas y AES-256 en 2¹²⁸, que sigue fuera de alcance. Por eso NIST no prevé abandonar AES ni SHA-2/SHA-3 (NIST IR 8547): basta con usar claves y salidas de hash largas.

![Shor rompe RSA, DH y ECC; Grover solo debilita AES y los hashes; harvest now, decrypt later y la desigualdad de Mosca](../shared/img/w10-pqc-amenaza.svg)

### 1.2 Harvest now, decrypt later {#hndl}

Aunque el CRQC no exista todavía, el riesgo ya corre. Un adversario con capacidad de captura puede grabar hoy tráfico TLS o VPN y guardarlo hasta tener un CRQC, que le dará las claves de sesión. A eso se le llama **harvest now, decrypt later (HNDL)**: cosechar ahora, descifrar más tarde.

La **Mosca's inequality** te dice si ya vas tarde: **x + y > z**. Aquí *x* son los años que el dato debe seguir secreto, *y* los años que tardas en migrar y *z* los años que faltan hasta un CRQC. Si la suma supera a *z*, parte de tus datos quedará expuesta.

Por eso se migra **primero el key establishment**, porque es lo que protege las claves de sesión grabadas. Las **firmas** no se descifran "hacia atrás", pero las anclas de confianza longevas (raíces PKI, firmware) hay que planificarlas pronto, porque tardan años en sustituirse.

### 1.3 Los estándares de NIST {#estandares-pqc}

NIST llevó años evaluando candidatos y publicó sus primeros estándares en 2024. Si te preguntan "qué algoritmo para qué", esta tabla lo resuelve: dos algoritmos para firmar, uno para acordar claves y uno especial para firmware.

| Estándar | Algoritmo | Uso | Base |
|---|---|---|---|
| **FIPS 203** | **ML-KEM**-512/768/1024 (Kyber) | Establecer claves (KEM) | Retículos |
| **FIPS 204** | **ML-DSA**-44/65/87 (Dilithium) | Firma | Retículos |
| **FIPS 205** | **SLH-DSA** (SPHINCS+) | Firma conservadora | Solo hashes |
| SP 800-208 | LMS y XMSS | Firma de firmware (*stateful*) | Hashes |

Los tres FIPS son del 13 de agosto de 2024. Sus categorías 1, 3 y 5 equivalen a romper AES-128, 192 y 256. Vienen en camino **FN-DSA** (FALCON) y **HQC** (un KEM de respaldo), aún "en desarrollo" según NIST IR 8547 (octubre de 2026).

Fíjate en que SLH-DSA se basa solo en hashes: si algún día se descubriera una debilidad en los retículos, esta firma seguiría en pie. Esa es su razón de ser, y la compensa con firmas muy grandes y lentas.

> [!ANALOGY] Un KEM es una caja fuerte con ranura, no una mezcla de pinturas
> En Diffie-Hellman ambos aportan algo y mezclan, como dos personas que combinan sus pinturas para obtener un color común. En un **key encapsulation mechanism (KEM)** es distinto: el servidor te da su caja abierta (la **encapsulation key**), tú metes dentro un secreto aleatorio y la cierras (**Encaps**), y solo él puede abrirla (**Decaps**).
> *Dónde se rompe:* el secreto lo elige quien encapsula, así que un KEM no encaja en todo protocolo pensado para DH. En TLS 1.3 sí encaja.

```js ML-KEM con Node.js 24 (OpenSSL 3.5.5): salida real
const c = require('crypto');
const { publicKey, privateKey } = c.generateKeyPairSync('ml-kem-768');
const { sharedKey, ciphertext } = c.encapsulate(publicKey);
console.log(ciphertext.length, sharedKey.length, c.decapsulate(privateKey, ciphertext).equals(sharedKey));
// 1088 32 true
```

### 1.4 Post-quantum vs. Diffie-Hellman y ECC {#pqc-vs-ecc}

Cambiar de algoritmo no es gratis. Lo que más cambia no es el tiempo de CPU sino **los bytes** que hay que enviar y guardar (cifras de FIPS 203/204/205, comprobadas con Node). Esta tabla compara el tamaño de claves y firmas clásicas y post-cuánticas, y te da la razón por la que las firmas PQC se despliegan con más cuidado que los intercambios de claves:

| Algoritmo | Clave pública | Ciphertext o firma |
|---|---|---|
| X25519 · Ed25519 · ECDSA P-256 | 32 · 32 · 65 B | 32 · 64 · 64 B |
| RSA-2048 | ≈ 270 B | 256 B |
| **ML-KEM-768** | 1184 B | 1088 B |
| **ML-DSA-65** | 1952 B | 3309 B |
| **SLH-DSA-SHA2-128s / 128f** | 32 B | 7856 / 17 088 B |

```text Medición en un portátil (Node 24, microsegundos por operación)
x25519 DH 126 | ml-kem-768 encaps 176, decaps 170 | ecdsa-p256 sign 111 | ml-dsa-65 sign 2239, verify 402
slh-dsa-sha2-128s sign 1 036 115  (≈ 1 segundo por firma)
```

> [!WHY] Lo que eso significa en un diseño
> **ML-KEM** juega en la misma liga que X25519 en CPU. Su coste está en la red: el `ClientHello` (el primer mensaje del cliente en TLS) crece más de 1 KB, y algunos *middleboxes* que asumían un solo paquete fallaron (**protocol ossification**: el protocolo se "osifica" porque los equipos intermedios dan por fijo su formato).
>
> **Las firmas PQC pesan.** Una cadena de certificados con ML-DSA añade varios KB a cada handshake, y por eso se migra antes el intercambio de claves. **SLH-DSA** sirve para firmar firmware de vez en cuando, no para cada handshake.

> [!EXAM] Cómo lo verás en inglés
> - *"...data must stay confidential for 20+ years and adversaries are **recording traffic today**"* → HNDL → **hybrid PQC key exchange** (ML-KEM).
> - *"Which is **vulnerable to Shor's algorithm**?"* → RSA, DH, ECDH, ECDSA; *"...least affected?"* → AES-256. Colocaciones frecuentes: *quantum-resistant key encapsulation*, *larger key and signature sizes*.

> [!TRAP] Distractores típicos
> Desconfía de estas cuatro frases. "RSA-8192 resists quantum attacks": más bits no salvan de Shor. "Quantum computers break AES": Grover solo reduce el margen. "Use QKD": exige hardware cuántico de alcance y coste limitados, y la respuesta estándar es PQC en software. "ML-KEM signs certificates": los certificados se firman con ML-DSA y SLH-DSA, no con ML-KEM.

### 1.5 Emerging implementations {#pqc-implementaciones}

Lo bueno es que esto ya no es teoría. El modo **hybrid** (clásico y post-cuántico a la vez) está desplegado: el grupo TLS 1.3 **X25519MLKEM768** viene activo por defecto en Chrome 131+ (noviembre de 2024), en los sistemas 26 de Apple, en OpenSSL 3.5 y en Go 1.24, y es **RFC 10024** desde agosto de 2026. OpenSSH 10.0 usa por defecto `mlkem768x25519-sha256`, y Signal (PQXDH) e iMessage (PQ3) también son híbridos.

¿Por qué híbrido? Porque PQC es joven y todavía podría aparecer un fallo en alguno de los algoritmos nuevos. El secreto final se deriva de **los dos** intercambios, así que un atacante tendría que romper X25519 **y** ML-KEM a la vez.

![TLS 1.3 híbrido: key_share X25519MLKEM768 de 1216 y 1120 bytes, secreto combinado y hoja de ruta de migración en seis pasos](../shared/img/w10-pqc-hibrido.svg)

> [!REAL] Compruébalo: qué negocia tu cliente (salida real en este equipo)
> ```bash
> $ curl -s https://www.cloudflare.com/cdn-cgi/trace | grep kex
> kex=X25519                  # curl con Schannel (Windows): solo clásico
> $ node -e "require('https').get({host:'www.cloudflare.com',path:'/cdn-cgi/trace',ecdhCurve:'X25519MLKEM768:X25519'},r=>r.pipe(process.stdout))" | grep kex
> kex=X25519MLKEM768          # Node 24 con OpenSSL 3.5: híbrido
> ```

### 1.6 Crypto agility e inventario {#crypto-agility}

Migrar a PQC no será la última migración: dentro de unos años puede tocar otra. Por eso importa más la capacidad de cambiar que el algoritmo concreto.

**Crypto agility** es poder cambiar algoritmos, claves o librerías sin reescribir aplicaciones (NIST CSWP 39). Piensa en un electrodoméstico con enchufe frente a uno soldado a la pared: el segundo es un algoritmo **hardcoded**, y para cambiarlo hay que abrir la pared.

> [!STEPS] Plan de migración PQC
> 1. **Inventory:** localiza la criptografía (código, librerías, protocolos, certificados, HSM, VPN, SaaS, proveedores) y regístrala en una **CBOM** (*Cryptography Bill of Materials*, CycloneDX 1.6+). No puedes migrar lo que no sabes que usas.
> 2. **Prioritize:** combina la desigualdad de Mosca con la exposición. Primero los datos de vida larga que viajan por redes externas.
> 3. **Test:** prueba en un laboratorio híbrido (MTU, middleboxes, HSM) y revisa el roadmap de los proveedores.
> 4. **Deploy hybrid key exchange** en TLS, VPN y SSH. Después, **migrate signatures and PKI** (ML-DSA, SLH-DSA, LMS/XMSS).
> 5. **Keep agility:** deja los algoritmos en configuración, no en el código. NIST IR 8547 (final, octubre de 2026): RSA, ECDSA, EdDSA, DH y ECDH, **deprecated after 2030** y **disallowed after 2035**.

> [!EXAM] Cómo lo verás en inglés
> *"What should the organization do **FIRST** to prepare for PQC?"* → **create a cryptographic inventory**; *"...replace algorithms later with minimal code changes"* → **crypto agility**.

> [!QUIZ] Backups con AES-256-GCM que se guardan 30 años y una VPN IKEv2 con ECDH: ¿qué está expuesto a HNDL?
> La VPN: su clave de sesión sale de ECDH, que Shor rompe, así que quien grabe hoy el tráfico lo leerá con un CRQC. AES-256 en reposo no es el problema.

## 2. Key stretching {#key-stretching}

Imagina que una base de datos de usuarios se filtra. Los atacantes tienen los hashes de las contraseñas y todo el tiempo del mundo para probar candidatas en su propio equipo, sin que nadie les bloquee tras tres fallos (un **offline brute-force**). Si el hash es rápido, una GPU prueba miles de millones por segundo. La respuesta no es esconder el hash, sino hacer que cada intento sea caro.

**La idea en una frase:** el **key stretching** convierte un secreto débil (una contraseña) en una clave o un verificador **a propósito lento y caro**, para que cada intento del atacante cueste muchísimo más.

> [!ANALOGY] El candado con temporizador
> Piensa en un candado que obliga a esperar un tercio de segundo tras cada intento. Al dueño, que prueba su combinación una vez, le da igual. Al ladrón que quiere probar mil millones de combinaciones le arruina el plan. Si además cada intento exige mucha memoria, no puede montar miles de candados en paralelo (**memory hardness**).
> *Dónde se rompe:* el candado no añade **entropy**. Una contraseña como `123456` cae en el primer intento igual, por muy lento que sea cada uno.

> [!HOW] Guardar y verificar una contraseña
> Lo que se guarda en la base de datos no es la contraseña, sino una cadena de texto que describe cómo se calculó el hash. Así se hace:
>
> 1. **Genera una salt aleatoria por usuario.** No es secreta. Sirve para que dos contraseñas iguales den hashes distintos e inutiliza las **rainbow tables** (tablas de hashes precalculados).
> 2. **Aplica la función lenta con su coste** (el **work factor**: iteraciones, memoria y paralelismo) y guarda todo junto en una sola cadena, por ejemplo `$argon2id$v=19$m=19456,t=2,p=1$<sal>$<hash>`. Así, al verificar, el sistema sabe con qué parámetros se creó.
> 3. **Al iniciar sesión, repite el cálculo** con la contraseña que escribe el usuario y compara el resultado con el guardado.
> 4. **Opcional: una pepper.** Es una clave secreta guardada fuera de la base de datos (por ejemplo, en un HSM o KMS) y aplicada con HMAC. Si roban solo la base de datos, les falta ese ingrediente.

Con esta tabla eliges la función según la pista del enunciado: si piden "aprobada por FIPS" es PBKDF2, y si no hay restricción, Argon2id.

| Función | Qué la hace cara | Nota de examen |
|---|---|---|
| **PBKDF2** (RFC 8018) | Iteraciones de HMAC | Aprobada por FIPS; atacable con GPU |
| **bcrypt** | Coste exponencial (Blowfish) | Trunca a 72 bytes; legacy según OWASP |
| **scrypt** (RFC 7914) | CPU y memoria | *Memory-hard* |
| **Argon2id** (RFC 9106) | Memoria, tiempo y paralelismo | Recomendación por defecto |

Mínimos de OWASP (2026): Argon2id con 19 MiB, t = 2 y p = 1; scrypt con N = 2¹⁷, r = 8 y p = 1; PBKDF2-HMAC-SHA256 con 600 000 iteraciones.

```text Coste por intento, medido en este portátil (Node 24)
SHA-256 una vez ≈ 0,005 ms | PBKDF2-SHA256 600k ≈ 281 ms | scrypt N=2^17 ≈ 754 ms | Argon2id 19 MiB, t=2 ≈ 149 ms
```

Compara las cifras: un SHA-256 simple tarda 0,005 ms y cualquiera de las otras, entre 149 y 754 ms. Esa diferencia, multiplicada por miles de millones de intentos, es el escudo.

> [!EXAM] Cómo lo verás en inglés
> *"...make **offline brute-force** attacks against stolen hashes computationally expensive"* → **key stretching**; *"...must use **FIPS-approved** algorithms"* → **PBKDF2**; *"...defeat **rainbow tables**"* → **salting**. Colocaciones: *increase the work factor*, *memory-hard function*, *salt and hash passwords*.

> [!TRAP] Distractores típicos
> "Encrypt passwords with AES-256" es reversible: si cae la clave, caen todas las contraseñas. "SHA-512 with a salt" no basta, porque SHA-512 es rapidísimo en una GPU. Y la sal no es secreta; lo secreto es la pepper.

## 3. Key splitting {#key-splitting}

¿Qué haces con la clave maestra de una CA raíz? Si la guarda una sola persona, basta con que se vaya, enferme o la engañen. Si la guardan tres personas con una copia cada una, tienes tres puntos de robo. El **key splitting** busca lo contrario: que nadie pueda usarla solo, pero que sí se pueda recuperar aunque falte alguien.

**La idea en una frase:** el **key splitting** reparte una clave para que nadie pueda usarla solo y, en la variante **M-of-N**, para poder recuperarla aunque falten custodios.

> [!ANALOGY] El mapa del tesoro bien roto
> Romper un mapa en tres trozos tiene dos fallos: cada trozo revela parte del mapa y, si pierdes uno, pierdes el tesoro. **Shamir's Secret Sharing** es más listo. El secreto es el punto donde una recta corta el eje vertical y cada custodio recibe **un punto** de esa recta. Dos puntos fijan la recta. Uno solo admite infinitas rectas y no revela **nada**.
> *Dónde se rompe:* en la realidad no se usan rectas sino polinomios de grado M−1 sobre un **finite field** (una parábola para un 3-of-N).

![Shamir 2-of-3 con números reales (f(x) = 42 + 7x mod 97), M-of-N, split knowledge con XOR y dual control](../shared/img/w10-shamir.svg)

> [!HOW] Shamir 2-of-3 con números de juguete (mod 97)
> Con números pequeños se ve que no hay magia, solo una recta:
>
> 1. **Reparto.** El secreto es S = 42 y eliges una pendiente aleatoria, 7, de modo que f(x) = 42 + 7x. Las partes (**shares**) son los puntos (1, 49), (2, 56) y (3, 63).
> 2. **Recuperación.** Con (1, 49) y (3, 63) la pendiente es 14 / 2 = 7 y el corte con el eje es 49 − 7 = **42** (esto es la **Lagrange interpolation**).
> 3. **Una sola parte no sirve.** Con ella, S podría valer cualquier cosa: es seguridad **information-theoretic**, que ni un equipo cuántico rompe.
> 4. **En general,** M partes reconstruyen y M−1 no revelan nada. Un **3-of-5** exige 3 personas y tolera perder 2.

PCI DSS (requisito 3.7.6) exige dos principios afines en las operaciones manuales con claves en claro:

- **Split knowledge:** nadie conoce la clave entera. En pagos se usan **key components** combinados con XOR (K = C₁ ⊕ C₂ ⊕ C₃: si falta uno, no hay clave) y verificados con un **key check value (KCV)**.
- **Dual control:** una acción requiere a dos o más personas a la vez.

> [!REAL] Dónde lo verás
> HashiCorp Vault reparte su clave maestra con Shamir (`vault operator init -key-shares=5 -key-threshold=3`), y AWS CloudHSM o Thales Luna ofrecen *quorum authentication* (M of N). Ojo: al reconstruir, la clave vuelve a existir entera en un sitio. Las **threshold signatures** (§5) firman sin reconstruirla.

> [!EXAM] Cómo lo verás en inglés
> *"...no single administrator can recover the root CA key, but recovery must be possible if two of five custodians are unavailable"* → **Shamir 3-of-5**. *"...two authorized individuals must be present"* → **dual control**; *"...no one knows the entire key"* → **split knowledge**. **Trampa:** *"key escrow"* da una copia completa a un tercero: es recuperación, no reparto.

## 4. Homomorphic encryption {#homomorphic}

Para que un proveedor de nube procese tus datos, normalmente tiene que verlos: los descifra, calcula y vuelve a cifrar. Eso significa confiar en él (y en su memoria, en sus administradores). ¿Y si pudiera calcular sin descifrar nunca?

**La idea en una frase:** el **homomorphic encryption** permite **calcular sobre datos cifrados**. Quien procesa nunca ve los datos, y el dueño descifra el mismo resultado que si se hubiera calculado en claro.

> [!ANALOGY] La caja de guantes con candado
> Una joyera mete el oro en una caja transparente con candado y guantes incorporados. El empleado fabrica el anillo a través de los guantes sin poder sacar nada, y ella abre la caja al final. Es la analogía de Craig Gentry, autor del primer esquema completamente homomórfico, en 2009.
> *Dónde se rompe:* cada manipulación endurece los guantes (el **noise** del ciphertext crece) y hay que "cambiarlos" (**bootstrapping**), lo que es caro.

> [!HOW] Los tres niveles
> Los esquemas se clasifican según qué operaciones admiten y cuántas:
>
> 1. **Partially homomorphic (PHE):** una sola operación, ilimitada. RSA sin padding multiplica (E(5) · E(7) = E(35)); Paillier suma.
> 2. **Somewhat homomorphic (SHE):** sumas y multiplicaciones, pero solo unas cuantas antes de que el ruido impida descifrar.
> 3. **Fully homomorphic (FHE):** cualquier cálculo, gracias al bootstrapping (esquemas BFV, BGV, CKKS o TFHE; librerías como Microsoft SEAL u OpenFHE).

```text RSA de juguete sin padding (n = 3233, e = 17): multiplicar cifrados
E(5) = 3086   E(7) = 2369   E(5) × E(7) mod 3233 = 921   D(921) = 35 = 5 × 7
```

> [!WHY] Para qué sirve y por qué no está en todas partes
> Cubre el **data in use** sin confiar en el procesador ni en hardware especial, a costa de ser varios órdenes de magnitud más lento. Por eso se usa en tareas acotadas: Microsoft Edge comprueba si tus contraseñas aparecen en filtraciones (*Password Monitor*) sin revelarlas.
>
> El RSA del ejemplo es inseguro justo por esa **malleability** (se puede operar sobre el cifrado). El RSA real usa padding OAEP, que destruye esa propiedad.

> [!EXAM] Cómo lo verás en inglés
> *"...a third party must **perform computations on encrypted data** without access to the plaintext"* → **homomorphic encryption**, cuya pega es el **performance overhead**. **Trampa:** si son **varias partes** que no quieren enseñarse sus datos, es SMPC.

## 5. Secure multiparty computation (SMPC) {#smpc}

Tres empresas quieren saber el salario medio del sector sin enseñarse sus nóminas, y no se fían de ningún tercero que haga de intermediario. Este es el problema de la **secure multiparty computation**.

**La idea en una frase:** permite a varias partes calcular juntas una función sobre sus datos privados sin que ninguna vea los de las demás. Solo se revela el resultado.

> [!ANALOGY] El salario medio sin decir el tuyo
> Ana suma a su salario un número aleatorio secreto y pasa la cifra a Luis. Luis suma el suyo y se la pasa a Marta, y así hasta volver a Ana, que resta su número aleatorio y obtiene la suma total sin haber visto ningún salario.
> *Dónde se rompe:* dos vecinos de la cadena que se confabulen pueden deducir el salario del que queda en medio. Los protocolos reales reparten **secret shares** y toleran coaliciones hasta un umbral.

Las técnicas que usa por debajo son el **secret sharing**, los **garbled circuits** y el **oblivious transfer**. Sus usos típicos son las subastas, los estudios salariales entre empresas, la **private set intersection** (cruzar listas de clientes sin revelarlas) y las wallets con **threshold signatures**.

Para decidir entre las tres opciones de "calcular sin ver", usa esta regla:

- Un dueño y un procesador no confiable: **homomórfico**.
- Varias organizaciones que no comparten datos: **SMPC**.
- Confianza en el hardware y velocidad nativa: confidential computing (§12.3).

> [!EXAM] Cómo lo verás en inglés
> *"Several hospitals want to **jointly compute** statistics **without sharing** raw patient data with each other or a third party"* → **secure multiparty computation**.

## 6. Forward secrecy {#forward-secrecy}

Supón que un adversario graba durante años todo el tráfico cifrado hacia tu servidor. No puede leerlo, pero lo guarda. Un día consigue la clave privada del certificado, por un robo, una orden judicial o un fallo como Heartbleed. ¿Puede leer ahora todo lo que grabó? Si el diseño no tiene forward secrecy, sí.

**La idea en una frase:** la **forward secrecy** (o **perfect forward secrecy, PFS**) garantiza que, si mañana roban la clave privada de largo plazo de un servidor, **las sesiones de ayer siguen siendo indescifrables**.

> [!ANALOGY] El bloc de notas que se quema
> Cada conversación se escribe en una hoja nueva que se quema al terminar. Quien robe el bloc (la clave de largo plazo) no recupera las hojas quemadas.
> *Dónde se rompe:* protege el pasado. Si el atacante controla el servidor durante la sesión, la lee igual.

> [!HOW] La diferencia en el handshake
> 1. **Sin FS** (TLS 1.2 con suites `TLS_RSA_*`): el cliente cifra el *pre-master secret* con la clave RSA del certificado y se lo manda al servidor. Quien grabe el tráfico y algún día obtenga esa clave (robo, orden judicial, Heartbleed) descifra **todas** las sesiones grabadas.
> 2. **Con FS** (ECDHE): cada sesión usa pares de claves **ephemeral** que se borran al terminar. La clave del certificado solo firma la parte efímera del servidor, y ya no protege el secreto de sesión.
> 3. **TLS 1.3** eliminó el RSA y el DH estáticos, así que la FS es obligatoria (RFC 8446, hoy RFC 9846). Hay dos salvedades: la reanudación **PSK sin (EC)DHE** y los datos **0-RTT**, que además admiten *replay*. Y en TLS 1.2, unos **session tickets** con una clave de servidor que nunca rota anulan la FS.

```text Real: openssl s_client -tls1_2 contra www.cloudflare.com
-cipher AES128-GCM-SHA256              → New, TLSv1.2, Cipher is AES128-GCM-SHA256   (sin "Server Temp Key": sin FS)
-cipher ECDHE-ECDSA-AES128-GCM-SHA256  → Server Temp Key: X25519, 253 bits          (clave efímera: con FS)
```

En nginx se configura con `ssl_protocols TLSv1.2 TLSv1.3;`, solo suites ECDHE y `ssl_session_tickets off;`. En **IPsec**, *enable PFS* consiste en incluir un grupo DH en la Child SA para que cada *rekey* haga un DH nuevo.

> [!EXAM] Cómo lo verás en inglés
> *"...**compromise of the server's private key** must not allow decryption of **previously captured** sessions"* → **forward secrecy** (**ephemeral key exchange**, ECDHE, TLS 1.3). **Trampas:** *"use RSA-4096"* (no da FS), *"rotate certificates more often"* (lo grabado sigue expuesto), *"enable 0-RTT"* (sin FS y con replay).

> [!QUIZ] El balanceador usa `TLS_RSA_WITH_AES_256_GCM_SHA384` "porque es AES-256". ¿Qué le falta?
> Forward secrecy: la clave de sesión viaja cifrada con la clave RSA del certificado y, si esa clave se filtra, todo lo grabado se descifra. Remedio: TLS 1.3, o solo suites ECDHE en TLS 1.2.

## 7. AEAD {#aead}

Durante años el cifrado y la integridad fueron piezas separadas: cifrabas con AES-CBC y, si te acordabas, añadías un MAC aparte. Cuando se hacía mal (cifrar sin autenticar, o autenticar en el orden equivocado), nacían ataques como el padding oracle. Los modos AEAD cierran ese hueco con una sola operación.

**La idea en una frase:** un modo **AEAD** (*authenticated encryption with associated data*) cifra y autentica en una sola operación y además protege datos que deben viajar **en claro**: la **associated data**.

> [!ANALOGY] El sobre de valija con precinto
> El contenido no se ve (**confidentiality**). Si alguien lo abre o lo cambia, el precinto se rompe (**integrity**). Y la etiqueta exterior se lee sin abrir nada, pero el precinto también la cubre: si alguien la cambia para desviar el sobre, se nota.
> *Dónde se rompe:* emisor y receptor comparten la clave y ambos pueden fabricar el precinto, así que un AEAD **no da non-repudiation**.

> [!HOW] Qué entra y qué sale (interfaz de RFC 5116)
> 1. **Entradas:** una clave **K**, un **nonce** N (*number used once*, o IV), el plaintext P y la associated data A.
> 2. **AES-GCM por dentro:** el modo CTR cifra con AES el nonce y un contador (N‖2, N‖3...), y el *keystream* resultante, combinado con XOR, convierte P en C. Por otro lado, **GHASH**, con la subclave secreta H = AES_K(0¹²⁸), resume A y C, y con AES_K(N‖1) produce el **authentication tag** T de 128 bits.
> 3. **Salidas:** C y T. A y N viajan en claro, porque el nonce no es secreto, solo único.
> 4. **Descifrar:** el receptor recalcula el tag y, si no coincide, la función devuelve **FAIL** sin entregar ni un byte.

![AES-GCM: key, nonce, plaintext y AAD de entrada; ciphertext y tag de salida; FAIL al descifrar y la catástrofe del nonce repetido](../shared/img/w10-aead-gcm.svg)

Como **associated data** va lo que debe leerse sin descifrar pero no cambiarse: la cabecera de cada registro TLS 1.3, o el ID de fila o de tenant (si alguien copiara el ciphertext de un cliente a la fila de otro, el tag fallaría). En AWS KMS, el **encryption context** es AAD.

```js Node (salida real): cambiar un dígito de la AAD hace fallar el descifrado
const ci = require('crypto').createCipheriv('aes-256-gcm', key, iv);   // key de 32 B, iv de 12 B
ci.setAAD(Buffer.from('invoice-id=4711;tenant=acme'));
// ...al descifrar con setAAD('invoice-id=4712;tenant=acme'):
// Error: Unsupported state or unable to authenticate data
```

Si dudas entre estos algoritmos, la tabla te dice cuál encaja con cada restricción del enunciado (hardware con o sin AES-NI, nonces poco fiables, dispositivos diminutos):

| AEAD | Elígelo cuando... |
|---|---|
| **AES-GCM** (clave 128/256, nonce 96, tag 128 bits) | Hay AES-NI; es el estándar de TLS e IPsec |
| **ChaCha20-Poly1305** (RFC 8439) | No hay aceleración AES: es rápido en software |
| **AES-GCM-SIV** o **XChaCha20-Poly1305** | No puedes garantizar nonces únicos |
| **AES-CCM** o **Ascon-AEAD128** | Wi-Fi e IoT, o dispositivos muy limitados (§18) |

> [!WHY] ¿Por qué repetir un nonce en GCM es catastrófico?
> GCM es por dentro un **one-time pad pseudoaleatorio**: el keystream depende solo de K y N. Si reutilizas la misma K con el mismo N, pasan dos cosas:
> 1. **Confidencialidad:** el keystream se repite y C₁ ⊕ C₂ = P₁ ⊕ P₂. Si el atacante conoce un mensaje, lee el otro.
> 2. **Integridad:** con dos tags bajo el mismo N puede despejar H (ataque de Joux) y **forjar** mensajes válidos. En 2016 se hallaron servidores HTTPS que repetían nonces GCM, y KRACK (2017) forzaba su reinstalación en WPA2.
>
> El remedio es usar nonces por **contador** (TLS 1.3 los deriva del número de secuencia) o aleatorios de 96 bits, sin pasar de 2³² mensajes por clave (NIST SP 800-38D), y rotar la clave.

```text Prueba real (Node): misma clave y mismo nonce
P1 = TRANSFER 0000100 EUR TO ACCT 1111      P2 = TRANSFER 0950000 EUR TO ACCT 6666
C1 ⊕ C2 = 000000000000000000000905000100000000000000000000000000000007070707   (= P1 ⊕ P2)
Conociendo P1 → "TRANSFER 0950000 EUR TO ACCT 6666"    ← los ceros delatan el nonce repetido
```

> [!EXAM] Cómo lo verás en inglés
> *"...**confidentiality and integrity in a single operation**"* → **AEAD**; *"...headers **readable by intermediaries** but tamper-evident"* → cabecera como **AAD**; *"...the same IV for every message with AES-GCM"* → **loss of confidentiality and message forgery**.

> [!TRAP] Distractores típicos
> "The AAD is encrypted": se **autentica**, no se cifra. "A nonce must be secret": debe ser **único**, no secreto. "AES-CBC with a random IV": sin MAC sufre **padding oracle** (POODLE, Lucky Thirteen). Y `openssl enc` ni admite GCM (`enc: AEAD ciphers not supported`).

> [!QUIZ] Un microservicio cifra con AES-256-GCM usando `Buffer.alloc(12, 0)` como IV desde hace un año. ¿Qué haces?
> Es un nonce fijo: keystream compartido y tags forjables. Corriges el código (nonce único), **rotas la clave**, re-cifras lo existente y lo tratas como incidente.

## 8. Envelope encryption {#envelope}

Cifrar un disco de varios terabytes con una clave que vive en un HSM suena ideal, pero tiene un problema práctico: el HSM no puede procesar ese volumen, ni queremos que cada lectura de un fichero sea una llamada de red al KMS. Y si dejamos la clave junto a los datos, el cifrado no sirve de nada. El **envelope encryption** resuelve esa tensión con dos niveles de clave.

**La idea en una frase:** los datos se cifran con una **data encryption key (DEK)** local, y la DEK se guarda envuelta (*wrapped*) por una **key encryption key (KEK)** que vive en un KMS o HSM y nunca sale de él.

> [!ANALOGY] La llave de cada caja, en un sobre sellado por el banco
> Cada documento va en su caja con su propia llave (la DEK). Esa llave se guarda pegada a la caja, pero dentro de un sobre que solo el banco sabe sellar y abrir (la KEK). Para abrir, el banco comprueba quién eres, lo anota en su registro y te da la llave. Su sello maestro nunca sale de la cámara acorazada.
> *Dónde se rompe:* el banco abre sobres a cualquiera con permiso. La seguridad real está en la **key policy/IAM** y en vigilar sus logs.

> [!HOW] Cifrar, descifrar y rotar
> 1. **Cifrar:** `GenerateDataKey` devuelve la DEK en dos versiones, en claro y envuelta. La app cifra en local (AES-256-GCM), borra la DEK en claro de memoria y guarda juntos el ciphertext, el IV, el tag y la DEK envuelta.
> 2. **Descifrar:** la app envía la DEK envuelta a `Decrypt`. El KMS comprueba la política y el **encryption context** (AAD), deja registro (CloudTrail en AWS) y devuelve la DEK.
> 3. **Rotar la KEK:** se crea material nuevo para las envolturas futuras y las versiones viejas se conservan para poder descifrar. **No re-cifra datos** (AWS KMS rota cada 90 a 2560 días, o bajo demanda).
> 4. **Re-wrap** (`ReEncrypt`): re-envuelve las DEKs con otra KEK sin tocar los datos. **Rotar una DEK**, en cambio, sí obliga a re-cifrar, y por eso se usa una por objeto o tenant (menor **blast radius**: si una DEK se compromete, el daño queda acotado).
> 5. **Crypto-shredding:** borrar la KEK (en AWS, tras 7 a 30 días de espera) inutiliza todas sus DEKs (§19).

![Envelope encryption con KMS: cifrar y descifrar con DEK y KEK en nueve pasos; rotación, re-wrap y crypto-shredding](../shared/img/w10-envelope-kms.svg)

> [!WHY] ¿Por qué no cifrarlo todo en el KMS?
> `Encrypt` de AWS KMS admite como máximo 4096 bytes, cada llamada añade latencia y coste, y la KEK no debe salir del HSM. Con la DEK local, el volumen se cifra a la velocidad de AES-NI. Y desactivar la KEK corta el acceso a todo, con auditoría de cada uso.

```bash AWS CLI
aws kms generate-data-key --key-id alias/billing-data --key-spec AES_256        # Plaintext + CiphertextBlob
aws kms decrypt --ciphertext-blob fileb://dek.enc --encryption-context tenant=acme
aws kms re-encrypt --ciphertext-blob fileb://dek.enc --destination-key-id alias/billing-2026
aws kms enable-key-rotation --key-id <key-id> --rotation-period-in-days 180
```

El mismo patrón aparece en Azure Key Vault (`wrapKey`/`unwrapKey`), en SQL Server Always Encrypted y en BitLocker, donde el TPM protege la clave del volumen.

> [!EXAM] Cómo lo verás en inglés
> *"...encrypt large volumes of data while the **master key never leaves the HSM**"* → **envelope encryption**; *"...rotate the master key **without re-encrypting** petabytes"* → **re-wrap the DEKs**. **Trampas:** *"store the plaintext DEK with the data"* y *"KMS rotation re-encrypts all objects"*.

> [!QUIZ] Un SaaS multi-tenant debe poder "borrar" todos los datos de un cliente que se va, incluidos backups inmutables. ¿Qué diseño lo permite?
> Una KEK **por tenant** que envuelva las DEKs de todos sus objetos y backups. Al cerrar el contrato se borra esa KEK: crypto-shredding de todo, backups incluidos.

## 9. Hardware acceleration {#hardware-acceleration}

Cifrar todo el tráfico y todos los discos tiene un coste de CPU. Si cada byte pasara por software genérico, muchos servidores se ahogarían. La solución es llevar la criptografía a circuitos hechos para ella.

**La idea en una frase:** la **hardware acceleration** ejecuta la criptografía en circuitos dedicados para que cifrar todo no penalice el rendimiento. Aparece en tres formas:

- **Instrucciones de CPU.** **AES-NI** hace una ronda de AES por instrucción y `PCLMULQDQ` acelera el GHASH de GCM. ARMv8 tiene sus *Cryptography Extensions*.
- **TLS offload.** Balanceadores y ADC que terminan TLS, tarjetas Intel QAT o kTLS en Linux.
- **HSM.** Sobre todo **protege claves** (no exportables, FIPS 140-3), no cifra cada byte. El **TPM** es una raíz de confianza lenta, no un acelerador.

```text openssl speed en este portátil (bloques de 16 KB)
AES-256-GCM con AES-NI           1 885 155 KB/s  (≈ 1,9 GB/s)
AES-256-GCM sin AES-NI/PCLMUL      117 063 KB/s  (16 veces más lento; OPENSSL_ia32cap="~0x200000200000000")
ChaCha20-Poly1305 (software)     1 195 901 KB/s  → por eso Google lo adoptó en 2014 para Android sin AES por hardware
```

Fíjate en el contraste: con AES-NI el mismo cifrado va 16 veces más rápido, y ChaCha20-Poly1305 compensa en software donde no hay esa instrucción.

> [!WHY] También es seguridad
> El AES por software con tablas filtra información por la caché del procesador (**cache-timing side-channel attacks**). Las instrucciones dedicadas tardan siempre lo mismo, así que no dejan esa señal.

> [!EXAM] Cómo lo verás en inglés
> *"...reduce the **CPU overhead** of TLS"* → **hardware acceleration / TLS offloading**. *"TLS terminates at the load balancer"* → el tramo al backend va en claro: **re-encrypt** o mTLS interno. *"...protect private keys from extraction"* → **HSM**, no AES-NI ni TPM.

## 10. Performance vs. security {#performance-vs-security}

Cada decisión criptográfica cuesta CPU, latencia, bytes o batería. El arquitecto elige el **mínimo que cumple el requisito con margen** y prefiere algoritmos rápidos y seguros antes que debilitar los seguros. En la práctica:

- ECC da 128 bits de seguridad con claves pequeñas, cuando RSA necesita 3072 bits.
- AES-256 cuesta ≈ 40 % más que AES-128 (14 rondas frente a 10), y casi nada con AES-NI.
- El key stretching se ajusta a unos cientos de ms por login.
- 0-RTT, solo para peticiones idempotentes.

Esta es la tabla de equivalencias de NIST SP 800-57: cada fila es un nivel de seguridad, y te dice qué tamaño de RSA o ECC iguala a qué AES. **112 bits** = RSA-2048; **128 bits** = AES-128 = RSA-3072 = ECC-256; **192 bits** = AES-192 = RSA-7680 = ECC-384; **256 bits** = AES-256 = RSA-15360 = ECC-512.

> [!EXAM] Cómo lo verás en inglés
> *"...the BEST balance between **security and performance** for a high-traffic API"* → TLS 1.3 + ECDHE (X25519) + AES-GCM acelerado + certificados ECDSA. *"Latency-sensitive"*, *"constrained"* o *"high throughput"* piden eficiencia, no menos seguridad.

## 11. Mutual authentication (mTLS) {#mtls}

En el TLS de siempre, solo el servidor demuestra quién es: tu navegador comprueba su certificado, pero el servidor no sabe quién eres hasta que le mandas una contraseña. Entre dos microservicios, o entre un dispositivo y una API, eso no basta: el servidor también necesita saber con certeza quién llama.

**La idea en una frase:** en la **mutual authentication** los dos extremos prueban su identidad. En **mutual TLS (mTLS)** el cliente también presenta un certificado y demuestra que posee su clave privada.

> [!ANALOGY] Control de acceso en las dos direcciones
> El guardia te enseña su placa y tú le enseñas tu credencial. Pero una foto de la placa no basta: cada uno firma en el momento un papel con un número que eligió el otro.
> *Dónde se rompe:* identificarte no te da acceso a todas las salas. Autenticar no es autorizar.

> [!HOW] mTLS en TLS 1.3
> 1. Tras el `ClientHello`, el servidor responde `ServerHello` y, ya cifrado, `EncryptedExtensions` y **`CertificateRequest`**, con el que pide al cliente que se identifique.
> 2. El servidor envía `Certificate`, `CertificateVerify` (la firma del transcript con su clave privada) y `Finished`. El cliente valida la cadena y el SAN.
> 3. El cliente envía su `Certificate` y su **`CertificateVerify`**, que es la **proof of possession**: copiar el certificado no sirve sin la clave privada.
> 4. El servidor valida la cadena contra **su CA de clientes** (no contra las raíces públicas), el EKU `clientAuth` y la revocación. Luego mapea la identidad (SAN o SPIFFE ID) a permisos. Si el cliente no presenta certificado, el servidor responde con la alerta `certificate_required`.

![mTLS en TLS 1.3: CertificateRequest, certificado y CertificateVerify de ambos lados y qué valida cada extremo](../shared/img/w10-mtls.svg)

```nginx nginx exigiendo certificado de cliente
ssl_client_certificate /etc/nginx/client-ca.pem;   # CA de los clientes
ssl_verify_client on;                              # si falta: "400 No required SSL certificate was sent"
```

> [!WHY] ¿Por qué mTLS y no una API key?
> Una API key es un **bearer secret**: viaja en cada petición, acaba en logs y quien la roba la usa. En mTLS la clave privada no sale del cliente (mejor aún si está en un TPM o HSM) y la firma solo vale para ese handshake. En Kubernetes, Istio en modo `STRICT` impone mTLS entre pods: es zero trust este-oeste, es decir, dentro del propio centro de datos.

> [!EXAM] Cómo lo verás en inglés
> *"...client and server must **authenticate each other** with certificates"* o *"service-to-service authentication without shared secrets"* → **mTLS** (otras formas: Kerberos, EAP-TLS). *"Clients receive **400 No required SSL certificate was sent**"* → el cliente no presenta un certificado de la CA aceptada.

## 12. Los estados del dato {#estados-del-dato}

Un mismo dato vive en tres situaciones distintas a lo largo de su vida: guardado en un disco, viajando por una red o siendo procesado en memoria. Cada estado tiene sus propias amenazas, ningún control cubre los tres y todos dependen de una buena gestión de claves. Por eso el examen te pide elegir el control según el estado en que está el dato.

![Data at rest, in transit e in use: dónde está el dato, amenaza, controles y límites](../shared/img/w10-estados-dato.svg)

### 12.1 Data at rest {#data-at-rest}

Un portátil olvidado en un taxi, un backup que se copia a un USB, un administrador de bases de datos con curiosidad: todos son escenarios de datos en reposo, pero cada uno pide un nivel de cifrado distinto.

> [!ANALOGY] Casa, caja fuerte y carta cifrada
> El **full-disk encryption (FDE)** es cerrar la puerta de la casa: protege si roban el portátil apagado. La **transparent data encryption (TDE)** es una caja fuerte dentro de la casa: protege los ficheros de la base de datos, pero quien está dentro con sesión iniciada la ve abierta. El cifrado **de campo o de aplicación** es escribir la carta en clave antes de guardarla: ni el DBA la puede leer.
> *Dónde se rompe:* cuanto más arriba cifras, más cuesta buscar e indexar.

La tabla compara cuatro capas de cifrado en reposo. Para cada una dice qué ataque frena y cuál se le escapa, que es justo lo que suele preguntar el examen:

| Control | Protege frente a | No protege frente a |
|---|---|---|
| **FDE** (BitLocker con TPM + PIN, LUKS) o **SED** (TCG Opal) | Equipo o disco robado apagado | Equipo encendido; malware del usuario |
| **TDE** (SQL Server, Oracle) | Ficheros y backups copiados | DBA, cuentas de la app, SQL injection |
| **Field-level** (Always Encrypted, cifrado en la app) | DBA y copias de tablas | Coste en búsquedas |
| **Envelope + KMS** (S3 SSE-KMS) | Objetos, snapshots y backups | Credenciales con permiso Decrypt |

> [!TRAP] Distractores típicos
> *"TDE prevents the DBA from reading card numbers"*: falso, porque el DBA lee las tablas ya descifradas. Para eso hace falta cifrado de campo o tokenización. *"SSD hardware encryption is always enough"*: falso también. En 2018 se publicaron fallos graves en SED, y BitLocker dejó de confiar por defecto en ellos.

### 12.2 Data in transit: encrypted tunnels y web services {#data-in-transit}

Los datos en tránsito cruzan redes que no controlas. Hay cuatro soluciones habituales y la que elijas depende de qué puedes modificar y de cuántos saltos recorre el mensaje:

| Necesidad | Solución |
|---|---|
| Unir sedes, o una sede con la nube, sin tocar las apps | **IPsec** IKEv2 + ESP en *tunnel mode*, con certificados y PFS (WireGuard, host a host) |
| Acceso puntual a un servicio interno | **SSH tunnel** (`ssh -L 5432:db.interno:5432 bastion`) |
| Web y APIs | **TLS 1.3** + HSTS; **mTLS** entre servicios |
| El mensaje cruza colas, proxies o varios saltos | **Message-level**: JWS/JWE, WS-Security, S/MIME (TLS solo protege cada salto) |

```text strongSwan (swanctl.conf): túnel IKEv2 con certificados y PFS
connections {
  sede-a-sede-b {
    version = 2
    proposals = aes256gcm16-prfsha384-ecp384
    local {
      auth = pubkey
      certs = gw-sede-a.crt
    }
    remote {
      auth = pubkey
      id = "CN=gw-sede-b.corp.example"
    }
    children {
      lan {
        local_ts = 10.1.0.0/16
        remote_ts = 10.2.0.0/16
        esp_proposals = aes256gcm16-ecp384      # grupo DH en ESP = PFS en cada rekey
      }
    }
  }
}
```

> [!EXAM] Cómo lo verás en inglés
> *"...a legacy application that **cannot be modified** must communicate securely across the WAN"* → **IPsec site-to-site tunnel**; *"...the payload passes through **several intermediaries**"* → **message-level encryption** (JWE).

### 12.3 Data in use / processing {#data-in-use}

Hay un momento en que el dato no puede estar cifrado: cuando la CPU lo procesa. Mientras se procesa, el dato está en claro en la RAM y la CPU, al alcance del hipervisor, de un administrador de la nube o de un malware con privilegios.

El **confidential computing** ejecuta el cálculo en un **trusted execution environment (TEE)**, con la memoria cifrada por hardware (Intel SGX, Intel TDX, AMD SEV-SNP, Arm CCA, AWS Nitro Enclaves). Su pieza clave es la **remote attestation**: el hardware firma la medida (hash) del código cargado y el KMS solo entrega la clave si esa medida coincide con la aprobada. Las alternativas puramente criptográficas son el cifrado homomórfico (§4) y SMPC (§5).

> [!EXAM] Cómo lo verás en inglés
> *"...process sensitive data in a public cloud so that **even the provider's administrators** cannot access it **in memory**"* → **confidential computing with remote attestation**. **Trampa:** TDE no protege el dato en uso.

## 13. Secure email: S/MIME y OpenPGP {#secure-email}

El correo electrónico nació sin cifrado: cada mensaje pasa por varios servidores y en cada uno podría leerse. El email seguro de extremo a extremo evita eso aplicando las dos mitades de la criptografía de clave pública.

**La idea en una frase:** el email seguro de extremo a extremo **cifra con la clave pública del destinatario** y **firma con la clave privada del remitente**.

> [!HOW] Enviar un mensaje firmado y cifrado
> 1. **Firmar:** el remitente calcula el hash del mensaje y lo firma con su clave privada. Así da integridad, autenticidad y no repudio.
> 2. **Cifrar:** una clave de sesión aleatoria cifra el cuerpo (AES), y esa clave se cifra a su vez con la pública de cada destinatario (y con la del remitente, para poder leer su carpeta de enviados).
> 3. **Recibir:** el destinatario recupera la clave de sesión con su privada, descifra el cuerpo y verifica la firma.

Hay dos familias. **S/MIME** (RFC 8551) usa certificados X.509 emitidos por una CA: encaja en la empresa (Outlook, PKI corporativa) y admite **key escrow** de la clave de cifrado. **OpenPGP** (RFC 9580) usa una **web of trust** o claves publicadas, y cada usuario custodia la suya.

> [!WHY] ¿Por qué no basta el TLS del correo?
> STARTTLS o MTA-STS cifran **cada salto**, pero en cada servidor el mensaje queda en claro. SPF, DKIM y DMARC (objetivo 3.3) autentican el **dominio**, no a la persona, y no cifran nada.
>
> Por eso las empresas emiten dos pares de claves por usuario: uno de **firma**, sin escrow (la firma es solo suya), y otro de **cifrado**, con escrow (para recuperar el correo si alguien se va).

> [!EXAM] Cómo lo verás en inglés
> *"...only the intended recipient can read it"* → **recipient's public key**; *"...prove it came from the CFO"* → **sender's private key**. **Trampas:** *"encrypt with the sender's private key for confidentiality"* (eso es firmar) y *"DKIM provides end-to-end encryption"*.

## 14. Non-repudiation y digital signatures {#no-repudio}

Cuando alguien dice "yo no aprobé ese pago", ¿cómo se demuestra lo contrario? La **non-repudiation** es poder demostrar ante un tercero que una persona concreta hizo algo y no puede negarlo.

Se construye con varias piezas a la vez:

- Una **digital signature** (RSA-PSS, ECDSA, EdDSA, ML-DSA) hecha con una clave **no exportable** que solo esa persona controla (smart card, token o HSM).
- Un certificado emitido tras **identity proofing**, es decir, tras verificar quién es realmente.
- Un sello de tiempo de una **Time-Stamp Authority** (RFC 3161).
- Logs íntegros.

En la UE, eIDAS equipara la firma electrónica cualificada a la manuscrita.

> [!TRAP] Lo que NO da no repudio
> **HMAC**, un MAC o el tag de un AEAD no lo dan, porque la clave es compartida y cualquiera de las dos partes pudo generarlos (un JWT HS256 tampoco). Tampoco lo da un **hash** solo, las **cuentas compartidas** o una clave privada copiada en varios servidores. Y ojo con los nonces: la clave de firma de la PlayStation 3 se extrajo (2010) porque su ECDSA reutilizaba siempre el mismo.

> [!EXAM] Cómo lo verás en inglés
> *"...must be able to **prove** that a specific manager approved the payment"* → **digital signature** con clave en **smart card/HSM** + **trusted timestamp**.

## 15. Immutable databases y blockchain {#blockchain}

Una base de datos normal permite que un administrador cambie una fila y nadie se entere. Cuando varias organizaciones que no confían del todo entre sí comparten un registro, necesitan algo que haga evidente cualquier cambio.

**La idea en una frase:** un **immutable ledger** encadena cada entrada con el hash de la anterior, así que cambiar el pasado rompe toda la cadena. Es **tamper-evident**, no necesariamente *tamper-proof*: el cambio se nota, aunque no siempre se impide.

> [!ANALOGY] El libro de actas cosido
> Imagina páginas numeradas y cosidas, cada una con la huella de la anterior. Arrancar o cambiar una página obliga a rehacer todas las siguientes, y en una red pública miles de copias delatan la diferencia.
> *Dónde se rompe:* garantiza que lo escrito no cambió, no que fuera verdad al escribirlo ("garbage in, garbage forever").

Por dentro hay transacciones **firmadas**, resumidas en un **Merkle tree**, bloques encadenados por hash y un mecanismo de **consensus** (proof of work, proof of stake o votación entre nodos autorizados). La misma idea está en los logs de **Certificate Transparency** y en las **ledger tables** de SQL Server.

Qué da y qué no da, para que lo distingas en un escenario:

- **Garantiza** un historial íntegro, el orden de los eventos, el no repudio de lo firmado y la disponibilidad por replicación.
- **No garantiza** confidencialidad (en redes públicas todo es visible), que el dato fuera correcto ni el "derecho al olvido" del GDPR. Por eso los datos personales se guardan fuera y en la cadena solo van hashes.

> [!EXAM] Cómo lo verás en inglés
> *"...a **tamper-evident, append-only** record shared by organizations that do not fully trust each other"* → **blockchain / distributed ledger**; *"...a LIMITATION of storing customer data on-chain"* → ni confidencialidad ni borrado.

## 16. Privacy applications, anonymization y pseudonymization {#privacidad}

La criptografía no solo protege sistemas: también protege a las personas. Las **privacy applications** incluyen la mensajería de extremo a extremo (Signal), Tor (cada nodo retira una capa de cifrado y solo conoce al anterior y al siguiente), la analítica con cifrado homomórfico o SMPC y las **zero-knowledge proofs** (demostrar "soy mayor de edad" sin revelar la fecha de nacimiento).

Lo más preguntado en el examen es la diferencia que marca el **GDPR** entre dos formas de "ocultar" a la persona. Esta tabla las enfrenta: la clave es si el proceso se puede revertir con información adicional.

| | **Pseudonymization** | **Anonymization** |
|---|---|---|
| Qué es | Sustituir identificadores por seudónimos (token, HMAC con clave): **reversible con información adicional** | La persona ya no es identificable por medios razonables |
| GDPR | Siguen siendo datos personales (art. 4.5); medida de seguridad recomendada (art. 32) | Fuera del GDPR (considerando 26) |
| Técnicas | Tokenización, HMAC con clave aparte, cifrado determinista | Agregación, generalización, supresión, **k-anonymity**, **differential privacy** |

> [!WHY] ¿Por qué hashear el email no es anonimizar?
> El hash es determinista: cualquiera con una lista de emails los hashea y compara los resultados. Además, los datos "inocentes" combinados identifican. Código postal, fecha de nacimiento y sexo bastan para identificar a cerca del 87 % de la población de EE. UU. (Latanya Sweeney).

> [!EXAM] Cómo lo verás en inglés
> *"...individuals **cannot be re-identified** and the dataset falls **outside GDPR**"* → **anonymization**; *"...analysts must link records and the company may **re-identify** them"* → **pseudonymization**.

## 17. Legal and regulatory considerations {#legal-regulatorio}

La criptografía también tiene reglas que no son técnicas: qué módulos puedes usar, adónde puedes exportarlos y dónde pueden vivir tus claves. Estos son los cuatro frentes que aparecen en el examen:

- **FIPS 140-3:** el programa CMVP valida **módulos** criptográficos en cuatro niveles (el 3 añade resistencia física, típico de HSM). Es obligatorio en el gobierno federal de EE. UU. Los certificados FIPS 140-2 pasaron a la lista histórica en septiembre de 2026.
- **Export controls:** EE. UU. regula la exportación de cifrado (EAR, categoría 5 parte 2), el Arreglo de Wassenaar coordina a muchos países y algunos exigen algoritmos nacionales (China: SM2, SM4).
- **Soberanía de claves y safe harbor:** hay reguladores que exigen las claves en la región o bajo control del cliente (BYOK, HYOK). El GDPR no obliga a avisar a los afectados si los datos filtrados eran ininteligibles (art. 34.3.a), siempre que la clave no se filtrara también.
- **PCI DSS v4.0.1:** exige *strong cryptography*, gestión de claves documentada (requisitos 3.6 y 3.7) y TLS fuerte en redes públicas (requisito 4). Además, con un **legal hold** (objetivo 1.3), o litigio abierto, no se destruyen datos ni claves.

> [!TRAP] "FIPS-compliant" no es "FIPS-validated"
> "Usamos algoritmos aprobados por FIPS" no significa que el módulo esté **validado**. Si el escenario exige FIPS 140-3, verifica el **certificado CMVP** y opera en *FIPS mode*.

## 18. Resource considerations y lightweight cryptography {#lightweight}

Piensa en un sensor con pocos MHz, kilobytes de RAM, batería para años y una radio lenta sin aceleración AES. Eso no justifica "no cifrar" ni inventarse un cifrado casero: pide **lightweight cryptography** estándar.

**Ascon** ganó el concurso de NIST (2023) y está estandarizado en **NIST SP 800-232** (agosto de 2025). Incluye **Ascon-AEAD128** (clave, nonce y tag de 128 bits), **Ascon-Hash256**, **Ascon-XOF128** y **Ascon-CXOF128**, todos construidos sobre una sola permutación, lo que da poco código y poca memoria.

Alrededor de Ascon encajan otras piezas pensadas para recursos limitados: ChaCha20-Poly1305 o AES-CCM, **ECC** en vez de RSA, protocolos compactos (DTLS 1.3, OSCORE, EDHOC) y **secure elements** que guardan la clave. En PQC, los 1-2 KB por intercambio de ML-KEM pesan en radios lentas.

> [!EXAM] Cómo lo verás en inglés
> *"...battery-powered sensors with **limited processing power and memory** must encrypt and authenticate telemetry"* → **lightweight cryptography** (Ascon-AEAD128). **Trampas:** *"RSA-4096 per message"* o *"a proprietary XOR scheme"* (eso es obfuscation).

## 19. Data sanitization y cryptographic erase {#sanitizacion}

Un disco que se devuelve al proveedor, se vende o se tira puede contener datos de clientes. ¿Cómo estás seguro de que nadie los recuperará?

**La idea en una frase:** la **data sanitization** hace inviable recuperar datos de un soporte antes de reutilizarlo, devolverlo o desecharlo. **NIST SP 800-88** define tres niveles, y esta tabla te dice cuál aplicar según el destino del soporte:

| Nivel | Protege frente a | Técnicas | Después |
|---|---|---|---|
| **Clear** | Herramientas normales | Sobrescritura lógica, reset de fábrica | Reutilizar dentro |
| **Purge** | Ataques de laboratorio | **Cryptographic erase**, block erase, comandos *sanitize*, desmagnetizar (solo magnéticos) | Reutilizar o devolver fuera |
| **Destroy** | Todo | Triturar, desintegrar, pulverizar, incinerar | El soporte deja de existir |

La revisión 2 (septiembre de 2025) mantiene los tres niveles, se centra en el **programa** de sanitización y remite a IEEE 2883 para las técnicas. El cryptographic erase sigue siendo Purge, y en la nube suele ser lo único posible, porque no tienes acceso físico al disco.

> [!ANALOGY] Quemar la única llave de una caja fuerte de titanio
> La caja sigue en el sótano, llena, pero su contenido es chatarra para siempre, y tardas segundos.
> *Dónde se rompe:* solo vale si **todo** se cifró desde el principio y si destruyes **todas** las copias de la llave (backups, escrow, DR).

> [!HOW] Cómo se hace un crypto erase
> 1. **Requisito:** todo el soporte va cifrado con una clave de medio (**MEK**), que en un SED Opal nunca sale del disco.
> 2. **SED o NVMe:** se regenera la MEK (`nvme format /dev/nvme0n1 --ses=2`, `nvme sanitize /dev/nvme0 --sanact=4` o el *PSID revert* de Opal). **Nube:** se borra la KEK en el KMS (§8).
> 3. **Verificar y documentar:** se emite un certificado de sanitización con número de serie, técnica, nivel, fecha y responsable.

> [!WHY] ¿Por qué no basta sobrescribir un SSD?
> Por el **wear leveling** y el **over-provisioning**: el controlador reparte las escrituras y guarda bloques de reserva que el sistema no ve, así que pueden quedar copias de los datos. Sin la clave, todas esas copias son ilegibles estén donde estén.

> [!EXAM] Cómo lo verás en inglés
> *"Leased self-encrypting drives must be **returned to the vendor** and data must be unrecoverable"* → **cryptographic erase** (Purge); *"...classified data, drives will **not be reused**"* → **Destroy**; *"...tenant data in the cloud"* → **crypto-shredding**. **Trampas:** *"format the drive"*, *"degauss the SSD"* y destruir claves bajo **legal hold**.

## 20. Certificate-based y passwordless authentication {#autenticacion}

Las contraseñas se roban, se reutilizan y se phishean. Las dos alternativas de esta sección cambian el secreto compartido por un par de claves: la privada nunca sale de quien se autentica.

### 20.1 Certificate-based authentication {#certificate-based}

El sujeto demuestra su identidad **firmando un desafío** con la clave privada de su certificado. El verificador valida la firma, la cadena y la revocación. Los casos típicos son estos:

- **Smart cards PIV/CAC** y Windows Hello for Business.
- **802.1X con EAP-TLS:** autenticación mutua con el RADIUS, la alternativa fuerte a PEAP con contraseña.
- **mTLS** (§11).
- VPN con certificado de dispositivo.
- **SSH certificates** de vida corta (`ssh-keygen -s ca_key -I alice -n alice -V +8h id_ed25519.pub`).

Las ventajas son claras: la clave no viaja, puede ser no exportable y revocar el certificado corta el acceso en todas partes.

### 20.2 Passwordless: FIDO2, WebAuthn y passkeys {#passwordless}

Con una contraseña, el sitio y tú compartís un secreto, y cualquiera que te engañe para escribirlo en una página falsa lo obtiene. El enfoque passwordless elimina ese secreto compartido.

**La idea en una frase:** la **passwordless authentication** sustituye la contraseña por un par de claves **por sitio**: el sitio guarda la pública y el dispositivo la privada, que se desbloquea con un gesto local (PIN o biometría). **FIDO2** = **WebAuthn** (la API del navegador) + **CTAP2** (el protocolo entre navegador y autenticador). Una **passkey** es una credencial FIDO **sincronizada** entre dispositivos, o **ligada** a uno (llave de seguridad).

> [!ANALOGY] Una llave distinta por puerta, que lee el nombre de la puerta
> Una contraseña es un secreto copiable que cualquier portero falso puede pedirte. Con FIDO tu llavero fabrica una llave distinta para cada puerta, y la llave mira el nombre de la puerta antes de girar. Ante una puerta falsa con un nombre parecido, esa llave ni existe.
> *Dónde se rompe:* si pierdes el llavero sin alternativa, te quedas fuera. Por eso se registran varias passkeys o se sincronizan.

> [!HOW] La ceremonia
> 1. **Registro:** con `navigator.credentials.create()`, el autenticador genera un par de claves para ese **RP ID** (el dominio) y devuelve la pública y un *credential ID*.
> 2. **Login:** el sitio envía un **challenge** aleatorio (`navigator.credentials.get()`) y el navegador escribe `clientDataJSON` con el tipo, el challenge y el **origin real** de la página.
> 3. El autenticador comprueba la presencia (UP) y la verificación local (UV), y firma `authenticatorData` (hash del RP ID, flags y contador) junto con el hash de `clientDataJSON`.
> 4. El servidor verifica la firma con la pública guardada y comprueba challenge, origin, RP ID y flags.

![WebAuthn: challenge, clientDataJSON con el origin, firma del autenticador, verificación del RP y por qué el phishing no obtiene nada útil](../shared/img/w10-webauthn.svg)

> [!WHY] ¿Por qué resiste el phishing y un OTP no?
> **Origin binding:** la firma cubre el origin y el RP ID. Un dominio falso no tiene credencial y, aunque un proxy **adversary-in-the-middle (AitM)** retransmita el challenge real, el origin firmado lo delata.
>
> Además, no viaja nada reutilizable. Un OTP o un push aprobado sí se pueden retransmitir (y el push se explota con **MFA fatigue**), mientras que el servidor solo guarda claves públicas. CISA lo llama **phishing-resistant MFA** (FIDO2, y PKI con PIV/CAC).

> [!EXAM] Cómo lo verás en inglés
> *"Attackers use **AitM phishing kits** to steal sessions after users approve **push notifications**. Which control BEST mitigates this?"* → **FIDO2/WebAuthn passkeys or security keys**. Colocaciones: *register a passkey*, *platform* frente a *roaming authenticator*. **Trampa:** SMS, TOTP o *number matching* son phishables.

## 21. Software provenance, code signing y code integrity {#provenance}

Instalar un programa es un acto de confianza. Hay tres preguntas distintas que conviene separar: **¿quién lo publicó?** (code signing), **¿cómo y desde qué fuente se construyó?** (provenance) y **¿ha cambiado desde entonces?** (integridad).

### Code signing y timestamping {#code-signing}

> [!HOW] Cómo funciona
> 1. **Firma.** El publicador firma el hash del binario con la clave de su **code signing certificate**. Desde junio de 2023 las CA públicas exigen que esa clave esté en hardware (HSM o token), y los certificados emitidos desde marzo de 2026 duran como máximo 460 días.
> 2. **Sello de tiempo.** Un **timestamp** RFC 3161 prueba que la firma se hizo con el certificado vigente, así que sigue verificando **después** de que caduque.
> 3. **Verificación.** Quien instala (Authenticode, macOS, gestores de paquetes, *admission controllers* de Kubernetes) verifica firma, cadena, revocación y política. Si roban la clave, se revoca el certificado.

```powershell Authenticode con signtool
signtool sign /fd SHA256 /tr http://timestamp.digicert.com /td SHA256 /a agente-setup.exe
signtool verify /pa /v agente-setup.exe
```

### Provenance y code integrity

Firmar no basta. En SolarWinds (2020) el malware se inyectó **durante el build** y el resultado salió firmado con el certificado legítimo. La **software provenance** es una **attestation** verificable de qué fuente, commit, plataforma de build y dependencias produjeron el artefacto. Tres herramientas la hacen práctica:

- **SLSA**, *Build track*: **L1**, existe provenance; **L2**, la firma una plataforma de build alojada; **L3**, build aislado donde ni los desarrolladores pueden falsificarla (la v1.2 añade un *Source track*).
- **Sigstore**, firma "keyless": **cosign** firma, **Fulcio** emite un certificado de 10 minutos ligado a una identidad OIDC (el workflow de CI) y **Rekor** lo registra en un **transparency log**.
- **Code integrity:** hashes en lockfiles (`pip --require-hashes`, `go.sum`), **Subresource Integrity** en scripts de CDN, **reproducible builds** y allowlisting por firma o hash.

```bash Verificar quién firmó la imagen y desde qué pipeline
cosign verify ghcr.io/acme/pagos@sha256:4f1c... \
  --certificate-identity=https://github.com/acme/pagos/.github/workflows/release.yml@refs/heads/main \
  --certificate-oidc-issuer=https://token.actions.githubusercontent.com
```

> [!EXAM] Cómo lo verás en inglés
> *"...drivers must remain trusted **after the signing certificate expires**"* → **timestamping**; *"...verify the image was **built by the official pipeline from the expected repository**"* → **signed SLSA provenance** + **identidad del firmante**; *"...a script hosted on a CDN"* → **Subresource Integrity**.

> [!TRAP] Distractores típicos
> "Publish an MD5 checksum on the download page": MD5 tiene colisiones (Flame las explotó en 2012) y quien controla la web cambia también el checksum. "Code signing proves the software is malware-free": prueba quién lo firmó, no que sea benigno.

> [!QUIZ] En xz-utils (2024) el código malicioso estaba en el tarball de la release pero no en Git. ¿Qué lo habría delatado?
> Una provenance que ligue el artefacto a un commit y a un build controlado (SLSA L2/L3), o **reproducible builds**: compilar desde el Git etiquetado no habría dado el mismo resultado.

## 22. Centralized vs. decentralized key management {#key-management}

Cuando una organización tiene cientos de claves repartidas entre equipos, surge la pregunta de dónde viven y quién las gestiona. Hay dos modelos opuestos y un punto medio.

La gestión **centralizada** (KMS de la nube, HashiCorp Vault, clúster de HSM, PKI interna, KMIP) da política, rotación y auditoría uniformes, separación de funciones, recuperación y revocación. A cambio, crea un objetivo de alto valor y un punto único de fallo, mitigable con alta disponibilidad, quórum y DR.

La **descentralizada** (PGP, claves SSH sueltas, wallets de autocustodia, cifrado de extremo a extremo) evita ese "tarro de miel" y da soberanía al usuario. Pero sufre **key sprawl** (claves por todas partes), rotación desigual, claves perdidas sin recuperación y poca auditoría.

Lo habitual es un modelo mixto: **política central con ejecución distribuida**, **HYOK** o **client-side encryption** cuando el proveedor no debe poder descifrar, y escrow controlado (por ejemplo, las claves de recuperación de BitLocker en Entra ID).

> [!EXAM] Cómo lo verás en inglés
> *"Hundreds of teams store keys in config files with no rotation; regulators require auditable, validated storage"* → **centralized KMS backed by HSMs**; *"...the cloud provider must never access the keys"* → **HYOK / client-side encryption**.

## 23. Técnicas criptográficas del objetivo 3.8 {#tecnicas}

### 23.1 Tokenization {#tokenizacion}

Un e-commerce necesita cobrar de nuevo a un cliente cada mes, pero guardar su número de tarjeta lo mete de lleno en el alcance de PCI DSS. La **tokenization** permite seguir cobrando sin guardar la tarjeta.

**La idea en una frase:** sustituye un dato sensible (el PAN de una tarjeta) por un **token** sin relación matemática con él. La correspondencia vive en un **token vault**, el único que puede revertirla (*detokenize*).

> [!ANALOGY] El guardarropa del teatro
> Entregas el abrigo y te dan una ficha numerada que no se parece en nada a él. Robada fuera del teatro no vale nada, y solo el guardarropa, con su registro, sabe qué abrigo es.
> *Dónde se rompe:* el guardarropa pasa a ser lo más valioso. El vault y lo que pueda detokenizar siguen en el alcance de PCI.

> [!HOW] Cómo se implanta en un e-commerce
> 1. La tarjeta se introduce en el iframe del proveedor de pagos (el PAN no toca tus servidores) o en un servicio de tokenización aislado.
> 2. El vault guarda el PAN cifrado y devuelve un token, a menudo con el mismo formato y los últimos 4 dígitos (`7302 5519 0863 1111`).
> 3. Pedidos, CRM y cobros recurrentes usan solo el token, y para cobrar el proveedor detokeniza. Los sistemas que solo ven tokens y están segmentados pueden salir del **CDE** (**scope reduction**).
> 4. La **vaultless tokenization** calcula el token con un algoritmo y una clave (por ejemplo, **format-preserving encryption FF1**). Matemáticamente es cifrado, y por eso exige gestión de claves.

![Tokenization, encryption y masking sobre un mismo PAN: funcionamiento, reversibilidad, impacto si los roban, PCI DSS y uso típico](../shared/img/w10-tokenizacion.svg)

> [!EXAM] Cómo lo verás en inglés
> *"...**reduce PCI DSS scope** while supporting **recurring payments**"* → **tokenization**; *"...agents must confirm the card without seeing the full number"* → **masking** (máximo BIN + últimos 4, requisito 3.4.1); *"...the app must recover the original value"* → **encryption**. **Trampas:** *"hash the PAN for recurring billing"* y *"tokenization removes PCI obligations"* (las **reduce**).

### 23.2 Obfuscation {#ofuscacion}

La **obfuscation** hace algo **difícil de entender**, no imposible. Incluye renombrar y aplanar el código (ofuscadores de JavaScript, ProGuard/R8), ocultar cadenas con una clave incrustada, Base64 o XOR. Encarece la ingeniería inversa (y los atacantes la usan para evadir la detección, objetivo 4.4), pero **no da confidencialidad**, porque el secreto viaja con el programa.

No la confundas con el borrado: en *"cryptographic erase/obfuscation"*, el borrado destruye la clave y la ofuscación solo disfraza. **Trampa:** *"store the API key obfuscated in the mobile app"*, porque se extrae con un descompilador.

### 23.3 Serialization y canonicalization {#serializacion}

La **serialization** convierte un objeto en bytes (JSON, XML, CBOR, protobuf). El problema aparece al firmar: como **firmas y hashes se calculan sobre bytes**, dos serializaciones del mismo objeto no verifican igual. La **canonicalization** fija una forma única antes de firmar.

```text El mismo objeto, tres SHA-256 distintos (salida real)
{"amount":100,"to":"bob"}        c53a456d4a88c05e2c407f78...
{"to":"bob","amount":100}        c1711049202b5a72aa7ae680...
{"amount": 100, "to": "bob"}     a7d1b8a5d6aa7279212c3b80...
```

Cada formato lo resuelve a su manera:

- **JWS/JWT** firma los bytes exactos de `base64url(header).base64url(payload)` y viaja con ellos.
- El **JSON Canonicalization Scheme** (RFC 8785) fija el orden de las claves y la forma de los números.
- **XML Signature** usa C14N. Si validas una parte y procesas otra, se abren los **signature wrapping attacks** contra SAML.
- X.509 firma estructuras **DER**, de codificación única.

> [!WHY] Relación con los deserialization attacks (objetivo 4.2)
> Deserializar datos no confiables con serializadores nativos (Java `ObjectInputStream`, Python `pickle`, .NET `BinaryFormatter`) puede ejecutar código del atacante. Las defensas son usar formatos de solo datos con esquema, listas de clases permitidas y **verificar la firma o el HMAC antes de deserializar**. En JWT, fija el algoritmo esperado (rechaza `alg: none` y la **algorithm confusion**) y recuerda que va firmado, **no cifrado**.

### 23.4 Hashing {#hashing}

Además de la integridad ([repaso](../semana-01-fundamentos/teoria-cripto-pki.md#hash)), el hash aparece en muchos sitios: en **HMAC** (integridad con clave en APIs y webhooks), en las contraseñas con key stretching (§2), en los **Merkle trees** (blockchain, Certificate Transparency, Git) y en file integrity monitoring.

Un detalle avanzado: `hash(secreto ‖ mensaje)` con SHA-256 es vulnerable a **length extension**, así que usa HMAC o SHA-3. Y MD5 y SHA-1 tienen colisiones prácticas.

### 23.5 One-time pad {#one-time-pad}

El **one-time pad** (XOR con una clave) es el único cifrado con **perfect secrecy** demostrada (Shannon, 1949). Pero solo lo es si se cumplen cuatro condiciones a la vez: la clave es **verdaderamente aleatoria**, **al menos tan larga** como el mensaje, se usa **una sola vez** y se mantiene **secreta**.

Si la reutilizas, C₁ ⊕ C₂ = P₁ ⊕ P₂ (así descifró VENONA mensajes soviéticos). Y no autentica nada. Repartir claves tan largas lo relega a nichos. **Ojo con la sigla:** en autenticación, OTP es *one-time password*.

### 23.6 Symmetric, asymmetric y lightweight: elegir el algoritmo {#seleccion-algoritmos}

Esta tabla es la chuleta de elección: para cada necesidad, lo que se recomienda y lo que el examen espera que descartes.

| Necesidad | Elige | Evita |
|---|---|---|
| Volumen (disco, BD, tráfico) | **Symmetric** AEAD: AES-256-GCM | DES, 3DES, RC4, AES-ECB, CBC sin MAC |
| Sin AES por hardware o IoT | ChaCha20-Poly1305, **Ascon-AEAD128** | Cifrados propios, XOR |
| Acordar claves | **Asymmetric**: ECDHE (X25519) + ML-KEM híbrido | RSA key transport, DH de 1024 bits |
| Firmar | ECDSA, Ed25519; ML-DSA o SLH-DSA | RSA-1024, firmas con MD5 o SHA-1 |
| Contraseñas e integridad | Argon2id (PBKDF2 si FIPS); HMAC-SHA-256 | Hash rápido, cifrado reversible, CRC32 |

La simétrica es rápida pero obliga a repartir la clave. La asimétrica resuelve el reparto y la firma, pero es lenta. Por eso casi todo es **híbrido**: asimétrica para acordar la clave y simétrica para el volumen. La **lightweight cryptography** es simétrica optimizada para recursos mínimos.

## 24. Comparativas y decisiones {#decisiones}

Esta tabla es el repaso final de la semana: a la izquierda, la pista que suele aparecer en el enunciado, y a la derecha, la técnica que casi siempre corresponde. Si dudas entre dos, vuelve a la sección indicada por el concepto.

| Si el escenario dice... | Elige |
|---|---|
| *"recording traffic"*, *"20-year confidentiality"* / *"FIRST step"* | Híbrido con **ML-KEM** / **cryptographic inventory (CBOM)** |
| *"offline cracking of stolen hashes"* | **Argon2id** (PBKDF2 si FIPS) |
| *"no single custodian"* + *"tolerate missing custodians"* | **Shamir M-of-N** |
| *"compute on encrypted data"* / *"several parties, no sharing"* | **Homomorphic** / **SMPC** |
| *"past sessions safe if the key leaks"* | **Forward secrecy** (ECDHE, TLS 1.3) |
| *"header readable but tamper-evident"* | **AEAD** con **AAD** |
| *"master key never leaves the HSM"* | **Envelope encryption** |
| *"both sides authenticate"* | **mTLS** |
| *"DBA must not see the data"* / *"cloud admins, data in memory"* | **Field-level encryption** / **confidential computing** |
| *"legacy app cannot be modified"* / *"prove who approved"* | **IPsec tunnel** / **firma digital** + timestamp |
| *"outside GDPR scope"* / *"re-identify if needed"* | **Anonymization** / **pseudonymization** |
| *"SSDs returned to the lessor"* / *"AitM bypasses push MFA"* | **Cryptographic erase** / **FIDO2 passkeys** |
| *"valid after the certificate expires"* / *"built by the trusted pipeline"* | **Timestamping** / **SLSA provenance** |
| *"reduce PCI scope"* / *"battery-powered sensor"* | **Tokenization** / **Ascon-AEAD128** |

## Resumen en inglés (Read it like the exam) {#resumen-en}

**Post-quantum cryptography (PQC)** replaces the public-key algorithms that **Shor's algorithm** breaks (RSA, Diffie-Hellman, ECDH, ECDSA). Symmetric ciphers are only weakened by **Grover's algorithm**, so **AES-256** stays strong. Because adversaries can **harvest now and decrypt later**, organizations should **inventory** their cryptography in a **CBOM**, prioritize long-lived data and deploy **hybrid key exchange** such as **X25519MLKEM768** (ML-KEM, FIPS 203) before moving signatures to **ML-DSA** (FIPS 204) or **SLH-DSA** (FIPS 205). **Crypto agility** keeps future migrations cheap.

**Key stretching** (Argon2id, PBKDF2) makes offline cracking expensive, and **Shamir's Secret Sharing** splits a key **M-of-N**. **Homomorphic encryption** computes on ciphertext, while **secure multiparty computation** lets several parties compute without revealing their inputs. **Forward secrecy** uses **ephemeral** keys, so a stolen server key cannot decrypt past sessions. **AEAD** modes (AES-GCM, ChaCha20-Poly1305) authenticate **associated data** and fail badly on **nonce reuse**. **Envelope encryption** wraps a **DEK** with a **KEK** that never leaves the HSM, and **mTLS** gives **mutual authentication**.

For use cases, match the control to the **data state**: **tokenization** reduces PCI DSS scope, **cryptographic erase** sanitizes SSDs and cloud data, **FIDO2 passkeys** provide **phishing-resistant** login, and **code signing** with **SLSA provenance** protects software integrity.

## Glosario de la semana {#glosario}

:::glossary w10

## Cobertura de objetivos {#cobertura}

| Sub-tema oficial (EN) | Dónde se explica |
|---|---|
| **3.7** Post-quantum cryptography (PQC) | [§1](#pqc) |
| Post-quantum vs. Diffie-Hellman and elliptic curve cryptography (ECC) | [§1.4](#pqc-vs-ecc) |
| Resistance to quantum computing decryption attack | [§1.1](#shor-grover), [§1.2](#hndl) |
| Emerging implementations | [§1.5](#pqc-implementaciones) |
| Key stretching | [§2](#key-stretching) |
| Key splitting | [§3](#key-splitting) |
| Homomorphic encryption | [§4](#homomorphic) |
| Forward secrecy | [§6](#forward-secrecy) |
| Hardware acceleration | [§9](#hardware-acceleration) |
| Envelope encryption | [§8](#envelope) |
| Performance vs. security | [§10](#performance-vs-security) |
| Secure multiparty computation | [§5](#smpc) |
| Authenticated encryption with associated data (AEAD) | [§7](#aead) |
| Mutual authentication | [§11](#mtls) |
| **3.8** Data at rest | [§12.1](#data-at-rest) |
| Data in transit: Encrypted tunnels, Web services | [§12.2](#data-in-transit) |
| Data in use/processing | [§12.3](#data-in-use) |
| Secure email | [§13](#secure-email) |
| Immutable databases/blockchain | [§15](#blockchain) |
| Non-repudiation | [§14](#no-repudio) |
| Privacy applications | [§16](#privacidad) |
| Legal/regulatory considerations | [§17](#legal-regulatorio) |
| Resource considerations | [§18](#lightweight) |
| Data sanitization | [§19](#sanitizacion) |
| Data anonymization | [§16](#privacidad) |
| Certificate-based authentication | [§20.1](#certificate-based) |
| Passwordless authentication | [§20.2](#passwordless) |
| Software provenance | [§21](#provenance) |
| Software/code integrity | [§21](#provenance) |
| Centralized vs. decentralized key management | [§22](#key-management) |
| Tokenization | [§23.1](#tokenizacion) |
| Code signing | [§21](#code-signing) |
| Cryptographic erase/obfuscation | [§19](#sanitizacion), [§23.2](#ofuscacion) |
| Digital signatures | [§14](#no-repudio) |
| Obfuscation | [§23.2](#ofuscacion) |
| Serialization | [§23.3](#serializacion) |
| Hashing | [§23.4](#hashing) |
| One-time pad | [§23.5](#one-time-pad) |
| Symmetric cryptography | [§23.6](#seleccion-algoritmos) |
| Asymmetric cryptography | [§23.6](#seleccion-algoritmos) |
| Lightweight cryptography | [§18](#lightweight) |

## Practica {#practica}

- [Preguntas interactivas del objetivo 3.7](../evaluaciones/practica.html?obj=3.7)
- [Preguntas interactivas del objetivo 3.8](../evaluaciones/practica.html?obj=3.8)
- Lab: [Lab 07 — Crypto architecture review](../labs/lab-07-crypto-analysis/index.html)
- Repaso: [Fundamentos de criptografía y PKI](../semana-01-fundamentos/teoria-cripto-pki.md) y el [plan de la semana](README.md)
