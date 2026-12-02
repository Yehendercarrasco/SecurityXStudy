# Network+ exprés: redes esenciales para SecurityX (Network fundamentals, fast track)

> [!KEY] Qué cubre este módulo
> Un repaso **rápido** (lectura de 60-90 min) del núcleo de **CompTIA Network+ (N10-009)** que SecurityX da por sabido: modelos de capas, direccionamiento IP, puertos y protocolos, servicios de infraestructura, switching, routing, wireless, dispositivos de red, WAN/VPN y troubleshooting.
>
> **Para quién es:** para ti si en el diagnóstico de nivelación sacaste **menos del 70 %** en el bloque de redes. Si ya estás por encima, salta a las preguntas de repaso y vuelve solo a las secciones donde falles.
>
> **Lo que NO es:** no sustituye a la certificación Network+. Se omite a propósito lo que SecurityX no usa (cableado, topologías físicas, QoS detallado, configuración de fabricantes). Lo que sí encontrarás es lo que reaparece en las **semanas 04, 06, 08 y 11**: ubicación de controles, red cloud y Zero Trust, troubleshooting de DNS/TLS/email y lectura de logs de red.

:::toc

## 1. OSI vs TCP/IP y encapsulación {#np-modelos}

**La idea en una frase:** una comunicación de red se reparte en capas, cada capa añade su cabecera al enviar y la quita al recibir, y **cada control de seguridad solo "entiende" hasta cierta capa**.

El **OSI model** (*modelo OSI*) tiene siete capas; el **TCP/IP model** tiene cuatro y es el que usa Internet de verdad. El examen mezcla ambos, así que necesitas la equivalencia de memoria.

![Capas OSI y TCP/IP, unidad de datos (PDU) de cada una y qué control de seguridad actúa en cada capa](../shared/img/p-net-encapsulacion.svg)

> [!ANALOGY] El sobre dentro del sobre
> Escribir una carta (datos), meterla en un sobre con el nombre de la oficina destino (puerto/segmento), ese sobre en otro con la dirección postal (IP/paquete) y el conjunto en la saca del camión que va a la siguiente estación (MAC/trama). Cada estación solo abre el sobre que le toca.
> *Dónde se rompe:* la dirección postal (IP) viaja de extremo a extremo, pero la saca (MAC) se **reescribe en cada salto**.

> [!HOW] Qué ocurre al enviar un dato
> 1. La aplicación genera **data** (por ejemplo, una petición HTTP dentro de TLS).
> 2. **Transport** añade la cabecera TCP o UDP (puertos origen y destino): resulta un **segment** (TCP) o **datagram** (UDP).
> 3. **Network/Internet** añade la cabecera IP (direcciones origen y destino): un **packet**.
> 4. **Data Link** añade cabecera Ethernet (MAC origen/destino) y un trailer con el FCS (control de errores): un **frame**.
> 5. **Physical** lo convierte en bits (señal eléctrica, luz o radio). El receptor hace el camino inverso (**decapsulation**).

### Lo imprescindible

| Capa OSI | Número | PDU | Direccionamiento / protocolos | Controles típicos |
|---|---|---|---|---|
| Application | 7 | Data | HTTP, DNS, SMTP, SSH | WAF, proxy, email gateway, NGFW con app-ID |
| Presentation | 6 | Data | TLS, codificación, compresión | Terminación TLS (proxy, balanceador) |
| Session | 5 | Data | Sesiones, RPC | Gestión de sesión (cookies, tokens) |
| Transport | 4 | Segment / Datagram | TCP, UDP, **puertos** | Firewall stateful, balanceador L4 |
| Network | 3 | Packet | IP, ICMP, routing | Router, switch L3, ACL, IPsec |
| Data Link | 2 | Frame | Ethernet, **MAC**, ARP, VLAN | Switch L2, port security, 802.1X |
| Physical | 1 | Bits | Cable, fibra, radio | Hub, repetidor, AP (radio) |

Una regla mental útil: **L2 = MAC, L3 = IP, L4 = puerto, L7 = contenido**. Un firewall de filtrado de paquetes decide con L3/L4; un **WAF** (*Web Application Firewall*) lee el contenido HTTP y por eso detecta una inyección SQL que un firewall L4 deja pasar porque va "al puerto 443 permitido".

> [!EXAM] Cómo lo verás en inglés
> - *"At which layer of the OSI model does a switch operate?"* → **Layer 2** (Data Link); un **Layer 3 switch** también enruta.
> - *"…inspect HTTP payloads / block SQL injection"* → **Layer 7**, WAF o NGFW.
> - *"…filter by source IP and destination port"* → **Layer 3/4**, packet filter o stateful firewall.
> - **Pista del enunciado:** "*MAC address*" = L2; "*IP address*" = L3; "*port*" = L4; "*URL / header / cookie*" = L7.
> - Colocaciones: *encapsulate / decapsulate*, *protocol data unit (PDU)*, *a frame is forwarded*, *a packet is routed*.

> [!TRAP] Confusiones frecuentes
> - TLS suele "ponerse en L6", pero en TCP/IP vive en Application: no te pelees con la capa exacta; piensa en qué control lo ve.
> - Un **hub** (L1) repite a todos; un **switch** (L2) aprende MAC y reenvía solo al puerto correcto.
> - "Router" no equivale a "firewall": enrutar es decidir el camino; filtrar es decidir si se permite.

> [!REAL] En SecurityX
> La **semana 04** te pide decidir *dónde* colocar WAF, proxy, IPS, NGFW y balanceadores según la capa que necesiten inspeccionar ([teoría semana 04](../semana-04-arch-resilient/teoria.md)). Si no distingues L4 de L7, las preguntas de "placement" se vuelven adivinanza.

> [!QUIZ] Un firewall stateful bloquea el puerto 23 pero deja pasar el 443. ¿Detectará una inyección SQL dentro de una petición HTTPS legítima al 443?
> No. Opera en L3/L4 y además el contenido va cifrado. Necesitas un **WAF** o un NGFW con inspección TLS y L7.

## 2. IPv4, CIDR, subnetting, NAT e IPv6 {#np-ip}

**La idea en una frase:** una dirección IP tiene una parte de **red** y otra de **host**; la máscara (o el prefijo CIDR) dice dónde se corta, y subnetting es mover ese corte.

Una dirección **IPv4** son 32 bits escritos en cuatro octetos (`192.0.2.77`). La máscara `255.255.255.192` equivale a `/26`: 26 bits de red y 6 de host. Con *n* bits de host hay `2^n` direcciones, de las que **2 no son utilizables**: la de red (todos los bits de host a 0) y la de **broadcast** (todos a 1).

| Prefijo | Máscara | Direcciones | Hosts utilizables | Tamaño de bloque |
|---|---|---|---|---|
| /24 | 255.255.255.0 | 256 | 254 | 256 |
| /25 | 255.255.255.128 | 128 | 126 | 128 |
| /26 | 255.255.255.192 | 64 | 62 | 64 |
| /27 | 255.255.255.224 | 32 | 30 | 32 |
| /28 | 255.255.255.240 | 16 | 14 | 16 |
| /29 | 255.255.255.248 | 8 | 6 | 8 |
| /30 | 255.255.255.252 | 4 | 2 | 4 |

![Subnetting 192.0.2.0/24 en cuatro redes /26 y método del tamaño de bloque](../shared/img/p-net-subnetting.svg)

> [!HOW] Método práctico del tamaño de bloque
> 1. Localiza el **octeto interesante**: el que no es 255 ni 0 en la máscara (o en el prefijo, el octeto donde cae el corte).
> 2. **Bloque = 256 − valor de ese octeto de la máscara.** Las redes empiezan en múltiplos del bloque.
> 3. Tu IP cae en el múltiplo inmediatamente inferior (esa es la **dirección de red**). El **broadcast** es la red siguiente menos 1. Los hosts están entre ambos.
>
> **Ejemplo 1:** `192.0.2.77/26`. Máscara .192, bloque 64. Múltiplos: 0, 64, 128, 192. El 77 cae en 64 → red `192.0.2.64`, broadcast `192.0.2.127`, hosts `.65` a `.126`.
>
> **Ejemplo 2:** `198.51.100.130/27`. Máscara .224, bloque 32. Múltiplos: …, 128, 160. El 130 cae en 128 → red `.128`, broadcast `.159`, hosts `.129` a `.158` (30 hosts).
>
> **Ejemplo 3 (octeto distinto):** `10.1.37.9/20`. El corte cae en el tercer octeto: 20 = 16 + 4 bits, máscara `255.255.240.0`, bloque 16 en el tercer octeto. 37 cae en 32 → red `10.1.32.0`, broadcast `10.1.47.255`.
>
> **¿Cuántas subredes necesito?** Para 50 hosts hacen falta 6 bits de host (2^6 − 2 = 62), es decir `/26`. Para 5 subredes de una /24 necesitas 3 bits más (8 subredes): `/27`.

### Direcciones especiales y NAT

| Rango | Qué es | Detalle |
|---|---|---|
| `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16` | **RFC 1918** (privadas) | No enrutables en Internet; se traducen con NAT |
| `127.0.0.0/8` | **Loopback** | `127.0.0.1` = el propio equipo; sirve para probar la pila TCP/IP |
| `169.254.0.0/16` | **APIPA / link-local** | El host se autoasigna una IP si no contactó con DHCP: síntoma de DHCP caído |
| `224.0.0.0/4` | Multicast | Un emisor, un grupo |
| `192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24` | Documentación (RFC 5737) | Las que usamos en ejemplos |

**NAT** (*Network Address Translation*) reescribe direcciones al cruzar el router o firewall. **PAT** (*Port Address Translation*, también "NAT overload") deja que muchos hosts privados salgan con **una sola IP pública** distinguiéndolos por el puerto origen; el dispositivo mantiene una tabla de traducciones. Consecuencia de seguridad: NAT **no es un firewall** (el ocultamiento de direcciones es un efecto lateral) y complica los logs, porque la IP pública que ves en el destino no identifica al host interno sin la tabla NAT.

### IPv6 esencial

**IPv6** usa 128 bits en hexadecimal (`2001:db8::10`; `2001:db8::/32` es el rango de documentación). `::` abrevia una secuencia de ceros (solo una vez). Lo que cambia:

- **No hay broadcast**: se usa multicast y **NDP** (*Neighbor Discovery Protocol*, sobre ICMPv6) en lugar de ARP.
- Dirección **link-local** `fe80::/10` en cada interfaz; **SLAAC** permite autoconfiguración sin DHCP; **ULA** `fc00::/7` es el equivalente aproximado a las privadas.
- Prefijo estándar de LAN: `/64`. Loopback: `::1`.
- IPsec es parte de la pila, pero **no** es obligatorio usarlo. Y NAT casi no se usa: hay direcciones de sobra, por lo que el firewall pasa a ser imprescindible.
- Trampa operativa: muchos equipos tienen IPv6 activo "sin que nadie lo sepa" y las reglas de firewall y monitorización solo cubren IPv4.

> [!EXAM] Cómo lo verás en inglés
> - *"A host has the address 169.254.x.x"* → no obtuvo lease de **DHCP** (APIPA).
> - *"…how many usable hosts…"*, *"…network address / broadcast address…"*, *"…CIDR notation"*, *"…subnet mask"*.
> - *"Multiple internal hosts share a single public IP"* → **PAT / NAT overload**.
> - *"…must be non-routable on the Internet"* → **RFC 1918**.
> - **Pista del enunciado:** "*Link-local*", "*SLAAC*", "*128-bit*" → IPv6.

> [!TRAP] Distractores típicos
> - Olvidar restar 2 (red y broadcast). Excepción: /31 (enlaces punto a punto) y /32 (host único).
> - Creer que NAT protege como un firewall.
> - Confundir `172.16.0.0/12` con "todo el 172.x": solo va de 172.16 a 172.31.

> [!REAL] En SecurityX
> La segmentación de la **semana 04** y la microsegmentación/VPC de la **semana 06** se dibujan en subredes y CIDR (VPC `10.0.0.0/16`, subredes públicas y privadas). En la **semana 11**, un log con IP privada tras un NAT obliga a correlacionar con la tabla de traducciones ([teoría semana 06](../semana-06-arch-cloud-zt/teoria.md)).

> [!QUIZ] ¿A qué red y a qué broadcast pertenece `203.0.113.200/28`?
> Máscara .240, bloque 16. 200 = 12 × 16 + 8 → múltiplo inferior 192. Red `203.0.113.192`, broadcast `203.0.113.207`, hosts `.193` a `.206`.

## 3. TCP, UDP y los puertos que debes saberte {#np-puertos}

**La idea en una frase:** **TCP** da una conversación fiable y ordenada (con coste de estado y handshake); **UDP** envía datagramas sin garantías pero con poca latencia, y el **puerto** dice a qué servicio va el tráfico.

![Three-way handshake de TCP y cierre ordenado](../shared/img/p-net-handshake.svg)

> [!HOW] El three-way handshake
> 1. El cliente envía **SYN** con un número de secuencia inicial (`x`).
> 2. El servidor responde **SYN-ACK**: confirma `x+1` y propone su propia secuencia (`y`). Reserva recursos y queda en **SYN_RCVD**.
> 3. El cliente responde **ACK** (`y+1`). Ambos pasan a **ESTABLISHED**.
> 4. Cada segmento de datos se confirma; si no llega ACK, se retransmite. El cierre usa **FIN/ACK** en cada sentido; un **RST** corta de golpe (también es lo que recibes de un puerto cerrado).
>
> **Por qué importa:** un **SYN flood** envía miles de SYN sin completar el paso 3 y agota la tabla de conexiones a medio abrir (defensa: *SYN cookies*, límites de tasa). Un **port scan** se apoya en estas respuestas: SYN-ACK = puerto abierto; RST = cerrado; silencio = filtrado.

| | TCP | UDP |
|---|---|---|
| Conexión | Orientado a conexión (handshake) | Sin conexión |
| Fiabilidad | ACK, retransmisión, orden | Ninguna (la aplicación decide) |
| Uso típico | Web, SSH, email, bases de datos | DNS, DHCP, NTP, SNMP, VoIP, syslog |
| Firewall | Estado sencillo de seguir | El firewall "inventa" estado por tiempo |

### Puertos que SecurityX da por sabidos

Hay 65 535 puertos: *well-known* (0-1023), *registered* (1024-49151) y *dynamic/ephemeral* (49152-65535, los que el cliente elige como origen).

| Servicio | Puerto(s) | Seguro / alternativa | Nota |
|---|---|---|---|
| FTP | TCP 20/21 | **SFTP** (TCP 22, sobre SSH); **FTPS** (TCP 990 implícito, o 21 con AUTH TLS, modo explícito) | FTP envía credenciales en claro. SFTP y FTPS no son lo mismo |
| SSH / SCP / SFTP | TCP 22 | Ya es seguro | Sustituye a Telnet |
| Telnet | TCP 23 | **SSH** | Todo en claro |
| SMTP | TCP 25 (servidor a servidor) | 587 *submission* (STARTTLS), 465 (TLS implícito) | Los clientes deberían usar 587 o 465 |
| DNS | UDP/TCP 53 | **DoT** TCP 853, **DoH** TCP 443 (DNSSEC firma, no cifra) | TCP para transferencias de zona (AXFR) y respuestas grandes |
| DHCP | UDP 67 (servidor) / 68 (cliente) | Sin versión segura: DHCP snooping | |
| TFTP | UDP 69 | Evitar; SFTP | Sin autenticación |
| HTTP / HTTPS | TCP 80 / 443 | **HTTPS (TLS)** | HTTP/3 usa QUIC sobre UDP 443 |
| POP3 / IMAP | TCP 110 / 143 | **POP3S** 995 / **IMAPS** 993 | |
| NTP | UDP 123 | NTS (*Network Time Security*) | Objetivo de ataques de amplificación |
| SNMP | UDP 161 (consultas) / 162 (traps) | **SNMPv3** | v1/v2c solo "community string" en claro |
| LDAP | TCP/UDP 389 | **LDAPS** TCP 636 (o LDAP + StartTLS) | Catálogo global: 3268/3269 |
| Kerberos | TCP/UDP 88 | Ya es seguro (tickets) | Exige reloj sincronizado |
| SMB | TCP 445 | **SMB 3** con cifrado y signing | Bloquear en el perímetro; NetBIOS 137-139 es legacy |
| RDP | TCP 3389 | Detrás de VPN/gateway con MFA y NLA | Vector clásico de ransomware si está expuesto |
| Syslog | UDP 514 | TCP 514 fiable; **TLS 6514** | UDP puede perder mensajes |
| RADIUS / TACACS+ | UDP 1812-1813 / TCP 49 | TACACS+ cifra todo el cuerpo | AAA de red |
| IKE (IPsec) | UDP 500, UDP 4500 (NAT-T) | ESP es el protocolo IP 50 (no un puerto) | |
| SQL Server / MySQL | TCP 1433 / 3306 | TLS en la conexión; no exponer | |
| PostgreSQL / Oracle | TCP 5432 / 1521 | TLS en la conexión | |
| SIP | UDP/TCP 5060 | **SIPS** TCP 5061 (TLS); SRTP para el audio | VoIP |

> [!EXAM] Cómo lo verás en inglés
> - *"…replace an insecure protocol with its secure counterpart…"*: Telnet → SSH; FTP → SFTP/FTPS; HTTP → HTTPS; LDAP → LDAPS; SNMPv1/2c → SNMPv3; POP3/IMAP → POP3S/IMAPS.
> - *"…an open port 3389 exposed to the Internet"* → RDP; *"…TCP 445…"* → SMB (ransomware lateral movement).
> - *"…connectionless"*, *"…stateful"*, *"…half-open connections"* (SYN flood).
> - **Pista del enunciado:** una captura con *"SYN, SYN-ACK, ACK"* es un handshake normal; solo SYN repetidos desde muchas IP indican flood.

> [!TRAP] Distractores típicos
> - SFTP **no** es FTP sobre TLS (eso es FTPS).
> - 465 y 587 no son lo mismo: 465 es TLS desde el primer byte; 587 empieza en claro y se actualiza con STARTTLS.
> - DNSSEC garantiza autenticidad e integridad de las respuestas, no confidencialidad.

> [!REAL] En SecurityX
> Las reglas de firewall, los hallazgos de un escaneo y la hardening baseline de las **semanas 04 y 08** se leen en este vocabulario. En la **semana 11**, los logs de red (NetFlow, firewall) identifican servicios por puerto: "tráfico saliente a 53 con respuestas enormes" sugiere *DNS tunneling* ([teoría semana 08](../semana-08-eng-network-hw/teoria.md)).

> [!QUIZ] Un administrador quiere dejar de usar Telnet y FTP en sus switches y servidores de transferencia. ¿Qué los sustituyen y en qué puertos?
> **SSH** (TCP 22) para administración remota y **SFTP** (TCP 22, sobre SSH) o **FTPS** (TCP 990/21 con TLS) para transferencia de archivos.

## 4. Servicios de infraestructura: DNS, DHCP, NTP, SNMP, syslog {#np-servicios}

**La idea en una frase:** son los servicios "invisibles" que hacen funcionar la red; casi todos nacieron sin seguridad y SecurityX espera que sepas dónde se abusan y cómo se endurecen.

### DNS

**DNS** (*Domain Name System*) traduce nombres en direcciones y publica información de dominio.

> [!HOW] Resolución de un nombre
> 1. La aplicación pregunta al **stub resolver** del sistema (caché local y fichero `hosts`).
> 2. Si no está en caché, pregunta al **recursive resolver** (el DNS de tu empresa o ISP).
> 3. El resolver, si no tiene la respuesta, pregunta a un **root server**, que le remite al **TLD** (`.com`), y este al **authoritative server** del dominio.
> 4. La respuesta se guarda en caché durante su **TTL**.

| Registro | Contenido | Uso en seguridad |
|---|---|---|
| **A / AAAA** | Nombre → IPv4 / IPv6 | Base de todo |
| **CNAME** | Alias → otro nombre | *Subdomain takeover* si apunta a un servicio cloud abandonado |
| **MX** | Servidores de correo del dominio | Entrega de email |
| **TXT** | Texto libre | **SPF, DKIM, DMARC**, verificación de dominio |
| **NS** | Servidores autoritativos | Delegación |
| **PTR** | IP → nombre (zona inversa) | Comprobaciones de reputación de email |
| **SOA** | Datos de la zona (serial, TTL) | Transferencias de zona |
| **SRV** | Servicio, host y puerto | Active Directory, SIP |

Amenazas: **cache poisoning** (respuesta falsa en la caché; defensa: DNSSEC, aleatorización de puerto e ID), **DNS tunneling/exfiltración**, **zone transfer** abierto (AXFR) y dominios generados algorítmicamente por malware.

### DHCP

**DHCP** asigna IP, máscara, gateway y DNS por un **lease**. El proceso es **DORA**: **D**iscover (el cliente grita en broadcast) → **O**ffer (el servidor propone) → **R**equest (el cliente acepta una oferta) → **A**cknowledge (el servidor confirma el lease). Al haber broadcast, solo funciona dentro de una VLAN; un **DHCP relay** (*IP helper*) reenvía la petición a un servidor central. Riesgos: **rogue DHCP server** (da un gateway o DNS malicioso, base de un man-in-the-middle) y **DHCP starvation** (agotar el pool). Defensa: **DHCP snooping** en el switch (§5).

### NTP

**NTP** sincroniza relojes (UDP 123) con una jerarquía de *stratum* (0 = reloj de referencia, 1 = servidor conectado a él, y así sucesivamente). **Por qué el reloj es un asunto de seguridad:**

- **Kerberos** rechaza tickets si el desfase supera unos 5 minutos por defecto.
- Los **certificados** y tokens (JWT, TOTP) tienen ventanas de validez: un reloj equivocado produce errores "certificate not yet valid / expired".
- La **correlación de logs** en un SIEM depende de timestamps coherentes; en un incidente, un reloj desviado arruina la línea de tiempo y la validez forense.

### SNMP y syslog

**SNMP** gestiona y monitoriza dispositivos: un *manager* consulta a *agents* (GET) o recibe **traps**. v1 y v2c autentican con una *community string* en claro (el famoso `public`); **SNMPv3** añade autenticación de usuario y cifrado (*authPriv*). **Syslog** centraliza mensajes con una **facility** y una **severity** (0 Emergency a 7 Debug); sobre UDP puede perder mensajes, por lo que se prefiere TCP/TLS y un colector que firme o proteja la integridad.

> [!EXAM] Cómo lo verás en inglés
> - *"…users are redirected to a malicious site even though they typed the correct URL"* → **DNS poisoning** / DNS hijacking.
> - *"…a client receives an IP address from an unauthorized server"* → **rogue DHCP**; mitigación: **DHCP snooping**.
> - *"…Kerberos authentication fails / clock skew"* → **NTP** desincronizado.
> - *"…use the most secure SNMP version"* → **SNMPv3**.
> - **Pista del enunciado:** *"large TXT queries to an unusual domain"* → DNS tunneling.

> [!TRAP] Distractores típicos
> - "DNSSEC cifra las consultas": no; firma las respuestas. Para confidencialidad: DoT/DoH.
> - APIPA (169.254.x.x) no significa red rota, sino que **no se alcanzó el servidor DHCP**.
> - Un servidor NTP externo "porque sí": en entornos sensibles se usa una fuente interna controlada.

> [!REAL] En SecurityX
> La **semana 08** (troubleshooting de DNS, email con SPF/DKIM/DMARC y errores de certificados por reloj) y la **semana 11** (syslog y SIEM, sincronización de tiempo para correlación) usan estos servicios a diario ([teoría semana 11](../semana-11-ops-siem/teoria.md)).

> [!QUIZ] Los usuarios no pueden autenticarse con Kerberos en un servidor recién desplegado y los logs de ese servidor están 12 minutos adelantados. ¿Qué compruebas primero?
> La sincronización **NTP**. Kerberos tolera una desviación pequeña (por defecto unos 5 minutos); con 12 los tickets se rechazan.

## 5. Switching: MAC, ARP, VLAN, STP y port security {#np-switching}

**La idea en una frase:** un **switch** reenvía tramas según la MAC destino, y casi todos sus ataques (y sus defensas) giran en torno a engañar o proteger esas tablas.

> [!HOW] Qué hace un switch con una trama
> 1. **Aprende:** al llegar una trama anota *MAC origen → puerto* en su **CAM table**.
> 2. **Reenvía:** si conoce la MAC destino, la envía solo por ese puerto; si no (o es broadcast), la **inunda** (*flooding*) por todos los demás puertos de esa VLAN.
> 3. **ARP** conecta las capas: cuando el host A conoce la IP de B pero no su MAC, envía un **ARP request** en broadcast ("¿quién tiene 192.0.2.20?") y B responde con su MAC. Se guarda en la caché ARP.

**VLAN y trunk.** Una **VLAN** divide un switch en varias redes lógicas; cada VLAN es un **broadcast domain** distinto. Un puerto **access** pertenece a una sola VLAN y no etiqueta; un **trunk** transporta varias VLAN entre switches añadiendo una etiqueta **802.1Q** de 4 bytes con el VLAN ID (1-4094). La **native VLAN** es la única que viaja sin etiqueta. Para pasar de una VLAN a otra hace falta un dispositivo L3 (router o switch L3).

![Dos switches unidos por un trunk 802.1Q con VLAN 10 y 20; el tráfico entre VLAN pasa por un dispositivo L3](../shared/img/p-net-vlan-trunk.svg)

**STP** (*Spanning Tree Protocol*, 802.1D, y su variante rápida RSTP 802.1w) evita bucles de capa 2 bloqueando enlaces redundantes: un bucle provoca una *broadcast storm* que tumba la red porque las tramas L2 no tienen TTL. Elige un **root bridge** y calcula el árbol con unidades **BPDU**.

### Ataques y protecciones de capa 2

| Ataque | Cómo funciona | Defensa |
|---|---|---|
| **MAC flooding** | Llena la CAM table; el switch inunda todo (*fail-open*) y el atacante sniffea | **Port security** (máx. MAC por puerto) |
| **ARP spoofing / poisoning** | Respuestas ARP falsas para colocarse como gateway (MITM) | **Dynamic ARP Inspection (DAI)** |
| **Rogue DHCP / starvation** | Servidor falso o agotamiento del pool | **DHCP snooping** (puertos *trusted* vs *untrusted*) |
| **VLAN hopping** | *Switch spoofing* (DTP) o *double tagging* | Desactivar DTP, puertos de usuario en access, native VLAN dedicada y sin uso |
| **STP manipulation** | Un switch falso se hace root bridge | **BPDU guard**, **root guard**; PortFast solo en puertos de usuario |
| **MAC spoofing** | Clonar la MAC de un equipo autorizado | 802.1X (autenticación real), no solo filtrado MAC |

**Port security** limita las MAC permitidas por puerto (estáticas o *sticky*) y define la acción ante una violación: *shutdown* (deja el puerto en error-disabled), *restrict* (descarta y registra) o *protect* (descarta). **802.1X** (§7) autentica antes de dar acceso al puerto.

> [!EXAM] Cómo lo verás en inglés
> - *"…an attacker sends gratuitous ARP replies to impersonate the default gateway"* → **ARP poisoning** → **DAI**.
> - *"…limit the number of MAC addresses per switch port"* → **port security**.
> - *"…prevent a rogue switch from becoming the root bridge"* → **BPDU guard / root guard**.
> - *"…segment guest traffic from the corporate network at Layer 2"* → **VLAN**.
> - **Pista del enunciado:** *"broadcast storm"*, *"redundant links"* → bucle / STP.

> [!TRAP] Distractores típicos
> - Una VLAN **no es un firewall**: la separación solo es real si el tráfico entre VLAN pasa por un dispositivo L3 con ACL o firewall.
> - La VLAN 1 por defecto como native/management es una mala práctica.
> - Los hosts en una misma VLAN se hablan directamente sin pasar por el firewall (de ahí la **microsegmentación** y las *private VLAN*).

> [!REAL] En SecurityX
> La segmentación y el diseño de zonas (**semana 04**) y la microsegmentación del Zero Trust (**semana 06**) son la versión empresarial de esto. En la **semana 08**, un "ARP spoofing" aparece como escenario de red ([teoría semana 08](../semana-08-eng-network-hw/teoria.md)).

> [!QUIZ] Un atacante conecta un portátil a una toma libre y empieza a enviar miles de tramas con MAC origen distintas. ¿Qué control lo detiene en el puerto?
> **Port security** con un máximo de MAC por puerto y violación en *shutdown* o *restrict*; frena el **MAC flooding**.

## 6. Routing: rutas, gateway, protocolos y ACL {#np-routing}

**La idea en una frase:** un router mira la **IP destino**, busca en su **routing table** la ruta más específica y reenvía el paquete al siguiente salto; una **ACL** decide, regla a regla, qué se permite.

> [!HOW] Qué decide un router
> 1. Recibe la trama, la desencapsula y lee la IP destino.
> 2. Busca en la tabla la coincidencia de **prefijo más largo** (*longest prefix match*): una ruta `/24` gana a una `/16` y esta a la `0.0.0.0/0`.
> 3. Si no hay coincidencia usa la **default route** (`0.0.0.0/0`, el **default gateway** hacia Internet). Si tampoco hay, descarta y envía ICMP *destination unreachable*.
> 4. Decrementa el **TTL**, vuelve a encapsular con la MAC del siguiente salto y reenvía.

Un host usa el **default gateway** cuando el destino no está en su propia subred. Si el gateway está mal puesto, el host habla con su VLAN pero no con el exterior (síntoma típico de troubleshooting).

| | Static | Dynamic |
|---|---|---|
| Configuración | Manual | Los routers intercambian rutas |
| Ventajas | Simple, predecible, sin tráfico de control | Se adapta a cambios y fallos |
| Desventajas | No reacciona a fallos; no escala | Más complejidad y superficie de ataque |
| Uso | Stub networks, default route | Redes medias y grandes |

A nivel conceptual: **OSPF** es un protocolo de **link-state** (*IGP*, interno) en el que cada router conoce la topología y calcula el camino más corto; **BGP** es un protocolo de **path-vector** (*EGP*) que intercambia rutas **entre sistemas autónomos (AS)**, la base de Internet y de los enlaces con proveedores cloud. Si dos fuentes (por ejemplo OSPF y una ruta estática) ofrecen una ruta al **mismo prefijo**, gana la de menor **administrative distance**. Seguridad: los protocolos de routing admiten **autenticación** entre vecinos, y un *BGP hijack* anuncia prefijos ajenos para desviar tráfico.

### ACL

Una **ACL** (*Access Control List*) es una lista ordenada de reglas permitir/denegar basadas en IP origen/destino, protocolo y puerto.

- Se evalúa **de arriba abajo; gana la primera regla que coincide** y no se siguen leyendo las demás.
- Al final hay un **implicit deny** (*deny any*): lo que no se permite explícitamente, se bloquea.
- Por eso el orden importa: una regla `permit ip any any` al principio anula todas las siguientes.
- Las ACL **estándar** filtran por IP origen; las **extendidas** por origen, destino, protocolo y puerto. Las de firewall stateful añaden el estado de la conexión (el retorno se permite automáticamente).

```text
10 permit tcp 198.51.100.0/24 host 203.0.113.10 eq 443
20 deny   ip  198.51.100.0/24 any
30 permit ip  any any
```

La primera línea deja que la subred `198.51.100.0/24` llegue al servidor por HTTPS; la segunda bloquea el resto de su tráfico; la tercera permite a los demás. Si invirtieras 10 y 20, nadie de esa subred llegaría al servidor.

> [!EXAM] Cómo lo verás en inglés
> - *"…traffic is dropped even though a permit rule exists below"* → una regla **deny** anterior (orden) o el **implicit deny**.
> - *"…the default route / next hop / default gateway"*; *"longest prefix match"*.
> - *"…exchange routes between autonomous systems"* → **BGP**; *"…shortest path first / link-state"* → **OSPF**.
> - **Pista del enunciado:** "*first match*", "*top-down*" → ACL; "*stateless*" → no recuerda conexiones.

> [!TRAP] Distractores típicos
> - Una ACL **stateless** necesita regla de retorno explícita; un firewall stateful no.
> - Poner las reglas más generales arriba y las más específicas debajo: las específicas nunca se alcanzan.
> - Router ≠ firewall: sin ACL, un router enruta todo.

> [!REAL] En SecurityX
> El **default deny**, el orden de reglas de firewall, la segmentación y las reglas de *security groups / NACL* en cloud (**semanas 04 y 06**) son este mismo razonamiento. El enrutamiento mal configurado aparece como causa de caída o desvío en la **semana 08** ([teoría semana 04](../semana-04-arch-resilient/teoria.md)).

> [!QUIZ] Una ACL tiene en la línea 5 `permit tcp any host 203.0.113.10 eq 443` y en la línea 2 `deny ip 198.51.100.0/24 any`. Un cliente de 198.51.100.50 no llega al HTTPS. ¿Por qué?
> La línea 2 coincide primero (**first match wins**) y deniega todo el tráfico de esa subred; la línea 5 nunca se evalúa para ese cliente.

## 7. Wireless: 802.11, WPA2/WPA3 y 802.1X {#np-wireless}

**La idea en una frase:** Wi-Fi comparte el medio por el aire, así que cualquiera puede escuchar; la seguridad depende del cifrado, de **cómo se autentica** el cliente y de que el AP sea legítimo.

**802.11** es el estándar de LAN inalámbrica: 802.11n (Wi-Fi 4), ac (Wi-Fi 5), ax (Wi-Fi 6/6E, añade la banda de 6 GHz). 2,4 GHz llega más lejos pero tiene pocos canales no solapados (1, 6 y 11) y más interferencia; 5 y 6 GHz dan más ancho de banda y menos alcance. Un **SSID** es el nombre de la red; ocultarlo no es seguridad. Los AP se gestionan de forma centralizada con un **wireless LAN controller (WLC)** o por cloud.

| | WPA2 | WPA3 |
|---|---|---|
| Cifrado | **AES-CCMP** | AES (GCMP-256 en el modo de 192 bits) |
| Personal | **PSK**: el handshake de 4 vías puede capturarse y atacarse **offline** con diccionario | **SAE** (*Simultaneous Authentication of Equals*): cada intento requiere interacción, no hay ataque offline y hay **forward secrecy** |
| Enterprise | 802.1X con RADIUS | 802.1X; modo de **192 bits** (suite CNSA) |
| Management frames | **PMF** opcional | **PMF** obligatorio (frena *deauth* spoofed) |
| Redes abiertas | Sin cifrado | **OWE** (*Enhanced Open*): cifrado oportunista sin contraseña |

**Personal vs Enterprise.** *Personal* usa una contraseña compartida (PSK/SAE): simple, pero cuando alguien se va hay que cambiarla para todos y no identifica usuarios. *Enterprise* usa **802.1X**: tres actores, el **supplicant** (el cliente), el **authenticator** (el AP o el puerto del switch, que actúa de portero) y el **authentication server** (**RADIUS**). El cliente se autentica con un método **EAP** (por ejemplo **EAP-TLS** con certificados de cliente o **PEAP** con usuario y contraseña dentro de un túnel TLS), RADIUS decide y puede asignar una VLAN o una política dinámica. 802.1X también protege puertos cableados.

**Guest network.** Una red de invitados debe ir en su **propia VLAN y SSID**, con salida solo a Internet, aislamiento entre clientes (*client isolation*) y un **captive portal** (aceptación de términos o voucher). Nunca debe poder alcanzar la red interna.

Amenazas habituales: **evil twin** (AP falso con el mismo SSID), **rogue AP** (AP no autorizado conectado a tu red), **deauthentication attack**, cracking de PSK y **WPS** (PIN débil: desactívalo).

> [!EXAM] Cómo lo verás en inglés
> - *"…prevent offline dictionary attacks against the Wi-Fi password"* → **WPA3-SAE**.
> - *"…each user must authenticate with their own credentials / certificate"* → **WPA2/WPA3-Enterprise (802.1X, RADIUS, EAP-TLS)**.
> - *"…an unauthorized AP is connected to the corporate network"* → **rogue AP**; *"…same SSID as the corporate network"* → **evil twin**.
> - *"…visitors should have Internet access only"* → **guest VLAN + captive portal**.
> - **Pista del enunciado:** "*supplicant / authenticator*" → 802.1X.

> [!TRAP] Distractores típicos
> - WPA2-PSK permite capturar el handshake y atacarlo offline: solo una passphrase larga y aleatoria lo hace inviable.
> - WEP y TKIP están obsoletos; WPA3-Personal no "arregla" una contraseña débil: sigue siendo adivinable por intentos online.
> - Ocultar el SSID y filtrar MAC se descartan con una captura sencilla.

> [!REAL] En SecurityX
> 802.1X, RADIUS y los certificados de dispositivo reaparecen en la **semana 05** (IAM y PKI) y en el **NAC / Zero Trust** de la **semana 06**; el hardening de infraestructura de la **semana 08** incluye WLC y AP ([teoría semana 06](../semana-06-arch-cloud-zt/teoria.md)).

> [!QUIZ] Una empresa quiere que el acceso Wi-Fi lo conceda un servidor central por usuario y revocar a una persona sin cambiar la contraseña de los demás. ¿Qué modo eliges?
> **WPA2/WPA3-Enterprise** con **802.1X** y **RADIUS** (EAP-TLS o PEAP). Con PSK compartido no se puede revocar a un solo usuario.

## 8. Dispositivos de red: qué ve y qué decide cada uno {#np-dispositivos}

**La idea en una frase:** cada dispositivo toma decisiones con la información que **ve** (MAC, IP, puerto, contenido, identidad); elige el control según lo que necesitas ver.

| Dispositivo | Ve / decide por | Función principal | Detalle de seguridad |
|---|---|---|---|
| **Switch L2** | MAC | Reenvío dentro de la VLAN | VLAN, port security, 802.1X |
| **Switch L3** | MAC + IP | Enruta entre VLAN | ACL entre VLAN |
| **Router** | IP | Conecta redes, NAT | ACL, VPN, autenticar routing |
| **Firewall stateful** | IP, puerto, **estado** | Permite/deniega | Reglas por zona, default deny |
| **NGFW** | + aplicación, usuario, contenido | App-ID, IPS, TLS inspection | Control por app y usuario |
| **IDS** | Copia del tráfico (SPAN/TAP) | **Detecta y alerta** | Pasivo: no bloquea |
| **IPS** | Tráfico **en línea** | **Detecta y bloquea** | Un fallo puede cortar el tráfico (*fail-open/closed*) |
| **Load balancer** | L4 (IP, puerto) o L7 (URL, cookie) | Reparte carga, health checks | Termina TLS, protege del DoS |
| **Forward proxy** | Peticiones de clientes | Filtrado web, caché | Controla la salida |
| **Reverse proxy / WAF** | Peticiones a servidores | Oculta el backend; WAF filtra L7 | Protege la entrada |
| **VPN concentrator** | Túneles | Termina VPN remotas | MFA, split vs full tunnel |
| **AP / WLC** | Tramas 802.11 | Acceso inalámbrico | 802.1X, rogue AP detection |
| **NAC** | Identidad y **postura** del dispositivo | Decide si entra y a qué VLAN | Cuarentena de equipos no conformes |

> [!HOW] IDS frente a IPS: colocación
> - **IDS** recibe una **copia** (puerto SPAN o TAP): no añade latencia ni puede romper nada, pero llega tarde. Genera alertas.
> - **IPS** va **inline**: ve el tráfico y puede descartarlo antes de que llegue. Si el IPS falla, hay que decidir **fail-open** (el tráfico pasa, sin inspección: disponibilidad) o **fail-close** (se corta: seguridad). Es la decisión que la **semana 04** estudia a fondo.

**NAC** (*Network Access Control*) combina 802.1X con una evaluación de **posture** (parches, antivirus, cifrado): un equipo no conforme se mueve a una VLAN de remediación. **Load balancer**: algoritmos como *round robin* o *least connections*, **health checks** para sacar un nodo caído y **session persistence** (*sticky sessions*) cuando la aplicación guarda estado.

> [!EXAM] Cómo lo verás en inglés
> - *"…detect but not block"* → **IDS**; *"…inline and block"* → **IPS**.
> - *"…distribute traffic across multiple servers, terminate TLS"* → **load balancer**.
> - *"…hide the real servers from the Internet / filter HTTP requests"* → **reverse proxy / WAF**.
> - *"…noncompliant devices are placed in a quarantine VLAN"* → **NAC (posture assessment)**.
> - **Pista del enunciado:** "*span port*", "*tap*" → IDS pasivo; "*in-line*" → IPS.

> [!TRAP] Distractores típicos
> - Un IDS **no** bloquea por sí solo (salvo integración con un firewall o SOAR).
> - Un NGFW con inspección TLS necesita una CA corporativa desplegada en los clientes y tiene implicaciones de privacidad y de *certificate pinning*.
> - "Load balancer" no implica seguridad: reparte carga; el WAF es otra función (aunque se integren).

> [!REAL] En SecurityX
> La **semana 04** trata la ubicación (placement), el *fail-open/closed* y la alta disponibilidad de estos componentes; la **semana 06** los traslada a la nube (WAF gestionado, balanceadores, NAC → *policy enforcement point* en ZTNA) ([teoría semana 04](../semana-04-arch-resilient/teoria.md)).

> [!QUIZ] En un hospital, un IPS inline protege los monitores de pacientes y un fallo del equipo no puede interrumpir la monitorización. ¿Qué modo de fallo configuras?
> **Fail-open**: prioriza disponibilidad y *safety*; se compensa con alta disponibilidad y monitorización del propio IPS.

## 9. WAN, VPN, SD-WAN y conectividad cloud {#np-wan}

**La idea en una frase:** una **VPN** crea un túnel cifrado sobre una red no confiable; las demás tecnologías WAN deciden *cómo* se conectan sedes, usuarios y la nube.

| | Site-to-site VPN | Remote access VPN |
|---|---|---|
| Conecta | Dos redes (sedes, o sede y VPC) | Un usuario/dispositivo a la red |
| Quién termina el túnel | Gateways/routers/firewalls | Cliente VPN + concentrator |
| Autenticación | Pre-shared key o certificados entre gateways | Usuario + MFA, certificados de dispositivo |
| Siempre activa | Sí | Bajo demanda o *always-on* |

**IPsec** trabaja en capa 3: **IKE** (UDP 500/4500) negocia las claves y las *security associations*; luego **ESP** (protocolo IP 50) cifra y autentica los paquetes. Modos: **transport** (protege el contenido, la IP original se mantiene; host a host) y **tunnel** (encapsula todo el paquete original dentro de otro, el habitual entre gateways). **AH** solo autentica, no cifra. **TLS VPN** (SSL VPN) usa TCP/UDP 443, atraviesa casi cualquier firewall y suele ser **clientless** (portal web) o con cliente ligero; es más cómodo para usuarios remotos, mientras que IPsec es el estándar para site-to-site.

- **Full tunnel**: todo el tráfico del cliente va por la VPN y pasa por los controles corporativos (más seguro, más carga).
- **Split tunnel**: solo el tráfico corporativo entra en el túnel; el resto sale directo (menos carga, menos visibilidad y riesgo si el equipo está comprometido).

**SD-WAN** (*software-defined WAN*): una capa de control centralizada que dirige el tráfico por varios enlaces (MPLS, banda ancha, 4G/5G) según la aplicación y la calidad medida, con túneles cifrados entre sedes y políticas centralizadas. Es el tejido sobre el que se construye **SASE** (SD-WAN + seguridad en la nube). **Conectividad cloud:** una **VPN** hacia la nube (rápida de montar, sobre Internet) o un enlace **privado dedicado** (AWS Direct Connect, Azure ExpressRoute, Google Cloud Interconnect: más estable y previsible, pero no cifrado por defecto, por lo que se suele superponer IPsec o MACsec). Dentro de la nube, la red virtual se segmenta con VPC/VNet, subredes y **security groups**; el **peering** o un *transit gateway* conectan redes entre sí.

> [!EXAM] Cómo lo verás en inglés
> - *"…connect two branch offices over the Internet securely"* → **site-to-site IPsec VPN (tunnel mode)**.
> - *"…remote workers connecting from restrictive networks / through hotel firewalls"* → **TLS VPN (443)**.
> - *"…traffic is routed through the corporate firewall for inspection"* → **full tunnel**.
> - *"…dynamically select the best path among multiple links"* → **SD-WAN**.
> - **Pista del enunciado:** "*dedicated private connection to the cloud provider*" → Direct Connect / ExpressRoute.

> [!TRAP] Distractores típicos
> - "Private connection" no significa "cifrada".
> - IPsec **transport** mode no es el que se usa entre dos sedes; es **tunnel** mode.
> - Una VPN protege el trayecto, no el endpoint: un equipo infectado que se conecta por VPN trae el malware dentro.

> [!REAL] En SecurityX
> La **semana 06** retoma VPN, SD-WAN, **SASE/ZTNA** y conectividad cloud (VPC peering, transit, private endpoints) y compara VPN clásica con ZTNA ([teoría semana 06](../semana-06-arch-cloud-zt/teoria.md)). En la **semana 10**, IPsec y TLS reaparecen desde el ángulo criptográfico.

> [!QUIZ] Una empresa necesita enlazar una sede con su VPC en la nube de forma rápida, cifrada y barata. ¿Qué eliges?
> Una **site-to-site IPsec VPN** sobre Internet. Un enlace dedicado (Direct Connect/ExpressRoute) es más estable pero más caro y lento de aprovisionar.

## 10. Troubleshooting: metodología y herramientas {#np-troubleshooting}

**La idea en una frase:** resolver problemas de red es **descartar capas** de forma ordenada, de abajo a arriba o dividiendo el problema, no probar cosas al azar.

> [!HOW] La metodología de CompTIA
> 1. **Identify the problem:** reúne información, pregunta qué cambió, reproduce el fallo, define el alcance (¿a uno, a varios, a todos?).
> 2. **Establish a theory of probable cause:** empieza por lo más simple (cable, IP, DNS), cuestiona lo obvio.
> 3. **Test the theory** para confirmarla; si falla, vuelve al paso 2 o **escala**.
> 4. **Establish a plan of action** (incluye plan de reversión y el impacto del cambio).
> 5. **Implement the solution** o escala.
> 6. **Verify full system functionality** y aplica **medidas preventivas**.
> 7. **Document** hallazgos, acciones, resultados y lecciones aprendidas.
>
> Enfoques: **bottom-up** (empieza en L1), **top-down** (empieza en la aplicación), **divide and conquer** (empieza en la capa media, p. ej. ping) y *follow the path*.

### Herramientas imprescindibles

| Herramienta | Qué responde | Capa |
|---|---|---|
| `ping` | ¿Hay conectividad IP y cuánta latencia? (ICMP echo) | 3 |
| `traceroute` (Linux/macOS) / `tracert` (Windows) | ¿Por qué saltos pasa y dónde se corta? | 3 |
| `ipconfig /all` / `ip addr`, `ip route` | Mi IP, máscara, gateway, DNS | 3 |
| `nslookup` / `dig` | ¿Qué responde el DNS y con qué registro? | 7 |
| `netstat` / `ss` | Puertos en escucha y conexiones activas | 4 |
| `arp -a` | Tabla IP → MAC | 2 |
| `tcpdump` / **Wireshark** | Captura de paquetes: la verdad sobre el cable | 2-7 |
| `curl` | ¿Responde el servicio HTTP(S)? Cabeceras y certificado | 7 |

```text
$ ping -c 3 192.0.2.1
64 bytes from 192.0.2.1: icmp_seq=1 ttl=64 time=0.9 ms
3 packets transmitted, 3 received, 0% packet loss

$ traceroute 203.0.113.10
 1  192.0.2.1      0.9 ms
 2  198.51.100.1   4.2 ms
 3  * * *                      <- ICMP bloqueado o salto que no responde
 4  203.0.113.10   18.7 ms

$ dig +short A www.example.com @198.51.100.53
203.0.113.10

$ ss -tulpn
tcp  LISTEN  0  128  0.0.0.0:22  0.0.0.0:*  users:(("sshd",pid=812,fd=3))
tcp  LISTEN  0  511  0.0.0.0:80  0.0.0.0:*  users:(("nginx",pid=1021,fd=6))
```

Un `* * *` no siempre es un fallo: muchos routers y firewalls no responden a ICMP y el tráfico real sí pasa. **Cómo interpretar síntomas** (de abajo arriba):

| Síntoma | Causa probable | Siguiente prueba |
|---|---|---|
| Sin enlace | Cable, puerto, speed/duplex | Luces, `ip link` |
| IP `169.254.x.x` | DHCP no alcanzado | Servidor/relay, VLAN |
| Ping a la IP del gateway falla | VLAN, máscara o gateway erróneos | `ipconfig`, `arp -a` |
| Ping a IP externa funciona, pero no por nombre | **DNS** | `nslookup` / `dig` |
| Resuelve y hace ping, pero la web no abre | Puerto/firewall, servicio caído, TLS | `curl -v`, `ss`, Wireshark |
| Un certificado da error | Hora, cadena, nombre | `curl -v`, `openssl s_client` (semana 08) |
| Lentitud intermitente | Duplicado de IP, bucle, saturación | Wireshark, contadores |

> [!EXAM] Cómo lo verás en inglés
> - *"A user can ping the server by IP address but not by name"* → **DNS** (`nslookup`/`dig`).
> - *"…identify which hop is dropping packets"* → **traceroute/tracert**.
> - *"…determine which process is listening on a port"* → `netstat -ano` (Windows) o `ss -tulpn` (Linux).
> - *"…what should the technician do NEXT / FIRST?"* → sigue el orden de la metodología: **identify** y recopila información antes de cambiar nada; **document** al final.
> - **Pista del enunciado:** "*duplicate IP*", "*conflict*" → `arp -a`; "*intermittent*" → captura de tráfico.

> [!TRAP] Distractores típicos
> - Aplicar la solución antes de **probar la teoría** o sin plan de reversión.
> - Concluir "el servidor está caído" porque no responde a ping: ICMP puede estar bloqueado.
> - Mezclar `netstat` (obsoleto en muchas distribuciones Linux) con `ss`; en el examen valen ambos.

> [!REAL] En SecurityX
> La **semana 08** (*troubleshooting* de DNS, email, TLS y PKI) y la **semana 11** (leer pcaps, NetFlow y logs de firewall) exigen esta lógica ([teoría semana 08](../semana-08-eng-network-hw/teoria.md)). En SecurityX el "arreglo" suele tener además una dimensión de seguridad: ¿es un fallo o es un ataque?

> [!QUIZ] Un equipo con IP `192.0.2.50` hace ping a su gateway `192.0.2.1` y a `203.0.113.10`, pero `www.example.com` no abre. ¿Cuál es el siguiente paso?
> Probar la resolución con `nslookup`/`dig www.example.com`. Hay conectividad L3 hasta el exterior, así que el fallo apunta al **DNS** (resolver incorrecto o caído).

## 11. Dónde lo usarás en SecurityX {#np-securityx}

| Concepto Network+ | Dónde lo usarás | Cómo aparece |
|---|---|---|
| Capas OSI, WAF/proxy/IPS por capa | Semana 04 (ubicación de componentes) | Elegir qué control y dónde colocarlo según lo que debe inspeccionar |
| Subnetting, CIDR, NAT | Semanas 04 y 06 | Diseño de VPC, subredes públicas/privadas, correlación de logs tras NAT |
| Puertos y protocolos seguros | Semanas 04, 08 y 11 | Reglas de firewall, hardening, hallazgos de escaneo, logs de red |
| DNS, DHCP, NTP | Semana 08 y 11 | Troubleshooting de DNS/email/TLS, rogue DHCP, sincronización de tiempo |
| VLAN, 802.1Q, STP, port security | Semanas 04 y 06 | Segmentación, microsegmentación, ataques L2 |
| Routing y ACL | Semanas 04 y 06 | Default deny, orden de reglas, security groups y NACL |
| 802.1X, WPA3, RADIUS | Semanas 05 y 06 | NAC, identidad de dispositivo, Wi-Fi corporativo |
| IDS/IPS, load balancer, NAC | Semana 04 y 06 | Fail-open/closed, alta disponibilidad, enforcement en Zero Trust |
| VPN, SD-WAN, cloud connectivity | Semana 06 | VPN vs ZTNA, SASE, enlaces privados |
| Metodología y herramientas | Semana 08 y 11 | Diagnóstico de red, lectura de capturas, NetFlow |

## Resumen en inglés (Read it like the exam) {#resumen-en}

Network traffic is built in layers. In the **OSI model**, data is **encapsulated** as a segment at Layer 4 (ports), a packet at Layer 3 (IP addresses) and a frame at Layer 2 (MAC addresses). Each control only sees up to its own layer: a **switch** forwards frames, a **router** forwards packets, a **stateful firewall** tracks connections at Layers 3 and 4, and a **WAF** or **proxy** inspects Layer 7 content.

**CIDR** notation defines the network and host portions of an IPv4 address; **RFC 1918** ranges are private and use **NAT/PAT** to reach the Internet. **TCP** is connection-oriented and uses a **three-way handshake** (SYN, SYN-ACK, ACK), while **UDP** is connectionless. Replace insecure protocols with their secure counterparts: **SSH** for Telnet, **SFTP/FTPS** for FTP, **HTTPS** for HTTP, **LDAPS** for LDAP and **SNMPv3** for SNMPv1/v2c.

**DNS** resolves names, **DHCP** leases addresses through DORA, and **NTP** keeps clocks aligned, which matters for Kerberos, certificates and log correlation. At Layer 2, **VLANs** and **802.1Q trunks** segment broadcast domains; **port security**, **DHCP snooping**, **Dynamic ARP Inspection** and **BPDU guard** mitigate MAC flooding, rogue DHCP, ARP poisoning and STP attacks. **ACLs** are evaluated top-down, the first match wins, and an implicit deny closes the list. **WPA3** uses **SAE** to resist offline dictionary attacks, and **802.1X** with **RADIUS** provides per-user authentication. An **IDS** detects, an **IPS** blocks inline, and **NAC** enforces device posture. **IPsec** (tunnel mode) joins sites, **TLS VPN** serves remote users, and **SD-WAN** steers traffic over multiple links. When troubleshooting, **identify** the problem, **establish a theory**, **test it**, **plan**, **implement**, **verify** and **document**, using tools such as ping, traceroute, nslookup/dig, ss/netstat and Wireshark.

## Glosario {#glosario}

:::glossary p-net

## Cobertura {#cobertura}

| Dominio oficial Network+ N10-009 | Qué se cubre aquí | Qué se omite a propósito |
|---|---|---|
| **Networking Concepts (23 %)** | OSI/TCP-IP, encapsulación, puertos y protocolos, DNS/DHCP/NTP, IPv4/IPv6, subnetting, NAT, VPN y SD-WAN a alto nivel ([§1](#np-modelos), [§2](#np-ip), [§3](#np-puertos), [§4](#np-servicios), [§9](#np-wan)) | Topologías físicas, tipos de cable y transceptores, QoS detallado, protocolos de voz/vídeo concretos |
| **Network Implementation (20 %)** | Switching, VLAN, routing estático/dinámico, wireless, tipos de dispositivos ([§5](#np-switching), [§6](#np-routing), [§7](#np-wireless), [§8](#np-dispositivos)) | Configuración por fabricante, PoE, EIGRP y RIP a fondo, diseño de racks y cableado |
| **Network Operations (19 %)** | SNMP, syslog, NTP como fuentes de monitorización ([§4](#np-servicios)) | Planes de continuidad de red, gestión de configuración, documentación de red, SLA y soporte de dispositivos |
| **Network Security (14 %)** | ACL, port security, DHCP snooping, DAI, 802.1X, WPA3, IDS/IPS, NAC, VPN ([§5](#np-switching) a [§9](#np-wan)) | Ataques de capa física, ingeniería social básica y temas de Security+ (se profundizan en SecurityX) |
| **Network Troubleshooting (24 %)** | Metodología CompTIA, herramientas de línea de comandos y análisis por síntomas ([§10](#np-troubleshooting)) | Pruebas de cableado (tester, TDR, toner), problemas de potencia y de fibra óptica |
