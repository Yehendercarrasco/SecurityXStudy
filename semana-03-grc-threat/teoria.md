# Semana 03 — Threat modeling y adopción segura de IA (Threat modeling & AI adoption challenges)

> [!KEY] Qué vas a dominar
> Cómo decide un equipo de arquitectura **qué puede salir mal** y **qué hacer al respecto**: perfilar actores, determinar la superficie de ataque, aplicar STRIDE sobre un DFD, usar ATT&CK, CAPEC, Kill Chain y Diamond Model como herramientas del defensor y priorizar con attack trees. Después, los riesgos de adoptar IA y cómo gobernar un asistente. En el examen, 1.4 llega como escenario y 1.5 como reconocimiento: identifica el riesgo y elige el control.
> **Objetivos CAS-005:** 1.4 (*Given a scenario, perform threat-modeling activities*) · 1.5 (*Summarize the information security challenges associated with artificial intelligence (AI) adoption*)

:::toc

## 0. Fundamentos previos {#fundamentos}

> [!TIP] Repaso exprés
> Si algo de esta sección te suena nuevo, repásalo en la Semana 00: [Security+ · actores, vectores e ingeniería social](../semana-00-nivelacion/teoria-security-plus.md#sp-amenazas) · [PenTest+ · el ciclo de ataque visto por el defensor](../semana-00-nivelacion/teoria-pentest-plus.md#pt-fases) · [CySA+ · IoC, inteligencia y frameworks](../semana-00-nivelacion/teoria-cysa-plus.md#cy-ioc).

| Concepto | Qué necesitas recordar |
|---|---|
| **Threat / vulnerability / risk** | Quién puede causar daño / la debilidad / probabilidad × impacto ([semana 02](../semana-02-grc/teoria.md#riesgo)) |
| **Asset** | Lo que proteges: datos, fondos, servicios, reputación |
| **TTP** | *Tactics, techniques and procedures*: qué busca el adversario y cómo lo hace |
| **Attack surface** | Los puntos por donde alguien puede interactuar con tu sistema ([semana 04](../semana-04-arch-resilient/teoria.md#attack-surface)) |
| **LLM** | *Large language model*: genera texto a partir de un prompt; no distingue instrucciones de datos |
| **RAG** | *Retrieval-augmented generation*: la app añade documentos recuperados al prompt |

> [!REMEMBER] Dos frases que ordenan la semana
> 1. Threat modeling es **diseño**: se hace antes de construir, se repite cuando el sistema cambia y termina en decisiones (controles, requisitos, riesgos aceptados), no en un informe.
> 2. En IA, **todo lo que entra al modelo y todo lo que sale de él es no confiable**; los permisos los pone la arquitectura, nunca el prompt.

## 1. Threat modeling como disciplina de diseño {#threat-modeling}

**La idea en una frase:** **threat modeling** (*modelado de amenazas*) es analizar de forma estructurada una representación del sistema para responder cuatro preguntas, popularizadas por Adam Shostack y el *Threat Modeling Manifesto*: *What are we working on? What can go wrong? What are we going to do about it? Did we do a good enough job?*

> [!ANALOGY] El jefe de bomberos revisa los planos
> Antes de construir, alguien revisa los planos: ¿por dónde se puede entrar?, ¿bastan las salidas? Mover una puerta en el plano cuesta un borrador; con el edificio construido, una obra. *Dónde se rompe:* un sistema cambia cada sprint, así que el modelo es un documento vivo.

> [!HOW] El proceso que sigue un equipo de arquitectura
> 1. **Scope and assets:** qué sistema entra y qué activos importan (fondos, datos de tarjetas, disponibilidad).
> 2. **Decompose:** dibujar el **data flow diagram (DFD)** con sus **trust boundaries** (§3.1).
> 3. **Identify threats:** STRIDE por elemento (§4.1), enriquecido con CAPEC y ATT&CK y filtrado por los **actores** relevantes (§2).
> 4. **Rank:** priorizar por riesgo, por ejemplo con un **attack tree** (§5.3).
> 5. **Respond:** mitigar, transferir, evitar o aceptar formalmente, con dueño en el [risk register](../semana-02-grc/teoria.md#risk-register).
> 6. **Validate and iterate:** convertir amenazas en requisitos y pruebas y revisar el modelo con cada cambio relevante.

> [!WHY] ¿Por qué en diseño?
> Porque muchos fallos graves son de **diseño** (una autorización que nadie previó, una frontera que nadie dibujó): un escáner no los ve porque son decisiones, y corregirlos antes de construir es mucho más barato (*shift left*).

> [!EXAM] Cómo lo verás en inglés
> - *"...during the **design phase**, identify potential threats"* → **threat modeling** (no un pentest: aún no hay nada que probar).
> - Colocaciones: *conduct a threat model*, *decompose the application*, *rank threats*, *derive security requirements*.
> - **Pista:** *"before development begins"*, *"architecture review"* → threat modeling; *"validate exploitability in production"* → penetration test.

> [!TRAP] Distractor típico
> «Un vulnerability scan es un threat model»: el escáner busca fallos conocidos en lo que existe; el modelo razona sobre lo que *podría* salir mal, incluido lo que aún no existe.

### 1.1 Aplicabilidad: con un sistema existente o sin él {#aplicabilidad}

El objetivo pide modelar la **aplicabilidad de las amenazas a la organización y al entorno**: importan las amenazas que encajan con *tus* activos, *tu* tecnología y *tus* adversarios, y el método cambia según el sistema exista o no.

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

**La idea en una frase:** el examen describe al adversario por su **motivation**, sus **resources** (*time, money*) y sus **capabilities** (*supply chain access, vulnerability creation, knowledge, exploit creation*); ese perfil decide qué amenazas son plausibles y qué controles van primero.

> [!ANALOGY] El ratero, la banda y el espía
> Una joyería no se protege igual del ratero que prueba puertas abiertas, de la banda que estudia el local durante semanas o del espía que soborna al proveedor de alarmas: la cerradura que frena al primero no inquieta al tercero. *Dónde se rompe:* en Internet los tres te encuentran a la vez y casi sin coste, así que la higiene básica es obligatoria frente a todos.

| Motivation | Qué busca | Qué sube en el threat model |
|---|---|---|
| **Financial** (crimen organizado, ransomware) | Rescate, fraude, datos vendibles | Backups inmutables, MFA, detección de cifrado y exfiltración |
| **Geopolitical** (estado-nación) | Disrupción o ventaja estratégica | Resiliencia, segmentación IT/OT, continuidad |
| **Activism** (hacktivismo) | Visibilidad para una causa: DDoS, defacement | Protección DDoS, integridad de la web pública |
| **Notoriety** | Fama y reconocimiento | Superficie expuesta y fallos conocidos: parcheo y hardening |
| **Espionage** (estado, competidor) | Robo sigiloso y prolongado de información | Detección de persistencia, acceso privilegiado, monitorización de salida |

> [!HOW] Cómo se usa el perfil
> 1. **Motivation → objetivo:** qué activo querría ese actor.
> 2. **Resources → persistencia:** quien tiene **time** espera meses dentro (*dwell time* largo); quien tiene **money** compra exploits, infraestructura o personas. Más recursos = asume que pasará la primera capa y **sube el peso de la detección**.
> 3. **Capabilities → amenazas plausibles:**
>    - **Supply chain access:** comprometer a un proveedor para llegar a sus clientes (SolarWinds). Control: integridad de actualizaciones, firma de código, SBOM.
>    - **Vulnerability creation:** *introducir* debilidades en proyectos de los que dependes, por ejemplo ganándose durante años la confianza de un proyecto open source (xz-utils, 2024). Control: revisión de dependencias críticas, *package monitoring*.
>    - **Knowledge:** conocer tu tecnología o tu negocio (protocolos OT, procesos internos, un insider).
>    - **Exploit creation:** desarrollar exploits propios, incluidos **zero-days**: parchear no basta; defensa en profundidad y detección por comportamiento.

Tipos de actor: **nation-state / APT** (*advanced persistent threat*), **organized crime**, **hacktivist**, **insider**, **competitor** y el *unskilled attacker*.

> [!EXAM] Cómo lo verás en inglés
> - *"...a **well-funded** group able to develop **zero-day exploits**"* → nation-state/APT: detección, segmentación, *assume breach*.
> - *"...motivated by **political or social causes**"* → **activism**; *"...seeking **recognition**"* → **notoriety**; *"...stealing **intellectual property** over months"* → **espionage**.
> - **Pista:** *"compromised a software vendor's update server"* → **supply chain access**.

> [!TRAP] Distractor típico
> Confundir *activism* (importa la causa) con *notoriety* (importa el atacante), o creer que a un actor que crea sus propios exploits se le frena «parcheando más rápido».

> [!QUIZ] Un grupo estatal ataca tu sector comprometiendo a proveedores de software. ¿Qué sube en tu threat model?
> La **supply chain**: integridad de las actualizaciones, firma de código, SBOM, mínimo privilegio del software de terceros y detección de su comportamiento anómalo.

## 3. Attack surface determination {#superficie}

**La idea en una frase:** antes de buscar amenazas tienes que saber **qué existe y por dónde se toca**: componentes, flujos, fronteras, código, personas, cambios organizativos y lo que Internet ve de ti.

### 3.1 Architecture reviews, data flows y trust boundaries {#dfd}

Una **architecture review** recorre componentes, dependencias y despliegue en busca de decisiones arriesgadas. Su producto central es el **DFD**: **external entity** (lo que no controlas), **process**, **data store**, **data flow** y **trust boundary** (donde cambia el nivel de confianza).

> [!ANALOGY] Los controles de un aeropuerto
> Pasar de la calle a la zona de embarque exige control de identidad y equipaje; pasar de una puerta de embarque a otra, no. Las **trust boundaries** son esos controles: Internet → DMZ, tu servicio → el de un tercero, usuario → administrador. *Dónde se rompe:* en software la frontera es lógica y hay que dibujarla, o nadie la defiende.

> [!HOW] Cómo se construye y se usa
> 1. Dibuja los elementos de un caso de uso real («pagar un pedido»).
> 2. Marca las **trust boundaries**: cambio de red, de privilegio, de dueño o de tecnología (app → modelo de IA).
> 3. Cada flujo que **cruza** una frontera es prioritario: ahí van autenticación, autorización, validación de entrada y cifrado.
> 4. Etiqueta los datos de cada flujo (tarjetas, PII, credenciales): eso define el impacto.

![DFD de una payment API con tres trust boundaries y la tabla STRIDE per element](../shared/img/w03-dfd-stride.svg)

> [!WHY] ¿Por qué tanto foco en las fronteras?
> Porque casi todos los ataques consisten en que un lado confíe en algo del otro que no debería: una entrada sin validar, un token sin verificar, una llamada interna que «como viene de dentro» no se autentica.

### 3.2 Code reviews y user factors {#code-user}

- **Code reviews:** revisar (a mano y con SAST) los componentes que cruzan fronteras descubre superficie que el diagrama esconde: endpoints olvidados, rutas de depuración, secretos en el código.
- **User factors:** las personas también son superficie: privilegios, formación, presión de tiempo, hábitos (reutilizar contraseñas, aceptar avisos de MFA sin mirar) y canales. Un control que la gente esquiva para trabajar no es un control.

### 3.3 Organizational change: mergers, acquisitions, divestitures y staffing {#cambio-organizativo}

| Cambio | Qué aparece en la superficie | Qué hace el arquitecto |
|---|---|---|
| **Merger / acquisition** | Redes, tenants, cuentas e integraciones desconocidas | *Due diligence*; descubrir activos y cuentas **antes** de conectar; trusts mínimos y por fases |
| **Divestiture** | Servicios compartidos, accesos cruzados, datos que se van | Separar dependencias, revocar accesos, rotar secretos compartidos |
| **Staffing changes** | Despidos, salida de administradores, contratistas nuevos | Offboarding inmediato, revisar cuentas privilegiadas y de servicio, vigilar el riesgo interno |

**Pista:** *"...the company will connect the acquired network next month"* → primero **enumerar y evaluar** (activos, cuentas, conexiones y [riesgo de terceros](../semana-02-grc/teoria.md#terceros)); después, conectar lo mínimo.

### 3.4 Enumeration/discovery {#enumeracion}

No puedes modelar lo que no sabes que existe:

1. **Internally and externally facing assets:** CMDB cruzada con datos de red y lo que Internet ve de ti (**EASM**, *external attack surface management*).
2. **Third-party connections:** VPNs de proveedores, APIs de socios, soporte remoto, apps SaaS con permisos OAuth.
3. **Unsanctioned assets/accounts:** servidores «de prueba», SaaS no aprobado, cuentas huérfanas de exempleados (*shadow IT*).
4. **Cloud services discovery:** suscripciones desconocidas, recursos públicos, apps descubiertas por el CASB.
5. **Public digital presence:** subdominios (visibles en *certificate transparency*), repositorios públicos y datos de empleados: lo que mira el atacante en su reconocimiento.

> [!EXAM] Cómo lo verás en inglés
> - *"...identify **unsanctioned** SaaS applications"* → *discovery* del CASB; *"...accounts of **former employees**"* → *orphaned accounts*.
> - *"...what the organization **exposes to the internet**"* → EASM. **Pista:** *"FIRST, before connecting the networks"* → *discovery/enumeration*.

## 4. Frameworks: herramientas del defensor {#frameworks}

Un **attack pattern** es la descripción abstracta y repetible de **cómo** se aprovecha una clase de debilidad (por ejemplo, «hacer que el sistema interprete datos como comandos»). Cada framework organiza ese conocimiento para una pregunta distinta: STRIDE (¿qué propiedad puede violarse?), CAPEC (¿qué patrones hay contra esta debilidad?), ATT&CK (¿qué hacen los adversarios reales?), Kill Chain (¿en qué fase está la intrusión?), Diamond Model (¿quién, con qué, desde dónde, contra quién?) y OWASP (¿qué riesgos críticos tiene esta aplicación?).

### 4.1 STRIDE {#stride}

**La idea en una frase:** **STRIDE** (creado en Microsoft) nombra seis categorías de amenaza, cada una la **negación de una propiedad de seguridad**; aplicado a cada elemento del DFD, convierte «¿qué podría salir mal?» en una lista concreta y defendible.

| Letra | Amenaza | Propiedad violada | Control típico |
|---|---|---|---|
| **S** | Spoofing (suplantar identidad) | Authentication | MFA, mTLS, validación estricta de tokens |
| **T** | Tampering (modificar datos) | Integrity | Firma o HMAC, TLS, mínimo privilegio de escritura |
| **R** | Repudiation (negar una acción) | Non-repudiation | Audit log a prueba de manipulación, con identidad y hora |
| **I** | Information disclosure | Confidentiality | Cifrado, minimización, control de acceso, *tokenization* |
| **D** | Denial of service | Availability | Rate limiting, cuotas, autoescalado, CDN |
| **E** | Elevation of privilege | Authorization | Autorización en el servidor por función y por objeto |

> [!ANALOGY] La checklist del piloto
> El piloto no repasa el avión «a ojo»: recorre una checklist por sistema. STRIDE es esa checklist, y **STRIDE per element** dice qué preguntas tocan a cada pieza (a un data flow no le preguntas si puede «repudiar»). *Dónde se rompe:* STRIDE te obliga a preguntar, pero las respuestas salen de conocer el sistema.

> [!HOW] STRIDE per element, paso a paso
> 1. Aplica a cada elemento solo sus categorías: **external entity** → S, R; **process** → las seis; **data store** → T, I, D (y R si es un log); **data flow** → T, I, D.
> 2. Empieza por los elementos que **cruzan trust boundaries**.
> 3. Redacta cada amenaza como «actor + acción + activo + impacto» y asígnale un control o una decisión de riesgo con dueño y caso de prueba.

> [!EXAM] Cómo lo verás en inglés
> - *"...**impersonates** the payment service"* → **S**; *"...**modifies** the amount"* → **T**; *"...users **deny** performing the transaction"* → **R**; *"...a **verbose error** reveals the schema"* → **I**; *"...a standard user **gains admin rights**"* → **E**.
> - **Pista:** en *"Which STRIDE category BEST describes...?"* busca la **propiedad violada**.

> [!TRAP] Distractores típicos
> - **Tampering vs Spoofing:** cambiar un dato es T; hacerse pasar por alguien es S, aunque se manipule una cabecera para lograrlo.
> - **Repudiation vs Information disclosure:** no poder *probar* quién hizo algo es R, no una fuga.

> [!QUIZ] El servicio de pagos no registra qué operador aprueba cada reembolso. ¿Qué categoría STRIDE y qué control?
> **Repudiation**. Control: cuentas individuales y **audit logging** con identidad, hora fiable y almacenamiento a prueba de manipulación (*append-only*/WORM), fuera del alcance de quien opera.

### 4.2 Attack patterns y CAPEC {#capec}

**CAPEC** (*Common Attack Pattern Enumeration and Classification*, de MITRE) cataloga **attack patterns**: cada entrada describe el patrón, sus prerrequisitos, las debilidades que aprovecha (enlazadas con **CWE**) y sus mitigaciones. Es el diccionario del equipo de desarrollo para escribir **abuse cases** y pruebas antes de que exista el código.

> [!TIP] CAPEC vs ATT&CK en una línea
> **CAPEC** = cómo se ataca una **aplicación o una debilidad** (diseño, enlazado con CWE). **ATT&CK** = qué hacen los adversarios **dentro de una empresa** según incidentes reales (operación y detección).

### 4.3 MITRE ATT&CK {#attack}

**La idea en una frase:** **MITRE ATT&CK** (*Adversarial Tactics, Techniques, and Common Knowledge*) es una base de conocimiento construida con incidentes reales que organiza el comportamiento adversario en **tactics** (el objetivo, el *porqué*), **techniques** y **sub-techniques** (el *cómo*) y **procedures** (cómo lo hacen grupos y herramientas concretos).

> [!ANALOGY] El libro de jugadas del rival
> Un entrenador estudia las jugadas reales del rival y comprueba si su defensa responde a cada una: ATT&CK es el libro y el **gap analysis**, la comprobación. *Dónde se rompe:* ATT&CK registra lo observado, no todo lo posible.

> [!HOW] ATT&CK como herramienta del defensor
> 1. **Selecciona** los grupos y técnicas relevantes para tu sector (§2).
> 2. **Mapea** tus detecciones a técnicas; el *ATT&CK Navigator* lo pinta como mapa de calor.
> 3. **Compara:** lo relevante sin detección es tu **detection gap** (a menudo falta la fuente de datos, no la regla).
> 4. **Prioriza** y valida con *adversary emulation* o *purple teaming*. Hay matrices **Enterprise**, **Mobile** e **ICS**.

> [!EXAM] Cómo lo verás en inglés
> - *"...determine which **adversary techniques** the SOC **cannot detect**"* → **ATT&CK gap analysis**.
> - Colocaciones: *map detections to ATT&CK*, *coverage heat map*, *emulate an adversary*, *a common language for TTPs*.

> [!TRAP] Distractor típico
> «ATT&CK es una lista de vulnerabilidades»: describe **comportamientos**; las vulnerabilidades están en CVE y las debilidades en CWE. Repasa también la [Pyramid of Pain](../semana-12-ops-hunting-ir/teoria.md#ioa-ttp).

### 4.4 Cyber Kill Chain: romper la cadena {#kill-chain}

**La idea en una frase:** la **Cyber Kill Chain** de Lockheed Martin describe una intrusión en siete fases secuenciales (**Reconnaissance, Weaponization, Delivery, Exploitation, Installation, Command and Control, Actions on Objectives**); como el atacante necesita completarlas todas, **cortar cualquier eslabón detiene el ataque**, y cuanto antes, más barato.

![Cyber Kill Chain junto a las tácticas de ATT&CK y el control que rompe cada eslabón](../shared/img/w03-kill-chain-attack.svg)

> [!ANALOGY] La fila de fichas de dominó
> Si retiras una ficha, las siguientes no caen. *Dónde se rompe:* un atacante real no avanza en línea recta (reconoce dentro, escala, se mueve lateralmente); por eso ATT&CK modela tácticas sin orden fijo.

> [!HOW] Romper la cadena en la práctica
> 1. Ubica cada indicio del escenario en una fase.
> 2. Elige las acciones del defensor (*courses of action*): **detect, deny, disrupt, degrade, deceive** y *destroy*.
> 3. Rompe pronto, pero **asume brecha**: un C2 bloqueado con *egress filtering* deja sin órdenes a un malware ya instalado.

> [!EXAM] Cómo lo verás en inglés
> - *"A phishing email reached the user"* → **Delivery**; *"...the macro **executed**"* → **Exploitation**; *"...a scheduled task for **persistence**"* → **Installation**; *"...**beaconing** to an external domain"* → **C2**.
> - *"...blocking newly registered domains would **disrupt** which phase?"* → **Command and Control**.

> [!TRAP] Distractor típico
> **Weaponization** ocurre en la infraestructura del atacante: el defensor no la ve; solo puede anticiparla con threat intel.

### 4.5 Diamond Model of Intrusion Analysis {#diamond}

**La idea en una frase:** el **Diamond Model** describe cada evento de intrusión con cuatro vértices conectados: **Adversary**, **Capability**, **Infrastructure** y **Victim**; si conoces uno, las aristas te dicen dónde buscar los demás: eso es **pivoting**.

![Diamond Model: cuatro vértices, ejes sociopolítico y tecnológico, y un ejemplo de pivoting](../shared/img/w03-diamond-model.svg)

> [!ANALOGY] El tablero del detective
> Sospechoso, arma, coche y víctima unidos con hilo rojo: el coche (infraestructura) lleva a otros delitos y a otras víctimas. *Dónde se rompe:* el atacante cambia de «coche» (dominio, IP) con facilidad; capacidad y adversario son más estables.

> [!HOW] Cómo se pivota
> 1. Parte del dato que tienes, por ejemplo la **victim** (un correo recibido por finanzas).
> 2. **Victim → Infrastructure** (dominio e IP del remitente) → **Infrastructure** (otros dominios en esa IP).
> 3. **Infrastructure → Capability** (el malware alojado allí) → **Adversary** (grupo atribuido y motivación, que alimenta el perfil de §2).
> 4. Los eventos se encadenan en **activity threads** y se agrupan en **activity groups**; cada uno lleva **meta-features** (timestamp, phase, result, direction, methodology, resources).

> [!EXAM] Cómo lo verás en inglés
> - *"...used the C2 IP address to discover additional domains"* → **pivoting** desde **infrastructure**.
> - El eje **socio-political** (adversario-víctima) explica *por qué* esa víctima; el **technology** (infraestructura-capacidad), *cómo* llega el ataque.

> [!QUIZ] ¿Qué framework eliges para (a) diseñar una app nueva, (b) medir la cobertura del SOC, (c) explicar dónde se cortó un ataque y (d) relacionar indicios de dos incidentes?
> (a) **STRIDE** (con CAPEC); (b) **ATT&CK**; (c) **Cyber Kill Chain**; (d) **Diamond Model**.

### 4.6 OWASP {#owasp}

**OWASP** (hoy *Open Worldwide Application Security Project*; el temario usa el nombre anterior, *Open Web Application Security Project*) publica las referencias de seguridad de aplicaciones: el **OWASP Top 10** (riesgos web como *broken access control* o *injection*), el **API Security Top 10** (por ejemplo, [BOLA](../semana-06-arch-cloud-zt/teoria.md#api-security)), el **Top 10 for LLM Applications** (§7), el **ASVS** (requisitos verificables) y la herramienta **Threat Dragon**.

**Pista:** *"...the most critical **web application** security risks"* → **OWASP Top 10**; *"...**verifiable** security requirements"* → **ASVS**.

## 5. Métodos: abuse cases, antipatterns y attack trees {#metodos}

### 5.1 Abuse cases {#abuse-cases}

Un **use case** describe lo que el sistema debe permitir; un **abuse case** (*misuse case*) describe cómo alguien **intentaría usarlo para causar daño**, y de él salen requisitos y pruebas: «Como estafador, quiero pedir reembolsos de pagos ajenos; el sistema debe comprobar que el pago pertenece a la cuenta y exigir doble aprobación por encima de un umbral».

### 5.2 Antipatterns {#antipatterns}

Un **antipattern** es una solución habitual que **parece** razonable pero crea riesgo de forma sistemática; detectarlo en una architecture review elimina clases enteras de amenazas.

| Antipattern | Por qué es peligroso | Patrón correcto |
|---|---|---|
| Confiar en la red interna («si viene de dentro, es legítimo») | Un punto comprometido alcanza todo | Autenticar y autorizar cada llamada (mTLS, tokens) |
| Validar solo en el cliente | El atacante controla el cliente | Validar y autorizar en el servidor |
| Cuentas compartidas o de servicio con privilegios de admin | Sin trazabilidad, máximo radio de impacto | Identidades individuales, least privilege, PAM |
| *Fail open* en la autorización | Un error concede acceso | *Fail secure*: denegar por defecto |

### 5.3 Attack trees y attack graphs: priorizar {#attack-trees}

**La idea en una frase:** un **attack tree** pone el objetivo del atacante en la raíz y lo descompone con nodos **OR** (basta una rama) y **AND** (hacen falta todas); al dar un valor a cada hoja (coste, dificultad, probabilidad), el árbol revela **el camino más barato para el atacante**, que es el que cortas primero.

![Attack tree con nodos AND/OR: el camino más barato marca la prioridad](../shared/img/w03-attack-tree.svg)

> [!ANALOGY] Las rutas hasta la caja fuerte
> El ladrón entra por la puerta, la ventana **o** el tejado (OR: le basta una), pero por la puerta necesita la llave **y** el código de la alarma (AND). Quitar una pieza de un AND cierra esa ruta; en un OR hay que cerrar todas. *Dónde se rompe:* los valores son estimaciones: el árbol prioriza, no predice.

> [!HOW] Cómo se calcula la prioridad
> 1. Raíz = objetivo; hojas = pasos concretos con un valor (coste o dificultad para el atacante).
> 2. Propaga hacia arriba: **OR → el mínimo** de sus hijos (elige lo fácil); **AND → la suma** (lo necesita todo).
> 3. El valor de la raíz marca el **camino crítico**: tu primera prioridad.
> 4. Aplica el control y **recalcula**: el atacante se desplaza a la siguiente rama más barata.

Un **attack graph** aplica la idea a un entorno real: nodos = estados (equipo comprometido, credencial obtenida), aristas = pasos posibles según inventario, vulnerabilidades y permisos. Las herramientas de *attack path management* lo generan y muestran los caminos hacia las *crown jewels* (por ejemplo, hasta *Domain Admin*).

> [!EXAM] Cómo lo verás en inglés
> - *"Which **attack path** should be mitigated FIRST?"* → el de **menor coste o mayor probabilidad** para el atacante.
> - *"...visualize how an attacker could **chain** weaknesses across hosts"* → **attack graph**. Colocaciones: *root node, leaf node, AND/OR node, cheapest path*.

> [!TRAP] Distractor típico
> Priorizar la hoja más llamativa (el zero-day caro) en vez del camino barato (credenciales reutilizadas sin MFA): el árbol existe para combatir ese sesgo.

> [!QUIZ] La raíz es un OR con tres ramas de coste 1, 3 y 5. Un control sube la primera a 6. ¿Cuál es ahora la prioridad?
> La rama de coste **3**, el mínimo de (6, 3, 5): por eso se recalcula tras cada control.

## 6. Gobernar la adopción de IA: legal, privacidad y ética {#ia-gobierno}

**La idea en una frase:** adoptar IA es incorporar un componente que **decide o redacta con datos de la empresa** de forma probabilística, y se gobierna como cualquier otro riesgo: política, inventario, responsables y controles.

> [!ANALOGY] Un becario brillante sin criterio
> Escribe rapidísimo, ha leído de todo, a veces se inventa cosas con total seguridad y obedece a cualquiera que le hable con autoridad, incluso a un desconocido que le deja una nota. No le das las llaves de la caja y revisas lo que envía a los clientes. *Dónde se rompe:* el becario responde ante RR. HH.; el modelo no: la responsabilidad sigue siendo de la organización.

### 6.1 Legal and privacy implications {#ia-legal}

- **Potential misuse:** usos no previstos o dañinos de un sistema propio (contenido engañoso, vigilancia de empleados, decisiones sin base legal); la política define los usos prohibidos y quién aprueba los nuevos.
- **Explainable vs non-explainable models:** un modelo **explicable** (reglas, árboles de decisión o técnicas que atribuyen la decisión a sus variables) permite justificarla ante un cliente o un auditor; uno **no explicable** (*black box*, como una red neuronal profunda) puede ser más preciso, pero no dice por qué. Si la decisión afecta a derechos de personas (crédito, empleo, seguros), la normativa de [privacidad](../semana-02-grc/teoria.md#privacidad) puede exigir explicación y revisión humana.
- **Organizational policies on the use of AI:** *AI acceptable use policy* con herramientas aprobadas, datos permitidos, usos prohibidos y revisión humana, respaldada por contratos con el proveedor (retención, no entrenar con tus datos) y un **inventario de sistemas de IA**.
- **Ethical governance:** un comité que evalúa sesgo, equidad, transparencia y seguridad antes de aprobar un caso de uso y después. Referencias: **NIST AI RMF** (*Govern, Map, Measure, Manage*) e **ISO/IEC 42001** (sistema de gestión de la IA certificable); leyes como el *AI Act* de la UE clasifican los usos por nivel de riesgo.

> [!EXAM] Cómo lo verás en inglés
> - *"...regulators require the bank to explain why a loan was denied"* → **explainable model** + *human review*.
> - *"...employees paste customer data into public chatbots"* → **AI acceptable use policy** + DLP/CASB; *"...oversight and accountability for AI"* → **AI governance**.

> [!TRAP] Distractor típico
> «Prohibir todas las herramientas de IA» empuja el uso a la sombra (*shadow AI*); el examen premia **habilitar con gobierno**.

## 7. Threats to the model {#amenazas-modelo}

**La idea en una frase:** una aplicación con LLM tiene amenazas en cada capa (entrada, modelo, herramientas, salida y datos); la lista del examen coincide en gran parte con la primera edición del **OWASP Top 10 for LLM Applications** (la edición más reciente reorganiza y renombra algunas categorías, como *improper output handling* o *data and model poisoning*).

![Arquitectura de referencia de una aplicación con LLM y sus capas de control](../shared/img/w03-llm-capas-control.svg)

> [!WHY] El problema de fondo
> Un LLM recibe instrucciones y datos **por el mismo canal**: el texto del usuario, el de un documento recuperado y las instrucciones del desarrollador acaban en el mismo contexto, sin una frontera fiable entre «órdenes» y «contenido». No hay filtro perfecto: el diseño asume que el modelo **puede ser manipulado** y limita lo que eso provoca.

| Amenaza | Qué riesgo representa | Cómo se reconoce | Controles |
|---|---|---|---|
| **Prompt injection** | Entrada que altera el comportamiento del modelo: **directa** (del usuario) o **indirecta** (oculta en un correo, web o documento que procesa) | Se aparta de su política, revela su configuración o intenta acciones que nadie pidió | Contenido externo = **no confiable**; **privilege separation** (nunca más permisos que el usuario); clasificadores; aprobación humana |
| **Insecure output handling** | Otro componente confía en la salida: la muestra como HTML, la ejecuta o la mete en una consulta | Scripts en el navegador, comandos construidos con texto del modelo | Esquema, *output encoding*, consultas parametrizadas, *allowlist* de acciones |
| **Training data poisoning** | Datos manipulados en entrenamiento, *fine-tuning* o base de conocimiento implantan sesgos o comportamientos ocultos | Respuestas erróneas de forma consistente sobre un tema | **Data provenance**, fuentes verificadas, integridad y versionado, *red teaming* |
| **Model denial of service** | Peticiones que consumen recursos desproporcionados: caída o factura disparada (*denial of wallet*) | Picos de latencia, tokens o coste por usuario | **Rate limiting**, cuotas de tokens, límites de tamaño, alertas de coste |
| **Supply chain vulnerabilities** | Modelos, datasets o plug-ins de terceros comprometidos; algunos formatos de modelo ejecutan código al cargarse | Origen desconocido, versiones sin fijar | Firma o hash, formatos solo de pesos (*safetensors*), escaneo, **AI-BOM** |
| **Model theft** | Robo de los pesos o réplica mediante consultas masivas (*model extraction*) | Consultas sistemáticas desde pocos clientes | Cifrado y acceso a los pesos, rate limiting, monitorización, *watermarking* |
| **Model inversion** | Reconstruir datos sensibles del entrenamiento a partir de las salidas | Consultas dirigidas sobre personas concretas | Anonimizar antes de entrenar, **differential privacy**, no devolver puntuaciones detalladas |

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

**La idea en una frase:** la IA también potencia al atacante: ingeniería social más creíble y a escala, medios falsos, exploits más rápidos y caminos nuevos a través de plug-ins y pipelines; la defensa se apoya en **verificar por otro canal**, **concienciar** y **parchear con agilidad**.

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
> 1. Toda petición de pago, cambio de cuenta bancaria o acceso urgente se verifica por un **canal distinto**, con un contacto del **directorio de confianza**.
> 2. Por encima de un umbral aprueban **dos personas** (*dual authorization*).
> 3. La urgencia y el secreto son **señales de alarma**, no motivo para saltarse el proceso.

> [!EXAM] Cómo lo verás en inglés
> - *"...a **video call** with the CFO requesting an urgent wire transfer"* → **out-of-band verification**; *"...the time to **weaponize** vulnerabilities is shrinking"* → **agile patching**; *"...the plug-in executes **any query** the model generates"* → **unsecured plug-in design**.

> [!TRAP] Distractor típico
> «Comprar una herramienta que detecte deepfakes» como respuesta BEST: la detección no es fiable; el control robusto es el **proceso de verificación**.

## 9. Risks of AI usage {#riesgos-uso}

Aunque nadie te ataque, **usar** IA tiene riesgos propios:

- **Overreliance:** aceptar la salida sin verificarla. Los modelos **alucinan** (*hallucinations*: respuestas falsas con apariencia segura) y las personas se fían de la máquina (*automation bias*). Controles: revisión humana proporcional al impacto, **fuentes citadas** (*grounding*), SAST del código generado.
- **Sensitive information disclosure to the model:** empleados que pegan código, PII o contratos en un servicio que puede retenerlos o entrenar con ellos. Controles: herramientas **aprobadas** con contrato, **DLP** y CASB sobre los prompts.
- **Sensitive information disclosure from the model:** el modelo revela datos del entrenamiento, su configuración o, lo más frecuente en empresas, documentos de RAG que el usuario **no puede abrir**. Controles: **permission-aware retrieval** (recuperar con la identidad del usuario), indexar lo mínimo, DLP en la salida.
- **Excessive agency:** el modelo puede **hacer** demasiado: demasiadas funciones, demasiados permisos (acceso a todos los buzones) o demasiada autonomía (actúa sin confirmación). Controles: **least privilege**, quitar herramientas innecesarias, **human-in-the-loop** para acciones de impacto, registro de cada acción.

> [!EXAM] Cómo lo verás en inglés
> - *"...developers **commit AI-generated code** without review"* → **overreliance**; *"...answered with **HR documents** the user cannot access"* → **disclosure from the model**; *"...the agent **deleted** records autonomously"* → **excessive agency**.

> [!QUIZ] ¿Qué diferencia hay entre excessive agency e insecure output handling?
> **Excessive agency** = lo que el modelo **puede hacer** (permisos, funciones, autonomía). **Insecure output handling** = **otro sistema confía** en lo que el modelo produce sin validarlo. Least privilege limita la primera; validar y codificar la salida, la segunda.

## 10. AI-enabled assistants y digital workers {#asistentes}

**La idea en una frase:** un asistente o **digital worker** (un agente que lee, decide y actúa en sistemas de la empresa) es **una identidad más con permisos**, y se gobierna con **access/permissions**, **guardrails**, **DLP**, **disclosure of AI usage** y supervisión humana.

> [!HOW] Desplegar un asistente con acceso a tickets, correo y base de conocimiento
> 1. **Caso de uso aprobado:** qué tareas, con qué datos y qué acciones; lo demás queda fuera.
> 2. **Access/permissions:** identidad propia y, siempre que se pueda, **permisos delegados** (actúa con los permisos del usuario que lo invoca, no con una cuenta de servicio que lo ve todo); scopes mínimos.
> 3. **Guardrails:** políticas técnicas en la entrada (temas, inyección, tamaño), en las herramientas (*allowlist*, parámetros, aprobación) y en la salida (validación, filtros, citas).
> 4. **DLP:** inspeccionar prompts y contexto antes de enviarlos al proveedor, y las respuestas antes de mostrarlas ([semana 04](../semana-04-arch-resilient/teoria.md#dlp)).
> 5. **Disclosure of AI usage:** informar de que se interactúa con IA o de que un contenido se generó con ella.
> 6. **Human-in-the-loop y monitorización:** aprobación para acciones de impacto (enviar fuera, borrar, pagar) y registro de prompts, herramientas y salidas.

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
