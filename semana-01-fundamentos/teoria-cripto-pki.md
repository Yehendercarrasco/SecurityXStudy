# Fundamentos: criptografía y PKI desde cero (Cryptography & PKI fundamentals)

> [!KEY] Qué vas a dominar
> Al terminar este módulo podrás explicar, paso a paso y sin huecos, **por qué tu navegador confía en un sitio web**: qué es de verdad una clave pública y una privada, qué contiene un certificado, qué hace una CA, cómo se firma algo, cómo dos máquinas que nunca se han visto acuerdan una clave delante de todo Internet y cómo se revoca un certificado robado.
>
> Es la base de la **semana 05** (PKI empresarial, 2.4), la **semana 08** (errores de TLS y PKI, 3.3) y la **semana 10** (criptografía avanzada, 3.7 y 3.8). En el examen, la mitad de las preguntas de cripto se reducen a una sola pregunta: *¿qué herramienta da la propiedad que pide el escenario y quién usa qué clave?*

:::toc

## 0. Para qué sirve todo esto {#para-que}

**La idea en una frase:** la criptografía no es "una cosa"; es una caja con seis herramientas distintas, y cada una resuelve un problema distinto.

Imagina que le mandas un mensaje a tu banco a través de una red que no controlas: el wifi de un aeropuerto, el router de tu operador, decenas de equipos intermedios. En ese trayecto pueden pasar cuatro cosas malas, y cada una pide una defensa distinta. Por eso, antes de hablar de claves, conviene fijar los cuatro problemas que queremos resolver. El examen los nombra siempre en inglés.

Esta tabla es la base de todo el módulo: para cada propiedad, la pregunta que responde y un ejemplo cotidiano.

| Propiedad (EN) | Pregunta que responde | Ejemplo |
|---|---|---|
| **Confidentiality** | ¿Puede leerlo alguien que no debe? | Nadie en la red ve tu contraseña |
| **Integrity** | ¿Ha cambiado algo por el camino? | Nadie cambió "100 EUR" por "900 EUR" |
| **Authenticity** (origen) | ¿Viene de quien dice venir? | El correo es de verdad de tu banco |
| **Non-repudiation** | ¿Puede el autor negar que lo hizo? | El cliente firmó el contrato y no puede decir "yo no fui" |

Fíjate en que ninguna herramienta resuelve las cuatro a la vez. Un hash comprueba que nada cambió, pero no oculta nada; un cifrado oculta, pero no prueba quién escribió el mensaje. Las secciones siguientes van construyendo las piezas una a una, y al final se combinan en TLS.

![Las seis herramientas criptográficas y qué propiedad aporta cada una. Fíjate en que solo la firma digital da no repudio.](../shared/img/w01-cripto-herramientas.svg)

> [!EXAM] El patrón de pregunta más repetido
> *"A security engineer needs to ensure that ... Which of the following BEST meets this requirement?"* Casi siempre la respuesta sale de esta tabla mental:
> - Piden **confidentiality** → cifrado (*encryption*). Mucho volumen → simétrico (AES). Para un destinatario concreto → su clave pública (en la práctica, cifrado híbrido).
> - Piden **integrity** → *hashing* (o firma si además importa el origen).
> - Piden **authenticity + non-repudiation** → *digital signature*.
> - Piden autenticar mensajes entre dos sistemas que comparten un secreto → **HMAC**.
> - **Pista del enunciado:** "*cannot deny*", "*proof of origin*", "*legally binding*" → **non-repudiation → digital signature**.

## 1. Encoding no es cifrado {#encoding}

**La idea en una frase:** *encoding* (codificar) solo cambia la forma de escribir los datos para que viajen bien; no tiene clave y cualquiera lo revierte.

Muchos sistemas antiguos, como el correo electrónico, se diseñaron para transportar solo texto. Si querías adjuntar una foto, que son bytes arbitrarios, esos bytes podían romperse por el camino. La solución fue **Base64**: un esquema que convierte cualquier secuencia de bytes en letras, números y unos pocos símbolos imprimibles. Cada 3 bytes originales se convierten en 4 caracteres, así que el resultado ocupa algo más.

Hoy lo encuentras en adjuntos de correo, en tokens JWT y, sobre todo para este módulo, en los archivos `.pem` de certificados y claves: lo que ves entre `-----BEGIN ...-----` y `-----END ...-----` es Base64 de un contenido binario. Mira un ejemplo, donde cualquiera puede ir y volver sin ninguna clave.

```bash
$ echo -n "hola" | base64
aG9sYQ==
$ echo "aG9sYQ==" | base64 -d
hola
```

> [!MYTH] "Lo vi en Base64, así que estaba cifrado"
> No. Si un sistema "protege" una contraseña guardándola en Base64, la contraseña está en claro a todos los efectos, porque deshacerlo es un comando de una línea y no hace falta ningún secreto. En el examen, *encoding* y *obfuscation* aparecen como **distractores** cuando la pregunta pide confidencialidad real.

## 2. Hash: la huella digital de los datos {#hash}

**La idea en una frase:** una **hash function** (*función hash*) convierte cualquier dato, sea una palabra o un disco de 1 TB, en una huella de tamaño fijo. La misma entrada da siempre la misma huella y no hay forma práctica de volver atrás.

¿Cómo compruebas que un archivo de 4 GB que descargaste es idéntico al original, sin comparar byte a byte los 4 GB? Necesitas algo pequeño que lo represente de forma fiable. Eso es un hash: una "huella dactilar" del archivo, tan corta que cabe en una línea y tan sensible que cambia por completo si el archivo cambia en un solo bit.

> [!ANALOGY] La licuadora
> Meter fruta en una licuadora es fácil, y con la misma receta siempre sale el mismo batido. Pero nadie puede "deslicuar" el batido para recuperar la fresa entera. Y si cambias **una sola** semilla, el batido sabe completamente distinto: es el **avalanche effect** (efecto avalancha).
>
> *Dónde se rompe la analogía:* un batido no tiene tamaño fijo; un hash sí (SHA-256 siempre da 256 bits).

La analogía da la intuición; ahora, qué ocurre de verdad dentro del algoritmo.

> [!HOW] Qué ocurre realmente
> 1. El algoritmo (p. ej. **SHA-256**) rellena el mensaje (*padding*) hasta que su longitud encaje y lo parte en bloques de 512 bits.
> 2. Cada bloque pasa por 64 rondas de mezcla (rotaciones, XOR, sumas) que actualizan un estado interno de 256 bits.
> 3. El estado final es el hash: 256 bits, que se escriben como 64 caracteres hexadecimales.
> 4. **No hay ninguna clave**: cualquiera puede calcularlo. Por eso un hash da integridad, pero no confidencialidad ni, por sí solo, autenticidad.

Míralo con datos reales (puedes repetirlo en tu terminal). Fíjate en que en el segundo comando solo cambió una mayúscula, y en los dos últimos, solo un número.

```bash
$ echo -n "hola" | sha256sum
b221d9dbb083a7f33428d7c2a3c3198ae925614d70210e28716ccaa7cd4ddb79
$ echo -n "Hola" | sha256sum            # solo cambió una mayúscula
e633f4fc79badea1dc5db970cf397c8248bac47cc3acf9915ba60b5d76b0e88f
$ echo -n "Transferir 100 EUR a Ana" | sha256sum
611ce8cad0e6dd2eb72f0d93dcae21577c6940cc1a2a46460b06ecb6ef716781
$ echo -n "Transferir 900 EUR a Ana" | sha256sum
782046f063fffd516ace47222eb3de6376824aa8efa2f65c5dde8e64098f053d
```

Un solo carácter distinto y las huellas no se parecen en nada. Eso es lo que permite detectar cualquier alteración, por pequeña que sea.

> [!WHY] ¿Por qué no se puede revertir?
> Porque se pierde información a propósito: infinitas entradas posibles caen en "solo" 2^256 salidas. Un buen hash garantiza tres cosas:
> - **Preimage resistance:** dada una huella, no hay atajo para encontrar una entrada que la produzca; solo queda probar a ciegas.
> - **Second-preimage resistance:** dado un documento, no puedes fabricar otro distinto con la misma huella.
> - **Collision resistance:** es inviable encontrar dos entradas cualesquiera con la misma huella.
>
> **MD5** y **SHA-1** están rotos precisamente porque se encontraron colisiones prácticas. Hoy se usan SHA-256, SHA-384, SHA-512 o SHA-3.

### Hash para contraseñas: salt y algoritmos lentos {#salt}

Cuando te registras en un sitio, el servidor no debería guardar tu contraseña, sino su hash: así, ni el propio administrador ni un ladrón de la base de datos pueden leerla directamente. Cuando haces login, el servidor calcula el hash de lo que escribes y lo compara con el guardado. Hasta aquí, bien. El problema es que un hash rápido como SHA-256 falla de dos maneras:

1. **Mismas contraseñas, mismas huellas.** Si mil usuarios usan `Verano2026!`, aparecen mil hashes idénticos. Además, existen tablas precalculadas de millones de contraseñas comunes con su hash (**rainbow tables**), de modo que el atacante no calcula nada: busca.
2. **Es demasiado rápido.** Una GPU calcula miles de millones de SHA-256 por segundo, así que probar diccionarios enteros es barato.

Tres piezas arreglan esto, y se combinan.

- **Salt:** un valor aleatorio único por usuario que se mezcla con la contraseña antes del hash y se guarda junto a él (no es secreto). Así, la misma contraseña produce huellas distintas y las rainbow tables dejan de servir.
- **Key stretching:** algoritmos diseñados para ser **lentos y costosos** a propósito: **bcrypt**, **scrypt**, **PBKDF2** y **Argon2id**. Para ti, verificar un login tarda 50 ms y no lo notas; para el atacante, probar mil millones de contraseñas se vuelve inviable.
- **Pepper:** un secreto adicional, el mismo para todos, guardado **fuera** de la base de datos (en un HSM o un vault). Si roban solo la base de datos, les falta una pieza.

> [!TRAP] Distractores típicos
> - "*Encrypt the passwords with AES-256*": el cifrado es reversible; si roban la clave, caen todas las contraseñas. Lo correcto es **salted hash + key stretching**.
> - "*Store SHA-256 hashes of the passwords*": mejor que en claro, pero sin salt y rápido. El examen espera **bcrypt/Argon2/PBKDF2 con salt**.
> - "*Use MD5 for file integrity of critical software*": débil por colisiones; usa SHA-256 o, mejor, una firma de código.

### HMAC: hash con un secreto compartido {#hmac}

Un hash tiene una debilidad: como no lleva clave, cualquiera que modifique un mensaje puede recalcular también su hash y que todo parezca coherente. Si Ana y Beto comparten una clave secreta, pueden cerrar ese hueco con un **HMAC** (*Hash-based Message Authentication Code*): un hash del mensaje mezclado con esa clave. Ana envía el mensaje junto con su HMAC; Beto lo recalcula con la misma clave y, si coincide, sabe que el mensaje está intacto y que lo generó **alguien que conoce la clave**.

- Da **integrity + authenticity**.
- **No** da *non-repudiation*: como los dos tienen la clave, cualquiera de los dos pudo generarlo.
- Lo verás en webhooks de APIs (`X-Signature: sha256=...`), tokens JWT con `HS256` y dentro de TLS (el mensaje *Finished*).

> [!QUIZ] Si un atacante cambia un archivo de descarga y también su hash publicado en la misma web, ¿el hash te protege?
> No. Un hash solo prueba integridad si lo obtienes por un **canal confiable**. Si el atacante controla los dos, hace falta una **digital signature**: el atacante no tiene la clave privada del publicador y no puede fabricar una firma válida.

## 3. Cifrado simétrico: una sola llave {#simetrica}

**La idea en una frase:** en el cifrado **symmetric** la **misma clave** cierra y abre; es rapidísimo, y por eso cifra el 99,9 % de los datos del mundo.

Es la forma más intuitiva de guardar un secreto: lo cierras con una llave y quien tenga esa llave lo abre. Es la que usa tu disco cifrado, tu wifi con WPA2 o WPA3 y el tráfico de cada página HTTPS una vez establecida la conexión.

> [!ANALOGY] El candado con llaves copiadas
> Tú y tu socio tenéis copias de la misma llave de un candado. Cualquiera de los dos cierra la caja y cualquiera de los dos la abre. Funciona de maravilla… si conseguís haceros llegar la copia de la llave sin que nadie la duplique por el camino.

En la práctica, la "llave" es solo una cadena de bytes (por ejemplo, 32 bytes aleatorios para AES-256) que vive en memoria o en un archivo, y el "candado" es un algoritmo público. Lo que mantiene el secreto es la clave, nunca el algoritmo.

> [!HOW] Cómo funciona AES
> 1. **AES** (*Advanced Encryption Standard*) es un **block cipher**: trabaja en bloques de 128 bits, con claves de 128, 192 o 256 bits.
> 2. Cada bloque pasa por 10, 12 o 14 rondas (según el tamaño de la clave) de sustituciones y permutaciones mezcladas con la clave.
> 3. Un **mode of operation** decide cómo encadenar bloques. **GCM** (*Galois/Counter Mode*) además añade una etiqueta de autenticación: es **AEAD** (*authenticated encryption*), que da confidencialidad **e** integridad a la vez. El modo **ECB** está prohibido: bloques iguales producen cifrados iguales y se ven los patrones.
> 4. Los procesadores modernos tienen instrucciones dedicadas (**AES-NI**), así que cifrar gigabytes por segundo es normal.
> 5. Alternativa muy usada en móviles: **ChaCha20-Poly1305**, un *stream cipher* también AEAD.

**El gran problema: la distribución de claves (key distribution).** Todo lo anterior funciona si los dos extremos ya tienen la clave. Pero ¿cómo le haces llegar la clave al otro? Si la mandas por la red, quien escuche la tiene. Si os veis en persona, no escala: con *n* personas que quieren hablar de dos en dos hacen falta n·(n−1)/2 claves; 100 personas son **4.950** claves y 1.000 personas, **499.500**. La criptografía asimétrica nació precisamente para resolver esto.

> [!EXAM] Cómo lo verás en inglés
> - *shared secret*, *pre-shared key (PSK)*, *symmetric key*, *bulk encryption*, *session key*.
> - "*Encrypt large volumes of data at rest with minimal performance impact*" → **AES (symmetric)**.
> - "*Which provides BOTH confidentiality and integrity?*" → **AEAD: AES-GCM / ChaCha20-Poly1305**.

## 4. Cifrado asimétrico: el par de claves {#asimetrica}

**La idea en una frase:** en el cifrado **asymmetric** (o de **public-key cryptography**) cada persona tiene **dos claves unidas matemáticamente**, una pública y una privada; lo que hace una solo lo deshace la otra, y conocer la pública no permite deducir la privada.

La idea tiene casi cincuenta años y parece magia: ¿cómo puede alguien enviarte un secreto sin haber compartido nada contigo antes? La respuesta es que la clave que cierra y la que abre son distintas. Tú publicas la que cierra, y la que abre no sale nunca de tu poder.

### 4.1 Qué es realmente un par de claves {#que-es-una-clave}

> [!MYTH] "La clave pública es un archivo creado con un código encriptado con SHA-256"
> Es una intuición muy común, pero no es así. Una clave **no es un archivo cifrado**: es uno o varios **números enormes** generados por un algoritmo matemático (RSA o curvas elípticas). Las dos claves **nacen juntas** en el mismo instante y en el mismo equipo.
>
> ¿Dónde aparece entonces SHA-256? En dos sitios que conviene no mezclar: (1) cuando una CA **firma** un certificado, firma el **hash SHA-256** de su contenido (verás `ecdsa-with-SHA256` o `sha256WithRSAEncryption`), y (2) la **huella** (*fingerprint*) con la que identificamos un certificado es su hash SHA-256. El hash participa en la firma, no en la creación de la clave.

Veamos cómo nace cada tipo de par. Empezamos con **RSA** (el clásico), que se apoya en una asimetría de la aritmética: multiplicar es fácil, pero deshacer la multiplicación no.

1. El equipo genera dos números primos gigantes y secretos, *p* y *q* (unos 1.024 bits cada uno para RSA-2048).
2. Los multiplica: *n = p × q*. Multiplicar es instantáneo.
3. La **clave pública** es el par (*n*, *e*), donde *e* suele ser 65537.
4. La **clave privada** es un número *d* que solo se puede calcular si conoces *p* y *q*.
5. La seguridad descansa en una asimetría: **multiplicar es fácil; factorizar *n* para recuperar *p* y *q* es inviable** con números de ese tamaño. Es una *trapdoor function* (función con trampilla): un camino de ida fácil y un camino de vuelta que solo se abre si conoces el secreto.

Las **curvas elípticas (ECC)**, lo habitual hoy, usan otra asimetría matemática pero con la misma filosofía:

1. La clave privada es un número aleatorio de 256 bits, *k*.
2. La clave pública es un punto de la curva: *Q = k × G* (sumar el punto base *G* consigo mismo *k* veces, con atajos).
3. Ir de *k* a *Q* es rápido; ir de *Q* a *k* (el *discrete logarithm problem*) es inviable.
4. Ventaja: claves mucho más cortas para la misma seguridad (ECC P-256 ≈ RSA-3072 ≈ 128 bits de seguridad).

Ahora, lo tangible. En el disco, una clave es un archivo de texto con un bloque Base64 entre marcas `BEGIN`/`END`, igual que cualquier `.pem`. Así se ve una clave pública real (curva P-256) generada para este curso:

```bash openssl
$ openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-256 -out server.key   # privada
$ openssl pkey -in server.key -pubout -out server.pub                              # deriva la pública
$ cat server.pub
-----BEGIN PUBLIC KEY-----
MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAExwokJFsI7PhG5lE+/7YMZbtHX9pT
/ZvDgS9JGqBulVZ+7L/DBSmgQ8NjR379VXlcrwKZSo5wPuc/XjhHOg26TA==
-----END PUBLIC KEY-----
```

Ese bloque de letras es **Base64** (encoding, sección 1) de una estructura binaria (ASN.1/DER) que dice: "algoritmo: curva P-256; punto público: 04:c7:0a:24…". No está cifrada: es pública por definición. El archivo `server.key` tiene la misma forma, pero con la marca `BEGIN PRIVATE KEY`, y ese sí hay que proteger. La clave **privada** puede guardarse cifrada con una contraseña (formato PKCS#8 cifrado); de ahí viene en parte la confusión de que "las claves son archivos cifrados".

### 4.2 Dos usos opuestos: el buzón y el sello {#buzon-y-sello}

Con un solo par de claves puedes hacer dos cosas opuestas, y casi todo el examen consiste en no mezclarlas. La analogía del buzón es exactamente la correcta para el **cifrado**. Solo hay que completarla con su gemela, el **sello**, para la **firma**:

![Un mismo par de claves sirve para dos cosas opuestas. Para CIFRAR usas la pública del destinatario (el buzón); para FIRMAR usas tu propia privada (el sello).](../shared/img/w01-buzon-y-sello.svg)

> [!ANALOGY] El buzón (cifrar → confidencialidad)
> La **clave pública de Ana** es la **ranura de su buzón**: Ana la publica y cualquiera puede meter cartas (cifrar mensajes para ella). La **clave privada de Ana** es la **llave del buzón**: solo ella puede sacarlas. Ni siquiera Beto, que metió su propia carta, puede recuperarla una vez dentro.
>
> *Dónde se rompe:* un buzón físico se puede forzar; romper la matemática de una clave de 256 bits de ECC no es viable. Y el "buzón" se copia gratis: la clave pública se reparte a millones de personas sin que pierda seguridad.

> [!ANALOGY] El sello de lacre (firmar → autenticidad + no repudio)
> La **clave privada de Ana** es su **sello personal de lacre**: solo ella lo tiene y solo ella puede sellar. La **clave pública de Ana** es la **muestra pública del sello**: todo el mundo sabe cómo es y puede comprobar que un documento lleva el sello auténtico. Si alguien cambia una coma del documento, el sello "deja de cuadrar".
>
> *Dónde se rompe:* un sello físico es el mismo para todos los documentos; una firma digital es distinta para cada documento, porque se calcula sobre su hash.

**¿Quién usa qué clave?** Es, literalmente, la pregunta de cripto más repetida del examen. La tabla te la resuelve de un vistazo: lee la primera columna como lo que quieres lograr y la segunda como la clave que debes tener en la mano.

| Quiero… | Uso la clave… | Propiedad |
|---|---|---|
| Enviar algo **confidencial a Ana** | **pública de Ana** | Confidentiality |
| Leer lo que me enviaron a mí (Ana) | **privada de Ana** | — |
| **Firmar** algo como Ana | **privada de Ana** | Authenticity + integrity + non-repudiation |
| **Verificar** la firma de Ana | **pública de Ana** | — |

Regla mnemotécnica: **"la pública es para cerrarle algo a alguien; la privada es para demostrar que eres tú"**.

> [!TRAP] El distractor clásico
> "*The sender encrypts the message with the sender's private key to ensure confidentiality*". Falso: lo "cifrado" con tu privada lo descifra **cualquiera** con tu pública, así que no hay confidencialidad. Eso, en todo caso, es una firma. Para confidencialidad se usa la **pública del destinatario**.

> [!NOTE] Un matiz para cuando te pregunten "cómo funciona la firma"
> En RSA de libro de texto, firmar se parece matemáticamente a "cifrar el hash con la privada". En algoritmos como ECDSA o Ed25519 no hay ningún "cifrado": es una operación de firma propia. En el examen la frase correcta es *"the sender **signs** the hash with its private key"*.

### 4.3 Por qué no lo ciframos todo con asimétrica {#por-que-lenta}

Si la asimétrica resuelve la distribución de claves, ¿por qué no usarla siempre? Por tres razones prácticas.

- **Es lenta:** las operaciones con números de cientos de dígitos son cientos o miles de veces más costosas que AES.
- **Tiene límite de tamaño:** con RSA-2048 y el relleno moderno (OAEP con SHA-256) solo puedes cifrar **190 bytes** de una vez. Una foto no cabe.
- **Tamaños equivalentes** (NIST SP 800-57): RSA-2048 ≈ 112 bits de seguridad; RSA-3072 ≈ ECC P-256 ≈ AES-128; ECC P-384 ≈ AES-192.

La conclusión es que la asimétrica no se usa para cifrar datos, sino para **mover o acordar una clave simétrica** y para **firmar**. Las dos secciones siguientes muestran cómo.

> [!EXAM] Cómo lo verás en inglés
> - *key pair*, *public key*, *private key*, *asymmetric algorithm*, *key length*, *elliptic curve*.
> - "*Which of the following keys should be used to encrypt a message so that ONLY the recipient can read it?*" → **the recipient's public key**.
> - "*... to verify the integrity and origin of a software update?*" → **the publisher's public key** (verificación de firma).
> - "*Smaller keys with equivalent strength, ideal for mobile/IoT*" → **ECC**.

## 5. Cifrado híbrido: el sobre digital {#hibrido}

**La idea en una frase:** se cifra el contenido con una clave simétrica nueva y aleatoria, y solo esa clave pequeña se protege con la clave pública del destinatario.

Tenemos dos herramientas con defectos opuestos: la simétrica es rápida pero no sabe cómo entregar su clave, y la asimétrica sabe entregar secretos pero es lenta y solo admite mensajes diminutos. La solución es usar cada una donde brilla: la rápida para el archivo grande y la lenta solo para proteger la clave pequeña que lo abre. Es como enviar un tesoro en una caja fuerte enorme y meter la llave de la caja en un buzón.

![Cifrado híbrido o "digital envelope": la caja fuerte grande (AES) viaja junto a su llave, guardada dentro del buzón del destinatario (su clave pública).](../shared/img/w01-hibrido.svg)

> [!STEPS] El sobre digital paso a paso
> 1. Beto genera una **session key** aleatoria de AES-256 (32 bytes). Es nueva en cada envío y no se reutiliza.
> 2. Cifra el archivo grande con AES y esa clave: rápido, aunque el archivo pese gigabytes.
> 3. Cifra **solo la session key** con la **clave pública de Ana**: el resultado se llama *wrapped key*. Solo son 32 bytes, así que cabe de sobra en el límite de RSA.
> 4. Envía las dos cosas juntas: datos cifrados + clave envuelta. Puede hacerlo por un canal inseguro, porque lo único que permite abrir la caja está dentro del buzón de Ana.
> 5. Ana abre la clave envuelta con su **privada** y recupera la session key.
> 6. Descifra el archivo con AES.

Así funcionan **PGP** y **S/MIME** en el correo, y la misma idea, con una clave maestra en un KMS en lugar de una pública, es la **envelope encryption** de la nube que verás en la semana 10 (DEK y KEK).

> [!QUIZ] Un correo S/MIME cifrado se envía a 3 destinatarios. ¿Cuántas veces se cifra el cuerpo del mensaje?
> **Una sola vez**, con una session key simétrica. Lo que se cifra tres veces es la **session key**: una vez con la clave pública de cada destinatario. Por eso añadir destinatarios apenas aumenta el tamaño del mensaje.

## 6. Diffie-Hellman: acordar un secreto en público {#diffie-hellman}

**La idea en una frase:** con **Diffie-Hellman (DH)** dos equipos que nunca se han visto calculan el mismo secreto intercambiando solo valores públicos; la clave nunca viaja por la red.

Hasta ahora hemos entregado la clave de sesión dentro de un buzón. Pero existe una idea aún más elegante: ¿y si la clave no se envía nunca, sino que cada lado la calcula por su cuenta? Dos personas hablando a gritos en una sala llena de gente pueden acabar compartiendo un secreto que nadie más conoce. Eso es DH, y es la forma en que TLS 1.3 obtiene sus claves.

![Diffie-Hellman con la analogía de las pinturas: mezclar es fácil, separar una mezcla es imposible. Abajo, los mismos pasos con números reales pequeños.](../shared/img/w01-diffie-hellman.svg)

> [!ANALOGY] La mezcla de pinturas
> 1. Ana y Beto acuerdan en público un color base: amarillo.
> 2. Cada uno elige en secreto un color propio: Ana, rojo; Beto, azul.
> 3. Cada uno mezcla el amarillo con su secreto y envía la mezcla: Ana manda naranja y Beto, verde. Eve, que espía, ve amarillo, naranja y verde.
> 4. Cada uno añade **su** secreto a la mezcla que recibió: Ana, rojo al verde; Beto, azul al naranja. Los dos obtienen **el mismo marrón**.
> 5. Eve no puede reproducirlo: tendría que "desmezclar" el naranja para sacar el rojo, y eso es inviable.

Ahora lo mismo con aritmética real. Las pinturas son "mezclar", y la operación equivalente es elevar a una potencia y quedarse con el resto de una división (módulo): fácil de calcular, pero imposible de deshacer a gran escala.

> [!HOW] Con números de verdad (pequeños para que se vean)
> Parámetros públicos: p = 23 y g = 5. Ana elige en secreto a = 6 y Beto, b = 15.
> 1. Ana envía A = 5^6 mod 23 = **8**.
> 2. Beto envía B = 5^15 mod 23 = **19**.
> 3. Ana calcula 19^6 mod 23 = **2**.
> 4. Beto calcula 8^15 mod 23 = **2**.
>
> El secreto compartido es 2 y nunca viajó por la red. En la vida real se usan números de 2.048 bits o más, o bien la versión con curvas elípticas (**ECDH**, por ejemplo **X25519**), con la que calcular *a* a partir de *A* es inviable.

**El punto débil: DH no sabe con quién habla.** Si Eve se coloca en medio y hace un intercambio DH con Ana y otro con Beto, cada uno cree hablar con el otro: es un **man-in-the-middle (MITM)**. La solución es **autenticar** el intercambio: el servidor **firma** sus valores DH con la clave privada de su certificado. Eso es exactamente lo que hace TLS 1.3 (sección 11).

### Forward secrecy: claves de usar y tirar {#forward-secrecy}

Piensa en un ladrón que graba hoy todo tu tráfico cifrado y espera. Si en cada sesión se generan valores DH **nuevos** y se borran al terminar (**ephemeral**: DHE o ECDHE), ocurre algo muy valioso. Aunque mañana alguien robe la clave privada del servidor, **no podrá descifrar las sesiones que grabó ayer**, porque las claves de esas sesiones ya no existen en ningún sitio. Esa propiedad se llama **forward secrecy** (o *perfect forward secrecy*, PFS).

> [!WHY] ¿Por qué tanta insistencia en "efímero"?
> Porque existe la estrategia *"harvest now, decrypt later"*: grabar hoy tráfico cifrado con la esperanza de obtener la clave mañana (por un robo, una orden judicial o la computación cuántica). Sin forward secrecy, una sola clave robada abre años de tráfico grabado. Con ECDHE efímero, cada sesión es una caja fuerte distinta cuya llave se destruyó.

> [!EXAM] Cómo lo verás en inglés
> - *key exchange*, *key agreement*, *ephemeral*, *ECDHE*, *(perfect) forward secrecy*.
> - "*Ensure that compromise of the server's long-term private key does NOT expose previously recorded sessions*" → **forward secrecy / ephemeral Diffie-Hellman**.
> - "*Two parties must establish a shared key over an untrusted network*" → **Diffie-Hellman / ECDH**.

## 7. Firma digital paso a paso {#firma-digital}

**La idea en una frase:** firmar es calcular el hash de un documento y procesarlo con tu clave privada; cualquiera puede comprobarlo con tu clave pública, y si cambia un solo bit, la verificación falla.

Una firma en papel demuestra que tú estuviste ahí, pero se puede copiar de un documento a otro. Una firma digital resuelve ambas cosas: está ligada al contenido exacto del documento y solo puede producirla quien tiene la clave privada. Reúne las dos herramientas que ya conoces, el hash (sección 2) y el par de claves (sección 4).

![El emisor firma el hash con su clave privada; el receptor recalcula el hash y verifica la firma con la clave pública del emisor.](../shared/img/w01-firma-digital.svg)

> [!STEPS] Firmar y verificar
> **Firmar (Ana):**
> 1. Calcula el hash SHA-256 del documento, para obtener una huella pequeña de tamaño fijo.
> 2. Firma ese hash con su **clave privada** → obtiene la *signature*. Esto es lo que nadie más puede hacer.
> 3. Envía el documento + la firma (+ normalmente su certificado, para que el receptor tenga a mano su clave pública).
>
> **Verificar (cualquiera):**
> 1. Recalcula el hash del documento recibido, con el mismo algoritmo.
> 2. Verifica la firma con la **clave pública de Ana**, que saca de su certificado. La verificación comprueba que la firma corresponde a ese hash.
> 3. Si todo cuadra, hay **integridad** (no cambió), **autenticidad** (lo firmó quien tiene la privada de Ana) y **no repudio** (solo Ana tiene esa privada; no puede negar que firmó).

En la práctica, la firma es un archivo binario pequeño (en este ejemplo, `doc.sig`) o un bloque de bytes dentro de otro formato, como un certificado. Puedes comprobarlo con OpenSSL.

> [!REAL] Pruébalo con OpenSSL (salida real)
> ```bash
> $ printf "Transferir 100 EUR a Ana" > doc.txt
> $ openssl dgst -sha256 -sign server.key -out doc.sig doc.txt       # firmar con la privada
> $ openssl dgst -sha256 -verify server.pub -signature doc.sig doc.txt
> Verified OK
> $ printf "Transferir 900 EUR a Ana" > doc2.txt                      # documento alterado
> $ openssl dgst -sha256 -verify server.pub -signature doc.sig doc2.txt
> Verification failure
> ```

> [!WHY] ¿Por qué se firma el hash y no el documento entero?
> Por velocidad y por tamaño: el hash siempre mide 256 bits, sea el documento de 1 KB o de 10 GB, y la operación asimétrica es cara. Como el hash cambia con cualquier modificación, firmar el hash equivale a firmar el documento.

**Dónde verás firmas digitales:** en los propios certificados (la CA los firma), en el **code signing** (Windows comprueba que un `.exe` lo publicó Microsoft o tu proveedor), en el correo con **S/MIME** o PGP, en las actualizaciones de firmware, en los paquetes de Linux, en los tokens JWT `RS256`/`ES256`, en DNSSEC, en DKIM… y en cada handshake TLS.

> [!EXAM] Cómo lo verás en inglés
> - *digitally sign*, *signature verification*, *code signing certificate*, *non-repudiation*, *tamper-evident*.
> - "*The developer must prove that the software package has not been altered and originates from the company*" → **code signing (digital signature)**.
> - Si el escenario solo pide integridad entre dos sistemas que comparten clave y **no** menciona no repudio, **HMAC** es más simple y suele ser la respuesta.

## 8. El problema de la confianza: certificados {#certificados}

Todo lo anterior tiene un agujero: **¿cómo sé que una clave pública es de verdad de Ana?** Si un atacante te da *su* clave pública diciendo "soy Ana", cifrarás para él y aceptarás firmas suyas. En la analogía: alguien quita el buzón de Ana y pone el suyo con el cartel "ANA". Una clave pública son solo números, y unos números no llevan escrito de quién son.

Compartir las claves en persona no escala a Internet, y publicarlas en una web cualquiera no sirve, porque esa web también podría ser falsa. La solución es que un tercero en quien todos confiamos **certifique** que esa clave pública pertenece a esa identidad. Ese documento es el **digital certificate** (estándar **X.509**): básicamente, una clave pública con una etiqueta de identidad, todo ello firmado por ese tercero.

> [!ANALOGY] El pasaporte
> Un certificado es el **pasaporte de una clave pública**. Lo emite una autoridad reconocida (la **CA**, como el ministerio que expide pasaportes); contiene tu identidad y tu "foto" (la clave pública); tiene fecha de caducidad; y lleva sellos y hologramas (la **firma de la CA**) que el agente de frontera (el **navegador**) sabe comprobar porque conoce de antemano los sellos oficiales (las **raíces** de su *trust store*).
>
> *Dónde se rompe:* un pasaporte sirve para muchas cosas; un certificado solo para los usos que declaran sus extensiones (*Key Usage*, *EKU*).

La realidad física es modesta: un certificado es un archivo pequeño (normalmente de uno o dos kilobytes) que contiene una estructura de datos X.509 codificada en binario ASN.1/DER. Se guarda como texto Base64 con extensión `.pem` o `.crt` (entre las marcas `-----BEGIN CERTIFICATE-----` y `-----END CERTIFICATE-----`), o directamente en binario como `.der`. El servidor lo envía a cualquiera que se conecte, porque es público.

Así es un certificado real de servidor, generado para este curso con una pequeña PKI de laboratorio (los nombres son de ejemplo). Es lo que muestra `openssl` al decodificar el archivo:

```text openssl x509 -in server.crt -noout -text
Certificate:
    Data:
        Version: 3 (0x2)
        Serial Number:
            7f:0c:19:9c:26:5a:48:85:b1:c9:e2:ff:88:5c:53:42:e0:99:5e:f2
        Signature Algorithm: ecdsa-with-SHA256
        Issuer: C=ES, O=Example Trust, CN=Example Issuing CA R1
        Validity
            Not Before: Dec  1 13:35:11 2026 GMT
            Not After : Mar  1 13:35:11 2027 GMT
        Subject: CN=www.example.com
        Subject Public Key Info:
            Public Key Algorithm: id-ecPublicKey
                Public-Key: (256 bit)
                pub:
                    04:c7:0a:24:24:5b:08:ec:f8:46:e6:51:3e:ff:b6: ...
                ASN1 OID: prime256v1
                NIST CURVE: P-256
        X509v3 extensions:
            X509v3 Basic Constraints: critical
                CA:FALSE
            X509v3 Key Usage: critical
                Digital Signature
            X509v3 Extended Key Usage:
                TLS Web Server Authentication
            X509v3 Subject Alternative Name:
                DNS:www.example.com, DNS:example.com
            Authority Information Access:
                OCSP - URI:http://ocsp.example-trust.test
                CA Issuers - URI:http://crt.example-trust.test/r1.crt
            X509v3 CRL Distribution Points:
                Full Name:
                  URI:http://crl.example-trust.test/r1.crl
    Signature Algorithm: ecdsa-with-SHA256
    Signature Value:
        30:45:02:20:72:0f:ba:09:9f:bf:37:53:98:4e:02:7b:c8:a0: ...
```

Léelo como lo haría un ingeniero. Esta tabla traduce cada campo del volcado anterior a lo que significa y a por qué un cliente se fija en él; si una pregunta de troubleshooting menciona un error de certificado, casi siempre la causa es una de estas filas.

| Campo | Qué significa | Por qué importa |
|---|---|---|
| **Serial Number** | Identificador único dentro de la CA | Es lo que aparece en la lista de revocados |
| **Issuer** | Quién lo firmó (aquí, una CA **intermedia**) | El navegador buscará el certificado de ese emisor |
| **Validity** (*Not Before / Not After*) | Ventana de validez: 90 días | Fuera de ella → error; un reloj mal puesto también lo provoca |
| **Subject** / **SAN** | Para qué nombres vale | El navegador compara el hostname con el **SAN** (el CN ya no basta) |
| **Subject Public Key Info** | La clave pública del servidor (P-256) | Es lo que el certificado "certifica" |
| **Basic Constraints: CA:FALSE** | No puede firmar otros certificados | Evita que una hoja actúe como CA |
| **Key Usage / Extended Key Usage** | Usos permitidos: firma digital, autenticación de servidor TLS | Usar el certificado para otra cosa → rechazo |
| **Authority Information Access** | Dónde preguntar por OCSP y dónde bajar el certificado del emisor | Revocación y construcción de la cadena |
| **CRL Distribution Points** | Dónde está la lista de revocados | Revocación |
| **Signature** (*ecdsa-with-SHA256*) | Firma de la CA sobre el hash SHA-256 de todo lo anterior | Si alguien cambia un solo campo, la firma deja de cuadrar |

> [!MYTH] "El certificado contiene la clave privada"
> No: el certificado es **público** y se envía a cualquiera que se conecte. La clave privada se queda en el servidor. La confusión viene de los archivos **`.pfx` / `.p12`** (PKCS#12), que empaquetan certificado **y** clave privada para exportarlos y siempre deben protegerse con contraseña.

## 9. Cadena de confianza y trust store {#cadena-de-confianza}

Si todas las CAs del mundo firmaran certificados con su clave más valiosa, bastaría con que un solo servidor de firma fuera atacado para que toda la confianza de esa CA se derrumbara. Por eso las CAs se organizan en una **jerarquía** en la que la clave más valiosa casi nunca se usa:

- **Root CA:** su certificado está **autofirmado** (*self-signed*): el emisor y el sujeto son el mismo. Su clave privada se guarda **offline** en un HSM, a menudo en una sala de seguridad, y solo se usa unas pocas veces al año para firmar CAs intermedias.
- **Intermediate (issuing) CA:** está **online** y firma los certificados finales. Si la comprometen, se revoca solo esa intermedia y la raíz sigue a salvo.
- **Leaf / end-entity certificate:** el certificado del servidor, del usuario o del dispositivo.

![El navegador encadena firmas desde el certificado del servidor hasta una raíz que ya trae preinstalada. Si falla cualquier eslabón, no hay candado.](../shared/img/pki-cadena-confianza.svg)

**¿Y por qué el navegador confía en la raíz?** Porque **viene preinstalada**: nadie la firma por encima, así que la confianza tiene que empezar en algún punto que no se demuestra. Cada sistema operativo y navegador mantiene un **trust store** (o *root store*) con unos cientos de certificados raíz. Físicamente son certificados X.509 normales que se guardan en el sistema; en Windows puedes verlos con `certmgr.msc` (usuario) o `certlm.msc` (equipo), y en muchas distribuciones de Linux están bajo `/etc/ssl/certs`.

Los gestionan los **root programs** de Microsoft, Apple, Mozilla y Google. Para entrar, una CA debe superar auditorías independientes (WebTrust o ETSI) y cumplir las *Baseline Requirements* del **CA/Browser Forum**. Las empresas añaden sus propias raíces internas a los equipos corporativos mediante GPO o MDM.

La validación de la cadena es lo que hace el navegador cada vez que te conectas. Observa que la raíz es la única pieza que el servidor no envía.

> [!HOW] Path validation: lo que hace el navegador en milisegundos
> 1. Recibe del servidor el certificado **leaf + las intermedias**. La raíz **no** se envía: el cliente debe tenerla ya.
> 2. Verifica la firma del leaf con la clave pública de la intermedia.
> 3. Verifica la firma de la intermedia con la clave pública de la raíz.
> 4. Comprueba que esa raíz esté en su trust store: es el **trust anchor**.
> 5. Comprueba en cada eslabón las fechas, que el hostname esté en el **SAN**, los usos (*Key Usage*/*EKU*), las *Basic Constraints* (que las intermedias sean `CA:TRUE`) y la revocación. Chrome y Safari exigen además que el certificado aparezca en los logs públicos de **Certificate Transparency**.
> 6. Si todo cuadra: candado. Si falla algo: aviso a pantalla completa.

> [!REAL] El error más común en la vida real (y en las preguntas de troubleshooting)
> Si el servidor solo envía su certificado y "se olvida" de la intermedia, el cliente no puede construir la cadena. Prueba real con la PKI de laboratorio:
> ```text
> $ openssl s_client -connect 127.0.0.1:18444 -servername www.example.com -CAfile root.crt
> depth=0 CN=www.example.com
> verify error:num=20:unable to get local issuer certificate
> verify error:num=21:unable to verify the first certificate
> ```
> Arreglo: configurar en el servidor la **full chain** (leaf + intermedias). Algunos navegadores lo disimulan porque descargan la intermedia por su cuenta (vía *AIA*) o la tienen en caché; otros clientes (APIs, apps móviles, `curl`) fallan. Por eso "en mi navegador funciona" no prueba que la cadena esté bien.

> [!EXAM] Cómo lo verás en inglés
> - *chain of trust*, *root CA*, *intermediate CA*, *issuing CA*, *trust anchor*, *trust store*, *self-signed certificate*, *certificate path validation*.
> - "*Users receive a certificate warning only on certain clients; the server presents only the leaf certificate*" → **missing intermediate certificate**: configure the full chain.
> - "*Why is the root CA kept offline?*" → **to limit the blast radius**: if an issuing CA is compromised, only it is revoked.
> - Un **self-signed** certificate en producción → aviso en todos los clientes que no lo tengan como raíz de confianza.

## 10. Cómo se obtiene un certificado: la CSR {#csr}

**La idea en una frase:** el servidor genera su par de claves, envía a la CA solo la **clave pública** dentro de una **CSR** (*Certificate Signing Request*) y recibe el certificado firmado; la clave privada nunca sale del servidor.

Piensa en pedir un pasaporte: llevas tu foto y tus datos, pero tu cara no la entrega nadie más que tú. Con el certificado pasa lo mismo. Si la CA generara la clave privada por ti, tendría que enviártela y alguien podría interceptarla o quedarse con una copia. Por eso el par de claves nace en tu servidor, y a la CA solo viaja lo que es público dentro de una CSR.

La CSR es físicamente otro archivo de texto Base64, esta vez entre `-----BEGIN CERTIFICATE REQUEST-----` y `-----END CERTIFICATE REQUEST-----` (extensión habitual `.csr`). Contiene el nombre solicitado, la clave pública y una firma hecha con la clave privada correspondiente.

![Emisión de un certificado: la CA valida quién eres y firma tu clave pública; jamás ve tu clave privada.](../shared/img/w01-csr-emision.svg)

> [!STEPS] Del par de claves al candado
> 1. **Generar el par de claves** en el servidor (o mejor, en un HSM). La privada se queda ahí.
> 2. **Crear la CSR**: clave pública + nombre (CN/SAN), firmada con la propia clave privada. Esa firma es la **proof of possession**: demuestra que quien pide el certificado tiene la privada correspondiente.
> 3. **Enviar la CSR** a la CA. No hace falta protegerla como secreto, porque no contiene nada secreto.
> 4. **Validación** por parte de la **RA** (*Registration Authority*, la "ventanilla" de la CA):
>    - **DV** (*Domain Validated*): demuestras que controlas el dominio, por ejemplo publicando un token en `http://dominio/.well-known/acme-challenge/` (**HTTP-01**) o un registro TXT en el DNS (**DNS-01**).
>    - **OV** / **EV**: además se verifica la organización legal.
> 5. **Firma**: la CA firma el certificado con su clave privada (guardada en un HSM).
> 6. **Instalación**: certificado + intermedias (full chain) en el servidor, junto a la clave privada que ya tenía. En Nginx, por ejemplo, se indican con las directivas `ssl_certificate` y `ssl_certificate_key`.

Así se ve la CSR de este curso, creada con OpenSSL y decodificada para leerla.

> [!REAL] La CSR real de este curso
> ```text
> $ openssl req -new -key server.key -subj "/CN=www.example.com" \
>       -addext "subjectAltName=DNS:www.example.com,DNS:example.com" -out server.csr
> $ openssl req -in server.csr -noout -text
> Certificate Request:
>     Data:
>         Subject: CN=www.example.com
>         Subject Public Key Info:
>             Public Key Algorithm: id-ecPublicKey
>                 Public-Key: (256 bit)
>         Attributes:
>             Requested Extensions:
>                 X509v3 Subject Alternative Name:
>                     DNS:www.example.com, DNS:example.com
>     Signature Algorithm: ecdsa-with-SHA256
> ```
> Fíjate: la CSR lleva la clave pública y está firmada, pero no contiene nada secreto.

**La automatización ya no es opcional.** El protocolo **ACME** (el que usa Let's Encrypt, entre otros) hace los pasos 1 a 6 solo y renueva antes de que caduque. Es imprescindible porque el **CA/Browser Forum** aprobó en abril de 2025 (*ballot* SC-081) reducir la validez máxima de los certificados TLS públicos: **200 días** para los emitidos desde el 15 de marzo de 2026, **100 días** desde marzo de 2027 y **47 días** desde marzo de 2029.

> [!TRAP] Distractores típicos
> - "*Send the private key to the CA so it can generate the certificate*": nunca. La CA firma tu clave **pública**.
> - "*Generate the CSR on the CA's portal and download the private key*": es una mala práctica; la clave debe nacer donde se va a usar.
> - Confundir **CA** (firma) con **RA** (verifica la identidad del solicitante).

## 11. TLS 1.3: todo junto en 100 milisegundos {#tls}

Cuando abres `https://www.example.com`, todas las piezas anteriores trabajan juntas en el **TLS handshake** (*Transport Layer Security*, el protocolo que protege la conexión): una conversación corta sobre una conexión TCP, normalmente al puerto 443, en la que cliente y servidor se ponen de acuerdo en cómo cifrar y comprueban quién es quién. Vamos paso a paso, porque aquí es donde mucha gente tiene el modelo mental equivocado.

![El handshake de TLS 1.3. Las claves se acuerdan con ECDHE efímero; el certificado sirve para que el cliente compruebe la firma del servidor, no para cifrar la clave de sesión.](../shared/img/w01-tls13-handshake.svg)

Fíjate, mientras lees los pasos, en qué viaja en claro y qué ya va cifrado. Los dos primeros mensajes (ClientHello y ServerHello) van sin cifrar; a partir de que los dos lados calculan el secreto, todo lo demás, incluido el certificado, va protegido.

> [!STEPS] El handshake de TLS 1.3 (1-RTT)
> 1. **ClientHello** (cliente → servidor): versiones soportadas, *cipher suites*, un **key_share** (su valor público ECDHE, normalmente X25519) y el **SNI**, el nombre del sitio al que quiere ir.
> 2. **ServerHello** (servidor → cliente): la cipher suite elegida y **su** key_share.
> 3. **Ambos calculan el mismo secreto** con ECDHE (sección 6) y derivan de él las claves con **HKDF**. Desde aquí, el resto del handshake ya viaja cifrado.
> 4. **Certificate**: el servidor envía su cadena (leaf + intermedias).
> 5. **CertificateVerify**: el servidor **firma** el resumen de todo el handshake con su **clave privada**. Así demuestra que es el dueño legítimo del certificado.
> 6. **Finished**: un HMAC de todo el handshake. Si alguien hubiera alterado cualquier mensaje (por ejemplo, para forzar un cifrado débil), no cuadraría.
> 7. El cliente **valida** la cadena (sección 9), verifica la firma de *CertificateVerify* con la clave pública del certificado y envía su propio **Finished**.
> 8. **Application data**: todo lo demás va cifrado con **AES-GCM** o **ChaCha20-Poly1305**, simétricos y AEAD.

Veamos ahora un handshake real contra un servidor local, para comprobar que cada línea de la salida corresponde a una pieza de este módulo.

> [!REAL] Un handshake real (servidor y cliente locales, PKI de laboratorio)
> ```text
> $ openssl s_client -connect 127.0.0.1:18443 -servername www.example.com -CAfile root.crt -brief
> CONNECTION ESTABLISHED
> Protocol version: TLSv1.3
> Ciphersuite: TLS_AES_256_GCM_SHA384
> Peer certificate: CN=www.example.com
> Hash used: SHA256
> Signature type: ECDSA
> Verification: OK
> Server Temp Key: X25519, 253 bits
> ```
> Cada línea es una pieza del módulo. `TLSv1.3` es el protocolo; `TLS_AES_256_GCM_SHA384` es el cifrado simétrico AEAD (sección 3) con SHA-384 para derivar claves. `Signature type: ECDSA` es la firma de *CertificateVerify* (sección 7). `Verification: OK` indica que la cadena llega hasta la raíz confiable (sección 9). Y `Server Temp Key: X25519` es el **ECDHE efímero** (sección 6): "temp" significa que se tira al acabar, y eso es la forward secrecy.

> [!MYTH] "HTTPS cifra los datos con la clave pública del certificado"
> En **TLS 1.3**, no. La clave pública del certificado se usa para **verificar la firma** del servidor (paso 5); el secreto de sesión sale de **ECDHE**. En **TLS 1.2** existía el modo *RSA key exchange*: el cliente cifraba un *pre-master secret* con la clave pública del servidor (¡tu buzón!). Funcionaba, pero sin forward secrecy: quien robara la clave privada del servidor podía descifrar todo el tráfico grabado. Por eso TLS 1.3 lo eliminó.

**mTLS (mutual TLS):** en conexiones entre máquinas (microservicios, APIs B2B, dispositivos IoT) el servidor también pide un certificado al **cliente** (*CertificateRequest*). El cliente lo envía y firma con su privada. Así ambos lados se autentican sin contraseñas.

> [!EXAM] Cómo lo verás en inglés
> - *handshake*, *cipher suite*, *key exchange*, *downgrade attack*, *SNI*, *mutual authentication / mTLS*, *certificate pinning*.
> - "*Which TLS feature ensures that a stolen server key cannot decrypt previously captured traffic?*" → **ephemeral key exchange (ECDHE) → forward secrecy**.
> - "*Clients connect with TLS 1.0 and the server must be compliant*" → desactivar TLS 1.0 y 1.1; permitir solo TLS 1.2 (con suites ECDHE + AEAD) y TLS 1.3.
> - "*Both the client and the server must authenticate with certificates*" → **mTLS**.

## 12. Revocación: CRL, OCSP y stapling {#revocacion}

**La idea en una frase:** si la clave privada de un certificado se compromete antes de que caduque, la CA lo **revoca**, y los clientes necesitan una forma de enterarse.

Un certificado lleva una fecha de caducidad, pero ¿qué pasa si te roban la clave privada a los tres meses de un certificado de un año? Quien la tenga puede hacerse pasar por tu servidor durante nueve meses más. No hay forma de "recoger" los certificados que ya circulan, así que la CA necesita un mecanismo para declarar públicamente que ese certificado ya no vale.

Motivos típicos: robo o filtración de la clave privada, baja de un empleado (certificado de usuario o de VPN), certificado emitido por error o con datos incorrectos, o una CA comprometida. Ojo: revocar **no borra** el certificado. Sigue existiendo en manos de quien lo tenga; lo que cambia es que la CA declara oficialmente que ya no es válido.

![Tres mecanismos para comprobar la revocación y sus ventajas. En el examen se pregunta sobre todo cuándo elegir OCSP stapling.](../shared/img/w01-revocacion.svg)

Si dudas entre CRL, OCSP y stapling, esta tabla te lo resuelve: cada fila es una forma distinta de que el cliente se entere, y las dos últimas columnas explican por qué se inventó la siguiente. Una CRL es físicamente un archivo firmado por la CA (con extensión habitual `.crl`) que contiene los números de serie revocados; el certificado dice dónde descargarla en su campo CRL Distribution Points.

| Mecanismo | Cómo funciona | A favor | En contra |
|---|---|---|---|
| **CRL** (*Certificate Revocation List*) | La CA publica periódicamente una lista firmada con los seriales revocados | Simple, cacheable; la CA no sabe qué visitas | Desactualizada entre publicaciones; puede ser enorme |
| **OCSP** (*Online Certificate Status Protocol*) | El cliente pregunta al *OCSP responder* por un serial concreto | Estado casi en tiempo real; respuesta pequeña | Latencia extra; la CA ve qué sitios visitas; si no responde, muchos clientes aceptan igualmente (*soft-fail*) |
| **OCSP stapling** | El servidor web pide periódicamente su propia respuesta OCSP firmada y la "grapa" en el handshake | Fresco, rápido y privado; menos carga para el responder | El servidor debe soportarlo; *Must-Staple* obliga a exigirlo |

> [!REAL] Cómo está el mundo real en 2026
> El ecosistema público ha ido abandonando OCSP. **Let's Encrypt** retiró las URLs de OCSP de sus certificados en mayo de 2025 y **apagó sus OCSP responders el 6 de agosto de 2025**, principalmente por **privacidad**. Hoy los navegadores usan listas de revocación agregadas que ellos mismos distribuyen (como **CRLite** en Firefox o **CRLSets** en Chrome) y se apoyan en certificados de vida cada vez más corta. En redes corporativas (VPN, Wi-Fi 802.1X, smart cards) CRL y OCSP siguen muy vivos. **Para el examen:** domina las ventajas e inconvenientes de cada mecanismo y cuándo elegir *stapling*.

> [!EXAM] Pistas del enunciado → respuesta
> - "*real-time revocation status*" → **OCSP**.
> - "*reduce latency / load on the CA / privacy concerns of OCSP*" → **OCSP stapling**.
> - "*clients are offline or bandwidth is limited; periodic list is acceptable*" → **CRL** (y *delta CRL* para descargar solo los cambios).
> - "*The private key of the web server was exposed*" → **revoke the certificate**, generate a **new key pair** and request a new certificate. Renovar el mismo certificado con la misma clave no sirve.

## 13. Tipos y formatos de certificado {#tipos-de-certificado}

No todos los certificados sirven para lo mismo, y el examen te pide elegir el adecuado según el escenario. Esta primera tabla clasifica los tipos por su propósito; lo que más cae es la columna de detalle, porque ahí están las trampas (qué cubre un wildcard y qué no, por qué el code signing lleva timestamp).

| Tipo | Para qué | Detalle de examen |
|---|---|---|
| **DV / OV / EV** | Distintos niveles de validación de identidad | Todos cifran igual; cambia cuánto se verificó al solicitante |
| **Wildcard** (`*.example.com`) | Todos los subdominios de **un** nivel | No cubre `a.b.example.com` ni el dominio raíz `example.com`; si roban la clave, caen todos los subdominios |
| **SAN / multi-domain** | Varios nombres concretos en un certificado | El campo **SAN** es el que valida el navegador |
| **Self-signed** | Laboratorios, pruebas, raíces | Sin una CA que lo respalde → aviso en los clientes |
| **Code signing** | Firmar ejecutables, scripts, drivers | Suele combinarse con *timestamping* para que la firma siga siendo válida tras caducar el certificado |
| **Email (S/MIME)** | Firmar y cifrar correo | Va ligado a una dirección de correo |
| **Client / user / machine** | Autenticar personas o equipos (mTLS, 802.1X, VPN, smart cards PIV) | Base del *certificate-based authentication* |
| **Root / intermediate** | Firmar otros certificados | `Basic Constraints: CA:TRUE` |

**Formatos de archivo** (pregunta clásica de troubleshooting). El contenido de un certificado es siempre el mismo; lo que cambia es cómo se empaqueta en el disco. Cuando alguien te dice "el servidor no acepta mi certificado", muchas veces el problema es que tiene el formato equivocado. Esta tabla te dice qué es cada uno y qué lleva dentro. Recuerda que la extensión es solo una convención: un `.cer` puede ser PEM o DER, y la forma segura de saberlo es abrirlo con un editor de texto (si ves `-----BEGIN`, es PEM).

| Formato | Contenido | Pista |
|---|---|---|
| **PEM** (`.pem`, `.crt`, `.cer`, `.key`) | Texto Base64 entre `-----BEGIN ...-----` | Lo más común en Linux/Apache/Nginx |
| **DER** (`.der`, `.cer`) | El mismo contenido, en binario | Habitual en Java y Windows |
| **PFX / PKCS#12** (`.pfx`, `.p12`) | Certificado **+ clave privada** (+ cadena), protegido con contraseña | Para exportar o importar con la clave; es el único que lleva la privada |
| **P7B / PKCS#7** (`.p7b`) | Certificados de la cadena, **sin** clave privada | Para distribuir la cadena |

> [!NOTE] Certificate pinning
> Una aplicación puede "fijar" (*pin*) la clave pública o el certificado esperado y rechazar cualquier otro, aunque esté firmado por una CA de confianza. Protege contra CAs comprometidas o MITM con certificados falsos, pero es frágil: si rotas el certificado sin actualizar la app, rompes las conexiones. Hoy se usa en apps móviles concretas; los navegadores abandonaron el pinning por HTTP (HPKP) en favor de **Certificate Transparency**.

## 14. Dónde viven las claves {#donde-viven-las-claves}

Toda esta matemática no vale nada si la clave privada está en un archivo que cualquiera puede copiar: quien copia la clave, se convierte en tu servidor o en ti. Por eso existe una escalera de protección, en la que cada peldaño dificulta más sacar la clave del lugar donde se usa.

Esta tabla ordena los lugares donde puede vivir una clave, de menos a más protección. En un escenario de examen, elige el peldaño que encaje con el valor de lo que protege la clave.

| Dónde | Nivel de protección | Uso típico |
|---|---|---|
| Archivo en disco (`.key`, `.pfx`) | Bajo: depende de permisos y contraseña | Laboratorios, servidores pequeños |
| Almacén del SO (Windows CNG, macOS Keychain) | Medio | Certificados de usuario y de equipo |
| **TPM** (*Trusted Platform Module*) | Alto: chip del equipo; la clave no se puede exportar | Claves de dispositivo, BitLocker, Windows Hello, attestation |
| **Smart card / token** (PIV, YubiKey, FIDO2) | Alto: la clave vive en el chip y viaja contigo | Autenticación de personas, passwordless |
| **HSM** (*Hardware Security Module*) | Muy alto: hardware certificado (FIPS 140-3), con borrado ante manipulación | Root CAs, pagos, firma de código, KMS de la nube |
| **Cloud KMS / Key Vault** | Alto (respaldado por HSM), gestionado | Envelope encryption y claves de aplicaciones |

Lo que distingue a los peldaños altos es que la clave se genera y se usa **dentro** de un chip o un dispositivo. Tú le envías datos para firmar o descifrar y él devuelve el resultado, pero la clave privada no sale nunca. Un TPM es un chip en la placa base (o firmware equivalente); una smart card o una YubiKey es un chip en una tarjeta o un llavero USB; un HSM es un equipo o tarjeta dedicada que se compra, se instala en el centro de datos y se protege físicamente.

**El ciclo de vida de una clave** (*key lifecycle*): generación → distribución/instalación → almacenamiento → uso → **rotación** → revocación/archivo → **destrucción**. Las preguntas de examen suelen fallar en los extremos: claves generadas fuera del HSM, claves que nunca rotan o claves que nadie destruye al retirar el sistema.

> [!EXAM] Cómo lo verás en inglés
> - "*Store the root CA private key with the HIGHEST level of protection*" → **offline HSM**.
> - "*Bind a key to a specific laptop so it cannot be exported*" → **TPM**.
> - *key escrow* (una copia de la clave en manos de un tercero de confianza, por exigencia legal o de recuperación) frente a *key recovery* (procedimiento para recuperarla).

## 15. Malentendidos que el examen explota {#malentendidos}

Los distractores del examen casi siempre son una de estas frases que "suenan bien". Si las reconoces, las descartas sin pensar. Úsala como repaso final: a la izquierda, el malentendido; a la derecha, la corrección.

| Malentendido | La realidad |
|---|---|
| "La clave pública es un archivo cifrado con SHA-256" | Es un número (o un punto de una curva) generado junto a la privada. SHA-256 se usa para firmar certificados y calcular huellas |
| "Cifrar con mi privada da confidencialidad" | Cualquiera la "descifra" con tu pública: eso es firmar, no ocultar |
| "HTTPS cifra con la clave pública del certificado" | En TLS 1.3 las claves salen de ECDHE; el certificado sirve para verificar la firma del servidor |
| "El certificado contiene la clave privada" | No. Solo los archivos PFX/PKCS#12 la empaquetan |
| "Base64 / un hash es cifrado" | Base64 es encoding; un hash es irreversible y no tiene clave |
| "Candado verde = sitio seguro y honrado" | Solo prueba que hablas con el dueño de ese **dominio**. Hay sitios de phishing con certificados DV válidos |
| "La CA conoce mi clave privada" | No: tú generas el par y la CA solo firma tu pública (CSR) |
| "Revocar borra el certificado" | El certificado sigue existiendo; la CA publica que ya no es válido |
| "Si renuevo el certificado tras un robo de clave, estoy a salvo" | Hay que **revocar**, generar un **par de claves nuevo** y emitir un certificado nuevo |

## 16. Mapa de decisiones: si el escenario dice X, elige Y {#decisiones}

Este es el resumen operativo del módulo: lee el requisito del enunciado en la columna izquierda y salta a la herramienta de la derecha. Si dudas entre dos filas, vuelve al apartado que explica cada una, porque la diferencia suele estar en un detalle (quién comparte la clave, si importa el no repudio, si hay una red insegura de por medio).

| Si el escenario pide… | Elige… |
|---|---|
| Detectar si un archivo cambió (canal de distribución confiable) | **Hash** SHA-256 |
| Probar origen + integridad + que el autor no pueda negarlo | **Digital signature** |
| Integridad + autenticidad entre dos sistemas que comparten un secreto | **HMAC** |
| Confidencialidad de grandes volúmenes (disco, base de datos, backups) | **AES** (simétrico, AEAD: AES-GCM) |
| Confidencialidad para un destinatario concreto (correo, archivo) | **Cifrado híbrido**: AES + clave pública del destinatario (PGP/S/MIME) |
| Acordar una clave sobre una red insegura | **(EC)DH** |
| Que robar la clave del servidor no exponga sesiones pasadas | **Ephemeral DH (ECDHE) → forward secrecy** |
| Guardar contraseñas | **Salted hash + key stretching** (Argon2id, bcrypt, PBKDF2) |
| Que el navegador confíe en el servidor | Certificado de una **CA pública** con la **full chain** |
| Revocación casi en tiempo real sin latencia ni problemas de privacidad | **OCSP stapling** |
| Autenticación máquina a máquina sin contraseñas | **mTLS** con certificados de cliente |
| Proteger la clave de la root CA | **HSM offline** |
| Claves pequeñas y eficientes (móvil/IoT) con seguridad equivalente | **ECC** |

## Resumen en inglés (Read it like the exam) {#resumen-en}

> [!EXAM] Read it like the exam
> **Hashing** produces a fixed-length digest and provides **integrity**; it is one-way and uses no key. Passwords must be stored as **salted hashes** using a slow **key-stretching** algorithm such as Argon2 or bcrypt. **Symmetric encryption** (AES) uses a single shared key and is ideal for **bulk encryption**, but it suffers from the **key distribution** problem. **Asymmetric encryption** uses a mathematically related **key pair**: data encrypted with the recipient's **public key** can only be decrypted with the recipient's **private key**, while a **digital signature** created with the sender's private key can be verified by anyone with the sender's public key, providing **integrity, authenticity and non-repudiation**. In practice, systems use **hybrid encryption**: asymmetric cryptography protects or agrees on a symmetric **session key**. **Diffie-Hellman** lets two parties derive a shared secret over an untrusted network; using **ephemeral** keys (ECDHE) provides **forward secrecy**. A **digital certificate** binds a public key to an identity and is signed by a **certificate authority (CA)**. Clients build a **chain of trust** from the leaf certificate through **intermediate CAs** to a **root CA** in their **trust store**. Certificates are requested with a **CSR**, so the private key never leaves the requester. Compromised certificates must be **revoked** and checked through a **CRL**, **OCSP** or **OCSP stapling**.

## Glosario de la semana {#glosario}

:::glossary w01

## Autoevaluación final {#autoevaluacion}

> [!QUIZ] 1. Beto quiere enviar a Ana un archivo que solo ella pueda leer. ¿Qué clave usa y de quién?
> La **clave pública de Ana**. En la práctica genera una clave AES aleatoria, cifra el archivo con ella y cifra esa clave AES con la pública de Ana (cifrado híbrido).

> [!QUIZ] 2. ¿Qué propiedad da una firma digital que no da un HMAC? ¿Por qué?
> **Non-repudiation.** En el HMAC los dos lados tienen la misma clave, así que cualquiera de los dos pudo generar el código. En la firma, solo el titular tiene la clave privada.

> [!QUIZ] 3. Un servidor funciona en Chrome, pero una app móvil y `curl` dicen "unable to get local issuer certificate". ¿Causa más probable y arreglo?
> El servidor **no envía la CA intermedia**. Chrome la completa por su cuenta (AIA o caché) y los otros clientes no. Arreglo: configurar la **full chain** en el servidor.

> [!QUIZ] 4. En TLS 1.3, ¿para qué se usa la clave pública del certificado del servidor?
> Para **verificar la firma** del mensaje *CertificateVerify*, que prueba que el servidor posee la clave privada. El secreto de sesión sale de **ECDHE**, no de cifrar con la clave pública.

> [!QUIZ] 5. Roban la clave privada de un servidor web. ¿Qué tres acciones son imprescindibles?
> **Revocar** el certificado, generar un **par de claves nuevo** con una CSR nueva e instalar el certificado nuevo (y después investigar cómo se filtró). Con forward secrecy, el tráfico pasado grabado sigue protegido.

> [!QUIZ] 6. ¿Por qué la root CA se mantiene offline y no firma directamente los certificados de servidor?
> Para **limitar el impacto** (*blast radius*): si se compromete una intermedia, se revoca solo esa y se emite otra desde la raíz. Si se comprometiera la raíz, habría que reemplazar la confianza en todos los clientes.

> [!QUIZ] 7. Una empresa necesita revocar certificados de VPN en minutos y que la comprobación no añada latencia al cliente. ¿CRL, OCSP o stapling?
> **OCSP stapling** (u OCSP si el servidor no lo soporta). Una CRL que se publica cada 24 horas deja ese margen de exposición.

> [!QUIZ] 8. ¿Qué archivo enviarías a un compañero que necesita importar en otro servidor el certificado CON su clave privada? ¿Cómo lo protegerías?
> Un **PFX/PKCS#12**, protegido con una contraseña fuerte enviada por otro canal. Mejor aún: generar un par de claves nuevo en el servidor de destino y emitir otro certificado.

## Siguientes pasos {#siguientes}

- **Semana 05 — PKI empresarial e identidad (2.4):** CA/RA, plantillas, extensiones, OCSP stapling, SAML/OAuth/OIDC → [teoría](../semana-05-arch-access/teoria.md) · [Lab 03 — PKI chain](../labs/lab-03-pki-chain/index.html)
- **Semana 08 — Troubleshooting de TLS, DNSSEC y correo (3.3):** [teoría](../semana-08-eng-network-hw/teoria.md)
- **Semana 10 — Criptografía avanzada (3.7, 3.8):** PQC, AEAD, envelope encryption, forward secrecy → [teoría](../semana-10-eng-crypto/teoria.md) · [Lab 07](../labs/lab-07-crypto-analysis/index.html)
- **Repaso activo:** [flashcards de vocabulario](../flashcards/flashcards-vocabulario.html) · [flashcards de cripto](../flashcards/flashcards-crypto.html) · [práctica 3.7](../evaluaciones/practica.html?obj=3.7) · [práctica 2.4](../evaluaciones/practica.html?obj=2.4)
