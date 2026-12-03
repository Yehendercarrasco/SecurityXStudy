# Semana 11 (parte A) — Monitoreo, SIEM y análisis de datos (Monitoring & response)

> [!KEY] Qué vas a dominar
> Cómo un SOC convierte millones de líneas de log en unas pocas alertas que merecen tu atención. Verás cómo viaja un evento hasta el SIEM y dónde se rompe ese camino (parsers, duplicados, fuentes que se callan, retención). Verás también cómo se correlaciona, cómo se construye una línea base, qué aporta cada fuente de datos y cómo se priorizan, miden y reportan las alertas. En el examen lo encontrarás como escenarios de *SOC analyst* o *security architect* con logs delante: tienes que decidir qué está fallando y qué hacer **primero**.
>
> **Objetivos CAS-005:** 4.1 (Given a scenario, analyze data to enable monitoring and response activities)
>
> La parte B de la semana (objetivo 4.2) está en [Vulnerabilidades, ataques y mitigaciones](teoria-vulnerabilidades.md).

:::toc

## 0. Fundamentos previos {#fundamentos}

> [!TIP] Repaso exprés
> Si algo de esta sección te suena nuevo, repásalo en la Semana 00: [CySA+ · leer logs](../semana-00-nivelacion/teoria-cysa-plus.md#cy-logs) · [CySA+ · SIEM y SOAR](../semana-00-nivelacion/teoria-cysa-plus.md#cy-siem) · [Network+ · DNS, DHCP, NTP y syslog](../semana-00-nivelacion/teoria-network-plus.md#np-servicios).

Antes de hablar de SIEM conviene fijar tres palabras que se confunden mucho. Un **event** es cualquier cosa observable en un sistema (un inicio de sesión, una conexión bloqueada, un proceso que arranca), y el **log** es el registro escrito de ese evento. Una **alert** es la notificación que genera una regla cuando uno o varios eventos cumplen una condición. Un **incident** es un evento confirmado que compromete (o amenaza) la confidencialidad, la integridad o la disponibilidad, o que viola una política.

Piensa en un embudo: millones de eventos se convierten en cientos de alertas, y esas alertas en unos pocos incidentes. El objetivo 4.1 consiste en que ese embudo no pierda lo importante ni te ahogue en lo irrelevante.

**Los formatos que vas a ver.** Cada fuente escribe sus logs a su manera, y conviene reconocer los tres formatos más habituales:

- **Syslog** es el estándar de los dispositivos de red y de Linux. Cada mensaje empieza con `<PRI>`, un número que se calcula como facility × 8 + severity (la severidad va de 0 = Emergency a 7 = Debug). El RFC 3164 fecha así: `Dec  1 02:14:07`, es decir, **sin año ni zona horaria**; el RFC 5424 usa ISO 8601 con zona. Viaja por UDP 514 (sin garantía de entrega), por TCP o por TLS (RFC 5425, puerto 6514).
- **Windows Event Log** guarda los eventos en canales (`Security`, `System`, `Microsoft-Windows-Sysmon/Operational`...). Cada evento lleva su **Event ID** y un `EventRecordID`, un número secuencial dentro de cada canal.
- **JSON por API** es lo habitual en cloud y SaaS (Microsoft 365, AWS CloudTrail). Aquí nadie te empuja el evento: el SIEM consulta la API, o lee de un bucket o de una cola.

**El tiempo lo es todo.** Correlacionar es, en el fondo, ordenar eventos en el tiempo. Si los relojes no están sincronizados con **NTP** (*Network Time Protocol*, el protocolo que ajusta la hora de los equipos contra una fuente de referencia), una secuencia "fallos y luego éxito" puede aparecer como "éxito y luego fallos", y la investigación cuenta otra historia. Por eso la regla de oro es **NTP en todo y normalización a UTC**. NIST SP 800-92 (*Guide to Computer Security Log Management*) cita las *inconsistent timestamps* entre los retos clásicos de la gestión de logs.

La tabla siguiente recoge los Event ID de Windows que más veces te encontrarás. Úsala para saber, ante un número suelto, qué cuenta ese evento y por qué lo miraría un analista.

| Event ID | Título | Por qué le importa al SOC |
|---|---|---|
| 4624 | An account was successfully logged on | Mira el **Logon Type** (2 interactivo, 3 red, 10 RDP) y la IP de origen |
| 4625 | An account failed to log on | El **Sub Status** dice por qué: `0xC000006A` contraseña incorrecta, `0xC0000064` usuario inexistente |
| 4648 | A logon was attempted using explicit credentials | Credenciales alternativas: movimiento lateral |
| 4672 | Special privileges assigned to new logon | Quien entra es administrador |
| 4688 | A new process has been created | Ejecución (con línea de comandos si lo habilitas) |
| 4720 / 4728 / 4732 | Cuenta creada / añadida a grupo global / local | Persistencia y escalada |
| 4740 | A user account was locked out | Fuerza bruta o contraseña vieja en un servicio |
| 4719 | System audit policy was changed | Alguien toca (o apaga) la auditoría |
| 1102 | The audit log was cleared | Borrado del log de seguridad: evasión clásica |

Ojo con un detalle: el 4625 se registra en el equipo **donde se intentó** el logon. Los controladores de dominio, en cambio, registran los fallos de credenciales de dominio como 4771 (Kerberos) o 4776 (NTLM). Si solo recoges los logs de los DC, no verás los 4625 de servidores y estaciones.

**La matriz de confusión en una línea.** Un **true positive (TP)** es una alerta ante algo malicioso. Un **false positive (FP)** es una alerta ante algo benigno, o sea, ruido. Un **false negative (FN)** es algo malicioso que no generó alerta, y es el peor caso porque no sabes que existe. Un **true negative (TN)** es el silencio ante lo benigno.

Y para ubicar los papeles: el **SIEM** detecta, el **SOAR** (*security orchestration, automation and response*) ejecuta *playbooks* (procedimientos automatizados) sobre las alertas, y el **EDR/XDR** detecta y responde con telemetría propia, la que recoge directamente de los equipos.

> [!QUIZ] ¿Por qué un SIEM que recibe syslog RFC 3164 de un firewall situado en otra zona horaria puede ordenar mal los eventos?
> Porque esa marca de tiempo no trae año ni zona: el SIEM tiene que **suponerla**. Si supone la suya, los eventos quedan desplazados horas y las correlaciones "A y luego B en 10 minutos" fallan. La solución es usar RFC 5424 / ISO 8601 con zona en el dispositivo (o fijar la zona de esa fuente en el parser) y NTP en todo.

## 1. El SIEM de punta a punta {#pipeline}

Imagina que mañana tu empresa tiene 400 servidores, 3.000 portátiles, dos firewalls y una docena de servicios en la nube, y cada uno escribe sus propios logs en su propio formato. Ningún analista puede leer eso. Un **SIEM** (*security information and event management*) es la cadena de montaje que lo hace manejable: recoge eventos de cientos de fuentes, los traduce a un idioma común, les añade contexto, busca patrones y convierte los pocos que importan en alertas.

Lo importante es esto: cada eslabón de la cadena puede fallar **en silencio**. Casi todas las preguntas del tipo "el SIEM no detectó X" se resuelven encontrando **qué eslabón** se rompió.

> [!ANALOGY] La central de emergencias 112
> Llegan llamadas de móviles, alarmas automáticas y botones de pánico (las **fuentes**). El operador transcribe cada llamada a una ficha estándar (**parsing** y **normalización**) y el sistema añade el mapa y el historial de la dirección (**enrichment**). Si quince personas llaman por el mismo humo, el operador ve **un** incendio (**deduplicación** y **correlación**). Un infarto va antes que un gato en un árbol (**priorización**). Y si la alarma de un edificio deja de enviar su autotest diario, alguien debe revisarla (**non-reporting device**).
> *Dónde se rompe la analogía:* al 112 casi solo se llama cuando pasa algo; un SIEM recibe millones de eventos aburridos y aun así debe **guardarlos**, porque el día del incidente son la evidencia.

Ahora, la realidad física. Un SIEM no es una caja mágica: es un conjunto de procesos de software (colectores, parsers, un índice de búsqueda y un motor de reglas) que trabajan sobre líneas de texto o documentos JSON guardados en disco. Esto es lo que le pasa a un evento desde que nace hasta que lo ve un analista:

> [!HOW] El viaje de un evento
> 1. **Collect**: un agente, syslog, Windows Event Forwarding o una API entregan el evento crudo, es decir, el texto tal como lo escribió la fuente (a menudo a través de un *collector/forwarder*, un servidor intermedio que reúne los eventos y los reenvía).
> 2. **Parse**: el *parser* corta ese texto en campos con nombre (hora, host, usuario, IP, acción).
> 3. **Normalize**: los campos pasan a un esquema común (`source.ip`, `user.name`) y los valores se unifican (UTC, `success`/`failure`).
> 4. **Enrich**: se añade contexto, como el país y el ASN de la IP (**geo-IP**), la criticidad del activo, la identidad de la persona o la inteligencia de amenazas.
> 5. **Store & index**: el evento se guarda en un nivel "caliente" para buscar rápido y, con el tiempo, pasa a niveles más baratos según la **retention**.
> 6. **Correlate / detect**: las reglas, los modelos estadísticos y la búsqueda de IoC (indicadores de compromiso) lo comparan con patrones de ataque.
> 7. **Alert**: si encaja, sale una alerta con severidad y contexto.
> 8. **Triage / respond**: el analista, o un *playbook* de SOAR, la descarta o la convierte en caso.

![SIEM pipeline: ocho etapas y el modo típico en que falla cada una (en rojo)](../shared/img/w11-siem-pipeline.svg)

> [!WHY] ¿Por qué tantas etapas?
> Porque cada fuente "habla" distinto: Windows dice `IpAddress`, un firewall `src=` y una API cloud `sourceIPAddress`. Si no tradujeras, tendrías que escribir una regla por cada dialecto. Con parsing y normalización escribes **una** regla sobre `source.ip` que sirve para todos. Y con el enriquecimiento, un fallo de login en el portátil de un becario deja de pesar lo mismo que uno en el controlador de dominio.

### 1.1 Recolección: cómo llegan los eventos {#recoleccion}

El primer eslabón plantea una pregunta práctica: ¿quién da el primer paso, el equipo que genera el log o el SIEM que lo pide? De la respuesta dependen la carga de red, las credenciales que debes repartir y qué pasa si la red se cae. Esta tabla compara los cinco métodos habituales; si dudas entre agente y syslog, mira las columnas de ventaja e inconveniente.

| Método | Cómo funciona | Ventaja | Inconveniente |
|---|---|---|---|
| **Agent** | Software en el host que lee y envía (*push*) | Filtra en origen; buffer si cae la red | Desplegarlo, actualizarlo y vigilar que siga vivo |
| **Agentless** | El SIEM consulta al host (*pull*, WinRM/WMI) o el host envía sin agente | Nada que instalar | Más tráfico sin filtrar; credenciales en cada host (SP 800-92) |
| **Syslog** | El dispositivo empuja mensajes a un colector (UDP/TCP/TLS) | Universal en red y appliances | UDP pierde mensajes sin avisar |
| **Windows Event Forwarding (WEF)** | Los equipos reenvían eventos a un **Windows Event Collector (WEC)** vía WinRM | Nativo, cifrado con Kerberos en dominio | El WEC es otra pieza que vigilar |
| **API** | El SIEM consulta la API del proveedor cloud/SaaS | A menudo la única vía para un SaaS | Latencia de minutos, *rate limits*, credenciales que caducan |

De todos ellos, WEF merece un vistazo más de cerca porque es la opción nativa de Windows y el examen la nombra. Su idea es que no necesitas instalar nada en los equipos: Windows ya sabe reenviar sus propios eventos a un servidor central.

> [!REAL] Windows Event Forwarding en la práctica
> - **Source-initiated (push)**: los clientes reciben por GPO (directiva de grupo) la URL del colector y le envían sus eventos; es lo más escalable. **Collector-initiated (pull)**: el WEC lee de una lista de equipos; es útil para vigilar de cerca unos pocos.
> - En dominio, la conexión va cifrada y mutuamente autenticada con **Kerberos** aunque elijas "HTTP". Los eventos llegan al log **Forwarded Events** del WEC.
> - Si el cliente no tiene nada que enviar, manda un **heartbeat** (un latido) al WEC. Así se distingue "no pasó nada" de "este equipo murió".
> - Si el log local se sobrescribe mientras el equipo está desconectado, **no hay aviso** de los eventos perdidos. El tamaño del log local es tu *buffer*.
>
> ```powershell Configuración mínima (ejemplo)
> winrm quickconfig    # clientes: habilita WinRM (y NETWORK SERVICE en el grupo Event Log Readers)
> wecutil qc           # colector: configura el servicio Windows Event Collector
> ```

### 1.2 Event parsing: cuando el parser no entiende {#parsing}

Cuando un firewall escribe una línea de texto, para el SIEM eso es solo una cadena de caracteres. Para buscar "todas las conexiones desde esta IP" necesita saber qué parte de la cadena es la IP. Esa tarea es del **parser**: convierte una línea de texto en campos con nombre. Si falla, el evento llega, se guarda, consume licencia... y **no sirve**, porque las reglas que buscan `source.ip` no lo ven.

> [!HOW] Cómo se parsea y cómo se rompe
> 1. El SIEM identifica el tipo de fuente (por puerto, etiqueta o formato) y elige un parser.
> 2. El parser aplica expresiones regulares o patrones *grok*, pares clave=valor, o lee JSON, XML o CEF para sacar cada campo.
> 3. Extrae la **marca de tiempo** del evento. Si no puede, muchos SIEM usan la hora de llegada y el evento queda mal fechado.
> 4. Si nada encaja, el evento acaba como *unparsed*, con los campos vacíos.
>
> Las causas típicas de rotura son un **firmware** que cambia el formato del log, una fuente nueva sin parser o un campo añadido que desplaza las columnas.

Veamos un caso real. Fíjate en cómo el mismo firewall cambia de formato tras una actualización, y en qué queda el evento dentro del SIEM.

> [!REAL] El mismo evento, antes y después de un upgrade
> ```text FW-EDGE-01, antes: clave=valor (el parser funciona)
> 2026-11-30T23:58:10Z FW-EDGE-01 action=deny src=203.0.113.45 spt=51514 dst=10.20.1.15 dpt=445 proto=tcp rule=OUTSIDE_IN
> ```
>
> ```text FW-EDGE-01, después del firmware 10.0: JSON (el parser viejo no encaja)
> 2026-12-01T01:42:31Z FW-EDGE-01 {"act":"deny","source":{"ip":"203.0.113.45","port":51514},"destination":{"ip":"10.20.1.15","port":445},"policy":"OUTSIDE_IN"}
> ```
>
> ```text Lo que queda en el SIEM
> source.ip=(empty)  destination.port=(empty)  event.outcome=(empty)  parse_status=failed
> ```
>
> El efecto dominó es este: la regla de *port scan* deja de disparar (**false negative**), el panel de "conexiones bloqueadas" cae a cero y, como los eventos siguen llegando, **el monitor de volumen no se queja**.

> [!WHY] ¿Por qué es tan peligroso?
> Porque es **silencioso**: el volumen es normal y la fuente "reporta", así que ningún indicador básico se pone en rojo. Un SIEM maduro vigila por fuente el **% de eventos parseados** y la **tasa de relleno** de los campos críticos. ECS (*Elastic Common Schema*, que verás en la siguiente sección) incluso reserva una categoría para estos casos: `event.kind: pipeline_error`.

> [!TRAP] Distractores típicos
> - *"The firewall stopped sending logs"*: no, si los eventos llegan con volumen normal.
> - *"Increase the correlation time window"*: no rellena campos vacíos.
> - Si una detección "dejó de funcionar" justo tras un cambio en la fuente (upgrade, formato nuevo), sospecha del parser **antes** que de la regla.

### 1.3 Normalización y esquemas comunes {#normalizacion}

Mira la tabla de abajo antes de seguir: la misma información, una IP de origen, se llama de cinco maneras distintas según quién la escriba. Normalizar es traducir todos esos dialectos a **un** idioma: mismos nombres de campo, mismos valores, misma zona horaria. NIST SP 800-92 la describe como convertir cada campo a una representación concreta y categorizarlo de forma consistente.

La tabla compara cómo expresa cada fuente cuatro datos básicos, y te sirve para ver por qué sin normalización una sola regla no podría cubrirlas a todas.

| Dato | Windows 4625 | sshd (Linux) | Firewall | ECS (Elastic) | CIM (Splunk) |
|---|---|---|---|---|---|
| IP de origen | `IpAddress` | `from 203.0.113.45` | `src=` | `source.ip` | `src` |
| Usuario | `TargetUserName` | `for invalid user admin` | (no aplica) | `user.name` | `user` |
| Resultado | 4625 = fallo | `Failed password` | `action=deny` | `event.outcome: failure` | `action=failure` |
| Hora | `TimeCreated` (UTC) | `Dec  1 05:12:44` (sin año ni zona) | ISO 8601 | `@timestamp` | `_time` |

Reconoce los nombres de los esquemas: **Elastic Common Schema (ECS)**, el **Common Information Model (CIM)** de Splunk (con modelos como *Authentication* o *Network_Traffic*), **OCSF** (*Open Cybersecurity Schema Framework*, multifabricante) y formatos de transporte como **CEF** y **LEEF**. El examen no pide nombres de campos, sino **para qué** sirve un esquema común: escribir detecciones y dashboards **una vez** para todas las fuentes.

> [!TIP] Normaliza, pero guarda el original
> Conserva el mensaje crudo (en ECS, el campo `event.original`): SP 800-92 pide que la gestión de logs no altere los originales, y eso es lo que les da valor como evidencia. Y compara `@timestamp` (cuándo ocurrió) con `event.ingested` (cuándo llegó): la diferencia es la **latencia de tu pipeline**.

### 1.4 Event duplication: el mismo evento dos veces {#duplicacion}

Un día cambias la configuración de recolección y, de pronto, la regla de fuerza bruta dispara el doble de alertas sin que haya más ataques. Probablemente tienes un **duplicate**: **el mismo evento** registrado más de una vez. No lo confundas con una **repetición**: dos fallos de contraseña seguidos son dos eventos reales, no un duplicado.

> [!HOW] De dónde salen los duplicados
> - **Dos caminos de recolección** para la misma fuente: por ejemplo, un agente *y* syslog desde el mismo servidor.
> - **Alta disponibilidad mal resuelta**: dos WEC con la misma suscripción (el cliente envía a ambos, como documenta Microsoft para HA) y **los dos** reenvían al SIEM.
> - **Reintentos**: la entrega es *at-least-once* (al menos una vez). Si no llega el ACK, el emisor reenvía aunque el original sí hubiera llegado.
> - **Ventanas de API solapadas**: pedir "los últimos 15 minutos" cada 10 minutos sin deduplicar.

> [!WHY] ¿Por qué importa en seguridad, y no solo en la factura?
> Las reglas de umbral **cuentan**. Si cada 4625 llega dos veces, "10 fallos en 5 minutos" se cumple con solo 5 fallos reales, y el resultado son **false positives** y alertas dobles. Además, las métricas mienten y pagas la ingesta dos veces.

> [!REAL] Deduplicar bien
> 1. **Arregla el origen**: deja un solo camino por fuente, o usa HA activo/pasivo.
> 2. Si no puedes, deduplica por una **clave única**: en Windows, `Computer` + `Channel` + `EventRecordID`; en otras fuentes, el ID del evento o un hash del mensaje crudo + hora + host.
> 3. Usa una **ventana de deduplicación** acotada (de minutos).
> 4. **Nunca** deduplices por "contenido parecido": dos 4625 idénticos salvo el `EventRecordID` son **dos intentos reales**. Para el ruido repetitivo está la **aggregation** (un solo registro con un contador).

> [!TRAP] Distractor típico
> *"Double the threshold of the correlation rule"*: tapa el síntoma, crea **false negatives** el día que caiga un colector y deja las métricas infladas. La respuesta buena ataca la causa.

### 1.5 Non-reporting devices: el silencio también es una señal {#non-reporting}

¿Qué pasa cuando un servidor deja de enviar logs? Pues nada: ni alertas ni errores. Un SIEM solo ve lo que le llega, y "sin alertas" se confunde fácilmente con "todo bien". Un dispositivo que **deja de enviar** es un punto ciego que nadie ve.

> [!ANALOGY] El vigilante que deja de llamar
> Si el vigilante nocturno llama a la central cada hora, una noche sin llamadas no es una noche tranquila: es un vigilante dormido, herido o maniatado. El **heartbeat** es esa llamada.
> *Dónde se rompe:* una fuente puede "llamar" (heartbeat correcto) y aun así no enviar los eventos útiles (parser roto, auditoría desactivada). Vigila heartbeat, volumen **y** calidad.

> [!HOW] Por qué se calla una fuente y cómo lo detectas
> Las causas benignas son la caída del agente, un cambio de ACL, un disco lleno, un certificado TLS caducado o una cuota agotada. Las causas **maliciosas** son borrar el log (1102), cambiar la auditoría (4719) o apagar la protección (Defender 5001); en MITRE ATT&CK, *Impair Defenses* (T1562) e *Indicator Removal* (T1070).
> 1. **Inventario**: cruza el CMDB (la base de datos de activos de la empresa) con las fuentes que ha visto el SIEM. Lo que nunca apareció es un punto ciego desde el primer día.
> 2. **Last seen por fuente** frente a su **cadencia esperada**: un DC no puede pasar 10 minutos callado, pero el switch de una sucursal pequeña quizá sí.
> 3. **Heartbeats**: señales de vida aunque no haya eventos (los agentes de Azure Monitor escriben en la tabla `Heartbeat` una vez por minuto).
> 4. **Volumen fuera de rango**: una caída brusca de EPS (eventos por segundo) es tan sospechosa como un pico.
> 5. **Alerta con dueño**: el control AU-5 de NIST SP 800-53 exige alertar al personal definido cuando falla el registro de auditoría.

Estas dos consultas, una en KQL (el lenguaje de Microsoft Sentinel) y otra en SPL (el de Splunk), hacen exactamente lo que describen los puntos 2 y 3: buscar fuentes cuyo último evento es demasiado antiguo.

> [!REAL] Consultas de "silencio" (ejemplos didácticos)
> ```kusto KQL: agentes sin heartbeat en 15 minutos
> Heartbeat
> | summarize LastHeartbeat = max(TimeGenerated) by Computer
> | where LastHeartbeat < ago(15m)
> ```
>
> ```spl SPL: hosts sin eventos desde hace más de 60 minutos
> | tstats latest(_time) AS last_seen WHERE index=* BY host
> | eval minutes_silent = round((now() - last_seen) / 60)
> | where minutes_silent > 60
> ```

> [!TRAP] Distractores típicos
> - *"No alerts were generated for DC02 overnight, so no action is required"*: el silencio de un activo crítico **es** el hallazgo.
> - *"Restart the agent and close the ticket"*: si lo último que llegó fue un **1102** o un **4719**, primero investiga (posible evasión).

### 1.6 Retention: cuánto guardar, dónde y por qué {#retencion}

Guardar logs cuesta dinero, pero no tenerlos cuesta investigaciones: si descubres una intrusión hoy y tus logs solo llegan a hace una semana, no podrás saber cuándo empezó. La política de **retention** decide **cuánto tiempo** se guarda cada tipo de log, **en qué nivel** de almacenamiento y **con qué integridad**.

La solución que se impuso es no tratar todos los logs igual: los recientes se guardan donde se buscan rápido (y cuesta más), y los antiguos se mueven a almacenamiento barato y lento.

> [!HOW] Niveles de almacenamiento
> - **Hot**: discos rápidos, indexado completo, búsquedas en segundos; ahí corren las reglas.
> - **Warm**: sigue siendo consultable, pero más barato y algo más lento.
> - **Cold / archive**: almacenamiento de objetos; la búsqueda es lenta o exige una "rehidratación" previa. Es barato.
> - **Frozen / delete**: lo más barato y, al final del periodo, el borrado (*disposal*).
>
> Elasticsearch llama a sus fases *hot, warm, cold, frozen, delete*; Splunk habla de *buckets* hot, warm, cold y frozen.

![Retention tiers: coste frente a velocidad de búsqueda, requisitos legales y legal hold](../shared/img/w11-retention-tiers.svg)

Los plazos no los inventa el equipo de seguridad: vienen de normas y leyes. Esta tabla te dice qué exige cada origen, y te sirve para fijar el mínimo antes de optimizar costes.

> [!REAL] Requisitos que marcan la retención
> | Origen | Qué exige |
> |---|---|
> | **PCI DSS v4.0** (req. 10.5.1) | Historial de logs de auditoría **al menos 12 meses**, con los **3 más recientes disponibles de inmediato** |
> | **OMB M-21-31** (agencias federales de EE. UU.) | Mínimo **12 meses en almacenamiento activo** y **18 en almacenamiento frío** (la captura completa de paquetes, solo 72 h) |
> | **Privacidad** (p. ej. limitación del plazo de conservación del GDPR) | Los logs con datos personales no se guardan indefinidamente "por si acaso" |
> | **Legal hold** | Suspende el borrado de los datos afectados mientras dure el caso |

> [!WHY] ¿Cómo elijo el número?
> Hazte tres preguntas. Primera: **¿qué exigen ley y contratos?**, que marca el mínimo. Segunda: **¿cuánto tarda un atacante en ser detectado?** Con un [[dwell time|tiempo de permanencia del atacante]] de semanas, 7 días de logs te dejan a ciegas. Tercera: **¿cuánto cuesta?**, y para eso existen los niveles. Además, SP 800-92 distingue **log retention** (el archivo rutinario) de **log preservation** (conservar lo que se borraría, típicamente para un incidente o una investigación).

> [!TRAP] Distractores típicos
> - *"Keep all logs in hot storage for 12 months"*: cumple, pero es lo **caro**. Si el escenario dice *cost*, la respuesta es **tiered storage**.
> - *"Delete the logs on schedule despite the legal hold"*: el legal hold **prevalece** sobre la política de borrado.
> - *"Archive the logs on the server that generates them"*: un atacante con privilegios borra ambos. Archiva fuera, con **integridad** (hashes, almacenamiento WORM/inmutable).

### 1.7 Enriquecimiento: dar contexto al evento {#enriquecimiento}

Un evento como "login fallido desde 198.51.100.7" dice *qué* pasó, pero no te ayuda a decidir si te preocupa. El **enrichment** añade *quién*, *dónde* y *cuánto importa*, y eso es lo que permite priorizar. Esta tabla muestra de dónde sale cada dato extra y qué decisión habilita.

| Enriquecimiento | De dónde sale | Qué permite |
|---|---|---|
| **Geo-IP / ASN** | Bases de geolocalización IP | "País nuevo", "IP de hosting", *impossible travel* |
| **Asset criticality** | CMDB / inventario | Distinguir un DC de un portátil de pruebas |
| **Identity** | IdP, Active Directory, RR. HH. | Cuenta privilegiada, empleado dado de baja |
| **IP → host** | Logs de DHCP y VPN | Qué equipo tenía la IP **a esa hora** |

> [!TRAP] Contexto que miente
> La geo-IP falla con VPNs, operadores móviles y salidas cloud; un CMDB desactualizado etiqueta como "baja criticidad" un servidor que hoy guarda datos de clientes. El enriquecimiento es una **pista**, no una prueba.

> [!EXAM] SIEM en el examen: pistas del enunciado
> - "*events are received but fields are empty*" → **parsing**.
> - "*alerts doubled after a second collector was added*" → **event duplication**.
> - "*the last event from the server was received at 02:13*" → **non-reporting device**; si antes hubo 1102 o 4719 → posible **log tampering**.
> - "*retain logs for one year at the lowest cost*" → **tiered retention**.
> - "*events from the branch office appear out of order*" → **NTP** y normalización a UTC.
> - "*forward Windows events to a central collector without third-party agents*" → **WEF/WEC**; "*syslog over UDP; some events never arrive*" → TCP/TLS.
> - Colocaciones: *ingest logs*, *parse a log*, *normalize fields*, *enrich events*, *deduplicate events*, *place a legal hold*.

> [!QUIZ] Tras añadir un segundo WEC por alta disponibilidad, la regla "10 fallos de logon en 5 minutos" dispara el doble y los eventos repetidos tienen el mismo `EventRecordID`. ¿Qué haces?
> Es **event duplication**: ambos WEC reenvían lo mismo. Deduplica por `Computer` + `Channel` + `EventRecordID` en la ingesta, o deja que solo un WEC reenvíe al SIEM. Subir el umbral al doble crearía *false negatives* el día que caiga un colector.

## 2. Análisis de datos agregados (aggregate data analysis) {#agregado}

Un evento aislado casi nunca cuenta una historia. Un solo login fallido es ruido; cien fallos seguidos desde la misma IP, seguidos de un éxito, ya son una historia. La historia aparece cuando **juntas** eventos de distintas fuentes y momentos, **reduces** el ruido para poder verla, **priorizas** lo que pesa y miras cómo **evoluciona** con el tiempo. Esta sección recorre esas cuatro habilidades.

### 2.1 Correlación {#correlacion}

Imagina que cada fuente es un testigo que solo vio un trozo de la escena: el firewall vio una conexión, el servidor vio un login y el proxy vio una descarga. Ninguno sabe que son el mismo atacante. La **correlation** es la tarea de relacionar dos o más eventos para reconstruir esa historia. Según SP 800-92, la forma más común es la correlación **basada en reglas**, que enlaza entradas de una o varias fuentes por valores como la hora, la IP o el tipo de evento.

Una regla de correlación se construye con seis piezas. Esta es su anatomía, para que veas qué decide cada una:

> [!HOW] Anatomía de una regla de correlación
> 1. **Alcance**: qué eventos entran (logons, VPN, IdP) y de qué periodo, es decir, el [[lookback|periodo hacia atrás que revisa cada ejecución]].
> 2. **[[Join key|campo común que enlaza los eventos]]**: puede ser el usuario, la IP de origen, el host o el `Logon ID` de Windows, que liga un 4624 con el 4672 de la misma sesión.
> 3. **Ventana de tiempo**: **fija** (bloques de 14:00 a 14:15) o **deslizante** (los 15 minutos anteriores a cada evento).
> 4. **Condición**: un umbral (≥ 10 fallos), una **secuencia** (fallos *y después* éxito), una **ausencia** ("backup started" sin "backup finished") o una coincidencia con inteligencia de amenazas.
> 5. **Contexto**: el enriquecimiento sube o baja la prioridad.
> 6. **Salida**: una alerta con la evidencia adjunta y una supresión, para no repetirla cada 5 minutos.

![Correlación con ventana de tiempo: fuerza bruta por usuario frente a password spraying por IP](../shared/img/w11-correlation-window.svg)

Veamos el patrón clásico en dos lenguajes de consulta. El caso es "muchos fallos, luego un éxito, desde un país nuevo", que casi siempre significa que alguien adivinó una contraseña. Presta atención a las diferencias entre las dos versiones, porque ahí está la lección.

> [!REAL] El clásico: N fallos + un éxito + país nuevo (ejemplos didácticos, simplificados)
> ```spl Pseudo-SPL: bloques fijos de 15 minutos por usuario
> index=auth user=* (action=failure OR action=success)
> | iplocation src
> | lookup usual_countries user OUTPUT usual_country
> | eval new_country = if(action="success" AND Country!=usual_country, 1, 0)
> | bin _time span=15m
> | stats count(eval(action="failure")) AS fails,
>         count(eval(action="success")) AS successes,
>         max(new_country) AS success_from_new_country BY user, _time
> | where fails >= 10 AND successes >= 1 AND success_from_new_country = 1
> ```
>
> ```kusto KQL: fallos seguidos de un éxito en 15 minutos (Entra ID)
> let fails = SigninLogs
>     | where TimeGenerated > ago(1h) and ResultType != "0"
>     | summarize Fails = count(), FirstFail = min(TimeGenerated) by UserPrincipalName;
> SigninLogs
> | where TimeGenerated > ago(1h) and ResultType == "0"
> | join kind=inner (fails | where Fails >= 10) on UserPrincipalName
> | where TimeGenerated between (FirstFail .. (FirstFail + 15m))
> | project TimeGenerated, UserPrincipalName, IPAddress, Location, Fails
> ```
>
> Los detalles deciden. La versión SPL usa bloques fijos: un ataque de 14:12 a 14:20 queda partido en dos bloques y puede no llegar a 10 en ninguno, y además no comprueba el **orden**. La KQL sí exige que el éxito llegue después del primer fallo.

> [!WHY] Por qué falla una correlación aunque la lógica sea buena
> - **Latencia de ingesta:** imagina que la regla corre cada 5 minutos mirando los últimos 5 *por hora del evento*, y que los logs de una API llegan con 10-20 minutos de retraso. Esos eventos caen **fuera** de todas las ejecuciones y nunca se evalúan. La solución es un lookback mayor que la latencia (ventanas solapadas, deduplicando alertas); en KQL, `ingestion_time() - TimeGenerated` mide ese retraso.
> - **Relojes e identidades sin normalizar:** sin NTP, el éxito "ocurre" antes que los fallos. Y `MERIDIAN\LGarcia`, `lgarcia@meridianfreight.example` y `lgarcia` deben tratarse como el mismo usuario, o la regla verá tres personas distintas.
> - **La clave equivocada:** agrupar por usuario detecta fuerza bruta, pero no el **password spraying** (pocas contraseñas contra **muchas** cuentas desde una IP, para no bloquear ninguna). Para eso agrupas por **IP de origen** y cuentas los **usuarios distintos**:
>
> ```kusto KQL: una IP, muchos usuarios distintos (password spraying)
> SigninLogs
> | where TimeGenerated > ago(1h) and ResultType != "0"
> | summarize Users = dcount(UserPrincipalName), Attempts = count() by IPAddress, bin(TimeGenerated, 30m)
> | where Users >= 25
> ```

### 2.2 Audit log reduction: menos volumen sin perder evidencia {#reduccion}

Si guardas y analizas absolutamente todo, la factura de licencias se dispara y los analistas se ahogan. Pero si recortas sin criterio, el día del incidente te falta justo el evento que necesitabas. La **audit log reduction** es la forma de reducir el volumen de datos de auditoría que se analiza o almacena (filtrando, agregando, resumiendo) **sin destruir** lo que necesitarás para investigar.

> [!HOW] Las herramientas (vocabulario de NIST SP 800-92)
> - **Event filtering**: suprimir del análisis o del almacenamiento largo lo que casi seguro no interesa.
> - **Event aggregation**: consolidar entradas similares en una sola con un **contador** (1 000 denegaciones de una IP se convierten en 1 registro con count=1000).
> - **Log reduction**: quitar entradas innecesarias; **event reduction**: quitar **campos** innecesarios de cada entrada.
> - **Niveles**: dejar resúmenes en el nivel caliente y el crudo en uno barato.
>
> La regla de oro es esta: el control **AU-7** de NIST SP 800-53 pide que la reducción **no altere el contenido original ni el orden temporal** de los registros. Reduces lo que *analizas*; no reescribes la evidencia.

La tabla te ayuda a decidir, para un tipo de evento concreto, si recortarlo es razonable o es crear un punto ciego.

> [!REAL] Qué suele reducirse (y qué no)
> | Candidato | ¿Reducir? | Cómo |
> |---|---|---|
> | Windows 5156 (*The Windows Filtering Platform has permitted a connection*) en servidores muy activos | Sí, con cuidado | Filtrar lo conocido o agregarlo; el resto a un nivel barato |
> | Denegaciones repetidas del firewall perimetral | Sí | Agregar por IP, puerto y hora |
> | Logons de red (4624 tipo 3) | **No** a ciegas | Son la huella del **movimiento lateral** (p. ej. *pass-the-hash* aparece como tipo 3 con NTLM) |
> | 1102, 4719, cambios en grupos privilegiados | **Nunca** | Poco volumen, valor altísimo |

> [!TRAP] Reducir a ciegas = crear puntos ciegos
> *"Drop all type 3 logon events at the forwarder to save licensing costs"* suena eficiente y deja al SOC ciego ante el movimiento lateral. Lo correcto es reducir por **valor**: filtrar lo conocido-benigno y documentado, agregar lo repetitivo, mover lo verboso a almacenamiento barato y **conservar** lo de alto valor en el nivel de análisis.

### 2.3 Priorización a partir de datos agregados {#priorizacion-datos}

Con 3 000 alertas en cola no puedes mirarlas una a una, así que agregar sirve sobre todo para decidir **por dónde empezar**. Hay tres técnicas:

- **Risk-based alerting (RBA)**: cada señal débil suma puntos al **riesgo de la entidad** (un usuario o un host), y solo se alerta cuando la suma cruza un umbral. Así, diez señales "medias" sobre un mismo usuario pesan más que una "alta" aislada.
- **Stacking / frequency analysis**: lo que aparece en 9 000 equipos es normal, y el proceso que solo existe en **uno** merece una mirada. Es el principio de *least frequency of occurrence*.
- **Casos**: las 40 alertas del mismo host en 10 minutos no son 40 problemas, son **un** caso.

### 2.4 Tendencias (trends) {#tendencias}

Una **trend** es el comportamiento de una métrica durante semanas o meses. Los umbrales miran minutos, y por eso no ven el ataque *low-and-slow*: 50 MB al día hacia el mismo destino nunca disparan una regla de "más de 1 GB por hora", pero en 90 días suman 4,5 GB sacados de la empresa.

Las tendencias sirven para tres cosas: detectar esos ataques lentos, medir la efectividad de los controles (¿bajan los clics en phishing tras la formación?) y vigilar la salud del SOC (FP por regla, tiempos de respuesta, EPS frente a la licencia). Se mide periodo contra periodo, con medias móviles, y hay que separar la **estacionalidad** (los lunes hay más logins) del cambio real.

> [!EXAM] Análisis agregado en el examen
> - "*multiple low-severity events from different sources involving the same user*" → **correlation** y riesgo por entidad.
> - "*one password tried against hundreds of accounts*" → **password spraying** → agrupa por **source IP**.
> - "*reduce the volume sent to the SIEM without losing forensic value*" → **filtering/aggregation** + niveles.
> - "*slow data exfiltration over several months*" → **trend analysis**.
> - Colocaciones: *correlate events across sources*, *aggregate similar events*, *filter out noise*, *a sliding time window*.

> [!QUIZ] Una regla "≥ 10 fallos por usuario en 5 minutos" nunca disparó, pero 300 cuentas tuvieron 1 o 2 fallos desde la misma IP en 30 minutos y luego dos cuentas tuvieron un éxito. ¿Qué pasó?
> **Password spraying**: el atacante se queda por debajo del umbral por usuario a propósito. La regla correcta agrupa por **IP de origen** en una ventana más larga, cuenta **usuarios distintos** y sube la prioridad si después hay un éxito desde esa IP.

## 3. Líneas base y analítica de comportamiento {#baselines}

¿Cómo sabe un sistema que algo es raro si nadie le ha escrito una regla para eso? Comparándolo con lo que es normal. Una **behavior baseline** (*línea base de comportamiento*) describe con números lo "normal" de una entidad (una red, un servidor, un usuario, una aplicación), y la analítica de comportamiento alerta cuando la realidad se aleja de forma **significativa**.

> [!ANALOGY] El portero del edificio
> Sabe que Ana sale a las 8:10 y que el mensajero viene los jueves. Nadie le dio una lista de intrusos: nota lo que **no encaja**, como un desconocido a las 3 de la madrugada con una furgoneta de mudanzas. Eso es detección por **anomalía**; la detección por **firma** sería una lista de caras de ladrones conocidos.
> *Dónde se rompe la analogía:* el portero tiene sentido común; la analítica solo estadística, así que un empleado nuevo o una reorganización también le parecen "anómalos". Y si el ladrón ya entraba cada noche antes de que el portero empezara, para él es lo "normal".

Ahora, la realidad. Una línea base no es nada mágico: son números guardados (medias, desviaciones, percentiles) que el sistema calcula a partir de logs históricos y almacena junto a cada entidad. Así se construye:

> [!HOW] Cómo se construye una línea base
> 1. **Entidad y métrica**: elige qué mides y de quién, por ejemplo "MB subidos por usuario al día" o "conexiones salientes por servidor y hora".
> 2. **Periodo de aprendizaje**: se necesitan varias semanas de datos, y deben estar **limpios**, sin un atacante ya dentro.
> 3. **Estacionalidad**: el lunes a las 9 no se compara con el domingo a las 4.
> 4. **Lo normal**: se resume con la media y la desviación típica (σ), o con la mediana y los percentiles, que resisten mejor los valores extremos.
> 5. **"Significativo"**: se define como más de 3 σ (**z-score** = (valor − media) / σ), por encima del percentil 99, o "visto por primera vez".
> 6. **Peer groups** y **reaprendizaje**: un DBA se compara con otros DBA, y una línea base de hace un año es arqueología, así que hay que recalcularla.

![Línea base con banda de normalidad, anomalía significativa y el riesgo de una línea base envenenada](../shared/img/w11-baseline-anomaly.svg)

> [!WHY] ¿Qué hace "significativa" una desviación?
> Pesan juntas la **magnitud** (z-score alto), la **rareza** (primera vez que esa cuenta usa RDP), el **contexto** (cuenta privilegiada, datos clasificados) y la **convergencia** de señales débiles (país nuevo + hora inusual + volumen alto). Un pico de descargas de un analista de datos en el cierre trimestral puede ser normal; el mismo pico en una cuenta de servicio, no.

Cada tipo de línea base vigila algo distinto. Esta tabla te dice qué mide cada una y qué desviación concreta debería hacerte sospechar.

| Línea base | Qué se mide | Desviación que debería alertar |
|---|---|---|
| **Network** | Volumen por segmento, protocolos, flujos este-oeste, DNS, periodicidad | Un servidor que empieza a hablar SMB con 200 equipos; conexiones a la misma IP cada 60 s exactos (**beaconing**) |
| **Systems** | Procesos, servicios, tareas programadas, puertos en escucha | Un servicio nuevo en un DC; un proceso nunca visto en ese servidor |
| **Users** | Horarios, ubicaciones, dispositivos, recursos, volumen de datos | Descarga 20 veces mayor que la de su grupo de pares; país nunca visto |
| **Applications/services** | Llamadas a la API, errores, tamaños de respuesta, cuentas de servicio | Cuenta de servicio con logon interactivo (tipo 10); pico de errores 401/403 |

La versión industrial de todo esto es **UEBA** (*user and entity behavior analytics*): líneas base por usuario **y** por entidad (hosts, cuentas de servicio, aplicaciones), grupos de pares y una puntuación de riesgo que combina las desviaciones.

> [!REAL] Línea base y anomalías en KQL (ejemplo didáctico)
> ```kusto KQL: logons por hora y usuario, con anomalías respecto a su propia serie
> SigninLogs
> | where TimeGenerated > ago(30d)
> | make-series Logons = count() default = 0 on TimeGenerated from ago(30d) to now() step 1h by UserPrincipalName
> | extend (Anomalies, Score, Baseline) = series_decompose_anomalies(Logons, 3)
> ```
>
> `series_decompose_anomalies` separa la serie en estacionalidad, tendencia y residuo, y marca los residuos extremos. Las **cuentas de servicio** son las mejores candidatas: su comportamiento es tan repetitivo que cualquier desviación informa mucho.

> [!TRAP] Distractores típicos
> - *"The behavior is anomalous, therefore it is malicious"*: una anomalía es una **pregunta**, no un veredicto.
> - *"UEBA learned it as normal, so it is safe"*: si el atacante ya estaba dentro durante el aprendizaje, la línea base está **envenenada** ([[baseline poisoning|envenenamiento de la línea base]]) y su *beaconing* es "normal". Valida el periodo con threat hunting y combina anomalías con firmas e inteligencia.
> - *"Signature-based detection is enough"*: las firmas no ven el abuso de credenciales válidas.

> [!EXAM] Cómo lo verás en inglés
> - "*Which of the following would BEST detect a compromised account using valid credentials?*" → **UEBA / behavioral baseline**.
> - Expresiones: "*establish a baseline*", "*deviation from the baseline*", "*peer group analysis*", "*first-seen activity*".
> - Pistas: "*valid credentials*", "*insider*", "*unusual time / location / volume*".

> [!QUIZ] La cuenta `svc-backup` autentica cada noche entre la 01:00 y las 03:00 desde dos servidores de copia. Hoy aparece un 4624 **tipo 10** desde una estación de trabajo a las 14:00. ¿Cómo lo tratas?
> Como una desviación **muy significativa**: cuenta de servicio (línea base estrecha), logon **interactivo por RDP** que nunca usa, y origen y hora fuera de patrón. Prioridad alta: posible robo de credenciales. Investiga la estación de origen y la sesión (4672, 4688).

## 4. Incorporar fuentes de datos diversas {#fuentes}

Ninguna fuente lo ve todo. El endpoint ve procesos pero no la red; el firewall ve conexiones pero no usuarios. Por eso el valor del SOC está en **combinar** fuentes para responder a la pregunta concreta de cada alerta.

Esta tabla es tu mapa de fuentes. Cuando una pregunta del examen diga "necesitas saber X", busca en la tercera columna qué fuente lo responde.

| Fuente (EN) | Qué aporta | Pregunta que responde | Cuidado con |
|---|---|---|---|
| **Third-party reports and logs** | Logs de SaaS y proveedores (IdP, correo cloud), informes de un MSSP o un pentest, avisos de brecha de un proveedor | "¿Qué pasó en sistemas que no controlo?" | Formato, latencia y retención los decide el tercero: **negócialos en el contrato** |
| **Threat intelligence feeds** | IoC (IPs, dominios, hashes) y TTPs | "¿Esto es malicioso conocido?" | IoC caducados e IPs compartidas (CDN, cloud) generan FP |
| **Vulnerability scans** | Vulnerabilidades por activo | "¿El host atacado es vulnerable a este exploit?" | Escaneos antiguos; activos sin escanear |
| **CVE details** | Productos afectados, CVSS, CWE, explotación (KEV), probabilidad (EPSS) | "¿Qué tan grave es y se explota?" | CVSS mide **severidad**, no tu riesgo |
| **Bounty programs** | Fallos reportados por investigadores externos | "¿Alguien lo explotó antes del reporte?" | Su tráfico dispara alertas: muchos programas les piden identificarse |
| **DLP data** | Movimientos de datos sensibles y bloqueos | "¿Salieron datos clasificados? ¿Por qué canal?" | Muchos FP; contiene datos sensibles |
| **Endpoint logs** | EDR, Sysmon, SO, antivirus: procesos y conexiones por proceso | "¿Qué se ejecutó y quién lo lanzó?" | Equipos sin agente = puntos ciegos |
| **Infrastructure device logs** | Firewalls, VPN, DNS, DHCP, proxies, WAF | "¿Con quién habló? ¿Qué equipo tenía esa IP?" | Volumen enorme; sin DHCP no sabes quién es quién |
| **Application logs** | Autenticación, autorización y transacciones de apps propias | "¿Hubo abuso de la lógica de negocio?" | Si el desarrollador no registra el evento, no existe |
| **CSPM data** | Configuración cloud: almacenamiento público, puertos abiertos, logging desactivado | "¿La nube está expuesta? ¿Se apagó el registro?" | *Logging disabled* es también un **non-reporting device** |

Leer logs reales es una habilidad que se entrena con ejemplos. Los cuatro siguientes llevan una explicación debajo, campo por campo. Intenta primero leerlos tú y luego compara con la anotación.

> [!REAL] Leer logs reales (anotados)
> ```text Windows Security, Event ID 4625 (extracto)
> An account failed to log on.
> Logon Type:                 3
> Account For Which Logon Failed:
>     Account Name:           lgarcia
>     Account Domain:         MERIDIAN
> Failure Information:
>     Failure Reason:         Unknown user name or bad password.
>     Status:                 0xC000006D
>     Sub Status:             0xC000006A
> Network Information:
>     Source Network Address: 203.0.113.45
> Detailed Authentication Information:
>     Authentication Package: NTLM
> ```
>
> Es un logon de **red** (tipo 3) por NTLM desde una IP externa. El `0xC000006A` significa que **la cuenta existe y la contraseña es incorrecta** (con `0xC0000064` el usuario no existiría, lo que apuntaría a enumeración).
>
> ```text Windows Security, Event ID 4624 (extracto), 40 segundos después
> An account was successfully logged on.
> Logon Information:
>     Logon Type:             10
>     Elevated Token:         Yes
> New Logon:
>     Account Name:           lgarcia
>     Logon ID:               0x3A7F21C
> Network Information:
>     Source Network Address: 203.0.113.45
> ```
>
> Aquí hay un **RDP** (tipo 10) con token elevado desde la misma IP. El `Logon ID` permite seguir esa sesión en los 4672 y 4688 posteriores. Con NLA activado, los fallos de RDP se registran como 4625 de tipo 3, y por eso "muchos 4625 tipo 3 y luego un 4624 tipo 10 desde la misma IP" es la huella típica de una fuerza bruta contra un RDP expuesto.
>
> ```text Firewall Cisco ASA (syslog)
> Dec 01 2026 05:41:09 FW-EDGE-02 : %ASA-4-106023: Deny tcp src outside:203.0.113.45/51514 dst inside:10.20.1.15/445 by access-group "OUTSIDE_IN" [0x0, 0x0]
> ```
>
> En `%ASA-4-106023` van el fabricante, la **severidad 4 (Warning)** y el ID de mensaje. `src outside:IP/puerto` y `dst inside:IP/puerto` indican interfaz, IP y puerto (aquí, 445/SMB desde Internet), y `access-group "OUTSIDE_IN"` es la ACL que lo bloqueó.
>
> ```text Proxy web Squid (formato nativo)
> 1796103669.204    312 10.30.4.22 TCP_DENIED/403 3890 GET http://files.newly-registered.example/setup.exe lgarcia HIER_NONE/- text/html
> ```
>
> De izquierda a derecha, la línea trae la hora **epoch** (UTC), los milisegundos, la IP del cliente, el resultado y código (`TCP_DENIED/403`: lo bloqueó el proxy), los bytes enviados al cliente, el método, la URL, el usuario, la jerarquía (`HIER_NONE`: no contactó con ningún servidor) y el tipo MIME. Queda una pregunta: ¿qué equipo era `10.30.4.22` a esa hora? Eso lo dice **DHCP**.

> [!WHY] Por qué combinar fuentes cambia la prioridad
> "Exploit de CVE-X contra 10.20.1.15" es una alerta más. Pero si el **escaneo** dice "sin parchear", los **CVE details** dicen "en el catálogo KEV de CISA" y el **CMDB** dice "servidor de facturación", esa alerta pasa a la cabeza de la cola. Si el escaneo dice "parcheado", baja muchísimo. El **contexto** decide.

> [!EXAM] Fuentes en el examen
> - "*determine which host had IP 10.30.4.22 at 09:14*" → **DHCP logs**.
> - "*determine whether the targeted server is vulnerable*" → **vulnerability scan**.
> - "*publicly accessible storage bucket*" → **CSPM**. "*sensitive data sent to personal email*" → **DLP**.
> - "*a researcher reported a flaw through our program*" → **bug bounty**: busca en logs históricos si ya fue explotado.

> [!TRAP] Distractor típico
> *"Ingest every available feed into the SIEM"*: más datos no es más seguridad. Cada fuente debe servir a un caso de uso; si no, solo añade coste y ruido. La inteligencia necesita **curación**: un IoC de hace dos años sobre una IP cloud genera falsos positivos a diario.

## 5. Alerting: falsos positivos, fallos y priorización {#alerting}

Un SIEM con buenas fuentes y buena correlación sigue sirviendo de poco si sus alertas son inútiles. Esta sección trata de lo que pasa en el último tramo del camino: por qué las alertas fallan por exceso o por defecto, cómo se afinan sin quedarte ciego y cómo se decide cuál mirar primero.

### 5.1 False positives y false negatives: tuning sin quedarte ciego {#fp-fn}

Toda regla de detección equilibra dos errores. Puede alertar de lo que no es un ataque (**false positive**, el ruido que agota al analista) o callar ante lo que sí lo es (**false negative**, el ataque que no ves). Si intentas bajar uno a lo bruto, sube el otro. El **tuning** bueno añade **contexto** para bajar los dos a la vez.

> [!ANALOGY] El detector de humo de la cocina
> Si pita cada vez que tuestas pan (FP), la familia acaba quitándole la pila: el peor *false negative* posible. La solución no es quitar la pila (desactivar la regla) ni taparlo con cinta (subir el umbral hasta que nunca pite), sino **moverlo** o poner en la cocina un detector de **calor** (otra lógica para ese contexto), manteniendo el de humo en el resto de la casa.
> *Dónde se rompe la analogía:* el fuego no aprende y un atacante sí: si conoce tus umbrales, opera justo por debajo. Por eso necesitas también secuencias, líneas base y señales combinadas.

![Matriz TP/FP/FN/TN y efecto del tuning: subir el umbral cambia FP por FN; añadir contexto separa las curvas](../shared/img/w11-confusion-tuning.svg)

Antes de tocar una regla, mídela. Dos números te dicen si el problema es de ruido o de ceguera:

> [!HOW] Mide antes de tocar
> - **Precision** = TP / (TP + FP): de las alertas, ¿cuántas eran reales? Lo sufre el analista.
> - **Recall** (*detection rate*) = TP / (TP + FN): de los ataques, ¿cuántos vimos? Lo sufre el negocio.
> - **La trampa de la tasa base:** con 1 000 000 de eventos al día y 10 maliciosos, una regla que detecta el 99 % y solo se equivoca con el 0,1 % de lo benigno produce unos 10 TP y unos 1 000 FP: **una alerta real de cada cien**.

Cuando ya sabes qué ajustar, hazlo en este orden, del paso más seguro al más arriesgado. Cada paso explica por qué va donde va:

> [!STEPS] Tuning en orden, del más seguro al más arriesgado
> 1. **Arregla los datos**: los duplicados provocan FP, y un parser roto o unos relojes desfasados provocan FN. Es lo más seguro porque no toca la lógica de detección.
> 2. **Añade contexto**: un PowerShell codificado lanzado por el agente de gestión firmado no es lo mismo que uno lanzado por `winword.exe`.
> 3. **Excepciones estrechas**: define la excepción con proceso padre + firma + grupo de hosts + hash del comando, y con **dueño**, **ticket** y **caducidad**. Nunca "excluir `powershell.exe`".
> 4. **Umbrales con datos** y **agrupación de repeticiones** ([[throttling|limitar alertas repetidas]]): una alerta por host y hora, no cien.
> 5. **Degrada en vez de borrar**: lo ruidoso pero útil pasa a ser una "señal que suma riesgo" (RBA).
> 6. **Valida que no creaste FN**: reproduce el ataque (emulación, eventos sintéticos) y comprueba que la regla **sigue disparando**.

> [!TRAP] Distractores típicos
> - *"Disable the rule"* / *"Exclude the process globally"*: quita el FP creando un punto ciego permanente.
> - *"Raise the threshold until the alerts stop"*: cambia FP por FN.
> - Pistas: "*without creating blind spots*", "*while maintaining detection capability*" → excepción **estrecha y documentada** + **validación**.

### 5.2 Alert failures: cuando la alarma no suena {#alert-failures}

Hay un tipo de fallo peor que el ruido: la regla figura como activa, el panel está en verde y, sin embargo, el ataque pasa sin alerta. Es el **alert failure**, una alerta que **debía** dispararse y no lo hizo; en esencia, el *false negative* nacido en la propia maquinaria del SIEM.

> [!HOW] Cómo falla una alerta y cómo lo previenes
> - **Fuente callada o parser roto**: la regla no recibe datos válidos.
> - **Cambio de esquema**: `src_ip` pasó a `source.ip`; la regla busca un campo inexistente y devuelve cero resultados, sin ningún error.
> - **Búsqueda que no corre** (planificador saturado, cuota agotada) o **lookback** menor que la latencia (§2.1).
> - **Notificación rota** (un webhook que falla, un buzón que nadie lee) o una **supresión olvidada** de hace un año.
>
> Para prevenirlo se usa **detection-as-code** (reglas versionadas con pruebas), **eventos sintéticos** que deben disparar una alerta de prueba cada día, un panel que avise de "reglas sin disparar en N días" y ejercicios de emulación de adversarios (*purple teaming*).

### 5.3 Factores de priorización {#priorizacion}

Son las nueve de la mañana y tienes dos alertas abiertas: una "critical" en un quiosco aislado y una "medium" en el servidor de facturación. ¿Cuál abres primero? El objetivo oficial nombra cinco factores para responder: **criticality**, **impact**, **asset type**, **residual risk** y **data classification**. Ninguno basta solo; juntos ordenan la cola.

La tabla dice qué pregunta hace cada factor y qué lo sube o lo baja. Úsala para justificar por qué una alerta va antes que otra.

| Factor (EN) | Qué pregunta responde | Sube la prioridad | La baja |
|---|---|---|---|
| **Criticality** | ¿Cuánto depende el negocio de este activo? | DC, ERP de facturación | Equipo de laboratorio |
| **Impact** | ¿Qué pasa si es real? (C, I, A, dinero, seguridad física) | Cifrado del servidor de nóminas | Escaneo bloqueado en el perímetro |
| **Asset type** | ¿Qué clase de activo es? | IdP/DC, servidor expuesto, OT/PLC, cuenta privilegiada | Quiosco aislado |
| **Residual risk** | ¿Cuánto riesgo queda **tras** los controles? | El EDR no detuvo el proceso | Malware en cuarentena; ataque bloqueado y host parcheado |
| **Data classification** | ¿Qué datos están en juego? | Restricted/Confidential: PII, tarjetas | Public |

![Matriz de priorización: severidad de la detección × criticidad del activo, con modificadores por datos y riesgo residual](../shared/img/w11-alert-priority-matrix.svg)

En la práctica, muchos SOC convierten estos factores en una matriz. Este es un modelo de ejemplo, y la tabla de abajo lo aplica a cuatro alertas concretas.

> [!REAL] Un modelo de puntuación (ejemplo, no un estándar)
> Se usa una matriz **severidad × criticidad** con modificadores: **+1 nivel** si hay datos *Restricted/Confidential* y **−1 nivel** si el **riesgo residual** es bajo (la amenaza ya está contenida). El **asset type** fija suelos: un DC o un sistema OT nunca bajan de P2.
>
> | Alerta | Contexto | Prioridad |
> |---|---|---|
> | Ransomware en `FS01` y el EDR no lo detuvo | Servidor de finanzas, datos Confidential, riesgo residual alto | **P1** |
> | Exploit de un CVE de KEV contra la VPN expuesta; el IPS lo bloqueó | Expuesta a Internet, sigue sin parchear: riesgo residual medio | **P2** |
> | Viaje imposible de un usuario estándar que superó MFA | Portátil estándar, sin datos sensibles | **P3** |
> | Malware en cuarentena en un quiosco aislado | VLAN de invitados, cuarentena confirmada | **P4** |

> [!TRAP] Distractores típicos
> - *"Investigate the alert with the highest vendor severity first"*: la severidad del producto no conoce tu negocio. Un "critical" en un quiosco ya en cuarentena pesa menos que un "medium" de exfiltración desde la base de datos de clientes.
> - Confundir **residual risk** (tras los controles) con **inherent risk** (antes de ellos).

### 5.4 Alertas de malware y de vulnerabilidades {#malware-vulns}

Los dos tipos de alerta más habituales tienen una trampa en común: parecen un punto final, pero solo son el principio. Un antivirus que "detectó" algo no dice que lo haya resuelto, y un CVE de la lista del escáner no dice que te importe.

En el caso del malware, lo que debes mirar es la acción que tomó el antivirus después de detectarlo. Fíjate en esta tabla de eventos de Defender, porque separa "detecté" de "resolví".

> [!HOW] Malware: "detectado" no significa "resuelto"
> Microsoft Defender Antivirus registra en `Microsoft-Windows-Windows Defender/Operational`:
>
> | Event ID | Mensaje | Lectura del SOC |
> |---|---|---|
> | **1116** | The antimalware platform detected malware or other potentially unwanted software | Detección: aún no sabes si se resolvió |
> | **1117** | ...performed an action to protect your system... | Acción tomada (cuarentena), **salvo** que la acción sea *Allow* |
> | **1118** | ...attempted to perform an action..., but the action failed | **No remediado** |
> | **1119** | ...encountered a critical error when trying to take action... | **No remediado**, error crítico |
> | **5001** | Real-time protection is disabled | ¿Quién la apagó? Posible evasión |
>
> Ante un 1116 + 1118, trata el host como **infectado**: aíslalo con el EDR, busca el mismo hash en el resto del parque (*scoping*), revisa el proceso padre y la cuenta, y conserva evidencia. Un 1116 + 1117 en un activo poco crítico va a la cola normal, pero pregunta **cómo llegó**.

Con las vulnerabilidades pasa algo parecido: la lista del escáner puede tener miles de líneas, y no todas merecen la misma urgencia. Para convertirla en una alerta accionable se responden tres preguntas, en este orden:

> [!HOW] Vulnerabilidades: de la lista del escáner a la alerta accionable
> 1. **Qué**: el CVE y su severidad **CVSS** (en v4.0, de FIRST, CVSS-B es solo la base; CVSS-BT/BE/BTE añaden amenaza y entorno).
> 2. **Si se explota**: el catálogo **KEV** de CISA (explotación activa confirmada) y **EPSS** de FIRST (probabilidad, de 0 a 1, de explotación en los próximos 30 días).
> 3. **Dónde y cuánto importa**: qué activos la tienen, cuáles están expuestos, su criticidad y los controles compensatorios.
>
> Un CVSS 9.8 en una aplicación interna aislada puede esperar al ciclo de parches. En cambio, un CVSS 7.5 **en KEV** en la VPN expuesta es una emergencia hoy, y si el IDS ve un intento de explotación contra ella, ya es un posible incidente.

> [!EXAM] Alerting en el examen
> - "*Which alert should the analyst investigate FIRST?*" → los cinco factores: activo crítico + datos sensibles + amenaza no contenida.
> - "*The rule has not triggered in 60 days, although the penetration test should have triggered it*" → **alert failure**.
> - "*CVSS 9.8 on an isolated system vs. CVSS 7.5 actively exploited on an internet-facing system*" → primero el **explotado y expuesto**.
> - "*The antivirus detected the malware, so no further action is required*" → falso: comprueba la acción (1117/1118/1119).
> - Colocaciones: *triage an alert*, *escalate to incident response*, *tune a rule*, *suppress duplicate alerts*, *isolate a host*.

> [!QUIZ] Una regla de "PowerShell codificado" genera 380 alertas diarias y el 97 % las provoca un agente de gestión firmado en los servidores. ¿Qué haces?
> Una **excepción estrecha**: ese ejecutable padre (ruta + firma), ese grupo de servidores y, si es posible, el hash del comando, con dueño y caducidad. Después **valida** lanzando un comando codificado desde otro proceso padre (p. ej. Office) para confirmar que la regla sigue detectando.

## 6. Reporting y métricas: visualización y dashboards {#reporting}

Un mismo dato se cuenta distinto según quién lo escucha. El analista necesita ver qué investigar ahora; el CISO, si el programa mejora; la junta, si el riesgo es aceptable. Un buen **dashboard** responde **la pregunta de su audiencia** con el nivel de agregación adecuado: detalle en tiempo real para el analista, tendencias para el CISO y riesgo de negocio para la junta.

El primer paso es elegir el gráfico según la pregunta, no según lo que se vea más bonito. Esta tabla empareja cada pregunta con su visualización y con el error que más se comete al hacerlo.

> [!HOW] Elige la visualización por la pregunta
> | Pregunta | Visualización | Error típico |
> |---|---|---|
> | ¿Cómo evoluciona X? | Línea (serie temporal) | Dos ejes Y que inventan correlaciones |
> | ¿Cuáles son los top-N? | Barras horizontales ordenadas | Tarta de 15 porciones |
> | ¿Cuándo ocurre? (hora × día) | Mapa de calor | Tabla de 168 celdas sin color |
> | ¿Un número clave? | Indicador (KPI) con tendencia y objetivo | Un gráfico para un solo valor |
> | ¿Qué investigo? | Tabla ordenada con enlace al evento | Gráfico sin acceso al detalle |

Y estas son las métricas que alimentan esos gráficos. Fíjate en que *MTTR* tiene tres significados posibles, y que el examen puede esperar que preguntes cuál se usa.

> [!REAL] Métricas que debes saber definir
> - **MTTD** (*mean time to detect*): media del tiempo entre el compromiso y la detección.
> - **MTTR**: ¡define cuál! *Mean time to respond* (de la detección a la contención), *to recover* o *to remediate*.
> - **Dwell time**: cuánto estuvo el atacante dentro antes de ser detectado.
> - **Calidad y visibilidad**: % de alertas TP por regla, cobertura de técnicas de MITRE ATT&CK, % de fuentes críticas reportando, latencia de ingesta.
>
> Veamos el cálculo con números. Cuatro incidentes tardaron 12 h, 48 h, 0,5 h y 3,5 h en detectarse, así que MTTD = 64 / 4 = **16 h**. Sin embargo, la **mediana** es 7,75 h, porque un solo caso de 48 h arrastra la media hacia arriba. Reporta ambas y su tendencia.

![Un dashboard por audiencia: SOC (operativo), CISO (tendencias y cobertura) y junta (riesgo de negocio)](../shared/img/w11-dashboards-audience.svg)

> [!WHY] ¿Por qué no un único dashboard para todos?
> Porque cada audiencia decide cosas distintas. El analista decide **qué investigar ahora** (cola por prioridad, salud de fuentes, SLA). El CISO decide **dónde invertir** (¿mejora el MTTD?, ¿qué técnicas no cubrimos?). La junta decide **si el riesgo está dentro del apetito** y necesita pocos indicadores, con tendencia y objetivo.

> [!TRAP] Métricas de vanidad
> "Ataques bloqueados" o "eventos ingeridos" impresionan y no dicen si estás más seguro. Y una métrica convertida en objetivo se manipula: si premias "alertas cerradas por hora", se cerrarán sin investigar. Prefiere métricas de resultado (MTTD/MTTR, dwell time, cobertura) con su tendencia.

> [!EXAM] Cómo lo verás en inglés
> - "*The board requests a quarterly report on security posture*" → pocos **KPIs/KRIs** con **tendencia** y lenguaje de negocio.
> - "*The SOC manager wants to measure detection and response efficiency*" → **MTTD** y **MTTR**.
> - "*Which visualization BEST shows how failed logins changed over six months?*" → **line chart**.
> - Colocaciones: *build a dashboard*, *track a metric*, *report trends*, *reduce the mean time to detect*.

> [!QUIZ] El CISO quiere un dashboard mensual. ¿Por qué "número de eventos ingeridos" es mala métrica y qué pondrías en su lugar?
> Mide actividad, no resultados: sube con un duplicado y baja con una fuente caída. Mejor **MTTD y MTTR con tendencia**, **% de fuentes críticas reportando**, **cobertura ATT&CK** y **tasa de falsos positivos** de las reglas principales.

## 7. Comparativas y decisiones {#decisiones}

Esta última tabla reúne toda la semana en forma de atajo: lee la frase del escenario en la primera columna y mira qué concepto debes reconocer y cuál suele ser la respuesta **BEST**. Úsala para repasar, no para memorizar sin entender cada fila.

| Si el escenario dice... | Piensa en... | Respuesta BEST típica |
|---|---|---|
| Eventos con campos vacíos tras un upgrade | Parsing | Corregir el parser; vigilar el % de parseo |
| Alertas duplicadas tras añadir un colector | Event duplication | Deduplicar por ID único o un solo camino |
| Un activo crítico dejó de enviar logs | Non-reporting device | Alerta de silencio; si hubo 1102/4719, posible incidente |
| Guardar un año al menor coste | Retention | Niveles hot + cold con integridad |
| Investigación legal sobre un empleado | Legal hold / preservation | Suspender el borrado de los datos afectados |
| Pocas contraseñas contra muchas cuentas | Correlación por IP | Agrupar por IP y contar usuarios distintos |
| Logs cloud con 15 min de retraso; la regla no dispara | Latencia de ingesta | Lookback mayor que la latencia |
| Reducir el coste de licencia del SIEM | Audit log reduction | Filtrar/agregar ruido; conservar lo de alto valor |
| Credenciales válidas usadas de forma inusual | Baseline / UEBA | Analítica de comportamiento con pares |
| Regla ruidosa por una herramienta legítima | Tuning | Excepción estrecha y con caducidad + prueba |
| Una regla no dispara desde hace meses | Alert failure | Eventos sintéticos/emulación; revisar campos |
| ¿Qué alerta primero? | Prioritization factors | Activo crítico + datos clasificados + riesgo residual alto |
| AV: 1116 seguido de 1118 | Malware alert | Aislar, buscar alcance, investigar |
| CVE de KEV en un sistema expuesto | Vulnerability alert | Remediar primero, aunque otro CVSS sea mayor |
| Informe trimestral para la junta | Reporting | Pocos indicadores con tendencia, lenguaje de negocio |

## Resumen en inglés (Read it like the exam) {#resumen-en}

A **SIEM** is a pipeline: it **collects** events (agents, syslog, **Windows Event Forwarding**, APIs), **parses** raw text into fields, **normalizes** them into a common schema, **enriches** them with asset, identity, geo-IP and threat intelligence context, **correlates** them, and raises **alerts** that analysts or **SOAR** playbooks triage. Every stage can fail silently. A broken **parser** produces events with empty fields and creates **false negatives**; **event duplication** inflates counts and triggers **false positives**; a **non-reporting device** is a blind spot, and silence right after a log-clearing event (1102) suggests tampering. **Retention** balances legal requirements, investigation needs and cost, typically with **hot/warm/cold tiers**, integrity protection and **legal holds** that suspend deletion.

**Aggregate data analysis** finds relationships across events. **Correlation** rules need the right **join key**, an adequate **time window** and a lookback longer than the **ingestion delay**. **Audit log reduction** filters and aggregates noise without altering the original records. **Trend analysis** reveals low-and-slow activity that thresholds miss. **Behavior baselines** describe normal activity for networks, systems, users (**UEBA**) and applications; a significant deviation combines magnitude, rarity and context.

**Alert tuning** should add context and narrow, documented exceptions, and then **validate** that detection still works; disabling a rule simply trades false positives for false negatives. Detect **alert failures** with synthetic events and health monitoring. Prioritize alerts by **criticality**, **impact**, **asset type**, **residual risk** and **data classification**. Finally, build **dashboards** for each audience and track outcome metrics such as **MTTD**, **MTTR** and **dwell time**.

## Glosario de la semana {#glosario}

:::glossary w11

## Cobertura de objetivos {#cobertura}

| Sub-tema oficial (EN) | Dónde se explica |
|---|---|
| SIEM: Event parsing | [§1.2](#parsing) |
| SIEM: Event duplication | [§1.4](#duplicacion) |
| SIEM: Non-reporting devices | [§1.5](#non-reporting) |
| SIEM: Retention | [§1.6](#retencion) |
| SIEM: Event false positives/false negatives | [§1.2](#parsing), [§1.4](#duplicacion), [§5.1](#fp-fn) |
| Aggregate data analysis: Correlation | [§2.1](#correlacion) |
| Aggregate data analysis: Audit log reduction | [§2.2](#reduccion) |
| Aggregate data analysis: Prioritization | [§2.3](#priorizacion-datos) |
| Aggregate data analysis: Trends | [§2.4](#tendencias) |
| Behavior baselines and analytics: Network, Systems, Users, Applications/services | [§3](#baselines) |
| Data sources: Third-party reports and logs | [§4](#fuentes) |
| Data sources: Threat intelligence feeds | [§4](#fuentes), [§1.7](#enriquecimiento) |
| Data sources: Vulnerability scans | [§4](#fuentes), [§5.4](#malware-vulns) |
| Data sources: CVE details | [§4](#fuentes), [§5.4](#malware-vulns) |
| Data sources: Bounty programs | [§4](#fuentes) |
| Data sources: DLP data | [§4](#fuentes) |
| Data sources: Endpoint logs | [§4](#fuentes), [§0](#fundamentos) |
| Data sources: Infrastructure device logs | [§4](#fuentes) |
| Data sources: Application logs | [§4](#fuentes) |
| Data sources: CSPM data | [§4](#fuentes) |
| Alerting: False positives/false negatives | [§5.1](#fp-fn) |
| Alerting: Alert failures | [§5.2](#alert-failures) |
| Alerting: Prioritization factors (Criticality, Impact, Asset type, Residual risk, Data classification) | [§5.3](#priorizacion) |
| Alerting: Malware, Vulnerabilities | [§5.4](#malware-vulns) |
| Reporting and metrics: Visualization, Dashboards | [§6](#reporting) |

## Practica {#practica}

- [Preguntas interactivas del objetivo 4.1](../evaluaciones/practica.html?obj=4.1)
- Lab: [Lab 04 — SOC shift: correlate or drown](../labs/lab-04-siem-correlation/index.html)
- Parte B de la semana: [Vulnerabilidades, ataques y mitigaciones (4.2)](teoria-vulnerabilidades.md)
- Repaso rápido: [cheatsheet de SIEM y hunting](../cheatsheets/cs-siem-hunting.md)
