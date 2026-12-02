# Semana 12 — Threat hunting, inteligencia de amenazas y análisis para la respuesta a incidentes (Threat hunting, threat intelligence & incident response analysis)

> [!KEY] Qué vas a dominar
> Primero, a **cazar** en vez de esperar alertas: de dónde sale la inteligencia, cuánto fiarte, cómo se comparte (**STIX/TAXII**, **TLP**) y cómo se vuelve detección (**Sigma, YARA, RITA, Snort**). Después, el análisis de un incidente abierto: malware, memoria, disco, red, host, metadatos, hardware, timeline y causa raíz, dentro del ciclo de **NIST SP 800-61**. El examen lo plantea como escenarios donde eliges la acción **FIRST** o **BEST** sin destruir evidencia ni alertar al atacante.
> **Objetivos CAS-005:** 4.3 (Given a scenario, apply threat-hunting and threat intelligence concepts) · 4.4 (Given a scenario, analyze data and artifacts in support of incident response activities)

:::toc

## 0. Fundamentos previos {#fundamentos}

> [!TIP] Repaso exprés
> Si algo de esta sección te suena nuevo, repásalo en la Semana 00: [CySA+ · IoC, inteligencia y frameworks](../semana-00-nivelacion/teoria-cysa-plus.md#cy-ioc) · [CySA+ · threat hunting](../semana-00-nivelacion/teoria-cysa-plus.md#cy-hunting) · [CySA+ · análisis de malware](../semana-00-nivelacion/teoria-cysa-plus.md#cy-malware) · [CySA+ · respuesta a incidentes](../semana-00-nivelacion/teoria-cysa-plus.md#cy-ir) · [PenTest+ · purple teaming](../semana-00-nivelacion/teoria-pentest-plus.md#pt-purple).

- **Event → alert → incident.** Un **event** es cualquier suceso observable; una **alert**, un evento que una regla considera sospechoso; un **incident**, algo que compromete o amenaza de forma inminente la confidencialidad, la integridad o la disponibilidad. El **triage** decide.
- **False negative:** un ataque real sin alerta; justo lo que busca el hunting.
- **IoC frente a IoA.** Un **indicator of compromise** es un artefacto de una intrusión ya ocurrida (hash, IP de C2, dominio); un **indicator of attack** describe un comportamiento, sea cual sea la herramienta.
- **TTPs:** **tactic** = el objetivo (*persistence*); **technique** = cómo se logra (*Registry Run Keys*, `T1547.001`); **procedure** = la implementación concreta de un grupo. **MITRE ATT&CK** las cataloga.
- **Inteligencia** **strategic** (dirección), **operational** (campañas y actores) y **tactical** (IoCs y firmas), con su ciclo: *requirements → collection → processing → analysis → dissemination → feedback*.

> [!NOTE] ATT&CK cambia: aprende la lógica, no el número
> En ATT&CK v20 (octubre de 2026), Enterprise tiene 15 tácticas: `TA0005`, antes **Defense Evasion**, se llama **Stealth**, y la nueva **Defense Impairment** (`TA0112`) agrupa las técnicas que desactivan defensas. El temario (2024) aún dice *defensive evasion*.

## 1. Threat hunting: buscar lo que tus alertas no ven {#threat-hunting}

**La idea en una frase:** el **threat hunting** es la búsqueda **proactiva**, guiada por una **hipótesis**, de adversarios que ya están dentro y que tus controles no detectaron. Parte de la mentalidad **assume breach**.

> [!ANALOGY] El vigilante y el detective
> Las alarmas (SIEM, EDR, IDS) suenan cuando alguien rompe un cristal conocido. El **hunter** es el detective que no espera: piensa "si yo hubiera entrado por el garaje, ¿qué huellas dejaría?" y va a buscarlas. Si encuentra al ladrón, abre un incidente; si ve que el garaje no tiene sensor, instala uno.
> *Dónde se rompe:* el detective sabe que hubo crimen; el hunter no. Un hunt sin hallazgos **no** es un fracaso: confirma la ausencia de esa actividad y deja visibilidad o reglas nuevas.

> [!HOW] El *Threat Hunting Loop* (Sqrrl)
> 1. **Create a hypothesis** comprobable, a partir de inteligencia, ATT&CK o experiencia: *"Un actor con credenciales válidas instala servicios remotos, al estilo PsExec, en los servidores de finanzas."*
> 2. **Investigate via tools and techniques:** eliges los datos que la confirmarían o refutarían (procesos del EDR, `4624` tipo 3, `7045`, logs SMB de Zeek) y aplicas consultas, **stacking** (contar valores y mirar los raros) y comparación con la **baseline**.
> 3. **Uncover new patterns and TTPs:** si hay actividad maliciosa, pasa a IR; si no, documentas qué revisaste y qué huecos hay.
> 4. **Inform and enrich analytics:** lo aprendido se automatiza (una regla Sigma, un log que faltaba) y nace otra hipótesis.

![Ciclo de threat hunting: de la hipótesis a la detección automática, alimentado por fuentes internas y externas](../shared/img/w12-hunting-loop.svg)

El marco **PEAK** de Splunk (2023) distingue hunts **hypothesis-driven**, **baseline** (desviaciones de lo normal) y **model-assisted** (machine learning); también verás el **intel-driven** o *IoC sweep*.

> [!WHY] ¿Por qué cazar si ya tienes un SIEM?
> Porque las detecciones solo cubren lo que alguien imaginó. Con credenciales válidas y herramientas del sistema (*living off the land*), un atacante puede pasar semanas sin disparar nada: es el **dwell time**. Cazar lo reduce y convierte cada hallazgo en detección permanente, si hay datos centralizados y retenidos (los *threat-hunting enablers* del objetivo 2.3).

> [!REAL] Stacking en KQL (Microsoft Defender XDR)
> ```kql
> DeviceProcessEvents
> | where Timestamp > ago(30d)
> | where InitiatingProcessFileName =~ "winword.exe"
> | summarize Equipos = dcount(DeviceName), Veces = count() by FileName
> | order by Equipos asc
> ```
> Lo frecuente (`splwow64.exe`, la impresión) es ruido; un `powershell.exe` en dos equipos es la pista.

> [!EXAM] Cómo lo verás en inglés
> - Colocaciones: *proactively **hunt** for threats*, *test a hypothesis*, *assume breach*, *reduce **dwell time***, *pivot on an indicator*.
> - *"No alerts fired, but an ISAC report describes TTPs targeting the sector. What should the team do FIRST?"* → un **hypothesis-based threat hunt** con esas TTPs.

> [!TRAP] Distractores típicos
> - **Vulnerability scan** o **pentest** buscan debilidades, no adversarios presentes; **alert triage** es reactivo.
> - Revisar logs al azar no es hunting: sin hipótesis ni datos no refutas nada.

> [!QUIZ] Un hunt de dos semanas no encontró nada. ¿Fue tiempo perdido?
> No. Documentas el alcance y lo aprendido: quizá faltaban logs, o la consulta puede ser una regla programada.

## 2. Fuentes de inteligencia internas {#intel-interna}

**La idea en una frase:** nadie más ve tus logs, tus usuarios ni tus activos; la **internal intelligence** aporta un contexto que ningún feed externo da.

### Adversary emulation engagements {#adversary-emulation}

Un equipo ofensivo reproduce las TTPs documentadas de una amenaza relevante para ti con un plan basado en ATT&CK (la *Adversary Emulation Library* de MITRE, **MITRE Caldera**, **Atomic Red Team**); si red y blue colaboran en tiempo real, es **purple teaming**. El pentest pregunta "¿por dónde se entra?"; la emulación, "si *este* adversario hace *esto*, ¿lo vemos?", y produce una matriz de técnicas detectadas y no detectadas.

### Internal reconnaissance {#internal-recon}

Dos caras: **hacerte reconocimiento a ti mismo** (activos y cuentas sin gestionar, servicios expuestos, rutas de escalada en Active Directory con **BloodHound**: la *friendly intelligence*) y **detectar el reconocimiento interno del atacante** (táctica *Discovery*: consultas LDAP masivas, `net group "Domain Admins" /domain`, barridos internos).

### Honeypots, honeynets y honeytokens {#honeypots}

> [!ANALOGY] El billete marcado
> Un banco deja en la caja billetes marcados que nadie debería tocar. No impiden el robo, pero si aparece uno, sabes con certeza que lo hubo. Un **honeytoken** es ese billete: un dato sin uso legítimo cuyo uso ya es una alerta.

- **Honeypot:** un sistema señuelo (un SSH o RDP falso); toda interacción es sospechosa, así que apenas da falsos positivos. *Low-interaction* (emula servicios) o *high-interaction* (sistema real instrumentado: más inteligencia, más riesgo).
- **Honeynet:** una red de honeypots que simula un segmento creíble para observar movimiento lateral y TTPs completas.
- **Honeytoken:** una credencial falsa en un script, claves de API sin uso (**Canarytokens**, de Thinkst), un registro falso en la base de clientes.

Aíslalos, controla su salida y no pongas datos reales.

### User behavior analytics (UBA/UEBA) {#uba}

**UBA** (o **UEBA**, si modela también hosts y cuentas de servicio) aprende una **baseline** por usuario y grupo de pares y puntúa las desviaciones: dos países en una hora (**impossible travel**), descargas 40 veces superiores a lo habitual, una cuenta de servicio con sesión interactiva.

> [!EXAM] Cómo lo verás en inglés
> - *"...validate whether our controls detect the TTPs of the actor targeting our industry"* → **adversary emulation**.
> - *"...detect lateral movement with minimal false positives"* → **honeytokens** (*deception*: *decoy*, *lure*, *canary*); *"...logins from two continents in 30 minutes"* → **UEBA**.

> [!TRAP] Distractores típicos
> - Un honeypot **detecta**, no previene; y para ver movimiento lateral va **dentro** de la red.

> [!QUIZ] ¿Por qué la cuenta falsa `svc_backup_old` escrita en un script da alertas de tan alta fidelidad?
> Porque nadie legítimo la usa: cualquier intento implica que alguien leyó el script y prueba credenciales robadas.

## 3. Fuentes externas y fiabilidad {#intel-externa}

**La idea en una frase:** fuera hay muchísima inteligencia, con fiabilidad y reglas de difusión distintas; evalúala antes de actuar.

- **OSINT:** avisos de CISA (y su catálogo **KEV**), blogs de fabricantes, feeds abiertos (**abuse.ch**: URLhaus, MalwareBazaar, ThreatFox) y **certificate transparency logs** (crt.sh) para ver dominios parecidos al tuyo.
- **Dark web monitoring:** foros, mercados y **leak sites** de ransomware: credenciales filtradas (a menudo por *infostealers*) o un **initial access broker** que vende acceso a tu VPN. Suele hacerlo un proveedor, con supervisión legal.
- **ISACs:** organizaciones sectoriales creadas por los operadores de infraestructura crítica (FS-ISAC, Health-ISAC, E-ISAC, MS-ISAC...) que distribuyen inteligencia a sus miembros, muchas con alertas 24/7: relevancia sectorial y una comunidad de confianza.

### Reliability factors: ¿cuánto me fío? {#fiabilidad}

> [!ANALOGY] El informante de la película policiaca
> El comisario valora por separado **quién** habla y **qué** dice: un informante infalible puede traer un rumor sin confirmar, y un desconocido, un dato ya comprobado.

El **Admiralty code** (o **NATO System**) asigna una letra a la fuente y un número a la información, **por separado**:

| Source reliability | Significado | Information credibility | Significado |
|---|---|---|---|
| **A** | Completely reliable | **1** | Confirmed by other sources |
| **B** | Usually reliable | **2** | Probably true |
| **C** | Fairly reliable | **3** | Possibly true |
| **D** | Not usually reliable | **4** | Doubtful |
| **E** | Unreliable | **5** | Improbable |
| **F** | Reliability cannot be judged | **6** | Truth cannot be judged |

"**B2**" = fuente normalmente fiable, información probablemente cierta. Otros factores: **timeliness** (una IP de C2 antigua ya estará reasignada), **relevance**, **accuracy** (falsos positivos) y **confidence** (en STIX, de 0 a 100).

### Traffic Light Protocol (TLP 2.0) {#tlp}

El **TLP** de FIRST dice con quién puedes compartir; la versión 2.0 rige desde agosto de 2022 (CISA la adoptó el 1 de noviembre de 2022):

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
> - **TLP:WHITE** no existe en 2.0 (es **TLP:CLEAR**), y TLP no cifra: es una instrucción de difusión. *Hack back* al C2: ilegal y peligroso.

> [!QUIZ] Un feed nuevo informa de una IP que tu sandbox ya vio contactar con el malware. ¿Cómo lo calificas?
> **F1**: no puedes juzgar una fuente nueva, pero otra fuente (tu sandbox) confirma la información.

## 4. Contrainteligencia y OPSEC {#contrainteligencia}

**La idea en una frase:** mientras investigas al adversario, él te observa; la **counterintelligence** detecta, engaña y frustra su recolección sobre ti, y la **OPSEC** evita que tu investigación te delate.

> [!ANALOGY] Vigilar al vecino sin tocarle el timbre
> Si sospechas de tu vecino, no llamas para preguntárselo: lo alertarías y destruiría las pruebas. Observas con discreción y actúas sobre todo a la vez.

**Contrainteligencia:** detectar el reconocimiento externo (escaneos dirigidos, dominios parecidos), usar **deception** (señuelos que delatan a quien los usa) y regalar menos (metadatos en documentos públicos, ofertas de empleo con tus versiones exactas).

**OPSEC de la investigación** (*"without tipping off the threat actor"*):
1. **No subas muestras dirigidas a sandboxes públicos** (el atacante vigila si aparecen y pueden llevar datos tuyos): busca por **hash** y usa un sandbox privado.
2. **No toques su infraestructura desde IPs corporativas:** entornos aislados y **sock puppets** (cuentas de investigación aprobadas por legal).
3. **Comunícate out-of-band** si el correo o el chat pueden estar comprometidos (CISA lo recomienda ante ransomware).
4. **Contén de forma coordinada:** bloquear IoCs uno a uno avisa al atacante.

> [!EXAM] Cómo lo verás en inglés
> - *"...the attacker may be monitoring email"* → **out-of-band communications**; *"...check the sample without alerting the adversary"* → **search by hash**.

> [!TRAP] Distractores típicos
> - *"Upload the sample to a public sandbox"* o *"email all staff the IoCs"*: rompen la OPSEC.

## 5. Threat intelligence platforms (TIPs) y proveedores {#tip}

**La idea en una frase:** una **TIP** es la redacción central de tu inteligencia: recibe feeds, los limpia, los enriquece, los puntúa y los distribuye.

> [!ANALOGY] La redacción de un periódico
> Llegan cables repetidos de muchas agencias; la redacción elimina duplicados, verifica, añade contexto y da a cada lector lo que necesita.

> [!HOW] Qué hace una TIP
> 1. **Aggregate** feeds (STIX/TAXII, CSV, API, avisos de ISACs) y **deduplicate**: el mismo dominio de cinco fuentes queda en un objeto con cinco *sightings*.
> 2. **Enrich** (whois, DNS pasivo, familias, TTPs), **score & age** (confianza y caducidad: **indicator aging**) y **correlate** con tu telemetría.
> 3. **Disseminate** a SIEM, EDR, firewall y DNS (a menudo vía SOAR) y comparte respetando el TLP.

Ejemplos: **MISP** y **OpenCTI** (código abierto). Para elegir **third-party vendors**, valora relevancia, **fidelity** (falsos positivos), contexto, integración (STIX/TAXII 2.1), licencias de redistribución y coste.

> [!EXAM] Cómo lo verás en inglés
> - *"...aggregate, deduplicate and score indicators from multiple feeds and push them to the firewall"* → **TIP**; *"...overwhelmed by low-fidelity indicators"* → mejores fuentes, **scoring** y **aging**.

> [!TRAP] Distractores típicos
> - TIP ≠ SIEM: el SIEM correlaciona **tus eventos**; la TIP gestiona **inteligencia** y alimenta al SIEM.

## 6. Compartir IoCs: STIX 2.1 y TAXII 2.1 {#stix-taxii}

**La idea en una frase:** **STIX** (*Structured Threat Information eXpression*) es el **idioma**: JSON estándar para describir inteligencia y sus relaciones. **TAXII** (*Trusted Automated eXchange of Intelligence Information*) es el **transporte**: una API REST sobre HTTPS para intercambiarla. Ambos son de OASIS.

> [!ANALOGY] El formulario y la mensajería
> STIX es el formulario estándar de denuncia que cualquier comisaría entiende; TAXII, la mensajería entre comisarías, con buzones temáticos a los que te suscribes.
> *Dónde se rompe:* STIX puede viajar sin TAXII (un *bundle* por correo), y TAXII está pensado para STIX sin limitarse a él.

> [!HOW] Las piezas de STIX 2.1
> 1. **SDOs**, 18 tipos: `attack-pattern`, `campaign`, `course-of-action`, `grouping`, `identity`, `indicator`, `infrastructure`, `intrusion-set`, `location`, `malware`, `malware-analysis`, `note`, `observed-data`, `opinion`, `report`, `threat-actor`, `tool`, `vulnerability`.
> 2. **SCOs:** hechos técnicos sin juicio (`file`, `ipv4-addr`, `domain-name`, `url`...).
> 3. **SROs**, solo dos: **`relationship`** (un verbo entre objetos: `indicates`, `uses`, `attributed-to`, `variant-of`...) y **`sighting`** ("esto se vio aquí, N veces": `sighting_of_ref`, `where_sighted_refs`, `count`).
> 4. Todo objeto lleva `type`, `spec_version`, `id` (`tipo--UUID`), `created` y `modified`; un **indicator** exige además `pattern`, `pattern_type` (`stix`, `sigma`, `snort`, `yara`...) y `valid_from`.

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

> [!HOW] El recorrido de un cliente TAXII 2.1
> 1. **Discovery:** `GET /taxii2/` devuelve los **API Roots** (cada uno suele ser un grupo de confianza).
> 2. **Collections:** `GET {api-root}/collections/` lista los repositorios que puedes leer o escribir.
> 3. **Objects:** `GET {api-root}/collections/{id}/objects/?added_after=...` descarga lo nuevo; un `POST` publica lo tuyo.
> 4. Todo va por **HTTPS** con `Accept: application/taxii+json;version=2.1`. Los *channels* (publicación-suscripción) están reservados sin definir: el modelo real es **request-response**.

```bash Sondear una collection TAXII 2.1 con curl
curl -u isac_member:**** \
  -H "Accept: application/taxii+json;version=2.1" \
  "https://cti.isac.example/health/collections/6a71c844-cb07-463c-ba24-fc4bf3e8a652/objects/?added_after=2026-11-27T00:00:00Z&match[type]=indicator"
```

![STIX describe la inteligencia como un grafo de objetos y relaciones; TAXII la transporta por HTTPS desde las collections](../shared/img/w12-stix-taxii.svg)

> [!WHY] ¿Por qué separar formato y transporte?
> Sin formato común nada se automatiza; sin transporte común, cada intercambio es un correo con un CSV. Separados, tu TIP habla STIX venga por donde venga.

> [!EXAM] Cómo lo verás en inglés
> - *"...a **standardized format** to describe actors, indicators and their relationships"* → **STIX**; *"...**automatically exchange** CTI over HTTPS / poll a collection"* → **TAXII**; *"...an indicator was observed in our environment"* → **sighting**.

> [!TRAP] Distractores típicos
> - STIX **no** es un protocolo y TAXII **no** es un formato; tampoco confundas STIX con **SCAP** (OVAL, XCCDF) ni con **Sigma**.

> [!QUIZ] ¿Qué objeto STIX usas para decirle al ISAC que has visto su indicador en tu red esta mañana?
> Un **sighting**: `sighting_of_ref` al indicator y `where_sighted_refs` a tu `identity`, con `first_seen`, `last_seen` y `count`.

## 7. Lenguajes de reglas: Sigma, YARA, RITA y Snort {#reglas}

**La idea en una frase:** cada lenguaje de detección mira un tipo de dato distinto; elegir bien empieza por preguntarte **qué estás inspeccionando**.

> [!ANALOGY] Cuatro especialistas en el aeropuerto
> **Sigma** es la receta universal que cada cocina (cada SIEM) traduce a su idioma. **YARA** es el perro que olfatea maletas (archivos) en busca de un olor concreto. **RITA** es el auditor que descubre en los extractos un cargo de 9,99 € cada 60 segundos. **Snort/Suricata** es el control de pasaportes que examina a cada viajero (paquete).
> *Dónde se rompe:* cada especialista solo ve su propio tipo de dato.

![Qué inspecciona cada lenguaje de reglas: logs (Sigma), archivos y memoria (YARA), logs de Zeek (RITA) y paquetes (Snort/Suricata)](../shared/img/w12-rule-languages.svg)

### 7.1 Sigma: una regla para cualquier SIEM {#sigma}

**Sigma** es un formato abierto en YAML para detecciones sobre **logs**, independiente del producto. No se ejecuta tal cual: **pySigma** (`sigma-cli`) la convierte a la consulta de tu SIEM con un **backend** (Splunk, Elastic, Sentinel...) y un **pipeline** que adapta los nombres de campo.

> [!HOW] Anatomía de una regla Sigma
> 1. **Metadatos:** `title` (obligatorio), `id`, `status`, `description`, `author`, `date` y `tags` (`attack.t1059.001`).
> 2. **`logsource`** (obligatorio): `category` (`process_creation`), `product` (`windows`), `service` (`sysmon`).
> 3. **`detection`** (obligatorio): bloques con nombre (**selections**); dentro de un bloque las claves son **AND**, y una lista de valores es **OR**.
> 4. **Modifiers:** `|contains`, `|startswith`, `|endswith`, `|all`, `|re`, `|cidr`, `|windash`. **Sin modificador, la comparación es exacta.**
> 5. **`condition`** (`selection and not filter`, `all of selection_*`), **`falsepositives`** y **`level`** (de `informational` a `critical`).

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

Se lee: Office como padre **y** PowerShell como hijo **y** un parámetro de comando codificado (`|windash` cubre también `/e`). Se convierte con `sigma convert -t splunk -p sysmon office_encoded_powershell.yml`.

> [!EXAM] Cómo lo verás en inglés
> - *"...share detection logic with partners that use **different SIEM** products"* → **Sigma** (*vendor-agnostic*).
> - *"...the rule never triggers although the activity is present"* → revisa `logsource`, **modifiers** (¿falta `contains`?) y `condition`.

> [!TRAP] Distractores típicos
> - Sigma no es un SIEM ni inspecciona paquetes o binarios: es un formato que se convierte.
> - Reducir falsos positivos desactivando la regla o filtrando `User: SYSTEM` crea puntos ciegos: filtra por algo específico (ruta, firmante, hash).

### 7.2 YARA: describir una familia de malware {#yara}

**YARA** describe **archivos o regiones de memoria** con **strings** y una **condition** booleana: clasifica muestras, barre endpoints y escanea memoria.

> [!HOW] Anatomía de una regla YARA
> 1. `rule Nombre : tags { meta: ... strings: ... condition: ... }`; `meta` es solo informativo.
> 2. **Strings:** texto con modificadores (`ascii`, `wide` para UTF-16LE, `nocase`, `fullword`, `xor`, `base64`), hex (comodines `??`, saltos `[2-4]`, alternativas `( 62 B4 | 56 )`) y regex `/.../`.
> 3. **Condition:** `any of them`, `2 of ($s*)`, `$a at 0`, `#a > 3`, `filesize < 2MB`, `uint16(0) == 0x5A4D` ("MZ": un PE). `and` va antes que `or`: usa paréntesis.
> 4. **Módulos** como `import "pe"`: `pe.imphash()`, `pe.number_of_sections`, `pe.imports(...)`.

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

Se lee: "un PE de menos de 2 MB con dos cadenas `$s`, **o** el patrón `$cfg`, **o** ese imphash". Sin los paréntesis, cualquier archivo con `$cfg` coincidiría. Se escanea con `yara -r -s invoicekit.yar /mnt/triage/` (`-s` muestra qué strings coincidieron).

> [!EXAM] Cómo lo verás en inglés
> - *"...identify files of a malware family across all endpoints"* → **YARA**. Pistas: *strings*, *byte sequence*, *hex pattern*, *scan memory*.

> [!TRAP] Distractores típicos
> - YARA no ve tráfico en vivo (eso es Snort), y las reglas genéricas (solo "MZ") disparan falsos positivos: pruébalas contra *goodware*.

### 7.3 RITA: el C2 se delata por su ritmo {#rita}

**RITA** (*Real Intelligence Threat Analytics*, de Active Countermeasures, código abierto) no usa firmas: ingiere **logs de Zeek** y aplica estadística para encontrar **command and control (C2)**.

> [!HOW] Qué analiza RITA
> 1. **Beaconing:** por cada par origen-destino mide la regularidad de intervalos y tamaños y da una puntuación; un implante que llama cada 300 s con 1 KB puntúa alto aunque añada **jitter**.
> 2. **Long connections:** sesiones abiertas durante horas (túneles, shells).
> 3. **DNS tunneling:** dominios con un número anómalo de subdominios únicos.
> 4. **Threat intel:** destinos presentes en feeds de reputación.

```bash RITA v5: importar los logs de Zeek y revisar los resultados
rita import --database=hq_week48 --logs=/opt/zeek/logs/2026-11-28/
rita view hq_week48                            # interfaz interactiva; filtro: beacon:>=90 sort:beacon-desc
rita view --stdout hq_week48 > hq_week48.csv   # exportar a CSV
```

> [!WHY] ¿Por qué funciona aunque el tráfico vaya cifrado?
> Porque analiza **metadatos** (quién, cuándo, cuánto): TLS oculta el contenido, no el ritmo de un implante. Por eso necesita contexto (Windows Update o NTP también "hacen beaconing"): una puntuación alta abre una investigación, no dicta un veredicto.

> [!EXAM] Cómo lo verás en inglés
> - *"...**periodic connections** to the same external IP at regular intervals"* → **beaconing** → **RITA**; *"...a connection open for 19 hours"* → **long connection**.

> [!TRAP] Distractores típicos
> - RITA no es un IDS ni bloquea: analiza logs a posteriori.

### 7.4 Snort y Suricata: firmas sobre paquetes {#snort}

**Snort** (Cisco Talos) y **Suricata** (OISF) son IDS/IPS que comparan el **tráfico** con reglas formadas por un **header** (qué tráfico) y unas **options** (qué buscar dentro).

> [!HOW] Anatomía: `action protocol src_ip src_port direction dst_ip dst_port (options)`
> 1. **Action:** `alert`, `log`, `pass`, `drop` (descarta el paquete), `block` (y el resto del flujo), `reject` (corta con TCP reset o ICMP). Bloquear solo funciona **inline**; en un SPAN o un TAP, solo alerta.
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

En Snort 3 el *sticky buffer* (`http_uri;`) va **antes** del `content`; en Snort 2 iba detrás (`content:"..."; http_uri;`) y Suricata usa punto (`http.uri;`).

> [!EXAM] Cómo lo verás en inglés
> - *"...the rule is set to drop, but the traffic still reaches the server"* → el sensor está **out-of-band** (SPAN/TAP): ponlo **inline**. Colocaciones: *the signature fired*, *rule header / options*.

> [!TRAP] Distractores típicos
> - Sin descifrado, una firma no ve dentro de TLS: usa metadatos (SNI, JA3/JA4) o RITA.

> [!QUIZ] Tienes eventos de Sysmon, un ejecutable en disco, logs de Zeek con conexiones periódicas y tráfico en vivo. ¿Qué lenguaje va con cada uno?
> Sysmon → **Sigma**; ejecutable → **YARA**; Zeek → **RITA**; tráfico en vivo → **Snort/Suricata**.

## 8. Indicators of attack, TTPs y la Pyramid of Pain {#ioa-ttp}

**La idea en una frase:** cuanto más arriba detectas en la **Pyramid of Pain**, más le cuesta al atacante esquivarte; por eso los **indicators of attack**, basados en comportamiento, duran más que los IoCs.

> [!ANALOGY] Reconocer al ladrón por la ropa o por cómo camina
> El hash es su camiseta: se la cambia en un segundo. La IP y el dominio, su coche. Las herramientas, sus ganzúas. Su forma de trabajar es su manera de caminar: cambiarla exige reaprender el oficio.

![Pyramid of Pain de David J. Bianco: cuanto más arriba, más dolor para el adversario y más duradera la detección](../shared/img/w12-pyramid-of-pain.svg)

David J. Bianco la publicó en 2013 (revisada en 2014). De abajo arriba: **hash values** (*trivial*), **IP addresses** (*easy*), **domain names** (*simple*), **network/host artifacts** (*annoying*: URIs, user agents, claves de registro, mutex), **tools** (*challenging*) y **TTPs** (*tough!*).

> [!REAL] De IoC a IoA: el robo de credenciales de LSASS
> El hash de `mimikatz.exe` caduca en cuanto se recompila. El IoA "un proceso ajeno al sistema abre `lsass.exe` para leer su memoria" (Sysmon, Event ID 10), mapeado a `T1003.001`, lo detecta sea cual sea la herramienta.

> [!EXAM] Cómo lo verás en inglés
> - *"...the MOST difficult indicator for the attacker to change"* → **TTPs**; *"...the LEAST useful over time"* → **hash values**; *"...detect the behavior regardless of the tool"* → **IoA**.

> [!TRAP] Distractores típicos
> - Los IoCs no son inútiles: son baratos e inmediatos para bloquear y para *retro-hunts*; solo que no duran.

## 9. El ciclo de respuesta a incidentes: NIST SP 800-61 Rev. 2 y Rev. 3 {#ciclo-ir}

**La idea en una frase:** la Rev. 2 (2012) era un ciclo de cuatro fases; la Rev. 3 (abril de 2025) integra la respuesta en la gestión del riesgo con las seis funciones del **NIST CSF 2.0**. La Rev. 2 se retiró el 3 de abril de 2025, pero su vocabulario sigue vivo, examen incluido.

> [!HOW] Rev. 2: el ciclo clásico
> 1. **Preparation:** plan, playbooks, contactos, herramientas, kit forense.
> 2. **Detection & Analysis:** detectar, validar, priorizar (impacto funcional, en la información y recuperabilidad) y notificar.
> 3. **Containment, Eradication & Recovery:** contener, recoger evidencia, erradicar, restaurar y vigilar; si aparecen más sistemas, se vuelve al análisis.
> 4. **Post-Incident Activity:** *lessons learned* y retención de evidencia, que realimentan Preparation.

> [!HOW] Rev. 3: el modelo basado en CSF 2.0
> 1. **Govern, Identify y Protect** son la **preparación**: gestión del riesgo que hace posible la respuesta, pero no es la respuesta.
> 2. **Detect, Respond y Recover** son la **respuesta** propiamente dicha.
> 3. **Improvement** (`ID.IM`, dentro de Identify) recibe lecciones de **todas** las funciones en cualquier momento.
> 4. Equivalencias de NIST: Preparation → Govern, Identify, Protect; Detection & Analysis → Detect; Containment, Eradication & Recovery → Respond, Recover; Post-Incident Activity → Improvement.

![NIST SP 800-61: el ciclo de cuatro fases de la Rev. 2 frente al modelo de la Rev. 3 basado en las funciones de CSF 2.0](../shared/img/w12-ir-lifecycle.svg)

> [!ANALOGY] Del simulacro de incendios al hospital
> La Rev. 2 es un plan contra incendios por fases, con reunión al final. La Rev. 3 es un hospital: prevención, urgencias y rehabilitación funcionan a la vez, y cada caso actualiza los protocolos en cuanto se aprende algo.

> [!WHY] ¿Por qué cambió NIST el modelo?
> Porque hoy los incidentes son frecuentes, extensos y duran semanas o meses. Una respuesta intermitente, de un equipo aparte, ya no encaja; integrada en CSF 2.0 usa la taxonomía del resto del riesgo y comparte lecciones en cuanto aparecen.

**Contener bien** es la decisión más preguntada. La Rev. 2 dio los criterios para elegir la estrategia: daño potencial, **necesidad de preservar evidencia**, disponibilidad del servicio, tiempo y recursos, eficacia (parcial o total) y duración (provisional o permanente).

> [!EXAM] Cómo lo verás en inglés
> - Fases al estilo CompTIA: *preparation, detection, analysis, containment, eradication, recovery, lessons learned*.
> - *"Ransomware is actively spreading. What should the analyst do FIRST?"* → **contain** (aislar); *"...before reimaging"* → **preserve evidence**.

> [!TRAP] Distractores típicos
> - *"Eradicate first"* o *"restore immediately"* con propagación activa: primero se contiene; restaurar ya puede reinfectar.
> - *"Power off all hosts"*: pierdes la memoria; es el último recurso.

> [!QUIZ] En la Rev. 3, ¿hacer inventario de activos es respuesta a incidentes?
> No: pertenece a **Identify**, la preparación. La respuesta son Detect, Respond y Recover.

## 10. Evidencia: order of volatility, chain of custody y legal hold {#evidencia}

**La idea en una frase:** primero se recoge lo que antes desaparece (**order of volatility**), se documenta cada mano por la que pasa la evidencia (**chain of custody**) y, si puede haber litigio, se suspende cualquier borrado (**legal hold**).

> [!ANALOGY] La escena del crimen bajo la lluvia
> Primero fotografías las huellas en el barro, que la lluvia borrará en minutos; luego recoges el casquillo, que aguanta años en una bolsa etiquetada con quién lo recogió y a quién lo entregó.

El **RFC 3227** (BCP 55, 2002) ordena, de más a menos volátil: (1) registros y caché de la CPU; (2) tabla de rutas, caché ARP, tabla de procesos, estadísticas del kernel y **RAM**; (3) sistemas de archivos temporales; (4) **disco**; (5) logs remotos y monitorización; (6) configuración física y topología de red; (7) medios de archivo.

![Order of volatility según el RFC 3227, con ejemplos de qué se captura y con qué herramientas](../shared/img/w12-order-of-volatility.svg)

> [!HOW] Recogida en vivo de un servidor sospechoso
> 1. **Documenta antes de tocar:** hora con zona horaria, pantalla, testigos, fotos.
> 2. **Captura la memoria** con herramientas de confianza desde un medio externo (WinPmem, DumpIt, FTK Imager, Magnet RAM Capture; en Linux, LiME o AVML) y calcula su hash.
> 3. **Imagen forense del disco** bit a bit (con espacio no asignado y *slack*), con **write blocker** si es físico; formato `raw` o **E01**, con hash SHA-256 al adquirir y al verificar.
> 4. **Logs remotos y backups**, que también caducan por retención.

El RFC 3227 pide **evitar** apagar antes de recoger, usar los binarios del sistema comprometido o herramientas que alteren los tiempos de acceso, y desconectar sin pensar (algunos implantes borran rastros al perder la red).

```bash Imagen forense con hash y verificación (Linux)
dc3dd if=/dev/sdb of=/cases/IR-2026-117/fs02.dd hash=sha256 log=/cases/IR-2026-117/fs02.log
sha256sum /cases/IR-2026-117/fs02.dd   # debe coincidir con el hash registrado en el log
```

La **chain of custody** registra quién recogió cada evidencia, dónde, cuándo y cómo, cada transferencia y dónde se guardó; un hueco permite alegar que pudo alterarse. El **legal hold** llega cuando legal prevé un litigio: obliga a preservar y **suspende** los borrados rutinarios (rotación de logs, purgado de buzones, reimaging), como en el **e-discovery** del objetivo 1.3.

> [!EXAM] Cómo lo verás en inglés
> - *"Which should be collected FIRST?"* → **memory** antes que **disk**; *"...admissible in court"* → **chain of custody**, **forensic image**, **hash**, **write blocker**; *"...a legal hold was issued"* → **preserve**.

> [!TRAP] Distractores típicos
> - *"Pull the power cord"*: proteges el disco pero pierdes la RAM. *"Analyze the original drive"*: se analiza una **copia verificada por hash**.

## 11. Análisis de malware {#malware}

**La idea en una frase:** analizas una muestra para responder al incidente: qué hace, cómo persiste, con quién habla y cómo detectarla. El resultado son **IoCs**, **capacidades** y **detecciones**.

> [!ANALOGY] El paquete sospechoso y los artificieros
> Rayos X sin abrirlo (**static analysis**); detonación controlada en un búnker con cámaras (**dynamic analysis** en un **sandbox**); y, si hace falta, desmontarlo pieza a pieza (**reverse engineering**).
> *Dónde se rompe:* una bomba no sabe que está en un búnker; algunas muestras sí intentan notarlo.

> [!HOW] El pipeline del analista
> 1. **Triage seguro:** SHA-256, tipo real por sus *magic bytes*, reputación **por hash** y almacenamiento protegido (ZIP con contraseña).
> 2. **Static analysis:** strings (**FLOSS** recupera las ofuscadas), cabeceras PE, **entropía** (alta = probablemente empaquetado), imports e **imphash**, firma digital, **capa** (capacidades mapeadas a ATT&CK) y tus reglas YARA.
> 3. **Detonation** en un **sandbox** aislado e instrumentado (CAPE, Joe Sandbox, ANY.RUN o uno interno) con Internet simulada (INetSim, FakeNet-NG): procesos, archivos, registro, persistencia, tráfico y memoria.
> 4. **IoC extraction:** hashes, dominios, IPs, URLs, mutex, claves, tareas. Descarta lo legítimo (comprobaciones de conectividad, CDNs) y haz *defang* al compartir: `hxxps://cdn-invoice-sync[.]example`.
> 5. **Detección y sharing:** YARA, Sigma y Snort; publícalo en la TIP y compártelo en STIX vía TAXII con su TLP.

![Pipeline de análisis de malware: del triage a las detecciones y al intercambio de IoCs](../shared/img/w12-malware-pipeline.svg)

> [!WHY] ¿Por qué estático y dinámico?
> El estático es rápido y seguro, pero lo engañan el empaquetado y la ofuscación; el dinámico ve el comportamiento real, pero solo de las ramas que se ejecutan. Se complementan.

> [!NOTE] La evasión, desde el punto de vista del analista
> Algunas muestras detectan el entorno de análisis o esperan antes de actuar: **un informe "limpio" del sandbox no prueba que el archivo sea benigno**. Si el EDR dice otra cosa, repite en un entorno más realista, durante más tiempo, y añade análisis estático y de memoria.

### Code stylometry: variantes, similitud y atribución {#stylometry}

- **Variant matching:** un byte distinto cambia todo el SHA-256, así que se usan **fuzzy hashes**: **ssdeep** (similitud de 0 a 100), **TLSH** (una **distancia**: 0 ≈ casi idénticos; mínimo 50 bytes) e **imphash** (Mandiant, 2014: MD5 de la lista ordenada de imports; igual imphash sugiere mismo código y misma compilación, aunque sirve poco con muestras empaquetadas).
- **Code similarity:** comparar funciones desensambladas (BinDiff, Diaphora) para hallar código reutilizado; en 2017, una similitud señalada por Neel Mehta (Google) entre una muestra temprana de WannaCry y una puerta trasera de Lazarus fue la primera pista de su origen.
- **Malware attribution:** combinar código, infraestructura, TTPs, víctimas y horarios. Límites: el código se filtra y se comparte (*builders*) y existen las **false flags**: en 2018 Kaspersky demostró que **Olympic Destroyer** llevaba una *Rich header* copiada de Lazarus para incriminarlo.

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

**La idea en una frase:** el **reverse engineering** reconstruye la lógica de un programa compilado cuando el sandbox no basta: ramas no ejecutadas, el protocolo del C2, el cifrado (para buscar un descifrador) o un *kill switch*.

> [!ANALOGY] La grabación y la partitura
> **Disassembly** es transcribir nota a nota la grabación: exacto pero sin estructura (instrucciones de máquina → **assembly**). **Decompilation** es reescribir la partitura con compases y repeticiones (pseudo-C): legible pero aproximada, porque nombres y comentarios se perdieron.

> [!HOW] Binario nativo frente a byte code
> 1. **Binary:** C, C++, Go o Rust compilados a instrucciones de la CPU (PE, ELF, Mach-O). Se usan **Ghidra** (publicado por la NSA), IDA Pro, Binary Ninja o radare2, y depuradores como x64dbg o GDB; el descompilado es aproximado.
> 2. **Byte code:** Java (`.class`, `.jar`; `.dex` en Android), .NET (CIL/MSIL) y Python (`.pyc`) conservan estructura y nombres, así que se descompilan casi hasta el fuente (**JD-GUI** o **jadx**; **ILSpy** o dnSpyEx; pycdc). Por eso se ofuscan.
> 3. **Packing:** entropía alta y pocos imports delatan código comprimido o cifrado que se desempaqueta en memoria; UPX se deshace con `upx -d`.

> [!EXAM] Cómo lo verás en inglés
> - *"...malware written in .NET"* o *"...a Java JAR"* → **decompile** the **byte code**; *"...a stripped native binary"* → **disassembly**.

> [!TRAP] Distractores típicos
> - *"Decompilation recovers the exact original source"*: nunca exacta. Y disassembly no es descomprimir ni descifrar.

## 13. Análisis de almacenamiento volátil y no volátil {#almacenamiento}

**La idea en una frase:** la **memoria** (*volatile*) cuenta lo que pasa ahora (procesos, conexiones, código inyectado, claves); el **disco** (*non-volatile*) cuenta la historia (archivos, logs, registro, datos borrados).

> [!ANALOGY] La conversación y las actas
> La RAM es la conversación en una sala: si apagas la luz, se pierde. El disco son las actas: duran, pero solo recogen lo escrito, y el malware *fileless* no escribe.

> [!HOW] Análisis de memoria con Volatility 3
> 1. `vol -f mem.raw windows.info` identifica el sistema (Volatility 3 descarga los símbolos de Windows que necesita).
> 2. **Procesos:** `windows.pslist` recorre la lista del kernel; `windows.psscan` busca estructuras de proceso en toda la memoria. Si un proceso sale en `psscan` y no en `pslist`, terminó o fue **desenlazado** para ocultarse. `windows.pstree` revela relaciones como `winword.exe` → `powershell.exe`.
> 3. **Comandos y red:** `windows.cmdline` y `windows.netscan` (conexiones con su PID).
> 4. **Código inyectado:** `windows.malfind` marca memoria privada y ejecutable sin archivo de respaldo. Más: `windows.svcscan`, `windows.hashdump`, `windows.vadyarascan` (YARA); en Linux, `linux.pslist` y `linux.bash`.

```text Extracto simplificado de windows.pstree (ejemplo del kit)
PID    PPID   ImageFileName    CreateTime (UTC)
4012   3880   WINWORD.EXE      2026-11-26 08:21:31
* 5520 4012   powershell.exe   2026-11-26 08:21:40
** 6104 5520  rundll32.exe     2026-11-26 08:22:02
```

En el disco manda la **imagen forense** (§10), con tres trampas: el **TRIM** de los SSD borra bloques liberados; con **cifrado de disco** y el equipo encendido, la clave está en RAM (captura la memoria antes de apagar); y en la **nube** se hacen *snapshots* y se preservan los logs de la plataforma antes de que caduquen.

> [!EXAM] Cómo lo verás en inglés
> - *"...fileless malware"* o *"...full-disk encryption, still powered on"* → **memory acquisition** primero; *"...found by a memory scan but missing from the process list"* → `psscan` frente a `pslist`.

> [!TRAP] Distractores típicos
> - *"Reboot to clean it"* o *"run the antivirus first"*: destruyes o alteras la evidencia.

## 14. Network analysis {#red}

**La idea en una frase:** hay tres niveles de visibilidad, de más a menos detalle: **pcap**, logs de **Zeek** y **NetFlow/IPFIX**; el arte es saber cuál necesitas.

> [!ANALOGY] La llamada telefónica
> El pcap es la grabación íntegra; Zeek, la transcripción resumida (quién, qué protocolo, qué dominio, cuánto); NetFlow, la factura (números, hora y volumen, sin contenido).

| Fuente | Contiene | Úsala para |
|---|---|---|
| **pcap** | Todo, payload incluido | Reconstruir un archivo; captura dirigida |
| **Zeek** | `conn.log`, `dns.log`, `http.log`, `ssl.log`, `files.log`... | Hunting a escala (la base de RITA) |
| **NetFlow/IPFIX** | 5-tupla, bytes, tiempos | Volúmenes de meses; exfiltración |

Qué buscar: **beaconing** y conexiones largas; DNS con subdominios largos o de alta entropía, muchas consultas TXT o ráfagas de NXDOMAIN (**DGA**); grandes volúmenes salientes; SMB, RDP o WinRM entre estaciones (movimiento lateral); certificados autofirmados y huellas **JA3/JA4** de malware; protocolos en puertos ajenos; y, en `conn.log`, muchos `S0` (sin respuesta) o `REJ` (rechazado) desde un origen (barrido).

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

**La idea en una frase:** cada sistema deja rastros de ejecución, persistencia, sesiones y acceso a archivos; el analista sabe dónde están y, sobre todo, **qué prueban y qué no**.

> [!ANALOGY] Las huellas de una casa
> El libro de visitas (event logs), el cuentakilómetros del coche (Prefetch: cuántas veces y cuándo), la llave bajo el felpudo (Run keys) y el matasellos de cada carta (MACB).

| Artefacto (Windows) | Dónde | Qué te dice | Ojo |
|---|---|---|---|
| **Event logs** | `C:\Windows\System32\winevt\Logs\` | `4624`/`4625` logon (tipo 2 interactivo, 3 red, 10 RDP), `4672` privilegios, `4688` proceso, `4697`/`7045` servicio, `4698` tarea, `4720` cuenta, `1102` log borrado, `4104` PowerShell | Según la auditoría |
| **Sysmon** | *Sysmon/Operational* | `1` proceso (hashes, padre), `3` red, `10` acceso a proceso, `11` archivo, `13` registro, `22` DNS | Hay que instalarlo |
| **Prefetch** | `C:\Windows\Prefetch\*.pf` | **Ejecución**: veces y últimas horas (hasta 8 desde Windows 8) | Puede estar desactivado |
| **Run keys** | `HKLM` / `HKCU\...\CurrentVersion\Run` | **Persistencia** (`T1547.001`) | Y servicios, tareas, WMI |
| **$MFT** | NTFS | `$STANDARD_INFORMATION` y `$FILE_NAME`, con 4 marcas MACB cada uno | El *timestomping* suele tocar solo `$SI` |
| **Shimcache** | Colmena SYSTEM | Ejecutables que el sistema "vio" | **No prueba ejecución** |
| **Amcache** | `C:\Windows\AppCompat\Programs\Amcache.hve` | Ruta y **SHA-1** de ejecutables | Presencia ≠ ejecución |

| Artefacto (Linux) | Qué te dice |
|---|---|
| `~/.bash_history` | Comandos tecleados (se escribe al cerrar la shell; puede desactivarse) |
| `/var/log/auth.log` o `/var/log/secure` | `sudo`, SSH y fallos de autenticación |
| `/var/log/wtmp` (`last`), `/var/log/btmp` (`lastb`), `journalctl` | Sesiones e intentos fallidos |
| `/etc/cron.d/`, `/etc/systemd/system/`, `~/.ssh/authorized_keys` | Persistencia y puertas traseras |

**MACB** = **M**odified (contenido), **A**ccessed, **C**hanged (entrada de la MFT; en Linux, el inodo) y **B**orn (creación); NTFS las guarda en **UTC**. El **timestomping** (`T1070.006`) falsea fechas; como suele tocar `$SI` y no `$FN`, compararlos lo delata (a menudo, también unas fracciones de segundo a cero). Corrobora con `$UsnJrnl`, Prefetch y logs.

> [!EXAM] Cómo lo verás en inglés
> - *"...prove the tool was executed"* → **Prefetch** (+ `4688` o Sysmon `1`); Amcache y Shimcache solo corroboran.
> - *"...the attacker modified the file's timestamps"* → compara `$SI` y `$FN` en la **$MFT**; *"Event ID 1102"* → log de seguridad borrado.

> [!TRAP] Distractores típicos
> - *"Shimcache proves execution"*: no. Y `.bash_history` puede estar vacío a propósito (`unset HISTFILE`).

> [!QUIZ] Una herramienta tiene en `$SI` fecha de creación de 2019 y en `$FN`, de ayer a las 02:14. ¿Qué piensas?
> **Timestomping**: el sistema actualiza `$FN` y es más difícil de alterar. "Ayer a las 02:14" es la llegada probable; corrobóralo.

## 16. Metadata analysis {#metadatos}

**La idea en una frase:** los metadatos dicen quién creó algo, con qué, cuándo y desde dónde; se alteran con facilidad, así que son **pistas que se corroboran**.

### Email header {#email-header}

> [!HOW] Cómo leer la cabecera de un correo
> 1. Las líneas **`Received:`** se leen **de abajo arriba**: cada servidor añade la suya **encima**; la más baja es el primer salto.
> 2. Compara `From:` (trivial de falsificar) con `Return-Path:` (el remitente de sobre que valida SPF) y `Reply-To:` (adónde irían las respuestas).
> 3. **`Authentication-Results:`** resume `spf=`, `dkim=` (`header.d=` es el dominio firmante) y `dmarc=` (alineación con `From:`). Normaliza a UTC las horas de cada salto.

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

El primer salto es `198.51.100.23`. SPF y DKIM pasan, pero para **otro** dominio, así que DMARC falla: `From:` suplanta a `paypro.example`. 08:14:05 +0000 y 09:14:07 +0100 son el mismo minuto en UTC.

### Imágenes: EXIF {#exif}

El **EXIF** guarda fabricante y modelo (`Make`, `Model`), número de serie, software de edición, la fecha de captura (`DateTimeOriginal`, sin zona; desde Exif 2.31, `OffsetTimeOriginal` la indica) y, si estaba activo, el **GPS**. Las redes sociales suelen borrarlo; lo enviado por correo, chat o USB suele conservarlo.

```text exiftool IMG_4471.jpg (extracto)
Make                            : Apple
Camera Model Name               : iPhone 15 Pro
Date/Time Original              : 2026:11:24 18:47:12
Offset Time Original            : -05:00
GPS Position                    : 42 deg 21' 37.20" N, 71 deg 3' 25.80" W
```

### Audio y vídeo {#audio-video}

MP4, MOV y muchos formatos de audio guardan `creation_time`, el codificador o la aplicación y, a veces, dispositivo y ubicación (`exiftool`, `ffprobe`, `mediainfo`). Ante un posible **deepfake** (el "audio del CFO" que pide una transferencia) se buscan incoherencias (herramienta de síntesis, recodificaciones, fechas imposibles) y el forense avanzado analiza la señal (la huella **ENF** de la red eléctrica). Y siempre, **verificación out-of-band** antes de pagar.

### Archivos y sistema de archivos {#metadatos-archivos}

Los OOXML guardan en `docProps/core.xml` `dc:creator`, `cp:lastModifiedBy` y las fechas; los PDF, `Author`, `Producer` y `CreationDate`. En el sistema de archivos cuentan las marcas MACB, el propietario, `$UsnJrnl` y los **alternate data streams**: `Zone.Identifier` (la **Mark of the Web**) revela que un archivo vino de Internet y desde qué URL:

```powershell Mark of the Web de un archivo descargado
Get-Content .\Invoice_INV-20931.zip -Stream Zone.Identifier
# [ZoneTransfer]
# ZoneId=3
# HostUrl=https://cdn-invoice-sync.example/dl/INV-20931.zip
```

> [!EXAM] Cómo lo verás en inglés
> - *"...the **originating** mail server"* → el `Received:` **más bajo**; *"...where and with which device the photo was taken"* → **EXIF**; *"...downloaded from the Internet?"* → **Zone.Identifier**.

> [!TRAP] Distractores típicos
> - Leer los `Received:` de arriba abajo (la primera es tu servidor) o fiarte de `From:`.

## 17. Hardware analysis: JTAG {#jtag}

**La idea en una frase:** **JTAG** (**IEEE 1149.1**, *Standard Test Access Port and Boundary-Scan Architecture*) es la interfaz de prueba y depuración de las placas que, en forense, permite leer la memoria de un dispositivo cuando sus interfaces normales no sirven.

> [!ANALOGY] El conector de diagnóstico del coche
> Pensado para que el taller lea todo lo que pasa dentro, el perito lo usa para leer la "caja negra". Si se deja abierto, también un atacante.

> [!HOW] Adquisición por JTAG
> 1. Fotografía la placa y localiza el **Test Access Port (TAP)**: **TDI**, **TDO**, **TCK**, **TMS** y, opcional, **TRST** (si no está marcado, herramientas como JTAGulator lo identifican).
> 2. Con un adaptador y software como **OpenOCD**, detén la CPU y lee la flash o la RAM.
> 3. Calcula el hash del volcado y analízalo (firmware con `binwalk`, claves, datos).

Alternativas: **chip-off** (desoldar y leer el chip: más invasivo, útil con placas dañadas), **ISP** (los pines de la eMMC sin desoldar) y **UART** (consola serie). Defensivamente, JTAG abierto en producción permite extraer firmware y secretos: se deshabilita o se protege (objetivo 3.4).

> [!EXAM] Cómo lo verás en inglés
> - *"...extract the flash memory from a damaged or locked IoT device"* → **JTAG** (o chip-off). Pistas: *test access port*, *boundary scan*, *debug interface*.

> [!TRAP] Distractores típicos
> - JTAG exige acceso físico (no es un protocolo de red) y puede dañar el equipo, aunque menos que el chip-off.

## 18. Data recovery and extraction {#recuperacion}

**La idea en una frase:** borrar casi nunca destruye: el espacio se marca como libre y el contenido sigue ahí hasta que se sobrescribe.

> [!HOW] Técnicas principales
> 1. **Por metadatos:** si la entrada de la `$MFT` o el inodo siguen ahí, se recupera el archivo con nombre y fechas.
> 2. **File carving:** sin metadatos, se buscan **firmas** (*magic bytes*) en el espacio no asignado: JPEG `FF D8 FF`, PNG `89 50 4E 47`, PDF `25 50 44 46`, ZIP/OOXML `50 4B 03 04`, PE `4D 5A`, ELF `7F 45 4C 46` (PhotoRec, foremost, scalpel, **bulk_extractor**). Se pierden nombres y fechas, y lo fragmentado sale mal.
> 3. **Slack space** (resto del último clúster, con datos anteriores) y **unallocated space**.
> 4. **Otras fuentes:** **Volume Shadow Copies** (`vssadmin list shadows`; el ransomware las borra, `T1490`), `$Recycle.Bin`, `pagefile.sys`, `hiberfil.sys`, versionado en la nube y backups; en móviles, extracción lógica, de sistema de archivos o física.

> [!EXAM] Cómo lo verás en inglés
> - *"...the file system is corrupted, but the data blocks remain"* → **file carving**; *"...vacation.jpg starts with 50 4B 03 04"* → un ZIP renombrado (**file signature analysis**).

> [!TRAP] Distractores típicos
> - La extensión no dice el tipo, y el **TRIM** de un SSD puede hacer irrecuperable lo borrado.

## 19. Timeline reconstruction {#timeline}

**La idea en una frase:** colocar los eventos de todas las fuentes en un eje normalizado a **UTC** para contar la historia: acceso inicial → ejecución → persistencia → movimiento lateral → exfiltración → impacto.

> [!ANALOGY] Sincronizar las cámaras de la tienda
> Si la cámara 3 va una hora adelantada (no cambió al horario de invierno), creerás que el ladrón salió antes de entrar.

> [!HOW] Construir la super timeline
> 1. **Reúne las fuentes:** EDR, eventos, `$MFT` y `$UsnJrnl`, Prefetch, registro, proxy, DNS, firewall, Zeek, correo y logs de la nube.
> 2. **Normaliza a UTC** sabiendo cómo guarda la hora cada fuente: NTFS y `.evtx` en UTC; FAT en hora local; syslog RFC 3164 sin año ni zona (RFC 5424, con desfase); Zeek en *epoch* UTC; EXIF sin zona salvo `OffsetTimeOriginal`. Ojo al horario de verano.
> 3. **Corrige el clock skew** comparando con NTP o con un evento ancla visto en dos sistemas.
> 4. **Genera la timeline** con **Plaso**, revísala (o en **Timesketch**), pivota alrededor de los eventos ancla y mapea a ATT&CK.

```bash Super timeline con Plaso (psort escribe en UTC por defecto)
log2timeline.py --storage-file IR-2026-117.plaso /cases/IR-2026-117/ws0142.E01
psort.py -o l2tcsv -w IR-2026-117.csv IR-2026-117.plaso
```

![Ejemplo de reconstrucción: eventos de fuentes con zonas horarias distintas, normalizados a UTC](../shared/img/w12-timeline.svg)

> [!EXAM] Cómo lo verás en inglés
> - *"Events from different systems appear out of sequence"* → **normalize timestamps to UTC** y verifica **NTP**; *"...many sources in one view"* → **super timeline**.

> [!TRAP] Distractores típicos
> - Mezclar horas locales sin convertirlas, o fiarte de una sola marca de tiempo (puede estar manipulada).

## 20. Root cause analysis {#rca}

**La idea en una frase:** el **RCA** busca el control o el proceso que falló, no solo el síntoma, para que no se repita; es el núcleo de las *lessons learned* y de **Improvement** en la Rev. 3.

> [!HOW] Técnicas que el examen nombra
> 1. **5 Whys:** "¿por qué?" encadenados hasta una causa sobre la que puedas actuar.
> 2. **Fishbone (Ishikawa):** causas agrupadas por categorías (personas, procesos, tecnología, entorno) para no quedarte con una sola. También el *fault tree analysis*.

> [!REAL] Los cinco porqués de un ransomware
> Servidores cifrados → con una cuenta de Domain Admin → volcada de la estación de un administrador → alcanzada por la VPN con credenciales robadas → porque un grupo heredado no exigía MFA → por una excepción de 2023 sin caducidad ni revisión. **Causa raíz:** la gobernanza de excepciones (y cuentas privilegiadas en estaciones normales). **Acciones** con responsable y fecha: MFA sin excepciones, caducidad de excepciones, administración por niveles con PAW, nuevas detecciones.

> [!EXAM] Cómo lo verás en inglés
> - *"...prevent recurrence"*, *"underlying cause"* → **root cause analysis**; entregables: **after-action report**, *corrective actions*.

> [!TRAP] Distractores típicos
> - Pararse en "el usuario hizo clic": el RCA es **blameless** y busca controles, a menudo varios.

## 21. Preparedness exercises {#ejercicios}

**La idea en una frase:** los ejercicios prueban plan, personas y tecnología **antes** del incidente, de menor a mayor realismo: el **tabletop** es leer el guion en la mesa; el funcional, el ensayo general; el **full-scale**, la función con público.

| Ejercicio | Qué es | Para qué |
|---|---|---|
| **Tabletop (TTX)** | Debate guiado sobre un escenario con *injects* | Roles, decisiones y comunicación, sin tocar producción |
| **Simulation / functional** | Práctica controlada (restaurar un backup, un playbook en un *cyber range*) | Capacidades técnicas y tiempos |
| **Full-scale** | Sistemas y equipos reales (conmutar al sitio de DR) | Máximo realismo, riesgo y coste |

El HSEEP de FEMA los divide en *discussion-based* (tabletops, talleres) y *operations-based* (*drills*, funcionales, *full-scale*); NIST SP 800-84 trata estos programas. Todos acaban en un **after-action report**.

> [!EXAM] Cómo lo verás en inglés
> - *"...validate the IR plan with executives at minimal cost and no production impact"* → **tabletop exercise**; *"...verify backups restore within the RTO"* → **simulation / functional test**.

> [!TRAP] Distractores típicos
> - Un tabletop no prueba controles técnicos.

## 22. Threat response y CWPP {#threat-response}

**La idea en una frase:** la **threat response** son las acciones que el análisis justifica contra una amenaza activa: contener, erradicar y recuperar de forma **proporcionada**, **coordinada** y sin destruir evidencia.

| Acción | Ventaja | Precio |
|---|---|---|
| **Aislar el host desde el EDR** | Rápido, remoto, conserva la RAM | El usuario pierde servicio |
| **Deshabilitar la cuenta y revocar sesiones y tokens** | Corta el acceso por identidad, también en la nube | Puede romper servicios |
| **Bloquear IoCs** (firewall, proxy, **DNS sinkhole**) | Inmediato; el sinkhole revela quién conecta | Los IoCs cambian |
| **Apagar** | Lo detiene todo | Pierde la evidencia volátil: último recurso |

Después, la **erradicación** (quitar la persistencia, reconstruir desde imágenes conocidas, parchear el vector, rotar credenciales; si se robó el hash de `krbtgt`, restablecerlo dos veces) y la **recuperación** (copias limpias, reconexión por fases, vigilancia), con SOAR para lo repetible.

### Cloud workload protection platform (CWPP) {#cwpp}

Una **CWPP** protege **cargas de trabajo** (VMs, contenedores, Kubernetes, serverless) en local y en varias nubes: escaneo de imágenes, protección en *runtime*, *allowlisting*, integridad de archivos y microsegmentación. En IR, como un contenedor puede vivir minutos, **captura telemetría y evidencia antes de que el orquestador lo destruya** y puede contener sola (matar el contenedor, aislar el pod). No la confundas con **CSPM** (configuración de la nube), **CNAPP** (que combina ambas) ni **CASB** (uso de SaaS).

```bash Contenedor sospechoso: preservar antes de destruir
kubectl cordon worker-07                                   # no programar más pods en el nodo
docker diff 3f2a9c1b7e44                                   # qué archivos cambiaron en el contenedor
docker commit 3f2a9c1b7e44 evidence/ir-2026-117:web-7f9    # conservar su estado como imagen
```

> [!EXAM] Cómo lo verás en inglés
> - *"...protect containers and VMs across multiple clouds at runtime"* → **CWPP** (un bucket público es cosa de **CSPM**); *"...containment that preserves evidence"* → **isolate the host**.

> [!TRAP] Distractores típicos
> - Contener IoC a IoC según aparecen alerta al atacante: coordina (§4).

## 23. Insider threat {#insider}

**La idea en una frase:** una **insider threat** procede de alguien con acceso legítimo (empleado, contratista, socio) que, con intención o sin ella, daña a la organización; cuesta detectarla porque su acceso está **autorizado**.

> [!ANALOGY] El cajero del banco
> No puedes impedir que el cajero toque el dinero, pero sí arquear la caja (auditoría), exigir dos llaves (control dual) y fijarte en que, tras dimitir, sale con una bolsa más grande de lo normal.

- **Tipos:** **malicious**, **negligent** y **compromised** (un tercero usa sus credenciales): descarta este antes de acusar.
- **Indicadores:** accesos ajenos a su rol u horario, descargas masivas, nube personal o USB, reenvíos a correo personal; y, vía RR. HH., dimisión, conflictos o incumplimientos.
- **Detección y prevención:** **UEBA** + **DLP** + logs de acceso y PAM; mínimo privilegio, separación de funciones, rotación, vacaciones obligatorias y un **offboarding** inmediato.

> [!HOW] Cómo se investiga
> 1. Un **programa multidisciplinar**: seguridad, RR. HH., legal, privacidad y dirección.
> 2. **Discreción:** sin confrontar ni avisar; *need-to-know*.
> 3. **Preservar la evidencia** con cadena de custodia (y legal hold) antes de cualquier acción laboral.
> 4. **Base legal** (AUP con aviso de monitorización, privacidad, derecho laboral); RR. HH. y legal deciden las acciones.

> [!EXAM] Cómo lo verás en inglés
> - *"An employee who resigned is downloading large volumes of source code"* → **preserve evidence**, **involve HR and legal**, restringe con discreción. Colocaciones: *disgruntled employee*, *separation of duties*, *mandatory vacation*.

> [!TRAP] Distractores típicos
> - *"Confront the employee immediately"* o borrar su portátil para reasignarlo: destruye evidencia y viola el legal hold.

## 24. Comparativas y decisiones {#decisiones}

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
