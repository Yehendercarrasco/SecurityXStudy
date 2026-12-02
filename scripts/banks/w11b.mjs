// scripts/banks/w11b.mjs — Semana 11 (parte B): 4.2 Vulnerabilities, attacks and attack surface reduction (secure code review)
export default [
  {
    id: "4.2-01",
    obj: "4.2",
    type: "single",
    diff: 1,
    stem: "During a secure code review of a claims portal, a security engineer finds the following data access code:<pre>String sql = \"SELECT * FROM claims WHERE policy_no = '\" + request.getParameter(\"policy\") + \"'\";\nResultSet rs = stmt.executeQuery(sql);</pre>Which of the following is the BEST recommendation to remediate this finding?",
    stem_es: "Durante una revisión de código seguro de un portal de siniestros, un ingeniero de seguridad encuentra este código de acceso a datos, que construye la consulta concatenando el parámetro policy. ¿Cuál es la MEJOR recomendación para remediar el hallazgo?",
    choices: [
      "Use a prepared statement that binds the policy number as a parameter",
      "Block quote characters in the policy field with client-side JavaScript",
      "Escape single quotes in the parameter with a custom replace() function",
      "Add a WAF rule that blocks requests containing common SQL keywords"
    ],
    answer: 0,
    rationale: [
      "La consulta parametrizada fija la estructura SQL antes de que llegue el dato: el número de póliza viaja como literal tipado y nunca se interpreta como código. Corrige la causa raíz.",
      "La validación en el navegador se salta enviando la petición directamente al servidor, y la consulta sigue concatenada.",
      "Escapar a mano es frágil (codificaciones, contextos numéricos, dialectos) y mantiene la consulta construida por concatenación.",
      "Un WAF sirve como *virtual patch* temporal (control compensatorio), pero no corrige el código y puede evadirse."
    ],
    explanation: "Concatenación + <code>executeQuery(sql)</code> = **SQL injection** (CWE-89). La recomendación BEST elimina la causa raíz: **parameterized queries / prepared statements**. Input validation, least privilege en la base de datos y WAF son complementarios (defense-in-depth).",
    ref: "semana-11-ops-siem/teoria-vulnerabilidades.html#injection",
    tags: ["injection", "sqli", "parameterized-queries"]
  },
  {
    id: "4.2-02",
    obj: "4.2",
    type: "single",
    diff: 3,
    stem: "A development team fixed all SQL injection findings by moving to parameterized queries. A follow-up review shows that the report endpoint still builds part of its query from user input:<pre>String sql = \"SELECT id, amount, created_at FROM claims WHERE owner = ? ORDER BY \" + request.getParameter(\"sort\");</pre>The developer proposes binding <code>sort</code> as a second parameter. Which of the following is the BEST recommendation?",
    stem_es: "Un equipo corrigió todas las inyecciones SQL pasando a consultas parametrizadas. Una revisión posterior muestra que el endpoint de informes aún concatena el parámetro sort en la cláusula ORDER BY. El desarrollador propone enlazar sort como segundo parámetro. ¿Cuál es la MEJOR recomendación?",
    choices: [
      "Bind the sort value as a second parameter, as the developer proposes",
      "Map the requested sort key to a fixed allow list of column names",
      "Strip spaces and semicolons from the sort value before concatenating it",
      "Move the query into a stored procedure that concatenates the sort value"
    ],
    answer: 1,
    rationale: [
      "Los marcadores de una consulta preparada solo sirven para **valores**, no para identificadores como un nombre de columna: el motor ordenaría por una constante o rechazaría la consulta.",
      "Como los identificadores no se pueden parametrizar, se validan con un **allow list**: la clave pedida (date, amount) se traduce a una columna fija y todo lo demás se rechaza. El texto del usuario nunca llega al SQL.",
      "Un deny list de caracteres es incompleto y sigue concatenando texto del usuario en la consulta.",
      "Un procedimiento almacenado que concatena reproduce la misma inyección dentro de la base de datos."
    ],
    explanation: "Trampa clásica: la parametrización no cubre identificadores (<code>ORDER BY</code>, nombres de tabla o de columna). La respuesta es **input validation** con **allow listing**, mapeando la elección del usuario a valores fijos. Pistas: <em>ORDER BY</em> + <em>binding sort as a parameter</em>.",
    ref: "semana-11-ops-siem/teoria-vulnerabilidades.html#injection",
    tags: ["injection", "allow-listing", "input-validation"]
  },
  {
    id: "4.2-03",
    obj: "4.2",
    type: "single",
    diff: 2,
    stem: "Customers report that reviews posted on a retailer's product pages sometimes run scripts in other visitors' browsers. The review template contains:<pre>&lt;div class=\"review\"&gt;\n  &lt;h4&gt;&lt;%- review.author %&gt;&lt;/h4&gt;\n  &lt;p&gt;&lt;%- review.text %&gt;&lt;/p&gt;\n&lt;/div&gt;</pre>The fix must also protect reviews that are already stored in the database. Which of the following is the BEST recommendation?",
    stem_es: "Los clientes informan de que las reseñas de las páginas de producto a veces ejecutan scripts en los navegadores de otros visitantes. La plantilla imprime author y text con la etiqueta <%- (sin codificar). La corrección debe proteger también las reseñas ya guardadas en la base de datos. ¿Cuál es la MEJOR recomendación?",
    choices: [
      "Filter script tags from new reviews before saving them to the database",
      "Set the HttpOnly and Secure flags on the session cookie",
      "Render both fields with the escaping tag and add a CSP header",
      "Limit reviews to 500 characters and require a verified purchase"
    ],
    answer: 2,
    rationale: [
      "Filtrar al guardar no protege las reseñas ya almacenadas, y un deny list de etiquetas se queda corto ante otras formas de ejecutar script.",
      "HttpOnly impide que el script lea la cookie de sesión, pero el script sigue ejecutándose con el origen del sitio.",
      "La etiqueta que codifica (<code>&lt;%= %&gt;</code>) convierte los caracteres estructurales en texto **al imprimir**, así que protege datos nuevos y antiguos (**output encoding**); la CSP añade defense-in-depth.",
      "Limitar la longitud o exigir una compra reduce el abuso, pero no impide que el texto se interprete como HTML."
    ],
    explanation: "**Stored XSS**: el dato no confiable llega al navegador sin codificar. La corrección es **output encoding** según el contexto, aplicado al imprimir; por eso cubre también lo ya almacenado. Pistas: <em>run scripts in other visitors' browsers</em>, <code>&lt;%-</code>, <em>already stored</em>.",
    ref: "semana-11-ops-siem/teoria-vulnerabilidades.html#xss",
    tags: ["xss", "output-encoding", "csp"]
  },
  {
    id: "4.2-04",
    obj: "4.2",
    type: "single",
    diff: 2,
    stem: "A SaaS application lets users import a profile picture from any URL. The cloud team sees requests from the import service to internal administration panels in its proxy logs. The import code is:<pre>def import_avatar(url):\n    resp = requests.get(url, timeout=5)\n    return save_image(resp.content)</pre>Which of the following is the BEST recommendation?",
    stem_es: "Una aplicación SaaS permite importar una foto de perfil desde cualquier URL. El equipo de nube ve en los logs del proxy peticiones del servicio de importación a paneles de administración internos. ¿Cuál es la MEJOR recomendación?",
    choices: [
      "Require an anti-CSRF token on the avatar import request",
      "Reject URLs that contain the strings localhost or 127.0.0.1",
      "Validate the URL format with a strict regular expression",
      "Allow only approved image hosts and reject internal IPs"
    ],
    answer: 3,
    rationale: [
      "El token anti-CSRF protege al navegador del usuario frente a peticiones forjadas; aquí el abuso ocurre en el servidor, que descarga lo que se le pide.",
      "Un deny list de cadenas falla ante otras formas de escribir una dirección interna o ante nombres DNS que resuelven a IP privadas.",
      "Una URL bien formada puede apuntar perfectamente a un destino interno: el formato no dice nada del destino.",
      "Un **allow list** de destinos, comprobando que la IP resuelta no es interna y sin seguir redirecciones, limita el servidor a lo previsto. El filtrado de salida e IMDSv2 añaden defense-in-depth."
    ],
    explanation: "**SSRF**: el servidor actúa como *deputy* y usa su posición de red. Pistas: <em>import from any URL</em>, <em>requests to internal administration panels</em>. BEST: **allow listing** de destinos + validar la IP resuelta; **egress filtering** como capa adicional.",
    ref: "semana-11-ops-siem/teoria-vulnerabilidades.html#ssrf",
    tags: ["ssrf", "allow-listing", "egress-filtering"]
  },
  {
    id: "4.2-05",
    obj: "4.2",
    type: "single",
    diff: 3,
    stem: "A reviewer examines a setuid-root helper that writes export files on behalf of users:<pre>if (access(path, W_OK) == 0) {\n    fd = open(path, O_WRONLY | O_TRUNC);\n    write(fd, buf, len);\n}</pre>Which of the following is the BEST recommendation to remediate the weakness?",
    stem_es: "Un revisor examina un programa auxiliar setuid root que escribe archivos de exportación en nombre de los usuarios: comprueba la ruta con access() y después la abre con open(). ¿Cuál es la MEJOR recomendación para remediar la debilidad?",
    choices: [
      "Call access() a second time immediately before calling open()",
      "Drop privileges, open once with O_NOFOLLOW and use fstat()",
      "Log each file path the helper writes to and review it weekly",
      "Monitor the export directory with file integrity monitoring"
    ],
    answer: 1,
    rationale: [
      "Comprobar dos veces no elimina la ventana: siempre queda un instante entre la última comprobación y el open.",
      "Es un **TOCTOU** (CWE-367). Al abrir con los privilegios del usuario, el kernel hace la comprobación en el propio open; O_NOFOLLOW evita seguir enlaces y fstat() sobre el descriptor comprueba el mismo objeto que se usa.",
      "Registrar las rutas deja constancia de lo ocurrido, pero no impide escribir en un objeto no comprobado.",
      "La monitorización de integridad detecta el cambio después; no cierra la ventana entre la comprobación y el uso."
    ],
    explanation: "Comprobar el **nombre** y después usar el **nombre** abre una ventana de carrera. La corrección combina **atomic functions** (comprobar y usar el mismo objeto: el descriptor) y **least privilege**. Pistas: <code>access()</code> seguido de <code>open()</code>, <em>setuid-root</em>.",
    ref: "semana-11-ops-siem/teoria-vulnerabilidades.html#toctou",
    tags: ["toctou", "race-condition", "atomic-functions"]
  },
  {
    id: "4.2-06",
    obj: "4.2",
    type: "single",
    diff: 2,
    stem: "A loyalty platform lets customers redeem points for vouchers. Fraud analysts find accounts that redeemed the same 5,000 points several times within one second through parallel API calls. The handler reads the balance, checks it and then writes the new balance in separate statements. Which of the following is the BEST recommendation?",
    stem_es: "Una plataforma de fidelización permite canjear puntos por vales. Los analistas de fraude encuentran cuentas que canjearon los mismos 5.000 puntos varias veces en un segundo mediante llamadas paralelas a la API. El código lee el saldo, lo comprueba y escribe el nuevo saldo en sentencias separadas. ¿Cuál es la MEJOR recomendación?",
    choices: [
      "Apply rate limiting of one redemption request per second per IP",
      "Disable the redeem button in the web interface after the first click",
      "Use one atomic conditional UPDATE that checks and debits",
      "Cache each balance in memory to make the redemption check faster"
    ],
    answer: 2,
    rationale: [
      "Limitar por IP frena parte del abuso, pero las llamadas paralelas pueden venir de varias IP y la ventana de carrera sigue existiendo.",
      "Es un control de la interfaz: las llamadas directas a la API no pasan por el botón.",
      "Una sentencia condicional (<code>UPDATE ... SET balance = balance - ? WHERE id = ? AND balance &gt;= ?</code>) comprueba y descuenta de forma **atómica**: la segunda petición ya no encuentra saldo.",
      "Una caché acelera la lectura, pero no hace atómico el leer-decidir-escribir y puede empeorar la carrera."
    ],
    explanation: "**Race condition** en la lógica de negocio (leer → decidir → escribir). La mitigación es una operación **atómica** (UPDATE condicional o transacción con bloqueo de fila), complementada con *idempotency keys*. Pistas: <em>same points several times</em>, <em>parallel API calls</em>, <em>separate statements</em>.",
    ref: "semana-11-ops-siem/teoria-vulnerabilidades.html#race",
    tags: ["race-condition", "atomic-functions"]
  },
  {
    id: "4.2-07",
    obj: "4.2",
    type: "single",
    diff: 2,
    stem: "A penetration test report states that a Java web service accepts a base64-encoded object in a cookie and restores it with <code>ObjectInputStream.readObject()</code>. The development lead suggests validating the object's fields after it is restored. Which of the following is the BEST recommendation?",
    stem_es: "Un informe de pentest indica que un servicio web Java acepta un objeto codificado en base64 en una cookie y lo restaura con ObjectInputStream.readObject(). El líder de desarrollo propone validar los campos del objeto después de restaurarlo. ¿Cuál es la MEJOR recomendación?",
    choices: [
      "Validate the object's fields after readObject() returns, as suggested",
      "Encode the cookie value twice to make the object harder to modify",
      "Scan the decoded object with the antivirus engine before restoring it",
      "Store the state as JSON and validate it against a schema before use"
    ],
    answer: 3,
    rationale: [
      "Demasiado tarde: la deserialización nativa ejecuta la lógica de reconstrucción de las clases **durante** readObject(), antes de cualquier validación posterior.",
      "Codificar no es seguridad: cualquiera puede decodificar, modificar y volver a codificar.",
      "Un antivirus no sabe qué clases instanciará la aplicación ni qué hará su lógica al cargarlas.",
      "Un formato de solo datos (JSON) no puede instanciar clases arbitrarias y el esquema valida campos y tipos. Si el formato nativo fuera inevitable: allow list de clases (ObjectInputFilter) y un HMAC verificado antes de cargar."
    ],
    explanation: "**Insecure deserialization** (CWE-502). Pistas: <em>serialized object in a cookie</em>, <code>readObject()</code>. BEST: **formato de solo datos + validación de esquema**; validar después de deserializar es el distractor clásico.",
    ref: "semana-11-ops-siem/teoria-vulnerabilidades.html#deserialization",
    tags: ["deserialization", "input-validation"]
  },
  {
    id: "4.2-08",
    obj: "4.2",
    type: "single",
    diff: 1,
    stem: "A secret scanning alert shows that a developer pushed a production cloud access key to a public repository three days ago. The developer has already deleted the key in a new commit and asks the security team to close the alert. Which of the following is the BEST first recommendation?",
    stem_es: "Una alerta de escaneo de secretos muestra que un desarrollador subió hace tres días una clave de acceso de producción de la nube a un repositorio público. Ya la borró en un commit nuevo y pide cerrar la alerta. ¿Cuál es la MEJOR primera recomendación?",
    choices: [
      "Close the alert, since the key is no longer in the latest commit",
      "Revoke and rotate the key, then review its usage since it was exposed",
      "Rewrite the repository history to remove the key from all old commits",
      "Make the repository private and enable branch protection on main"
    ],
    answer: 1,
    rationale: [
      "El secreto sigue en el historial, en los clones y en cualquier copia hecha durante tres días.",
      "Una credencial expuesta se trata como comprometida: se **revoca/rota** primero y se revisa su uso. Después, se mueve a un gestor de secretos y se activan controles preventivos.",
      "Limpiar el historial es secundario: la clave ya pudo copiarse y seguiría siendo válida.",
      "Hacer privado el repositorio no invalida una clave que ya estuvo publicada."
    ],
    explanation: "**Embedded secrets**: lo primero es la **key rotation** (revocación); después, **secrets management** (o identidad de la carga) y *secret scanning* con *push protection*. Pistas: <em>public repository</em>, <em>three days ago</em>, <em>already deleted</em>.",
    ref: "semana-11-ops-siem/teoria-vulnerabilidades.html#embedded-secrets",
    tags: ["embedded-secrets", "key-rotation", "secrets-management"]
  },
  {
    id: "4.2-09",
    obj: "4.2",
    type: "single",
    diff: 2,
    stem: "A firmware review of an industrial gateway finds this function, which receives a device name from the network:<pre>void set_name(const char *in) {\n    char name[32];\n    strcpy(name, in);\n    store(name);\n}</pre>The vendor must ship a fix in the next maintenance release. Which of the following is the BEST recommendation?",
    stem_es: "La revisión del firmware de una pasarela industrial encuentra esta función, que recibe un nombre de dispositivo desde la red y lo copia con strcpy en un buffer de 32 bytes. El fabricante debe publicar la corrección en la próxima versión de mantenimiento. ¿Cuál es la MEJOR recomendación?",
    choices: [
      "Increase the name buffer from 32 bytes to 256 bytes",
      "Enable ASLR and stack canaries in the firmware build",
      "Check the length and use a bounded copy that rejects long names",
      "Validate the device name in the management console before sending it"
    ],
    answer: 2,
    rationale: [
      "Un buffer mayor solo mueve el límite: un nombre más largo seguiría desbordándolo.",
      "ASLR y los canaries dificultan la explotación (defense-in-depth), pero no corrigen el overflow.",
      "Comprobar la longitud y copiar con una función acotada (por ejemplo, <code>snprintf</code>, rechazando lo que no cabe) elimina el desbordamiento: es una **memory-safe function** aplicada a la causa raíz.",
      "El nombre llega por la red: quien quiera abusar puede enviarlo sin pasar por la consola."
    ],
    explanation: "**Buffer overflow** por **unsafe memory utilization** (CWE-120). BEST: comprobación de límites con funciones seguras; las protecciones del compilador son complementarias. A largo plazo, un lenguaje memory-safe para el código nuevo.",
    ref: "semana-11-ops-siem/teoria-vulnerabilidades.html#overflows",
    tags: ["overflow", "memory-safe-functions", "firmware"]
  },
  {
    id: "4.2-10",
    obj: "4.2",
    type: "single",
    diff: 1,
    stem: "A TLS scan of an internet-facing payment portal reports:<pre>Protocols: TLSv1.0 TLSv1.1 TLSv1.2\nCiphers:   RC4-SHA, DES-CBC3-SHA, AES128-SHA, ECDHE-RSA-AES128-GCM-SHA256</pre>All supported browsers and partner clients support TLS 1.2. Which of the following is the BEST recommendation?",
    stem_es: "Un escaneo TLS del portal de pagos expuesto a Internet muestra TLS 1.0, 1.1 y 1.2 con suites RC4, 3DES, AES128-SHA y ECDHE-RSA-AES128-GCM-SHA256. Todos los navegadores y clientes de socios admitidos soportan TLS 1.2. ¿Cuál es la MEJOR recomendación?",
    choices: [
      "Replace the certificate with one that uses a 4096-bit RSA key",
      "Allow only TLS 1.2 and 1.3 with ECDHE and AEAD cipher suites",
      "Add an HSTS header so that browsers always connect over HTTPS",
      "Disable TLS 1.0 only and keep the current cipher list for now"
    ],
    answer: 1,
    rationale: [
      "Una clave más larga no elimina los protocolos obsoletos ni las suites débiles como RC4 o 3DES.",
      "Retirar TLS 1.0/1.1 (RFC 8996), RC4 y 3DES y dejar suites ECDHE con AES-GCM o ChaCha20-Poly1305 aporta forward secrecy y cifrado autenticado; la restricción de compatibilidad lo permite.",
      "HSTS obliga a usar HTTPS, pero no decide qué protocolos ni qué suites se negocian.",
      "Deja TLS 1.1, RC4 y 3DES activos: corrige solo una parte del hallazgo."
    ],
    explanation: "**Weak ciphers**: la mitigación es **encryption** con protocolos y suites vigentes. Pistas: <em>RC4</em>, <em>DES-CBC3</em>, <em>TLSv1.0</em> y la restricción <em>all clients support TLS 1.2</em>, que elimina la excusa de la compatibilidad.",
    ref: "semana-11-ops-siem/teoria-vulnerabilidades.html#weak-ciphers",
    tags: ["weak-ciphers", "tls", "encryption"]
  },
  {
    id: "4.2-11",
    obj: "4.2",
    type: "single",
    diff: 3,
    stem: "A company grants a SaaS monitoring vendor access to its AWS account through an IAM role that the vendor's AWS account can assume. During an architecture review, the security architect notes that the vendor uses the same AWS account to assume roles for all of its customers and that the role's trust policy has no conditions. Which of the following is the BEST recommendation?",
    stem_es: "Una empresa da acceso a su cuenta de AWS a un proveedor SaaS de monitorización mediante un rol IAM que puede asumir la cuenta del proveedor. En una revisión de arquitectura, el arquitecto observa que el proveedor usa la misma cuenta para asumir los roles de todos sus clientes y que la política de confianza del rol no tiene condiciones. ¿Cuál es la MEJOR recomendación?",
    choices: [
      "Require the vendor-issued external ID in the role's trust policy",
      "Create an IAM user for the vendor with long-term access keys",
      "Require MFA in the trust policy before the role can be assumed",
      "Let the vendor assume the role only during business hours"
    ],
    answer: 0,
    rationale: [
      "El **external ID** único por cliente impide que otro cliente del proveedor consiga que este asuma tu rol: es la mitigación específica de AWS contra el **confused deputy**.",
      "Las claves de larga duración añaden un secreto estático que rotar y que puede filtrarse, y no resuelven el problema del intermediario.",
      "Un servicio automatizado del proveedor no puede completar un MFA interactivo; además, el MFA no indica en nombre de qué cliente actúa.",
      "Limitar el horario no impide que el proveedor actúe sobre el rol equivocado dentro de ese horario."
    ],
    explanation: "**Confused deputy**: el proveedor (el deputy) puede asumir roles de muchos clientes y podría usar esa autoridad en nombre de quien no debe. BEST: condición <code>sts:ExternalId</code> en la *trust policy*. Pistas: <em>same AWS account for all customers</em>, <em>no conditions</em>.",
    ref: "semana-11-ops-siem/teoria-vulnerabilidades.html#confused-deputy",
    tags: ["confused-deputy", "least-privilege", "cloud"]
  },
  {
    id: "4.2-12",
    obj: "4.2",
    type: "single",
    diff: 2,
    stem: "An SCA scan of an internet-facing claims application reports a critical vulnerability, listed in the CISA KEV catalog, in a transitive dependency. A fixed version of the library is available, but the direct dependency that pulls it in has not been updated yet. Which of the following is the BEST recommendation?",
    stem_es: "Un escaneo SCA de una aplicación de siniestros expuesta a Internet reporta una vulnerabilidad crítica, incluida en el catálogo KEV de CISA, en una dependencia transitiva. Existe una versión corregida de la librería, pero la dependencia directa que la arrastra aún no se ha actualizado. ¿Cuál es la MEJOR recomendación?",
    choices: [
      "Pin the fixed transitive version, rebuild and redeploy now",
      "Wait until the maintainers of the direct dependency publish an update",
      "Accept the risk because the library is not called directly by the code",
      "Rely on the WAF permanently, since the code will change next quarter"
    ],
    answer: 0,
    rationale: [
      "Fijar la versión transitiva corregida (dependencyManagement en Maven, overrides en npm), reconstruir y desplegar elimina la vulnerabilidad ya; una puerta SCA en el pipeline evita que vuelva.",
      "Una vulnerabilidad en KEV en un sistema expuesto no puede esperar a un tercero sin plazo.",
      "Que el código no la llame directamente no prueba que no sea alcanzable; aceptar el riesgo de algo explotado activamente en un activo expuesto no es defendible.",
      "Un WAF puede ser un puente temporal, pero no una solución permanente cuando el parche ya existe."
    ],
    explanation: "**Outdated/unpatched libraries** + **dependency management**. Pistas: <em>CISA KEV</em>, <em>internet-facing</em>, <em>fixed version is available</em>, <em>transitive</em>. Lo BEST aplica el parche ahora y previene la regresión con SCA.",
    ref: "semana-11-ops-siem/teoria-vulnerabilidades.html#outdated",
    tags: ["outdated-software", "dependency-management", "kev"]
  },
  {
    id: "4.2-13",
    obj: "4.2",
    type: "single",
    diff: 2,
    stem: "A hospital's imaging workstation runs an operating system that reached end of support last month. The imaging vendor will not certify the new OS version for another nine months, and the workstation must remain in clinical use. Which of the following is the BEST recommendation?",
    stem_es: "Una estación de imagen médica de un hospital ejecuta un sistema operativo que llegó al fin de soporte el mes pasado. El fabricante no certificará la nueva versión hasta dentro de nueve meses y la estación debe seguir en uso clínico. ¿Cuál es la MEJOR recomendación?",
    choices: [
      "Keep it on the general network because the antivirus is still updated",
      "Install unofficial community patches for the unsupported OS version",
      "Upgrade the OS immediately and ask the vendor to support it afterward",
      "Isolate it, enforce application allow listing and plan the migration"
    ],
    answer: 3,
    rationale: [
      "El antivirus no sustituye a los parches del sistema operativo, y dejarlo en la red general maximiza la exposición.",
      "Los parches no oficiales pueden romper la certificación del equipo médico y no ofrecen garantías.",
      "Actualizar sin certificación puede invalidar el soporte del fabricante y afectar a la seguridad del paciente.",
      "Mientras no se pueda migrar: aislar (segmento propio con reglas de allow list), **application allow listing**, más monitorización y aceptación formal del riesgo con fecha; si existe soporte extendido (ESU), usarlo como puente."
    ],
    explanation: "**End-of-life software** con una restricción de certificación: controles compensatorios + plan de migración con fecha. Pistas: <em>end of support</em>, <em>will not certify</em>, <em>must remain in clinical use</em>.",
    ref: "semana-11-ops-siem/teoria-vulnerabilidades.html#eol",
    tags: ["eol", "allow-listing", "compensating-controls"]
  },
  {
    id: "4.2-14",
    obj: "4.2",
    type: "single",
    diff: 2,
    stem: "After enabling LDAP diagnostic logging, a domain controller records many Directory Service event ID 2889 entries. They show that the HR portal performs simple binds over cleartext LDAP using a service account that is a member of Domain Admins. Which of the following is the BEST recommendation?",
    stem_es: "Tras activar el registro de diagnóstico de LDAP, un controlador de dominio registra muchos eventos 2889 del registro Directory Service. Muestran que el portal de RR. HH. hace binds simples por LDAP en claro con una cuenta de servicio que es miembro de Domain Admins. ¿Cuál es la MEJOR recomendación?",
    choices: [
      "Use LDAPS with a read-only account and enforce LDAP signing",
      "Change the LDAP port used by the portal to a non-standard port",
      "Disable event ID 2889 logging to reduce noise on the domain controller",
      "Allow the portal to bind anonymously so no password is sent at all"
    ],
    answer: 0,
    rationale: [
      "LDAPS protege las credenciales en tránsito, una cuenta de solo lectura aplica **least privilege** y exigir firma (y *channel binding*) en los DC cierra el hueco para todos los clientes.",
      "Cambiar el puerto es oscuridad: el tráfico sigue en claro.",
      "El evento 2889 es justo la herramienta para localizar clientes inseguros antes de imponer la firma.",
      "El *bind* anónimo es otra mala configuración: permite enumerar el directorio."
    ],
    explanation: "**Directory service misconfiguration**: binds en claro + cuenta sobreprivilegiada. Mitigaciones: **encryption** (LDAPS, firma) y **least privilege** (cuenta de solo lectura; mejor aún una gMSA, cuya contraseña rota el dominio). Pistas: <em>2889</em>, <em>simple binds over cleartext</em>, <em>Domain Admins</em>.",
    ref: "semana-11-ops-siem/teoria-vulnerabilidades.html#directory-service",
    tags: ["directory-service", "ldap", "least-privilege"]
  },
  {
    id: "4.2-15",
    obj: "4.2",
    type: "single",
    diff: 2,
    stem: "While reviewing a new release of an open-source compression library, a build engineer finds that the release tarball contains build-script code that does not exist in the project's public source repository. The library is used by the company's SSH servers. Which of the following is the BEST recommendation?",
    stem_es: "Al revisar una nueva versión de una librería de compresión de código abierto, un ingeniero de build descubre que el tarball de la release contiene código en los scripts de compilación que no existe en el repositorio público del proyecto. La librería la usan los servidores SSH de la empresa. ¿Cuál es la MEJOR recomendación?",
    choices: [
      "Deploy the release, since it is signed by the project's maintainer",
      "Scan the tarball with antivirus and deploy it if it is clean",
      "Block the release and build from reviewed, verified source commits",
      "Upgrade all SSH servers to the newest release as soon as possible"
    ],
    answer: 2,
    rationale: [
      "La firma prueba quién publicó, no que el código sea benigno: si el mantenedor o su build están comprometidos, el implante sale firmado.",
      "Un antivirus no detecta de forma fiable una puerta trasera hecha a medida dentro de un script de build.",
      "Una diferencia entre el artefacto y el código revisable es la señal de un posible **implant**: se bloquea la versión, se construye desde commits revisados y verificados (builds reproducibles, *provenance*) y se investiga como incidente.",
      "La versión más nueva puede ser precisamente la manipulada."
    ],
    explanation: "**Implants** en un **vulnerable third party** (un caso como el de xz Utils, CVE-2024-3094). Pista: <em>tarball contains code that does not exist in the repository</em>. Mitigaciones: **code signing** + builds reproducibles + revisión por dos personas; la firma por sí sola no basta.",
    ref: "semana-11-ops-siem/teoria-vulnerabilidades.html#implants",
    tags: ["implants", "supply-chain", "code-signing"]
  },
  {
    id: "4.2-16",
    obj: "4.2",
    type: "multi",
    diff: 2,
    stem: "A bank's web application changes the account email address with a POST request that is authenticated only by the session cookie. A customer reports that their email address was changed right after they visited a third-party forum. Which of the following are the BEST recommendations?",
    stem_es: "La aplicación web de un banco cambia el email de la cuenta con una petición POST autenticada solo por la cookie de sesión. Un cliente informa de que su email cambió justo después de visitar un foro de terceros. ¿Cuáles son las MEJORES recomendaciones?",
    choices: [
      "Configure CORS so that only the bank's origin can read API responses",
      "Require a per-session anti-CSRF token in the form and validate it on the server",
      "Change the request from POST to GET so that the proxy can log it",
      "Validate the format of the new email address with a regular expression",
      "Set the SameSite attribute on the session cookie to Lax or Strict",
      "Move the session identifier from the cookie into the URL query string"
    ],
    answer: [1, 4],
    rationale: [
      "CORS decide quién puede **leer** las respuestas, no impide que el navegador **envíe** el formulario.",
      "El token anti-CSRF es un valor impredecible que otra web no puede leer ni incluir: la petición forjada se rechaza.",
      "Usar GET para cambiar estado empeora el problema: bastaría un enlace o una imagen.",
      "Validar el formato del email no distingue una petición legítima de una forjada.",
      "Con SameSite=Lax o Strict, el navegador no adjunta la cookie a peticiones iniciadas desde otro sitio.",
      "Poner la sesión en la URL la expone en logs, en el historial y en la cabecera Referer."
    ],
    explanation: "**CSRF**: el navegador (el deputy) adjunta la cookie a una petición originada en otro sitio. BEST: **anti-CSRF token** (synchronizer token) + **SameSite**. Pistas: <em>authenticated only by the session cookie</em>, <em>after they visited a third-party forum</em>.",
    ref: "semana-11-ops-siem/teoria-vulnerabilidades.html#csrf",
    tags: ["csrf", "samesite", "session"]
  },
  {
    id: "4.2-17",
    obj: "4.2",
    type: "multi",
    diff: 2,
    stem: "A pre-production review of a cloud-hosted API finds the following settings:<pre>DEBUG = True\nCORS_ALLOW_ALL_ORIGINS = True\nCORS_ALLOW_CREDENTIALS = True\nINSTALLED_APPS += [\"admin_demo\", \"sample_reports\"]   # not used by the product</pre>Error responses also include full stack traces. Which of the following are the BEST recommendations?",
    stem_es: "Una revisión previa a producción de una API alojada en la nube encuentra DEBUG = True, CORS abierto a todos los orígenes con credenciales, aplicaciones de demostración instaladas que el producto no usa y respuestas de error con trazas completas. ¿Cuáles son las MEJORES recomendaciones?",
    choices: [
      "Disable debug mode and return generic errors while logging details server-side",
      "Rename the admin_demo application to a hard-to-guess path",
      "Restrict CORS to an allow list of the company's own front-end origins",
      "Add a WAF rule that hides stack traces in responses from the API",
      "Enable verbose error output in the client so support can read it",
      "Remove the unused demo and sample applications from the deployment"
    ],
    answer: [0, 2, 5],
    rationale: [
      "**Fail secure** en los errores: el cliente recibe un mensaje genérico y el detalle queda en los logs; apagar debug elimina además las páginas de depuración.",
      "Renombrar es seguridad por oscuridad: la funcionalidad sigue expuesta.",
      "Un **allow list** de orígenes impide que cualquier web lea las respuestas con las cookies del usuario.",
      "El WAF oculta el síntoma, pero la configuración insegura sigue en la aplicación.",
      "Enviar más detalle al cliente es justo lo contrario de lo que se necesita.",
      "**Least functionality**: lo que no se usa no se despliega; elimina superficie de ataque."
    ],
    explanation: "**Unsecure configuration**: se corrige con una baseline endurecida aplicada como código: **fail secure** en los errores, **allow listing** de orígenes CORS y **least functionality**. Pistas: <code>DEBUG = True</code>, <code>CORS_ALLOW_ALL_ORIGINS</code>, <em>not used by the product</em>.",
    ref: "semana-11-ops-siem/teoria-vulnerabilidades.html#unsecure-config",
    tags: ["unsecure-configuration", "least-functionality", "fail-secure"]
  },
  {
    id: "4.2-18",
    obj: "4.2",
    type: "match",
    diff: 1,
    stem: "A security architect is preparing remediation guidance for findings from several reviews. Match each finding to the BEST mitigation.",
    stem_es: "Un arquitecto de seguridad prepara la guía de remediación de hallazgos de varias revisiones. Empareja cada hallazgo con la MEJOR mitigación.",
    pairs: [
      ["Release build still calls gets() and strcpy()", "Replace them with bounded memory-safe functions"],
      ["CDN caches pages built from an unvalidated X-Forwarded-Host header", "Allow list the accepted host values"],
      ["Vendor bulletin: guest-to-host escape in the virtualization platform", "Patch the hypervisor"],
      ["Container base image ships an OS package with a critical CVE", "Rebuild and redeploy the system image"],
      ["BMC on the database servers runs vulnerable firmware", "Apply the vendor-signed firmware update"],
      ["Deployment agent runs any script placed in a shared folder", "Code signing with enforced verification"],
      ["Authorization check grants access when the policy service times out", "Fail secure (deny by default)"]
    ],
    extra: ["Key rotation", "Disable directory indexing"],
    explanation: "Cada hallazgo tiene su mitigación del temario: **deprecated functions** → funciones acotadas; **poisoning** de caché → **allow listing** de los valores de cabecera (y una clave de caché correcta); **hypervisor**, **system images** y **firmware** → cada capa de **updating/patching**; scripts sin control → **code signing** impuesto; acceso concedido ante un fallo → **fail secure**. *Key rotation* (secretos) y *directory indexing* (listados de directorios) no responden a ninguno.",
    ref: "semana-11-ops-siem/teoria-vulnerabilidades.html#patching",
    tags: ["patching", "code-signing", "fail-secure", "poisoning"]
  },
  {
    id: "4.2-19",
    obj: "4.2",
    type: "order",
    diff: 3,
    stem: "After a combined SAST, SCA and infrastructure review, a remediation lead must order the backlog by risk. Place the following findings in the order in which they should be remediated, starting with the highest priority.",
    stem_es: "Tras una revisión combinada de SAST, SCA e infraestructura, el responsable de remediación debe ordenar la cola por riesgo. Ordena los hallazgos según deben remediarse, empezando por el de mayor prioridad.",
    items: [
      "Actively exploited (CISA KEV) flaw in the internet-facing file transfer server",
      "Unauthenticated SQL injection in the public quote form backed by customer PII",
      "Stored XSS in the internal HR portal, reachable only by authenticated staff",
      "3DES cipher suites still offered by an internal reporting server",
      "CVSS 9.1 flaw in an isolated lab VM with no network access (EPSS 0.01)"
    ],
    explanation: "Se combinan **explotación** (CISA KEV), **probabilidad** (EPSS), **exposición** y **criticidad/datos** del activo, no solo el CVSS: 1) explotación confirmada en un activo expuesto (cambio de emergencia); 2) alcanzable desde Internet sin autenticación y con PII; 3) grave, pero interno y con autenticación; 4) exige una posición de intermediario en la red interna; 5) CVSS alto, pero aislado y con una probabilidad muy baja.",
    ref: "semana-11-ops-siem/teoria-vulnerabilidades.html#priorizacion",
    tags: ["prioritization", "kev", "epss", "cvss"]
  }
];
