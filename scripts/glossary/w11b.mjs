// scripts/glossary/w11b.mjs — Semana 11 (parte B): 4.2 Secure code review, debilidades y mitigaciones
export default [
  {
    en: "Attack surface",
    es: "Superficie de ataque",
    def: "Suma de puntos por los que alguien puede introducir datos o interactuar con un sistema (endpoints, parámetros, archivos, dependencias, cuentas). Se reduce quitando funciones, endureciendo y limitando privilegios.",
    ex: "Removing unused endpoints and sample applications will **reduce the attack surface** of the API."
  },
  {
    en: "Source and sink",
    es: "Origen y sumidero del dato",
    def: "Source: punto por donde entra un dato no confiable. Sink: función donde ese dato puede causar daño (intérprete SQL, navegador, deserializador, cliente HTTP).",
    ex: "The SAST tool traced user input from an HTTP **source** to a SQL **sink** without neutralization."
  },
  {
    en: "Trust boundary",
    es: "Frontera de confianza",
    def: "Línea en la que cambia el nivel de confianza (Internet → app, app → base de datos, usuario → proceso privilegiado); ahí se valida lo que entra y se codifica lo que sale.",
    ex: "All data crossing the **trust boundary** must be validated on the server side."
  },
  {
    en: "Injection",
    es: "Inyección",
    def: "Debilidad en la que un dato no confiable llega a un intérprete (SQL, shell, LDAP, plantillas) mezclado con el código y puede cambiar su estructura.",
    ex: "The scanner reported an **injection** flaw because user input is concatenated into an OS command."
  },
  {
    en: "Parameterized query (prepared statement)",
    es: "Consulta parametrizada",
    def: "Consulta cuya estructura se fija con marcadores antes de recibir los datos; los valores se enlazan como literales tipados y nunca se interpretan como SQL.",
    ex: "Developers should use **parameterized queries** instead of building SQL strings with user input."
  },
  {
    en: "Input validation",
    es: "Validación de entradas",
    def: "Comprobar en el servidor que cada dato cumple el tipo, la longitud, el formato y el rango esperados, preferiblemente con allow list y tras canonicalizar. Complementa a parametrizar y codificar; no los sustituye.",
    ex: "Server-side **input validation** against an allow list rejects unexpected sort fields."
  },
  {
    en: "Output encoding",
    es: "Codificación de salida",
    def: "Convertir los caracteres con significado estructural en su forma literal para el contexto de destino (HTML, atributo, URL, JavaScript) en el momento de imprimir el dato.",
    ex: "Context-aware **output encoding** prevents stored XSS even for comments saved before the fix."
  },
  {
    en: "Cross-site scripting (XSS)",
    es: "Ejecución de scripts entre sitios",
    def: "Datos no confiables impresos sin codificar se ejecutan como HTML o JavaScript en el navegador de la víctima, con el origen del sitio. Variantes: stored, reflected y DOM-based.",
    ex: "Comments that **execute script in other users' browsers** indicate a stored **XSS** vulnerability."
  },
  {
    en: "Content Security Policy (CSP)",
    es: "Política de seguridad de contenido",
    def: "Cabecera HTTP que indica al navegador qué orígenes de scripts y recursos son válidos; con nonces bloquea los scripts inline no autorizados. Es defense-in-depth frente a XSS.",
    ex: "A strict **Content-Security-Policy** would BEST mitigate the impact of an XSS flaw."
  },
  {
    en: "Cross-site request forgery (CSRF)",
    es: "Falsificación de petición entre sitios",
    def: "Otra web hace que el navegador de la víctima envíe una petición que cambia estado, con las cookies de sesión adjuntas; el atacante no ve la respuesta.",
    ex: "The user's email address **was changed** right after visiting a third-party forum: a classic **CSRF** pattern."
  },
  {
    en: "Anti-CSRF token (synchronizer token)",
    es: "Token anti-CSRF",
    def: "Valor impredecible ligado a la sesión que la página inserta en cada formulario y el servidor valida; otra web no puede leerlo ni incluirlo.",
    ex: "Require a valid **anti-CSRF token** on every state-changing request."
  },
  {
    en: "SameSite cookie attribute",
    es: "Atributo SameSite de la cookie",
    def: "Indica si el navegador envía la cookie en peticiones iniciadas desde otro sitio: Strict nunca, Lax solo en navegaciones GET de nivel superior, None siempre (exige Secure).",
    ex: "Setting **SameSite=Lax** on the session cookie reduces the risk of CSRF."
  },
  {
    en: "Server-side request forgery (SSRF)",
    es: "Falsificación de petición del lado del servidor",
    def: "El servidor descarga o llama a una URL que elige el usuario y, con su posición de red y sus credenciales, alcanza destinos internos o el metadata service de la nube.",
    ex: "The preview feature is vulnerable to **SSRF** because it **fetches any URL supplied by the user**."
  },
  {
    en: "Egress filtering",
    es: "Filtrado del tráfico de salida",
    def: "Restringir a qué destinos puede conectarse un sistema hacia fuera (proxy, firewall); limita el daño de un SSRF o de un implante que intenta comunicarse.",
    ex: "**Egress filtering** on the fetcher's subnet blocks connections to internal address ranges."
  },
  {
    en: "Confused deputy",
    es: "Delegado confundido",
    def: "Un componente con autoridad propia (permisos, cookies, posición de red) la usa en nombre de un solicitante sin comprobar si este tiene derecho sobre el objeto elegido.",
    ex: "Without an external ID, the vendor's cross-account role could be abused as a **confused deputy**."
  },
  {
    en: "External ID (AWS)",
    es: "ID externo",
    def: "Valor único por cliente que un proveedor envía al asumir un rol en la cuenta del cliente; la condición sts:ExternalId en la trust policy evita el confused deputy entre clientes.",
    ex: "**Require the vendor-issued external ID** in the role's trust policy."
  },
  {
    en: "Buffer overflow",
    es: "Desbordamiento de búfer",
    def: "Escritura más allá del final de un buffer de tamaño fijo, normalmente por copiar datos sin comprobar el tamaño del destino; puede causar cuelgues o ejecución de código.",
    ex: "The function copies network input into a **fixed-size buffer** without bounds checking, causing a **buffer overflow**."
  },
  {
    en: "Integer overflow",
    es: "Desbordamiento de entero",
    def: "Un cálculo supera el máximo del tipo y da la vuelta a un valor pequeño; en cálculos de tamaño provoca reservas insuficientes y, después, desbordamientos de búfer.",
    ex: "An **integer overflow** in the length calculation led to an undersized heap allocation."
  },
  {
    en: "Use-after-free",
    es: "Uso tras liberación",
    def: "Uso de un puntero a memoria ya liberada (CWE-416). Se previene con propiedad clara de cada objeto, punteros anulados tras free y smart pointers.",
    ex: "Fuzzing revealed a **use-after-free** in the session cleanup routine."
  },
  {
    en: "Memory-safe language",
    es: "Lenguaje con seguridad de memoria",
    def: "Lenguaje que impide por diseño los accesos fuera de límites y el uso de memoria liberada (Rust, Go, Java, C#, Swift); elimina clases enteras de vulnerabilidades.",
    ex: "Writing the new parser in a **memory-safe language** would eliminate this class of vulnerabilities."
  },
  {
    en: "Deprecated function",
    es: "Función obsoleta",
    def: "API marcada como obsoleta por insegura o por tener sustituta (gets, strcpy, tmpnam, new Buffer). Se reemplaza y se prohíbe en el pipeline.",
    ex: "The code review flagged **deprecated functions** that must be replaced with bounded alternatives."
  },
  {
    en: "Race condition",
    es: "Condición de carrera",
    def: "El resultado depende del orden, no controlado, de hilos o peticiones que comparten un recurso; típico en secuencias de leer, decidir y escribir.",
    ex: "Parallel API calls redeemed the same voucher twice because of a **race condition**."
  },
  {
    en: "Time of check, time of use (TOCTOU)",
    es: "Tiempo de comprobación frente a tiempo de uso",
    def: "Race condition en la que se comprueba un recurso y después se usa por su nombre; entre ambos momentos lo que hay detrás del nombre puede cambiar.",
    ex: "Calling access() and then open() on the same path creates a **TOCTOU** window."
  },
  {
    en: "Atomic operation",
    es: "Operación atómica",
    def: "Operación indivisible que comprueba y actúa en un solo paso (open con O_CREAT y O_EXCL, mkstemp, rename, UPDATE condicional, compare-and-swap).",
    ex: "Use an **atomic** conditional update so that the balance check and the debit cannot be separated."
  },
  {
    en: "Thread-safe function",
    es: "Función segura entre hilos",
    def: "Función que da resultados correctos aunque la llamen varios hilos a la vez (strtok_r, localtime_r, ConcurrentHashMap).",
    ex: "Replace strtok() with the **thread-safe** strtok_r() in the multithreaded service."
  },
  {
    en: "Insecure deserialization",
    es: "Deserialización insegura",
    def: "Reconstruir objetos con formatos nativos (pickle, ObjectInputStream, BinaryFormatter) a partir de datos no confiables: el emisor decide qué clases se instancian y qué código corre al cargar.",
    ex: "Replace native object serialization with JSON and schema validation to remediate the **insecure deserialization** finding."
  },
  {
    en: "Unsecure configuration",
    es: "Configuración insegura",
    def: "Debilidad de despliegue: valores por defecto, depuración activa, CORS abierto, servicios innecesarios o permisos amplios. Se corrige con baselines endurecidas aplicadas como código.",
    ex: "Debug mode enabled in production is an **unsecure configuration** that exposes stack traces."
  },
  {
    en: "Embedded secrets",
    es: "Secretos embebidos",
    def: "Contraseñas, claves de API o claves privadas escritas en el código, en configuración versionada o en imágenes; quien accede al código o al binario las obtiene.",
    ex: "The secret scanner found **embedded secrets** in a configuration file **committed to the repository**."
  },
  {
    en: "Secrets management",
    es: "Gestión de secretos",
    def: "Almacén central y cifrado de secretos (Vault, AWS Secrets Manager, Azure Key Vault) con acceso por identidad, auditoría de lecturas, rotación y secretos dinámicos de vida corta.",
    ex: "Move the database password to a **secrets manager** and retrieve it at runtime."
  },
  {
    en: "Key rotation",
    es: "Rotación de claves",
    def: "Sustituir claves y credenciales periódicamente y ante eventos (filtración, salida de personal) para acortar la vida útil de un secreto robado.",
    ex: "After the leak, the team must **revoke and rotate** the API key immediately."
  },
  {
    en: "Weak cipher",
    es: "Cifrado débil",
    def: "Algoritmo, modo, clave o protocolo que ya no da la seguridad prevista: SSL, TLS 1.0/1.1, RC4, DES/3DES, ECB, MD5 o SHA-1 en firmas, RSA de menos de 2048 bits.",
    ex: "The TLS scan shows **weak ciphers** such as RC4 and 3DES on the payment portal."
  },
  {
    en: "Forward secrecy",
    es: "Secreto hacia adelante",
    def: "Propiedad del intercambio de claves efímero (ECDHE) por la que robar después la clave privada del servidor no permite descifrar sesiones pasadas.",
    ex: "Use ECDHE suites to provide **forward secrecy** in case the private key is later compromised."
  },
  {
    en: "Authenticated encryption (AEAD)",
    es: "Cifrado autenticado",
    def: "Construcción que cifra y protege la integridad a la vez (AES-GCM, ChaCha20-Poly1305); todas las suites de TLS 1.3 son AEAD.",
    ex: "Allow only **AEAD** cipher suites such as AES-GCM and ChaCha20-Poly1305."
  },
  {
    en: "LDAP signing and channel binding",
    es: "Firma LDAP y vinculación de canal",
    def: "Controles de Active Directory que exigen integridad en los binds LDAP y vinculan la autenticación al canal TLS; el evento 2889 identifica a los clientes que aún no cumplen.",
    ex: "**Enforce LDAP signing and channel binding** on all domain controllers."
  },
  {
    en: "Outdated/unpatched software",
    es: "Software desactualizado o sin parchear",
    def: "Software o librerías con vulnerabilidades publicadas para las que ya existe parche, incluidas las dependencias transitivas.",
    ex: "The SCA report lists **outdated libraries** with known critical vulnerabilities."
  },
  {
    en: "End-of-life (EOL) software",
    es: "Software fuera de soporte",
    def: "Producto que ya no recibe parches del fabricante; se migra o, de forma temporal, se aísla con controles compensatorios y aceptación formal del riesgo.",
    ex: "The workstation runs an operating system that **reached end of support** and no longer receives patches."
  },
  {
    en: "Dependency management",
    es: "Gestión de dependencias",
    def: "Inventariar (SBOM), fijar versiones con integridad (lockfiles, hashes), escanear (SCA), actualizar de forma automatizada y retirar lo que no se usa.",
    ex: "Strong **dependency management** includes lockfiles, an SBOM and an SCA gate in the pipeline."
  },
  {
    en: "Vulnerable third party",
    es: "Tercero vulnerable",
    def: "Proveedor, librería, servicio SaaS o servicio gestionado cuyo fallo amplía tu superficie de ataque aunque tu propio código sea correcto.",
    ex: "A **vulnerable third-party** file transfer product exposed customer data."
  },
  {
    en: "Implant",
    es: "Implante (puerta trasera)",
    def: "Código o hardware malicioso colocado a propósito en el software, el build, el firmware o el hardware para dar acceso encubierto; está diseñado para pasar la revisión.",
    ex: "The release tarball contained an **implant** that was not present in the source repository."
  },
  {
    en: "Reproducible build",
    es: "Build reproducible",
    def: "Proceso que genera exactamente el mismo binario a partir del mismo código; permite comprobar que un artefacto publicado procede del código revisado.",
    ex: "**Reproducible builds** let the team verify that the published package matches the reviewed source."
  },
  {
    en: "Code signing",
    es: "Firma de código",
    def: "Firmar digitalmente ejecutables, scripts, paquetes, imágenes y firmware para verificar su origen e integridad; no garantiza que el código sea benigno.",
    ex: "**Enforce code signing** so that the deployment agent only runs scripts signed by the release team."
  },
  {
    en: "Poisoning",
    es: "Envenenamiento",
    def: "Introducir datos falsos en una fuente que otros consumen como confiable: caché DNS o web, tabla ARP, registro de paquetes o datos de entrenamiento de IA.",
    ex: "An unvalidated header outside the cache key allowed **web cache poisoning** of the home page."
  },
  {
    en: "Least functionality",
    es: "Mínima funcionalidad",
    def: "Quitar o desactivar lo que no se necesita (módulos, endpoints, servicios, puertos, dependencias); control CM-7 de NIST SP 800-53.",
    ex: "Applying **least functionality**, the team removed the unused demo applications from the image."
  },
  {
    en: "Fail secure (fail closed)",
    es: "Fallo seguro (cerrado)",
    def: "Ante un fallo, el componente deniega o bloquea para proteger los activos; es lo esperado en los controles de acceso de software.",
    ex: "The authorization service must **fail secure** and deny requests when the policy store is unavailable."
  },
  {
    en: "Fail safe (fail open)",
    es: "Fallo a prueba de daños (abierto)",
    def: "Ante un fallo, se prioriza la seguridad de las personas o la continuidad (puertas que se abren en un incendio). No confundir con el principio fail-safe defaults, que significa denegar por defecto.",
    ex: "Emergency exit doors are designed to **fail safe** so that people can always leave the building."
  },
  {
    en: "Allow listing",
    es: "Lista de permitidos",
    def: "Modelo positivo: se define lo permitido (valores, destinos, clases, aplicaciones) y se deniega todo lo demás; más robusto que una deny list.",
    ex: "**Implement application allow listing** on the legacy server so that only approved binaries can run."
  },
  {
    en: "Directory indexing",
    es: "Listado de directorios",
    def: "Función del servidor web que muestra el contenido de una carpeta sin página de índice; se desactiva para no exponer archivos. Es una de las lecturas de la mitigación Indexing.",
    ex: "**Disable directory indexing** on the web server to avoid exposing backup files."
  },
  {
    en: "Virtual patching",
    es: "Parche virtual",
    def: "Regla de WAF o IPS que bloquea la explotación de una vulnerabilidad conocida mientras se aplica la corrección real; control compensatorio temporal.",
    ex: "Apply **virtual patching** on the WAF until the vendor releases a fix."
  },
  {
    en: "Exploit Prediction Scoring System (EPSS)",
    es: "Sistema de predicción de explotación",
    def: "Modelo de FIRST que estima la probabilidad (de 0 a 1) de que una vulnerabilidad se explote en los próximos 30 días; complementa al CVSS, que mide severidad.",
    ex: "Use **EPSS** scores to estimate the **likelihood** that a vulnerability will be exploited."
  },
  {
    en: "CISA Known Exploited Vulnerabilities (KEV) catalog",
    es: "Catálogo KEV de CISA",
    def: "Lista de CISA de vulnerabilidades con explotación activa confirmada y una acción de remediación clara; máxima prioridad cuando afecta a activos expuestos.",
    ex: "**Remediate vulnerabilities listed in the CISA KEV catalog first** on internet-facing systems."
  }
];
