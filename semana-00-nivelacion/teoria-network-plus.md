# Network+ exprés: redes esenciales para SecurityX (Network fundamentals, fast track)

> [!KEY] Qué cubre este módulo
> Este módulo es un repaso **rápido** (unas dos horas y media de lectura) del núcleo de **CompTIA Network+ (N10-009)**, la certificación de redes que SecurityX da por sabida. Verás los modelos de capas, el direccionamiento IP, los puertos y protocolos, los servicios de infraestructura, el switching, el routing, el wireless, los dispositivos de red, las WAN y VPN, y el troubleshooting.
>
> **Para quién es:** para ti si en el diagnóstico de nivelación sacaste **menos del 70 %** en el bloque de redes. Si ya estás por encima, salta a las preguntas de repaso y vuelve solo a las secciones donde falles.
>
> **Lo que NO es:** no sustituye a la certificación Network+. Dejamos fuera a propósito lo que SecurityX no usa: cableado, topologías físicas, QoS detallado y configuración de fabricantes. Lo que sí encontrarás es lo que reaparece en las **semanas 04, 06, 08 y 11**: dónde se colocan los controles, la red cloud y Zero Trust, el troubleshooting de DNS, TLS y email, y la lectura de logs de red.

:::toc

## 1. OSI vs TCP/IP y encapsulación {#np-modelos}

**La idea en una frase:** una comunicación de red se reparte en capas, cada capa añade su cabecera al enviar y la quita al recibir, y **cada control de seguridad solo "entiende" hasta cierta capa**.

Imagina que envías un correo desde tu portátil a un servidor al otro lado del mundo implica cosas muy distintas: convertir bits en señal eléctrica o luz, decidir por qué cable sale cada trama, elegir el camino entre redes, asegurarte de que nada se pierda y, al final, que el programa correcto entienda el mensaje. Si todo eso fuera un único bloque de software, cambiar el cable de cobre por fibra obligaría a reescribir el navegador. La solución fue **dividir el trabajo en capas**: cada capa resuelve un solo problema, ofrece un servicio a la de arriba y se apoya en la de abajo sin saber cómo la hace.

Hay dos modelos para describir esas capas. El **OSI model** (*Open Systems Interconnection*, el modelo de referencia teórico) tiene siete. El **TCP/IP model** tiene cuatro y es el que usa Internet de verdad. El examen mezcla ambos, así que necesitas la equivalencia de memoria.

![Capas OSI y TCP/IP, unidad de datos (PDU) de cada una y qué control de seguridad actúa en cada capa](../shared/img/p-net-encapsulacion.svg)

> [!ANALOGY] El sobre dentro del sobre
> Escribes una carta (los datos). La metes en un sobre con el nombre de la oficina de destino (el puerto, en el segmento). Ese sobre va dentro de otro con la dirección postal (la IP, en el paquete). Y todo el conjunto va en la saca del camión que lo lleva a la siguiente estación (la MAC, en la trama). Cada estación solo abre el sobre que le toca y no lee lo que hay dentro de los demás.
> *Dónde se rompe:* la dirección postal (IP) viaja de extremo a extremo sin cambiar, pero la saca (MAC) se **reescribe en cada salto**. Además, en la red real los "sobres" no son papel: son bytes que se pegan delante de los datos, y **a las tramas de capa 2 se les añade también un cierre al final** (el trailer con el FCS).

> [!HOW] Qué ocurre al enviar un dato
> Lo que sigue es lo que hace tu equipo cuando, por ejemplo, abres una página web. Cada paso añade bytes delante de los datos (una **cabecera**, o *header*) y el receptor los va quitando en orden inverso.
>
> 1. La aplicación (tu navegador) genera **data**: por ejemplo, una petición HTTP que ya viaja dentro de TLS. Todavía no sabe nada de cables ni de direcciones.
> 2. **Transport** añade la cabecera TCP o UDP, que lleva los puertos de origen y de destino (con qué programa hablar en cada extremo). El resultado se llama **segment** si es TCP y **datagram** si es UDP.
> 3. **Network/Internet** añade la cabecera IP, que lleva las direcciones de origen y de destino (entre qué equipos viaja). El resultado es un **packet**.
> 4. **Data Link** añade la cabecera Ethernet, con la MAC de origen y la de destino (quién es el siguiente equipo en este tramo del camino), y al final un trailer con el **FCS** (*Frame Check Sequence*, un código que permite al receptor detectar si la trama llegó dañada). El resultado es un **frame**.
> 5. **Physical** convierte la trama en bits y los emite como señal eléctrica, luz o radio. El receptor hace el camino inverso, la **decapsulation**: cada capa lee su cabecera, la quita y entrega el resto a la de arriba.

### Lo imprescindible

Esta es la tabla que conviene memorizar: te dice, para cada capa, cómo se llama su unidad de datos y qué control de seguridad puede actuar ahí, que es justo lo que te preguntarán al colocar un WAF o un firewall.

| Capa OSI | Número | PDU | Direccionamiento / protocolos | Controles típicos |
|---|---|---|---|---|
| Application | 7 | Data | HTTP, DNS, SMTP, SSH | WAF, proxy, email gateway, NGFW con app-ID |
| Presentation | 6 | Data | TLS, codificación, compresión | Terminación TLS (proxy, balanceador) |
| Session | 5 | Data | Sesiones, RPC | Gestión de sesión (cookies, tokens) |
| Transport | 4 | Segment / Datagram | TCP, UDP, **puertos** | Firewall stateful, balanceador L4 |
| Network | 3 | Packet | IP, ICMP, routing | Router, switch L3, ACL, IPsec |
| Data Link | 2 | Frame | Ethernet, **MAC**, ARP, VLAN | Switch L2, port security, 802.1X |
| Physical | 1 | Bits | Cable, fibra, radio | Hub, repetidor, AP (radio) |

Una regla mental útil: **L2 = MAC, L3 = IP, L4 = puerto, L7 = contenido**. Cada control decide con lo que es capaz de leer. Un firewall de filtrado de paquetes solo mira L3 y L4, es decir, direcciones IP y puertos. Un **WAF** (*Web Application Firewall*, un firewall que entiende HTTP) lee además el contenido de la petición.

Por eso el WAF detecta una inyección SQL (texto malicioso escondido en un campo de un formulario) que un firewall L4 deja pasar: para el firewall L4 la petición solo es "tráfico al puerto 443, que está permitido".

> [!EXAM] Cómo lo verás en inglés
> - *"At which layer of the OSI model does a switch operate?"* → **Layer 2** (Data Link); un **Layer 3 switch** también enruta.
> - *"…inspect HTTP payloads / block SQL injection"* → **Layer 7**, WAF o NGFW.
> - *"…filter by source IP and destination port"* → **Layer 3/4**, packet filter o stateful firewall.
> - **Pista del enunciado:** "*MAC address*" = L2; "*IP address*" = L3; "*port*" = L4; "*URL / header / cookie*" = L7.
> - Colocaciones: *encapsulate / decapsulate*, *protocol data unit (PDU)*, *a frame is forwarded*, *a packet is routed*.

> [!TRAP] Confusiones frecuentes
> - TLS suele "ponerse en L6", pero en TCP/IP vive en Application. No te pelees con la capa exacta: piensa en qué control es capaz de ver el contenido.
> - Un **hub** (L1) repite lo que recibe por todos sus puertos. Un **switch** (L2) aprende qué MAC hay en cada puerto y reenvía solo por el puerto correcto.
> - "Router" no equivale a "firewall": enrutar es decidir el camino, y filtrar es decidir si el tráfico se permite.

> [!REAL] En SecurityX
> La **semana 04** te pide decidir *dónde* colocar WAF, proxy, IPS, NGFW y balanceadores según la capa que necesiten inspeccionar ([teoría semana 04](../semana-04-arch-resilient/teoria.md)). Si no distingues L4 de L7, las preguntas de "placement" se vuelven adivinanza.

> [!QUIZ] Un firewall stateful bloquea el puerto 23 pero deja pasar el 443. ¿Detectará una inyección SQL dentro de una petición HTTPS legítima al 443?
> No. Opera en L3/L4, así que solo ve IP y puertos, y además el contenido va cifrado. Necesitas un **WAF** o un NGFW con inspección TLS y L7.

## 2. IPv4, CIDR, subnetting, NAT e IPv6 {#np-ip}

**La idea en una frase:** una dirección IP tiene una parte de **red** y otra de **host**; la máscara (o el prefijo CIDR) dice dónde se corta, y subnetting es mover ese corte.

Para que dos equipos se encuentren en una red necesitan una dirección, igual que las casas necesitan un número de calle. El problema es que una dirección suelta no dice nada sobre *dónde* está el equipo: si cada router tuviera que memorizar una a una todas las direcciones del mundo, Internet no sería manejable. La solución fue partir cada dirección en dos: la primera parte identifica **la red** (el barrio) y la segunda identifica **el host** (la casa dentro del barrio). Así los routers solo necesitan saber llegar a barrios.

Una dirección **IPv4** son 32 bits, que se escriben en cuatro grupos de 8 bits (los *octetos*) separados por puntos, como `192.0.2.77`. Falta saber dónde termina el barrio y empieza la casa, y eso lo dice la **máscara de subred**: una secuencia de 32 bits con unos en la parte de red y ceros en la de host. La máscara `255.255.255.192` equivale a `/26`, que es la forma corta de decir "los primeros 26 bits son de red y los 6 restantes son de host". Esa notación con barra se llama **CIDR** (*Classless Inter-Domain Routing*).

Con *n* bits de host hay `2^n` direcciones en la red. De ellas, **2 no son utilizables**: la de red (todos los bits de host a 0), que es el nombre de la red entera, y la de **broadcast** (todos a 1), que sirve para hablar con todos los equipos de esa red a la vez.

Esta tabla te ahorra hacer cuentas en el examen: dado un prefijo, te da de golpe cuántos hosts caben y el tamaño de bloque que usarás en el método de más abajo.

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

> [!WHY] ¿Para qué necesita un equipo saber en qué red está?
> Cada vez que tu portátil va a enviar un paquete se hace una sola pregunta: *¿el destino vive en mi misma red o está fuera?* Si está dentro, se lo entrega directamente por la LAN (averigua su dirección MAC con ARP y listo). Si está fuera, se lo pasa al **default gateway**, el router, para que lo saque. Para responder, el equipo aplica su máscara a su propia IP y a la del destino, y compara las dos partes de red. Si coinciden, son vecinos.
>
> Hay un detalle que mucha gente pasa por alto: **la máscara nunca viaja en el paquete**. La cabecera IP solo lleva la dirección de origen y la de destino. La máscara es configuración local: la escribes a mano en la interfaz o te la entrega el servidor DHCP junto con la IP, y el sistema operativo la guarda. En Windows la ves con `ipconfig` y en Linux con `ip addr`, que la muestra en formato `/26`. Por eso una máscara mal puesta no da ningún error visible: el equipo simplemente decide mal y "no llega" a ciertos destinos.

> [!ANALOGY] Las manzanas de una calle
> Imagina una calle con las casas numeradas del 0 al 255, agrupadas en manzanas del mismo tamaño. Si cada manzana tiene 64 casas, las manzanas empiezan en el 0, el 64, el 128 y el 192. Para saber en qué manzana está la casa 77 no hace falta recorrer la calle: buscas el inicio de manzana más cercano por debajo, que es el 64. La primera casa de cada manzana es la placa con el nombre de la manzana (la dirección de red), la última es el megáfono que llega a todos los vecinos a la vez (el broadcast) y las de en medio son las viviendas (los hosts).
> *Dónde se rompe:* en una ciudad real cada manzana puede medir lo que quiera. En subnetting, dentro de una misma subred todos los bloques miden lo mismo y siempre son potencias de 2 (4, 8, 16, 32, 64, 128…), porque salen de contar bits.

> [!HOW] El método del tamaño de bloque, paso a paso
> Hacer subnetting en binario es lento, y con el reloj del examen corriendo es fácil equivocarse. El método del bloque te deja hacerlo de cabeza. Funciona porque las subredes siempre empiezan en múltiplos de su propio tamaño.
>
> 1. **Busca el octeto donde se corta la máscara.** Una dirección IPv4 son cuatro números del 0 al 255. Cada uno ocupa 8 bits, por eso se llaman *octetos*. En la máscara, un octeto que vale 255 es todo de red y uno que vale 0 es todo de host. El que tiene otro valor (128, 192, 224, 240…) es donde está el corte, y es el único que tienes que mirar. Se le suele llamar *octeto interesante*.
> 2. **Calcula el tamaño del bloque: 256 menos el valor de ese octeto.** Con la máscara `.192`, el bloque es 256 − 192 = 64. Eso significa que las subredes van de 64 en 64 y empiezan en 0, 64, 128 y 192.
> 3. **Coloca tu IP en su bloque.** Busca el múltiplo del bloque que queda justo por debajo (o es igual) del número de tu IP en ese octeto. Ahí empieza tu subred: es la **dirección de red**. El **broadcast** es la dirección anterior al bloque siguiente. Todo lo que queda en medio son los **hosts**, las direcciones que puedes asignar a equipos.
>
> **Ejemplo 1, el caso típico.** Te dan `192.0.2.77/26`. Un /26 equivale a la máscara `255.255.255.192`, así que el corte está en el cuarto octeto y el bloque mide 256 − 192 = 64. Los bloques empiezan en 0, 64, 128 y 192. El 77 está entre el 64 y el 128, de modo que pertenece al bloque que empieza en 64:
> - Dirección de red: `192.0.2.64`.
> - Broadcast: `192.0.2.127`, la dirección anterior al bloque siguiente (que empieza en 128).
> - Hosts válidos: de `192.0.2.65` a `192.0.2.126`.
>
> **Ejemplo 2, un bloque más pequeño.** Te dan `198.51.100.130/27`. Un /27 es la máscara `.224`, y 256 − 224 = 32, así que los bloques van de 32 en 32: …, 96, 128, 160… El 130 cae en el bloque que empieza en 128. La red es `198.51.100.128`, el broadcast es `198.51.100.159` (justo antes del 160) y los hosts van del `.129` al `.158`. En total son 30 direcciones utilizables.
>
> **Ejemplo 3, cuando el corte cae en otro octeto.** Te dan `10.1.37.9/20`. La clave es ver que 20 bits de red son 16 (los dos primeros octetos completos) más 4 bits del tercero. Esos 4 bits dan la máscara `255.255.240.0`, así que el octeto interesante es el tercero y el bloque es 256 − 240 = 16. En el tercer octeto los bloques van 0, 16, 32, 48… y el 37 cae en el que empieza en 32. La red es `10.1.32.0` y el broadcast es `10.1.47.255`. El tercer octeto llega hasta 47 (justo antes del 48) y el cuarto, que es todo de host, llega hasta 255.
>
> **Y al revés: diseñar la subred.** A veces el enunciado no te da la máscara, sino una necesidad. Si te dicen *"necesito 50 hosts por subred"*, busca la potencia de 2 que, quitando las dos direcciones reservadas (red y broadcast), llegue a 50. Con 5 bits salen 2⁵ − 2 = 30 hosts y te quedas corto. Con 6 bits salen 2⁶ − 2 = 62, así que bastan. Te quedan 32 − 6 = 26 bits de red: un `/26`. Si te dicen *"necesito 5 subredes dentro de una /24"*, con 2 bits extra solo salen 4 subredes, así que necesitas 3 (2³ = 8 subredes). La máscara pasa de /24 a `/27`.

### Direcciones especiales y NAT

No todas las direcciones IPv4 sirven para lo mismo. Algunos rangos están reservados para usos concretos, y reconocerlos de un vistazo te ahorra mucho tiempo al leer un log o una regla de firewall. La tabla te sirve para clasificar una IP al verla: privada, loopback, autoasignada, multicast o de documentación.

| Rango | Qué es | Detalle |
|---|---|---|
| `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16` | **RFC 1918** (privadas) | No enrutables en Internet; se traducen con NAT |
| `127.0.0.0/8` | **Loopback** | `127.0.0.1` = el propio equipo; sirve para probar la pila TCP/IP |
| `169.254.0.0/16` | **APIPA / link-local** | El host se autoasigna una IP si no contactó con DHCP: síntoma de DHCP caído |
| `224.0.0.0/4` | Multicast | Un emisor, un grupo |
| `192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24` | Documentación (RFC 5737) | Las que usamos en ejemplos |

Fíjate en dos de ellas, porque son las que más te encontrarás en un diagnóstico. Una dirección `169.254.x.x` (**APIPA**, *Automatic Private IP Addressing*) no la ha concedido nadie: el propio equipo se la inventa cuando pidió una IP por **DHCP** (el servicio que reparte direcciones automáticamente) y no recibió respuesta. Por eso no significa "red rota", sino "no llegué al servidor DHCP". En cambio, `127.0.0.1` nunca sale de tu equipo: es la forma de que el equipo se hable a sí mismo, útil para comprobar que la pila TCP/IP funciona.

**El problema que resuelve NAT.** IPv4 tiene solo unos 4.300 millones de direcciones (2^32), y hace tiempo que no alcanzan para todos los dispositivos del mundo. La solución pragmática fue que las redes internas usen las direcciones **privadas** de la tabla (RFC 1918), que cualquiera puede reutilizar en su casa o su empresa porque nunca se enrutan por Internet, y que una sola dirección pública represente a toda la red hacia fuera.

**NAT** (*Network Address Translation*) es el mecanismo que hace esa traducción: un router o firewall reescribe las direcciones de los paquetes al cruzarlo. La variante más común es **PAT** (*Port Address Translation*, también llamada "NAT overload"). Funciona así:

1. Un equipo interno (`10.0.0.5`) envía un paquete a un servidor de Internet desde un puerto de origen cualquiera.
2. El router cambia la IP de origen por su propia IP pública y, si hace falta, también el puerto de origen. Apunta la correspondencia en su **tabla de traducciones**, que vive en la memoria del propio dispositivo.
3. Cuando llega la respuesta, el router consulta esa tabla, devuelve la IP privada y el puerto originales y entrega el paquete al equipo correcto.

Así, muchos hosts privados salen con **una sola IP pública** y el puerto de origen es lo que los distingue entre sí.

Esto tiene dos consecuencias de seguridad. La primera es que NAT **no es un firewall**: ocultar las direcciones internas es un efecto lateral, no una defensa. La segunda es que NAT complica los logs, porque la IP pública que ves en el destino no identifica al host interno si no tienes la tabla NAT de ese momento.

### IPv6 esencial

IPv6 es la solución de fondo al agotamiento de direcciones. Usa **128 bits**, escritos como ocho grupos de 16 bits en hexadecimal (por ejemplo `2001:db8::10`; `2001:db8::/32` es el rango de documentación). Para abreviar, `::` sustituye una secuencia de grupos a cero, y solo puede usarse una vez en la dirección, porque si no sería ambigua. Lo que cambia respecto a IPv4:

- **No hay broadcast.** Se usan multicast y **NDP** (*Neighbor Discovery Protocol*, que viaja sobre ICMPv6) en lugar de ARP. NDP hace el mismo trabajo que ARP, es decir, averiguar la MAC de un vecino a partir de su IP.
- Cada interfaz tiene una dirección **link-local** `fe80::/10`, válida solo en su red local. **SLAAC** (*Stateless Address Autoconfiguration*) permite que el equipo se configure solo, sin servidor DHCP. **ULA** `fc00::/7` es el equivalente aproximado a las direcciones privadas de IPv4.
- El prefijo estándar de una LAN es `/64`. El loopback es `::1`.
- IPsec es parte de la pila, pero **no** es obligatorio usarlo. Y NAT casi no se usa: hay direcciones de sobra, por lo que el firewall pasa a ser imprescindible.
- Trampa operativa: muchos equipos tienen IPv6 activo "sin que nadie lo sepa", y las reglas de firewall y la monitorización solo cubren IPv4. Esa diferencia deja un camino sin vigilar.

> [!EXAM] Cómo lo verás en inglés
> - *"A host has the address 169.254.x.x"* → no obtuvo lease de **DHCP** (APIPA).
> - *"…how many usable hosts…"*, *"…network address / broadcast address…"*, *"…CIDR notation"*, *"…subnet mask"*.
> - *"Multiple internal hosts share a single public IP"* → **PAT / NAT overload**.
> - *"…must be non-routable on the Internet"* → **RFC 1918**.
> - **Pista del enunciado:** "*Link-local*", "*SLAAC*", "*128-bit*" → IPv6.

> [!TRAP] Distractores típicos
> - Olvidar restar 2 (red y broadcast). La excepción son /31 (enlaces punto a punto) y /32 (host único).
> - Creer que NAT protege como un firewall, cuando en realidad solo traduce direcciones.
> - Confundir `172.16.0.0/12` con "todo el 172.x": el rango privado solo va de 172.16 a 172.31.

> [!REAL] En SecurityX
> La segmentación de la **semana 04** y la microsegmentación y las VPC de la **semana 06** se dibujan con subredes y CIDR (una VPC `10.0.0.0/16` con subredes públicas y privadas). En la **semana 11**, un log con una IP pública que esconde a muchos equipos internos tras un NAT obliga a correlacionarlo con la tabla de traducciones ([teoría semana 06](../semana-06-arch-cloud-zt/teoria.md)).

> [!QUIZ] ¿A qué red y a qué broadcast pertenece `203.0.113.200/28`?
> Un /28 equivale a la máscara .240, así que el bloque mide 256 − 240 = 16. El 200 es 12 × 16 + 8, de modo que el múltiplo de 16 inmediatamente inferior es 192. La red es `203.0.113.192`, el broadcast es `203.0.113.207` y los hosts van de `.193` a `.206`.

## 3. TCP, UDP y los puertos que debes saberte {#np-puertos}

**La idea en una frase:** **TCP** da una conversación fiable y ordenada (con coste de estado y handshake); **UDP** envía datagramas sin garantías pero con poca latencia, y el **puerto** dice a qué servicio va el tráfico.

Cuando abres a la vez el navegador, el correo y una sesión SSH, todos comparten una única dirección IP, así que la IP sola no basta para saber a qué programa va cada paquete. Además, la capa IP solo se ocupa de llevar paquetes de un equipo a otro y lo hace "como puede": un paquete puede perderse, llegar duplicado o llegar desordenado. La capa de transporte resuelve las dos cosas. Los **puertos** (un número de 16 bits en la cabecera TCP o UDP) identifican el programa en cada extremo. Y **TCP** y **UDP** ofrecen dos formas de entregar los datos, según lo que necesite la aplicación.

**TCP** (*Transmission Control Protocol*) es como una llamada telefónica: primero se establece la conexión, luego se habla con confirmaciones y al final se cuelga. Reordena lo que llega desordenado y retransmite lo que se pierde, a cambio de mantener estado en ambos extremos y de gastar más tiempo. **UDP** (*User Datagram Protocol*) es como echar una postal al buzón: sale y ya, sin avisar ni comprobar. Es ideal cuando la velocidad importa más que la entrega perfecta, o cuando la aplicación ya se encarga de la fiabilidad, como en una consulta DNS (una pregunta y una respuesta cortas).

![Three-way handshake de TCP y cierre ordenado](../shared/img/p-net-handshake.svg)

> [!HOW] El three-way handshake
> Antes de enviar datos, TCP necesita que los dos extremos se pongan de acuerdo en los números de secuencia, que son los contadores con los que cada lado numera sus bytes para poder ordenarlos y confirmarlos. Eso se consigue con tres mensajes. En ellos viajan unos indicadores de la cabecera TCP llamados *flags*.
>
> 1. El cliente envía **SYN** (*synchronize*) con un número de secuencia inicial (`x`). Es como decir "quiero hablar contigo, empiezo a contar en `x`".
> 2. El servidor responde **SYN-ACK**: confirma `x+1` (recibí tu mensaje, espero el siguiente byte) y propone su propia secuencia (`y`). En ese momento reserva memoria para la conexión y queda en el estado **SYN_RCVD**.
> 3. El cliente responde **ACK** (`y+1`). Ambos pasan a **ESTABLISHED** y ya pueden intercambiar datos.
> 4. Cada segmento de datos se confirma con un ACK; si no llega, el emisor lo retransmite. Para cerrar, cada sentido de la conexión se cierra con **FIN/ACK**. Un **RST** (*reset*) corta de golpe, y también es lo que recibes cuando intentas conectar a un puerto cerrado.
>
> **Por qué importa:** un **SYN flood** envía miles de SYN sin completar nunca el paso 3, así que el servidor llena su tabla de conexiones a medio abrir y deja de aceptar clientes legítimos. La defensa son las *SYN cookies* (el servidor no reserva nada hasta recibir el ACK final) y los límites de tasa. Un **port scan** se apoya en estas mismas respuestas: SYN-ACK significa puerto abierto, RST significa cerrado y el silencio significa filtrado (un firewall descarta el paquete).

Si dudas entre TCP y UDP para un servicio, esta tabla lo resuelve: contrasta fiabilidad, tipo de aplicación y cómo lo sigue un firewall.

| | TCP | UDP |
|---|---|---|
| Conexión | Orientado a conexión (handshake) | Sin conexión |
| Fiabilidad | ACK, retransmisión, orden | Ninguna (la aplicación decide) |
| Uso típico | Web, SSH, email, bases de datos | DNS, DHCP, NTP, SNMP, VoIP, syslog |
| Firewall | Estado sencillo de seguir | El firewall "inventa" estado por tiempo |

### Puertos que SecurityX da por sabidos

Hay 65 535 puertos, repartidos en tres zonas. Los *well-known* (0-1023) se reservan para servicios estándar como SSH o HTTP. Los *registered* (1024-49151) los usan aplicaciones concretas, como las bases de datos. Los *dynamic/ephemeral* (49152-65535) son los que el cliente elige al azar como puerto de origen en cada conexión. Por eso, cuando tu navegador abre `https://…`, el destino es siempre el 443, pero el puerto de origen cambia en cada conexión.

Si dudas entre SFTP y FTPS, o entre el 465 y el 587, esta tabla lo resuelve. La columna "Seguro / alternativa" es la que más pregunta el examen: indica con qué sustituir cada protocolo que viaja en claro.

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
> - SFTP **no** es FTP sobre TLS: eso es FTPS. SFTP es un protocolo distinto que corre dentro de una sesión SSH.
> - Los puertos 465 y 587 no son lo mismo: el 465 usa TLS desde el primer byte, mientras que el 587 empieza en claro y se actualiza a cifrado con STARTTLS.
> - DNSSEC garantiza la autenticidad y la integridad de las respuestas, pero no su confidencialidad.

> [!REAL] En SecurityX
> Las reglas de firewall, los hallazgos de un escaneo y la hardening baseline de las **semanas 04 y 08** se leen en este vocabulario. En la **semana 11**, los logs de red (NetFlow, firewall) identifican servicios por puerto: "tráfico saliente a 53 con respuestas enormes" sugiere *DNS tunneling* ([teoría semana 08](../semana-08-eng-network-hw/teoria.md)).

> [!QUIZ] Un administrador quiere dejar de usar Telnet y FTP en sus switches y servidores de transferencia. ¿Qué los sustituyen y en qué puertos?
> **SSH** (TCP 22) para la administración remota, y **SFTP** (TCP 22, sobre SSH) o **FTPS** (TCP 990/21 con TLS) para la transferencia de archivos.

## 4. Servicios de infraestructura: DNS, DHCP, NTP, SNMP, syslog {#np-servicios}

**La idea en una frase:** son los servicios "invisibles" que hacen funcionar la red; casi todos nacieron sin seguridad y SecurityX espera que sepas dónde se abusan y cómo se endurecen.

Cuando escribes `www.example.com` en el navegador y la página aparece, han trabajado en silencio cinco servicios. Uno tradujo el nombre a una IP (DNS), otro te dio tu propia IP (DHCP), otro mantuvo el reloj en hora (NTP), otro vigila los dispositivos (SNMP) y otro guarda sus mensajes de estado (syslog). Nadie los "ve", y por eso mismo son un blanco atractivo: se diseñaron en una época en la que se confiaba en todos los equipos de la red.

### DNS

**DNS** (*Domain Name System*) traduce nombres como `www.example.com` en direcciones IP y publica información de dominio. El problema que resuelve es muy humano: las personas recordamos nombres, pero los equipos se hablan por IP. Antes de DNS, cada equipo tenía un fichero `hosts` con la lista de nombres y direcciones que se copiaba a mano. Eso no escala a Internet, así que se creó una base de datos distribuida y jerárquica donde cada organización mantiene la parte que le corresponde.

> [!ANALOGY] La guía telefónica por niveles
> Piensa en preguntar el teléfono de una persona sin tener la guía. Primero miras tu agenda (la caché de tu equipo). Si no está, llamas a información de tu ciudad (el resolver de tu empresa o proveedor), que a su vez sabe a quién preguntar: primero a la central nacional, luego a la oficina de la provincia y por último a quien tiene el dato exacto.
> *Dónde se rompe:* en DNS la respuesta se guarda en caché durante un tiempo fijado por el dueño del dominio (el TTL), y eso hace que un dato falso, si llega a la caché, se propague a muchos usuarios.

> [!HOW] Resolución de un nombre
> 1. La aplicación pregunta al **stub resolver** del sistema, un pequeño componente del sistema operativo que consulta primero la caché local y el fichero `hosts`.
> 2. Si la respuesta no está ahí, el stub pregunta al **recursive resolver**, que suele ser el DNS de tu empresa o de tu ISP. Es el que hace el trabajo pesado en nombre del cliente.
> 3. Si el resolver tampoco la tiene, pregunta a un **root server**, que le remite al servidor del **TLD** (por ejemplo `.com`), y este le remite al **authoritative server** del dominio, el único que conoce la respuesta oficial.
> 4. La respuesta vuelve al cliente y se guarda en caché durante su **TTL** (*Time To Live*), de modo que la siguiente consulta del mismo nombre ya no repite el recorrido.

Cada dato que guarda DNS se llama **registro**, y hay varios tipos. La tabla te sirve para saber qué registro responde a cada pregunta y cuál tiene relevancia de seguridad (por ejemplo, SPF, DKIM y DMARC viven en registros TXT).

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

Las amenazas contra DNS siguen un patrón: aprovechan que durante años nadie comprobó quién respondía.

- **Cache poisoning:** un atacante consigue meter una respuesta falsa en la caché de un resolver. La defensa es DNSSEC (que firma las respuestas) y la aleatorización del puerto de origen y del ID de la consulta.
- **DNS tunneling o exfiltración:** se esconden datos dentro de consultas y respuestas DNS para sacarlos de la red por un canal que casi nadie bloquea.
- **Zone transfer abierto (AXFR):** un servidor que entrega la zona completa a cualquiera revela todo el inventario de nombres del dominio.
- **Dominios generados algorítmicamente:** el malware crea cientos de nombres al día para localizar a su servidor de control.

### DHCP

Cada equipo que entra en una red necesita IP, máscara, gateway y servidor DNS. Configurarlos a mano en cientos de equipos es lento y propenso a errores, así que nació **DHCP** (*Dynamic Host Configuration Protocol*): un servidor reparte esos datos automáticamente por un tiempo limitado llamado **lease** (concesión).

El proceso se llama **DORA** y es una conversación en cuatro mensajes:

1. **D**iscover: el cliente aún no tiene IP, así que grita en broadcast "¿hay algún servidor DHCP?".
2. **O**ffer: un servidor responde con una oferta de IP y parámetros.
3. **R**equest: el cliente acepta una oferta (también en broadcast, para que los demás servidores sepan que perdieron).
4. **A**cknowledge: el servidor confirma el lease y el cliente ya puede usar la IP.

Al ser broadcast, la conversación solo llega hasta los límites de la VLAN. Para no tener un servidor DHCP por cada VLAN, un **DHCP relay** (*IP helper*) en el router reenvía la petición a un servidor central.

Los riesgos nacen de que el cliente se fía del primero que le contesta. Un **rogue DHCP server** responde antes que el legítimo y entrega un gateway o un DNS malicioso, que es la base de un man-in-the-middle. La **DHCP starvation** agota el pool de direcciones para que los clientes legítimos no consigan IP. La defensa en el switch es el **DHCP snooping** (§5).

### NTP

Los relojes de los equipos se desvían con el tiempo, y en seguridad una hora equivocada rompe cosas. **NTP** (*Network Time Protocol*, UDP 123) sincroniza los relojes con una jerarquía de *stratum*: el estrato 0 es un reloj de referencia (por ejemplo GPS o atómico), el estrato 1 es un servidor conectado directamente a él, y así sucesivamente hacia abajo. Hay tres razones por las que el reloj es un asunto de seguridad:

- **Kerberos** rechaza los tickets si el desfase entre cliente y servidor supera, por defecto, unos 5 minutos. Eso evita que un atacante reutilice un ticket capturado mucho después.
- Los **certificados** y los tokens (JWT, TOTP) tienen ventanas de validez. Con un reloj equivocado aparecen errores de "certificate not yet valid" o "expired" aunque el certificado esté bien.
- La **correlación de logs** en un SIEM depende de timestamps coherentes. En un incidente, un reloj desviado arruina la línea de tiempo y la validez forense de las pruebas.

### SNMP y syslog

**SNMP** (*Simple Network Management Protocol*) sirve para gestionar y monitorizar dispositivos de red. Un *manager* consulta a los *agents* (los programas que corren en cada dispositivo) mediante peticiones GET, o recibe avisos espontáneos llamados **traps**. Las versiones v1 y v2c se autentican con una *community string* que viaja en claro (la famosa `public`), así que cualquiera que capture el tráfico la lee. **SNMPv3** añade autenticación de usuario y cifrado (*authPriv*).

**Syslog** centraliza los mensajes de log de los dispositivos en un colector. Cada mensaje lleva una **facility** (de dónde viene) y una **severity** (de 0, Emergency, a 7, Debug). Sobre UDP puede perder mensajes sin que nadie se entere, por lo que se prefiere TCP con TLS y un colector que firme o proteja la integridad de lo que guarda.

> [!EXAM] Cómo lo verás en inglés
> - *"…users are redirected to a malicious site even though they typed the correct URL"* → **DNS poisoning** / DNS hijacking.
> - *"…a client receives an IP address from an unauthorized server"* → **rogue DHCP**; mitigación: **DHCP snooping**.
> - *"…Kerberos authentication fails / clock skew"* → **NTP** desincronizado.
> - *"…use the most secure SNMP version"* → **SNMPv3**.
> - **Pista del enunciado:** *"large TXT queries to an unusual domain"* → DNS tunneling.

> [!TRAP] Distractores típicos
> - "DNSSEC cifra las consultas": no, firma las respuestas. Para la confidencialidad se usan DoT y DoH.
> - Una IP APIPA (169.254.x.x) no significa red rota, sino que **no se alcanzó el servidor DHCP**.
> - Apuntar a un servidor NTP externo "porque sí" no es buena idea: en entornos sensibles se usa una fuente interna controlada.

> [!REAL] En SecurityX
> La **semana 08** (troubleshooting de DNS, email con SPF, DKIM y DMARC, y errores de certificados por reloj) y la **semana 11** (syslog y SIEM, y sincronización de tiempo para correlacionar) usan estos servicios a diario ([teoría semana 11](../semana-11-ops-siem/teoria.md)).

> [!QUIZ] Los usuarios no pueden autenticarse con Kerberos en un servidor recién desplegado y los logs de ese servidor están 12 minutos adelantados. ¿Qué compruebas primero?
> La sincronización **NTP**. Kerberos tolera una desviación pequeña (por defecto unos 5 minutos), y con 12 de diferencia los tickets se rechazan.

## 5. Switching: MAC, ARP, VLAN, STP y port security {#np-switching}

**La idea en una frase:** un **switch** reenvía tramas según la MAC destino, y casi todos sus ataques (y sus defensas) giran en torno a engañar o proteger esas tablas.

Hasta hace no tanto, los equipos de una oficina se conectaban a un **hub**, un aparato que repetía todo lo que recibía por todos los puertos. Cualquiera podía leer el tráfico de los demás y las colisiones frenaban la red. El **switch** resuelve ambas cosas: aprende qué equipo está detrás de cada puerto y envía cada trama solo hacia donde hace falta. Un **MAC** es la dirección física de 48 bits que lleva grabada cada tarjeta de red, y es lo que el switch usa para decidir.

> [!ANALOGY] El portero que aprende caras
> Un switch es como un portero de edificio. Al principio no sabe quién vive en cada piso, pero cada vez que alguien le entrega un paquete anota "este remitente vive en el piso 3". Cuando después llega algo para esa persona, lo sube directamente al piso 3. Si no la conoce todavía, grita el nombre por todos los pisos hasta que alguien responde.
> *Dónde se rompe:* un portero humano reconoce caras; el switch solo se fía de la MAC que lleva la trama, y esa MAC se puede falsificar.

> [!HOW] Qué hace un switch con una trama
> 1. **Aprende:** al llegar una trama, anota *MAC origen → puerto* en su **CAM table** (*Content Addressable Memory*), una tabla en memoria del propio switch. Las entradas caducan si el equipo se calla.
> 2. **Reenvía:** si conoce la MAC destino, envía la trama solo por ese puerto. Si no la conoce (o es un broadcast), la **inunda** (*flooding*) por todos los demás puertos de esa VLAN.
> 3. **ARP** conecta las capas: cuando el host A conoce la IP de B pero no su MAC, envía un **ARP request** (*Address Resolution Protocol*) en broadcast ("¿quién tiene 192.0.2.20?") y B responde con su MAC. El host A la guarda en su caché ARP para no volver a preguntar.

**VLAN y trunk.** Sin VLAN, un switch es una única red: todos los equipos reciben los broadcasts de todos. Una **VLAN** (*Virtual LAN*) divide un switch físico en varias redes lógicas, y cada VLAN es un **broadcast domain** distinto. Un puerto **access** pertenece a una sola VLAN y no etiqueta las tramas. Un **trunk** es el enlace entre switches que transporta varias VLAN a la vez; para que el otro extremo sepa a cuál pertenece cada trama, se le añade una etiqueta **802.1Q** de 4 bytes con el VLAN ID (1-4094). La **native VLAN** es la única que viaja sin etiqueta. Para pasar de una VLAN a otra hace falta un dispositivo L3 (router o switch L3).

![Dos switches unidos por un trunk 802.1Q con VLAN 10 y 20; el tráfico entre VLAN pasa por un dispositivo L3](../shared/img/p-net-vlan-trunk.svg)

Para tener tolerancia a fallos se conectan los switches con enlaces redundantes, pero eso crea un riesgo: un bucle. Como las tramas de capa 2 no tienen TTL (un contador que las haga caducar), una trama en bucle da vueltas para siempre y provoca una *broadcast storm* que tumba la red. **STP** (*Spanning Tree Protocol*, 802.1D, y su variante rápida RSTP 802.1w) lo evita: los switches eligen un **root bridge**, intercambian mensajes llamados **BPDU** y calculan un árbol sin bucles, bloqueando los enlaces sobrantes hasta que hagan falta.

### Ataques y protecciones de capa 2

La tabla enfrenta cada ataque de capa 2 con la defensa que lo neutraliza; es la que más rinde en las preguntas de "¿qué control aplicas?".

| Ataque | Cómo funciona | Defensa |
|---|---|---|
| **MAC flooding** | Llena la CAM table; el switch inunda todo (*fail-open*) y el atacante sniffea | **Port security** (máx. MAC por puerto) |
| **ARP spoofing / poisoning** | Respuestas ARP falsas para colocarse como gateway (MITM) | **Dynamic ARP Inspection (DAI)** |
| **Rogue DHCP / starvation** | Servidor falso o agotamiento del pool | **DHCP snooping** (puertos *trusted* vs *untrusted*) |
| **VLAN hopping** | *Switch spoofing* (DTP) o *double tagging* | Desactivar DTP, puertos de usuario en access, native VLAN dedicada y sin uso |
| **STP manipulation** | Un switch falso se hace root bridge | **BPDU guard**, **root guard**; PortFast solo en puertos de usuario |
| **MAC spoofing** | Clonar la MAC de un equipo autorizado | 802.1X (autenticación real), no solo filtrado MAC |

**Port security** limita las MAC permitidas por puerto, ya sean fijadas a mano o aprendidas (*sticky*), y define la acción ante una violación: *shutdown* (deja el puerto en error-disabled), *restrict* (descarta y registra) o *protect* (descarta sin más). **802.1X** (§7) va un paso más allá: autentica al equipo antes de darle acceso al puerto.

> [!EXAM] Cómo lo verás en inglés
> - *"…an attacker sends gratuitous ARP replies to impersonate the default gateway"* → **ARP poisoning** → **DAI**.
> - *"…limit the number of MAC addresses per switch port"* → **port security**.
> - *"…prevent a rogue switch from becoming the root bridge"* → **BPDU guard / root guard**.
> - *"…segment guest traffic from the corporate network at Layer 2"* → **VLAN**.
> - **Pista del enunciado:** *"broadcast storm"*, *"redundant links"* → bucle / STP.

> [!TRAP] Distractores típicos
> - Una VLAN **no es un firewall**: la separación solo es real si el tráfico entre VLAN pasa por un dispositivo L3 con ACL o por un firewall.
> - Dejar la VLAN 1 por defecto como native o de gestión es una mala práctica.
> - Los hosts de una misma VLAN se hablan directamente sin pasar por el firewall, y de ahí nacen la **microsegmentación** y las *private VLAN*.

> [!REAL] En SecurityX
> La segmentación y el diseño de zonas (**semana 04**) y la microsegmentación del Zero Trust (**semana 06**) son la versión empresarial de esto. En la **semana 08**, el "ARP spoofing" aparece como escenario de red ([teoría semana 08](../semana-08-eng-network-hw/teoria.md)).

> [!QUIZ] Un atacante conecta un portátil a una toma libre y empieza a enviar miles de tramas con MAC origen distintas. ¿Qué control lo detiene en el puerto?
> **Port security** con un máximo de MAC por puerto y violación en *shutdown* o *restrict*. Así se frena el **MAC flooding**, porque el puerto deja de aceptar MAC nuevas al llegar al límite.

## 6. Routing: rutas, gateway, protocolos y ACL {#np-routing}

**La idea en una frase:** un router mira la **IP destino**, busca en su **routing table** la ruta más específica y reenvía el paquete al siguiente salto; una **ACL** decide, regla a regla, qué se permite.

Cuando el destino está en otra red, tu equipo no sabe cómo llegar hasta él: solo sabe entregar el paquete a su **default gateway**, el router de su red. A partir de ahí, cada router por el que pasa el paquete solo conoce el siguiente salto, no el camino entero. Es como preguntar por una calle en una ciudad desconocida: nadie te da la ruta completa, pero cada persona te señala la dirección correcta hasta el siguiente cruce.

> [!HOW] Qué decide un router
> 1. Recibe la trama, la desencapsula (le quita la cabecera Ethernet) y lee la IP destino del paquete.
> 2. Busca en su tabla de rutas la coincidencia de **prefijo más largo** (*longest prefix match*): una ruta `/24` gana a una `/16`, y esta a la `0.0.0.0/0`, porque la más específica es la que mejor describe el destino.
> 3. Si no hay coincidencia, usa la **default route** (`0.0.0.0/0`, el **default gateway** hacia Internet). Si tampoco existe, descarta el paquete y envía un ICMP *destination unreachable* al origen.
> 4. Decrementa el **TTL** (*Time To Live*, un contador que impide que un paquete dé vueltas eternamente), vuelve a encapsular el paquete con la MAC del siguiente salto y lo reenvía.

Un host usa el **default gateway** cuando el destino no está en su propia subred. Si el gateway está mal configurado, el host habla con su VLAN pero no con el exterior, que es un síntoma típico de troubleshooting.

Las rutas llegan a la tabla de dos maneras. La tabla compara ambas: te ayuda a decidir cuándo basta una ruta fija y cuándo conviene que los routers se enteren solos de los cambios.

| | Static | Dynamic |
|---|---|---|
| Configuración | Manual | Los routers intercambian rutas |
| Ventajas | Simple, predecible, sin tráfico de control | Se adapta a cambios y fallos |
| Desventajas | No reacciona a fallos; no escala | Más complejidad y superficie de ataque |
| Uso | Stub networks, default route | Redes medias y grandes |

A nivel conceptual, hay dos protocolos dinámicos que debes distinguir:

- **OSPF** (*Open Shortest Path First*) es un protocolo de **link-state** y un **IGP** (*Interior Gateway Protocol*, que se usa dentro de una organización). Cada router conoce la topología completa de su zona y calcula el camino más corto.
- **BGP** (*Border Gateway Protocol*) es un protocolo de **path-vector** y un **EGP** (*Exterior Gateway Protocol*). Intercambia rutas **entre sistemas autónomos (AS)**, es decir, entre redes grandes con una administración propia. Es la base de Internet y de los enlaces con proveedores cloud.

Si dos fuentes (por ejemplo OSPF y una ruta estática) ofrecen una ruta al **mismo prefijo**, gana la de menor **administrative distance**, que es una puntuación de confianza que cada router asigna al origen de la ruta. En cuanto a seguridad, los protocolos de routing admiten **autenticación** entre vecinos, y un *BGP hijack* consiste en anunciar prefijos ajenos para desviar tráfico.

### ACL

Un router que solo enruta lleva todo a todas partes. Para decidir qué tráfico puede pasar existe la **ACL** (*Access Control List*): una lista ordenada de reglas de permitir o denegar, basadas en IP de origen y destino, protocolo y puerto. Las reglas se aplican así:

- Se evalúa **de arriba abajo, y gana la primera regla que coincide**: el router no sigue leyendo las demás.
- Al final de la lista hay un **implicit deny** (*deny any*): todo lo que no se permite de forma explícita, se bloquea.
- Por eso el orden importa: una regla `permit ip any any` al principio anula todas las siguientes.
- Las ACL **estándar** filtran solo por IP de origen, y las **extendidas** por origen, destino, protocolo y puerto. Las de un firewall stateful añaden además el estado de la conexión, así que el tráfico de retorno se permite automáticamente.

```text
10 permit tcp 198.51.100.0/24 host 203.0.113.10 eq 443
20 deny   ip  198.51.100.0/24 any
30 permit ip  any any
```

Veamos cómo se lee este ejemplo. La primera línea deja que la subred `198.51.100.0/24` llegue al servidor por HTTPS. La segunda bloquea el resto del tráfico de esa subred. La tercera permite todo lo demás. Fíjate en que, si invirtieras las líneas 10 y 20, nadie de esa subred llegaría al servidor, porque el `deny` coincidiría primero.

> [!EXAM] Cómo lo verás en inglés
> - *"…traffic is dropped even though a permit rule exists below"* → una regla **deny** anterior (orden) o el **implicit deny**.
> - *"…the default route / next hop / default gateway"*; *"longest prefix match"*.
> - *"…exchange routes between autonomous systems"* → **BGP**; *"…shortest path first / link-state"* → **OSPF**.
> - **Pista del enunciado:** "*first match*", "*top-down*" → ACL; "*stateless*" → no recuerda conexiones.

> [!TRAP] Distractores típicos
> - Una ACL **stateless** necesita una regla de retorno explícita, mientras que un firewall stateful no.
> - Poner las reglas más generales arriba y las más específicas debajo es un error: las específicas nunca se alcanzan.
> - Router ≠ firewall: sin ACL, un router enruta todo.

> [!REAL] En SecurityX
> El **default deny**, el orden de reglas de firewall, la segmentación y las reglas de *security groups / NACL* en cloud (**semanas 04 y 06**) son este mismo razonamiento. El enrutamiento mal configurado aparece como causa de caída o desvío en la **semana 08** ([teoría semana 04](../semana-04-arch-resilient/teoria.md)).

> [!QUIZ] Una ACL tiene en la línea 5 `permit tcp any host 203.0.113.10 eq 443` y en la línea 2 `deny ip 198.51.100.0/24 any`. Un cliente de 198.51.100.50 no llega al HTTPS. ¿Por qué?
> La línea 2 coincide primero (**first match wins**) y deniega todo el tráfico de esa subred, así que la línea 5 nunca se evalúa para ese cliente.

## 7. Wireless: 802.11, WPA2/WPA3 y 802.1X {#np-wireless}

**La idea en una frase:** Wi-Fi comparte el medio por el aire, así que cualquiera puede escuchar; la seguridad depende del cifrado, de **cómo se autentica** el cliente y de que el AP sea legítimo.

En una red cableada, para espiar tienes que enchufarte al cable. En Wi-Fi las tramas viajan por radio, de modo que cualquier equipo dentro del alcance las recibe, sea o no el destinatario. Por eso toda la seguridad inalámbrica gira en torno a tres preguntas: ¿quién puede entrar (autenticación)?, ¿quién puede leer lo que viaja (cifrado)? y ¿estoy hablando con el AP de verdad?

**802.11** es el estándar de LAN inalámbrica: 802.11n (Wi-Fi 4), ac (Wi-Fi 5) y ax (Wi-Fi 6/6E, que añade la banda de 6 GHz). La banda de 2,4 GHz llega más lejos pero tiene pocos canales que no se solapen (1, 6 y 11) y más interferencia; las de 5 y 6 GHz dan más ancho de banda y menos alcance. El **SSID** es el nombre de la red, y ocultarlo no es seguridad. Los **AP** (*Access Point*, el aparato que emite la señal) se gestionan de forma centralizada con un **wireless LAN controller (WLC)** o desde la nube.

La tabla compara las dos generaciones de seguridad Wi-Fi. Es la que necesitas para responder cuándo un requisito (por ejemplo, resistir ataques de diccionario offline) obliga a pasar de WPA2 a WPA3.

| | WPA2 | WPA3 |
|---|---|---|
| Cifrado | **AES-CCMP** | AES (GCMP-256 en el modo de 192 bits) |
| Personal | **PSK**: el handshake de 4 vías puede capturarse y atacarse **offline** con diccionario | **SAE** (*Simultaneous Authentication of Equals*): cada intento requiere interacción, no hay ataque offline y hay **forward secrecy** |
| Enterprise | 802.1X con RADIUS | 802.1X; modo de **192 bits** (suite CNSA) |
| Management frames | **PMF** opcional | **PMF** obligatorio (frena *deauth* spoofed) |
| Redes abiertas | Sin cifrado | **OWE** (*Enhanced Open*): cifrado oportunista sin contraseña |

**Personal vs Enterprise.** El modo *Personal* usa una contraseña compartida (PSK o SAE). Es simple, pero tiene un problema práctico: cuando alguien se va de la empresa hay que cambiarla para todos, y no sabes quién hizo qué porque no identifica usuarios.

El modo *Enterprise* resuelve ese problema con **802.1X**, que reparte el trabajo entre tres actores:

1. El **supplicant** es el cliente que quiere entrar (tu portátil).
2. El **authenticator** es el AP o el puerto del switch, que actúa de portero: no decide nada, solo deja pasar el tráfico de autenticación.
3. El **authentication server** (**RADIUS**) es el que decide si el cliente entra o no.

El cliente se autentica con un método **EAP** (*Extensible Authentication Protocol*), por ejemplo **EAP-TLS**, con certificados de cliente, o **PEAP**, con usuario y contraseña dentro de un túnel TLS. RADIUS responde y puede asignar una VLAN o una política dinámica a ese usuario. 802.1X también sirve para proteger puertos cableados.

**Guest network.** Una red de invitados debe ir en su **propia VLAN y SSID**, con salida solo a Internet, aislamiento entre clientes (*client isolation*) y un **captive portal**, la página donde el visitante acepta unos términos o introduce un voucher. Nunca debe poder alcanzar la red interna.

Las amenazas habituales son cuatro. El **evil twin** es un AP falso que copia el SSID legítimo para que los clientes se conecten a él. El **rogue AP** es un AP no autorizado conectado a tu red. El **deauthentication attack** expulsa a los clientes de su AP con tramas falsas. Y el cracking de PSK ataca la contraseña compartida. Aparte de eso, **WPS** tiene un PIN débil, así que conviene desactivarlo.

> [!EXAM] Cómo lo verás en inglés
> - *"…prevent offline dictionary attacks against the Wi-Fi password"* → **WPA3-SAE**.
> - *"…each user must authenticate with their own credentials / certificate"* → **WPA2/WPA3-Enterprise (802.1X, RADIUS, EAP-TLS)**.
> - *"…an unauthorized AP is connected to the corporate network"* → **rogue AP**; *"…same SSID as the corporate network"* → **evil twin**.
> - *"…visitors should have Internet access only"* → **guest VLAN + captive portal**.
> - **Pista del enunciado:** "*supplicant / authenticator*" → 802.1X.

> [!TRAP] Distractores típicos
> - WPA2-PSK permite capturar el handshake y atacarlo offline, y solo una passphrase larga y aleatoria lo hace inviable.
> - WEP y TKIP están obsoletos. WPA3-Personal no "arregla" una contraseña débil: sigue siendo adivinable por intentos online.
> - Ocultar el SSID y filtrar por MAC se rompen con una captura sencilla.

> [!REAL] En SecurityX
> 802.1X, RADIUS y los certificados de dispositivo reaparecen en la **semana 05** (IAM y PKI) y en el **NAC / Zero Trust** de la **semana 06**; el hardening de infraestructura de la **semana 08** incluye WLC y AP ([teoría semana 06](../semana-06-arch-cloud-zt/teoria.md)).

> [!QUIZ] Una empresa quiere que el acceso Wi-Fi lo conceda un servidor central por usuario y revocar a una persona sin cambiar la contraseña de los demás. ¿Qué modo eliges?
> **WPA2/WPA3-Enterprise** con **802.1X** y **RADIUS** (EAP-TLS o PEAP). Con una PSK compartida no se puede revocar a un solo usuario.

## 8. Dispositivos de red: qué ve y qué decide cada uno {#np-dispositivos}

**La idea en una frase:** cada dispositivo toma decisiones con la información que **ve** (MAC, IP, puerto, contenido, identidad); elige el control según lo que necesitas ver.

Una red segura no se construye con un único aparato, sino con varios, cada uno con una visión distinta del tráfico. Un switch solo ve MAC, un router ve IP, un firewall añade el estado de la conexión y un WAF ve el contenido HTTP. La pregunta de examen casi siempre es la misma: ¿qué necesita ver este control para tomar su decisión, y dónde lo coloco?

Esta tabla es la chuleta de colocación. Si el enunciado dice qué debe inspeccionarse (una MAC, una IP, una URL, la identidad del usuario), la segunda columna te dice qué dispositivo puede hacerlo.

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
> - El **IDS** (*Intrusion Detection System*) recibe una **copia** del tráfico, ya sea de un puerto SPAN del switch o de un TAP (un dispositivo que duplica la señal del cable). No añade latencia ni puede romper nada, pero llega tarde: solo genera alertas.
> - El **IPS** (*Intrusion Prevention System*) va **inline**, es decir, en medio del camino: ve el tráfico y puede descartarlo antes de que llegue a su destino. Si el IPS falla, hay que decidir entre **fail-open** (el tráfico pasa sin inspección, y se prioriza la disponibilidad) y **fail-close** (el tráfico se corta, y se prioriza la seguridad). Es la decisión que la **semana 04** estudia a fondo.

**NAC** (*Network Access Control*) combina 802.1X con una evaluación de la **posture** del equipo (parches, antivirus, cifrado): si no cumple, se le mueve a una VLAN de remediación. El **load balancer** reparte las peticiones entre varios servidores con algoritmos como *round robin* (por turnos) o *least connections* (al que tiene menos conexiones), saca de la rotación a un nodo caído mediante **health checks** y usa **session persistence** (*sticky sessions*) cuando la aplicación guarda estado en un servidor concreto.

> [!EXAM] Cómo lo verás en inglés
> - *"…detect but not block"* → **IDS**; *"…inline and block"* → **IPS**.
> - *"…distribute traffic across multiple servers, terminate TLS"* → **load balancer**.
> - *"…hide the real servers from the Internet / filter HTTP requests"* → **reverse proxy / WAF**.
> - *"…noncompliant devices are placed in a quarantine VLAN"* → **NAC (posture assessment)**.
> - **Pista del enunciado:** "*span port*", "*tap*" → IDS pasivo; "*in-line*" → IPS.

> [!TRAP] Distractores típicos
> - Un IDS **no** bloquea por sí solo, salvo que se integre con un firewall o un SOAR.
> - Un NGFW con inspección TLS necesita una CA corporativa desplegada en los clientes, y tiene implicaciones de privacidad y de *certificate pinning*.
> - "Load balancer" no implica seguridad: reparte carga, y el WAF es otra función aunque vengan integrados.

> [!REAL] En SecurityX
> La **semana 04** trata la ubicación (placement), el *fail-open/closed* y la alta disponibilidad de estos componentes; la **semana 06** los traslada a la nube (WAF gestionado, balanceadores, NAC → *policy enforcement point* en ZTNA) ([teoría semana 04](../semana-04-arch-resilient/teoria.md)).

> [!QUIZ] En un hospital, un IPS inline protege los monitores de pacientes y un fallo del equipo no puede interrumpir la monitorización. ¿Qué modo de fallo configuras?
> **Fail-open**: prioriza la disponibilidad y la *safety* (seguridad física del paciente), y se compensa con alta disponibilidad y con monitorización del propio IPS.

## 9. WAN, VPN, SD-WAN y conectividad cloud {#np-wan}

**La idea en una frase:** una **VPN** crea un túnel cifrado sobre una red no confiable; las demás tecnologías WAN deciden *cómo* se conectan sedes, usuarios y la nube.

Imagina que una empresa tiene una oficina en Madrid y otra en Bogotá. Alquilar una línea privada entre ambas es carísimo, pero usar Internet a pelo expone el tráfico a cualquiera. La solución es una **VPN** (*Virtual Private Network*): los datos se cifran y se encapsulan dentro de otros paquetes, de modo que por Internet viaja un "túnel" que nadie puede leer, aunque la ruta sea pública. Hay dos escenarios, y la tabla los separa.

| | Site-to-site VPN | Remote access VPN |
|---|---|---|
| Conecta | Dos redes (sedes, o sede y VPC) | Un usuario/dispositivo a la red |
| Quién termina el túnel | Gateways/routers/firewalls | Cliente VPN + concentrator |
| Autenticación | Pre-shared key o certificados entre gateways | Usuario + MFA, certificados de dispositivo |
| Siempre activa | Sí | Bajo demanda o *always-on* |

**IPsec** trabaja en capa 3 y se compone de dos fases. Primero **IKE** (*Internet Key Exchange*, UDP 500/4500) hace de negociador: los dos extremos acuerdan algoritmos y claves y crean unas *security associations*, que son los acuerdos que definen cómo se protegerá cada flujo. Después **ESP** (*Encapsulating Security Payload*, protocolo IP 50) cifra y autentica los paquetes.

IPsec tiene dos modos. En modo **transport** se protege el contenido y se mantiene la IP original, y se usa de host a host. En modo **tunnel** se encapsula todo el paquete original dentro de otro, y es el habitual entre gateways. **AH** (*Authentication Header*) solo autentica, no cifra.

**TLS VPN** (también llamada SSL VPN) usa TCP/UDP 443, así que atraviesa casi cualquier firewall. Suele ser **clientless** (se accede por un portal web) o usar un cliente ligero. Es más cómoda para usuarios remotos, mientras que IPsec es el estándar para site-to-site.

- **Full tunnel**: todo el tráfico del cliente va por la VPN y pasa por los controles corporativos. Es más seguro, pero carga más la red de la empresa.
- **Split tunnel**: solo el tráfico corporativo entra en el túnel y el resto sale directo a Internet. Carga menos la red, pero da menos visibilidad y es arriesgado si el equipo está comprometido.

**SD-WAN** (*software-defined WAN*) es una capa de control centralizada que dirige el tráfico por varios enlaces (MPLS, banda ancha, 4G/5G) según la aplicación y la calidad que mida en cada momento. Crea túneles cifrados entre sedes y aplica políticas centralizadas. Es el tejido sobre el que se construye **SASE** (SD-WAN + seguridad en la nube).

**Conectividad cloud.** Para unir tu red con la nube tienes dos opciones. La primera es una **VPN** sobre Internet, rápida de montar. La segunda es un enlace **privado dedicado** (AWS Direct Connect, Azure ExpressRoute, Google Cloud Interconnect), más estable y previsible, pero no cifrado por defecto, por lo que se suele superponer IPsec o MACsec. Dentro de la nube, la red virtual se segmenta con VPC/VNet, subredes y **security groups**, y el **peering** o un *transit gateway* conectan redes entre sí.

> [!EXAM] Cómo lo verás en inglés
> - *"…connect two branch offices over the Internet securely"* → **site-to-site IPsec VPN (tunnel mode)**.
> - *"…remote workers connecting from restrictive networks / through hotel firewalls"* → **TLS VPN (443)**.
> - *"…traffic is routed through the corporate firewall for inspection"* → **full tunnel**.
> - *"…dynamically select the best path among multiple links"* → **SD-WAN**.
> - **Pista del enunciado:** "*dedicated private connection to the cloud provider*" → Direct Connect / ExpressRoute.

> [!TRAP] Distractores típicos
> - "Private connection" no significa "cifrada".
> - Entre dos sedes no se usa el modo **transport** de IPsec, sino el **tunnel**.
> - Una VPN protege el trayecto, no el endpoint: un equipo infectado que se conecta por VPN lleva el malware dentro de la red.

> [!REAL] En SecurityX
> La **semana 06** retoma VPN, SD-WAN, **SASE/ZTNA** y conectividad cloud (VPC peering, transit, private endpoints) y compara VPN clásica con ZTNA ([teoría semana 06](../semana-06-arch-cloud-zt/teoria.md)). En la **semana 10**, IPsec y TLS reaparecen desde el ángulo criptográfico.

> [!QUIZ] Una empresa necesita enlazar una sede con su VPC en la nube de forma rápida, cifrada y barata. ¿Qué eliges?
> Una **site-to-site IPsec VPN** sobre Internet. Un enlace dedicado (Direct Connect o ExpressRoute) es más estable, pero más caro y lento de aprovisionar.

## 10. Troubleshooting: metodología y herramientas {#np-troubleshooting}

**La idea en una frase:** resolver problemas de red es **descartar capas** de forma ordenada, de abajo a arriba o dividiendo el problema, no probar cosas al azar.

"No tengo Internet" puede significar un cable suelto, una IP mal asignada, un DNS caído o un firewall que bloquea un puerto. Si pruebas cosas al azar, puedes arreglar algo por casualidad sin saber qué fue, o empeorar el fallo. El método existe para evitarlo: cada prueba descarta una capa entera de causas posibles, y así llegas a la raíz con el mínimo de intentos.

> [!HOW] La metodología de CompTIA
> Son siete pasos, y el examen espera que respetes el orden. La clave es que **no se cambia nada** hasta tener una teoría probada y un plan.
>
> 1. **Identify the problem:** reúne información, pregunta qué cambió, reproduce el fallo y define el alcance (¿afecta a uno, a varios o a todos?).
> 2. **Establish a theory of probable cause:** empieza por lo más simple (cable, IP, DNS) y cuestiona lo obvio.
> 3. **Test the theory** para confirmarla. Si falla, vuelves al paso 2 o **escalas** el caso a quien tenga más acceso o experiencia.
> 4. **Establish a plan of action**, que incluye un plan de reversión y el impacto que tendrá el cambio.
> 5. **Implement the solution**, o escala si no te corresponde aplicarla.
> 6. **Verify full system functionality** y aplica **medidas preventivas** para que no se repita.
> 7. **Document** los hallazgos, las acciones, los resultados y las lecciones aprendidas.
>
> Hay varios enfoques para decidir por dónde empezar. **Bottom-up** empieza en L1 y sube. **Top-down** empieza en la aplicación y baja. **Divide and conquer** empieza en una capa intermedia (por ejemplo con un ping) y, según el resultado, sube o baja. *Follow the path* sigue el recorrido del tráfico salto a salto.

### Herramientas imprescindibles

Cada herramienta responde a una pregunta concreta y se mueve en una capa distinta. La tabla te dice cuál usar según la pregunta que tengas delante, desde "¿llego a esa IP?" hasta "¿qué hay realmente en el cable?".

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

El ejemplo anterior enseña cómo se lee la salida. Fíjate en que un `* * *` no siempre es un fallo: muchos routers y firewalls no responden a ICMP, y el tráfico real sí pasa.

**Cómo interpretar síntomas.** Esta tabla ordena los síntomas de abajo arriba, igual que haría un técnico: cada fila une lo que ves con la causa más probable y con la prueba que la confirma.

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
> - Aplicar la solución antes de **probar la teoría**, o sin plan de reversión.
> - Concluir que "el servidor está caído" porque no responde a ping: puede que ICMP esté bloqueado.
> - Mezclar `netstat` (obsoleto en muchas distribuciones Linux) con `ss`. En el examen valen ambos.

> [!REAL] En SecurityX
> La **semana 08** (*troubleshooting* de DNS, email, TLS y PKI) y la **semana 11** (leer pcaps, NetFlow y logs de firewall) exigen esta lógica ([teoría semana 08](../semana-08-eng-network-hw/teoria.md)). En SecurityX, además, el "arreglo" suele tener una dimensión de seguridad: hay que decidir si lo que ves es un fallo o un ataque.

> [!QUIZ] Un equipo con IP `192.0.2.50` hace ping a su gateway `192.0.2.1` y a `203.0.113.10`, pero `www.example.com` no abre. ¿Cuál es el siguiente paso?
> Probar la resolución con `nslookup`/`dig www.example.com`. Hay conectividad L3 hasta el exterior, así que el fallo apunta al **DNS**, ya sea por un resolver incorrecto o caído.

## 11. Dónde lo usarás en SecurityX {#np-securityx}

Esta tabla es tu mapa de estudio: cada concepto de Network+ que acabas de repasar se asocia con las semanas del kit donde volverá a aparecer y con la forma en que lo encontrarás. Si un concepto de la columna izquierda te sigue pareciendo flojo, vuelve a su sección antes de empezar esa semana.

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
