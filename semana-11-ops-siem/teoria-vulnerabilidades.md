# Semana 11 (parte B) — Debilidades y mitigaciones (Secure code review)

> [!KEY] Qué vas a dominar
> Vas a aprender a leer un fragmento de código o un informe de escáner como quien revisa el código **y** responde de la remediación: reconocer cada debilidad del objetivo 4.2 por su patrón mínimo, exigir la versión corregida, entender **por qué** funciona la mitigación y decidir **qué se corrige primero**. En el examen verás un fragmento, un hallazgo SAST/SCA o un escaneo, y la pregunta *"Which of the following is the BEST recommendation?"*.
> **Objetivos CAS-005:** 4.2 (Given a scenario, analyze vulnerabilities and attacks, and recommend solutions to reduce the attack surface)
> La parte A de la semana (4.1) está en [Monitoreo, SIEM y análisis de datos](teoria.md).

:::toc

## 0. Fundamentos previos {#fundamentos}

> [!TIP] Repaso exprés
> Si algo de esta sección te suena nuevo, repásalo en la Semana 00: [CySA+ · gestión de vulnerabilidades](../semana-00-nivelacion/teoria-cysa-plus.md#cy-vulns) · [PenTest+ · vulnerabilidades típicas de un informe](../semana-00-nivelacion/teoria-pentest-plus.md#pt-vulns).

Antes de entrar en cada fallo conviene fijar tres palabras que se confunden mucho. Una **weakness** (*debilidad*) es un tipo de error de diseño o de código, y MITRE los cataloga en la **CWE** (*Common Weakness Enumeration*): CWE-89, por ejemplo, es la inyección SQL en cualquier programa. Una **vulnerability** es una instancia concreta de esa debilidad en un producto y una versión, y suele recibir un **CVE**. Un **exploit** es el medio de aprovecharla.

La consecuencia práctica es que, si eliminas la debilidad, eliminas también todas las vulnerabilidades futuras de ese tipo.

La **attack surface** (superficie de ataque) es la suma de los puntos de entrada a tu sistema: endpoints, parámetros, archivos, colas, dependencias y cuentas. Hay tres formas de reducirla: **menos puntos** (least functionality), **puntos más difíciles de abusar** (validar, codificar, parametrizar) y **menos daño si uno cae** (least privilege).

Para revisar código hace falta un vocabulario de tres piezas. Un **source** es el lugar por donde entra un dato que no controlas: un parámetro, una cabecera, un archivo o una fila escrita por un usuario. Un **sink** es el lugar donde ese dato puede hacer daño: un intérprete SQL, una shell, el navegador, un deserializador, un cliente HTTP o una copia de memoria. Un **trust boundary** es la línea donde cambia la confianza.

Con eso, casi todo el 4.2 se reduce a dos situaciones: **un dato no confiable llega a un sink sin tratamiento**, o **un componente usa su autoridad para otro sin comprobar**.

> [!TIP] Las tres preguntas del revisor
> 1. ¿De dónde viene el dato y quién lo controla?
> 2. ¿Qué lo interpreta?
> 3. ¿Con qué privilegios y en nombre de quién se ejecuta la operación?

Un hallazgo **SAST** (*static application security testing*, el análisis del código sin ejecutarlo; [semana 04](../semana-04-arch-resilient/teoria.md#sast-dast-iast-rasp)) describe justo ese camino: dónde entra el dato, por dónde pasa y en qué sink acaba. Así luce, de forma típica, el informe de un escáner:

```text Hallazgo SAST (formato típico)
[HIGH] CWE-89  Improper Neutralization of Special Elements used in an SQL Command
  Source: HttpServletRequest.getParameter("status")   ClaimController.java:41
  Sink:   java.sql.Statement.executeQuery(String)      ClaimSearchDao.java:27
  Path:   status -> ClaimService.search() -> ClaimSearchDao.search()
```

> [!QUIZ] ¿Por qué un valor leído de tu propia base de datos puede ser un *source* no confiable?
> Porque la confianza depende de **quién escribió el dato**, no de dónde lo lees. Un comentario de un cliente impreso sin codificar es un **stored XSS**, y concatenado en otra consulta es una **second-order injection**.

## 1. Injection: separar el código de los datos {#injection}

Imagina un formulario de búsqueda: tu programa toma lo que el usuario escribió y lo pega dentro de una frase en SQL (*Structured Query Language*, el lenguaje con el que se piden datos a una base de datos), y luego le entrega esa frase entera al motor. ¿Cómo sabe el motor dónde acaba tu instrucción y dónde empieza lo que escribió el usuario? No lo sabe, y de ahí nace la **injection**: un dato no confiable llega a un intérprete (SQL, shell, LDAP, plantillas) **mezclado con el código**, y el intérprete no puede distinguir la instrucción del dato.

> [!ANALOGY] El formulario frente a la carta dictada
> En un formulario de transferencia, el empleado lee cada casilla como lo que es: si alguien escribe en "concepto" *"y además transfiere mil euros"*, sigue siendo el concepto. Si, en cambio, el cliente dicta una carta y el empleado ejecuta todo lo que diga, el texto del cliente **se convierte en instrucciones**. Concatenar es la carta; parametrizar, el formulario.
> *Dónde se rompe:* el empleado sospecharía; el parser SQL ejecuta literalmente la estructura que recibe.

> [!HOW] Por qué el patrón es débil
> 1. El código construye **una sola cadena**: texto fijo más el valor que escribió el usuario, pegados uno tras otro. Para el programa son dos cosas distintas; para la base de datos será un único texto.
> 2. Esa cadena llega al motor, que la **analiza** (*parse*) leyendo de izquierda a derecha para deducir la estructura: qué tabla, qué condición, dónde empieza y dónde acaba cada literal.
> 3. Si el valor contiene un **delimitador** (una comilla, un punto y coma, un comentario), ese delimitador cierra el literal antes de tiempo y todo lo que sigue se interpreta como código, no como dato. El motor no tiene manera de saber que tú no querías eso.
> 4. En una **parameterized query** (*prepared statement*) el camino es otro. Primero viaja la plantilla con marcadores (`?`, `$1`), y el motor la analiza **antes** de que exista el dato. Después viaja cada valor por separado y se enlaza (*bind*) como literal tipado, así que ya no hay estructura que el dato pueda cambiar.

![Concatenación vs consulta parametrizada: el dato mezclado con el código frente al dato que viaja aparte](../shared/img/w11b-concatenacion-vs-parametrizada.svg)

> [!REAL] Inseguro vs corregido (Java)
> ```java Inseguro: concatenación (CWE-89)
> String sql = "SELECT id, amount FROM claims WHERE customer_id = '"
>            + request.getParameter("customer") + "' AND status = '"
>            + request.getParameter("status") + "'";
> ResultSet rs = conn.createStatement().executeQuery(sql);
> ```
> ```java Corregido: consulta parametrizada
> String sql = "SELECT id, amount FROM claims WHERE customer_id = ? AND status = ?";
> try (PreparedStatement ps = conn.prepareStatement(sql)) {
>     ps.setString(1, customerId);   // valor tipado, nunca parte del SQL
>     ps.setString(2, status);       // además validado contra un allow list (OPEN, CLOSED...)
>     try (ResultSet rs = ps.executeQuery()) { /* ... */ }
> }
> ```
> **Señales en la revisión:** `+`, f-strings o `format()` construyendo consultas; `Statement.execute*` con una variable; métodos "raw" del ORM con interpolación.

No todos los intérpretes son SQL, y no en todos la corrección es un marcador. Esta tabla te ayuda a elegir la defensa según el intérprete: cuando el marcador existe, se usa; cuando no (identificadores, código), se restringe con una allow list o se evita evaluar datos.

| Intérprete | Patrón inseguro | Corrección |
|---|---|---|
| OS command (CWE-78) | `os.system("convert " + name)` | `subprocess.run([...])` con lista de argumentos, sin shell |
| LDAP (CWE-90) | `"(uid=" + user + ")"` | escapar el valor según RFC 4515 |
| Identificadores SQL | `"ORDER BY " + sort` | no admiten marcadores: **allow list** de columnas |
| Código (CWE-94) | `eval(expr)` | no evaluar datos; plantilla fija con variables |

> [!WHY] ¿Por qué parametrizar y no "escapar bien"?
> El problema de "escapar bien" es que el escape depende del dialecto, de la codificación y del contexto, y basta un olvido en un solo sitio para reabrir el fallo. Parametrizar elimina la clase de problema **por construcción**, porque el dato nunca se mezcla con la estructura. Es un **security design pattern**, y rinde al máximo dentro de una capa de datos que solo ofrezca métodos parametrizados.

**Mitigaciones:** la principal es la consulta parametrizada. Las complementarias son la **input validation** con allow list, el **least privilege** de la cuenta de base de datos (sin DDL, es decir, sin poder crear ni borrar tablas), los errores genéricos y un **WAF** (*web application firewall*) como *virtual patch* temporal. Todas juntas forman la **defense-in-depth**.

> [!EXAM] Cómo lo verás en inglés
> - *"...user input is **concatenated** into SQL statements"* → **parameterized queries / prepared statements**.
> - *"...a vendor application that cannot be changed until the next release"* → **WAF** (*virtual patching*) como control compensatorio.
> - Pistas: *"a single quote causes a database error"*, *"dynamic query"*. Colocaciones: *bind parameters*, *validate input against an allow list*.

> [!TRAP] Distractores típicos
> - "Input validation" como BEST cuando se ofrece parametrizar: es **complementaria**.
> - "Stored procedures" (solo sirven sin SQL dinámico dentro), "replace single quotes" (frágil), "encrypt the database" (la app descifra para servir la consulta).

> [!QUIZ] El equipo ya usa `PreparedStatement`, pero `sort` se concatena en `ORDER BY`. ¿Basta con un `?`?
> No: los marcadores sirven para **valores**, no para identificadores. Usa un **allow list** que traduzca la elección (`"date"` → `created_at`) y rechace todo lo demás.

## 2. Cross-site scripting (XSS) y output encoding {#xss}

Cuando un usuario escribe un comentario en una web y ese comentario aparece en la página que ven otros, el navegador de cada lector tiene que decidir si lo que recibe es texto o es una orden. Si la aplicación lo imprimió sin tratarlo, el navegador lo interpreta como HTML y, si trae un script, lo ejecuta. Eso es **XSS** (*cross-site scripting*): la aplicación imprime datos no confiables sin codificarlos para su contexto y el navegador de la víctima los ejecuta como HTML o JavaScript **con el origen del sitio** (esquema, host y puerto). Por eso el script puede leer la página y actuar como el usuario.

Hay tres variantes. En **stored**, el dato malicioso queda guardado en la base de datos y se sirve a todos. En **reflected**, viaja en la petición y vuelve en la respuesta. Y en **DOM-based**, el fallo está en el JavaScript del cliente, en un sink como `innerHTML`.

> [!ANALOGY] Las comillas de una cita
> En un periódico, la cita va entre comillas y nadie confunde las palabras del entrevistado con las del diario. **Output encoding** es entrecomillar los datos, pero cada "idioma" tiene sus comillas: entidades en HTML (`&lt;`), *percent-encoding* en una URL (`%3C`), escapes Unicode en JavaScript (`\u003c`).
> *Dónde se rompe:* dentro de un `<script>`, un `onclick` o un `style` no hay comillas fiables: ahí la regla es **no poner datos**.

> [!HOW] Por qué el patrón es débil
> 1. El navegador recibe el HTML y lo analiza. En ese lenguaje, los caracteres `<`, `>`, `"`, `'` y `&` son **estructurales**: abren etiquetas, cierran atributos o inician entidades.
> 2. Si un dato que los contiene se imprime sin codificar, **cambia el modo** del parser: abre una etiqueta, cierra un atributo o empieza un script, y lo que era un dato pasa a ser estructura.
> 3. El **encoding** convierte esos caracteres en su forma literal **para ese contexto** (en HTML no se codifica igual que en una URL). Se aplica **al imprimir**, porque solo en ese momento sabes en qué contexto va a caer el dato.

![Output encoding según el contexto: un mismo dato, seis sinks y la regla de cada uno](../shared/img/w11b-output-encoding-contextos.svg)

> [!REAL] Inseguro vs corregido
> ```html Inseguro (EJS): la etiqueta <%- imprime el valor sin codificar
> <p class="author"><%- review.displayName %></p>
> <div class="body"><%- review.comment %></div>
> ```
> ```html Corregido: <%= codifica para HTML y el navegador muestra texto
> <p class="author"><%= review.displayName %></p>
> <div class="body"><%= review.comment %></div>
> ```
> ```javascript DOM: sink peligroso frente a sink seguro
> el.innerHTML = comment;     // el navegador analiza el valor como HTML
> el.textContent = comment;   // el valor se inserta como texto
> ```
> Busca la "salida cruda" de cada motor: `<%- %>` (EJS), `{{{ }}}` (Handlebars), `|safe` (Jinja2), `Html.Raw()` (Razor), `dangerouslySetInnerHTML` (React), `v-html` (Vue). Para HTML enriquecido, un **sanitizer** con allow list (DOMPurify).

**Mitigaciones:** la principal es el **output encoding** por contexto, que los motores modernos hacen solo mediante el auto-escaping. Las complementarias (defense-in-depth) son la **Content-Security-Policy** (una cabecera que limita de dónde puede ejecutarse JavaScript) con nonces, las cookies `HttpOnly` (que el script no puede leer) y la **input validation** de los campos con formato conocido.

> [!EXAM] Cómo lo verás en inglés
> - *"...comments posted by users **execute script in other users' browsers**"* → stored XSS → **output encoding**.
> - *"Which header would BEST **mitigate the impact** of XSS?"* → **CSP**. *"...scripts must not read the session cookie"* → **HttpOnly**.
> - Pistas: *"displayed to other users"*, *"reflected in the response"*, *"innerHTML"*.

> [!TRAP] Distractores típicos
> - "Filter `<script>` from input": deny list incompleto que además estropea datos legítimos.
> - "HttpOnly prevents XSS": solo protege la cookie.
> - XSS no es CSRF: XSS **ejecuta código** en tu origen; CSRF solo **envía una petición** con las cookies de la víctima.

> [!QUIZ] Un componente React muestra la biografía del usuario con `dangerouslySetInnerHTML`. ¿Hay riesgo?
> Sí: esa propiedad desactiva el escape automático. Muéstrala como texto (`{bio}`) o sanitízala con allow list, y añade una CSP.

## 3. Autoridad prestada: confused deputy, CSRF y SSRF {#deputy}

¿Qué pasa cuando alguien con permisos actúa a petición de otro que no los tiene, y no comprueba si ese otro tiene derecho a lo que pide? Ese alguien es un **deputy** (*delegado*): un componente con autoridad propia (permisos, las cookies del usuario, una posición en la red) que actúa a petición de otro. Se **confunde** cuando usa *su* autoridad para algo que el solicitante no podría hacer por sí mismo. CSRF y SSRF son casos particulares de este mismo patrón.

> [!ANALOGY] El mensajero con llave maestra
> Si cualquiera puede darle al mensajero una nota "lleva esto al despacho de dirección" y él la cumple sin preguntar quién la manda, cualquier visitante usa la llave maestra sin tenerla.
> *Dónde se rompe:* el mensajero reconocería a un desconocido; el software solo sabe de quién viene la orden si el diseño se lo dice.

### 3.1 Confused deputy {#confused-deputy}

El término viene de Norm Hardy (1988). Un compilador tenía permiso para escribir en el archivo de facturación, dejaba al usuario elegir el archivo de salida, y un usuario eligió justo el de facturación. De ahí salen las tres condiciones del patrón: el deputy tiene una autoridad que el solicitante no tiene, el solicitante **elige el objeto** y el deputy **no comprueba** su derecho sobre él.

```python Inseguro: el servicio usa SU credencial sobre el objeto que elige el usuario
@app.get("/documents/<doc_id>")
def get_document(doc_id):
    return storage.read(doc_id, credentials=SERVICE_ADMIN_CREDS)
```

```python Corregido: autoriza cada objeto con la identidad de quien pide
@app.get("/documents/<doc_id>")
def get_document(doc_id):
    doc = repo.find(doc_id)
    if doc is None or not policy.can_read(current_user, doc):
        abort(404)                         # deny by default
    return storage.read(doc.path, credentials=DOCS_READONLY_CREDS)
```

El mismo patrón aparece entre cuentas de la nube. Muchos proveedores SaaS acceden a tu cuenta asumiendo un rol IAM que tú creas. Si ese rol solo confía en "la cuenta del proveedor", otro cliente del mismo proveedor podría lograr que el proveedor use **tu** rol. AWS lo evita con un **external ID**, un valor único por cliente que el proveedor debe presentar al asumir el rol (y con `aws:SourceArn` o `aws:SourceAccount` para sus propios servicios). Fíjate en la condición del ejemplo:

```json Trust policy de un rol asumido por un proveedor SaaS
{
  "Effect": "Allow",
  "Principal": { "AWS": "arn:aws:iam::111122223333:root" },
  "Action": "sts:AssumeRole",
  "Condition": { "StringEquals": { "sts:ExternalId": "c7f1e2d4-9b3a-4821" } }
}
```

Un **agente de IA** que obedece instrucciones escondidas en un documento es otro deputy confundido: sus herramientas deben actuar con los permisos del usuario y pedir aprobación humana para lo sensible ([semana 03](../semana-03-grc-threat/teoria.md)).

**Mitigaciones:** autorizar cada objeto con la identidad del solicitante (*complete mediation*), aplicar **least privilege** al deputy y usar credenciales de alcance limitado (*valet key*).

### 3.2 Cross-site request forgery (CSRF) {#csrf}

Estás conectado a tu banco en una pestaña y abres otra con una página ajena. Esa página consigue que tu navegador envíe una petición a tu banco, y como el navegador adjunta las cookies de sesión a cualquier petición hacia ese sitio, sin importar quién la iniciara, el banco la acepta como tuya. Eso es **CSRF** (*cross-site request forgery*): el navegador es el deputy. El atacante no ve la respuesta, pero provoca **acciones que cambian estado**, como cambiar el email o hacer una transferencia.

```python Inseguro: la cookie de sesión basta para cambiar el email
@app.post("/account/email")
def change_email():
    user = session_user()                  # la cookie viaja sola en cualquier petición
    user.email = request.form["email"]     # nada que solo pueda conocer nuestra página
```

```python Corregido: token anti-CSRF + cookie SameSite
@app.post("/account/email")
@csrf_protect                              # compara el token del formulario con el de la sesión
def change_email(): ...
# Set-Cookie: session=...; Secure; HttpOnly; SameSite=Lax
```

**Por qué funciona.** El **anti-CSRF token** (*synchronizer token pattern*) es un valor impredecible, ligado a la sesión, que solo tu página conoce, porque la **same-origin policy** del navegador impide que otra web lo lea. Una petición forjada no puede incluirlo y el servidor la rechaza. La cookie **SameSite=Lax/Strict** va por otro camino: evita que el navegador adjunte la cookie a peticiones iniciadas desde otro sitio.

Como complementos, comprueba `Origin` o `Sec-Fetch-Site`, reautentica las acciones críticas y no cambies estado con `GET`. Un XSS anula el token, porque el script corre en tu origen y puede leerlo.

### 3.3 Server-side request forgery (SSRF) {#ssrf}

Muchas aplicaciones descargan una URL por ti: previsualizar un enlace, importar una imagen, comprobar un webhook. Si esa URL la elige el usuario, aparece el **SSRF** (*server-side request forgery*). La petición sale **del servidor**, no del navegador, así que alcanza la red interna, los paneles de administración o el **metadata service** de la nube (el servicio que entrega a la instancia información y credenciales temporales de su rol), con la posición de red y las credenciales del servidor.

```python Inseguro: descarga cualquier URL que indique el usuario
@app.post("/preview")
def preview():
    url = request.json["url"]
    r = requests.get(url, timeout=5)        # además sigue redirecciones por defecto
    return extract_title(r.text)
```

```python Corregido (esquema): allow list, IP resuelta y sin redirecciones
ALLOWED_HOSTS = {"images.partner-cdn.example", "docs.example.com"}

@app.post("/preview")
def preview():
    u = urlsplit(request.json["url"])
    if u.scheme != "https" or u.hostname not in ALLOWED_HOSTS:
        abort(400)                                  # allow list de destinos
    ip = resolve_once(u.hostname)                   # resolver una sola vez...
    if not ipaddress.ip_address(ip).is_global:
        abort(400)                                  # ...y rechazar privadas, loopback, link-local
    r = fetch_pinned(u, ip, allow_redirects=False)  # conectar a esa IP, sin redirecciones
    return extract_title(r.text)
```

**Por qué funciona:** el **allow list** de destinos obliga a encajar en lo previsto, mientras que un deny list ("localhost") falla ante las otras formas de escribir una dirección interna. Resolver el nombre una vez y conectar a esa IP cierra la ventana entre validar y usar, que es un TOCTOU ([§5.2](#toctou)), y sin redirecciones nadie te reenvía a un destino interno. Como defense-in-depth, saca el tráfico por un proxy sin acceso a rangos internos, exige **IMDSv2** ([semana 06](../semana-06-arch-cloud-zt/teoria.md#imds)) y aplica **least privilege** al rol.

> [!EXAM] Cómo lo verás en inglés
> - *"...a user clicked a link and **their email address was changed**"* → **CSRF** → *anti-CSRF tokens*, *SameSite cookies*.
> - *"...the application **fetches a URL supplied by the user**"* → **SSRF** → *allow list of destinations*, *egress filtering*, *IMDSv2*.
> - *"...a third-party service could be tricked into accessing another customer's resources"* → **confused deputy** → *external ID*.

> [!TRAP] Distractores típicos
> - **CORS** contra CSRF: CORS controla quién **lee** respuestas, no quién **envía** peticiones.
> - "Use POST instead of GET" no basta. En SSRF, "validate the URL format with a regex" comprueba la forma, no el destino.

> [!QUIZ] En CSRF y en SSRF, ¿quién es el deputy y qué autoridad se abusa?
> En CSRF, el **navegador** y sus **cookies**; en SSRF, el **servidor** y su **posición de red y credenciales**.

## 4. Memoria: unsafe memory utilization, overflows y deprecated functions {#memoria}

En C y C++ nadie vigila los límites de la memoria por ti: si le dices al programa que copie 40 bytes en un hueco de 16, lo hace. La **unsafe memory utilization** agrupa los errores que resultan de ahí: salir de un buffer (**overflow**), usar memoria ya liberada (**use-after-free**), liberarla dos veces (**double free**) o leerla sin inicializar. Las consecuencias van del cuelgue a la ejecución de código, y por eso pesan tanto: Microsoft y Chromium han publicado que en torno al 70 % de sus vulnerabilidades graves son de memoria.

> [!ANALOGY] El aparcacoches que no cuenta
> Un buffer son 16 plazas reservadas; `strcpy` aparca todos los coches que llegan sin contar, y el 17 ocupa la plaza del vecino, que quizá guardaba la "dirección de retorno" de la función.
> *Dónde se rompe:* en el parking el golpe se oye; en memoria, el valor pisado calla hasta que alguien lo usa.

### 4.1 Overflows {#overflows}

> [!HOW] Por qué el patrón es débil
> 1. Se copia, en un buffer de tamaño fijo (`char name[16]`), un dato cuya longitud decide el usuario, **sin comprobar el destino** (`strcpy`, `strcat`, `sprintf`, `gets`).
> 2. Lo que sobra no desaparece: pisa la memoria contigua, que puede contener otras variables, metadatos del heap o la dirección de retorno (el punto al que la función volverá al terminar).
> 3. El **integer overflow** llega por otro camino. El cálculo `count * size` supera el máximo del tipo y "da la vuelta" a un número pequeño, así que se reserva poca memoria y luego se copia mucha.

> [!REAL] Inseguro vs corregido (C)
> ```c Inseguro: copia sin límite (CWE-120)
> void set_device_name(const char *input) {
>     char name[16];
>     strcpy(name, input);              /* copia hasta el '\0', quepa o no */
>     save_name(name);
> }
> ```
> ```c Corregido: longitud comprobada; si no cabe, se rechaza
> int set_device_name(const char *input) {
>     char name[16];
>     int n = snprintf(name, sizeof name, "%s", input);
>     if (n < 0 || (size_t)n >= sizeof name) return -1;   /* no cabe: rechazar (fail secure) */
>     return save_name(name);
> }
> ```
> ```c Integer overflow en el cálculo del tamaño
> uint32_t *buf = malloc(count * sizeof(uint32_t));      /* inseguro: un count grande da la vuelta */
>
> if (count > SIZE_MAX / sizeof(uint32_t)) return -1;     /* corregido: comprobar antes */
> uint32_t *buf = calloc(count, sizeof(uint32_t));        /* calloc comprueba el producto */
> ```

### 4.2 Otros usos inseguros de memoria {#unsafe-memory}

Un **use-after-free** (CWE-416) es seguir usando un objeto cuya memoria ya devolviste, como seguir usando la llave de una taquilla que ya entregaste. Un **double free** (CWE-415) es devolverla dos veces. En ambos casos el síntoma de fondo es el mismo: no está claro **quién** es dueño de cada objeto y quién debe liberarlo.

```c Use-after-free (CWE-416) y su corrección
free(session);
log_user(session->user);          /* inseguro: usa memoria ya liberada */

log_user(session->user);          /* corregido: usar antes de liberar... */
free(session);
session = NULL;                   /* ...y anular el puntero */
```

**Mitigaciones:** la corrección real son las **memory-safe functions** (APIs que reciben el tamaño, aritmética comprobada, un único dueño por objeto, `std::unique_ptr` en C++) y, para el código nuevo, los **memory-safe languages** (Rust, Go, Java, C#), como recomiendan CISA y la NSA.

Otras defensas no corrigen el fallo, sino que dificultan explotarlo (defense-in-depth): los *stack canaries* (un valor centinela colocado antes de la dirección de retorno, que se comprueba al salir de la función), `_FORTIFY_SOURCE`, **ASLR** (colocar el programa en direcciones aleatorias) y **DEP/NX** (marcar la memoria de datos como no ejecutable). En las pruebas, el **fuzzing** (alimentar al programa con entradas malformadas en masa) con AddressSanitizer destapa estos errores antes de producción.

### 4.3 Deprecated functions {#deprecated}

¿Qué hacer con una función que ya sabemos que es peligrosa? Los fabricantes la marcan como obsoleta (*deprecated*) por insegura o porque existe una sustituta mejor. Seguir usándola mantiene el riesgo y, cuando por fin la eliminen, te ata a versiones antiguas. Esta tabla recoge las más típicas con su sustituta; si en el examen ves una de la columna izquierda, la respuesta es la de la derecha.

| Obsoleta o prohibida | Problema | Sustituta |
|---|---|---|
| `gets()` (eliminada en C11) | no puede limitar la longitud | `fgets(buf, sizeof buf, stdin)` |
| `strcpy`, `strcat`, `sprintf` (en `banned.h` del Microsoft SDL) | sin límite de destino | `snprintf` o funciones con tamaño |
| `tmpnam`, `mktemp` | nombre predecible + TOCTOU | `mkstemp()`, que crea y abre de forma atómica |
| `new Buffer(n)` (Node.js) | en versiones antiguas, memoria sin inicializar | `Buffer.alloc(n)` |
| funciones `mysql_*` (eliminadas en PHP 7) | sin consultas preparadas | PDO o mysqli con parámetros |

Se previene con avisos del compilador tratados como errores (`-Werror=deprecated-declarations`) y con reglas SAST que bloquean la lista de funciones prohibidas en el pipeline, de modo que nadie pueda reintroducirlas.

> [!EXAM] Cómo lo verás en inglés
> - *"...**crashes when it receives an unusually long input**"*, *"...copies input into a **fixed-size buffer**"* → **buffer overflow** → *bounds checking*, *memory-safe functions*.
> - *"...eliminate this class of vulnerabilities in new development"* → **memory-safe language**.
> - *"...calls to `gets()` and `strcpy()`"* → reemplazarlas y **prohibirlas en el pipeline**.

> [!TRAP] Distractores típicos
> - "Increase the buffer size": mueve el límite, no lo comprueba.
> - "Enable ASLR / DEP" como **corrección**: es defense-in-depth; el overflow sigue ahí.

> [!QUIZ] ¿Qué diferencia hay entre usar `snprintf` y compilar con stack canaries?
> `snprintf` **evita** el overflow; los canaries solo **detectan** una pila pisada y abortan, sin proteger el heap. Lo primero corrige; lo segundo es defense-in-depth.

## 5. Concurrencia: race conditions y TOCTOU {#concurrencia}

### 5.1 Race conditions {#race}

Dos clientes canjean la misma tarjeta regalo en el mismo milisegundo, y ambos consiguen gastar el saldo completo. Eso es una **race condition**: el resultado depende del orden, que nadie controla, en que hilos o peticiones acceden a un recurso compartido. El caso típico es el patrón de leer, decidir y escribir en pasos separados, porque entre un paso y otro otra petición puede colarse.

> [!ANALOGY] Dos cajeros y una libreta
> Dos cajeros leen a la vez "saldo 100", cada uno paga 100 y anota "saldo 0": el banco pagó 200. Los dos comprobaron, pero comprobar y anotar no fue un solo gesto.
> *Dónde se rompe:* en el banco la ventana dura segundos; en un servidor, microsegundos, pero una ráfaga de peticiones la abre a voluntad.

> [!REAL] Inseguro vs corregido (Python + SQL)
> ```python Inseguro: leer, decidir y escribir por separado
> def redeem(card_id, amount):
>     balance = db.scalar("SELECT balance FROM gift_cards WHERE id = %s", (card_id,))
>     if balance >= amount:                       # dos peticiones a la vez pasan aquí
>         db.execute("UPDATE gift_cards SET balance = %s WHERE id = %s",
>                    (balance - amount, card_id))
>         ship_order()
> ```
> ```python Corregido: una sola operación atómica y condicional
> def redeem(card_id, amount):
>     with db.transaction():
>         cur = db.execute(
>             "UPDATE gift_cards SET balance = balance - %s "
>             "WHERE id = %s AND balance >= %s", (amount, card_id, amount))
>         if cur.rowcount != 1:
>             raise InsufficientFunds()           # el saldo ya lo gastó otra petición
>     ship_order()
> ```
> **Por qué funciona:** la comprobación y la escritura van en una sola sentencia, que el motor ejecuta de forma atómica bloqueando la fila: la segunda petición ve ya el saldo descontado y falla limpiamente. Las alternativas son `SELECT ... FOR UPDATE`, el bloqueo optimista con una columna de versión y las **idempotency keys** (una clave que hace que repetir la misma petición no la ejecute dos veces).

Dentro de un mismo proceso, el estado compartido entre hilos se protege con **thread-safe functions** ([§9.1](#safe-functions)), con *locks* (candados que dejan pasar a un hilo cada vez) o con objetos inmutables.

### 5.2 Time of check, time of use (TOCTOU) {#toctou}

Comprobar algo y usarlo no son el mismo gesto, y entre ambos el mundo puede cambiar. En un **TOCTOU** (*time of check, time of use*) el programa **comprueba** un recurso (permisos, IP de destino, firma) y después lo **usa por su nombre**. Si entretanto ese nombre apunta a otro objeto, la comprobación ya no vale para lo que se está usando.

> [!ANALOGY] La caja del mostrador
> Revisas una caja, la dejas en el mostrador y al volver te llevas "la caja con esa etiqueta"; si alguien cambió las etiquetas, te llevas otra. Lo seguro es **no soltar la caja** (un descriptor abierto) o revisarla y llevártela **en el mismo gesto** (una operación atómica).
> *Dónde se rompe:* tú notarías el cambio; el sistema operativo resuelve el nombre de nuevo cada vez.

> [!HOW] La ventana, paso a paso
> 1. **t1 (check):** un programa privilegiado pregunta con `access(path, W_OK)` si el **usuario real** puede escribir en ese **nombre** de archivo.
> 2. **Ventana:** pasan microsegundos o milisegundos. Es poco, pero alguien que lo repita muchas veces la acaba aprovechando.
> 3. **t2 (use):** `open(path, O_WRONLY)` resuelve el nombre **otra vez**, ahora con los privilegios del programa. Si el nombre apunta a otro objeto, el programa escribe en algo que nunca comprobó.
> 4. **Corrección:** abrir una sola vez, con los privilegios del usuario y sin seguir enlaces, y comprobar el **descriptor** (`fstat`), que ya no cambia de objeto.

![TOCTOU: la ventana entre comprobar y usar, y la versión que opera siempre sobre el mismo descriptor](../shared/img/w11b-toctou-ventana.svg)

> [!REAL] Inseguro vs corregido (C)
> ```c Inseguro: comprobar el nombre y usar el nombre (CWE-367)
> if (access(path, W_OK) == 0) {           /* t1: check */
>     int fd = open(path, O_WRONLY);       /* t2: use; el nombre se resuelve otra vez */
>     write(fd, data, len);
> }
> ```
> ```c Corregido: un solo open, sin seguir enlaces, y comprobación sobre el descriptor
> /* antes, el proceso ha renunciado a sus privilegios elevados (seteuid al usuario real) */
> int fd = open(path, O_WRONLY | O_NOFOLLOW);
> if (fd < 0) return -1;                   /* el kernel aplica los permisos en el propio open */
> struct stat st;
> if (fstat(fd, &st) != 0 || !S_ISREG(st.st_mode)) { close(fd); return -1; }
> write(fd, data, len);                    /* se escribe en el objeto comprobado */
> ```

El mismo patrón aparece al verificar la firma de un instalador y ejecutarlo luego por su ruta desde una carpeta que otros pueden escribir. **Mitigaciones:** las **atomic functions** comprueban y actúan en un solo paso (`open` con `O_CREAT|O_EXCL`, `mkstemp`, `rename`, `UPDATE ... WHERE`); trabajar sobre el **handle** (el descriptor ya abierto) en lugar de sobre el nombre; **least privilege**; y directorios que nadie más pueda escribir.

> [!EXAM] Cómo lo verás en inglés
> - *"...**checks the file permissions and then opens the file**"*, *"...a symbolic link was **swapped**"* → **TOCTOU** → *atomic operations*, *check the opened handle*.
> - *"...two concurrent requests redeemed the same coupon"* → **race condition** → *atomic transaction*, *row locking*.

> [!TRAP] Distractores típicos
> - "Add a delay" o "check twice": la ventana sigue ahí.
> - "File integrity monitoring": detecta después; no impide el cambio.

> [!QUIZ] Un servicio verifica la firma de `update.msi` en una carpeta temporal escribible por los usuarios y después lo ejecuta por su ruta. ¿Qué falla?
> Es un **TOCTOU**. Copia el paquete a un directorio que solo escribe el servicio (o mantenlo abierto y bloqueado), verifica ahí y ejecuta esa misma copia.

## 6. Insecure deserialization {#deserialization}

**Deserialization** es reconstruir un objeto a partir de bytes. Un objeto serializado es una secuencia de bytes (en Java, Python o .NET, un formato propio de cada plataforma) que describe la clase y los valores de sus campos; suele viajar en una cookie, un campo oculto o el cuerpo de una petición, a menudo en Base64. El problema es que los formatos nativos (`ObjectInputStream`, `pickle`, `unserialize`, `BinaryFormatter`) deciden **qué clases instanciar** y ejecutan su lógica al cargar. Si los bytes vienen de un atacante, él elige qué código corre **antes** de que puedas validar nada.

> [!ANALOGY] El mueble que se monta solo
> JSON es una lista de piezas: tú decides cómo montarlas. Un objeto serializado nativo es un kit que se monta solo al abrir la caja; si viene de un desconocido, abrirla ya es el riesgo.
> *Dónde se rompe:* el atacante no trae piezas nuevas: combina clases que ya están en tus dependencias.

> [!REAL] Inseguro vs corregido (Python)
> ```python Inseguro: reconstruir objetos a partir de bytes del cliente (CWE-502)
> @app.post("/cart/restore")
> def restore_cart():
>     blob = base64.b64decode(request.cookies["cart"])
>     cart = pickle.loads(blob)              # pickle puede ejecutar código al cargar
>     return render_cart(cart)
> ```
> ```python Corregido: formato de solo datos + validación de esquema
> @app.post("/cart/restore")
> def restore_cart():
>     data = json.loads(request.cookies["cart"])   # JSON solo crea dicts, listas, números y cadenas
>     cart = CartSchema().load(data)               # tipos, rangos y campos permitidos
>     return render_cart(cart)
> ```
> La documentación de Python advierte que `pickle` no es seguro con datos no confiables. Mejor diseño aún: guardar el carrito en el servidor y enviar solo un identificador.

**Por qué funciona:** un formato de **solo datos** no puede decir "instancia esta clase", y el esquema (**input validation**) fija los campos y tipos permitidos. Si el formato nativo es inevitable, hay tres defensas: un **HMAC** (un código que prueba que nadie alteró los bytes) o una firma, verificados **antes** de cargar; una **allow list** de clases (`ObjectInputFilter` en Java); y **least privilege**. En YAML usa `yaml.safe_load`; en .NET, Microsoft retiró `BinaryFormatter` en .NET 9.

> [!EXAM] Cómo lo verás en inglés
> *"...the application **accepts serialized Java objects** from clients"* → BEST: *"use a data-only format such as JSON with schema validation"*; si no se puede, *"allow list of classes"* o *"verify an HMAC before deserializing"*.

> [!TRAP] Distractores típicos
> "Validate the object **after** deserializing it": demasiado tarde, el código ya corrió. "Base64-encode the data": es *encoding*, no seguridad.

## 7. Configuración, secretos y criptografía {#config}

### 7.1 Unsecure configuration {#unsecure-config}

Imagina que desarrollas una aplicación impecable y la despliegas con el modo de depuración encendido, la cuenta de administrador con su contraseña de fábrica y la consola de administración abierta a Internet. El código estaba bien; el **despliegue**, no. Eso es una **unsecure configuration**, y es muy frecuente en la nube, donde un solo ajuste en un panel puede exponer un servicio entero.

Se reconoce por señales muy concretas: el modo *debug* en producción (la página de error enseña trazas y variables, y el depurador de Werkzeug llega a ofrecer una consola interactiva), las cuentas por defecto, el listado de directorios y las consolas de administración expuestas. Otra señal típica es el **CORS** abierto **con credenciales**. CORS (*Cross-Origin Resource Sharing*) es el mecanismo con el que un servidor le dice al navegador qué otros orígenes pueden leer sus respuestas; si lo abres a todos y además permites cookies, cualquier web ajena puede leer lo que tu usuario ve, como muestra el ejemplo.

```python Inseguro: settings.py de producción (Django)
DEBUG = True                          # páginas de error con trazas y variables
ALLOWED_HOSTS = ["*"]
CORS_ALLOW_ALL_ORIGINS = True         # cualquier web puede leer las respuestas...
CORS_ALLOW_CREDENTIALS = True         # ...con las cookies del usuario
```

```python Corregido
DEBUG = False                         # error genérico al cliente; el detalle, solo en los logs
ALLOWED_HOSTS = ["portal.example.com"]
CORS_ALLOWED_ORIGINS = ["https://app.example.com"]   # allow list explícita
CORS_ALLOW_CREDENTIALS = True
```

Para arreglarlo se empieza por una **secure baseline**: una configuración de referencia endurecida (CIS Benchmarks, STIG) que se aplica como código, de modo que cada despliegue nazca igual. Después se añade la detección de *drift* (CSPM, *cloud security posture management*), que avisa cuando algo se aparta de esa referencia; **least functionality**; **fail secure** en los errores, con mensaje genérico hacia fuera y detalle solo en el log; y el escaneo del IaC (*infrastructure as code*) dentro del pipeline.

### 7.2 Embedded secrets, secrets management y key rotation {#embedded-secrets}

Un desarrollador necesita probar contra la base de datos, escribe la contraseña en el código "solo un momento" y hace commit. Desde ese instante vive en el historial de Git, en cada clon, en cada copia de seguridad y en cada log del build. Eso es un **embedded secret**: una contraseña, una clave de API o una clave privada escrita en el código, en configuración versionada, en una imagen o en el JavaScript que descarga el navegador. Quien vea el repositorio, una copia, un log o el binario la tiene, y la credencial no caduca sola.

> [!ANALOGY] La llave debajo del felpudo
> Dejar la llave debajo del felpudo. Aunque mañana la retires, si alguna vez estuvo ahí debes suponer que alguien la copió. La respuesta no es esconderla mejor, sino **cambiar la cerradura**: rotar la credencial.
> *Dónde se rompe:* una llave copiada a veces deja rastro; una clave copiada de un repositorio, no.

```python Inseguro: credenciales en el código (CWE-798; claves de ejemplo de la documentación de AWS)
AWS_ACCESS_KEY_ID = "AKIAIOSFODNN7EXAMPLE"
AWS_SECRET_ACCESS_KEY = "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY"
DB_PASSWORD = "Claims2024!"
```

```python Corregido: el secreto llega en tiempo de ejecución desde un gestor
import boto3, json
sm = boto3.client("secretsmanager")      # se autentica con el rol de la carga, sin claves fijas
db = json.loads(sm.get_secret_value(SecretId="prod/claims/db")["SecretString"])
conn = psycopg2.connect(host=db["host"], user=db["username"], password=db["password"])
```

> [!STEPS] Un secreto apareció en un repositorio
> 1. **Revocar o rotar** ya: borrarlo en un commit nuevo no sirve (historial, clones, copias).
> 2. **Revisar el uso** de la credencial desde que se expuso.
> 3. **Sacarlo del código**: gestor de secretos o, mejor, identidad de la carga (rol IAM, *managed identity*, OIDC).
> 4. **Prevenir**: *hooks* de pre-commit, **secret scanning** y *push protection*.

La solución tiene dos piezas. **Secrets management** es un almacén central (Vault, AWS Secrets Manager, Azure Key Vault) cifrado con KMS (*key management service*) o con un HSM (*hardware security module*, un dispositivo que protege las claves). En la práctica, la aplicación arranca, se autentica ante el almacén con la identidad de su carga, pide el secreto y lo usa; el acceso queda auditado y, si se puede, los **secretos son dinámicos** y de vida corta.

La otra pieza es la **key rotation**: sustituir las claves periódicamente y ante eventos como una sospecha de fuga. Así, un secreto robado deja de servir pronto. Diseña pensando en rotar: mantén dos versiones válidas durante el cambio y automatiza el proceso para que no dependa de que alguien se acuerde.

### 7.3 Weak ciphers {#weak-ciphers}

Los algoritmos criptográficos envejecen: se descubren ataques o el cálculo se abarata hasta que romperlos es práctico. Un **weak cipher** es un algoritmo, modo, clave o protocolo que ya no da la seguridad prevista. La lista que debes reconocer es esta: SSL y TLS 1.0/1.1 (retirados por RFC 8996), RC4 (prohibido en TLS por RFC 7465), DES y 3DES, el intercambio RSA estático, que carece de **forward secrecy** (si hoy roban la clave del servidor, también se podrían descifrar las sesiones grabadas en el pasado), el modo ECB (cifra cada bloque igual, así que los patrones del texto original se ven en el cifrado), MD5 o SHA-1 en firmas y RSA de menos de 2048 bits.

> [!REAL] Inseguro vs corregido
> ```java Inseguro: DES en modo ECB
> Cipher c = Cipher.getInstance("DES/ECB/PKCS5Padding");   // clave de 56 bits; ECB revela patrones
> ```
> ```java Corregido: AES-GCM (cifrado autenticado) con IV único
> Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
> byte[] iv = new byte[12];
> new SecureRandom().nextBytes(iv);                          // nunca repetir IV con la misma clave
> c.init(Cipher.ENCRYPT_MODE, key256, new GCMParameterSpec(128, iv));
> ```
> ```nginx Inseguro: protocolos y suites obsoletos
> ssl_protocols TLSv1 TLSv1.1 TLSv1.2;
> ssl_ciphers   RC4-SHA:DES-CBC3-SHA:AES128-SHA:ECDHE-RSA-AES128-GCM-SHA256;
> ```
> ```nginx Corregido: TLS 1.2/1.3 con ECDHE y AEAD (basado en el perfil intermediate de Mozilla)
> ssl_protocols TLSv1.2 TLSv1.3;
> ssl_ciphers   ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384:ECDHE-ECDSA-CHACHA20-POLY1305:ECDHE-RSA-CHACHA20-POLY1305;
> ssl_prefer_server_ciphers off;
> ```
> Validación: `openssl s_client -connect portal.example.com:443 -tls1_1` debe fallar en el handshake.

**Por qué funciona:** **ECDHE** (*Elliptic Curve Diffie-Hellman Ephemeral*) negocia una clave de sesión nueva en cada conexión, y eso da forward secrecy. Las suites **AEAD** (*authenticated encryption with associated data*: AES-GCM, ChaCha20-Poly1305) cifran y autentican a la vez, de modo que nadie puede alterar el mensaje sin que se note; TLS 1.3 elimina todo lo demás. Las mitigaciones del temario son **encryption** con algoritmos vigentes (NIST SP 800-52 Rev. 2) y **crypto agility**, la capacidad de cambiar de algoritmo sin rehacer el sistema, apoyada en un inventario criptográfico ([semana 10](../semana-10-eng-crypto/teoria.md)). Si un cliente *legacy* solo habla TLS 1.0, **aíslalo** en un endpoint propio en lugar de debilitar a todos los demás.

### 7.4 Directory service misconfiguration {#directory-service}

Cuando un usuario inicia sesión en la red de una empresa, alguien tiene que decir quién es y a qué pertenece. Ese alguien es el directorio (Active Directory, OpenLDAP), al que las aplicaciones consultan mediante **LDAP** (*Lightweight Directory Access Protocol*). Como el directorio decide quién es quién, su mala configuración debilita a toda la organización. Las señales típicas son los *binds* LDAP (el inicio de sesión de la aplicación en el directorio) en claro o sin firma, el *bind* anónimo, las ACL (listas de control de acceso) demasiado amplias, las cuentas de servicio dentro de *Domain Admins* y la delegación sin restricciones.

```python Inseguro: bind simple en claro, cuenta privilegiada y filtro concatenado
conn = ldap.initialize("ldap://dc01.corp.example:389")
conn.simple_bind_s("CN=svc-portal,OU=Admins,DC=corp,DC=example", "P@ssw0rd2019")
conn.search_s(BASE, ldap.SCOPE_SUBTREE, "(sAMAccountName=" + username + ")")
```

```python Corregido: LDAPS, cuenta de solo lectura con secreto gestionado y filtro escapado
conn = ldap.initialize("ldaps://dc01.corp.example:636")             # TLS, validando el certificado
conn.simple_bind_s(SVC_READONLY_DN, read_secret("ldap/svc-portal"))
flt = "(sAMAccountName=%s)" % ldap.filter.escape_filter_chars(username)   # escape RFC 4515
conn.search_s(BASE, ldap.SCOPE_SUBTREE, flt, ["displayName", "mail"])
```

Las correcciones en el servidor son cuatro. Primero, exigir **LDAP signing** y **channel binding** (Microsoft ADV190023) o LDAPS (LDAP sobre TLS), usando el evento **2889** del registro *Directory Service* para localizar a los clientes que aún no firman. Segundo, desactivar el *bind* anónimo. Tercero, usar **gMSA** (*group managed service account*) para las cuentas de servicio, de modo que el propio dominio rote su contraseña. Y cuarto, revisar periódicamente las ACL y los grupos privilegiados. Las mitigaciones del temario que se aplican aquí son least privilege, encryption, key rotation e input validation.

> [!EXAM] Cómo lo verás en inglés
> - *"...API keys were **committed to a public repository**"* → FIRST **revoke/rotate**, luego **secrets management**.
> - *"...**stack traces** returned to users"*, *"...**default administrator account** enabled"* → *secure baseline*, *fail securely*.
> - *"...the scan shows **TLS 1.0 and RC4**"* → TLS 1.2/1.3 con AEAD; *"protect past sessions if the key leaks"* → **forward secrecy**.
> - *"...LDAP credentials captured in **cleartext**"* → **LDAPS / LDAP signing and channel binding**.

> [!TRAP] Distractores típicos
> - "Delete the secret in a new commit" o "make the repository private": primero se **rota**.
> - "Use a larger RSA key" no arregla un protocolo débil; "enable HSTS" no elige suites; "change the LDAP port" es seguridad por oscuridad.

> [!QUIZ] Proponen mover las credenciales a un `.env` que también se sube al repositorio. ¿Qué contestas?
> Que sigue siendo un *embedded secret*. El `.env` solo puede vivir en el entorno de ejecución; lo correcto es un **gestor de secretos** o la **identidad de la carga**, con rotación.

## 8. Cadena de suministro y ciclo de vida {#supply-chain}

### 8.1 Outdated/unpatched software and libraries {#outdated}

Cuando se publica un CVE con parche, el análisis del fallo ya está hecho y cualquiera puede aprovecharlo. Por eso el software **outdated/unpatched** es la vía de entrada más común. Y el problema se agrava porque casi todo lo que despliegas son **dependencias**: las directas, que tú eliges, y las **transitivas**, que arrastra una dependencia tuya sin que las veas. Con Log4Shell (CVE-2021-44228, diciembre de 2021), muchas organizaciones tardaron días en saber **dónde** tenían Log4j 2.

```text Inseguro: informe SCA (fragmento)
Dependency                            Version  Fixed in  Severity  Notes
org.apache.logging.log4j:log4j-core   2.14.1   2.17.1    Critical  CVE-2021-44228 (CISA KEV) · transitiva vía reporting-lib 3.2
```

```xml Corregido: fijar la versión transitiva corregida (Maven)
<dependencyManagement>
  <dependencies>
    <dependency>
      <groupId>org.apache.logging.log4j</groupId>
      <artifactId>log4j-core</artifactId>
      <version>2.17.1</version>
    </dependency>
  </dependencies>
</dependencyManagement>
```

**Mitigaciones:** actualizar la dependencia directa o fijar la transitiva (como arriba, o con `overrides` en npm), reconstruir, probar y desplegar. Después, para que no vuelva a pasar, pon una **puerta SCA** (*software composition analysis*, el análisis que compara tus dependencias con las vulnerabilidades publicadas) en el pipeline y activa las PR automáticas (Dependabot, Renovate). El **SBOM** (*software bill of materials*, el inventario de componentes de cada aplicación) responde a "¿dónde tenemos X?" ([semana 04](../semana-04-arch-resilient/teoria.md#sca-sbom)).

### 8.2 End-of-life software {#eol}

¿Qué pasa cuando el fabricante deja de publicar parches? Que cada vulnerabilidad nueva queda abierta para siempre. Eso es el software **end-of-life** (EOL), y afecta a sistemas operativos (Windows Server 2012 R2 terminó su soporte extendido en octubre de 2023), *runtimes* (Python 2, en 2020) y librerías abandonadas.

```dockerfile Inseguro: runtime fuera de soporte
FROM python:2.7
```

```dockerfile Corregido: runtime con soporte, imagen mínima y fijada por digest
FROM python:3.12-slim@sha256:<digest-verificado>
```

**Mitigaciones**, por orden de preferencia: migrar; usar el soporte extendido (ESU) como puente; aislar y compensar (segmentación con allow list, **application allow listing**, *virtual patching* y monitorización); y, si nada de eso es posible, la aceptación formal y temporal del riesgo ([semana 04](../semana-04-arch-resilient/teoria.md#eol)).

### 8.3 Vulnerable third parties {#third-parties}

Tu superficie de ataque no termina en tu código: incluye a tus proveedores. Hablamos de librerías, SDK, SaaS, servicios gestionados con acceso remoto y productos expuestos. Tres casos que conviene recordar: **MOVEit Transfer** (2023, una inyección SQL explotada de forma masiva), **SolarWinds Orion** (2020, una actualización firmada que llevaba un implante) y **Kaseya VSA** (2021, la herramienta de un proveedor de servicios gestionados usada para distribuir ransomware). En la revisión, busca *scopes* OAuth totales, accesos permanentes, *webhooks* sin firma y scripts externos sin control de integridad.

```html Inseguro: script de un tercero sin control de integridad
<script src="https://cdn.vendor.example/widget.js"></script>
```

```html Corregido: versión fijada + Subresource Integrity
<script src="https://cdn.vendor.example/widget@4.2.1.js"
        integrity="sha384-<hash-de-la-versión-revisada>" crossorigin="anonymous"></script>
```

**Mitigaciones:** gestión del riesgo de proveedores (evaluación, SBOM/VEX, cláusulas de parcheo y de notificación), **least privilege** y acceso *just-in-time*, segmentación y **dependency management**, es decir, versiones fijadas e integridad verificada. En el ejemplo, la etiqueta `integrity` hace que el navegador compare el hash del script descargado con el que tú revisaste y se niegue a ejecutarlo si no coincide.

### 8.4 Implants {#implants}

¿Y si el código malicioso no es un error, sino algo colocado **a propósito**? Eso es un **implant**: código o hardware malicioso insertado en el código, una dependencia, el build, el firmware UEFI o BMC, o el hardware, y diseñado para pasar la revisión. El caso de referencia es **xz Utils** (CVE-2024-3094, marzo de 2024). Un mantenedor que se había ganado la confianza del proyecto durante años ocultó una puerta trasera en los paquetes de release y en archivos de prueba, no en el código revisable. La destapó un ingeniero que investigaba medio segundo de retraso en SSH.

**Señales de alarma** (*hidden functionality*, CWE-912): condiciones no documentadas que saltan la autenticación, blobs ofuscados que se ejecutan, scripts de build que alteran el resultado, conexiones a destinos desconocidos y diferencias entre el artefacto publicado y el repositorio. El fragmento siguiente es el tipo de lógica oculta que un revisor debe cuestionar.

```java Señal de alarma: lógica oculta que salta la autenticación (CWE-912)
if ("svc_maint".equals(user) && token.hashCode() == 0x5f3a9c21) {
    return Session.admin();        // ningún requisito ni ticket lo justifica
}
```

```bash Corregido (proceso): construir desde el commit revisado y comparar hashes
git verify-commit 4f2c9e1                 # el commit revisado está firmado por un mantenedor autorizado
git checkout 4f2c9e1 && make dist         # build reproducible en el pipeline, no en un portátil
sha256sum dist/libfoo-5.6.1.tar.gz        # debe coincidir con el hash del artefacto publicado
```

Un implante no se "corrige": se elimina y se trata como **incidente**. Las **mitigaciones** previenen que llegue o lo hacen detectable: **code signing** con claves en un HSM, builds del pipeline desde el repositorio revisado, **builds reproducibles** con *provenance* firmada (SLSA), revisión por dos personas, **Secure Boot** con firmware firmado y **application allow listing**. Lo que hace el ejemplo de proceso es comprobar que el artefacto publicado se obtiene realmente del código revisado.

### 8.5 Poisoning {#poisoning}

Si alguien consigue que una fuente compartida diga una mentira, todos los que la consultan la creen. Eso es el **poisoning**: introducir datos falsos en una fuente que otros consumen como confiable, como una caché (**DNS** o **web cache poisoning**), la tabla ARP, un registro de paquetes (*dependency confusion*) o los datos de entrenamiento de una IA (**data poisoning**). Todos los consumidores heredan la mentira. En código, el caso típico es una respuesta cacheable que depende de una cabecera ajena a la **cache key** (lo que la caché usa para decidir si dos peticiones son "la misma"): una petición manipulada fija lo que la CDN sirve a todos.

```python Inseguro: URL absoluta construida desde una cabecera del cliente, en una página cacheable
host = request.headers.get("X-Forwarded-Host", request.host)
html = render("home.html", static_base=f"https://{host}/static/")
resp = make_response(html)
resp.headers["Cache-Control"] = "public, max-age=600"
```

```python Corregido: el host canónico sale de la configuración, no de la petición
html = render("home.html", static_base=settings.STATIC_BASE_URL)   # https://www.example.com/static/
resp = make_response(html)
resp.headers["Cache-Control"] = "public, max-age=600"
# Si una cabecera debe influir en la respuesta: validarla contra un allow list
# e incluirla en la clave de caché (Vary), o no cachear esa respuesta.
```

**Mitigaciones:** **verificar la integridad y el origen** de lo que entra en la fuente compartida y **aceptar solo lo esperado**. Eso se traduce en DNSSEC, DHCP snooping y Dynamic ARP Inspection, registros privados con versiones fijadas por hash y procedencia verificada de los datos de entrenamiento ([semana 03](../semana-03-grc-threat/teoria.md)).

> [!EXAM] Cómo lo verás en inglés
> - *"...critical vulnerability in a **widely used open-source library**; which applications are affected?"* → **SBOM**, luego **update** + **SCA gate**.
> - *"...the OS **reaches end of support**; the vendor app is not certified on the new version"* → **isolate + compensating controls + migration plan**.
> - *"...the **release package contains code that is not in the repository**"* → posible **implant** → *reproducible builds*, verificar firma y *provenance*.

> [!TRAP] Distractores típicos
> - "Upgrade to the latest version" ante un implante: la última versión puede ser precisamente la manipulada.
> - "It is signed, so it is safe": la firma prueba **origen e integridad**, no bondad (SolarWinds estaba firmado).
> - "Keep the EOL server; it is behind the firewall": no, sin aceptación formal ni controles compensatorios.

> [!QUIZ] ¿Por qué una librería incluida pero no usada es superficie de ataque?
> Porque sus vulnerabilidades viajan contigo, sus clases sirven en una **deserialización** insegura y un **implante** en ella se ejecuta igual. Quitarla es **least functionality** aplicada al código.

## 9. Las mitigaciones del temario {#mitigaciones}

Hasta aquí has visto cada debilidad con su arreglo concreto. Esta sección reúne las mitigaciones **transversales** del temario, las que sirven contra muchas debilidades a la vez y que el examen nombra por separado.

Empieza por la pareja de base. La **input validation** (validar la entrada) se hace siempre en el servidor, con una allow list de tipo, longitud, formato y rango, y solo después de **canonicalizar**: convertir el dato a su forma normal única, para que nadie lo cuele disfrazado con otra codificación. Reduce lo que entra. El **output encoding** neutraliza lo que sale hacia cada contexto. Ninguna de las dos sustituye a parametrizar.

### 9.1 Safe functions: atomic, memory-safe y thread-safe {#safe-functions}

Si el enunciado te pregunta qué tipo de función segura corrige un fallo, esta tabla lo decide: cada tipo garantiza una cosa distinta (que el paso sea indivisible, que no se salga del buffer o que varios hilos convivan) y por eso frena una debilidad diferente.

| Tipo | Qué garantiza | Inseguro → seguro | Contra qué |
|---|---|---|---|
| **Atomic** | comprobar y actuar en un paso indivisible | `access()` + `open()` → `open()` + `fstat(fd)`; `tmpnam` → `mkstemp`; `x++` compartido → `AtomicInteger.incrementAndGet()` | TOCTOU, race conditions |
| **Memory-safe** | nunca salir del buffer | `strcpy`, `gets`, `sprintf` → `snprintf`, `fgets` con tamaño | overflows |
| **Thread-safe** | correcto con varios hilos a la vez | `strtok` → `strtok_r`; `localtime` → `localtime_r`; `HashMap` compartido → `ConcurrentHashMap` | race conditions |

### 9.2 Security design patterns {#design-patterns}

El problema de pedirle a cada programador que "se acuerde" de parametrizar o de codificar es que, tarde o temprano, alguien se olvida. Un **security design pattern** lo resuelve al revés: diseña el sistema para que **el camino seguro sea el camino por defecto** y el inseguro exija esfuerzo. Estos son los del temario:

- **Capa de datos parametrizada** y **encoder central**: nadie concatena SQL ni imprime HTML crudo, porque la única puerta disponible ya hace lo correcto.
- **Complete mediation**: cada acceso se autoriza en el momento de usarse y en un punto central, no una vez al principio de la sesión.
- **Fail-safe defaults** (*deny by default*: si nadie lo permite explícitamente, se deniega) y **least privilege**, dos principios de Saltzer y Schroeder (1975).
- **Gatekeeper**, un intermediario que valida las peticiones ante un backend que queda oculto, y **valet key**, un token de alcance limitado, como una URL prefirmada que solo sirve para un objeto.
- **Privilege separation** (OpenSSH lo aplica: separa el código con privilegios del que trata datos de la red) e **immutable infrastructure** (si hay que cambiar algo, reconstruyes la imagen en lugar de parchear en caliente).

### 9.3 Updating/patching: OS, software, hypervisor, firmware y system images {#patching}

Parchear no se hace igual en todas las capas: cambian el ritmo, el riesgo y la forma de hacerlo. La tabla recorre las cinco capas del temario; fíjate en que en el hypervisor y en el firmware el fallo queda **por debajo** de las herramientas que normalmente te protegen, y por eso su parcheo se planifica de otra manera.

| Capa | Por qué es especial | Cómo se hace bien |
|---|---|---|
| **Operating system** | ciclo mensual (*Patch Tuesday*, segundo martes) | anillos de prueba y fuera de ciclo para lo que está en KEV |
| **Software** | incluye dependencias que no ves | SCA, PR automáticas y puertas en el pipeline |
| **Hypervisor** | un fallo rompe el aislamiento entre **todas** las VM (*VM escape*) | prioridad alta; *live migration* antes de parchear |
| **Firmware** | BIOS/UEFI, BMC, NIC, IoT/OT: por debajo del SO y del EDR | solo actualizaciones firmadas (NIST SP 800-193: *protect, detect, recover*) |
| **System images** | cada instancia nace con lo que tenga la *golden image* | parchear la **imagen**, reconstruir periódicamente y fijar por *digest* |

> [!TRAP] Parchear el contenedor en marcha
> Si alguien propone "Run the package update inside the running containers", la respuesta es no: el cambio se pierde al reiniciar el contenedor y deja instancias distintas de su imagen. **Reconstruye la imagen base** y redespliega.

### 9.4 Least privilege y least functionality {#least}

Piensa en un empleado nuevo al que le das las llaves de todo el edificio "por si acaso". No hace falta que sea malicioso: basta con que pierda la tarjeta. En software pasa igual.

**Least privilege** significa dar permisos mínimos y solo durante el tiempo mínimo: una cuenta de base de datos sin DDL, un contenedor sin root, un rol limitado a un bucket, administración *just-in-time*. No impide que exista el fallo, pero **limita su radio de impacto**.

**Least functionality** (control CM-7 de NIST SP 800-53) va un paso más allá y quita lo que no se necesita: módulos, rutas de depuración, aplicaciones de ejemplo, puertos, servicios, compiladores en producción y dependencias sin uso. Lo que no existe no se puede atacar, y de ahí vienen las imágenes mínimas (*distroless*).

### 9.5 Fail secure vs fail safe {#fail-secure}

Cuando un componente falla, ¿qué debe pasar con el acceso? Depende de qué estés protegiendo, y por eso hay dos respuestas con nombres parecidos:

- **Fail secure** (*fail closed*): ante un fallo, **deniega** o bloquea para proteger los activos. Si el servicio de autorización no responde, la API devuelve un error en lugar de entregar los datos.
- **Fail safe** (*fail open* en muchos contextos): ante un fallo, prioriza la **seguridad de las personas** o la continuidad. La puerta de un edificio se abre en un incendio, y un IPS delante de la monitorización de pacientes deja pasar el tráfico si cae ([semana 04](../semana-04-arch-resilient/teoria.md#ids-ips)).

```java Inseguro: si la comprobación falla, se concede (fail open accidental)
boolean allowed = true;
try { allowed = policyClient.isAllowed(user, resource); }
catch (TimeoutException e) { log.warn("policy timeout"); }       // allowed sigue en true
```

```java Corregido: deny by default (fail secure)
boolean allowed = false;
try { allowed = policyClient.isAllowed(user, resource); }
catch (TimeoutException e) { log.error("policy timeout: denying", e); }
if (!allowed) throw new AccessDeniedException();
```

> [!TRAP] El nombre engaña
> El principio **fail-safe defaults** de Saltzer y Schroeder significa "deniega por defecto", es decir, **fail secure**. Por eso conviene leer el contexto: con personas o procesos físicos en juego (OT, puertas, equipos médicos), *fail safe* es seguridad física; en el control de acceso de software, casi siempre quieres **fail secure**.

### 9.6 Code signing {#code-signing}

**Code signing** consiste en firmar ejecutables, scripts, paquetes, imágenes y firmware para que quien los ejecute pueda comprobar **quién** los publicó y que **no han cambiado**. El mecanismo es este: se calcula el hash del artefacto y se firma ese hash con una clave privada, que debe guardarse en un HSM (*hardware security module*, un dispositivo que protege las claves). Un sello de tiempo (RFC 3161) mantiene la firma válida aunque el certificado caduque después. Y lo que de verdad la hace útil es que la verificación se **impone** al ejecutar: App Control for Business (WDAC), `AllSigned` en PowerShell, Secure Boot o una política de admisión de Kubernetes.

```bash Firmar y verificar una imagen de contenedor (Sigstore cosign)
cosign sign --key cosign.key registry.example.com/claims-api@sha256:<digest>
cosign verify --key cosign.pub registry.example.com/claims-api@sha256:<digest>
```

El límite es que la firma prueba origen e integridad, no que el código sea seguro: si el atacante entra en el build, el artefacto malicioso sale firmado (SolarWinds). Por eso se firma **después** de pasar las comprobaciones y con la clave fuera del entorno de build.

### 9.7 Indexing: qué significa (y qué no) {#indexing}

Una nota de honestidad: el temario lista **Indexing** como mitigación **sin definirlo**. En la versión anterior del examen (CAS-004) aparecía *indexing and search* dentro de la analítica de datos de seguridad. Hay tres lecturas razonables, y conviene conocerlas todas:

1. **Controlar qué se indexa y se expone**, la más ligada a reducir la superficie: desactivar el **directory indexing** del servidor web (`Options -Indexes` en Apache, `autoindex off` en nginx) y evitar que los buscadores indexen contenido sensible. `robots.txt` **no** es un control de seguridad, porque es público y voluntario: lo sensible se protege con autenticación.
2. **Indexar para encontrar** (*indexing and search*): índices de logs, inventarios, SBOM y repositorios para localizar en minutos un secreto expuesto o una versión vulnerable.
3. **Indexación con comprobación de límites** en el código: validar cada índice contra el tamaño del array, que es la defensa directa contra los accesos fuera de límites.

**Regla práctica:** si el enunciado habla de listados de directorios o de buscadores, piensa en (1); si habla de encontrar algo rápido, en (2); si habla de arrays o buffers, en (3).

### 9.8 Allow listing {#allow-listing}

**Allow listing** define lo permitido y deniega todo lo demás (modelo positivo). El **deny listing** hace lo contrario: enumera lo prohibido y deja pasar cualquier variante que no hayas previsto, y ahí está su debilidad. Ya lo has visto en las entradas, los destinos de SSRF, las clases deserializables, los orígenes CORS y las columnas de `ORDER BY`. En sistemas, el **application allow listing** (App Control for Business, AppLocker) solo ejecuta binarios aprobados o firmados, y encaja muy bien en servidores, OT y sistemas EOL, donde el software cambia poco.

### 9.9 Defense-in-depth y encryption {#defense-in-depth}

**Defense-in-depth** combina la corrección de la causa raíz con capas que contienen el daño si esa corrección falla (WAF, CSP, least privilege, segmentación, monitorización). Un *virtual patch* es un **puente temporal**, con fecha de cierre, y no una solución. **Encryption** protege los datos en tránsito (TLS 1.2/1.3) y en reposo. Una trampa clásica: cifrar la base de datos **no** frena una inyección SQL, porque la aplicación descifra para sus consultas legítimas y la consulta inyectada se ejecuta con ese mismo acceso.

## 10. Comparativas y decisiones: debilidad → mitigación {#decisiones}

![Mapa debilidad → mitigación: cinco familias por causa raíz y las mitigaciones transversales](../shared/img/w11b-mapa-debilidades-mitigaciones.svg)

Este es el mapa para el día del examen. Si dudas entre qué mitigación elegir, ubica primero la debilidad en la columna izquierda: la central es la que corrige la causa, y la de la derecha solo contiene el daño o dificulta la explotación, así que casi nunca es la respuesta BEST.

| Debilidad (EN) | Mitigación principal | Complementaria |
|---|---|---|
| Injection | Consultas parametrizadas | Input validation con allow list; least privilege en la BD; WAF |
| Cross-site scripting (XSS) | Output encoding según el contexto | CSP; HttpOnly; sanitizer con allow list |
| Unsafe memory utilization | Memory-safe functions; lenguajes memory-safe | Canaries, ASLR, DEP; fuzzing |
| Overflows | Comprobación de límites y de tamaños | Validación de longitudes; flags del compilador |
| Deprecated functions | Sustituirlas por la alternativa segura | Lista de funciones prohibidas en CI |
| Race conditions | Atomic y thread-safe functions; transacciones | Idempotency keys; restricciones únicas |
| TOCTOU | Operación atómica sobre el mismo objeto | Least privilege; directorios no escribibles por otros |
| CSRF | Anti-CSRF token (synchronizer token) | SameSite; Origin o Fetch Metadata; reautenticación |
| SSRF | Allow list de destinos + validación de la IP resuelta | Egress filtering; IMDSv2; least privilege del rol |
| Confused deputy | Autorizar con la identidad del solicitante (external ID) | Least privilege; credenciales de alcance limitado |
| Deserialization | Formato de solo datos con validación de esquema | Allow list de clases; HMAC antes de cargar |
| Unsecure configuration | Secure baseline aplicada como código | Least functionality; detección de drift; fail secure |
| Embedded secrets | Secrets management o identidad de la carga | Key rotation; secret scanning |
| Weak ciphers | Encryption con TLS 1.2/1.3 y suites AEAD | Crypto agility; inventario criptográfico |
| Directory service misconfiguration | Least privilege + LDAP signing y channel binding | gMSA; bind anónimo desactivado; auditoría de ACL |
| Outdated/unpatched software and libraries | Updating/patching + dependency management | Puerta SCA; SBOM; virtual patching temporal |
| End-of-life software | Migrar a una versión con soporte | ESU; segmentación; application allow listing |
| Vulnerable third parties | Riesgo de proveedores + dependency management | SBOM/VEX; least privilege del proveedor; SRI |
| Implants | Code signing + builds reproducibles | Revisión por dos personas; Secure Boot; allow listing |
| Poisoning | Integridad y autenticación de la fuente | Allow listing; validación de datos; monitorización |

## 11. Priorizar la remediación {#priorizacion}

Imagina que tras un escaneo tienes 400 hallazgos y un equipo que corrige 20 a la semana. No puedes arreglarlo todo a la vez, así que ordenas por **riesgo real**: cuán grave es, cuán probable es que lo exploten, si ya lo están explotando y cuánto te importa el activo afectado. Cómo llegan estas señales al SOC está en la [parte A](teoria.md#malware-vulns); aquí decides el orden de la cola.

> [!HOW] Las cuatro señales
> Cada señal responde a una pregunta distinta, y por eso se usan juntas:
> 1. **CVSS** (FIRST; versión 4.0 desde 2023) mide la **severidad** de 0 a 10. La puntuación base (CVSS-B) no conoce tu entorno; las métricas de amenaza y de entorno (CVSS-BT, BE, BTE) la ajustan.
> 2. **EPSS** (FIRST) estima la **probabilidad**, de 0 a 1, de que se explote en los próximos 30 días, y se recalcula a diario.
> 3. **CISA KEV** (catálogo de vulnerabilidades explotadas conocidas) recoge la **explotación activa confirmada** y una acción de remediación clara; la BOD 22-01 fija plazos a las agencias federales de EE. UU. Que algo no esté en KEV no prueba que no se explote.
> 4. **Contexto del activo**: su criticidad, su exposición (¿se llega desde Internet? ¿sin login?), los datos que maneja y los controles compensatorios (CMDB, BIA).

![Priorizar la remediación: CVSS, EPSS, KEV y contexto del activo, con niveles de decisión de ejemplo](../shared/img/w11b-priorizacion-remediacion.svg)

> [!REAL] Una cola de remediación ordenada (ejemplo)
> Fíjate en cómo se razona esta cola de ejemplo: no manda el número más alto, sino la combinación de explotación, exposición e impacto.
>
> | Orden | Hallazgo | Por qué |
> |---|---|---|
> | 1 | CVE en KEV en la pasarela VPN expuesta (CVSS 9.8) | explotación confirmada + expuesta |
> | 2 | SQL injection en la consulta pública de siniestros, sin login, con datos personales | trivial de alcanzar, impacto alto |
> | 3 | SSRF en la previsualización de enlaces (requiere login; IMDSv2 obligatorio) | grave, pero con autenticación y control compensatorio |
> | 4 | TLS 1.0 y 3DES en el portal | exige una posición de intermediario |
> | 5 | CVSS 9.8 en un servidor de pruebas aislado, datos sintéticos, EPSS 0,02 | probabilidad e impacto bajos |
>
> Lo que no puedas corregir ya recibe un **control compensatorio** temporal, con dueño y fecha. CISA propone además **SSVC**, un árbol de decisión cuyos resultados son `Track`, `Track*`, `Attend` y `Act`.

Los hallazgos de **código** no suelen tener CVE, pero se razonan igual: ¿el camino es **alcanzable** desde un source no confiable? ¿Exige autenticación? ¿Qué hay detrás del sink? Y corrige **la clase**, no la instancia: un encoder central cierra cien hallazgos de una vez.

> [!EXAM] Cómo lo verás en inglés
> - *"Which vulnerability should be remediated FIRST?"* → **explotada (KEV) + expuesta + activo crítico**, no el CVSS más alto.
> - *"...estimate the **likelihood** of exploitation"* → **EPSS**; *"...**known to be exploited in the wild**"* → **CISA KEV**.
> - Colocaciones: *prioritize remediation*, *apply a compensating control*, *accept the risk*.

> [!TRAP] Distractores típicos
> - "Sort by CVSS base score": ignora explotación y contexto.
> - "EPSS measures severity": mide **probabilidad**. "Everything in KEV is CVSS critical": KEV se basa en la **explotación**.

> [!QUIZ] CVSS 9.1 en una aplicación interna sin datos sensibles (EPSS 0,03) frente a CVSS 7.2 recién añadido a KEV en tu servidor web expuesto. ¿Cuál primero?
> El de **KEV en el servidor expuesto**: explotación confirmada y activo alcanzable desde Internet. El 9.1 interno va al ciclo normal.

## Resumen en inglés (Read it like the exam) {#resumen-en}

Secure code review starts with three questions: where does the data come from, what interprets it, and whose authority does the code use? **Injection** and **XSS** happen when untrusted data reaches an interpreter mixed with code; fix them with **parameterized queries** and context-aware **output encoding**, supported by **input validation** against an **allow list**. Avoid **insecure deserialization** with data-only formats and schema validation. **CSRF**, **SSRF** and the **confused deputy** abuse a component's own authority: use **anti-CSRF tokens** and **SameSite** cookies, validate destinations and restrict egress, and authorize every object with the caller's identity, such as an **external ID** for cross-account roles.

**Overflows** and other **unsafe memory utilization** require **memory-safe functions**, bounds checking and **memory-safe languages**; ASLR, DEP and stack canaries are **defense-in-depth**, not fixes. Replace and ban **deprecated functions**. Solve **race conditions** and **TOCTOU** with **atomic** and **thread-safe** operations that check and act on the same object.

Fix **unsecure configuration** with hardened baselines, **least functionality** and **fail-secure** error handling. Revoke, rotate and move **embedded secrets** to a **secrets manager** with **key rotation**. Replace **weak ciphers** with TLS 1.2/1.3 and AEAD suites. **Outdated**, **end-of-life** and **vulnerable third-party** components call for **patching** (OS, software, hypervisor, firmware and system images), **dependency management** and compensating controls; **implants** and **poisoning** are countered with **code signing**, reproducible builds and integrity checks. Finally, **prioritize remediation** with **CVSS**, **EPSS**, the **CISA KEV** catalog and asset criticality.

## Glosario de la semana {#glosario}

:::glossary w11b

## Cobertura de objetivos {#cobertura}

| Sub-tema oficial (EN) | Dónde se explica |
|---|---|
| Injection | [§1](#injection) |
| Cross-site scripting (XSS) | [§2](#xss) |
| Unsafe memory utilization | [§4](#memoria), [§4.2](#unsafe-memory) |
| Race conditions | [§5.1](#race) |
| Cross-site request forgery (CSRF) | [§3.2](#csrf) |
| Server-side request forgery (SSRF) | [§3.3](#ssrf) |
| Unsecure configuration | [§7.1](#unsecure-config) |
| Embedded secrets | [§7.2](#embedded-secrets) |
| Outdated/unpatched software and libraries | [§8.1](#outdated) |
| End-of-life software | [§8.2](#eol) |
| Poisoning | [§8.5](#poisoning) |
| Directory service misconfiguration | [§7.4](#directory-service) |
| Overflows | [§4.1](#overflows) |
| Deprecated functions | [§4.3](#deprecated) |
| Vulnerable third parties | [§8.3](#third-parties) |
| Time of check, time of use (TOCTOU) | [§5.2](#toctou) |
| Deserialization | [§6](#deserialization) |
| Weak ciphers | [§7.3](#weak-ciphers) |
| Confused deputy | [§3.1](#confused-deputy) |
| Implants | [§8.4](#implants) |
| Mitigations: Input validation, Output encoding | [§1](#injection), [§2](#xss), [§9](#mitigaciones) |
| Mitigations: Safe functions (Atomic, Memory-safe, Thread-safe) | [§9.1](#safe-functions), [§4](#memoria), [§5](#concurrencia) |
| Mitigations: Security design patterns | [§9.2](#design-patterns) |
| Mitigations: Updating/patching (OS, Software, Hypervisor, Firmware, System images) | [§9.3](#patching), [§8.1](#outdated) |
| Mitigations: Least privilege | [§9.4](#least), [§3.1](#confused-deputy) |
| Mitigations: Fail secure/fail safe | [§9.5](#fail-secure) |
| Mitigations: Secrets management, Key rotation | [§7.2](#embedded-secrets) |
| Mitigations: Least function/functionality | [§9.4](#least) |
| Mitigations: Defense-in-depth | [§9.9](#defense-in-depth) |
| Mitigations: Dependency management | [§8.1](#outdated), [§8.3](#third-parties) |
| Mitigations: Code signing | [§9.6](#code-signing), [§8.4](#implants) |
| Mitigations: Encryption | [§7.3](#weak-ciphers), [§9.9](#defense-in-depth) |
| Mitigations: Indexing | [§9.7](#indexing) |
| Mitigations: Allow listing | [§9.8](#allow-listing), [§3.3](#ssrf) |
| Priorización de la remediación (CVSS, EPSS, CISA KEV, criticidad del activo) | [§11](#priorizacion) |

## Practica {#practica}

- [Preguntas interactivas del objetivo 4.2](../evaluaciones/practica.html?obj=4.2)
- Lab: [Lab 14 — Secure code review](../labs/lab-14-secure-code/index.html)
- Parte A de la semana: [Monitoreo, SIEM y análisis de datos (4.1)](teoria.md)
- Relacionado: [SAST, DAST, IAST y RASP](../semana-04-arch-resilient/teoria.md#sast-dast-iast-rasp) · [SCA, SBOM y VEX](../semana-04-arch-resilient/teoria.md#sca-sbom) · [SSRF e IMDSv2](../semana-06-arch-cloud-zt/teoria.md#imds)
