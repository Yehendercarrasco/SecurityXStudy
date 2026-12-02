# CySA+ exprés: operaciones de seguridad para SecurityX (Security operations refresher)

> [!KEY] Qué cubre este módulo
> Un repaso **rápido** (lectura de 60 a 90 minutos) del núcleo de **CompTIA CySA+ (CS0-004)** que SecurityX da por sabido: cómo trabaja un SOC, cómo se leen logs, qué hace un SIEM, qué son los IoC y la inteligencia de amenazas, cómo se busca y se analiza una intrusión, cómo se gestionan vulnerabilidades y cómo se responde a un incidente y se informa de él.
>
> **Para quién es:** para ti si el diagnóstico de nivelación te dio **menos del 70 %** en este bloque. Si superaste el 70 %, salta a la tabla final y a las preguntas de repaso.
>
> **Lo que NO es:** no sustituye a la certificación CySA+. Se omite a propósito lo que SecurityX no usa (ver "Cobertura"). Está escrito desde el punto de vista del **analista defensivo**, con datos de ejemplo inofensivos (IPs de documentación `203.0.113.x`, `198.51.100.x`, dominios `example.com`).
>
> Se apoya en las semanas [09](../semana-09-eng-automation/teoria.md), [11](../semana-11-ops-siem/teoria.md) y [12](../semana-12-ops-hunting-ir/teoria.md); aquí está lo básico que ellas dan por sabido.

:::toc

## 1. El SOC y el flujo de una alerta {#cy-soc}

**La idea en una frase:** un **Security Operations Center (SOC)** es el equipo (y el proceso) que vigila de forma continua la actividad de la organización, decide qué señales son amenazas reales y las gestiona hasta cerrarlas.

> [!ANALOGY] La central de emergencias
> Un SOC se parece a una central 112: entran cientos de llamadas, un operador atiende, descarta bromas y falsas alarmas, y solo manda una ambulancia o un equipo especializado cuando algo es real. Si todas las llamadas se tratan como incendio, el sistema colapsa; si ninguna, alguien muere.
>
> *Dónde se rompe:* en un SOC el "fuego" se puede propagar mientras investigas, así que el tiempo de decisión importa más que en una llamada aislada.

Muchos SOC se organizan por **tiers** (niveles):

| Nivel | Qué hace | Ejemplo |
|---|---|---|
| **Tier 1** (triage analyst) | Revisa alertas, las enriquece, descarta falsos positivos, escala | Mira una alerta de login anómalo y comprueba la IP y el usuario |
| **Tier 2** (incident analyst) | Investiga a fondo: alcance, línea de tiempo, hosts relacionados; contiene | Correlaciona logs de varios sistemas y aísla el equipo |
| **Tier 3** (threat hunter / experto) | Hunting, forense, ingeniería inversa, ajuste de detecciones | Escribe una regla nueva a partir de un ataque observado |
| **SOC manager** | Prioridades, métricas, relación con la dirección | Informa de MTTD/MTTR |

El flujo de una alerta, en pasos:

> [!HOW] De la alerta al cierre
> 1. **Alert**: una regla del SIEM, el EDR o un usuario genera la señal.
> 2. **Triage** (Tier 1): ¿es real o ruido? Se **enriquece** con contexto: reputación de la IP, hash del archivo, criticidad del activo, quién es el usuario, si hay un cambio planificado.
> 3. **Investigation** (Tier 2): se busca el alcance (¿qué más tocó este usuario o host?), se construye una línea de tiempo y se decide si es un incidente.
> 4. **Escalation**: si es un incidente, se pasa al equipo de respuesta (IR) con severidad, se avisa al dueño del activo y se empieza a contener.
> 5. **Closure**: se documenta el resultado en el ticket (causa, acciones, evidencia) y, si fue un falso positivo, se propone un **tuning** de la regla.

![Flujo de una alerta en el SOC: alert, triage, investigation, escalation y closure, con el bucle de mejora de detecciones.](../shared/img/p-cysa-flujo-alerta.svg)

**Priorización:** no todas las alertas valen lo mismo. Se pondera la **severidad** de la detección, la **criticidad del activo** (un controlador de dominio no es un portátil de pruebas) y el **contexto** (¿ocurre fuera de horario? ¿el usuario es privilegiado?). La saturación de alertas se llama **alert fatigue**, y es un riesgo real: el analista cansado deja pasar la alerta buena.

> [!EXAM] Cómo lo verás en inglés
> - *"An analyst receives an alert... Which of the following should the analyst do FIRST?"* → casi siempre **validar** (triage, comprobar si es falso positivo) antes de contener o borrar nada, salvo que el enunciado diga que hay daño activo.
> - Términos: *triage*, *escalate*, *enrich an alert*, *false positive*, *alert fatigue*, *runbook*, *ticket*, *SLA*.
> - **Pista:** "*prioritize*" + "*critical asset*" → atiende primero lo que afecta al activo más crítico.

> [!REAL] En SecurityX
> El SOC, la fatiga de alertas y el enriquecimiento reaparecen en la [semana 11](../semana-11-ops-siem/teoria.md) (alerting y priorización) y en la [semana 09](../semana-09-eng-automation/teoria.md) (SOAR automatiza el triage). Objetivos del dominio 4 (Security Operations).

> [!QUIZ] Llega una alerta de EDR sobre un portátil de un becario y otra sobre el servidor de nóminas, ambas "medium". ¿Cuál priorizas y por qué?
> El servidor de nóminas: a igual severidad, manda la **criticidad del activo** (datos sensibles, impacto de negocio). Después se valida cada una en triage.

## 2. Leer logs: qué mirar y qué significa {#cy-logs}

**La idea en una frase:** los logs son el "diario" de los sistemas; el analista no los lee enteros, sabe **qué evento buscar** para cada pregunta (¿quién entró?, ¿qué se ejecutó?, ¿quién cambió algo?).

**Windows (Security log).** Los eventos que más se repiten:

| Event ID | Qué significa | Por qué importa |
|---|---|---|
| **4624** | Successful logon | Mira el **Logon Type**: 2 interactivo, 3 red, 10 remoto (RDP) |
| **4625** | Failed logon | Muchas seguidas = fuerza bruta o password spraying |
| **4672** | Special privileges assigned to new logon | Alguien con privilegios de administrador acaba de entrar |
| **4688** | A new process was created | Qué se ejecutó y quién lo lanzó (la línea de comandos requiere activar la auditoría) |
| **4720** | A user account was created | Cuenta nueva: ¿planificada o persistencia? |
| **7045** | A service was installed (System log) | Servicios nuevos: técnica común de persistencia y movimiento lateral |
| **1102** | The audit log was cleared | Borrar logs es una señal fuerte de ocultación |

Ejemplo anotado (simplificado) de un fallo de logon:

```text
EventID=4625  TimeCreated=2026-03-10T02:14:07Z
TargetUserName=admin  LogonType=3          <- intento por red, usuario "admin"
IpAddress=203.0.113.45                     <- origen
FailureReason=Unknown user name or bad password
```

**Linux.** La autenticación va a `/var/log/auth.log` (Debian/Ubuntu) o `/var/log/secure` (RHEL); en sistemas con systemd, `journalctl`. Un `sshd` típico:

```text
Mar 10 02:14:09 srv1 sshd[2210]: Failed password for invalid user admin from 203.0.113.45 port 51522 ssh2
Mar 10 02:14:31 srv1 sshd[2214]: Accepted password for deploy from 203.0.113.45 port 51540 ssh2
```

La segunda línea tras muchos fallos desde la misma IP es la que te preocupa: ¿acertaron la contraseña?

**Servidor web (access log).** Cada línea es una petición: IP, fecha, **método**, **ruta**, **código de estado**, tamaño, referer y **user agent**.

```text
203.0.113.45 - - [10/Mar/2026:02:20:11 +0000] "GET /login.php?id=1%27%20OR%20%271%27=%271 HTTP/1.1" 200 5120 "-" "curl/8.4.0"
```

Lectura: un `GET` cuyo parámetro, una vez decodificado (`%27` es la comilla simple, `%20` el espacio), contiene `' OR '1'='1` (patrón típico de **SQL injection**), código **200** (respondió con éxito, ¡mala señal si era un ataque!) y un user agent de `curl`, no de navegador. Códigos útiles: 2xx éxito, 3xx redirección, 401 sin autenticar, 403 prohibido, 404 no existe (muchos 404 = escaneo de rutas), 5xx error del servidor.

**Firewall.** Registra origen, destino, puerto, protocolo y acción (**allow/deny**). Útil para: conexiones salientes a destinos raros, escaneos (un origen contra muchos puertos), tráfico denegado repetido.

**DNS.** Quién preguntó por qué nombre. Útil para: dominios de aparición reciente, nombres larguísimos o aleatorios, un volumen anómalo de consultas `TXT`.

**Cloud audit logs.** En la nube todo es una llamada a API y queda registrada: **AWS CloudTrail**, **Azure Activity Log** y **Microsoft Entra** sign-in/audit logs, **Google Cloud Audit Logs**. Preguntas típicas: ¿quién creó una clave de acceso?, ¿quién cambió una política o hizo público un bucket?, ¿desde qué IP?

> [!HOW] Dos condiciones para que los logs sirvan
> 1. **Normalización:** cada fuente usa su formato; el SIEM las **parsea** a un esquema común (campos como `src_ip`, `user`, `action`) para poder buscar y correlacionar sin tener que conocer 30 formatos. Ejemplos de formatos: Syslog, **CEF**, JSON.
> 2. **Sincronización horaria:** si un servidor va 7 minutos desfasado, tu línea de tiempo miente. Todos los equipos deben usar **NTP** y registrar en **UTC** (o, al menos, con zona horaria explícita). Sin eso no se puede correlacionar ni presentar evidencia fiable.

> [!EXAM] Cómo lo verás en inglés
> - *"Which of the following log entries MOST likely indicates...?"* Te dan 3-4 líneas; busca el patrón (muchos 4625 y luego un 4624 = *successful brute force*).
> - Términos: *log source*, *log parsing*, *timestamp*, *time skew*, *audit trail*, *failed/successful authentication*, *privilege escalation*.
> - **Pista:** "*events do not line up*" o "*timestamps differ*" → problema de **NTP** o de zona horaria.

> [!TRAP] Trampas
> - Un 4624 **no** es malo por sí solo; lo es en contexto (hora, origen, usuario, tipo de logon).
> - Un 200 en el access log no significa "ataque fallido": solo que el servidor respondió. Hay que ver el contenido de la respuesta o su tamaño.

> [!REAL] En SecurityX
> La ingesta, el parseo y las fuentes de datos se amplían en la [semana 11](../semana-11-ops-siem/teoria.md) (SIEM, fuentes diversas, agregación) y los artefactos de host en la [semana 12](../semana-12-ops-hunting-ir/teoria.md) (host analysis, timeline reconstruction).

> [!QUIZ] Ves en un servidor Windows el evento 1102 justo antes de unos 4688 sospechosos. ¿Qué sugiere?
> Que alguien con privilegios **borró el audit log** (1102) para ocultar su actividad; es indicio de intrusión o de un insider y debe escalarse. Confirma qué cuenta lo hizo y revisa si los logs se reenviaban a un SIEM (esa copia sí sobrevive).

## 3. SIEM, SOAR y el arte de ajustar alertas {#cy-siem}

**La idea en una frase:** el **SIEM** (Security Information and Event Management) reúne logs de todas partes, los normaliza, los correlaciona y genera alertas; el **SOAR** (Security Orchestration, Automation and Response) automatiza lo que hay que hacer cuando la alerta salta.

| | **SIEM** | **SOAR** |
|---|---|---|
| Foco | Recolectar, almacenar, buscar, detectar | Ejecutar respuestas y flujos |
| Entrada | Logs y telemetría | Alertas (normalmente del SIEM) |
| Salida | Alertas, dashboards, búsquedas | Acciones: enriquecer, abrir ticket, aislar host, bloquear IP |
| Se parece a | El sensor y el cerebro de detección | Las manos que ejecutan el **playbook** |

> [!HOW] Correlación: lo que un log solo no te dice
> Una **correlation rule** (regla de correlación) combina eventos: "5 fallos de login (4625) en 2 minutos desde la misma IP **seguidos de** un éxito (4624) del mismo usuario". Cada evento por separado es banal; la secuencia es la señal. También se usan umbrales, ventanas de tiempo y listas (IPs maliciosas conocidas, cuentas privilegiadas).

**Falsos positivos y falsos negativos:**

| Término | Significa | Consecuencia |
|---|---|---|
| **True positive** | Alerta real sobre algo malo | Se actúa |
| **False positive** | Alerta sobre algo legítimo | Pérdida de tiempo, fatiga |
| **True negative** | Silencio ante algo legítimo | Lo normal |
| **False negative** | Silencio ante algo malo | **Lo más peligroso**: nadie se entera |

**Tuning básico:** se ajusta una regla para reducir falsos positivos sin crear falsos negativos. Herramientas: **excepciones** (allow list)  documentadas (el escáner de vulnerabilidades autorizado), ajustar umbrales, añadir contexto (excluir solo ciertos hosts, no toda la regla), y revisar periódicamente. Regla de oro: **no desactives** una regla ruidosa; afínala, y documenta por qué.

> [!EXAM] Cómo lo verás en inglés
> - *"The SOC is overwhelmed by alerts from a rule that mostly triggers on a known vulnerability scanner. Which of the following is the BEST way to reduce the noise?"* → **tune** la regla (excepción acotada para el escáner), no apagarla.
> - Términos: *correlation rule*, *threshold*, *use case*, *tune a rule*, *false positive rate*, *detection gap*, *playbook*, *orchestration*.
> - **Pista:** "*missed attack*", "*no alert was generated*" → **false negative** (hay un hueco de detección).

> [!REAL] En SecurityX
> La [semana 11](../semana-11-ops-siem/teoria.md) profundiza en el pipeline del SIEM, baselines y alerting; la [semana 09](../semana-09-eng-automation/teoria.md) trata SOAR, runbooks y playbooks.

> [!QUIZ] Una regla nunca dispara y un atacante pasó sin ser detectado. ¿Es un falso positivo?
> No: es un **false negative**. Hay que revisar cobertura de logs, lógica de la regla y escribir una detección nueva.

## 4. Indicadores, inteligencia y marcos de referencia {#cy-ioc}

**La idea en una frase:** un **IoC** (Indicator of Compromise) dice "esto ya ocurrió" (rastro de un ataque); un **IoA** (Indicator of Attack) dice "esto se está intentando ahora" (el comportamiento).

| | **IoC** | **IoA** |
|---|---|---|
| Qué es | Artefacto observable: hash de malware, IP, dominio, URL, clave de registro | Comportamiento o intención: un proceso Office que lanza PowerShell, volcado de credenciales |
| Cuándo | Después (o durante) | Durante, en tiempo real |
| Duración útil | Corta: el atacante cambia IP o hash fácilmente | Larga: cambiar el comportamiento cuesta más |

Los **tipos de inteligencia** (threat intelligence) se distinguen por su público:

| Tipo | Para quién | Ejemplo |
|---|---|---|
| **Strategic** | Dirección y CISO | Qué sectores se atacan y por qué; tendencias para decidir presupuesto |
| **Operational** | Responsables de seguridad y respuesta | Campañas, motivaciones, cómo opera un grupo concreto |
| **Tactical** | Analistas e ingenieros | TTPs, IoC y reglas de detección concretas |

(Las definiciones varían: algunas fuentes separan una cuarta categoría **technical** con los IoC en bruto; la [semana 12](../semana-12-ops-hunting-ir/teoria.md) incluye IoC y firmas en *tactical*. Para el examen, conoce los tres niveles y que los IoC sueltos son lo más perecedero.)

**Fuentes y confianza:** *open source* (OSINT, feeds comunitarios), comerciales, **ISAC/ISAO** de tu sector, gobiernos (CISA) e **internas** (tus propios logs e incidentes, la más relevante para ti). Para cada indicador valora **fiabilidad de la fuente** y **credibilidad de la información**; un IoC viejo o sin contexto genera falsos positivos. Un IoC debe tener **contexto, fecha de caducidad y confianza**.

Tres marcos que el analista usa para razonar:

- **MITRE ATT&CK:** catálogo de **tácticas** (el objetivo: acceso inicial, persistencia, movimiento lateral...) y **técnicas** (el cómo), basado en comportamiento real observado. Sirve para describir un ataque con un vocabulario común y para medir qué técnicas cubren tus detecciones.
- **Cyber Kill Chain** (Lockheed Martin): siete fases lineales (reconnaissance, weaponization, delivery, exploitation, installation, command and control, actions on objectives). Idea: romper la cadena en cualquier eslabón detiene el ataque.
- **Diamond Model:** analiza cada evento con cuatro vértices: **adversary**, **capability**, **infrastructure** y **victim**; permite pivotar (si conozco la infraestructura, busco otras víctimas o capacidades del mismo adversario).

> [!EXAM] Cómo lo verás en inglés
> - *"...to describe adversary behavior using a common taxonomy"* → **MITRE ATT&CK**. *"...phases of an attack from reconnaissance to actions on objectives"* → **Kill Chain**. *"adversary, infrastructure, capability, victim"* → **Diamond Model**.
> - *"...inform executive decisions about long-term investment"* → **strategic** intelligence.
> - Términos: *IoC*, *TTP* (tactics, techniques and procedures), *threat feed*, *reputation*, *confidence level*, *pivot*.

> [!REAL] En SecurityX
> La [semana 12](../semana-12-ops-hunting-ir/teoria.md) amplía fuentes de inteligencia, STIX/TAXII, reglas (Sigma, YARA) y la Pyramid of Pain; la [semana 03](../semana-03-grc-threat/teoria.md) usa ATT&CK para modelar amenazas.

> [!QUIZ] Un feed te da 5.000 IPs "maliciosas" de hace dos años. ¿Las bloqueas todas?
> No sin más: valora fecha, contexto y confianza. Las IPs cambian de dueño (IoC perecederos) y bloquear a ciegas puede causar **falsos positivos** o cortar servicios legítimos. Mejor alertar primero, o usar solo las recientes y de alta confianza.

## 5. Threat hunting: buscar sin que suene la alarma {#cy-hunting}

**La idea en una frase:** el **threat hunting** es una búsqueda **proactiva** y **basada en hipótesis** de actividad maliciosa que tus alertas no detectaron; la hipótesis es una pregunta concreta y comprobable.

> [!ANALOGY] El detective frente al guardia de seguridad
> El SIEM es el guardia que reacciona cuando suena una alarma. El hunter es el detective que se pregunta: "si un atacante estuviera dentro y quisiera moverse en secreto, ¿qué rastro dejaría?", y va a buscarlo aunque nada haya sonado.

> [!HOW] El proceso
> 1. **Hipótesis:** nace de inteligencia (una campaña nueva), de ATT&CK (una técnica sin detección), de un incidente anterior o de una anomalía. Ejemplo: *"Si un atacante usa tareas programadas para persistir, veremos tareas creadas por procesos inusuales"*.
> 2. **Datos:** se identifican las fuentes necesarias: EDR (procesos), logs de Windows (4688, 4698), DNS, proxy, flujos de red, autenticación.
> 3. **Búsqueda y análisis:** consultas, agrupaciones por frecuencia ("**stack counting**": lo que ocurre en 2 de 5.000 equipos es sospechoso), comparación con la **baseline** (línea base de lo normal).
> 4. **Resultado**, uno de tres:
>    - **Detección nueva:** si la búsqueda halla un patrón fiable, se convierte en regla del SIEM/EDR (el hunt se "industrializa").
>    - **Incidente:** si hay actividad maliciosa, se escala al proceso de IR.
>    - **Descarte documentado:** no se halló nada; se registra hipótesis, datos usados y periodo, para no repetir y para dejar constancia de la cobertura (también es un hallazgo: "no hay evidencia de X en estas fuentes").

Un hunt también puede revelar **brechas de visibilidad** (no había el log que necesitabas): ese hallazgo es valioso y se convierte en una tarea de ingeniería.

> [!EXAM] Cómo lo verás en inglés
> - *"...proactively searching for threats that evade existing controls"* → **threat hunting**. *"hypothesis-driven"*, *"intelligence-driven"*.
> - Términos: *hypothesis*, *baseline*, *anomaly*, *hunt*, *stack counting*, *visibility gap*, *detection engineering*.
> - **Pista:** "*no alerts have fired*" + "*suspect compromise*" → hunting, no esperar a una alerta.

> [!TRAP] Trampa
> Hunting no es "mirar logs al azar" ni "correr el antivirus". Sin hipótesis y sin fuentes definidas es solo navegar datos.

> [!REAL] En SecurityX
> [Semana 12](../semana-12-ops-hunting-ir/teoria.md), sección de threat hunting: ahí se usan inteligencia interna y externa, TTPs y la Pyramid of Pain para formular hipótesis.

> [!QUIZ] Tu hunt no encuentra nada. ¿Fue un fracaso?
> No. Se cierra como **descarte documentado**: queda registrada la hipótesis, los datos y el periodo, y se aprende qué cubrir. Si faltaban logs, también se descubrió un hueco de visibilidad.

## 6. Análisis de tráfico de red básico {#cy-red}

**La idea en una frase:** la red es difícil de falsificar por completo: aunque un atacante oculte su rastro en el host, sus comunicaciones tienen que cruzar algún cable o cloud.

**PCAP vs flujos.**

| | **Full packet capture (PCAP)** | **Flow data** (NetFlow, IPFIX) |
|---|---|---|
| Qué guarda | Los paquetes completos, con contenido | Solo metadatos: origen, destino, puertos, bytes, duración |
| Ventaja | Máximo detalle, reconstruir la sesión | Ligero, cubre meses de histórico |
| Inconveniente | Enorme: ocupa disco y la privacidad pesa; con TLS el contenido va cifrado | No ves el contenido |
| Uso típico | Investigar un evento concreto | Detectar patrones y volúmenes a escala |

**Qué buscar:**

- **Conexiones raras:** un servidor que de repente habla hacia fuera con un país o puerto inusual; un equipo de usuarios hablando con otro equipo de usuarios por SMB (movimiento lateral).
- **Beaconing:** un equipo comprometido "pregunta" a su servidor de **command and control (C2)** a intervalos regulares (por ejemplo, cada 60 s con algo de variación o *jitter*). En una gráfica de conexiones por tiempo, se ve un patrón periódico y de poco volumen.
- **DNS anómalo:** subdominios larguísimos (posible **DNS tunneling**), dominios de apariencia aleatoria (**DGA**) con `NXDOMAIN` a montones, mucho volumen de `TXT` y dominios muy recientes.
- **Volúmenes:** una subida enorme de datos a un destino desconocido es candidata a **exfiltration**; un pico de tráfico entrante apunta a un DoS.
- **Protocolos en puertos extraños** (por ejemplo, SSH sobre el puerto 53).

**Herramientas a nivel de lectura:**

- **Wireshark:** analizador gráfico de paquetes. Filtros de visualización: `ip.addr == 203.0.113.45`, `dns`, `http.request`, `tcp.port == 443`.
- **tcpdump:** captura por línea de comandos: `tcpdump -nn -i eth0 host 203.0.113.45 and port 443 -w captura.pcap` (`-nn` no resuelve nombres, `-w` guarda).
- **Zeek** (antes Bro): sensor que no guarda paquetes sino **registros ricos por protocolo**: `conn.log` (conexiones), `dns.log`, `http.log`, `ssl.log`. Es lo que usan los analistas para buscar a escala y alimentar un SIEM.

```text
# Fragmento simplificado de un conn.log de Zeek
ts            id.orig_h     id.resp_h        id.resp_p  proto  duration  orig_bytes
1710036000.1  10.0.5.23     198.51.100.77    443        tcp    0.4       612
1710036060.2  10.0.5.23     198.51.100.77    443        tcp    0.4       610
1710036120.1  10.0.5.23     198.51.100.77    443        tcp    0.4       612
```

Lectura: mismo origen y destino, cada 60 segundos, mismo tamaño: **beaconing**. Anota el host `10.0.5.23` y mira qué proceso abre esa conexión (siguiente sección).

> [!EXAM] Cómo lo verás en inglés
> - *"...connections at regular intervals to an external host"* → **beaconing / C2**. *"...large outbound transfer at night"* → **data exfiltration**. *"...unusually long subdomain names"* → **DNS tunneling**.
> - Términos: *packet capture*, *NetFlow*, *east-west traffic* (interno) vs *north-south* (entra/sale), *lateral movement*, *egress filtering*.

> [!REAL] En SecurityX
> [Semana 12](../semana-12-ops-hunting-ir/teoria.md) (network analysis, RITA/Zeek) y [semana 08](../semana-08-eng-network-hw/teoria.md) (arquitectura y seguridad de red).

> [!QUIZ] Los flujos muestran 2 GB saliendo a las 03:00 hacia una IP nunca vista. Con solo NetFlow, ¿puedes saber qué se exfiltró?
> No: NetFlow no guarda contenido. Sabes **quién, a dónde, cuánto y cuándo**. Para el qué necesitas PCAP (si no iba cifrado) o los logs del endpoint/servidor de ese origen.

## 7. Análisis básico de endpoint {#cy-endpoint}

**La idea en una frase:** el endpoint es donde la actividad maliciosa se **ejecuta**, y por eso allí se ve quién lanzó qué: la clave es la relación **padre-hijo** entre procesos.

**Padre-hijo.** Cada proceso lo crea otro. Las cadenas normales son predecibles; las anómalas delatan:

| Cadena | Lectura |
|---|---|
| `explorer.exe` → `winword.exe` | Normal (el usuario abre un documento) |
| `winword.exe` → `powershell.exe` o `cmd.exe` | **Sospechoso**: un documento no debería lanzar shells (típico de macros maliciosas) |
| `services.exe` → `svchost.exe` | Normal |
| `explorer.exe` → `svchost.exe` | **Anómalo**: `svchost` lo lanza `services.exe`; puede ser un proceso camuflado |
| `w3wp.exe` (IIS) → `cmd.exe` | **Sospechoso**: web server ejecutando comandos (posible web shell) |

**Persistencia:** el atacante quiere sobrevivir a un reinicio. Lugares que se revisan primero:

- **Windows:** claves de registro **Run/RunOnce** (`HKCU\...\CurrentVersion\Run`, `HKLM\...`), **scheduled tasks**, **servicios nuevos** (evento 7045), carpeta **Startup**, suscripciones **WMI**, cuentas nuevas (4720).
- **Linux:** **cron** y `at`, unidades **systemd** nuevas, `~/.ssh/authorized_keys`, `.bashrc`/`.profile`, cuentas nuevas.
- **macOS:** LaunchAgents y LaunchDaemons.

**Telemetría de EDR.** Un **EDR** (Endpoint Detection and Response) registra continuamente procesos creados (con línea de comandos y hash), conexiones de red, escrituras de archivos y cambios de registro. Permite: reconstruir el **árbol de procesos**, buscar un hash en toda la flota, **aislar** un host con un clic y recopilar artefactos a distancia. Se diferencia del antivirus clásico en que su valor no es solo bloquear conocido, sino **registrar comportamiento** para detectar y responder.

> [!EXAM] Cómo lo verás en inglés
> - *"A Word document spawned a PowerShell process"* → **malicious macro**, parent-child anomaly.
> - *"The attacker wants to maintain access after a reboot"* → **persistence** (Run key, scheduled task, service).
> - Términos: *process tree*, *command line*, *living off the land* (usar herramientas legítimas del sistema), *isolate a host*, *endpoint telemetry*.

> [!TRAP] Trampa
> Que un proceso se llame `svchost.exe` no basta: comprueba **ruta** (`C:\Windows\System32`), **padre** y **firma**. Un nombre legítimo en una carpeta de usuario es un clásico camuflaje.

> [!REAL] En SecurityX
> [Semana 12](../semana-12-ops-hunting-ir/teoria.md) (host analysis, almacenamiento volátil, timeline) y [semana 11](../semana-11-ops-siem/teoria.md) (telemetría de endpoint en el SIEM).

> [!QUIZ] `outlook.exe` lanza `powershell.exe -enc ...` que abre una conexión externa. ¿Qué dos cosas haces primero?
> **Aislar** el equipo (EDR, contención) y preservar evidencia (árbol de procesos, memoria si es posible); después investigar el correo de origen, buscar el mismo adjunto/hash en otros buzones y hosts.

## 8. Malware: análisis básico desde el analista {#cy-malware}

**La idea en una frase:** el analista de SOC no necesita desensamblar el malware; necesita saber **si un archivo es malicioso, qué hace y cómo reconocerlo en el resto de la red**.

**Dos enfoques:**

| | **Static analysis** | **Dynamic analysis** |
|---|---|---|
| Qué se hace | Examinar el archivo **sin ejecutarlo** | Ejecutarlo en entorno controlado y observar |
| Qué obtienes | Hashes, cadenas (`strings`), cabeceras, librerías importadas, metadatos | Archivos creados, claves de registro, procesos hijos, conexiones de red |
| Limitación | Ofuscación/empaquetado lo esconde | Malware que detecta el entorno de análisis y "se duerme" |

**Hashes.** Un hash (SHA-256 preferentemente) identifica un archivo exacto. Sirve para **buscarlo en servicios de reputación** y en toda tu flota. Limitación: cambia un solo byte y el hash es otro. Prudencia: **consultar un hash** en un servicio de reputación es seguro; **subir el archivo** a un servicio público puede revelar información confidencial (el archivo es público desde entonces).

**Sandbox.** Un entorno aislado y desechable (máquina virtual sin acceso a producción, o servicio de sandboxing) donde se detona la muestra y se registra su comportamiento. Reglas: aislamiento de red real, snapshots y no tener credenciales ni datos reales dentro.

**YARA.** Lenguaje de **reglas de coincidencia de patrones** (cadenas, bytes y condiciones) para clasificar y localizar archivos o contenido de memoria. Para qué sirve: pasar de "este archivo concreto es malo" a "**cualquier archivo con esta característica** es de esta familia", y escanear equipos o repositorios buscándolos. Dónde falla: un patrón demasiado genérico da falsos positivos.

> [!EXAM] Cómo lo verás en inglés
> - *"...without executing the file"* → **static analysis**. *"...observe the behavior in an isolated environment"* → **sandbox / dynamic analysis**.
> - *"...identify files matching a malware family across endpoints"* → **YARA rule**.
> - Términos: *sample*, *detonate*, *hash lookup*, *obfuscation / packing*, *indicators extracted*, *reputation*.

> [!TRAP] Trampa
> No analices muestras en tu equipo corporativo ni en una VM con red abierta, y no las ejecutes "para ver qué pasa". Y un hash "limpio" en reputación no prueba que sea benigno: puede ser una muestra nueva (**zero-day**).

> [!REAL] En SecurityX
> [Semana 12](../semana-12-ops-hunting-ir/teoria.md): análisis de malware, reverse engineering y reglas YARA/Sigma con más profundidad.

> [!QUIZ] El hash de un adjunto sospechoso aparece como "no detectado" en un servicio de reputación. ¿Es seguro?
> No necesariamente: puede ser una variante nueva. Detona la muestra en un **sandbox** (análisis dinámico) y revisa su comportamiento antes de concluir.

## 9. Gestión de vulnerabilidades {#cy-vulns}

**La idea en una frase:** es un **ciclo continuo**: descubrir qué tienes, escanear, evaluar el riesgo real, priorizar, corregir, validar y reportar; no es "lanzar un escáner cada trimestre".

**Tipos de escaneo:**

| Opción | Qué significa | Cuándo / por qué |
|---|---|---|
| **Credentialed** (con credenciales) | El escáner inicia sesión y ve parches, configuración y software instalado | Más **preciso**, menos falsos positivos; la opción preferida |
| **Non-credentialed** | Ve el sistema "desde fuera", como un atacante | Rápido y útil para perímetro, pero menos detalle |
| **Agent-based** | Un agente en el host reporta continuamente | Equipos itinerantes o fuera de la red: reportan sin que el escáner tenga que alcanzarlos |
| **Agentless** (por red) | El escáner consulta por red | No instalas nada; limitado a lo alcanzable |
| **Internal / external** | Desde dentro de la red / desde Internet | Ambos aportan una vista distinta |
| **Active / passive** | Envía sondas / escucha tráfico | Passive es útil donde un escaneo activo puede afectar (OT) |

**Falsos positivos** (el escáner dice "vulnerable" y no lo es, por ejemplo por parche aplicado con otro método) obligan a **validar** antes de ordenar trabajo a otro equipo. Los **false negatives** (no detectó algo real) se reducen con credenciales y plugins al día.

**Medir y priorizar.**

- **CVSS** (Common Vulnerability Scoring System): da una **severidad técnica** de 0.0 a 10.0 a partir de métricas base como vector de ataque (red/local), complejidad, privilegios requeridos, interacción del usuario e impacto en confidencialidad, integridad y disponibilidad (la v4.0 añade *Attack Requirements* y separa el impacto en el sistema vulnerable y en los sistemas posteriores). Rangos (v3.1 y v4.0): 0.0 None, 0.1-3.9 Low, 4.0-6.9 Medium, 7.0-8.9 High, 9.0-10.0 Critical. La puntuación base es genérica: no sabe nada de **tu** entorno (las métricas de amenaza y de entorno la ajustan).
- **EPSS** (Exploit Prediction Scoring System): estima la **probabilidad** (0 a 1) de que una vulnerabilidad se explote en los próximos 30 días. Sirve para distinguir entre las miles de "altas" las pocas que realmente se atacan.
- **CISA KEV** (Known Exploited Vulnerabilities catalog): lista de vulnerabilidades con **explotación confirmada** en la práctica. Si está en KEV, sube de prioridad aunque el CVSS no sea el máximo.
- **Contexto de negocio:** criticidad del activo, **exposición** (¿a Internet?), datos que maneja, si existen **compensating controls** (WAF, segmentación) y el impacto de parchar (ventanas de mantenimiento).

![Priorización de vulnerabilidades: CVSS, EPSS, CISA KEV y contexto de negocio determinan prioridad y plazo; después se corrige, se mitiga o se acepta, y se valida con un reescaneo.](../shared/img/p-cysa-priorizacion-vulns.svg)

**Tratamiento (qué hacer con cada hallazgo):**

1. **Remediate:** parchear, actualizar o reconfigurar.
2. **Mitigate:** reducir el riesgo cuando no se puede corregir ya (aislar, desactivar el servicio, WAF, regla virtual: **virtual patching**).
3. **Accept:** el riesgo se acepta formalmente con una **excepción documentada**: dueño, justificación, controles compensatorios y **fecha de revisión**. Una excepción no es "lo ignoramos".
4. **Transfer:** por ejemplo, seguro o contratar a un tercero (menos habitual como respuesta técnica).

Después, **validación**: un **rescan** o una prueba que demuestre que la corrección funcionó. Sin validar no se cierra.

> [!EXAM] Cómo lo verás en inglés
> - *"The scanner reports many findings that the analyst believes are inaccurate. Which of the following would MOST likely reduce them?"* → **credentialed scan**.
> - *"...a patch cannot be applied due to legacy/OT constraints"* → **compensating control / segmentation / virtual patching** y excepción documentada.
> - *"...exploited in the wild"* → KEV. *"...likelihood of exploitation"* → EPSS. *"...technical severity"* → CVSS.
> - Términos: *remediate*, *mitigate*, *risk acceptance*, *false positive*, *validate remediation*, *SLA*, *attack surface*.

> [!TRAP] Trampas
> - "Parchear primero todo lo Critical": no siempre. Un 9.8 en un host aislado y sin datos puede esperar; un 7.5 en KEV expuesto a Internet no.
> - CVSS **no** es riesgo. Riesgo = probabilidad × impacto **en tu contexto**.
> - Aceptar un riesgo sin documentar y sin dueño no es una excepción, es negligencia.

> [!REAL] En SecurityX
> [Semana 11, vulnerabilidades](../semana-11-ops-siem/teoria-vulnerabilidades.md) (fuentes, priorización avanzada) y [semana 09](../semana-09-eng-automation/teoria.md) (escaneo automatizado, SCAP, parcheado automatizado).

> [!QUIZ] Dos vulnerabilidades: A, CVSS 9.8, en un laboratorio aislado; B, CVSS 7.5, presente en KEV y en un servidor web de Internet. ¿Cuál primero?
> **B**: explotación confirmada, alta exposición y probable impacto. A se programa con menor urgencia (o se acepta temporalmente por el aislamiento). Priorizar es combinar severidad, probabilidad y contexto.

## 10. Respuesta a incidentes: ciclo, contención y evidencia {#cy-ir}

**La idea en una frase:** un **incidente** es un evento que compromete (o amenaza) la confidencialidad, integridad o disponibilidad; la **respuesta a incidentes (IR)** es un proceso ordenado para limitarlo, erradicarlo, recuperarse y aprender.

El ciclo clásico del **NIST SP 800-61 Rev. 2** (2012) tiene cuatro fases, y es el vocabulario que sigue usando CompTIA:

1. **Preparation:** plan de IR, roles, playbooks, herramientas, logging, formación y simulacros (**tabletop**).
2. **Detection and Analysis:** validar, determinar alcance y severidad, recopilar evidencia, documentar.
3. **Containment, Eradication and Recovery:** parar la propagación, eliminar la causa, restaurar y vigilar.
4. **Post-Incident Activity:** lecciones aprendidas y mejora.

![Ciclo de respuesta a incidentes NIST SP 800-61 Rev. 2: preparation, detection and analysis, containment/eradication/recovery y post-incident activity, con realimentación a la preparación.](../shared/img/p-cysa-ciclo-ir.svg)

(La **Rev. 3**, publicada en abril de 2025, sustituyó a la Rev. 2 y reorganiza la respuesta alrededor de las funciones del **CSF 2.0** (Govern, Identify, Protect, Detect, Respond, Recover), con mejora continua en lugar de fases lineales. Detalle en la [semana 12](../semana-12-ops-hunting-ir/teoria.md); el vocabulario de las cuatro fases sigue siendo útil en el examen.)

**Estrategias de contención:**

| Estrategia | Ejemplo | Cuándo |
|---|---|---|
| **Isolation** | Sacar el host de la red (EDR network isolation, VLAN de cuarentena) | Malware activo que se propaga; mantiene el equipo encendido para preservar memoria |
| **Segmentation** | Aislar un segmento o desactivar una ruta | Evitar el movimiento lateral |
| **Disable / revoke** | Deshabilitar cuenta, rotar credenciales, revocar tokens | Cuentas comprometidas |
| **Block** | Regla de firewall o DNS sinkhole para el C2 | Comunicación con IoC conocido |
| **Shutdown** | Apagar el equipo | **Último recurso**: se pierde la memoria volátil |

Elegir estrategia implica equilibrar **impacto en negocio**, **evidencia** (¿alerto al atacante?), **tiempo** y **recursos**. Después viene la **eradication** (eliminar malware, cerrar la vulnerabilidad de entrada, restablecer credenciales) y la **recovery** (restaurar desde copias limpias, verificar y monitorizar para detectar reinfección).

**Evidencia.**

- **Chain of custody** (cadena de custodia): registro documentado de **quién** tuvo la evidencia, **cuándo**, **dónde** y qué hizo con ella, desde la recolección hasta el final; sin ella, la evidencia puede perder validez legal.
- **Integridad:** se calcula un **hash** de la copia forense y se trabaja sobre la copia (no sobre el original); si el hash coincide, no cambió.
- **Order of volatility** (orden de volatilidad): se recoge primero lo que antes se pierde: 1) registros de CPU y caché, 2) **memoria RAM**, tablas de rutas y ARP, procesos y estado de red, 3) sistemas de archivos temporales, 4) **disco**, 5) logs remotos y monitorización, 6) configuración física y topología, 7) medios de archivo y copias de seguridad (RFC 3227).
- **Legal hold:** si se prevé un proceso legal, se **conserva** la información relevante sin borrarla.

**Lecciones aprendidas (lessons learned):** reunión (idealmente en días, no meses) **sin culpas** donde se revisa qué pasó, qué funcionó, qué falló, cuál fue la **root cause** y qué cambia (controles, detecciones, playbooks, formación). Termina en acciones con dueño y fecha.

> [!EXAM] Cómo lo verás en inglés
> - *"Which of the following should be done FIRST?"* en un incidente activo → casi siempre **contener** (si hay propagación) tras validar; recuerda que *contain* va antes que *eradicate*.
> - *"...preserve volatile evidence"* → no apagar; **RAM primero**. *"...ensure evidence is admissible"* → **chain of custody** + hash.
> - Términos: *contain*, *eradicate*, *recover*, *root cause analysis*, *forensic image*, *legal hold*, *tabletop exercise*, *lessons learned*.

> [!TRAP] Trampas
> - Reiniciar o "limpiar" el equipo antes de recoger evidencia destruye la RAM y el rastro.
> - Restaurar sin eliminar la causa raíz (la vulnerabilidad, la credencial robada) provoca reinfección.
> - Contención y erradicación no son lo mismo: aislar un host no elimina el malware.

> [!REAL] En SecurityX
> [Semana 12](../semana-12-ops-hunting-ir/teoria.md): ciclo IR (Rev. 2 y 3), evidencia, análisis forense, timeline, RCA, ejercicios de preparación y threat response.

> [!QUIZ] Un servidor con ransomware activo cifrando archivos de red. ¿Lo apagas o lo aíslas?
> **Aíslalo** de la red (detiene la propagación) y mantenlo encendido si es posible, para capturar memoria y artefactos. Apagar es último recurso porque se pierde la evidencia volátil (claves, procesos, conexiones).

## 11. Reporting y comunicación {#cy-reporting}

**La idea en una frase:** un trabajo de seguridad que no se comunica bien, no existe: cada audiencia necesita un mensaje distinto, con el nivel de detalle que le sirve para **decidir**.

| Audiencia | Qué necesita | Formato |
|---|---|---|
| **Ejecutivos / dirección** | Impacto en el negocio, riesgo, coste, decisiones requeridas | Resumen de una página, tendencias y KPIs |
| **Equipos técnicos / TI** | Qué corregir, dónde, cómo, con qué prioridad | Lista accionable con evidencia |
| **Legal / compliance / privacidad** | ¿Hay datos personales o regulados? Plazos de notificación | Informe de hechos, cronología, evidencia |
| **RR. HH. / comunicación** | Insider, mensajes a clientes o prensa | Comunicados coordinados |
| **Clientes / reguladores / terceros** | Notificación formal si procede | Según contrato o ley |

**Informe de incidente:** resumen ejecutivo, **línea de tiempo**, alcance (sistemas y datos afectados), cómo se detectó, causa raíz, acciones de contención y recuperación, impacto y **recomendaciones**. Se redacta con hechos, sin culpas ni especulación. Atención a la **necesidad de saber**: no todo el mundo debe recibir todos los detalles (un incidente en curso se comunica en un canal controlado, a veces **fuera de banda** si la red está comprometida).

**Informe de vulnerabilidades:** hallazgos priorizados (con CVSS y contexto), activos afectados, responsables, plazos (**SLA**), estado y tendencia; con una vista ejecutiva y otra técnica.

**Métricas clave:**

| Métrica | Significa | Se quiere... |
|---|---|---|
| **MTTD** (Mean Time to Detect) | Tiempo medio desde que ocurre el ataque hasta que se detecta | Bajo |
| **MTTR** (Mean Time to Respond / Remediate / Recover, según definición) | Tiempo medio hasta responder o resolver | Bajo |
| **MTTC** (to Contain) | Tiempo medio hasta contener | Bajo |
| Falsos positivos | Proporción de alertas inútiles | Bajo |
| **SLA compliance** | % de vulnerabilidades corregidas dentro del plazo | Alto |
| Cobertura de escaneo/parcheado | % de activos escaneados/actualizados | Alto |

Cuidado: confirma qué significa la "R" de MTTR en cada organización (*respond*, *remediate*, *recover*); el examen suele aclararlo en el enunciado.

> [!EXAM] Cómo lo verás en inglés
> - *"...present the results to executive leadership"* → resumen de **impacto de negocio**, no listas de CVE.
> - *"...reduce the time between compromise and discovery"* → mejorar **MTTD** (más telemetría, mejores detecciones).
> - Términos: *KPI / KRI*, *executive summary*, *dashboard*, *trend*, *stakeholder*, *post-incident report*, *notification requirement*.

> [!REAL] En SecurityX
> [Semana 11](../semana-11-ops-siem/teoria.md) (sección de reporting y métricas, dashboards) y [semana 02](../semana-02-grc/teoria.md) (gobierno, riesgo y comunicación a la dirección).

> [!QUIZ] El CISO pide "cómo vamos con las vulnerabilidades" para el consejo. ¿Le llevas un CSV con 8.000 CVE?
> No. Le llevas un resumen: tendencia de riesgo, las pocas vulnerabilidades críticas en activos críticos, cumplimiento de SLA y las decisiones que necesitas de él (presupuesto, ventanas, excepciones).

## 12. Dónde lo usarás en SecurityX {#cy-securityx}

| Concepto de CySA+ | Se vuelve en SecurityX... | Dónde |
|---|---|---|
| SOC, tiers, triage, alert fatigue | Diseño de monitorización y priorización de alertas | [Semana 11](../semana-11-ops-siem/teoria.md) |
| Logs y normalización | Ingesta de fuentes diversas, agregación y análisis de datos | [Semana 11](../semana-11-ops-siem/teoria.md) |
| SIEM vs SOAR, tuning | Automatización de respuesta, runbooks/playbooks, auto-containment | [Semana 09](../semana-09-eng-automation/teoria.md) |
| IoC/IoA, ATT&CK, inteligencia | Fuentes de inteligencia, STIX/TAXII, Pyramid of Pain | [Semana 12](../semana-12-ops-hunting-ir/teoria.md) |
| Hunting | Hunting basado en hipótesis y TTPs | [Semana 12](../semana-12-ops-hunting-ir/teoria.md) |
| Tráfico de red | Network analysis, detección de C2 y exfiltración | [Semana 12](../semana-12-ops-hunting-ir/teoria.md) |
| Endpoint | Host analysis, persistencia y artefactos | [Semana 12](../semana-12-ops-hunting-ir/teoria.md) |
| Malware | Reverse engineering, YARA, sandbox | [Semana 12](../semana-12-ops-hunting-ir/teoria.md) |
| Vulnerabilidades | Priorización por riesgo, SCAP, escaneo automatizado, remediación | [Semana 11 vulnerabilidades](../semana-11-ops-siem/teoria-vulnerabilidades.md), [Semana 09](../semana-09-eng-automation/teoria.md) |
| Respuesta a incidentes | NIST 800-61 Rev. 2/3, evidencia, RCA, ejercicios | [Semana 12](../semana-12-ops-hunting-ir/teoria.md) |
| Reporting | Métricas, dashboards, comunicación a la dirección | [Semana 11](../semana-11-ops-siem/teoria.md) |

> [!KEY] Cómo cambia el nivel
> En CySA+ te piden **hacer** (leer el log, priorizar la alerta, ejecutar el paso del IR). En SecurityX te piden **diseñar y decidir**: qué telemetría exige la arquitectura, qué automatizar y con qué riesgo, qué contención es aceptable en un entorno OT o regulado, cómo equilibrar parcheo y disponibilidad. Con estas bases, la pregunta cambia de "¿qué significa este evento?" a "¿qué diseño evita o detecta esto con las restricciones del escenario?".

> [!QUIZ] Un enunciado de SecurityX dice que no se puede parchear un sistema legacy crítico. ¿Qué piezas de este módulo aplicas?
> **Priorización** por contexto (exposición, KEV), **compensating controls** y **virtual patching**, **segmentación**, monitorización reforzada (SIEM/EDR) y una **excepción documentada** con fecha de revisión.

## Resumen en inglés (Read it like the exam) {#resumen-en}

A **SOC** works alerts through **triage**, investigation, escalation and closure, using **tiers** and prioritizing by severity and **asset criticality** to avoid **alert fatigue**. Analysts rely on **logs** (Windows events such as 4624, 4625, 4688 and 1102, Linux **auth.log**, web access logs, firewall, DNS and cloud audit logs), which must be **normalized** and time-synchronized with **NTP**. A **SIEM** collects and **correlates** events, while a **SOAR** automates the response through **playbooks**; **tuning** reduces **false positives** without creating **false negatives**.

An **IoC** shows that a compromise happened, whereas an **IoA** reveals attacker behavior in progress. **Strategic**, **operational** and **tactical** intelligence serve different audiences, and **MITRE ATT&CK**, the **Kill Chain** and the **Diamond Model** give analysts a common language. **Threat hunting** starts with a hypothesis and ends with a new detection, an incident or a documented dismissal.

Network analysis looks for **beaconing**, anomalous **DNS** and unusual data volumes using **PCAP**, **flows**, **Wireshark** and **Zeek**; endpoint analysis checks **parent-child** process relationships, **persistence** locations and **EDR** telemetry. Malware is examined with **static** and **dynamic analysis**, a **sandbox**, **hashes** and **YARA** rules.

**Vulnerability management** favors **credentialed** scans, validates findings, and prioritizes with **CVSS**, **EPSS**, **CISA KEV** and **business context**, then remediates, mitigates or accepts risk with a documented exception and validates with a rescan. **Incident response** follows **NIST SP 800-61** (Rev. 2 phases, which Rev. 3 of 2025 reorganized around the CSF 2.0 functions): preparation, detection and analysis, containment, eradication and recovery, and post-incident activity. Evidence follows the **order of volatility** and a **chain of custody**. Reporting adapts to each audience and tracks **MTTD** and **MTTR**.

## Glosario {#glosario}

:::glossary p-cysa

## Cobertura {#cobertura}

Cobertura respecto a los cuatro dominios oficiales de **CySA+ CS0-004**:

| Dominio oficial (peso) | Qué se cubre aquí | Qué se omite a propósito |
|---|---|---|
| **Security Operations** (34 %) | SOC y flujo de alertas, logs clave, SIEM/SOAR, IoC/IoA, tipos de inteligencia, ATT&CK/Kill Chain/Diamond, hunting, análisis básico de red, endpoint y malware | Operación detallada de herramientas concretas, sintaxis de consultas de cada producto, ingeniería inversa avanzada, scripting de análisis (se amplía en semanas 09 y 12) |
| **Vulnerability Management** (26 %) | Tipos de escaneo, falsos positivos, CVSS/EPSS/KEV, priorización por contexto, remediación, validación y excepciones | Detalle del cálculo de cada métrica CVSS, configuración de escáneres concretos, pruebas de intrusión y explotación (competencia de PenTest+) |
| **Incident Response and Management** (24 %) | Ciclo NIST 800-61 (Rev. 2 y 3), contención, evidencia, chain of custody, order of volatility, lecciones aprendidas | Forense de disco/memoria paso a paso y formatos de herramientas concretas (semana 12); planes por tipo de incidente |
| **Reporting and Communication** (16 %) | Audiencias, informes de incidentes y vulnerabilidades, MTTD/MTTR y otras métricas | Plantillas completas de informes y procesos de gobierno de métricas (semana 02 y 11) |

## Practica

- Preguntas de repaso de este módulo: pool `cysa` (`scripts/checks/cysa.mjs`).
- Siguiente paso: semanas [09](../semana-09-eng-automation/teoria.md), [11](../semana-11-ops-siem/teoria.md) y [12](../semana-12-ops-hunting-ir/teoria.md).
