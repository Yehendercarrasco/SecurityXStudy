# Semana 12 — Threat hunting, inteligencia de amenazas y análisis para la respuesta a incidentes (Threat hunting, threat intelligence & incident response analysis)

> [!KEY] Qué vas a dominar
> Esta semana tiene dos mitades. En la primera aprendes a **cazar** en vez de esperar alertas: de dónde sale la inteligencia sobre amenazas, cuánto puedes fiarte de ella, cómo se comparte (**STIX/TAXII**, **TLP**) y cómo se convierte en detección con reglas (**Sigma, YARA, RITA, Snort**). En la segunda analizas un incidente que ya está abierto: malware, memoria, disco, red, host, metadatos, hardware, línea de tiempo y causa raíz, siempre dentro del ciclo de **NIST SP 800-61**. El examen lo plantea como escenarios donde tienes que elegir la acción **FIRST** o **BEST** sin destruir evidencia y sin alertar al atacante.
> **Objetivos CAS-005:** 4.3 (Given a scenario, apply threat-hunting and threat intelligence concepts) · 4.4 (Given a scenario, analyze data and artifacts in support of incident response activities)

:::toc

## 0. Fundamentos previos {#fundamentos}

> [!TIP] Repaso exprés
> Si algo de esta sección te suena nuevo, repásalo en la Semana 00: [CySA+ · IoC, inteligencia y frameworks](../semana-00-nivelacion/teoria-cysa-plus.md#cy-ioc) · [CySA+ · threat hunting](../semana-00-nivelacion/teoria-cysa-plus.md#cy-hunting) · [CySA+ · análisis de malware](../semana-00-nivelacion/teoria-cysa-plus.md#cy-malware) · [CySA+ · respuesta a incidentes](../semana-00-nivelacion/teoria-cysa-plus.md#cy-ir) · [PenTest+ · purple teaming](../semana-00-nivelacion/teoria-pentest-plus.md#pt-purple).

Antes de cazar conviene tener claro el vocabulario básico. Son cinco ideas, y todo lo que viene después se apoya en ellas.

- **De event a alert y de alert a incident.** Un **event** es cualquier suceso observable, como un inicio de sesión o un proceso que arranca. Una **alert** es un evento que una regla considera sospechoso. Un **incident** es algo que compromete, o amenaza de forma inminente, la confidencialidad, la integridad o la disponibilidad. Quien decide qué alerta se convierte en incidente es el **triage**, la clasificación inicial que hace un analista.
- **False negative.** Es un ataque real que no generó ninguna alerta. Es justo lo que busca el hunting, porque ninguna alerta te avisará de él.
- **IoC frente a IoA.** Un **indicator of compromise** es un rastro de una intrusión que ya ocurrió: un hash, la IP de un servidor de mando y control (C2) o un dominio. Un **indicator of attack** describe un comportamiento, sea cual sea la herramienta con la que se ejecute.
- **TTPs.** Una **tactic** es el objetivo del atacante (por ejemplo, *persistence*). Una **technique** es cómo lo consigue (*Registry Run Keys*, `T1547.001`). Una **procedure** es la implementación concreta que usa un grupo determinado. **MITRE ATT&CK** es el catálogo público que las ordena.
- **Niveles de inteligencia.** La inteligencia **strategic** informa a la dirección, la **operational** describe campañas y actores, y la **tactical** entrega IoCs y firmas. Todas salen del mismo ciclo: *requirements → collection → processing → analysis → dissemination → feedback*.

> [!NOTE] ATT&CK cambia: aprende la lógica, no el número
> En ATT&CK v20 (octubre de 2026), Enterprise tiene 15 tácticas: `TA0005`, antes **Defense Evasion**, se llama **Stealth**, y la nueva **Defense Impairment** (`TA0112`) agrupa las técnicas que desactivan defensas. El temario (2024) aún dice *defensive evasion*.

## 1. Threat hunting: buscar lo que tus alertas no ven {#threat-hunting}

Imagina que un atacante entra en tu red con una contraseña robada y trabaja durante semanas usando solo herramientas del propio sistema operativo. No salta ningún antivirus y ninguna regla del SIEM se dispara, porque todo lo que hace parece administración normal. Si tu defensa consiste en esperar a que suene una alarma, ese atacante puede quedarse indefinidamente. El **threat hunting** nace de ahí.

**La idea en una frase:** el **threat hunting** es la búsqueda **proactiva**, guiada por una **hipótesis**, de adversarios que ya están dentro y que tus controles no detectaron. Parte de la mentalidad **assume breach**: das por hecho que alguien ya entró y vas a buscarlo.

> [!ANALOGY] El vigilante y el detective
> Las alarmas (SIEM, EDR, IDS) funcionan como un vigilante que reacciona cuando alguien rompe un cristal conocido. El **hunter** es el detective que no espera: piensa "si yo hubiera entrado por el garaje, ¿qué huellas dejaría?" y va a buscarlas. Si encuentra al ladrón, abre un incidente. Si descubre que el garaje no tiene sensor, instala uno.
> *Dónde se rompe:* el detective sabe que hubo un crimen y el hunter no. Un hunt sin hallazgos **no** es un fracaso: confirma que esa actividad no está ocurriendo y deja visibilidad o reglas nuevas.

La realidad detrás de la analogía es mucho menos cinematográfica. Un hunt es una sesión de consultas sobre datos que ya tienes almacenados (logs en el SIEM, telemetría del EDR, tráfico registrado por Zeek) en la que el analista va refinando preguntas hasta confirmar o descartar una sospecha concreta.

> [!HOW] El *Threat Hunting Loop* (Sqrrl)
> El ciclo tiene cuatro pasos y se repite, porque cada vuelta deja algo nuevo.
>
> 1. **Create a hypothesis** comprobable, a partir de inteligencia, ATT&CK o experiencia. Por ejemplo: *"Un actor con credenciales válidas instala servicios remotos, al estilo PsExec, en los servidores de finanzas."* Una buena hipótesis dice quién, qué hace y dónde, de modo que puedas saber qué datos la confirmarían.
> 2. **Investigate via tools and techniques:** eliges los datos que la confirmarían o refutarían (procesos del EDR, `4624` tipo 3, `7045`, logs SMB de Zeek) y aplicas consultas, **stacking** (contar cuántas veces aparece cada valor y mirar los raros) y comparación con la **baseline**, que es el comportamiento normal de tu entorno.
> 3. **Uncover new patterns and TTPs:** si encuentras actividad maliciosa, el caso pasa a respuesta a incidentes. Si no, documentas qué revisaste y qué huecos de visibilidad descubriste.
> 4. **Inform and enrich analytics:** lo aprendido se automatiza (una regla Sigma, un log que faltaba) y de ahí nace la siguiente hipótesis.

![Ciclo de threat hunting: de la hipótesis a la detección automática, alimentado por fuentes internas y externas](../shared/img/w12-hunting-loop.svg)

No todos los hunts arrancan igual. El marco **PEAK** de Splunk (2023) distingue tres tipos: los **hypothesis-driven** (parten de una sospecha concreta), los **baseline** (buscan desviaciones de lo normal) y los **model-assisted** (usan machine learning para señalar lo raro). También verás el **intel-driven**, o *IoC sweep*, que consiste en buscar en tus datos los indicadores que publica un informe.

> [!WHY] ¿Por qué cazar si ya tienes un SIEM?
> Porque las detecciones solo cubren lo que alguien imaginó de antemano. Con credenciales válidas y herramientas del sistema (*living off the land*), un atacante puede pasar semanas sin disparar nada, y ese tiempo entre la intrusión y el descubrimiento es el **dwell time**. Cazar lo reduce y convierte cada hallazgo en una detección permanente. Eso sí, solo funciona si los datos están centralizados y se retienen el tiempo suficiente: son los *threat-hunting enablers* del objetivo 2.3.

Para ver cómo es el stacking en la práctica, mira esta consulta de **KQL** (*Kusto Query Language*, el lenguaje de consulta de Microsoft Defender XDR). Pide los procesos que lanzó Word en los últimos 30 días y cuenta en cuántos equipos aparece cada uno.

> [!REAL] Stacking en KQL (Microsoft Defender XDR)
> ```kql
> DeviceProcessEvents
> | where Timestamp > ago(30d)
> | where InitiatingProcessFileName =~ "winword.exe"
> | summarize Equipos = dcount(DeviceName), Veces = count() by FileName
> | order by Equipos asc
> ```
> Lo frecuente (`splwow64.exe`, la impresión) es ruido. Un `powershell.exe` lanzado desde Word en solo dos equipos es la pista que merece investigación.

> [!EXAM] Cómo lo verás en inglés
> - Colocaciones: *proactively **hunt** for threats*, *test a hypothesis*, *assume breach*, *reduce **dwell time***, *pivot on an indicator*.
> - *"No alerts fired, but an ISAC report describes TTPs targeting the sector. What should the team do FIRST?"* → un **hypothesis-based threat hunt** con esas TTPs.

> [!TRAP] Distractores típicos
> - Un **vulnerability scan** o un **pentest** buscan debilidades, no adversarios presentes, y el **alert triage** es reactivo: ninguno es hunting.
> - Revisar logs al azar tampoco lo es: sin hipótesis ni datos concretos no refutas nada.

> [!QUIZ] Un hunt de dos semanas no encontró nada. ¿Fue tiempo perdido?
> No. Documentas el alcance y lo aprendido: quizá faltaban logs, o la consulta puede convertirse en una regla programada que vigile a partir de ahora.

## 2. Fuentes de inteligencia internas {#intel-interna}

**La idea en una frase:** nadie más ve tus logs, tus usuarios ni tus activos, así que la **internal intelligence** aporta un contexto que ningún feed externo puede darte.

Un informe externo te dice qué hace un grupo en general. Solo tus propios datos te dicen si ese grupo ya pasó por tu red. Estas son las cuatro fuentes internas que el examen espera que conozcas.

### Adversary emulation engagements {#adversary-emulation}

Un pentest te dice por dónde se puede entrar, pero no si tu equipo de defensa notaría a un adversario concreto. Para responder a eso, un equipo ofensivo reproduce las TTPs documentadas de una amenaza relevante para ti, siguiendo un plan basado en ATT&CK (la *Adversary Emulation Library* de MITRE, **MITRE Caldera**, **Atomic Red Team**). Si el equipo rojo y el azul colaboran en tiempo real, se llama **purple teaming**.

La diferencia está en la pregunta. El pentest pregunta "¿por dónde se entra?", y la emulación pregunta "si *este* adversario hace *esto*, ¿lo vemos?". El resultado es una matriz de técnicas detectadas y no detectadas, que se convierte en la lista de huecos que hay que cerrar.

### Internal reconnaissance {#internal-recon}

El reconocimiento interno tiene dos caras. La primera es **hacerte reconocimiento a ti mismo**: buscar activos y cuentas sin gestionar, servicios expuestos y rutas de escalada en Active Directory (con **BloodHound**, una herramienta que dibuja esas rutas como un grafo). A esto se le llama *friendly intelligence*, porque encuentras tus puntos débiles antes que el atacante.

La segunda cara es **detectar el reconocimiento interno del atacante**. Es la táctica *Discovery* de ATT&CK: consultas LDAP masivas, comandos como `net group "Domain Admins" /domain` o barridos internos de red. Un usuario normal casi nunca hace nada de eso.

### Honeypots, honeynets y honeytokens {#honeypots}

> [!ANALOGY] El billete marcado
> Un banco deja en la caja billetes marcados que nadie debería tocar. No impiden el robo, pero si uno aparece en la calle, sabes con certeza que lo hubo. Un **honeytoken** es ese billete: un dato sin uso legítimo cuyo uso ya es, por sí solo, una alerta.

En la práctica son tres señuelos de tamaño creciente:

- **Honeypot:** un sistema señuelo, como un servidor SSH o RDP falso. Como nadie legítimo lo necesita, toda interacción es sospechosa, así que apenas da falsos positivos. Puede ser *low-interaction* (solo emula servicios) o *high-interaction* (un sistema real instrumentado: da más inteligencia, pero también más riesgo).
- **Honeynet:** una red entera de honeypots que simula un segmento creíble, para observar el movimiento lateral y las TTPs completas del atacante.
- **Honeytoken:** un dato falso en lugar de un sistema. Puede ser una credencial falsa escrita en un script, unas claves de API que nadie usa (**Canarytokens**, de Thinkst, genera este tipo de trampas) o un registro falso en la base de clientes.

Pon siempre estos señuelos en un entorno aislado, controla su tráfico de salida y no coloques datos reales en ellos.

### User behavior analytics (UBA/UEBA) {#uba}

Las reglas fijas no saben qué es normal para cada persona. **UBA** (*User Behavior Analytics*), o **UEBA** (*User and Entity Behavior Analytics*) si también modela hosts y cuentas de servicio, aprende una **baseline** por usuario y por grupo de pares, y puntúa las desviaciones. Algunos ejemplos típicos son dos países en una hora (**impossible travel**), descargas 40 veces superiores a lo habitual o una cuenta de servicio con una sesión interactiva.

> [!EXAM] Cómo lo verás en inglés
> - *"...validate whether our controls detect the TTPs of the actor targeting our industry"* → **adversary emulation**.
> - *"...detect lateral movement with minimal false positives"* → **honeytokens** (*deception*: *decoy*, *lure*, *canary*); *"...logins from two continents in 30 minutes"* → **UEBA**.

> [!TRAP] Distractores típicos
> - Un honeypot **detecta**, no previene. Y para ver movimiento lateral tiene que estar **dentro** de la red, no en el perímetro.

> [!QUIZ] ¿Por qué la cuenta falsa `svc_backup_old` escrita en un script da alertas de tan alta fidelidad?
> Porque nadie legítimo la usa. Cualquier intento de iniciar sesión con ella implica que alguien leyó el script y está probando credenciales robadas.

## 3. Fuentes externas y fiabilidad {#intel-externa}

**La idea en una frase:** fuera de tu red hay muchísima inteligencia, pero cada fuente tiene una fiabilidad y unas reglas de difusión distintas, así que debes evaluarla antes de actuar.

Hay tres grandes familias de fuentes externas:

- **OSINT** (*Open Source Intelligence*, inteligencia de fuentes abiertas): avisos de CISA y su catálogo **KEV** (vulnerabilidades explotadas activamente), blogs de fabricantes, feeds abiertos como **abuse.ch** (URLhaus, MalwareBazaar, ThreatFox) y los **certificate transparency logs** (crt.sh), que son registros públicos de certificados emitidos y permiten ver dominios parecidos al tuyo.
- **Dark web monitoring:** vigilancia de foros, mercados y **leak sites** (webs donde los grupos de ransomware publican datos robados). Se buscan sobre todo credenciales filtradas, a menudo por *infostealers* (malware que roba contraseñas guardadas), o a un **initial access broker**, un intermediario que vende acceso a tu VPN. Suele hacerlo un proveedor especializado, con supervisión legal.
- **ISACs** (*Information Sharing and Analysis Centers*): organizaciones sectoriales creadas por los operadores de infraestructura crítica (FS-ISAC, Health-ISAC, E-ISAC, MS-ISAC...) que distribuyen inteligencia a sus miembros, muchas con alertas 24/7. Aportan relevancia sectorial y una comunidad de confianza.

### Reliability factors: ¿cuánto me fío? {#fiabilidad}

Dos informes pueden decir lo mismo y valer muy distinto. Por eso la inteligencia se califica antes de usarla, y la calificación separa dos preguntas: quién lo dice y qué dice.

> [!ANALOGY] El informante de la película policiaca
> El comisario valora por separado **quién** habla y **qué** dice. Un informante que nunca ha fallado puede traer un rumor sin confirmar, y un desconocido puede traer un dato que otros ya comprobaron.

El **Admiralty code** (o **NATO System**) asigna una letra a la fuente y un número a la información, **por separado**. La tabla te sirve para descifrar etiquetas como "B2" en un enunciado: la letra mide la fuente y el número mide el dato.

| Source reliability | Significado | Information credibility | Significado |
|---|---|---|---|
| **A** | Completely reliable | **1** | Confirmed by other sources |
| **B** | Usually reliable | **2** | Probably true |
| **C** | Fairly reliable | **3** | Possibly true |
| **D** | Not usually reliable | **4** | Doubtful |
| **E** | Unreliable | **5** | Improbable |
| **F** | Reliability cannot be judged | **6** | Truth cannot be judged |

Así, "**B2**" significa fuente normalmente fiable e información probablemente cierta. Hay otros factores que también pesan: la **timeliness** (una IP de C2 antigua ya habrá sido reasignada a otro cliente), la **relevance** para tu sector, la **accuracy** (cuántos falsos positivos genera) y la **confidence** (en STIX, un valor de 0 a 100).

### Traffic Light Protocol (TLP 2.0) {#tlp}

Una vez que tienes inteligencia valiosa, surge otra pregunta: ¿con quién puedes compartirla? El **TLP** (*Traffic Light Protocol*) de FIRST responde con una etiqueta que el emisor pone al documento. La versión 2.0 rige desde agosto de 2022 (CISA la adoptó el 1 de noviembre de 2022). La tabla ordena las etiquetas de la más restrictiva a la más abierta, y es la que debes consultar cuando un enunciado diga "compártelo solo con...".

| Etiqueta | Puedes compartirlo con... |
|---|---|
| **TLP:RED** | Solo los destinatarios concretos |
| **TLP:AMBER+STRICT** | Solo tu organización |
| **TLP:AMBER** | Tu organización y sus clientes, con *need-to-know* |
| **TLP:GREEN** | Tu comunidad (pares y socios), nunca en público |
| **TLP:CLEAR** | Cualquiera (sustituye a TLP:WHITE) |

> [!EXAM] Cómo lo verás en inglés
> - *"...a **usually reliable** source, information **probably true**"* → **B2**; *"...share with sector peers, not publicly"* → **TLP:GREEN**; *"...only within the recipient's organization"* → **TLP:AMBER+STRICT**.
> - *"...leaked credentials and access being sold"* → **dark web monitoring**. Colocaciones: *vet a source*, *corroborate*, *actionable intelligence*.

> [!TRAP] Distractores típicos
> - **TLP:WHITE** no existe en 2.0 (ahora es **TLP:CLEAR**), y el TLP no cifra nada: es solo una instrucción de difusión. Y el *hack back* contra el C2 es ilegal y peligroso.

> [!QUIZ] Un feed nuevo informa de una IP que tu sandbox ya vio contactar con el malware. ¿Cómo lo calificas?
> **F1**: no puedes juzgar la fiabilidad de una fuente nueva, pero otra fuente (tu sandbox) confirma la información.

## 4. Contrainteligencia y OPSEC {#contrainteligencia}

**La idea en una frase:** mientras tú investigas al adversario, él también puede estar observándote. La **counterintelligence** detecta, engaña y frustra su recolección de información sobre ti, y la **OPSEC** (*Operations Security*) evita que tu propia investigación te delate.

> [!ANALOGY] Vigilar al vecino sin tocarle el timbre
> Si sospechas de tu vecino, no llamas a su puerta para preguntárselo: lo alertarías y destruiría las pruebas. Observas con discreción y actúas sobre todo a la vez.

La **contrainteligencia** se apoya en tres hábitos. El primero es detectar el reconocimiento externo (escaneos dirigidos, dominios parecidos al tuyo). El segundo es usar **deception**, es decir, señuelos que delatan a quien los usa. El tercero es regalar menos información: metadatos en documentos públicos, ofertas de empleo con tus versiones exactas de software.

La **OPSEC de la investigación** (*"without tipping off the threat actor"*) se resume en cuatro reglas, cada una con su porqué:

1. **No subas muestras dirigidas a sandboxes públicos.** El atacante vigila si su muestra aparece allí, y además la muestra puede contener datos tuyos. Busca por **hash** y usa un sandbox privado.
2. **No toques su infraestructura desde IPs corporativas.** Usa entornos aislados y **sock puppets**, cuentas de investigación aprobadas por el departamento legal.
3. **Comunícate out-of-band** (por un canal distinto al de la red afectada) si el correo o el chat pueden estar comprometidos. CISA lo recomienda ante ransomware.
4. **Contén de forma coordinada.** Bloquear los IoCs uno a uno avisa al atacante de que lo has visto; es mejor preparar todo y bloquear a la vez.

> [!EXAM] Cómo lo verás en inglés
> - *"...the attacker may be monitoring email"* → **out-of-band communications**; *"...check the sample without alerting the adversary"* → **search by hash**.

> [!TRAP] Distractores típicos
> - *"Upload the sample to a public sandbox"* o *"email all staff the IoCs"*: ambas rompen la OPSEC.

## 5. Threat intelligence platforms (TIPs) y proveedores {#tip}

Un equipo de seguridad moderno recibe inteligencia de decenas de sitios: feeds, avisos de ISACs, informes de proveedores. Muchos de esos datos se repiten, otros están desactualizados y casi ninguno viene con el formato que necesita tu firewall. Sin una herramienta que los ordene, el analista acaba copiando y pegando indicadores a mano.

**La idea en una frase:** una **TIP** (*Threat Intelligence Platform*) es la redacción central de tu inteligencia: recibe feeds, los limpia, los enriquece, los puntúa y los distribuye.

> [!ANALOGY] La redacción de un periódico
> Llegan cables repetidos de muchas agencias. La redacción elimina duplicados, verifica, añade contexto y entrega a cada lector lo que necesita.

> [!HOW] Qué hace una TIP
> 1. **Aggregate** (reúne) feeds en STIX/TAXII, CSV, API o avisos de ISACs, y **deduplicate**: el mismo dominio llegado de cinco fuentes queda en un solo objeto con cinco *sightings*.
> 2. **Enrich** (añade contexto: whois, DNS pasivo, familias de malware, TTPs), **score & age** (asigna confianza y caducidad: es el **indicator aging**, para que un indicador viejo deje de bloquear) y **correlate** con tu telemetría.
> 3. **Disseminate**: envía los indicadores a SIEM, EDR, firewall y DNS (a menudo mediante SOAR, la plataforma de automatización de respuestas) y los comparte con otros respetando el TLP.

Dos TIPs de código abierto son **MISP** y **OpenCTI**. Para elegir entre **third-party vendors**, valora la relevancia para tu sector, la **fidelity** (cuántos falsos positivos generan), el contexto que aportan, la integración (STIX/TAXII 2.1), las licencias de redistribución y el coste.

> [!EXAM] Cómo lo verás en inglés
> - *"...aggregate, deduplicate and score indicators from multiple feeds and push them to the firewall"* → **TIP**; *"...overwhelmed by low-fidelity indicators"* → mejores fuentes, **scoring** y **aging**.

> [!TRAP] Distractores típicos
> - TIP ≠ SIEM: el SIEM correlaciona **tus eventos**, mientras que la TIP gestiona **inteligencia** y alimenta al SIEM.

## 6. Compartir IoCs: STIX 2.1 y TAXII 2.1 {#stix-taxii}

Si cada organización describe un ataque a su manera (un correo con un CSV, un PDF, un mensaje en un chat), nadie puede automatizar nada. Y aunque todas hablaran el mismo idioma, haría falta también un camino común por el que enviarse los mensajes. Estos dos problemas, el idioma y el transporte, los resuelven dos estándares distintos.

**La idea en una frase:** **STIX** (*Structured Threat Information eXpression*) es el **idioma**: un JSON estándar para describir inteligencia y sus relaciones. **TAXII** (*Trusted Automated eXchange of Intelligence Information*) es el **transporte**: una API REST sobre HTTPS para intercambiarla. Ambos son estándares de OASIS.

> [!ANALOGY] El formulario y la mensajería
> STIX es el formulario estándar de denuncia que cualquier comisaría entiende. TAXII es la mensajería entre comisarías, con buzones temáticos a los que te suscribes.
> *Dónde se rompe:* STIX puede viajar sin TAXII (un *bundle* adjunto a un correo), y TAXII está pensado para STIX pero no se limita a él.

La realidad física es sencilla: un documento STIX es un archivo de texto JSON, y TAXII es un servidor web que lo entrega cuando un cliente le hace una petición HTTPS.

> [!HOW] Las piezas de STIX 2.1
> STIX describe la inteligencia como un grafo: objetos (los nodos) y relaciones (las flechas entre ellos).
>
> 1. **SDOs** (*STIX Domain Objects*), 18 tipos: `attack-pattern`, `campaign`, `course-of-action`, `grouping`, `identity`, `indicator`, `infrastructure`, `intrusion-set`, `location`, `malware`, `malware-analysis`, `note`, `observed-data`, `opinion`, `report`, `threat-actor`, `tool`, `vulnerability`. Son los objetos con significado: quién, qué malware, qué campaña.
> 2. **SCOs** (*STIX Cyber-observable Objects*): hechos técnicos sin juicio de valor (`file`, `ipv4-addr`, `domain-name`, `url`...).
> 3. **SROs** (*STIX Relationship Objects*), solo dos: **`relationship`** (un verbo entre objetos: `indicates`, `uses`, `attributed-to`, `variant-of`...) y **`sighting`** ("esto se vio aquí, N veces": `sighting_of_ref`, `where_sighted_refs`, `count`).
> 4. Todo objeto lleva `type`, `spec_version`, `id` (con el formato `tipo--UUID`), `created` y `modified`. Un **indicator** exige además `pattern`, `pattern_type` (`stix`, `sigma`, `snort`, `yara`...) y `valid_from`.

Así se ve un indicator real, con un patrón que dice "un archivo con este hash o este dominio":

```json Un indicator STIX 2.1 (ejemplo del kit)
{
  "type": "indicator",
  "spec_version": "2.1",
  "id": "indicator--73d8d43c-9b76-4ece-9357-d2bf271f5090",
  "created": "2026-11-28T10:15:00.000Z",
  "modified": "2026-11-28T10:15:00.000Z",
  "name": "INVOICEKIT loader dropped by invoice-themed phishing",
  "indicator_types": ["malicious-activity"],
  "pattern": "[file:hashes.'SHA-256' = '58ac93ee19bfd081cb0cbfebf8c9047413f7a830e79e73455b62bb42b76de4fc'] OR [domain-name:value = 'cdn-invoice-sync.example']",
  "pattern_type": "stix",
  "valid_from": "2026-11-28T10:15:00Z",
  "confidence": 80
}
```

Un `relationship` de tipo `indicates` desde este indicator hacia el objeto `malware` de INVOICEKIT completa la frase: *este patrón indica esa familia*.

Ahora el transporte. Un cliente TAXII no "recibe" inteligencia sin más: la pide, siguiendo estos pasos en orden.

> [!HOW] El recorrido de un cliente TAXII 2.1
> 1. **Discovery:** el cliente envía `GET /taxii2/` y el servidor devuelve los **API Roots** (cada uno suele ser un grupo de confianza).
> 2. **Collections:** `GET {api-root}/collections/` lista los repositorios que puedes leer o escribir.
> 3. **Objects:** `GET {api-root}/collections/{id}/objects/?added_after=...` descarga solo lo nuevo desde esa fecha, y un `POST` publica lo tuyo.
> 4. Todo va por **HTTPS** con la cabecera `Accept: application/taxii+json;version=2.1`. Los *channels* (publicación-suscripción) están reservados sin definir, así que el modelo real es **request-response**: el cliente pregunta y el servidor responde.

Este comando de `curl` hace exactamente el tercer paso: pide solo los indicators añadidos desde un día concreto.

```bash Sondear una collection TAXII 2.1 con curl
curl -u isac_member:**** \
  -H "Accept: application/taxii+json;version=2.1" \
  "https://cti.isac.example/health/collections/6a71c844-cb07-463c-ba24-fc4bf3e8a652/objects/?added_after=2026-11-27T00:00:00Z&match[type]=indicator"
```

![STIX describe la inteligencia como un grafo de objetos y relaciones; TAXII la transporta por HTTPS desde las collections](../shared/img/w12-stix-taxii.svg)

> [!WHY] ¿Por qué separar formato y transporte?
> Sin un formato común nada se automatiza, y sin un transporte común cada intercambio es un correo con un CSV. Al separarlos, tu TIP habla STIX venga por donde venga, y el transporte puede cambiar sin tocar el formato.

> [!EXAM] Cómo lo verás en inglés
> - *"...a **standardized format** to describe actors, indicators and their relationships"* → **STIX**; *"...**automatically exchange** CTI over HTTPS / poll a collection"* → **TAXII**; *"...an indicator was observed in our environment"* → **sighting**.

> [!TRAP] Distractores típicos
> - STIX **no** es un protocolo y TAXII **no** es un formato. Tampoco confundas STIX con **SCAP** (OVAL, XCCDF) ni con **Sigma**.

> [!QUIZ] ¿Qué objeto STIX usas para decirle al ISAC que has visto su indicador en tu red esta mañana?
> Un **sighting**: `sighting_of_ref` apunta al indicator y `where_sighted_refs` a tu `identity`, con `first_seen`, `last_seen` y `count`.

## 7. Lenguajes de reglas: Sigma, YARA, RITA y Snort {#reglas}

Ya sabes qué buscar y cómo se comparte la inteligencia. Ahora falta convertirla en detecciones que una máquina ejecute sola. Y aquí aparece un problema práctico: un log de Windows, un archivo ejecutable, una conexión de red y un paquete son cosas de naturaleza distinta, y ningún lenguaje de reglas sirve para todas.

**La idea en una frase:** cada lenguaje de detección mira un tipo de dato distinto, así que elegir bien empieza por preguntarte **qué estás inspeccionando**.

> [!ANALOGY] Cuatro especialistas en el aeropuerto
> **Sigma** es la receta universal que cada cocina (cada SIEM) traduce a su idioma. **YARA** es el perro que olfatea maletas (archivos) en busca de un olor concreto. **RITA** es el auditor que descubre en los extractos un cargo de 9,99 € cada 60 segundos. **Snort/Suricata** es el control de pasaportes que examina a cada viajero (paquete).
> *Dónde se rompe:* cada especialista solo ve su propio tipo de dato. El perro no lee extractos y el auditor no huele maletas.

![Qué inspecciona cada lenguaje de reglas: logs (Sigma), archivos y memoria (YARA), logs de Zeek (RITA) y paquetes (Snort/Suricata)](../shared/img/w12-rule-languages.svg)

### 7.1 Sigma: una regla para cualquier SIEM {#sigma}

Cada SIEM tiene su propio lenguaje de consulta (SPL en Splunk, KQL en Sentinel, Lucene en Elastic). Si un analista descubre una buena detección, tendría que reescribirla para cada producto, y compartirla con otra organización que use un SIEM distinto sería imposible. Sigma resuelve esto con un formato neutro.

**Sigma** es un formato abierto en YAML (un archivo de texto con sangrías) para detecciones sobre **logs**, independiente del producto. No se ejecuta tal cual: **pySigma** (`sigma-cli`) la convierte a la consulta de tu SIEM con un **backend** (Splunk, Elastic, Sentinel...) y un **pipeline** que adapta los nombres de campo.

> [!HOW] Anatomía de una regla Sigma
> 1. **Metadatos:** `title` (obligatorio), `id`, `status`, `description`, `author`, `date` y `tags` (`attack.t1059.001`). Sirven para catalogar la regla, no para detectar.
> 2. **`logsource`** (obligatorio): dice de qué log se trata, con `category` (`process_creation`), `product` (`windows`) y `service` (`sysmon`).
> 3. **`detection`** (obligatorio): bloques con nombre (**selections**). Dentro de un bloque, las claves se combinan con **AND**, y una lista de valores se combina con **OR**.
> 4. **Modifiers:** `|contains`, `|startswith`, `|endswith`, `|all`, `|re`, `|cidr`, `|windash`. Fíjate en que **sin modificador, la comparación es exacta**.
> 5. **`condition`** (`selection and not filter`, `all of selection_*`) decide cómo se combinan los bloques. Después van **`falsepositives`** y **`level`** (de `informational` a `critical`).

```yaml Regla Sigma de ejemplo (original del kit)
title: Office Application Spawning Encoded PowerShell
id: 0f8de89f-e9e0-41ed-b162-973e61e338dd
status: experimental
description: Flags PowerShell started by an Office application with an encoded command line, a common pattern of macro-based initial execution.
references:
    - https://attack.mitre.org/techniques/T1059/001/
author: SecurityX study kit
date: 2026-12-01
tags:
    - attack.execution
    - attack.t1059.001
logsource:
    category: process_creation
    product: windows
detection:
    selection_parent:
        ParentImage|endswith:
            - '\winword.exe'
            - '\excel.exe'
            - '\powerpnt.exe'
    selection_child:
        Image|endswith:
            - '\powershell.exe'
            - '\pwsh.exe'
    selection_cli:
        CommandLine|windash|contains:
            - ' -enc'
            - ' -ec '
            - ' -e '
    condition: all of selection_*
falsepositives:
    - Approved internal add-ins that start PowerShell (document them and add a filter)
level: high
```

La regla se lee así: Office como proceso padre **y** PowerShell como hijo **y** un parámetro de línea de comandos codificado (`|windash` cubre también la variante con `/e`). Para llevarla a Splunk se usa `sigma convert -t splunk -p sysmon office_encoded_powershell.yml`.

> [!EXAM] Cómo lo verás en inglés
> - *"...share detection logic with partners that use **different SIEM** products"* → **Sigma** (*vendor-agnostic*).
> - *"...the rule never triggers although the activity is present"* → revisa `logsource`, **modifiers** (¿falta `contains`?) y `condition`.

> [!TRAP] Distractores típicos
> - Sigma no es un SIEM ni inspecciona paquetes o binarios: es un formato que se convierte.
> - Reducir falsos positivos desactivando la regla o filtrando `User: SYSTEM` crea puntos ciegos. Filtra por algo específico (ruta, firmante, hash).

### 7.2 YARA: describir una familia de malware {#yara}

El hash de un malware cambia con solo recompilarlo, pero casi siempre quedan rasgos comunes dentro del archivo: las mismas cadenas de texto, la misma secuencia de bytes, la misma estructura. **YARA** describe esos rasgos para reconocer una familia entera en lugar de una sola muestra.

Una regla YARA describe **archivos o regiones de memoria** con **strings** (cadenas que deben aparecer) y una **condition** booleana (cuándo se da por coincidente). Sirve para clasificar muestras, barrer endpoints y escanear memoria.

> [!HOW] Anatomía de una regla YARA
> 1. La estructura es `rule Nombre : tags { meta: ... strings: ... condition: ... }`. La sección `meta` es solo informativa.
> 2. **Strings:** pueden ser texto con modificadores (`ascii`, `wide` para UTF-16LE, `nocase`, `fullword`, `xor`, `base64`), secuencias hexadecimales (comodines `??`, saltos `[2-4]`, alternativas `( 62 B4 | 56 )`) o expresiones regulares `/.../`.
> 3. **Condition:** `any of them`, `2 of ($s*)`, `$a at 0`, `#a > 3`, `filesize < 2MB`, `uint16(0) == 0x5A4D` ("MZ": las dos primeras letras de un ejecutable PE de Windows). Ten en cuenta que `and` se evalúa antes que `or`, así que usa paréntesis.
> 4. **Módulos** como `import "pe"` añaden funciones sobre el formato del archivo: `pe.imphash()`, `pe.number_of_sections`, `pe.imports(...)`.

```yara Regla YARA de ejemplo (original del kit)
import "pe"

rule SX_InvoiceKit_Loader : loader phishing
{
    meta:
        author = "SecurityX study kit"
        description = "Example family rule for the fictional INVOICEKIT loader"
        date = "2026-12-01"

    strings:
        $s1 = "invoice_viewer_update" ascii wide
        $s2 = "/api/v2/checkin" ascii
        $s3 = "Global\\SXMutex_7731" ascii wide
        $cfg = { 8B 45 ?? 33 C9 [2-4] 68 00 30 00 00 }

    condition:
        uint16(0) == 0x5A4D and filesize < 2MB and
        (2 of ($s*) or $cfg or pe.imphash() == "f3a935c3e9760504295325b4d27ed8eb")
}
```

Esta regla dice: "un PE de menos de 2 MB con dos cadenas `$s`, **o** el patrón `$cfg`, **o** ese imphash". Sin los paréntesis, cualquier archivo con `$cfg` coincidiría aunque no fuera un PE pequeño. Se escanea con `yara -r -s invoicekit.yar /mnt/triage/` (`-s` muestra qué strings coincidieron).

> [!EXAM] Cómo lo verás en inglés
> - *"...identify files of a malware family across all endpoints"* → **YARA**. Pistas: *strings*, *byte sequence*, *hex pattern*, *scan memory*.

> [!TRAP] Distractores típicos
> - YARA no ve tráfico en vivo (eso es Snort), y las reglas genéricas (solo "MZ") disparan falsos positivos. Pruébalas contra *goodware*, es decir, software legítimo.

### 7.3 RITA: el C2 se delata por su ritmo {#rita}

Un implante de malware necesita "llamar a casa" cada cierto tiempo para pedir órdenes, y esa llamada va cifrada, así que ninguna firma ve el contenido. Pero un programa llama con una regularidad que una persona no tiene. RITA explota justo eso.

**RITA** (*Real Intelligence Threat Analytics*, de Active Countermeasures, código abierto) no usa firmas. Ingiere **logs de Zeek** (la herramienta que registra cada conexión de red en archivos de texto) y aplica estadística para encontrar **command and control (C2)**.

> [!HOW] Qué analiza RITA
> 1. **Beaconing:** por cada par origen-destino mide la regularidad de los intervalos y de los tamaños, y da una puntuación. Un implante que llama cada 300 s con 1 KB puntúa alto aunque añada **jitter** (una variación aleatoria para disimular).
> 2. **Long connections:** sesiones abiertas durante horas, típicas de túneles y shells.
> 3. **DNS tunneling:** dominios con un número anómalo de subdominios únicos, señal de que se esconden datos en las consultas DNS.
> 4. **Threat intel:** destinos presentes en feeds de reputación.

```bash RITA v5: importar los logs de Zeek y revisar los resultados
rita import --database=hq_week48 --logs=/opt/zeek/logs/2026-11-28/
rita view hq_week48                            # interfaz interactiva; filtro: beacon:>=90 sort:beacon-desc
rita view --stdout hq_week48 > hq_week48.csv   # exportar a CSV
```

> [!WHY] ¿Por qué funciona aunque el tráfico vaya cifrado?
> Porque analiza **metadatos** (quién, cuándo, cuánto). TLS oculta el contenido, no el ritmo de un implante. Aun así necesita contexto, porque Windows Update o NTP también "hacen beaconing": una puntuación alta abre una investigación, no dicta un veredicto.

> [!EXAM] Cómo lo verás en inglés
> - *"...**periodic connections** to the same external IP at regular intervals"* → **beaconing** → **RITA**; *"...a connection open for 19 hours"* → **long connection**.

> [!TRAP] Distractores típicos
> - RITA no es un IDS y no bloquea nada: analiza logs a posteriori.

### 7.4 Snort y Suricata: firmas sobre paquetes {#snort}

Cuando quieres frenar un ataque mientras ocurre, necesitas algo que mire cada paquete que pasa por la red. Eso hacen **Snort** (de Cisco Talos) y **Suricata** (de OISF): son IDS/IPS (*Intrusion Detection/Prevention System*) que comparan el **tráfico** con reglas formadas por un **header** (qué tráfico examinar) y unas **options** (qué buscar dentro de él).

> [!HOW] Anatomía: `action protocol src_ip src_port direction dst_ip dst_port (options)`
> 1. **Action:** `alert`, `log`, `pass`, `drop` (descarta el paquete), `block` (descarta este y el resto del flujo) y `reject` (corta con TCP reset o ICMP). Bloquear solo funciona **inline**, es decir, con el sensor colocado en el camino del tráfico. En un SPAN o un TAP (copias del tráfico) solo puede alertar.
> 2. **Protocol** (`tcp`, `udp`, `icmp`, `ip` o un servicio como `http`), **direcciones y puertos** (`$HOME_NET`, `$EXTERNAL_NET`, `any`) y **direction** (`->` o `<>`).
> 3. **Options:** `msg`, `flow`, `content` (+ `nocase`), *sticky buffers* como `http_uri`, `pcre`, `classtype`, **`sid`** (las reglas locales empiezan en **1000000**) y **`rev`**.

```text Regla Snort 3 de ejemplo (original del kit)
alert http $HOME_NET any -> $EXTERNAL_NET any
(
    msg:"LOCAL INVOICEKIT loader check-in URI";
    flow:established,to_server;
    http_method; content:"POST";
    http_uri; content:"/api/v2/checkin",fast_pattern,nocase;
    classtype:trojan-activity;
    sid:1000001; rev:1;
)
```

Hay una diferencia de sintaxis que cae en el examen y en el trabajo real. En Snort 3 el *sticky buffer* (`http_uri;`) va **antes** del `content`; en Snort 2 iba detrás (`content:"..."; http_uri;`) y Suricata usa punto (`http.uri;`).

> [!EXAM] Cómo lo verás en inglés
> - *"...the rule is set to drop, but the traffic still reaches the server"* → el sensor está **out-of-band** (SPAN/TAP): ponlo **inline**. Colocaciones: *the signature fired*, *rule header / options*.

> [!TRAP] Distractores típicos
> - Sin descifrado, una firma no ve dentro de TLS. Usa metadatos (SNI, JA3/JA4) o RITA.

> [!QUIZ] Tienes eventos de Sysmon, un ejecutable en disco, logs de Zeek con conexiones periódicas y tráfico en vivo. ¿Qué lenguaje va con cada uno?
> Sysmon → **Sigma**; ejecutable → **YARA**; Zeek → **RITA**; tráfico en vivo → **Snort/Suricata**.

## 8. Indicators of attack, TTPs y la Pyramid of Pain {#ioa-ttp}

¿Por qué un hash dura horas y una forma de trabajar dura años? Porque no todos los rastros cuestan lo mismo de cambiar. Si bloqueas lo que el atacante cambia gratis, perderás siempre. Si detectas lo que le cuesta reaprender, lo frenas de verdad.

**La idea en una frase:** cuanto más arriba detectas en la **Pyramid of Pain**, más le cuesta al atacante esquivarte, y por eso los **indicators of attack**, basados en comportamiento, duran más que los IoCs.

> [!ANALOGY] Reconocer al ladrón por la ropa o por cómo camina
> El hash es su camiseta: se la cambia en un segundo. La IP y el dominio son su coche. Las herramientas son sus ganzúas. Su forma de trabajar es su manera de caminar: cambiarla exige reaprender el oficio.

![Pyramid of Pain de David J. Bianco: cuanto más arriba, más dolor para el adversario y más duradera la detección](../shared/img/w12-pyramid-of-pain.svg)

David J. Bianco la publicó en 2013 (revisada en 2014). De abajo arriba, los niveles son: **hash values** (*trivial*), **IP addresses** (*easy*), **domain names** (*simple*), **network/host artifacts** (*annoying*: URIs, user agents, claves de registro, mutex), **tools** (*challenging*) y **TTPs** (*tough!*).

> [!REAL] De IoC a IoA: el robo de credenciales de LSASS
> El hash de `mimikatz.exe` caduca en cuanto se recompila. En cambio, el IoA "un proceso ajeno al sistema abre `lsass.exe` para leer su memoria" (Sysmon, Event ID 10), mapeado a `T1003.001`, lo detecta sea cual sea la herramienta.

> [!EXAM] Cómo lo verás en inglés
> - *"...the MOST difficult indicator for the attacker to change"* → **TTPs**; *"...the LEAST useful over time"* → **hash values**; *"...detect the behavior regardless of the tool"* → **IoA**.

> [!TRAP] Distractores típicos
> - Los IoCs no son inútiles: son baratos e inmediatos para bloquear y para *retro-hunts* (buscar hacia atrás en datos antiguos). Solo que no duran.

## 9. El ciclo de respuesta a incidentes: NIST SP 800-61 Rev. 2 y Rev. 3 {#ciclo-ir}

Cuando un incidente estalla, la gente tiende a improvisar: unos apagan equipos, otros borran el malware y nadie anota qué se hizo. Un ciclo de respuesta existe para que, en el peor momento, cada persona sepa qué toca hacer y en qué orden.

**La idea en una frase:** la Rev. 2 (2012) era un ciclo de cuatro fases, y la Rev. 3 (abril de 2025) integra la respuesta en la gestión del riesgo con las seis funciones del **NIST CSF 2.0** (*Cybersecurity Framework*). La Rev. 2 se retiró el 3 de abril de 2025, pero su vocabulario sigue vivo, examen incluido.

> [!HOW] Rev. 2: el ciclo clásico
> 1. **Preparation:** el plan, los playbooks (guías paso a paso), los contactos, las herramientas y el kit forense.
> 2. **Detection & Analysis:** detectar, validar, priorizar (por impacto funcional, impacto en la información y recuperabilidad) y notificar.
> 3. **Containment, Eradication & Recovery:** contener, recoger evidencia, erradicar, restaurar y vigilar. Si aparecen más sistemas afectados, se vuelve al análisis.
> 4. **Post-Incident Activity:** *lessons learned* y retención de evidencia, que realimentan la fase Preparation.

> [!HOW] Rev. 3: el modelo basado en CSF 2.0
> 1. **Govern, Identify y Protect** son la **preparación**: la gestión del riesgo que hace posible la respuesta, pero que no es la respuesta.
> 2. **Detect, Respond y Recover** son la **respuesta** propiamente dicha.
> 3. **Improvement** (`ID.IM`, dentro de Identify) recibe lecciones de **todas** las funciones en cualquier momento.
> 4. Equivalencias de NIST: Preparation → Govern, Identify, Protect; Detection & Analysis → Detect; Containment, Eradication & Recovery → Respond, Recover; Post-Incident Activity → Improvement.

![NIST SP 800-61: el ciclo de cuatro fases de la Rev. 2 frente al modelo de la Rev. 3 basado en las funciones de CSF 2.0](../shared/img/w12-ir-lifecycle.svg)

> [!ANALOGY] Del simulacro de incendios al hospital
> La Rev. 2 es un plan contra incendios por fases, con una reunión al final. La Rev. 3 es un hospital: prevención, urgencias y rehabilitación funcionan a la vez, y cada caso actualiza los protocolos en cuanto se aprende algo.

> [!WHY] ¿Por qué cambió NIST el modelo?
> Porque hoy los incidentes son frecuentes, extensos y duran semanas o meses. Una respuesta intermitente, a cargo de un equipo aparte, ya no encaja. Integrada en CSF 2.0, la respuesta usa la misma taxonomía que el resto de la gestión del riesgo y comparte las lecciones en cuanto aparecen.

**Contener bien** es la decisión más preguntada. La Rev. 2 dio los criterios para elegir la estrategia: el daño potencial, la **necesidad de preservar evidencia**, la disponibilidad del servicio, el tiempo y los recursos, la eficacia (parcial o total) y la duración (provisional o permanente).

> [!EXAM] Cómo lo verás en inglés
> - Fases al estilo CompTIA: *preparation, detection, analysis, containment, eradication, recovery, lessons learned*.
> - *"Ransomware is actively spreading. What should the analyst do FIRST?"* → **contain** (aislar); *"...before reimaging"* → **preserve evidence**.

> [!TRAP] Distractores típicos
> - *"Eradicate first"* o *"restore immediately"* con propagación activa: primero se contiene, porque restaurar ya puede reinfectar.
> - *"Power off all hosts"*: pierdes la memoria, así que es el último recurso.

> [!QUIZ] En la Rev. 3, ¿hacer inventario de activos es respuesta a incidentes?
> No: pertenece a **Identify**, la preparación. La respuesta son Detect, Respond y Recover.

## 10. Evidencia: order of volatility, chain of custody y legal hold {#evidencia}

Cuando llegas a un servidor sospechoso, cada minuto que pasa se pierde algo: la memoria cambia, las conexiones se cierran, los logs rotan. Y si además la evidencia va a acabar ante un juez, no basta con recogerla: hay que poder demostrar que nadie la alteró. De esos dos problemas salen tres conceptos.

**La idea en una frase:** primero se recoge lo que antes desaparece (**order of volatility**), se documenta cada mano por la que pasa la evidencia (**chain of custody**) y, si puede haber litigio, se suspende cualquier borrado (**legal hold**).

> [!ANALOGY] La escena del crimen bajo la lluvia
> Primero fotografías las huellas en el barro, que la lluvia borrará en minutos. Luego recoges el casquillo, que aguanta años en una bolsa etiquetada con quién lo recogió y a quién lo entregó.

El **RFC 3227** (BCP 55, 2002) ordena la evidencia de más a menos volátil: (1) registros y caché de la CPU; (2) tabla de rutas, caché ARP, tabla de procesos, estadísticas del kernel y **RAM**; (3) sistemas de archivos temporales; (4) **disco**; (5) logs remotos y monitorización; (6) configuración física y topología de red; (7) medios de archivo. La regla práctica es que cuanto más arriba está algo en esa lista, antes debes capturarlo.

![Order of volatility según el RFC 3227, con ejemplos de qué se captura y con qué herramientas](../shared/img/w12-order-of-volatility.svg)

> [!HOW] Recogida en vivo de un servidor sospechoso
> 1. **Documenta antes de tocar:** anota la hora con zona horaria, haz fotos de la pantalla y apunta quiénes estaban presentes. Es lo que luego sostiene tu relato.
> 2. **Captura la memoria** con herramientas de confianza ejecutadas desde un medio externo (WinPmem, DumpIt, FTK Imager, Magnet RAM Capture; en Linux, LiME o AVML) y calcula su hash. No uses los binarios del sistema comprometido, porque el atacante pudo manipularlos.
> 3. **Haz la imagen forense del disco**, bit a bit (incluye el espacio no asignado y el *slack*), con un **write blocker** si es un disco físico. El formato es `raw` o **E01**, con hash SHA-256 al adquirir y de nuevo al verificar, para demostrar que la copia es idéntica.
> 4. **Recoge los logs remotos y los backups**, que también caducan por retención.

Además, el RFC 3227 pide **evitar** apagar el equipo antes de recoger, usar los binarios del sistema comprometido o emplear herramientas que alteren los tiempos de acceso. También desaconseja desconectar sin pensar, porque algunos implantes borran sus rastros al perder la red.

```bash Imagen forense con hash y verificación (Linux)
dc3dd if=/dev/sdb of=/cases/IR-2026-117/fs02.dd hash=sha256 log=/cases/IR-2026-117/fs02.log
sha256sum /cases/IR-2026-117/fs02.dd   # debe coincidir con el hash registrado en el log
```

La **chain of custody** (cadena de custodia) es el registro de quién recogió cada evidencia, dónde, cuándo y cómo, de cada transferencia posterior y de dónde se guardó. Si hay un hueco, la defensa puede alegar que la evidencia pudo alterarse.

El **legal hold** es otra cosa: llega cuando el departamento legal prevé un litigio. Obliga a preservar la información y **suspende** los borrados rutinarios (rotación de logs, purgado de buzones, reimaging de equipos), como en el **e-discovery** del objetivo 1.3.

> [!EXAM] Cómo lo verás en inglés
> - *"Which should be collected FIRST?"* → **memory** antes que **disk**; *"...admissible in court"* → **chain of custody**, **forensic image**, **hash**, **write blocker**; *"...a legal hold was issued"* → **preserve**.

> [!TRAP] Distractores típicos
> - *"Pull the power cord"*: proteges el disco pero pierdes la RAM. *"Analyze the original drive"*: se analiza una **copia verificada por hash**, nunca el original.

## 11. Análisis de malware {#malware}

Te llega una muestra sospechosa y necesitas saber, antes de que cunda el daño, qué hace, cómo se mantiene en el equipo, con quién habla y cómo se detecta. Ejecutarla directamente en un equipo de producción sería una pésima idea. Por eso el análisis se hace por capas, de la más segura a la más invasiva.

**La idea en una frase:** analizas una muestra para responder al incidente: qué hace, cómo persiste, con quién habla y cómo detectarla. El resultado son **IoCs**, **capacidades** y **detecciones**.

> [!ANALOGY] El paquete sospechoso y los artificieros
> Primero miras el paquete con rayos X sin abrirlo (**static analysis**). Después lo detonas de forma controlada en un búnker con cámaras (**dynamic analysis** en un **sandbox**). Y, si hace falta, lo desmontas pieza a pieza (**reverse engineering**).
> *Dónde se rompe:* una bomba no sabe que está en un búnker, pero algunas muestras de malware sí intentan notarlo.

> [!HOW] El pipeline del analista
> 1. **Triage seguro:** calcula el SHA-256, averigua el tipo real del archivo por sus *magic bytes* (los primeros bytes, que no mienten aunque cambien la extensión), consulta su reputación **por hash** y guárdalo protegido (un ZIP con contraseña evita que alguien lo ejecute por accidente).
> 2. **Static analysis:** extrae las strings (**FLOSS** recupera las ofuscadas), revisa las cabeceras PE, la **entropía** (alta = probablemente empaquetado), los imports y el **imphash**, la firma digital, **capa** (capacidades mapeadas a ATT&CK) y tus reglas YARA.
> 3. **Detonation** en un **sandbox** aislado e instrumentado (CAPE, Joe Sandbox, ANY.RUN o uno interno) con una Internet simulada (INetSim, FakeNet-NG), de modo que la muestra crea que habla con el exterior. Observas procesos, archivos, registro, persistencia, tráfico y memoria.
> 4. **IoC extraction:** hashes, dominios, IPs, URLs, mutex, claves y tareas. Descarta lo legítimo (comprobaciones de conectividad, CDNs) y haz *defang* al compartir, es decir, escribe la URL de forma que nadie pueda hacer clic por error: `hxxps://cdn-invoice-sync[.]example`.
> 5. **Detección y sharing:** escribe YARA, Sigma y Snort, publícalo en la TIP y compártelo en STIX vía TAXII con su TLP.

![Pipeline de análisis de malware: del triage a las detecciones y al intercambio de IoCs](../shared/img/w12-malware-pipeline.svg)

> [!WHY] ¿Por qué estático y dinámico?
> El análisis estático es rápido y seguro, pero lo engañan el empaquetado y la ofuscación. El dinámico ve el comportamiento real, pero solo de las ramas de código que se ejecutan. Por eso se complementan.

> [!NOTE] La evasión, desde el punto de vista del analista
> Algunas muestras detectan el entorno de análisis o esperan antes de actuar, así que **un informe "limpio" del sandbox no prueba que el archivo sea benigno**. Si el EDR dice otra cosa, repite el análisis en un entorno más realista y durante más tiempo, y añade análisis estático y de memoria.

### Code stylometry: variantes, similitud y atribución {#stylometry}

Una vez que sabes qué hace la muestra, surge la pregunta de si ya la conocías. Cambiar un solo byte altera por completo el SHA-256, así que el hash exacto no sirve para reconocer parientes. Para eso existen tres técnicas.

- **Variant matching:** se usan **fuzzy hashes**, que miden parecido en lugar de igualdad. **ssdeep** da una similitud de 0 a 100. **TLSH** da una **distancia** (0 ≈ casi idénticos; mínimo 50 bytes de entrada). El **imphash** (Mandiant, 2014) es el MD5 de la lista ordenada de imports: si coincide, sugiere mismo código y misma compilación, aunque sirve poco con muestras empaquetadas.
- **Code similarity:** comparar funciones desensambladas (BinDiff, Diaphora) para hallar código reutilizado. En 2017, una similitud señalada por Neel Mehta (Google) entre una muestra temprana de WannaCry y una puerta trasera de Lazarus fue la primera pista de su origen.
- **Malware attribution:** combinar código, infraestructura, TTPs, víctimas y horarios. Tiene límites claros: el código se filtra y se comparte (*builders*) y existen las **false flags**. En 2018 Kaspersky demostró que **Olympic Destroyer** llevaba una *Rich header* copiada de Lazarus para incriminarlo.

```bash Variant matching en la práctica
ssdeep -b loader_v1.exe > known_family.txt
ssdeep -b -m known_family.txt new_sample.exe
# new_sample.exe matches known_family.txt:loader_v1.exe (88)
python3 -c "import pefile; print(pefile.PE('new_sample.exe').get_imphash())"
```

> [!EXAM] Cómo lo verás en inglés
> - *"...what the file does without executing it"* → **static analysis**; *"...observe its behavior in an isolated environment"* → **detonate** it in a **sandbox**.
> - *"The SHA-256 matches no known sample, but..."* → **fuzzy hashing / variant matching**; *"...attribute to a nation-state based solely on code similarity"* → trampa.

> [!TRAP] Distractores típicos
> - Un equipo de pruebas conectado a la red corporativa no es un sandbox aislado. Y un ssdeep de 90 prueba similitud de bytes, no autoría.

> [!QUIZ] Dos muestras con SHA-256 distintos tienen el mismo imphash y un ssdeep de 92. ¿Qué concluyes?
> Que muy probablemente son variantes de la misma familia (reutiliza sus detecciones e IoCs), pero **no** que tengan el mismo autor: el código se comparte y el parecido puede ser intencionado.

## 12. Reverse engineering {#reversing}

A veces el sandbox no basta. Quizá la muestra solo activa su parte peligrosa en una fecha concreta, o necesitas entender el protocolo con el que habla con su C2, o quieres saber cómo cifra los archivos para intentar crear un descifrador. Entonces hay que abrir el programa y leer su lógica.

**La idea en una frase:** el **reverse engineering** reconstruye la lógica de un programa compilado cuando el sandbox no basta: ramas no ejecutadas, el protocolo del C2, el cifrado (para buscar un descifrador) o un *kill switch*.

> [!ANALOGY] La grabación y la partitura
> **Disassembly** es transcribir nota a nota la grabación: es exacto, pero sin estructura (instrucciones de máquina → **assembly**). **Decompilation** es reescribir la partitura con compases y repeticiones (pseudo-C): es legible pero aproximada, porque los nombres y los comentarios se perdieron al compilar.

> [!HOW] Binario nativo frente a byte code
> 1. **Binary:** C, C++, Go o Rust se compilan a instrucciones de la CPU (en formatos PE, ELF o Mach-O). Se analizan con **Ghidra** (publicado por la NSA), IDA Pro, Binary Ninja o radare2, y con depuradores como x64dbg o GDB. El código descompilado es aproximado.
> 2. **Byte code:** Java (`.class`, `.jar`; `.dex` en Android), .NET (CIL/MSIL) y Python (`.pyc`) conservan estructura y nombres, así que se descompilan casi hasta el código fuente (**JD-GUI** o **jadx**; **ILSpy** o dnSpyEx; pycdc). Precisamente por eso los autores de malware los ofuscan.
> 3. **Packing:** una entropía alta y pocos imports delatan código comprimido o cifrado que se desempaqueta en memoria. UPX, por ejemplo, se deshace con `upx -d`.

> [!EXAM] Cómo lo verás en inglés
> - *"...malware written in .NET"* o *"...a Java JAR"* → **decompile** the **byte code**; *"...a stripped native binary"* → **disassembly**.

> [!TRAP] Distractores típicos
> - *"Decompilation recovers the exact original source"*: nunca es exacta. Y disassembly no es descomprimir ni descifrar.

## 13. Análisis de almacenamiento volátil y no volátil {#almacenamiento}

Una vez capturada la evidencia, hay que saber qué pregunta responde cada tipo de almacenamiento. Algunos ataques, como el malware *fileless* que vive solo en memoria, no dejan casi nada en disco, y otros dejan meses de historia escrita.

**La idea en una frase:** la **memoria** (*volatile*) cuenta lo que pasa ahora (procesos, conexiones, código inyectado, claves), y el **disco** (*non-volatile*) cuenta la historia (archivos, logs, registro, datos borrados).

> [!ANALOGY] La conversación y las actas
> La RAM es la conversación en una sala: si apagas la luz, se pierde. El disco son las actas: duran, pero solo recogen lo que alguien escribió, y el malware *fileless* no escribe.

Para analizar la memoria se usa **Volatility 3**, un programa que lee un volcado de RAM (un archivo `.raw` o similar) y reconstruye de él las estructuras del sistema operativo.

> [!HOW] Análisis de memoria con Volatility 3
> 1. `vol -f mem.raw windows.info` identifica el sistema (Volatility 3 descarga los símbolos de Windows que necesita).
> 2. **Procesos:** `windows.pslist` recorre la lista de procesos del kernel, y `windows.psscan` busca estructuras de proceso en toda la memoria. Si un proceso sale en `psscan` y no en `pslist`, terminó o fue **desenlazado** para ocultarse. `windows.pstree` revela relaciones como `winword.exe` → `powershell.exe`.
> 3. **Comandos y red:** `windows.cmdline` y `windows.netscan` (conexiones con su PID).
> 4. **Código inyectado:** `windows.malfind` marca la memoria privada y ejecutable que no tiene un archivo de respaldo. También existen `windows.svcscan`, `windows.hashdump`, `windows.vadyarascan` (YARA) y, en Linux, `linux.pslist` y `linux.bash`.

Este extracto de `windows.pstree` muestra una cadena clásica: Word abre PowerShell, y PowerShell abre `rundll32.exe`.

```text Extracto simplificado de windows.pstree (ejemplo del kit)
PID    PPID   ImageFileName    CreateTime (UTC)
4012   3880   WINWORD.EXE      2026-11-26 08:21:31
* 5520 4012   powershell.exe   2026-11-26 08:21:40
** 6104 5520  rundll32.exe     2026-11-26 08:22:02
```

En el disco manda la **imagen forense** (§10), y hay tres trampas que conviene conocer. La primera es el **TRIM** de los SSD, que borra los bloques liberados y destruye datos que parecían recuperables. La segunda es el **cifrado de disco**: con el equipo encendido, la clave está en la RAM, así que captura la memoria antes de apagar. La tercera es la **nube**, donde se hacen *snapshots* y se preservan los logs de la plataforma antes de que caduquen.

> [!EXAM] Cómo lo verás en inglés
> - *"...fileless malware"* o *"...full-disk encryption, still powered on"* → **memory acquisition** primero; *"...found by a memory scan but missing from the process list"* → `psscan` frente a `pslist`.

> [!TRAP] Distractores típicos
> - *"Reboot to clean it"* o *"run the antivirus first"*: destruyes o alteras la evidencia.

## 14. Network analysis {#red}

El tráfico de red es un testigo que el atacante no puede borrar fácilmente, pero guardarlo todo es carísimo. Por eso existen tres niveles de detalle, y saber cuál necesitas ahorra tiempo y almacenamiento.

**La idea en una frase:** hay tres niveles de visibilidad, de más a menos detalle: **pcap**, logs de **Zeek** y **NetFlow/IPFIX**, y el arte está en saber cuál necesitas.

> [!ANALOGY] La llamada telefónica
> El pcap es la grabación íntegra de la llamada. Zeek es la transcripción resumida (quién, qué protocolo, qué dominio, cuánto). NetFlow es la factura del teléfono: números, hora y volumen, sin contenido.

La tabla te ayuda a elegir fuente según la pregunta: si necesitas recuperar un archivo, el pcap; si buscas patrones a escala, Zeek; si te preguntan por meses de historia con poco espacio, NetFlow.

| Fuente | Contiene | Úsala para |
|---|---|---|
| **pcap** | Todo, payload incluido | Reconstruir un archivo; captura dirigida |
| **Zeek** | `conn.log`, `dns.log`, `http.log`, `ssl.log`, `files.log`... | Hunting a escala (la base de RITA) |
| **NetFlow/IPFIX** | 5-tupla (IP y puerto de origen y destino, y protocolo), bytes, tiempos | Volúmenes de meses; exfiltración |

Estas son las señales que debes buscar en ese tráfico:

- **Beaconing** y conexiones largas, como ya viste con RITA (§7.3).
- DNS con subdominios largos o de alta entropía, muchas consultas TXT o ráfagas de NXDOMAIN (**DGA**, *Domain Generation Algorithm*: malware que genera dominios al azar para encontrar su C2).
- Grandes volúmenes salientes, que pueden ser exfiltración.
- SMB, RDP o WinRM entre estaciones de trabajo, señal de movimiento lateral.
- Certificados autofirmados y huellas **JA3/JA4** (una huella de cómo negocia TLS el cliente) propias de malware.
- Protocolos en puertos ajenos.
- En `conn.log`, muchos `S0` (sin respuesta) o `REJ` (rechazado) desde un mismo origen, que indican un barrido.

Con estos comandos pasas de un pcap a las preguntas concretas: Zeek lo convierte en logs, `zeek-cut` extrae columnas y `tshark` filtra las consultas DNS.

```bash Del pcap a los logs, y de los logs a las preguntas
zeek -r /cases/IR-2026-117/ws0142.pcap     # genera conn.log, dns.log, http.log, ssl.log...
zeek-cut ts id.orig_h id.resp_h id.resp_p duration orig_bytes resp_bytes < conn.log | sort -k6 -nr | head
tshark -r /cases/IR-2026-117/ws0142.pcap -Y "dns" -T fields -e frame.time_epoch -e ip.src -e dns.qry.name
```

> [!EXAM] Cómo lo verás en inglés
> - *"...which hosts talked to the C2 over 90 days, without storing payloads"* → **NetFlow**; *"...recover the transferred file"* → **full packet capture**; *"...encrypted, but..."* → **metadata** (JA3/JA4, SNI, ritmo, volumen).

> [!TRAP] Distractores típicos
> - NetFlow no tiene payload, y el cifrado no ciega el análisis de metadatos.

## 15. Host analysis: los artefactos que cuentan qué pasó {#host}

Aunque el atacante borre su herramienta, el sistema operativo sigue anotando cosas sobre ella: que se ejecutó, que arrancó un servicio, que alguien inició sesión. Esas anotaciones se llaman artefactos, y saber dónde están es la mitad del trabajo del analista forense.

**La idea en una frase:** cada sistema deja rastros de ejecución, persistencia, sesiones y acceso a archivos, y el analista sabe dónde están y, sobre todo, **qué prueban y qué no**.

> [!ANALOGY] Las huellas de una casa
> El libro de visitas son los event logs. El cuentakilómetros del coche es Prefetch: cuántas veces y cuándo. La llave bajo el felpudo son las Run keys, y el matasellos de cada carta son las marcas MACB.

La primera tabla, la de Windows, responde a "¿dónde miro para saber si algo se ejecutó, se instaló o se movió?". Presta atención a la última columna, porque ahí está la trampa de cada artefacto.

| Artefacto (Windows) | Dónde | Qué te dice | Ojo |
|---|---|---|---|
| **Event logs** | `C:\Windows\System32\winevt\Logs\` | `4624`/`4625` logon (tipo 2 interactivo, 3 red, 10 RDP), `4672` privilegios, `4688` proceso, `4697`/`7045` servicio, `4698` tarea, `4720` cuenta, `1102` log borrado, `4104` PowerShell | Según la auditoría |
| **Sysmon** | *Sysmon/Operational* | `1` proceso (hashes, padre), `3` red, `10` acceso a proceso, `11` archivo, `13` registro, `22` DNS | Hay que instalarlo |
| **Prefetch** | `C:\Windows\Prefetch\*.pf` | **Ejecución**: veces y últimas horas (hasta 8 desde Windows 8) | Puede estar desactivado |
| **Run keys** | `HKLM` / `HKCU\...\CurrentVersion\Run` | **Persistencia** (`T1547.001`) | Y servicios, tareas, WMI |
| **$MFT** | NTFS | `$STANDARD_INFORMATION` y `$FILE_NAME`, con 4 marcas MACB cada uno | El *timestomping* suele tocar solo `$SI` |
| **Shimcache** | Colmena SYSTEM | Ejecutables que el sistema "vio" | **No prueba ejecución** |
| **Amcache** | `C:\Windows\AppCompat\Programs\Amcache.hve` | Ruta y **SHA-1** de ejecutables | Presencia ≠ ejecución |

En Linux los artefactos son más simples, porque casi todo son archivos de texto en rutas conocidas. Esta segunda tabla te dice cuáles mirar para comandos, autenticación, sesiones y persistencia.

| Artefacto (Linux) | Qué te dice |
|---|---|
| `~/.bash_history` | Comandos tecleados (se escribe al cerrar la shell; puede desactivarse) |
| `/var/log/auth.log` o `/var/log/secure` | `sudo`, SSH y fallos de autenticación |
| `/var/log/wtmp` (`last`), `/var/log/btmp` (`lastb`), `journalctl` | Sesiones e intentos fallidos |
| `/etc/cron.d/`, `/etc/systemd/system/`, `~/.ssh/authorized_keys` | Persistencia y puertas traseras |

**MACB** son las cuatro marcas de tiempo de un archivo: **M**odified (contenido), **A**ccessed, **C**hanged (la entrada de la MFT; en Linux, el inodo) y **B**orn (creación). NTFS las guarda en **UTC**. El **timestomping** (`T1070.006`) falsea esas fechas para que un archivo malicioso parezca antiguo. Como suele tocar `$SI` y no `$FN`, compararlos lo delata (a menudo, también unas fracciones de segundo a cero). Corrobora siempre con `$UsnJrnl`, Prefetch y los logs.

> [!EXAM] Cómo lo verás en inglés
> - *"...prove the tool was executed"* → **Prefetch** (+ `4688` o Sysmon `1`); Amcache y Shimcache solo corroboran.
> - *"...the attacker modified the file's timestamps"* → compara `$SI` y `$FN` en la **$MFT**; *"Event ID 1102"* → log de seguridad borrado.

> [!TRAP] Distractores típicos
> - *"Shimcache proves execution"*: no lo prueba. Y `.bash_history` puede estar vacío a propósito (`unset HISTFILE`).

> [!QUIZ] Una herramienta tiene en `$SI` fecha de creación de 2019 y en `$FN`, de ayer a las 02:14. ¿Qué piensas?
> **Timestomping**: el sistema actualiza `$FN` y es más difícil de alterar. "Ayer a las 02:14" es la llegada probable; corrobóralo.

## 16. Metadata analysis {#metadatos}

Casi todo archivo, imagen o correo lleva "etiquetas" invisibles que el usuario no escribió: quién lo creó, con qué programa, a qué hora, a veces desde qué coordenadas. En una investigación, esas etiquetas pueden decirte más que el contenido.

**La idea en una frase:** los metadatos dicen quién creó algo, con qué, cuándo y desde dónde. Se alteran con facilidad, así que son **pistas que se corroboran**, no pruebas por sí solas.

### Email header {#email-header}

Un correo es mucho más que lo que ves en pantalla. Por encima del asunto y del cuerpo viaja la cabecera (*header*), un bloque de texto donde cada servidor por el que pasa el mensaje deja su sello. Leerla bien te permite saber de dónde salió de verdad y si el remitente es quien dice ser.

> [!HOW] Cómo leer la cabecera de un correo
> 1. Las líneas **`Received:`** se leen **de abajo arriba**. Cada servidor añade la suya **encima** de las anteriores, así que la más baja es el primer salto, el origen real.
> 2. Compara `From:` (trivial de falsificar) con `Return-Path:` (el remitente de sobre, el que valida SPF) y con `Reply-To:` (adónde irían las respuestas). Si no coinciden, hay algo que investigar.
> 3. **`Authentication-Results:`** resume `spf=`, `dkim=` (`header.d=` es el dominio firmante) y `dmarc=` (si el dominio autenticado está alineado con el de `From:`). Normaliza a UTC las horas de cada salto.

```text Cabecera de ejemplo (dominios ficticios)
Return-Path: <billing@paypro-billing.example>
Received: from mx2.corp.example (10.1.1.20) by mbx01.corp.example; Thu, 26 Nov 2026 09:14:07 +0100
Authentication-Results: mx2.corp.example;
       spf=pass smtp.mailfrom=paypro-billing.example;
       dkim=pass header.d=paypro-billing.example;
       dmarc=fail header.from=paypro.example
Received: from mail.paypro-billing.example (mail.paypro-billing.example [198.51.100.23])
       by mx2.corp.example with ESMTPS; Thu, 26 Nov 2026 08:14:05 +0000
From: "PayPro Billing" <billing@paypro.example>
Reply-To: payments@paypro-billing.example
Subject: Invoice INV-20931 overdue
Message-ID: <20261126081401.77aa@mail.paypro-billing.example>
```

Lee el ejemplo así. El primer salto, el `Received:` más bajo, es `198.51.100.23`. SPF y DKIM pasan, pero para **otro** dominio (`paypro-billing.example`), así que DMARC falla: el `From:` suplanta a `paypro.example`. Y fíjate en las horas: 08:14:05 +0000 y 09:14:07 +0100 son el mismo minuto en UTC, de modo que el correo tardó apenas dos segundos en cruzar el servidor.

### Imágenes: EXIF {#exif}

El **EXIF** (*Exchangeable Image File Format*) es un bloque de datos que la cámara o el móvil escribe dentro del propio archivo de imagen. Guarda el fabricante y el modelo (`Make`, `Model`), el número de serie, el software de edición, la fecha de captura (`DateTimeOriginal`, sin zona horaria; desde Exif 2.31, `OffsetTimeOriginal` la indica) y, si estaba activo, el **GPS**. Las redes sociales suelen borrarlo al subir la foto; lo enviado por correo, chat o USB suele conservarlo.

```text exiftool IMG_4471.jpg (extracto)
Make                            : Apple
Camera Model Name               : iPhone 15 Pro
Date/Time Original              : 2026:11:24 18:47:12
Offset Time Original            : -05:00
GPS Position                    : 42 deg 21' 37.20" N, 71 deg 3' 25.80" W
```

### Audio y vídeo {#audio-video}

MP4, MOV y muchos formatos de audio guardan `creation_time`, el codificador o la aplicación y, a veces, el dispositivo y la ubicación (se leen con `exiftool`, `ffprobe` o `mediainfo`). Ante un posible **deepfake** (el "audio del CFO" que pide una transferencia urgente) se buscan incoherencias: herramienta de síntesis, recodificaciones, fechas imposibles. El forense avanzado analiza incluso la señal, como la huella **ENF** de la red eléctrica. Y siempre, antes de pagar nada, **verificación out-of-band**.

### Archivos y sistema de archivos {#metadatos-archivos}

Los documentos Office (OOXML) guardan en `docProps/core.xml` los campos `dc:creator`, `cp:lastModifiedBy` y las fechas. Los PDF guardan `Author`, `Producer` y `CreationDate`. En el sistema de archivos cuentan las marcas MACB, el propietario, `$UsnJrnl` y los **alternate data streams** (flujos de datos extra que NTFS adjunta a un archivo). Uno de ellos, `Zone.Identifier`, es la **Mark of the Web**: revela que un archivo vino de Internet y desde qué URL.

```powershell Mark of the Web de un archivo descargado
Get-Content .\Invoice_INV-20931.zip -Stream Zone.Identifier
# [ZoneTransfer]
# ZoneId=3
# HostUrl=https://cdn-invoice-sync.example/dl/INV-20931.zip
```

> [!EXAM] Cómo lo verás en inglés
> - *"...the **originating** mail server"* → el `Received:` **más bajo**; *"...where and with which device the photo was taken"* → **EXIF**; *"...downloaded from the Internet?"* → **Zone.Identifier**.

> [!TRAP] Distractores típicos
> - Leer los `Received:` de arriba abajo (la primera línea es tu propio servidor) o fiarte de `From:`.

## 17. Hardware analysis: JTAG {#jtag}

¿Qué haces cuando tienes un dispositivo IoT bloqueado o dañado, sin pantalla ni puerto USB útil, y necesitas leer lo que hay dentro? Los fabricantes dejan en sus placas una puerta de servicio para probarlas y depurarlas, y esa puerta también sirve al perito.

**La idea en una frase:** **JTAG** (**IEEE 1149.1**, *Standard Test Access Port and Boundary-Scan Architecture*) es la interfaz de prueba y depuración de las placas que, en forense, permite leer la memoria de un dispositivo cuando sus interfaces normales no sirven.

> [!ANALOGY] El conector de diagnóstico del coche
> Está pensado para que el taller lea todo lo que ocurre dentro, y el perito lo usa para leer la "caja negra". Si se deja abierto, también puede usarlo un atacante.

Físicamente, JTAG son unos pocos pines o puntos de soldadura en la placa, que se conectan a un adaptador por cables.

> [!HOW] Adquisición por JTAG
> 1. Fotografía la placa y localiza el **Test Access Port (TAP)**: **TDI**, **TDO**, **TCK**, **TMS** y, opcional, **TRST**. Si no está marcado, herramientas como JTAGulator ayudan a identificar qué pin es cuál.
> 2. Con un adaptador y software como **OpenOCD**, detén la CPU y lee la flash o la RAM.
> 3. Calcula el hash del volcado y analízalo: el firmware con `binwalk`, y también claves y datos.

Hay alternativas cuando JTAG no está disponible: **chip-off** (desoldar el chip y leerlo; es más invasivo, pero útil con placas dañadas), **ISP** (acceder a los pines de la eMMC sin desoldar) y **UART** (consola serie). Desde el lado defensivo, un JTAG abierto en producción permite extraer firmware y secretos, así que se deshabilita o se protege (objetivo 3.4).

> [!EXAM] Cómo lo verás en inglés
> - *"...extract the flash memory from a damaged or locked IoT device"* → **JTAG** (o chip-off). Pistas: *test access port*, *boundary scan*, *debug interface*.

> [!TRAP] Distractores típicos
> - JTAG exige acceso físico (no es un protocolo de red) y puede dañar el equipo, aunque menos que el chip-off.

## 18. Data recovery and extraction {#recuperacion}

Cuando borras un archivo, el sistema no limpia el disco: sería lento. Solo anota que ese espacio está libre para reutilizarlo. El contenido sigue ahí hasta que otro dato lo sobrescribe, y eso es lo que aprovecha quien recupera datos.

**La idea en una frase:** borrar casi nunca destruye. El espacio se marca como libre y el contenido sigue ahí hasta que se sobrescribe.

> [!HOW] Técnicas principales
> 1. **Por metadatos:** si la entrada de la `$MFT` o el inodo siguen ahí, se recupera el archivo con su nombre y sus fechas.
> 2. **File carving:** sin metadatos, se buscan **firmas** (*magic bytes*, los bytes con que empieza cada tipo de archivo) en el espacio no asignado: JPEG `FF D8 FF`, PNG `89 50 4E 47`, PDF `25 50 44 46`, ZIP/OOXML `50 4B 03 04`, PE `4D 5A`, ELF `7F 45 4C 46`. Las herramientas son PhotoRec, foremost, scalpel y **bulk_extractor**. El precio es que se pierden nombres y fechas, y lo fragmentado sale mal.
> 3. **Slack space** (el resto del último clúster de un archivo, que conserva datos anteriores) y **unallocated space** (el espacio marcado como libre).
> 4. **Otras fuentes:** **Volume Shadow Copies** (`vssadmin list shadows`; el ransomware las borra, `T1490`), `$Recycle.Bin`, `pagefile.sys`, `hiberfil.sys`, el versionado en la nube y los backups. En móviles, la extracción puede ser lógica, del sistema de archivos o física.

> [!EXAM] Cómo lo verás en inglés
> - *"...the file system is corrupted, but the data blocks remain"* → **file carving**; *"...vacation.jpg starts with 50 4B 03 04"* → un ZIP renombrado (**file signature analysis**).

> [!TRAP] Distractores típicos
> - La extensión no dice el tipo real del archivo, y el **TRIM** de un SSD puede hacer irrecuperable lo borrado.

## 19. Timeline reconstruction {#timeline}

Un incidente real deja rastros en una docena de sitios: el EDR, el firewall, el correo, el controlador de dominio. Cada uno tiene su reloj y su zona horaria, y si los pones uno detrás de otro sin ajustar, la historia sale al revés.

**La idea en una frase:** colocar los eventos de todas las fuentes en un eje normalizado a **UTC** para contar la historia: acceso inicial → ejecución → persistencia → movimiento lateral → exfiltración → impacto.

> [!ANALOGY] Sincronizar las cámaras de la tienda
> Si la cámara 3 va una hora adelantada (no cambió al horario de invierno), creerás que el ladrón salió antes de entrar.

> [!HOW] Construir la super timeline
> 1. **Reúne las fuentes:** EDR, eventos, `$MFT` y `$UsnJrnl`, Prefetch, registro, proxy, DNS, firewall, Zeek, correo y logs de la nube.
> 2. **Normaliza a UTC**, sabiendo cómo guarda la hora cada fuente: NTFS y `.evtx` en UTC; FAT en hora local; syslog RFC 3164 sin año ni zona (RFC 5424, con desfase); Zeek en *epoch* UTC; EXIF sin zona salvo `OffsetTimeOriginal`. Ojo al horario de verano.
> 3. **Corrige el clock skew** (el desfase del reloj de un equipo) comparando con NTP o con un evento ancla visto en dos sistemas.
> 4. **Genera la timeline** con **Plaso**, revísala (o abre el resultado en **Timesketch**), pivota alrededor de los eventos ancla y mapea los hallazgos a ATT&CK.

```bash Super timeline con Plaso (psort escribe en UTC por defecto)
log2timeline.py --storage-file IR-2026-117.plaso /cases/IR-2026-117/ws0142.E01
psort.py -o l2tcsv -w IR-2026-117.csv IR-2026-117.plaso
```

![Ejemplo de reconstrucción: eventos de fuentes con zonas horarias distintas, normalizados a UTC](../shared/img/w12-timeline.svg)

> [!EXAM] Cómo lo verás en inglés
> - *"Events from different systems appear out of sequence"* → **normalize timestamps to UTC** y verifica **NTP**; *"...many sources in one view"* → **super timeline**.

> [!TRAP] Distractores típicos
> - Mezclar horas locales sin convertirlas, o fiarte de una sola marca de tiempo, que puede estar manipulada.

## 20. Root cause analysis {#rca}

Si tras un incidente solo limpias lo que encontraste, el siguiente atacante entrará por el mismo sitio. El análisis de causa raíz pregunta por qué pudo ocurrir, no solo qué ocurrió.

**La idea en una frase:** el **RCA** (*Root Cause Analysis*) busca el control o el proceso que falló, no solo el síntoma, para que no se repita. Es el núcleo de las *lessons learned* y de **Improvement** en la Rev. 3.

> [!HOW] Técnicas que el examen nombra
> 1. **5 Whys:** encadenas "¿por qué?" hasta llegar a una causa sobre la que puedas actuar.
> 2. **Fishbone (Ishikawa):** agrupas las causas por categorías (personas, procesos, tecnología, entorno) para no quedarte con una sola. También existe el *fault tree analysis*.

> [!REAL] Los cinco porqués de un ransomware
> Servidores cifrados → con una cuenta de Domain Admin → volcada de la estación de un administrador → alcanzada por la VPN con credenciales robadas → porque un grupo heredado no exigía MFA → por una excepción de 2023 sin caducidad ni revisión. **Causa raíz:** la gobernanza de excepciones (y las cuentas privilegiadas en estaciones normales). **Acciones** con responsable y fecha: MFA sin excepciones, caducidad de excepciones, administración por niveles con PAW, nuevas detecciones.

> [!EXAM] Cómo lo verás en inglés
> - *"...prevent recurrence"*, *"underlying cause"* → **root cause analysis**; entregables: **after-action report**, *corrective actions*.

> [!TRAP] Distractores típicos
> - Pararse en "el usuario hizo clic". El RCA es **blameless** (sin culpables) y busca controles que fallaron, a menudo varios.

## 21. Preparedness exercises {#ejercicios}

Un plan de respuesta que nadie ha probado es una hipótesis. Los ejercicios sirven para descubrir sus fallos un martes tranquilo y no durante un ataque real.

**La idea en una frase:** los ejercicios prueban el plan, las personas y la tecnología **antes** del incidente, de menor a mayor realismo. El **tabletop** es leer el guion en la mesa, el funcional es el ensayo general y el **full-scale** es la función con público.

La tabla te ayuda a decidir qué ejercicio encaja con cada objetivo: si el enunciado habla de decisiones y comunicación sin tocar producción, es un tabletop; si habla de restaurar o ejecutar un playbook, es funcional; si habla de conmutar sistemas reales, es full-scale.

| Ejercicio | Qué es | Para qué |
|---|---|---|
| **Tabletop (TTX)** | Debate guiado sobre un escenario con *injects* | Roles, decisiones y comunicación, sin tocar producción |
| **Simulation / functional** | Práctica controlada (restaurar un backup, un playbook en un *cyber range*) | Capacidades técnicas y tiempos |
| **Full-scale** | Sistemas y equipos reales (conmutar al sitio de DR) | Máximo realismo, riesgo y coste |

El HSEEP de FEMA (*Homeland Security Exercise and Evaluation Program*) los divide en *discussion-based* (tabletops, talleres) y *operations-based* (*drills*, funcionales, *full-scale*), y NIST SP 800-84 trata estos programas. Todos acaban en un **after-action report**, el documento donde se anota qué salió bien y qué hay que corregir.

> [!EXAM] Cómo lo verás en inglés
> - *"...validate the IR plan with executives at minimal cost and no production impact"* → **tabletop exercise**; *"...verify backups restore within the RTO"* → **simulation / functional test**.

> [!TRAP] Distractores típicos
> - Un tabletop no prueba controles técnicos, solo decisiones y coordinación.

## 22. Threat response y CWPP {#threat-response}

Has confirmado que hay un atacante activo. Cada acción que tomes tiene un coste: aislar un equipo deja sin servicio a un usuario, apagarlo destruye la memoria, bloquear un indicador avisa al atacante. La respuesta buena es la que frena el daño sin perder evidencia.

**La idea en una frase:** la **threat response** son las acciones que el análisis justifica contra una amenaza activa: contener, erradicar y recuperar de forma **proporcionada**, **coordinada** y sin destruir evidencia.

La tabla compara las cuatro acciones de contención más habituales según su ventaja y su precio. Cuando un enunciado pida "la mejor" o "la primera" acción, esta es la balanza que debes aplicar.

| Acción | Ventaja | Precio |
|---|---|---|
| **Aislar el host desde el EDR** | Rápido, remoto, conserva la RAM | El usuario pierde servicio |
| **Deshabilitar la cuenta y revocar sesiones y tokens** | Corta el acceso por identidad, también en la nube | Puede romper servicios |
| **Bloquear IoCs** (firewall, proxy, **DNS sinkhole**) | Inmediato; el sinkhole revela quién conecta | Los IoCs cambian |
| **Apagar** | Lo detiene todo | Pierde la evidencia volátil: último recurso |

Después de contener viene la **erradicación**: quitar la persistencia, reconstruir desde imágenes conocidas, parchear el vector de entrada y rotar credenciales (si se robó el hash de `krbtgt`, la cuenta que firma los tickets de Kerberos, se restablece dos veces). Luego llega la **recuperación**: copias limpias, reconexión por fases y vigilancia reforzada, con SOAR para lo repetible.

### Cloud workload protection platform (CWPP) {#cwpp}

Un contenedor puede vivir solo unos minutos y desaparecer con toda su evidencia cuando el orquestador lo destruye. Las herramientas de siempre, pensadas para servidores que duran años, llegan tarde.

Una **CWPP** (*Cloud Workload Protection Platform*) protege **cargas de trabajo** (VMs, contenedores, Kubernetes, serverless) en local y en varias nubes: escaneo de imágenes, protección en *runtime* (mientras se ejecutan), *allowlisting*, integridad de archivos y microsegmentación. En respuesta a incidentes, como un contenedor puede vivir minutos, **captura telemetría y evidencia antes de que el orquestador lo destruya**, y puede contener por sí sola (matar el contenedor, aislar el pod). No la confundas con **CSPM** (configuración de la nube), **CNAPP** (que combina ambas) ni **CASB** (uso de SaaS).

```bash Contenedor sospechoso: preservar antes de destruir
kubectl cordon worker-07                                   # no programar más pods en el nodo
docker diff 3f2a9c1b7e44                                   # qué archivos cambiaron en el contenedor
docker commit 3f2a9c1b7e44 evidence/ir-2026-117:web-7f9    # conservar su estado como imagen
```

> [!EXAM] Cómo lo verás en inglés
> - *"...protect containers and VMs across multiple clouds at runtime"* → **CWPP** (un bucket público es cosa de **CSPM**); *"...containment that preserves evidence"* → **isolate the host**.

> [!TRAP] Distractores típicos
> - Contener IoC a IoC según aparecen alerta al atacante: coordina la contención (§4).

## 23. Insider threat {#insider}

Los controles de seguridad suelen mirar hacia fuera, pero hay quien ya está dentro con las llaves en la mano. Un empleado, un contratista o un socio tiene acceso legítimo, y por eso lo que haga con él no dispara las alertas habituales.

**La idea en una frase:** una **insider threat** procede de alguien con acceso legítimo (empleado, contratista, socio) que, con intención o sin ella, daña a la organización. Cuesta detectarla porque su acceso está **autorizado**.

> [!ANALOGY] El cajero del banco
> No puedes impedir que el cajero toque el dinero, pero sí arquear la caja (auditoría), exigir dos llaves (control dual) y fijarte en que, tras dimitir, sale con una bolsa más grande de lo normal.

- **Tipos:** **malicious** (con mala intención), **negligent** (por descuido) y **compromised** (un tercero usa sus credenciales). Descarta este último antes de acusar a nadie.
- **Indicadores:** accesos ajenos a su rol u horario, descargas masivas, uso de nube personal o USB, reenvíos a correo personal. Y, vía RR. HH., una dimisión, conflictos o incumplimientos.
- **Detección y prevención:** **UEBA** + **DLP** (*Data Loss Prevention*) + logs de acceso y PAM, junto con mínimo privilegio, separación de funciones, rotación, vacaciones obligatorias y un **offboarding** (proceso de baja) inmediato.

> [!HOW] Cómo se investiga
> 1. Con un **programa multidisciplinar**: seguridad, RR. HH., legal, privacidad y dirección.
> 2. Con **discreción**: sin confrontar ni avisar al sospechoso, y con *need-to-know*, es decir, solo lo sabe quien lo necesita.
> 3. **Preservando la evidencia** con cadena de custodia (y legal hold) antes de cualquier acción laboral.
> 4. Sobre una **base legal** (AUP con aviso de monitorización, privacidad, derecho laboral). RR. HH. y legal deciden las acciones.

> [!EXAM] Cómo lo verás en inglés
> - *"An employee who resigned is downloading large volumes of source code"* → **preserve evidence**, **involve HR and legal**, restringe con discreción. Colocaciones: *disgruntled employee*, *separation of duties*, *mandatory vacation*.

> [!TRAP] Distractores típicos
> - *"Confront the employee immediately"* o borrar su portátil para reasignarlo: destruye evidencia y viola el legal hold.

## 24. Comparativas y decisiones {#decisiones}

Esta tabla es el repaso final de la semana: cada fila toma una frase típica de enunciado y te dice a qué concepto apunta. Si dudas entre dos opciones en el examen, vuelve a ella.

| Si el escenario dice... | Piensa en... |
|---|---|
| *No alerts, but an ISAC report describes TTPs targeting us* | **Hypothesis-based threat hunt** |
| *Detect lateral movement with near-zero false positives* | **Honeytokens** internos |
| *Standard CTI format* / *automated exchange over HTTPS* | **STIX** / **TAXII** |
| *Logs, any SIEM* · *files or memory* · *Zeek, periodic connections* · *packets* | **Sigma** · **YARA** · **RITA** · **Snort** |
| *Unknown hash, behaves like a known family* | **Fuzzy hashing**, imphash |
| *Malware only in memory* / *disk encrypted, system on* | **Capturar la memoria primero** |
| *Evidence must hold up in court* | **Chain of custody**, imagen, hash, write blocker |
| *Events out of order across systems* | **Normalizar a UTC**, verificar NTP |
| *Employee resigned and is mass-downloading* | **Insider threat**: preservar, RR. HH. + legal |

## Resumen en inglés (Read it like the exam) {#resumen-en}

**Threat hunting** is a **proactive**, **hypothesis-driven** search for adversaries that existing controls missed; every finding becomes a new **detection**. **Internal sources** include **adversary emulation**, **internal reconnaissance**, **hypothesis-based searches**, **honeypots**, **honeynets** and **UEBA**; **external sources** include **OSINT**, **dark web monitoring** and **ISACs**, rated with **reliability factors** such as the **Admiralty code** and shared under **TLP 2.0**. **OPSEC** avoids **tipping off** the adversary. A **TIP** aggregates, scores and disseminates indicators; **STIX** is the format and **TAXII** the transport. **Sigma** targets logs, **YARA** files and memory, **RITA** beaconing in Zeek logs, and **Snort** packets. **Indicators of attack** focus on **TTPs**, the top of the **Pyramid of Pain**.

During **incident response**, analysts **detonate** samples in a **sandbox**, **extract IoCs**, use **fuzzy hashing** for **variant matching** and treat **attribution** with caution. **Reverse engineering** applies **disassembly** and **decompilation** to **binaries** and **byte code**. Evidence is collected in **order of volatility** under a **chain of custody**; analysts examine memory, disk, network, host artifacts and **metadata**, use **JTAG** on embedded hardware, **carve** deleted files and **normalize timestamps to UTC** to rebuild the **timeline** before a **root cause analysis**. **Tabletop exercises**, a **CWPP** and HR-legal coordination for **insider threats** complete the picture.

## Glosario de la semana {#glosario}

:::glossary w12

## Cobertura de objetivos {#cobertura}

| Sub-tema oficial (EN) | Dónde se explica |
|---|---|
| **4.3** Internal intelligence sources: Adversary emulation engagements, Internal reconnaissance | [§2](#adversary-emulation), [§2](#internal-recon) |
| Hypothesis-based searches | [§1](#threat-hunting) |
| Honeypots, Honeynets | [§2](#honeypots) |
| User behavior analytics (UBA) | [§2](#uba) |
| External intelligence sources: OSINT, Dark web monitoring, ISACs | [§3](#intel-externa) |
| Reliability factors | [§3](#fiabilidad), [TLP](#tlp) |
| Counterintelligence and operational security | [§4](#contrainteligencia) |
| Threat intelligence platforms (TIPs): Third-party vendors | [§5](#tip) |
| IoC sharing: STIX, TAXII | [§6](#stix-taxii) |
| Rule-based languages: Sigma, YARA, RITA, Snort | [§7.1](#sigma), [§7.2](#yara), [§7.3](#rita), [§7.4](#snort) |
| Indicators of attack: TTPs | [§8](#ioa-ttp) |
| **4.4** Malware analysis: Detonation, IoC extractions, Sandboxing | [§11](#malware) |
| Code stylometry: Variant matching, Code similarity, Malware attribution | [§11](#stylometry) |
| Reverse engineering: Disassembly and decompilation, Binary, Byte code | [§12](#reversing) |
| Volatile/non-volatile storage analysis | [§10](#evidencia), [§13](#almacenamiento) |
| Network analysis · Host analysis | [§14](#red) · [§15](#host) |
| Metadata analysis: Email header, Images, Audio/video, Files/filesystem | [§16](#email-header), [EXIF](#exif), [audio/vídeo](#audio-video), [archivos](#metadatos-archivos) |
| Hardware analysis: JTAG | [§17](#jtag) |
| Data recovery and extraction | [§18](#recuperacion) |
| Threat response | [§9](#ciclo-ir), [§22](#threat-response) |
| Preparedness exercises | [§21](#ejercicios) |
| Timeline reconstruction · Root cause analysis | [§19](#timeline) · [§20](#rca) |
| Cloud workload protection platform (CWPP) | [§22](#cwpp) |
| Insider threat | [§23](#insider) |

## Practica {#practica}

- [Preguntas interactivas 4.3](../evaluaciones/practica.html?obj=4.3) · [Preguntas interactivas 4.4](../evaluaciones/practica.html?obj=4.4)
- Labs: [Lab 05 — Detection engineering with Sigma, YARA & Snort](../labs/lab-05-sigma-rules/index.html) · [Lab 06 — Ransomware night shift](../labs/lab-06-incident-response/index.html) · [Lab 15 — Forensics & timeline](../labs/lab-15-forensics/index.html)
- Plan de la semana: [README](README.md)
