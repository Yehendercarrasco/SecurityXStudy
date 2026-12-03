# Semana 03 — Threat modeling y adopción segura de IA (Threat modeling & AI adoption challenges)

> [!KEY] Qué vas a dominar
> Vas a aprender cómo decide un equipo de arquitectura **qué puede salir mal** y **qué hacer al respecto**. Eso incluye perfilar a los actores, determinar la superficie de ataque, aplicar STRIDE sobre un DFD, usar ATT&CK, CAPEC, Kill Chain y Diamond Model como herramientas del defensor y priorizar con attack trees. Después pasamos a los riesgos de adoptar IA y a cómo gobernar un asistente. En el examen, 1.4 llega como escenario y 1.5 como reconocimiento: identifica el riesgo y elige el control.
> **Objetivos CAS-005:** 1.4 (*Given a scenario, perform threat-modeling activities*) · 1.5 (*Summarize the information security challenges associated with artificial intelligence (AI) adoption*)

:::toc

## 0. Fundamentos previos {#fundamentos}

> [!TIP] Repaso exprés
> Si algo de esta sección te suena nuevo, repásalo en la Semana 00: [Security+ · actores, vectores e ingeniería social](../semana-00-nivelacion/teoria-security-plus.md#sp-amenazas) · [PenTest+ · el ciclo de ataque visto por el defensor](../semana-00-nivelacion/teoria-pentest-plus.md#pt-fases) · [CySA+ · IoC, inteligencia y frameworks](../semana-00-nivelacion/teoria-cysa-plus.md#cy-ioc).

Esta semana usa un puñado de palabras que conviene tener claras desde el principio. La tabla las resume: si alguna te hace dudar, vuelve a ella antes de seguir, porque el resto del capítulo las da por sabidas.

| Concepto | Qué necesitas recordar |
|---|---|
| **Threat / vulnerability / risk** | Quién puede causar daño / la debilidad / probabilidad × impacto ([semana 02](../semana-02-grc/teoria.md#riesgo)) |
| **Asset** | Lo que proteges: datos, fondos, servicios, reputación |
| **TTP** | *Tactics, techniques and procedures*: qué busca el adversario y cómo lo hace |
| **Attack surface** | Los puntos por donde alguien puede interactuar con tu sistema ([semana 04](../semana-04-arch-resilient/teoria.md#attack-surface)) |
| **LLM** | *Large language model*: genera texto a partir de un prompt; no distingue instrucciones de datos |
| **RAG** | *Retrieval-augmented generation*: la app añade documentos recuperados al prompt |

Dos de estas filas merecen una frase más. Un **LLM** es un programa que, dado un texto de entrada (el *prompt*), predice qué texto debería seguir; no "entiende" órdenes, solo continúa texto. Y **RAG** es el truco que usan las aplicaciones para que ese modelo conteste con información de tu empresa: antes de preguntarle, la aplicación busca documentos relevantes y los pega dentro del prompt. Guarda esta idea, porque en la sección 7 explica casi todos los problemas de seguridad de la IA.

> [!REMEMBER] Dos frases que ordenan la semana
> 1. Threat modeling es **diseño**: se hace antes de construir, se repite cuando el sistema cambia y termina en decisiones (controles, requisitos, riesgos aceptados), no en un informe.
> 2. En IA, **todo lo que entra al modelo y todo lo que sale de él es no confiable**; los permisos los pone la arquitectura, nunca el prompt.

## 1. Threat modeling como disciplina de diseño {#threat-modeling}

Imagina que tu equipo termina una aplicación de pagos y, una semana antes de salir a producción, alguien descubre que cualquier usuario autenticado puede pedir el reembolso de un pago ajeno. Arreglarlo ahora significa rediseñar la autorización, reescribir pruebas y retrasar el lanzamiento. Si alguien se hubiera hecho la pregunta durante el diseño, habría costado una línea en un diagrama. De esa diferencia de coste nace el **threat modeling**.

**La idea en una frase:** **threat modeling** (*modelado de amenazas*) es analizar de forma estructurada una representación del sistema para responder cuatro preguntas, popularizadas por Adam Shostack y el *Threat Modeling Manifesto*: *What are we working on? What can go wrong? What are we going to do about it? Did we do a good enough job?*

Fíjate en que no es una herramienta ni un documento: es una conversación guiada por esas cuatro preguntas, y lo que se guarda al final son decisiones.

> [!ANALOGY] El jefe de bomberos revisa los planos
> Antes de construir un edificio, alguien revisa los planos: ¿por dónde se puede entrar?, ¿bastan las salidas de emergencia? Mover una puerta en el plano cuesta un borrador; con el edificio terminado, cuesta una obra. *Dónde se rompe:* un edificio queda fijo una vez construido, pero un sistema cambia cada sprint, así que el modelo es un documento vivo que se vuelve a revisar.

En la práctica, ese "plano" suele ser un diagrama en una pizarra o en una herramienta de dibujo (por ejemplo, **Threat Dragon** de OWASP, que guarda el modelo como un archivo JSON), y el resultado se registra en el repositorio del proyecto junto con el resto de la documentación de diseño.

> [!HOW] El proceso que sigue un equipo de arquitectura
> 1. **Scope and assets:** se decide qué sistema entra en el análisis y qué activos importan (fondos, datos de tarjetas, disponibilidad). Sin este límite, el análisis no termina nunca.
> 2. **Decompose:** se dibuja el **data flow diagram (DFD)** con sus **trust boundaries** (§3.1). Es el plano sobre el que se razona el resto.
> 3. **Identify threats:** se aplica STRIDE por elemento (§4.1), se enriquece con CAPEC y ATT&CK y se filtra por los **actores** relevantes (§2), para no perder tiempo con atacantes que no vendrán.
> 4. **Rank:** se priorizan las amenazas por riesgo, por ejemplo con un **attack tree** (§5.3), porque no se puede arreglar todo a la vez.
> 5. **Respond:** cada amenaza se mitiga, se transfiere, se evita o se acepta formalmente, y siempre con un dueño en el [risk register](../semana-02-grc/teoria.md#risk-register).
> 6. **Validate and iterate:** las amenazas se convierten en requisitos y pruebas, y el modelo se revisa con cada cambio relevante del sistema.

> [!WHY] ¿Por qué en diseño?
> Porque muchos fallos graves son de **diseño**: una autorización que nadie previó, una frontera que nadie dibujó. Un escáner no los encuentra porque no son un error de código, son una decisión que se tomó (o que no se tomó). Y corregirlos antes de construir es mucho más barato; a eso se le llama *shift left*, desplazar la seguridad hacia el principio del ciclo de desarrollo.

> [!EXAM] Cómo lo verás en inglés
> - *"...during the **design phase**, identify potential threats"* → **threat modeling** (no un pentest: aún no hay nada que probar).
> - Colocaciones: *conduct a threat model*, *decompose the application*, *rank threats*, *derive security requirements*.
> - **Pista:** *"before development begins"*, *"architecture review"* → threat modeling; *"validate exploitability in production"* → penetration test.

> [!TRAP] Distractor típico
> «Un vulnerability scan es un threat model». No lo es: el escáner busca fallos conocidos en lo que ya existe, mientras que el modelo razona sobre lo que *podría* salir mal, incluido lo que aún no existe.

### 1.1 Aplicabilidad: con un sistema existente o sin él {#aplicabilidad}

¿Se modela igual una aplicación que aún está en un borrador que un ERP que lleva diez años funcionando? No, y el objetivo del examen lo recoge: pide modelar la **aplicabilidad de las amenazas a la organización y al entorno**. Importan las amenazas que encajan con *tus* activos, *tu* tecnología y *tus* adversarios, y el método cambia según el sistema exista o no.

Si dudas entre los dos enfoques, la tabla te lo resuelve: en un sistema nuevo trabajas con supuestos y buscas eliminar amenazas en el papel; en uno existente, el enemigo es la diferencia entre lo documentado y lo que de verdad está desplegado.

| | **Without an existing system** (diseño) | **With an existing system** (en producción) |
|---|---|---|
| Fuentes | Requisitos, diseño, arquitecturas de referencia, threat intel de sistemas parecidos | Inventario real, flujos de red, configuración, escaneos, logs, incidentes |
| Riesgo principal | Supuestos sin validar | **Drift**: lo documentado ya no es lo desplegado |
| Herramientas | DFD del diseño, STRIDE, abuse cases, CAPEC | DFD validado con datos, **ATT&CK gap analysis**, attack graphs |

> [!TIP] Pista de examen
> Sistema existente → primero **valida la realidad** antes de fiarte de un diagrama antiguo. Sistema nuevo → **requisitos y diseño**, el momento más barato para eliminar amenazas.

> [!QUIZ] Un ERP lleva diez años en producción y su único diagrama es del proyecto original. ¿Qué haces antes de aplicar STRIDE?
> Reconstruir el DFD **con evidencia**: flujos de red, inventario, integraciones y cuentas reales. STRIDE sobre un diagrama obsoleto modela un sistema que ya no existe.

## 2. Actor characteristics: quién te ataca cambia qué priorizas {#actores}

Un banco regional y una pequeña tienda online no tienen los mismos enemigos, y aunque los tuvieran, no se defenderían igual de todos. Por eso, antes de listar amenazas, el threat modeling pregunta quién podría querer atacarte y con qué medios. Ese perfil decide qué amenazas son plausibles y cuáles puedes dejar para más tarde.

**La idea en una frase:** el examen describe al adversario por su **motivation**, sus **resources** (*time, money*) y sus **capabilities** (*supply chain access, vulnerability creation, knowledge, exploit creation*); ese perfil decide qué amenazas son plausibles y qué controles van primero.

> [!ANALOGY] El ratero, la banda y el espía
> Una joyería no se protege igual del ratero que prueba puertas abiertas, de la banda que estudia el local durante semanas o del espía que soborna al proveedor de alarmas: la cerradura que frena al primero no inquieta al tercero. *Dónde se rompe:* en Internet los tres te encuentran a la vez y casi sin coste, así que la higiene básica es obligatoria frente a todos.

Primero, la motivación. Esta tabla relaciona cada tipo de motivo con lo que el atacante busca y con lo que, por tanto, sube de prioridad en tu modelo; sirve para contestar preguntas del tipo "¿qué control encaja con este adversario?".

| Motivation | Qué busca | Qué sube en el threat model |
|---|---|---|
| **Financial** (crimen organizado, ransomware) | Rescate, fraude, datos vendibles | Backups inmutables, MFA, detección de cifrado y exfiltración |
| **Geopolitical** (estado-nación) | Disrupción o ventaja estratégica | Resiliencia, segmentación IT/OT, continuidad |
| **Activism** (hacktivismo) | Visibilidad para una causa: DDoS, defacement | Protección DDoS, integridad de la web pública |
| **Notoriety** | Fama y reconocimiento | Superficie expuesta y fallos conocidos: parcheo y hardening |
| **Espionage** (estado, competidor) | Robo sigiloso y prolongado de información | Detección de persistencia, acceso privilegiado, monitorización de salida |

> [!HOW] Cómo se usa el perfil
> 1. **Motivation → objetivo:** pregúntate qué activo querría ese actor. Un grupo de ransomware busca datos y sistemas que paralicen el negocio; un espía busca propiedad intelectual.
> 2. **Resources → persistencia:** quien dispone de **time** puede esperar meses dentro de tu red (un *dwell time*, o tiempo de permanencia, largo); quien dispone de **money** compra exploits, infraestructura o incluso personas. Cuantos más recursos tiene, más conviene asumir que pasará la primera capa de defensa, y por eso **sube el peso de la detección**.
> 3. **Capabilities → amenazas plausibles.** Lo que sabe y puede hacer el atacante marca qué escenarios son realistas:
>    - **Supply chain access:** comprometer a un proveedor para llegar a sus clientes (SolarWinds). Control: integridad de actualizaciones, firma de código, SBOM (la lista de componentes de un software).
>    - **Vulnerability creation:** *introducir* debilidades en proyectos de los que dependes, por ejemplo ganándose durante años la confianza de un proyecto open source (xz-utils, 2024). Control: revisión de dependencias críticas, *package monitoring*.
>    - **Knowledge:** conocer tu tecnología o tu negocio (protocolos OT, procesos internos, un insider que sabe dónde están las joyas).
>    - **Exploit creation:** desarrollar exploits propios, incluidos **zero-days** (fallos que el fabricante aún no conoce). Aquí parchear no basta, porque no existe parche: se necesitan defensa en profundidad y detección por comportamiento.

Para completar el cuadro, los tipos de actor que verás nombrados en el examen son **nation-state / APT** (*advanced persistent threat*, un grupo con recursos, paciencia y objetivos concretos), **organized crime**, **hacktivist**, **insider**, **competitor** y el *unskilled attacker*, que usa herramientas ajenas sin entender del todo qué hacen.

> [!EXAM] Cómo lo verás en inglés
> - *"...a **well-funded** group able to develop **zero-day exploits**"* → nation-state/APT: detección, segmentación, *assume breach*.
> - *"...motivated by **political or social causes**"* → **activism**; *"...seeking **recognition**"* → **notoriety**; *"...stealing **intellectual property** over months"* → **espionage**.
> - **Pista:** *"compromised a software vendor's update server"* → **supply chain access**.

> [!TRAP] Distractor típico
> Confundir *activism* (importa la causa) con *notoriety* (importa el atacante), o creer que a un actor que crea sus propios exploits se le frena «parcheando más rápido».

> [!QUIZ] Un grupo estatal ataca tu sector comprometiendo a proveedores de software. ¿Qué sube en tu threat model?
> La **supply chain**: integridad de las actualizaciones, firma de código, SBOM, mínimo privilegio del software de terceros y detección de su comportamiento anómalo.

## 3. Attack surface determination {#superficie}

Nadie puede proteger lo que no sabe que tiene. Antes de buscar amenazas hay que hacer inventario de todo aquello con lo que alguien podría interactuar, y eso es más amplio que "los servidores".

**La idea en una frase:** antes de buscar amenazas tienes que saber **qué existe y por dónde se toca**: componentes, flujos, fronteras, código, personas, cambios organizativos y lo que Internet ve de ti.

### 3.1 Architecture reviews, data flows y trust boundaries {#dfd}

Cuando un equipo se sienta a revisar un sistema nuevo, lo primero que necesita es un dibujo en el que todos estén de acuerdo. Una **architecture review** recorre componentes, dependencias y despliegue en busca de decisiones arriesgadas, y su producto central es el **DFD** (*data flow diagram*), un diagrama de cómo se mueven los datos. Tiene solo cinco tipos de pieza: **external entity** (lo que no controlas, como un cliente o una API de terceros), **process** (código que hace algo con los datos), **data store** (donde los datos descansan: una base de datos, un fichero, una cola), **data flow** (la flecha que los mueve de un sitio a otro) y **trust boundary** (la línea donde cambia el nivel de confianza).

> [!ANALOGY] Los controles de un aeropuerto
> Pasar de la calle a la zona de embarque exige control de identidad y equipaje; pasar de una puerta de embarque a otra, no. Las **trust boundaries** son esos controles: Internet → DMZ, tu servicio → el de un tercero, usuario → administrador. *Dónde se rompe:* en un aeropuerto la frontera es física y se ve; en software es lógica, hay que dibujarla a propósito, o nadie la defiende.

> [!HOW] Cómo se construye y se usa
> 1. Dibuja los elementos de un caso de uso real («pagar un pedido»). Trabajar con un caso concreto evita diagramas genéricos que no sirven para nada.
> 2. Marca las **trust boundaries** allí donde cambie la red, el privilegio, el dueño o la tecnología (por ejemplo, de tu app a un modelo de IA).
> 3. Cada flujo que **cruza** una frontera es prioritario: ahí van autenticación, autorización, validación de entrada y cifrado.
> 4. Etiqueta los datos de cada flujo (tarjetas, PII, credenciales), porque eso define el impacto si algo sale mal.

![DFD de una payment API con tres trust boundaries y la tabla STRIDE per element](../shared/img/w03-dfd-stride.svg)

> [!WHY] ¿Por qué tanto foco en las fronteras?
> Porque casi todos los ataques consisten en que un lado confíe en algo del otro que no debería: una entrada sin validar, un token sin verificar, una llamada interna que «como viene de dentro» no se autentica.

### 3.2 Code reviews y user factors {#code-user}

El diagrama enseña lo que el equipo cree que existe; el código y las personas enseñan lo que existe de verdad.

- **Code reviews:** revisar (a mano y con SAST, el análisis automático del código fuente sin ejecutarlo) los componentes que cruzan fronteras descubre superficie que el diagrama esconde: endpoints olvidados, rutas de depuración, secretos en el código.
- **User factors:** las personas también son superficie. Cuentan sus privilegios, su formación, la presión de tiempo, sus hábitos (reutilizar contraseñas, aceptar avisos de MFA sin mirar) y los canales que usan. Un control que la gente esquiva para poder trabajar no es un control.

### 3.3 Organizational change: mergers, acquisitions, divestitures y staffing {#cambio-organizativo}

Piensa en qué ocurre el día que tu empresa compra a otra: de golpe heredas sus redes, sus cuentas, sus aplicaciones y también sus descuidos. Los cambios de estructura de la organización alteran la superficie de ataque casi de un día para otro, y esta tabla te dice qué aparece en cada caso y cómo reacciona el arquitecto.

| Cambio | Qué aparece en la superficie | Qué hace el arquitecto |
|---|---|---|
| **Merger / acquisition** | Redes, tenants, cuentas e integraciones desconocidas | *Due diligence*; descubrir activos y cuentas **antes** de conectar; trusts mínimos y por fases |
| **Divestiture** | Servicios compartidos, accesos cruzados, datos que se van | Separar dependencias, revocar accesos, rotar secretos compartidos |
| **Staffing changes** | Despidos, salida de administradores, contratistas nuevos | Offboarding inmediato, revisar cuentas privilegiadas y de servicio, vigilar el riesgo interno |

**Pista:** *"...the company will connect the acquired network next month"* → primero **enumerar y evaluar** (activos, cuentas, conexiones y [riesgo de terceros](../semana-02-grc/teoria.md#terceros)); después, conectar lo mínimo.

### 3.4 Enumeration/discovery {#enumeracion}

No puedes modelar lo que no sabes que existe. Por eso el descubrimiento se hace desde cinco ángulos, y cada uno saca a la luz algo distinto:

1. **Internally and externally facing assets:** se cruza la CMDB (la base de datos de activos de TI) con datos de red y con lo que Internet ve de ti, que se mide con **EASM** (*external attack surface management*).
2. **Third-party connections:** VPNs de proveedores, APIs de socios, soporte remoto y apps SaaS con permisos OAuth.
3. **Unsanctioned assets/accounts:** servidores «de prueba», SaaS no aprobado y cuentas huérfanas de exempleados (lo que se conoce como *shadow IT*).
4. **Cloud services discovery:** suscripciones desconocidas, recursos públicos y aplicaciones que detecta el CASB (el servicio que vigila el uso de la nube).
5. **Public digital presence:** subdominios (visibles en *certificate transparency*, los registros públicos donde las autoridades de certificación anotan cada certificado que emiten), repositorios públicos y datos de empleados. Es justo lo que mira el atacante en su fase de reconocimiento.

> [!EXAM] Cómo lo verás en inglés
> - *"...identify **unsanctioned** SaaS applications"* → *discovery* del CASB; *"...accounts of **former employees**"* → *orphaned accounts*.
> - *"...what the organization **exposes to the internet**"* → EASM. **Pista:** *"FIRST, before connecting the networks"* → *discovery/enumeration*.

## 4. Frameworks: herramientas del defensor {#frameworks}

Con tantos sistemas de clasificación (STRIDE, ATT&CK, Kill Chain...) es fácil mezclarlos. La clave es recordar que cada uno responde a una pregunta distinta, y que el examen te pedirá elegir el adecuado.

Un **attack pattern** es la descripción abstracta y repetible de **cómo** se aprovecha una clase de debilidad (por ejemplo, «hacer que el sistema interprete datos como comandos»). Cada framework organiza ese conocimiento para una pregunta distinta: STRIDE (¿qué propiedad puede violarse?), CAPEC (¿qué patrones hay contra esta debilidad?), ATT&CK (¿qué hacen los adversarios reales?), Kill Chain (¿en qué fase está la intrusión?), Diamond Model (¿quién, con qué, desde dónde, contra quién?) y OWASP (¿qué riesgos críticos tiene esta aplicación?).

### 4.1 STRIDE {#stride}

¿Cómo se pregunta "qué podría salir mal" sin quedarse en blanco delante de un diagrama? Con una lista de categorías que obligue a mirar el sistema desde seis ángulos. Esa lista es STRIDE.

**La idea en una frase:** **STRIDE** (creado en Microsoft) nombra seis categorías de amenaza, cada una la **negación de una propiedad de seguridad**; aplicado a cada elemento del DFD, convierte «¿qué podría salir mal?» en una lista concreta y defendible.

Esta tabla es la base de todo el apartado. Te sirve en las dos direcciones: dada una letra, sabes qué propiedad ataca y qué control la protege; dado un escenario, identificas la letra por la propiedad que se rompe.

| Letra | Amenaza | Propiedad violada | Control típico |
|---|---|---|---|
| **S** | Spoofing (suplantar identidad) | Authentication | MFA, mTLS, validación estricta de tokens |
| **T** | Tampering (modificar datos) | Integrity | Firma o HMAC, TLS, mínimo privilegio de escritura |
| **R** | Repudiation (negar una acción) | Non-repudiation | Audit log a prueba de manipulación, con identidad y hora |
| **I** | Information disclosure | Confidentiality | Cifrado, minimización, control de acceso, *tokenization* |
| **D** | Denial of service | Availability | Rate limiting, cuotas, autoescalado, CDN |
| **E** | Elevation of privilege | Authorization | Autorización en el servidor por función y por objeto |

> [!ANALOGY] La checklist del piloto
> El piloto no repasa el avión «a ojo»: recorre una checklist por sistema. STRIDE es esa checklist, y **STRIDE per element** dice qué preguntas tocan a cada pieza (a un data flow no le preguntas si puede «repudiar», porque una flecha no puede negar nada). *Dónde se rompe:* STRIDE te obliga a hacer las preguntas, pero las respuestas salen de conocer el sistema.

> [!HOW] STRIDE per element, paso a paso
> 1. Aplica a cada elemento solo las categorías que le corresponden: **external entity** → S, R; **process** → las seis; **data store** → T, I, D (y R si es un log); **data flow** → T, I, D.
> 2. Empieza por los elementos que **cruzan trust boundaries**, porque ahí se concentra el riesgo.
> 3. Redacta cada amenaza como «actor + acción + activo + impacto» y asígnale un control o una decisión de riesgo con dueño y caso de prueba. Una amenaza sin dueño se queda sin arreglar.

> [!EXAM] Cómo lo verás en inglés
> - *"...**impersonates** the payment service"* → **S**; *"...**modifies** the amount"* → **T**; *"...users **deny** performing the transaction"* → **R**; *"...a **verbose error** reveals the schema"* → **I**; *"...a standard user **gains admin rights**"* → **E**.
> - **Pista:** en *"Which STRIDE category BEST describes...?"* busca la **propiedad violada**.

> [!TRAP] Distractores típicos
> - **Tampering vs Spoofing:** cambiar un dato es T; hacerse pasar por alguien es S, aunque se manipule una cabecera para lograrlo.
> - **Repudiation vs Information disclosure:** no poder *probar* quién hizo algo es R, no una fuga.

> [!QUIZ] El servicio de pagos no registra qué operador aprueba cada reembolso. ¿Qué categoría STRIDE y qué control?
> **Repudiation**. Control: cuentas individuales y **audit logging** con identidad, hora fiable y almacenamiento a prueba de manipulación (*append-only*/WORM), fuera del alcance de quien opera.

### 4.2 Attack patterns y CAPEC {#capec}

STRIDE te dice *qué* puede fallar, pero no cómo lo harían en concreto. Quien escribe el código necesita ejemplos de ataque detallados para convertirlos en pruebas, y para eso existe un catálogo.

**CAPEC** (*Common Attack Pattern Enumeration and Classification*, de MITRE) cataloga **attack patterns**: cada entrada describe el patrón, sus prerrequisitos, las debilidades que aprovecha (enlazadas con **CWE**, el catálogo de tipos de debilidad de software) y sus mitigaciones. Es el diccionario del equipo de desarrollo para escribir **abuse cases** (§5.1) y pruebas antes de que exista el código.

> [!TIP] CAPEC vs ATT&CK en una línea
> **CAPEC** = cómo se ataca una **aplicación o una debilidad** (diseño, enlazado con CWE). **ATT&CK** = qué hacen los adversarios **dentro de una empresa** según incidentes reales (operación y detección).

### 4.3 MITRE ATT&CK {#attack}

Un SOC (el equipo que vigila la seguridad día a día) se enfrenta a una pregunta incómoda: "de todo lo que podría hacer un atacante, ¿qué sé detectar y qué no?". Sin un vocabulario común, cada analista contesta distinto. ATT&CK ofrece ese vocabulario.

**La idea en una frase:** **MITRE ATT&CK** (*Adversarial Tactics, Techniques, and Common Knowledge*) es una base de conocimiento construida con incidentes reales que organiza el comportamiento adversario en **tactics** (el objetivo, el *porqué*), **techniques** y **sub-techniques** (el *cómo*) y **procedures** (cómo lo hacen grupos y herramientas concretos).

> [!ANALOGY] El libro de jugadas del rival
> Un entrenador estudia las jugadas reales del rival y comprueba si su defensa responde a cada una: ATT&CK es el libro y el **gap analysis**, la comprobación. *Dónde se rompe:* ATT&CK registra lo observado, no todo lo posible, así que un atacante original puede salirse del libro.

> [!HOW] ATT&CK como herramienta del defensor
> 1. **Selecciona** los grupos y técnicas relevantes para tu sector (§2). No todo el catálogo aplica a ti.
> 2. **Mapea** tus detecciones a técnicas; el *ATT&CK Navigator* (una herramienta web) lo pinta como mapa de calor.
> 3. **Compara:** lo relevante que no tiene detección es tu **detection gap**. A menudo no falta la regla, sino la fuente de datos que la alimentaría.
> 4. **Prioriza** y valida con *adversary emulation* o *purple teaming* (red team y blue team trabajando juntos). Hay matrices **Enterprise**, **Mobile** e **ICS**.

> [!EXAM] Cómo lo verás en inglés
> - *"...determine which **adversary techniques** the SOC **cannot detect**"* → **ATT&CK gap analysis**.
> - Colocaciones: *map detections to ATT&CK*, *coverage heat map*, *emulate an adversary*, *a common language for TTPs*.

> [!TRAP] Distractor típico
> «ATT&CK es una lista de vulnerabilidades». No: describe **comportamientos**; las vulnerabilidades están en CVE y las debilidades en CWE. Repasa también la [Pyramid of Pain](../semana-12-ops-hunting-ir/teoria.md#ioa-ttp).

### 4.4 Cyber Kill Chain: romper la cadena {#kill-chain}

Un ataque no ocurre de golpe: tiene preparación, entrada, instalación y objetivo. Si lo ves como una secuencia, descubres que tienes varias oportunidades de pararlo, no solo una.

**La idea en una frase:** la **Cyber Kill Chain** de Lockheed Martin describe una intrusión en siete fases secuenciales (**Reconnaissance, Weaponization, Delivery, Exploitation, Installation, Command and Control, Actions on Objectives**); como el atacante necesita completarlas todas, **cortar cualquier eslabón detiene el ataque**, y cuanto antes, más barato.

![Cyber Kill Chain junto a las tácticas de ATT&CK y el control que rompe cada eslabón](../shared/img/w03-kill-chain-attack.svg)

> [!ANALOGY] La fila de fichas de dominó
> Si retiras una ficha, las siguientes no caen. *Dónde se rompe:* un atacante real no avanza en línea recta (reconoce dentro, escala, se mueve lateralmente); por eso ATT&CK modela tácticas sin orden fijo.

> [!HOW] Romper la cadena en la práctica
> 1. Ubica cada indicio del escenario en una fase: un correo recibido es *Delivery*; una macro que se ejecuta es *Exploitation*.
> 2. Elige las acciones del defensor (*courses of action*): **detect, deny, disrupt, degrade, deceive** y *destroy*.
> 3. Rompe pronto, pero **asume brecha**: un C2 (el canal por el que el atacante da órdenes al malware) bloqueado con *egress filtering* (filtrado del tráfico saliente) deja sin órdenes a un malware que ya estaba instalado.

> [!EXAM] Cómo lo verás en inglés
> - *"A phishing email reached the user"* → **Delivery**; *"...the macro **executed**"* → **Exploitation**; *"...a scheduled task for **persistence**"* → **Installation**; *"...**beaconing** to an external domain"* → **C2**.
> - *"...blocking newly registered domains would **disrupt** which phase?"* → **Command and Control**.

> [!TRAP] Distractor típico
> **Weaponization** ocurre en la infraestructura del atacante: el defensor no la ve; solo puede anticiparla con threat intel.

### 4.5 Diamond Model of Intrusion Analysis {#diamond}

Cuando un analista encuentra una IP sospechosa en un log, la pregunta natural es: ¿y esto con qué más se relaciona? El Diamond Model da estructura a esa búsqueda.

**La idea en una frase:** el **Diamond Model** describe cada evento de intrusión con cuatro vértices conectados: **Adversary**, **Capability**, **Infrastructure** y **Victim**; si conoces uno, las aristas te dicen dónde buscar los demás: eso es **pivoting**.

![Diamond Model: cuatro vértices, ejes sociopolítico y tecnológico, y un ejemplo de pivoting](../shared/img/w03-diamond-model.svg)

> [!ANALOGY] El tablero del detective
> Sospechoso, arma, coche y víctima unidos con hilo rojo: el coche (infraestructura) lleva a otros delitos y a otras víctimas. *Dónde se rompe:* el atacante cambia de «coche» (dominio, IP) con facilidad; capacidad y adversario son más estables.

> [!HOW] Cómo se pivota
> 1. Parte del dato que tienes, por ejemplo la **victim** (un correo recibido por finanzas).
> 2. Salta de **Victim** a **Infrastructure** (el dominio y la IP del remitente) y, desde esa IP, a otros dominios alojados en ella.
> 3. De **Infrastructure** pasa a **Capability** (el malware alojado allí) y de ahí a **Adversary** (el grupo atribuido y su motivación, que alimenta el perfil de §2).
> 4. Los eventos se encadenan en **activity threads** y se agrupan en **activity groups**; cada uno lleva **meta-features** (timestamp, phase, result, direction, methodology, resources).

> [!EXAM] Cómo lo verás en inglés
> - *"...used the C2 IP address to discover additional domains"* → **pivoting** desde **infrastructure**.
> - El eje **socio-political** (adversario-víctima) explica *por qué* esa víctima; el **technology** (infraestructura-capacidad), *cómo* llega el ataque.

> [!QUIZ] ¿Qué framework eliges para (a) diseñar una app nueva, (b) medir la cobertura del SOC, (c) explicar dónde se cortó un ataque y (d) relacionar indicios de dos incidentes?
> (a) **STRIDE** (con CAPEC); (b) **ATT&CK**; (c) **Cyber Kill Chain**; (d) **Diamond Model**.

### 4.6 OWASP {#owasp}

Los equipos de desarrollo no empiezan de cero: hay una organización sin ánimo de lucro que publica listas de referencia para no repetir errores conocidos.

**OWASP** (hoy *Open Worldwide Application Security Project*; el temario usa el nombre anterior, *Open Web Application Security Project*) publica las referencias de seguridad de aplicaciones: el **OWASP Top 10** (riesgos web como *broken access control* o *injection*), el **API Security Top 10** (por ejemplo, [BOLA](../semana-06-arch-cloud-zt/teoria.md#api-security)), el **Top 10 for LLM Applications** (§7), el **ASVS** (requisitos verificables) y la herramienta **Threat Dragon**.

**Pista:** *"...the most critical **web application** security risks"* → **OWASP Top 10**; *"...**verifiable** security requirements"* → **ASVS**.

## 5. Métodos: abuse cases, antipatterns y attack trees {#metodos}

Ya sabes qué preguntas hacer (STRIDE) y qué conocimiento consultar (CAPEC, ATT&CK). Quedan tres métodos prácticos para convertir esas preguntas en requisitos, en revisiones de diseño y en prioridades.

### 5.1 Abuse cases {#abuse-cases}

Los equipos suelen escribir qué debe poder hacer el sistema y se olvidan de lo que alguien intentaría hacer con él. Un **use case** describe lo que el sistema debe permitir; un **abuse case** (*misuse case*) describe cómo alguien **intentaría usarlo para causar daño**, y de él salen requisitos y pruebas. Por ejemplo: «Como estafador, quiero pedir reembolsos de pagos ajenos; el sistema debe comprobar que el pago pertenece a la cuenta y exigir doble aprobación por encima de un umbral». Fíjate en que la última parte ya es un requisito que se puede implementar y probar.

### 5.2 Antipatterns {#antipatterns}

Algunas soluciones se repiten tanto que parecen buenas prácticas, y sin embargo generan riesgo cada vez que se usan. Un **antipattern** es una solución habitual que **parece** razonable pero crea riesgo de forma sistemática; detectarlo en una architecture review elimina clases enteras de amenazas.

La tabla recoge los cuatro que más aparecen en el examen. Para cada uno verás por qué falla y cuál es el patrón con el que se sustituye; si el escenario describe la columna de la izquierda, la respuesta correcta suele estar en la de la derecha.

| Antipattern | Por qué es peligroso | Patrón correcto |
|---|---|---|
| Confiar en la red interna («si viene de dentro, es legítimo») | Un punto comprometido alcanza todo | Autenticar y autorizar cada llamada (mTLS, tokens) |
| Validar solo en el cliente | El atacante controla el cliente | Validar y autorizar en el servidor |
| Cuentas compartidas o de servicio con privilegios de admin | Sin trazabilidad, máximo radio de impacto | Identidades individuales, least privilege, PAM |
| *Fail open* en la autorización | Un error concede acceso | *Fail secure*: denegar por defecto |

### 5.3 Attack trees y attack graphs: priorizar {#attack-trees}

Después de aplicar STRIDE tendrás una lista de decenas de amenazas y recursos limitados para arreglarlas. ¿Por cuál empiezas? Un atacante racional elige el camino más barato hacia su objetivo, así que ese es el que debes cerrar primero. Un attack tree te ayuda a encontrarlo.

**La idea en una frase:** un **attack tree** pone el objetivo del atacante en la raíz y lo descompone con nodos **OR** (basta una rama) y **AND** (hacen falta todas); al dar un valor a cada hoja (coste, dificultad, probabilidad), el árbol revela **el camino más barato para el atacante**, que es el que cortas primero.

![Attack tree con nodos AND/OR: el camino más barato marca la prioridad](../shared/img/w03-attack-tree.svg)

> [!ANALOGY] Las rutas hasta la caja fuerte
> El ladrón entra por la puerta, la ventana **o** el tejado (OR: le basta una), pero por la puerta necesita la llave **y** el código de la alarma (AND). Quitar una pieza de un AND cierra esa ruta; en un OR hay que cerrar todas. *Dónde se rompe:* los valores son estimaciones: el árbol prioriza, no predice.

> [!HOW] Cómo se calcula la prioridad
> 1. Pon el objetivo en la raíz y los pasos concretos en las hojas, cada uno con un valor (coste o dificultad para el atacante).
> 2. Propaga los valores hacia arriba: en un **OR** se toma **el mínimo** de sus hijos (el atacante elige lo más fácil); en un **AND** se toma **la suma** (lo necesita todo).
> 3. El valor de la raíz marca el **camino crítico**, que es tu primera prioridad.
> 4. Aplica el control y **recalcula**: el atacante se desplaza a la siguiente rama más barata.

Un **attack graph** lleva la misma idea a un entorno real. Sus nodos son estados (un equipo comprometido, una credencial obtenida) y sus aristas son los pasos posibles según el inventario, las vulnerabilidades y los permisos. Las herramientas de *attack path management* lo generan y muestran los caminos hacia las *crown jewels* (los activos más valiosos), por ejemplo hasta *Domain Admin*.

> [!EXAM] Cómo lo verás en inglés
> - *"Which **attack path** should be mitigated FIRST?"* → el de **menor coste o mayor probabilidad** para el atacante.
> - *"...visualize how an attacker could **chain** weaknesses across hosts"* → **attack graph**. Colocaciones: *root node, leaf node, AND/OR node, cheapest path*.

> [!TRAP] Distractor típico
> Priorizar la hoja más llamativa (el zero-day caro) en vez del camino barato (credenciales reutilizadas sin MFA). El árbol existe precisamente para combatir ese sesgo.

> [!QUIZ] La raíz es un OR con tres ramas de coste 1, 3 y 5. Un control sube la primera a 6. ¿Cuál es ahora la prioridad?
> La rama de coste **3**, el mínimo de (6, 3, 5): por eso se recalcula tras cada control.

## 6. Gobernar la adopción de IA: legal, privacidad y ética {#ia-gobierno}

Un día, alguien del departamento comercial descubre que puede pegar un contrato en un chatbot y recibir un resumen en segundos. Nadie lo autorizó, nadie sabe a dónde van esos datos, y al mes lo hace medio departamento. Este es el escenario típico del que parte la gobernanza de IA.

**La idea en una frase:** adoptar IA es incorporar un componente que **decide o redacta con datos de la empresa** de forma probabilística, y se gobierna como cualquier otro riesgo: política, inventario, responsables y controles.

> [!ANALOGY] Un becario brillante sin criterio
> Escribe rapidísimo, ha leído de todo, a veces se inventa cosas con total seguridad y obedece a cualquiera que le hable con autoridad, incluso a un desconocido que le deja una nota. No le das las llaves de la caja y revisas lo que envía a los clientes. *Dónde se rompe:* el becario responde ante RR. HH.; el modelo no: la responsabilidad sigue siendo de la organización.

### 6.1 Legal and privacy implications {#ia-legal}

El objetivo 1.5 agrupa aquí cuatro asuntos distintos. Cada uno responde a una pregunta que la organización debe poder contestar.

- **Potential misuse:** son los usos no previstos o dañinos de un sistema propio, como contenido engañoso, vigilancia de empleados o decisiones sin base legal. La política define los usos prohibidos y quién aprueba los nuevos.
- **Explainable vs non-explainable models:** un modelo **explicable** (reglas, árboles de decisión o técnicas que atribuyen la decisión a sus variables) permite justificarla ante un cliente o un auditor. Uno **no explicable** (*black box*, como una red neuronal profunda) puede ser más preciso, pero no dice por qué decide lo que decide. Si la decisión afecta a derechos de personas (crédito, empleo, seguros), la normativa de [privacidad](../semana-02-grc/teoria.md#privacidad) puede exigir explicación y revisión humana.
- **Organizational policies on the use of AI:** una *AI acceptable use policy* fija las herramientas aprobadas, los datos permitidos, los usos prohibidos y la revisión humana. La respaldan contratos con el proveedor (retención de datos, no entrenar con tus datos) y un **inventario de sistemas de IA**.
- **Ethical governance:** un comité evalúa sesgo, equidad, transparencia y seguridad antes de aprobar un caso de uso y también después. Las referencias son **NIST AI RMF** (*Govern, Map, Measure, Manage*) e **ISO/IEC 42001** (un sistema de gestión de la IA certificable); y leyes como el *AI Act* de la UE clasifican los usos por nivel de riesgo.

> [!EXAM] Cómo lo verás en inglés
> - *"...regulators require the bank to explain why a loan was denied"* → **explainable model** + *human review*.
> - *"...employees paste customer data into public chatbots"* → **AI acceptable use policy** + DLP/CASB; *"...oversight and accountability for AI"* → **AI governance**.

> [!TRAP] Distractor típico
> «Prohibir todas las herramientas de IA» empuja el uso a la sombra (*shadow AI*); el examen premia **habilitar con gobierno**.

## 7. Threats to the model {#amenazas-modelo}

Para atacar a una aplicación tradicional hace falta encontrar un fallo en el código. Con un modelo de lenguaje basta con escribirle un texto convincente. Esa diferencia obliga a mirar las amenazas capa por capa.

**La idea en una frase:** una aplicación con LLM tiene amenazas en cada capa (entrada, modelo, herramientas, salida y datos); la lista del examen coincide en gran parte con la primera edición del **OWASP Top 10 for LLM Applications** (la edición más reciente reorganiza y renombra algunas categorías, como *improper output handling* o *data and model poisoning*).

![Arquitectura de referencia de una aplicación con LLM y sus capas de control](../shared/img/w03-llm-capas-control.svg)

> [!WHY] El problema de fondo
> Un LLM recibe instrucciones y datos **por el mismo canal**. El texto del usuario, el de un documento recuperado y las instrucciones del desarrollador acaban en el mismo contexto, sin una frontera fiable entre «órdenes» y «contenido». Compáralo con una base de datos SQL, donde las consultas parametrizadas separan el comando de los datos: con un LLM no existe un equivalente perfecto. Por eso no hay filtro infalible, y el diseño asume que el modelo **puede ser manipulado** y limita lo que eso provoca.

Esta tabla es el centro del apartado: siete amenazas, qué daño causan, qué síntomas te permiten reconocerlas y qué controles las limitan. Úsala para emparejar rápido un escenario del examen con su amenaza y su defensa.

| Amenaza | Qué riesgo representa | Cómo se reconoce | Controles |
|---|---|---|---|
| **Prompt injection** | Entrada que altera el comportamiento del modelo: **directa** (del usuario) o **indirecta** (oculta en un correo, web o documento que procesa) | Se aparta de su política, revela su configuración o intenta acciones que nadie pidió | Contenido externo = **no confiable**; **privilege separation** (nunca más permisos que el usuario); clasificadores; aprobación humana |
| **Insecure output handling** | Otro componente confía en la salida: la muestra como HTML, la ejecuta o la mete en una consulta | Scripts en el navegador, comandos construidos con texto del modelo | Esquema, *output encoding*, consultas parametrizadas, *allowlist* de acciones |
| **Training data poisoning** | Datos manipulados en entrenamiento, *fine-tuning* o base de conocimiento implantan sesgos o comportamientos ocultos | Respuestas erróneas de forma consistente sobre un tema | **Data provenance**, fuentes verificadas, integridad y versionado, *red teaming* |
| **Model denial of service** | Peticiones que consumen recursos desproporcionados: caída o factura disparada (*denial of wallet*) | Picos de latencia, tokens o coste por usuario | **Rate limiting**, cuotas de tokens, límites de tamaño, alertas de coste |
| **Supply chain vulnerabilities** | Modelos, datasets o plug-ins de terceros comprometidos; algunos formatos de modelo ejecutan código al cargarse | Origen desconocido, versiones sin fijar | Firma o hash, formatos solo de pesos (*safetensors*), escaneo, **AI-BOM** |
| **Model theft** | Robo de los pesos o réplica mediante consultas masivas (*model extraction*) | Consultas sistemáticas desde pocos clientes | Cifrado y acceso a los pesos, rate limiting, monitorización, *watermarking* |
| **Model inversion** | Reconstruir datos sensibles del entrenamiento a partir de las salidas | Consultas dirigidas sobre personas concretas | Anonimizar antes de entrenar, **differential privacy**, no devolver puntuaciones detalladas |

Dos aclaraciones sobre la tabla. Los **pesos** (*weights*) son los números que el modelo aprendió al entrenarse y que, en la práctica, se guardan como uno o varios archivos grandes: robarlos equivale a llevarse el modelo entero. Y la **AI-BOM** es el equivalente a la SBOM, pero para IA: un inventario de modelos, datasets y componentes que forman el sistema.

> [!ANALOGY] Prompt injection: la nota escondida en el expediente
> Pides a tu asistente que resuma un expediente y alguien ha metido entre los papeles una nota dirigida «al asistente» con otras órdenes. Si no distingue *el expediente que debe leer* de *las órdenes de su jefe*, la obedece. La defensa no es pedirle que ignore las notas, sino que **no pueda** hacer nada grave sin tu firma. *Dónde se rompe:* una persona reconoce una nota sospechosa; el modelo solo ve texto.

> [!EXAM] Cómo lo verás en inglés
> - *"...instructions **embedded in a web page** the assistant summarized"* → **indirect prompt injection**; *"...the response executed **script in the browser**"* → **insecure output handling**.
> - *"...queries to **replicate** the model"* → **model theft**; *"...**reconstruct** patient records from outputs"* → **model inversion**.
> - **Pista:** *"BEST limits the impact even if the injection succeeds"* → **least privilege + human approval**.

> [!TRAP] Distractores típicos
> - «Una instrucción en el system prompt que prohíba obedecer otras instrucciones»: es texto contra texto; el control fuerte es arquitectónico.
> - Confundir **model theft** (se llevan el modelo) con **model inversion** (se llevan los datos que aprendió).

> [!QUIZ] Un chatbot de soporte muestra sus respuestas como HTML en el portal. ¿Qué amenaza vigilas y qué control aplicas?
> **Insecure output handling**: si la respuesta contiene marcado activo, se ejecutaría en el navegador del cliente. Control: **output encoding** o sanitización estricta, validación del formato y una *Content Security Policy* como capa adicional.

## 8. AI-enabled attacks {#ataques-ia}

Hasta aquí la IA era el objetivo del ataque. Ahora cambia de bando: el atacante la usa como herramienta y le sirve para escribir mejor, falsificar mejor y ser más rápido.

**La idea en una frase:** la IA también potencia al atacante: ingeniería social más creíble y a escala, medios falsos, exploits más rápidos y caminos nuevos a través de plug-ins y pipelines; la defensa se apoya en **verificar por otro canal**, **concienciar** y **parchear con agilidad**.

Si en un escenario ves a un atacante que usa IA, esta tabla te dice de qué tipo de ataque se trata y cuál es la respuesta que el examen espera.

| AI-enabled attack | Qué riesgo representa | Defensas |
|---|---|---|
| **Unsecured plug-in design** | Plug-ins que aceptan texto libre del modelo, sin autorización propia y con permisos amplios | Esquemas de parámetros estrictos, autorización **por usuario** (OAuth con scopes mínimos), *allowlist* de plug-ins |
| **Deepfake: digital media** | Audio, vídeo o imágenes falsos publicados (un directivo «anunciando» algo, extorsión) | Comunicación de crisis, comunicados verificables, *content provenance* (C2PA) |
| **Deepfake: interactivity** | Suplantación **en tiempo real** por voz o videollamada para ordenar pagos o cambios | **Out-of-band verification**, doble aprobación, procesos que no dependan de una cara o una voz |
| **AI pipeline injections** | Contenido o código malicioso en el pipeline de IA: ingesta, base de RAG, entrenamiento, registro de modelos | MLOps seguro: revisión de fuentes, firma de artefactos, versionado |
| **Social engineering** | Phishing sin faltas, personalizado y a escala | MFA **phishing-resistant** (FIDO2), DMARC, formación actualizada |
| **Automated exploit generation** | Menos tiempo entre publicar una vulnerabilidad y explotarla | **Agile patching** (SLAs cortos para lo expuesto y lo listado en CISA KEV), *virtual patching* |

> [!ANALOGY] El timo del falso director, ahora con su cara y su voz
> El «haz esta transferencia urgente y no se lo digas a nadie» ya llega en una videollamada con la cara y la voz del director: en 2024 se hizo público un caso en Hong Kong en el que un empleado transfirió decenas de millones de dólares tras una llamada con «directivos» deepfake. *Dónde se rompe:* ya no puedes confiar en reconocer a la persona, solo en el **proceso**.

> [!HOW] Out-of-band verification bien hecha
> 1. Toda petición de pago, cambio de cuenta bancaria o acceso urgente se verifica por un **canal distinto** al que llegó la petición, con un contacto del **directorio de confianza** (no con el número que viene en el propio mensaje).
> 2. Por encima de un umbral aprueban **dos personas** (*dual authorization*), de modo que engañar a una sola no basta.
> 3. La urgencia y el secreto son **señales de alarma**, no motivo para saltarse el proceso.

> [!EXAM] Cómo lo verás en inglés
> - *"...a **video call** with the CFO requesting an urgent wire transfer"* → **out-of-band verification**; *"...the time to **weaponize** vulnerabilities is shrinking"* → **agile patching**; *"...the plug-in executes **any query** the model generates"* → **unsecured plug-in design**.

> [!TRAP] Distractor típico
> «Comprar una herramienta que detecte deepfakes» como respuesta BEST: la detección no es fiable; el control robusto es el **proceso de verificación**.

## 9. Risks of AI usage {#riesgos-uso}

Aunque nadie te ataque, **usar** IA tiene riesgos propios, que nacen de cómo la usa tu gente y de lo que le dejas hacer. Son cuatro, y conviene distinguirlos bien porque el examen los mezcla en los distractores:

- **Overreliance:** consiste en aceptar la salida sin verificarla. Los modelos **alucinan** (*hallucinations*: dan respuestas falsas con apariencia segura) y las personas tendemos a fiarnos de la máquina (*automation bias*). Controles: revisión humana proporcional al impacto, **fuentes citadas** (*grounding*) y SAST sobre el código generado.
- **Sensitive information disclosure to the model:** son los empleados que pegan código, PII o contratos en un servicio que puede retenerlos o entrenar con ellos. Controles: herramientas **aprobadas** con contrato, y **DLP** y CASB sobre los prompts.
- **Sensitive information disclosure from the model:** el modelo revela datos del entrenamiento, su configuración o, lo más frecuente en empresas, documentos de RAG que el usuario **no puede abrir**. Controles: **permission-aware retrieval** (recuperar con la identidad del usuario), indexar lo mínimo y DLP en la salida.
- **Excessive agency:** el modelo puede **hacer** demasiado, ya sea por demasiadas funciones, demasiados permisos (acceso a todos los buzones) o demasiada autonomía (actúa sin confirmación). Controles: **least privilege**, quitar las herramientas innecesarias, **human-in-the-loop** para acciones de impacto y registro de cada acción.

> [!EXAM] Cómo lo verás en inglés
> - *"...developers **commit AI-generated code** without review"* → **overreliance**; *"...answered with **HR documents** the user cannot access"* → **disclosure from the model**; *"...the agent **deleted** records autonomously"* → **excessive agency**.

> [!QUIZ] ¿Qué diferencia hay entre excessive agency e insecure output handling?
> **Excessive agency** = lo que el modelo **puede hacer** (permisos, funciones, autonomía). **Insecure output handling** = **otro sistema confía** en lo que el modelo produce sin validarlo. Least privilege limita la primera; validar y codificar la salida, la segunda.

## 10. AI-enabled assistants y digital workers {#asistentes}

Imagina que la empresa despliega un asistente que lee tickets, redacta respuestas por correo y consulta la base de conocimiento. Para hacerlo, alguien tiene que darle acceso a todo eso. La pregunta es cuánto acceso, y quién responde si algo sale mal.

**La idea en una frase:** un asistente o **digital worker** (un agente que lee, decide y actúa en sistemas de la empresa) es **una identidad más con permisos**, y se gobierna con **access/permissions**, **guardrails**, **DLP**, **disclosure of AI usage** y supervisión humana.

> [!HOW] Desplegar un asistente con acceso a tickets, correo y base de conocimiento
> 1. **Caso de uso aprobado:** se define qué tareas hará, con qué datos y qué acciones; todo lo demás queda fuera.
> 2. **Access/permissions:** el asistente recibe una identidad propia y, siempre que se pueda, **permisos delegados**: actúa con los permisos del usuario que lo invoca, no con una cuenta de servicio que lo ve todo. Los scopes son los mínimos.
> 3. **Guardrails:** son políticas técnicas que se aplican en la entrada (temas, inyección, tamaño), en las herramientas (*allowlist*, parámetros, aprobación) y en la salida (validación, filtros, citas).
> 4. **DLP:** se inspeccionan los prompts y el contexto antes de enviarlos al proveedor, y las respuestas antes de mostrarlas ([semana 04](../semana-04-arch-resilient/teoria.md#dlp)).
> 5. **Disclosure of AI usage:** se informa de que se está interactuando con una IA o de que un contenido se generó con ella.
> 6. **Human-in-the-loop y monitorización:** una persona aprueba las acciones de impacto (enviar fuera, borrar, pagar) y se registran los prompts, las herramientas usadas y las salidas.

Para ver el efecto de estos pasos, compara la configuración que alguien propondría por comodidad con la que sale de una revisión de arquitectura. Fíjate en que cada línea pasa de "todo" a "lo estrictamente necesario".

> [!REAL] Configuración propuesta vs revisada (fragmento genérico)
> ```yaml asistente corporativo: antes y después de la revisión
> # Propuesta inicial                    # Tras la architecture review
> identity: svc-assistant (app-wide)    identity: delegated (signed-in user)
> email: read_all, send_as_any          email: read_own, draft_only
> tickets: admin                        tickets: read, comment
> kb_retrieval: index_all, no_filter    kb_retrieval: user_acl_enforced
> code_execution: enabled               code_execution: disabled
> human_approval: none                  human_approval: send_external, close_ticket
> logging: off                          logging: prompts, tool_calls, outputs
> ```

> [!EXAM] Cómo lo verás en inglés
> - *"...a service account with access to **all mailboxes**"* → *delegated permissions, least privilege*; *"...stop **PII** reaching the AI provider"* → **DLP**; *"...customers must know they are talking to a **bot**"* → **disclosure of AI usage**.
> - Colocaciones: *scope the permissions*, *enforce guardrails*, *require human approval*.

> [!TRAP] Distractores típicos
> - «Permisos amplios y confiar en el system prompt»: el prompt no es un control de acceso.
> - «TLS con el proveedor resuelve la fuga»: el proveedor recibe los datos en claro; lo que sale lo decide el **DLP**.

> [!QUIZ] El asistente debe resumir los correos del usuario. ¿Qué permiso necesita sobre el buzón?
> **Lectura delegada del buzón del propio usuario**, sin acceso a otros buzones ni permiso de envío. Si redacta respuestas, que queden como **borrador** para que el usuario las revise y envíe.

## 11. Comparativas y decisiones {#decisiones}

Para repasar antes del examen, esta tabla une cada tipo de escenario con la respuesta que suele esperarse. Léela tapando la columna de la derecha y comprobando si sabes contestar.

| Si el escenario dice… | Elige… |
|---|---|
| Identificar amenazas de una app **aún en diseño** | **Threat modeling**: DFD + **STRIDE** + abuse cases |
| Qué técnicas reales **no detecta** el SOC | **ATT&CK gap analysis** |
| Patrones de ataque ligados a **CWE** para escribir pruebas | **CAPEC** |
| De una IP de C2 a otros dominios, malware y víctimas | **Diamond Model** (*pivoting*) |
| Qué ruta de ataque **mitigar primero** | **Attack tree**: el camino más barato |
| Conectar la red de una empresa adquirida | **Descubrir** activos, cuentas y conexiones de terceros primero |
| Contenido externo que altera el comportamiento del asistente | **Prompt injection** → least privilege + aprobación humana |
| Videollamada del «CFO» pidiendo una transferencia | **Out-of-band verification** + doble aprobación |
| Datos de clientes pegados en chatbots públicos | **AI acceptable use policy** + **DLP** |
| El asistente revela documentos que el usuario no puede abrir | **Permission-aware retrieval** |

## Resumen en inglés (Read it like the exam) {#resumen-en}

**Threat modeling** is a design activity: what are we working on, what can go wrong, what are we going to do about it, and did we do a good enough job? Profile **threat actors** by **motivation**, **resources** (time, money) and **capabilities** such as supply chain access and exploit creation. Determine the **attack surface** with architecture reviews, **data flow diagrams**, **trust boundaries**, code reviews, user factors, organizational change and **discovery** of assets, third-party connections, unsanctioned accounts and public digital presence. Apply **STRIDE** per element, use **CAPEC** for attack patterns, map detections to **MITRE ATT&CK** to find gaps, break the **Cyber Kill Chain** early and **pivot** with the **Diamond Model**. Write **abuse cases**, remove **antipatterns** and mitigate the cheapest path in an **attack tree** first. Model existing systems with evidence and new systems through requirements.

**AI adoption** needs governance: acceptable use policies, **explainability** for decisions that affect people and ethical oversight (NIST AI RMF, ISO/IEC 42001). Threats to the model include **prompt injection**, **insecure output handling**, **training data poisoning**, **model DoS**, **supply chain vulnerabilities**, **model theft** and **model inversion**. Attackers use AI for **deepfakes**, social engineering and **automated exploit generation**; defenders answer with **out-of-band verification**, awareness and **agile patching**. Usage risks include **overreliance**, **sensitive information disclosure** and **excessive agency**. Govern AI assistants with **least privilege**, **guardrails**, **DLP**, **disclosure of AI usage** and **human-in-the-loop** approval.

## Glosario de la semana {#glosario}

:::glossary w03

## Cobertura de objetivos {#cobertura}

| Sub-tema oficial (EN) | Dónde se explica |
|---|---|
| 1.4 Actor characteristics: Motivation (Financial, Geopolitical, Activism, Notoriety, Espionage), Resources (Time, Money), Capabilities (Supply chain access, Vulnerability creation, Knowledge, Exploit creation) | [§2](#actores) |
| 1.4 Attack patterns | [§4](#frameworks), [§4.2](#capec) |
| 1.4 Frameworks: STRIDE, CAPEC, MITRE ATT&CK | [§4.1](#stride), [§4.2](#capec), [§4.3](#attack) |
| 1.4 Frameworks: Cyber Kill Chain, Diamond Model of Intrusion Analysis, OWASP | [§4.4](#kill-chain), [§4.5](#diamond), [§4.6](#owasp) |
| 1.4 Attack surface determination: Architecture reviews, Data flows, Trust boundaries | [§3.1](#dfd) |
| 1.4 Attack surface determination: Code reviews, User factors | [§3.2](#code-user) |
| 1.4 Organizational change: Mergers, Acquisitions, Divestitures, Staffing changes | [§3.3](#cambio-organizativo) |
| 1.4 Enumeration/discovery: Internally and externally facing assets, Third-party connections, Unsanctioned assets/accounts, Cloud services discovery, Public digital presence | [§3.4](#enumeracion) |
| 1.4 Methods: Abuse cases, Antipatterns, Attack trees/graphs | [§5.1](#abuse-cases), [§5.2](#antipatterns), [§5.3](#attack-trees) |
| 1.4 Modeling applicability of threats: With / Without an existing system in place | [§1.1](#aplicabilidad) |
| 1.5 Legal and privacy implications: Potential misuse, Explainable vs. non-explainable models, Organizational policies on the use of AI, Ethical governance | [§6.1](#ia-legal) |
| 1.5 Threats to the model: Prompt injection, Insecure output handling, Training data poisoning, Model DoS, Supply chain vulnerabilities, Model theft, Model inversion | [§7](#amenazas-modelo) |
| 1.5 AI-enabled attacks: Unsecured plug-in design, Deep fake (Digital media, Interactivity), AI pipeline injections, Social engineering, Automated exploit generation | [§8](#ataques-ia) |
| 1.5 Risks of AI usage: Overreliance, Sensitive information disclosure (To / From the model), Excessive agency of the AI | [§9](#riesgos-uso) |
| 1.5 AI-enabled assistants/digital workers: Access/permissions, Guardrails, Data loss prevention (DLP), Disclosure of AI usage | [§10](#asistentes) |

## Practica {#practica}

- [Preguntas interactivas de 1.4 (threat modeling)](../evaluaciones/practica.html?obj=1.4) · [Preguntas de 1.5 (IA)](../evaluaciones/practica.html?obj=1.5)
- Labs: [Lab 01 — Threat model a payment API](../labs/lab-01-threat-model/index.html) · [Lab 13 — Governing an AI assistant rollout](../labs/lab-13-ai-security/index.html)
- [Plan de la semana](README.md)
