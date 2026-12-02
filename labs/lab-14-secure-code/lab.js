// labs/lab-14-secure-code/lab.js — Revisión de código seguro y remediación de una release (4.2)
LabEngine.init({
  id: "lab-14",
  title: "Lab 14 — Secure code review",
  subtitle_es: "Clasificar ocho hallazgos de código, elegir la corrección que elimina la causa raíz y ordenar la remediación por riesgo",
  objectives: ["4.2"],
  minutes: 50,
  scenario:
    "<p><strong>Northwind Claims</strong> (a fictional insurer) is about to release version 5.0 of its customer claims portal: a Java claims API, a Node.js front end, a Python document service and a C library that parses telematics messages from in-car devices. Before go-live, the security architecture team ran SAST, SCA and a TLS scan, and spent two days on manual review.</p>" +
    "<p>You are the application security lead. For each of the eight findings, identify the weakness and choose the fix that removes the root cause. At the end, map every finding to its primary mitigation and order the remediation backlog by risk. No finding is known to have been exploited.</p>",
  scenario_es:
    "<p>Northwind Claims (aseguradora ficticia) va a publicar la versión 5.0 de su portal de siniestros. Como responsable de seguridad de aplicaciones revisas ocho hallazgos (SAST, SCA, escaneo TLS y revisión manual): identificas la debilidad, eliges la corrección que ataca la causa raíz y, al final, emparejas mitigaciones y ordenas la cola de remediación por riesgo.</p>",
  skills: [
    "Reconocer cada clase de debilidad del objetivo 4.2 por su patrón mínimo en el código",
    "Elegir la corrección que elimina la causa raíz frente a los parches superficiales",
    "Distinguir la mitigación principal de las complementarias (defense-in-depth)",
    "Emparejar debilidades con las mitigaciones del temario",
    "Ordenar una cola de remediación con CVSS, EPSS, CISA KEV y el contexto del activo"
  ],
  steps: [
    {
      title: "Finding #1 — classify the SAST result",
      body:
        "<p>SAST flagged a data-flow path in the claims API. The reviewer confirmed that both values come straight from the HTTP request and that the method is reachable by any logged-in customer.</p>",
      body_es: "<p>Clasifica el primer hallazgo de SAST siguiendo el dato desde el source hasta el sink.</p>",
      artifact: [
        {
          title: "SAST finding #1",
          lang: "text",
          content:
            "Severity: High    Rule: CWE-89\n" +
            "Source: HttpServletRequest.getParameter(\"customer\")   ClaimController.java:41\n" +
            "        HttpServletRequest.getParameter(\"status\")     ClaimController.java:42\n" +
            "Sink:   java.sql.Statement.executeQuery(String)        ClaimSearchDao.java:27"
        },
        {
          title: "ClaimSearchDao.java (lines 20-29)",
          lang: "java",
          content:
            "public List<Claim> search(String customerId, String status) throws SQLException {\n" +
            "    String sql = \"SELECT id, amount, status FROM claims \"\n" +
            "               + \"WHERE customer_id = '\" + customerId + \"' \"\n" +
            "               + \"AND status = '\" + status + \"'\";\n" +
            "    try (Statement st = conn.createStatement();\n" +
            "         ResultSet rs = st.executeQuery(sql)) {\n" +
            "        return map(rs);\n" +
            "    }\n" +
            "}"
        }
      ],
      task: {
        type: "single",
        stem: "Which weakness class does finding #1 represent?",
        stem_es: "¿Qué clase de debilidad representa el hallazgo #1?",
        choices: ["SQL injection", "Stored cross-site scripting", "Insecure deserialization", "Race condition"],
        answer: 0,
        rationale: [
          "El texto del usuario se concatena en una cadena que analiza el motor SQL (sink <code>executeQuery</code>): un delimitador dentro del dato cambiaría la estructura de la consulta.",
          "El XSS aparece cuando el dato llega sin codificar al navegador; aquí el sink es el intérprete SQL.",
          "No se reconstruye ningún objeto a partir de bytes: no hay deserialización.",
          "No hay un recurso compartido modificado en paralelo con pasos de leer, decidir y escribir."
        ],
        hint: "Sigue el dato: ¿qué intérprete recibe el texto del usuario?",
        explanation: "Source HTTP → sink <code>Statement.executeQuery</code> con concatenación = **SQL injection** (CWE-89)."
      },
      debrief:
        "<p>El informe SAST ya da las pistas: el <em>source</em> (parámetro HTTP) y el <em>sink</em> (ejecución de SQL). En una revisión manual busca lo mismo: concatenación con <code>+</code>, f-strings o <code>format()</code> que terminan en un <code>execute</code>. Recuerda que un dato leído de la base de datos también puede ser un source no confiable (<em>second-order injection</em>).</p>"
    },
    {
      title: "Finding #1 — choose the fix",
      body:
        "<p>The team proposes several changes for finding #1. Approve the changes that remove the root cause and limit the impact of any similar flaw that slips through.</p>",
      body_es: "<p>Aprueba los cambios que corrigen la causa raíz y limitan el impacto de un fallo similar.</p>",
      artifact: {
        title: "Database account used by the claims API",
        lang: "text",
        content:
          "Login:    claims_api\n" +
          "Granted:  db_owner on CLAIMS (all tables, DDL, user management)\n" +
          "Used for: read-only claim search and claim detail pages"
      },
      task: {
        type: "multi",
        stem: "Which of the following changes BEST remediate finding #1 and limit the impact of a similar flaw?",
        stem_es: "¿Qué cambios remedian MEJOR el hallazgo #1 y limitan el impacto de un fallo similar?",
        choices: [
          "Rewrite the query as a PreparedStatement with bound parameters",
          "Run the search under an account limited to SELECT on the claims views",
          "Replace each single quote in the input with two single quotes",
          "Validate both fields with JavaScript before the form is submitted",
          "Move the concatenated SQL into a stored procedure",
          "Catch SQLException and return an empty result list"
        ],
        answer: [0, 1],
        rationale: [
          "La consulta parametrizada fija la estructura antes de que llegue el dato: elimina la causa raíz.",
          "**Least privilege**: con <code>db_owner</code>, cualquier inyección futura podría leer o modificar todo; una cuenta de solo lectura sobre las vistas necesarias limita el radio de impacto.",
          "Escapar a mano es frágil y deja la consulta concatenada.",
          "La validación en el navegador se salta enviando la petición directamente a la API.",
          "Si el procedimiento sigue concatenando, la inyección se traslada dentro de la base de datos.",
          "Ocultar el error quita pistas, pero no corrige la inyección (y puede esconder fallos reales)."
        ],
        hint: "Una opción corrige la causa; la otra reduce el daño si algo parecido se escapa. Mira los permisos de la cuenta.",
        explanation: "Mitigación principal: **parameterized queries**. Complementaria: **least privilege** en la cuenta de base de datos. El resto son parches superficiales."
      },
      debrief:
        "<p>Combina siempre la corrección de la causa raíz con un control que limite el impacto (<em>defense-in-depth</em>). Un tercer complemento sería la validación de entrada con allow list en el servidor (por ejemplo, <code>status</code> ∈ {OPEN, CLOSED, PENDING}).</p>"
    },
    {
      title: "Finding #2 — render customer reviews safely",
      body:
        "<p>Manual review of the front end found how customer reviews are rendered on the claim page. <code>displayName</code> and <code>comment</code> are written by customers and stored in the database; <code>userId</code> is numeric. Thousands of reviews are already stored.</p>",
      body_es: "<p>Elige la corrección del hallazgo #2; debe proteger también las reseñas ya guardadas.</p>",
      artifact: {
        title: "views/claim-reviews.ejs",
        lang: "html",
        content:
          "<section class=\"reviews\">\n" +
          "  <% reviews.forEach(function (r) { %>\n" +
          "    <article>\n" +
          "      <h4><%- r.displayName %></h4>\n" +
          "      <p><%- r.comment %></p>\n" +
          "      <a href=\"/profile?u=<%= r.userId %>\">profile</a>\n" +
          "    </article>\n" +
          "  <% }) %>\n" +
          "</section>"
      },
      task: {
        type: "single",
        stem: "Which change BEST remediates finding #2?",
        stem_es: "¿Qué cambio remedia MEJOR el hallazgo #2?",
        choices: [
          "Strip script tags from comments when new reviews are saved",
          "Output both fields with the escaping tag `<%= %>` and add a CSP",
          "Set the HttpOnly flag on the session cookie of the portal",
          "Limit display names and comments to 200 characters each"
        ],
        answer: 1,
        rationale: [
          "Filtrar al guardar no protege las reseñas ya almacenadas, y un deny list de etiquetas se queda corto.",
          "<code>&lt;%= %&gt;</code> codifica para HTML al imprimir, así que cubre datos nuevos y antiguos (**output encoding**). La CSP con nonces añade otra capa.",
          "HttpOnly evita que un script lea la cookie, pero el script seguiría ejecutándose con el origen del portal.",
          "La longitud no impide que el texto se interprete como HTML."
        ],
        hint: "La corrección tiene que funcionar también para lo que ya está guardado.",
        explanation: "**Stored XSS** → **output encoding** según el contexto, en el momento de imprimir. Busca siempre la «salida cruda» del motor de plantillas (<code>&lt;%-</code>)."
      },
      debrief:
        "<p>Fíjate en que <code>userId</code> ya usaba <code>&lt;%=</code>: la debilidad no es del framework, sino de dos líneas concretas. Dentro de un <code>href</code>, si el valor no fuera numérico, habría que aplicar además <em>percent-encoding</em> (contexto URL) y validar el esquema si fuera una URL completa.</p>"
    },
    {
      title: "Finding #3 — investigate the link preview feature",
      body:
        "<p>Customers can paste a link to a repair shop's page and the portal shows its title. The document service runs on an EC2 instance whose role can read every object in the <code>claims-docs</code> bucket.</p>",
      body_es: "<p>Lee el código y el log de salida del proxy y clasifica el hallazgo #3.</p>",
      artifact: [
        {
          title: "docsvc/preview.py",
          lang: "python",
          content:
            "@app.post(\"/api/link-preview\")\n" +
            "@login_required\n" +
            "def link_preview():\n" +
            "    url = request.json[\"url\"]\n" +
            "    resp = requests.get(url, timeout=5)        # follows redirects by default\n" +
            "    title = re.search(r\"<title>(.*?)</title>\", resp.text, re.S)\n" +
            "    return {\"title\": title.group(1) if title else None}"
        },
        {
          title: "Egress proxy log (excerpt)",
          lang: "text",
          content:
            "10:02:14 docsvc-01 GET https://www.autotaller-norte.example/   200\n" +
            "10:05:51 docsvc-01 GET http://10.20.4.15:8080/admin/          200\n" +
            "10:05:53 docsvc-01 GET http://10.20.4.16:9200/_cat/indices    200"
        }
      ],
      task: {
        type: "single",
        stem: "Which weakness class BEST describes finding #3?",
        stem_es: "¿Qué clase de debilidad describe MEJOR el hallazgo #3?",
        choices: [
          "Server-side request forgery (SSRF)",
          "Cross-site request forgery (CSRF)",
          "Reflected cross-site scripting",
          "Open redirect"
        ],
        answer: 0,
        rationale: [
          "El servidor descarga la URL que elige el usuario y llega a destinos internos (10.20.4.15, 10.20.4.16) con su posición de red: es el **deputy** de un SSRF.",
          "En CSRF el abusado es el navegador de la víctima, que envía una petición con sus cookies; aquí quien hace la petición es el servidor.",
          "El título se devuelve como dato JSON; lo que muestra el log es a qué destinos llega el servidor.",
          "Una redirección abierta envía al **navegador** a otra web; aquí no se redirige a nadie."
        ],
        hint: "¿Quién hace la petición HTTP: el navegador del cliente o el servidor?",
        explanation: "**SSRF** (CWE-918): el servidor actúa como deputy y usa su posición de red y, potencialmente, las credenciales de su rol."
      },
      debrief:
        "<p>El log de salida es la pista: un servicio de documentos no tiene motivo para hablar con un panel de administración ni con un clúster de búsqueda internos. En la nube, el destino más sensible de un SSRF es el <em>metadata service</em>; de ahí la importancia de IMDSv2 (semana 06).</p>"
    },
    {
      title: "Finding #3 — choose the fix",
      body: "<p>Product management wants to keep the feature. Choose the changes that reduce the risk the most.</p>",
      body_es: "<p>Usa los requisitos del producto para elegir las correcciones.</p>",
      artifact: {
        title: "Requirements from product management",
        lang: "text",
        content:
          "- Previews are only needed for the 140 repair shops in the partner directory\n" +
          "- All partner sites use HTTPS\n" +
          "- The feature must keep working for logged-in customers"
      },
      task: {
        type: "multi",
        stem: "Which of the following changes BEST reduce the risk of finding #3?",
        stem_es: "¿Qué cambios reducen MEJOR el riesgo del hallazgo #3?",
        choices: [
          "Allow only HTTPS URLs to partner hosts and reject names that resolve to internal addresses",
          "Disable automatic redirects and send the fetcher's traffic through a proxy that blocks internal ranges",
          "Reject URLs that contain the strings localhost or 127.0.0.1",
          "Require an anti-CSRF token on the link preview request",
          "Validate the URL format with a strict regular expression",
          "Increase the request timeout to 30 seconds"
        ],
        answer: [0, 1],
        rationale: [
          "Un **allow list** de destinos (los 140 talleres, solo HTTPS) más la comprobación de la IP resuelta limita el servidor a lo previsto.",
          "Sin redirecciones, un destino permitido no puede reenviar al servidor a uno interno; el proxy de salida es la capa de red (**defense-in-depth**).",
          "Un deny list de cadenas falla ante otras formas de escribir una dirección interna o ante nombres que resuelven a IP privadas.",
          "El token anti-CSRF protege al navegador; el problema está en el servidor.",
          "Una URL bien formada puede apuntar a un destino interno.",
          "El tiempo de espera no tiene relación con el destino al que se conecta."
        ],
        hint: "Los requisitos te dan una lista cerrada de destinos: aprovéchala.",
        explanation: "El SSRF se mitiga con **allow listing** de destinos + validación de la IP resuelta + sin redirecciones; **egress filtering**, IMDSv2 y **least privilege** del rol son las capas adicionales."
      },
      debrief:
        "<p>Resuelve el nombre una sola vez y conecta a esa IP: si validas con una resolución y el cliente HTTP resuelve otra vez, abres un TOCTOU (el siguiente hallazgo trata justo de eso). Y reduce el rol de la instancia: leer todo el bucket <code>claims-docs</code> es más de lo que necesita una previsualización.</p>"
    },
    {
      title: "Finding #4 — review the import helper",
      body:
        "<p>The telematics import runs as a small C helper installed setuid root, because it must write to <code>/var/claims/import</code>. Users pass the path of the export file they want to overwrite.</p>",
      body_es: "<p>Identifica la debilidad del programa auxiliar privilegiado.</p>",
      artifact: {
        title: "import_helper.c",
        lang: "c",
        content:
          "int import_file(const char *path, const char *data, size_t len) {\n" +
          "    if (access(path, W_OK) != 0)              /* may the real user write here? */\n" +
          "        return -EACCES;\n" +
          "    log_audit(\"import\", path);                /* ... other work ... */\n" +
          "    int fd = open(path, O_WRONLY | O_TRUNC);  /* opened with root privileges */\n" +
          "    if (fd < 0) return -errno;\n" +
          "    write(fd, data, len);\n" +
          "    close(fd);\n" +
          "    return 0;\n" +
          "}"
      },
      task: {
        type: "single",
        stem: "Which weakness does the reviewer flag in finding #4?",
        stem_es: "¿Qué debilidad señala el revisor en el hallazgo #4?",
        choices: [
          "Time-of-check to time-of-use (TOCTOU) race condition",
          "Buffer overflow in the call to write()",
          "Use of a deprecated function",
          "Insecure deserialization of the import data"
        ],
        answer: 0,
        rationale: [
          "<code>access()</code> comprueba el **nombre** con los permisos del usuario real y <code>open()</code> vuelve a resolver el **nombre** con privilegios de root: entre ambos, el nombre puede apuntar a otro objeto.",
          "<code>write()</code> recibe la longitud del propio buffer; el problema está en qué archivo se abre.",
          "<code>access()</code> y <code>open()</code> no están obsoletas; el problema es usarlas por separado sobre un nombre.",
          "Los datos se escriben tal cual; no se reconstruye ningún objeto."
        ],
        hint: "¿El objeto que se comprueba es necesariamente el mismo que se abre?",
        explanation: "**TOCTOU** (CWE-367). Corrección: renunciar a los privilegios elevados, abrir una sola vez con <code>O_NOFOLLOW</code> y comprobar el descriptor con <code>fstat()</code> (**atomic functions** + **least privilege**)."
      },
      debrief:
        "<p>La clave es que comprobación y uso nombran el mismo archivo, pero el nombre se resuelve dos veces. Un diseño aún mejor: que el auxiliar privilegiado solo pueda escribir en un directorio fijo (<code>openat()</code> sobre un descriptor de ese directorio) y no acepte rutas arbitrarias.</p>"
    },
    {
      title: "Finding #5 — restore drafts safely",
      body: "<p>The claim editor stores drafts in the browser and sends them back when the customer resumes work.</p>",
      body_es: "<p>Elige la corrección para la restauración de borradores.</p>",
      artifact: {
        title: "docsvc/drafts.py",
        lang: "python",
        content:
          "@app.post(\"/api/drafts/restore\")\n" +
          "@login_required\n" +
          "def restore_draft():\n" +
          "    blob = base64.b64decode(request.form[\"draft\"])\n" +
          "    draft = pickle.loads(blob)        # draft object created by the editor\n" +
          "    return render_template(\"draft.html\", draft=draft)"
      },
      task: {
        type: "single",
        stem: "Which change BEST remediates finding #5?",
        stem_es: "¿Qué cambio remedia MEJOR el hallazgo #5?",
        choices: [
          "Wrap pickle.loads in a try/except block and log every exception",
          "Check the type of the object returned by pickle.loads before rendering",
          "Scan the decoded blob with the antivirus engine before loading it",
          "Send drafts as JSON and validate them against a schema before use"
        ],
        answer: 3,
        rationale: [
          "Capturar excepciones no impide que <code>pickle.loads</code> ejecute la lógica de las clases durante la carga.",
          "Comprobar el tipo **después** de cargar llega tarde: el código ya se ejecutó durante la deserialización.",
          "Un antivirus no sabe qué objetos reconstruirá la aplicación.",
          "JSON solo crea datos (diccionarios, listas, números y cadenas) y el esquema valida campos y tipos: el cliente ya no puede elegir qué clases se instancian."
        ],
        hint: "¿Cuándo se ejecuta el código peligroso: al cargar el objeto o al usarlo?",
        explanation: "**Insecure deserialization** (CWE-502): formato de solo datos + validación de esquema. Mejor aún: guardar el borrador en el servidor y enviar solo un identificador."
      },
      debrief:
        "<p>La documentación de Python advierte que <code>pickle</code> no es seguro con datos no confiables. Si un formato nativo fuera imprescindible (en Java, por ejemplo), las alternativas son un HMAC verificado <strong>antes</strong> de deserializar, un allow list de clases (<code>ObjectInputFilter</code>) y ejecutar con least privilege.</p>"
    },
    {
      title: "Finding #6 — hard-coded payment credentials",
      body:
        "<p>Secret scanning flagged a configuration file in the front-end repository. The repository is mirrored every night to the payment vendor's support portal.</p>",
      body_es: "<p>Decide cómo remediar las credenciales embebidas.</p>",
      artifact: [
        {
          title: "config/payments.js (committed 2026-03-02)",
          lang: "javascript",
          content:
            "module.exports = {\n" +
            "  gatewayUrl: \"https://api.paygate.example/v2\",\n" +
            "  apiKey: \"PAYGATE-PROD-7f3c…b71e\",       // truncated in this report\n" +
            "  webhookSecret: \"WHSEC-PROD-77ab…e019\"    // truncated in this report\n" +
            "};"
        },
        {
          title: "Secret scanning result",
          lang: "text",
          content:
            "2 findings in commit 8c1d2e7 (2026-03-02)\n" +
            "config/payments.js:3  generic-api-key   status: active\n" +
            "config/payments.js:4  generic-secret    status: active\n" +
            "Note: repository mirrored nightly to an external vendor portal"
        }
      ],
      task: {
        type: "multi",
        stem: "Which of the following actions BEST remediate finding #6?",
        stem_es: "¿Qué acciones remedian MEJOR el hallazgo #6?",
        choices: [
          "Revoke and rotate the API key and webhook secret at the payment gateway",
          "Load the secrets at runtime from the secrets manager using the service's workload identity",
          "Delete config/payments.js in a new commit",
          "Base64-encode the values so that the scanner stops matching them",
          "Move the values to a .env file committed next to the code",
          "Rename the variables so that they do not look like secrets"
        ],
        answer: [0, 1],
        rationale: [
          "La credencial ya salió de la empresa (el espejo nocturno): se trata como comprometida y se **revoca y rota** primero.",
          "**Secrets management**: el secreto llega en tiempo de ejecución, cada lectura se audita y puede rotarse sin volver a desplegar.",
          "Borrarlo en un commit nuevo lo deja en el historial y en el espejo.",
          "Codificar no es cifrar y solo engaña al escáner.",
          "Un .env versionado es el mismo secreto embebido con otro nombre.",
          "Cambiar los nombres no protege nada y además esconde el problema al escáner."
        ],
        hint: "Primero, lo que ya está expuesto; después, que no vuelva a pasar.",
        explanation: "**Embedded secrets** → **key rotation** inmediata + **secrets management** (o identidad de la carga). Después: secret scanning con *push protection* y *hooks* de pre-commit."
      },
      debrief:
        "<p>Revisa también los logs del proveedor de pagos desde el 2 de marzo para detectar usos indebidos, y pregunta por qué el repositorio se replica fuera: un espejo externo es otra superficie de ataque (<em>vulnerable third parties</em>).</p>"
    },
    {
      title: "Finding #7 — string copy in the telematics parser",
      body:
        "<p>The C library parses messages received from in-car devices over the mobile network. During fuzzing, long VIN fields crashed the parser.</p>",
      body_es: "<p>Elige la corrección del desbordamiento detectado por el fuzzing.</p>",
      artifact: {
        title: "telematics.c",
        lang: "c",
        content:
          "#define VIN_LEN 17\n\n" +
          "int parse_vin(const char *field, struct record *rec) {\n" +
          "    char vin[VIN_LEN + 1];\n" +
          "    strcpy(vin, field);              /* field comes from the device message */\n" +
          "    return normalize_vin(vin, rec);\n" +
          "}"
      },
      task: {
        type: "single",
        stem: "Which change BEST remediates finding #7?",
        stem_es: "¿Qué cambio remedia MEJOR el hallazgo #7?",
        choices: [
          "Increase the vin buffer to 256 bytes to leave plenty of margin",
          "Compile the library with stack canaries and enable ASLR on the servers",
          "Reject fields longer than VIN_LEN and copy with a bounded function",
          "Validate the VIN later, in the API that stores the parsed record"
        ],
        answer: 2,
        rationale: [
          "Un buffer mayor solo desplaza el límite: un campo más largo seguiría desbordándolo.",
          "Los canaries y ASLR dificultan la explotación (defense-in-depth), pero el overflow sigue ahí.",
          "Comprobar la longitud y usar una copia acotada (<code>snprintf</code>, o <code>memcpy</code> tras <code>strnlen</code>) elimina el desbordamiento: **memory-safe functions**.",
          "Validar después del parseo llega tarde: el desbordamiento ocurre dentro de <code>parse_vin</code>."
        ],
        hint: "La corrección tiene que estar en la línea que copia.",
        explanation: "**Buffer overflow** (CWE-120) causado por una función insegura y desaconsejada (<code>strcpy</code>). Corrección: comprobación de límites con funciones acotadas; la protección del compilador es complementaria."
      },
      debrief:
        "<p>Añade <code>strcpy</code>, <code>strcat</code>, <code>sprintf</code> y <code>gets</code> a una lista de funciones prohibidas en CI (reglas SAST o el <code>banned.h</code> del Microsoft SDL). Y, para el código nuevo que analiza datos externos, valora un lenguaje memory-safe.</p>"
    },
    {
      title: "Finding #8 — TLS configuration of the portal",
      body:
        "<p>The external TLS scan of the portal reported several weaknesses. All supported customer browsers and partner API clients support TLS 1.2.</p>",
      body_es: "<p>Elige el cambio de configuración TLS.</p>",
      artifact: [
        {
          title: "nginx — claims portal",
          lang: "nginx",
          content:
            "server {\n" +
            "    listen 443 ssl;\n" +
            "    server_name claims.northwind.example;\n" +
            "    ssl_protocols TLSv1 TLSv1.1 TLSv1.2;\n" +
            "    ssl_ciphers   RC4-SHA:DES-CBC3-SHA:AES128-SHA:ECDHE-RSA-AES128-GCM-SHA256;\n" +
            "    ssl_prefer_server_ciphers on;\n" +
            "}"
        },
        {
          title: "TLS scan summary",
          lang: "text",
          content:
            "TLS 1.0 offered (deprecated)\n" +
            "TLS 1.1 offered (deprecated)\n" +
            "TLS 1.3 not offered\n" +
            "RC4 offered\n" +
            "3DES offered (64-bit block cipher)\n" +
            "Static RSA key exchange offered (no forward secrecy)"
        }
      ],
      task: {
        type: "single",
        stem: "Which configuration change BEST remediates finding #8?",
        stem_es: "¿Qué cambio de configuración remedia MEJOR el hallazgo #8?",
        choices: [
          "Keep the protocols and replace the certificate with a 4096-bit RSA one",
          "Enable only TLS 1.2 and 1.3, with only ECDHE and AEAD cipher suites",
          "Keep the configuration and add a Strict-Transport-Security header",
          "Disable TLS 1.0 and 1.1 but keep the current cipher list for now"
        ],
        answer: 1,
        rationale: [
          "Una clave mayor no retira los protocolos obsoletos ni las suites débiles.",
          "TLS 1.2/1.3 con suites ECDHE + AES-GCM o ChaCha20-Poly1305 elimina RC4, 3DES y el intercambio RSA estático, y aporta forward secrecy; la restricción de compatibilidad lo permite.",
          "HSTS fuerza HTTPS, pero no decide qué se negocia.",
          "Corrige los protocolos, pero deja RC4, 3DES y el intercambio sin forward secrecy."
        ],
        hint: "Repasa la lista del escaneo: ¿qué opción elimina todos los puntos?",
        explanation: "**Weak ciphers** → **encryption** con protocolos y suites vigentes (perfil intermediate de Mozilla, NIST SP 800-52 Rev. 2). Valida después con un cliente que intente TLS 1.1: el handshake debe fallar."
      },
      debrief:
        "<p>Si un día apareciera un cliente <em>legacy</em> que solo habla TLS 1.0, la respuesta de arquitecto no es debilitar el portal para todos, sino aislar ese caso (un endpoint propio, restringido por origen) con fecha de retirada.</p>"
    },
    {
      title: "Map the findings to their primary mitigation",
      body:
        "<p>Before the remediation meeting you prepare a one-page summary that maps each finding to the primary mitigation from the CAS-005 list.</p>",
      body_es: "<p>Empareja cada hallazgo con la mitigación que elimina su causa raíz.</p>",
      artifact: {
        title: "Review summary",
        lang: "text",
        content:
          "#1 SQL built by string concatenation (claims API)\n" +
          "#2 Reviews printed with <%- %> (front end)\n" +
          "#3 Link preview fetches any URL (document service)\n" +
          "#4 access() followed by open() in a setuid helper\n" +
          "#5 pickle.loads on data sent by the browser\n" +
          "#6 Payment API key committed to the repository\n" +
          "#7 strcpy into a fixed buffer (telematics parser)\n" +
          "#8 TLS 1.0, RC4 and 3DES enabled (portal)"
      },
      task: {
        type: "match",
        stem: "Match each finding to its primary mitigation.",
        stem_es: "Empareja cada hallazgo con su mitigación principal.",
        pairs: [
          ["#1 SQL built by string concatenation", "Parameterized queries"],
          ["#2 Reviews printed with <%- %>", "Context-aware output encoding"],
          ["#3 Link preview fetches any URL", "Destination allow listing"],
          ["#4 access() followed by open()", "Atomic operation on the same descriptor"],
          ["#5 pickle.loads on browser data", "Data-only format with schema validation"],
          ["#6 API key committed to the repository", "Secrets management with key rotation"],
          ["#7 strcpy into a fixed buffer", "Bounds checking with memory-safe functions"],
          ["#8 TLS 1.0, RC4 and 3DES enabled", "Modern protocols and AEAD cipher suites"]
        ],
        extra: ["Code signing", "Fail safe (fail open)"],
        hint: "Para cada hallazgo, pregúntate qué elimina la causa raíz, no qué reduce el daño.",
        explanation: "Cada debilidad tiene una mitigación principal que ataca su causa raíz; las demás (WAF, CSP, canaries, egress filtering) son complementarias. *Code signing* protege la integridad de los artefactos y *fail open* es justo lo contrario de lo que necesita un control de acceso."
      },
      debrief:
        "<p>Este mapa es el que el examen espera que tengas automatizado. Repasa la tabla «debilidad → mitigación principal → complementaria» de la teoría (§10).</p>"
    },
    {
      title: "Order the remediation backlog by risk",
      body:
        "<p>Finding #6 (the leaked payment key) was handled as an incident: the key was revoked and rotated the same day. The SCA report added one dependency finding. Order the rest of the backlog.</p>",
      body_es: "<p>Ordena la cola de remediación combinando explotación, probabilidad, exposición y datos.</p>",
      artifact: {
        title: "Remediation backlog with context",
        lang: "text",
        content:
          "A  log4j-core 2.14.1 in the reporting module of the internet-facing portal\n" +
          "   CVE-2021-44228 · CVSS 10.0 · listed in CISA KEV · EPSS 0.94\n" +
          "B  #1 SQL injection in claim search · internet-facing · any logged-in customer\n" +
          "   can read other customers' claims (PII of 2 million customers)\n" +
          "C  #3 SSRF in link preview · login required · returns only the page title\n" +
          "   internal admin panels reachable from the document service\n" +
          "D  #8 TLS 1.0 / RC4 / 3DES on the portal · requires a man-in-the-middle position\n" +
          "E  CVSS 9.8 library flaw on an isolated test server with synthetic data\n" +
          "   not in KEV · EPSS 0.02"
      },
      task: {
        type: "order",
        stem: "Place the backlog items in the order in which they should be remediated, highest priority first.",
        stem_es: "Ordena los elementos de la cola según deben remediarse, de mayor a menor prioridad.",
        items: [
          "A — log4j-core in the internet-facing portal (CISA KEV, EPSS 0.94)",
          "B — SQL injection in claim search exposing other customers' PII",
          "C — SSRF in link preview reaching internal admin panels (login required)",
          "D — TLS 1.0, RC4 and 3DES on the portal (requires a MITM position)",
          "E — CVSS 9.8 flaw on an isolated test server (EPSS 0.02, synthetic data)"
        ],
        hint: "Explotación confirmada y exposición primero; un CVSS alto en un activo aislado, al final.",
        explanation: "A: explotación activa confirmada (KEV) en un activo expuesto → cambio de emergencia. B: cualquier cliente autenticado alcanza datos personales de 2 millones de clientes. C: grave, pero exige login y solo devuelve el título (SSRF semiciego). D: exige una posición de intermediario en la red. E: CVSS alto, pero aislado, con datos sintéticos y una probabilidad muy baja."
      },
      debrief:
        "<p>El CVSS más alto (A, 10.0) coincide aquí con la primera posición, pero el 9.8 de E va el último: la exposición, los datos y la probabilidad pesan tanto como la severidad. Lo que no se pueda corregir ya (por ejemplo, el SSRF mientras se rediseña) recibe un control compensatorio temporal con dueño y fecha: filtrado de salida y un rol de instancia más restringido.</p>"
    }
  ],
  takeaways: [
    "Sigue el dato: source → sink. Casi todas las debilidades de 4.2 son un dato no confiable que llega a un intérprete sin tratamiento.",
    "Corrige la causa raíz (parametrizar, codificar al imprimir, allow list de destinos, operaciones atómicas, formatos de solo datos) y añade capas que limiten el daño.",
    "Un secreto expuesto se revoca y se rota primero; borrarlo del código no basta.",
    "ASLR, canaries, WAF y CSP son defense-in-depth, no correcciones.",
    "Prioriza con CISA KEV, EPSS, CVSS y el contexto del activo, no solo con el CVSS."
  ],
  theory: [
    { label: "Semana 11B — Injection", href: "../../semana-11-ops-siem/teoria-vulnerabilidades.html#injection" },
    { label: "Semana 11B — XSS y output encoding", href: "../../semana-11-ops-siem/teoria-vulnerabilidades.html#xss" },
    { label: "Semana 11B — Confused deputy, CSRF y SSRF", href: "../../semana-11-ops-siem/teoria-vulnerabilidades.html#deputy" },
    { label: "Semana 11B — Memoria y deprecated functions", href: "../../semana-11-ops-siem/teoria-vulnerabilidades.html#memoria" },
    { label: "Semana 11B — Race conditions y TOCTOU", href: "../../semana-11-ops-siem/teoria-vulnerabilidades.html#concurrencia" },
    { label: "Semana 11B — Insecure deserialization", href: "../../semana-11-ops-siem/teoria-vulnerabilidades.html#deserialization" },
    { label: "Semana 11B — Secretos y weak ciphers", href: "../../semana-11-ops-siem/teoria-vulnerabilidades.html#config" },
    { label: "Semana 11B — Priorizar la remediación", href: "../../semana-11-ops-siem/teoria-vulnerabilidades.html#priorizacion" }
  ]
});
