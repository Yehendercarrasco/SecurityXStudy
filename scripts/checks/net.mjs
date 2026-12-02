// Preguntas de repaso del modulo "Network+ expres" (semana 00 · Nivelacion).
const R = "semana-00-nivelacion/teoria-network-plus.html";
const D = "Network+";

export default [
  {
    id: "net-01", type: "single", diff: 1, domain: D, ref: R + "#np-modelos",
    stem: "A web application is being hit with requests that contain SQL injection strings over HTTPS on an allowed port. The existing stateful firewall permits TCP 443 and logs nothing unusual. At which layer must the new control inspect traffic to detect these requests?",
    stem_es: "Una aplicación web recibe peticiones con cadenas de inyección SQL por HTTPS en un puerto permitido. El firewall stateful actual permite TCP 443 y no registra nada raro. ¿En qué capa debe inspeccionar el tráfico el nuevo control para detectar estas peticiones?",
    choices: ["Layer 2, by filtering on MAC addresses", "Layer 3, by filtering on source IP addresses", "Layer 4, by tracking TCP connection state", "Layer 7, by inspecting HTTP request content"],
    answer: 3,
    rationale: [
      "La MAC solo sirve dentro de la VLAN y no dice nada del contenido de la petición.",
      "Filtrar por IP origen no distingue una petición legítima de una maliciosa desde la misma IP.",
      "El firewall stateful ya trabaja aquí y por eso no ve el ataque: el puerto 443 está permitido.",
      "La inyección SQL viaja en el contenido HTTP; solo un WAF o NGFW con inspección L7 (y TLS) puede verla."
    ],
    explanation: "Regla mental: **L2 = MAC, L3 = IP, L4 = puerto, L7 = contenido**. Pista del enunciado: *SQL injection strings* sobre un puerto permitido = **Layer 7 / WAF**."
  },
  {
    id: "net-02", type: "single", diff: 1, domain: D, ref: R + "#np-modelos",
    stem: "A technician captures traffic and sees source and destination MAC addresses that change at every router hop while the source and destination IP addresses stay the same. Which protocol data unit contains the MAC addresses?",
    stem_es: "Un técnico captura tráfico y ve que las MAC origen y destino cambian en cada salto de router mientras las IP origen y destino permanecen iguales. ¿Qué unidad de datos del protocolo contiene las direcciones MAC?",
    choices: ["Segment", "Frame", "Packet", "Datagram"],
    answer: 1,
    rationale: [
      "El segmento es la PDU de TCP (capa 4) y lleva puertos, no MAC.",
      "La trama (frame) es la PDU de la capa 2 y lleva MAC origen/destino; se reescribe en cada salto.",
      "El paquete (packet) es la PDU de la capa 3 y lleva IP, que viaja de extremo a extremo.",
      "El datagrama es la PDU de UDP (capa 4) y lleva puertos, no MAC."
    ],
    explanation: "Encapsulación: data → segment/datagram (L4) → packet (L3) → **frame (L2)**. Las MAC cambian en cada salto; las IP no (salvo NAT)."
  },
  {
    id: "net-03", type: "single", diff: 2, domain: D, ref: R + "#np-ip",
    stem: "A network engineer needs a subnet for a server VLAN that will hold 50 hosts and must waste as few addresses as possible. Which prefix length BEST meets this requirement?",
    stem_es: "Un ingeniero necesita una subred para una VLAN de servidores que tendrá 50 hosts y debe desperdiciar el mínimo de direcciones. ¿Qué longitud de prefijo cumple MEJOR el requisito?",
    choices: ["/27", "/25", "/26", "/28"],
    answer: 2,
    rationale: [
      "Un /27 da 30 hosts utilizables (2^5 - 2): insuficiente para 50.",
      "Un /25 da 126 hosts: cabe, pero desperdicia más direcciones de las necesarias.",
      "Un /26 da 62 hosts utilizables (2^6 - 2): cubre 50 con el menor desperdicio.",
      "Un /28 da 14 hosts utilizables: muy insuficiente."
    ],
    explanation: "Hosts utilizables = 2^(bits de host) - 2. Para 50 hosts necesitas 6 bits de host, es decir **/26** (62 hosts)."
  },
  {
    id: "net-04", type: "single", diff: 2, domain: D, ref: R + "#np-ip",
    stem: "A host is configured with the address 198.51.100.130/27. What is the broadcast address of its subnet?",
    stem_es: "Un host está configurado con la dirección 198.51.100.130/27. ¿Cuál es la dirección de broadcast de su subred?",
    choices: ["198.51.100.143", "198.51.100.191", "198.51.100.255", "198.51.100.159"],
    answer: 3,
    rationale: [
      "El .143 sería el broadcast de un bloque de 16 (/28), no de un /27.",
      "El .191 sería el broadcast de un bloque de 64 (/26) que empieza en .128.",
      "El .255 es el broadcast de la /24 completa, no de la subred /27.",
      "Máscara .224, bloque 32: la red es .128 y la siguiente es .160, así que el broadcast es .159."
    ],
    explanation: "Bloque = 256 - 224 = 32. El 130 cae en el múltiplo 128 (red). Broadcast = siguiente red (.160) - 1 = **.159**."
  },
  {
    id: "net-05", type: "single", diff: 1, domain: D, ref: R + "#np-ip",
    stem: "After a switch upgrade, several workstations show the address 169.254.37.12 and cannot reach any server. Which of the following is the MOST likely cause?",
    stem_es: "Tras actualizar un switch, varias estaciones muestran la dirección 169.254.37.12 y no alcanzan ningún servidor. ¿Cuál es la causa MÁS probable?",
    choices: ["The DNS server is returning incorrect records", "The workstations got no lease from a DHCP server", "NAT overload has exhausted the public address pool", "The default gateway is configured with a wrong subnet mask"],
    answer: 1,
    rationale: [
      "DNS no asigna direcciones; un fallo de DNS no genera una IP 169.254.",
      "169.254.0.0/16 es APIPA (link-local): el host se la autoasigna cuando no recibe respuesta de DHCP.",
      "El agotamiento de NAT afecta a la salida a Internet, no a la IP local del host.",
      "Una máscara errónea en el gateway no hace que el cliente se autoasigne una IP APIPA."
    ],
    explanation: "Pista del enunciado: **169.254.x.x** = APIPA = no hubo lease de **DHCP** (servidor caído, VLAN o relay mal configurados tras el cambio)."
  },
  {
    id: "net-06", type: "multi", diff: 2, domain: D, ref: R + "#np-ip",
    stem: "A security analyst reviews firewall rules and must identify which of the following addresses belong to private ranges defined in RFC 1918 and are therefore not routable on the Internet.",
    stem_es: "Un analista de seguridad revisa reglas de firewall y debe identificar cuáles de estas direcciones pertenecen a rangos privados de la RFC 1918 y, por tanto, no son enrutables en Internet.",
    choices: ["172.20.5.9", "172.32.0.1", "192.169.1.1", "10.200.1.1", "169.254.3.4"],
    answer: [0, 3],
    rationale: [
      "172.16.0.0/12 abarca de 172.16 a 172.31, así que 172.20.5.9 es privada.",
      "172.32.x.x queda fuera de 172.16.0.0/12: es una dirección pública.",
      "El rango privado es 192.168.0.0/16; 192.169.x.x es pública.",
      "10.0.0.0/8 completo es privado.",
      "169.254.0.0/16 es link-local (APIPA), no un rango RFC 1918."
    ],
    explanation: "RFC 1918: **10.0.0.0/8**, **172.16.0.0/12** (172.16-172.31) y **192.168.0.0/16**. Trampas habituales: 172.32 y 192.169, y confundir APIPA con privadas."
  },
  {
    id: "net-07", type: "single", diff: 1, domain: D, ref: R + "#np-puertos",
    stem: "An audit finds that administrators manage network switches over Telnet. The company wants encrypted remote administration with minimal change to the workflow. Which of the following should replace Telnet?",
    stem_es: "Una auditoría descubre que los administradores gestionan los switches por Telnet. La empresa quiere administración remota cifrada con el mínimo cambio de flujo de trabajo. ¿Qué debe sustituir a Telnet?",
    choices: ["SNMPv2c on UDP 161", "TFTP on UDP 69", "SSH on TCP 22", "HTTP on TCP 80"],
    answer: 2,
    rationale: [
      "SNMPv2c sirve para monitorización, envía la community string en claro y no es una consola remota.",
      "TFTP transfiere archivos sin autenticación ni cifrado.",
      "SSH (TCP 22) da consola remota cifrada y autenticada: es el sustituto directo de Telnet (TCP 23).",
      "HTTP va en claro; HTTPS sería la opción para una interfaz web, no HTTP."
    ],
    explanation: "Parejas seguras: Telnet → **SSH**; FTP → SFTP/FTPS; HTTP → HTTPS; LDAP → LDAPS; SNMPv1/v2c → SNMPv3."
  },
  {
    id: "net-08", type: "single", diff: 2, domain: D, ref: R + "#np-puertos",
    stem: "A web server becomes unresponsive. Its connection table shows thousands of entries in the SYN_RCVD state from many different source IP addresses, and none completes the handshake. Which attack is MOST likely occurring?",
    stem_es: "Un servidor web deja de responder. Su tabla de conexiones muestra miles de entradas en estado SYN_RCVD desde muchas IP origen distintas y ninguna completa el handshake. ¿Qué ataque es MÁS probable?",
    choices: ["ARP poisoning", "DNS cache poisoning", "SYN flood", "VLAN hopping"],
    answer: 2,
    rationale: [
      "El ARP poisoning actúa en la LAN contra las tablas ARP y no llena la tabla de conexiones TCP.",
      "El envenenamiento de caché DNS redirige resoluciones de nombres; no deja conexiones a medio abrir.",
      "Un SYN flood envía SYN sin completar el tercer paso (ACK) y agota la tabla de conexiones a medio abrir.",
      "El VLAN hopping salta entre VLAN; no genera conexiones TCP a medio abrir."
    ],
    explanation: "Pista: *SYN_RCVD* masivo = **half-open connections** = **SYN flood** (DoS). Mitigación: SYN cookies, rate limiting, balanceador o servicio anti-DDoS."
  },
  {
    id: "net-09", type: "single", diff: 1, domain: D, ref: R + "#np-puertos",
    stem: "A directory service currently accepts simple binds over TCP 389, exposing credentials on the wire. Which of the following provides an encrypted alternative using a dedicated port?",
    stem_es: "Un servicio de directorio acepta binds simples por TCP 389, exponiendo credenciales en la red. ¿Cuál ofrece una alternativa cifrada con un puerto dedicado?",
    choices: ["LDAPS on TCP 636", "Kerberos on UDP 88", "SMB on TCP 445", "RADIUS on UDP 1812"],
    answer: 0,
    rationale: [
      "LDAPS es LDAP sobre TLS en el puerto dedicado TCP 636 (alternativa: LDAP con StartTLS en el 389).",
      "Kerberos es otro protocolo de autenticación, no una versión cifrada de LDAP.",
      "SMB es compartición de archivos, no un servicio de directorio.",
      "RADIUS es AAA de red, no sustituye al acceso a directorio."
    ],
    explanation: "**LDAP 389 → LDAPS 636**. Pista: *encrypted* + *directory* + *dedicated port*."
  },
  {
    id: "net-10", type: "multi", diff: 2, domain: D, ref: R + "#np-puertos",
    stem: "A security team is updating its allowed-protocols list so that only protocols that provide encryption in transit remain. Which of the following protocols meet this requirement?",
    stem_es: "Un equipo de seguridad actualiza su lista de protocolos permitidos para que solo queden los que ofrecen cifrado en tránsito. ¿Cuáles de los siguientes protocolos cumplen el requisito?",
    choices: ["TFTP", "SFTP", "SNMPv2c", "LDAPS", "Telnet"],
    answer: [1, 3],
    rationale: [
      "TFTP no autentica ni cifra.",
      "SFTP funciona sobre SSH y cifra credenciales y datos.",
      "SNMPv2c envía la community string en claro; solo SNMPv3 añade cifrado.",
      "LDAPS es LDAP sobre TLS.",
      "Telnet envía todo en texto claro."
    ],
    explanation: "Cifrados: **SFTP (SSH)** y **LDAPS (TLS)**. En claro: TFTP, SNMPv1/v2c y Telnet."
  },
  {
    id: "net-11", type: "single", diff: 2, domain: D, ref: R + "#np-servicios",
    stem: "Users on a newly deployed domain-joined server cannot authenticate with Kerberos. The server's system clock is 12 minutes ahead of the domain controllers. Which of the following should the administrator do FIRST?",
    stem_es: "Los usuarios de un servidor recién unido al dominio no pueden autenticarse con Kerberos. El reloj del servidor va 12 minutos por delante de los controladores de dominio. ¿Qué debe hacer PRIMERO el administrador?",
    choices: ["Reissue the server certificate", "Synchronize the server clock using NTP", "Open UDP 88 on the host firewall", "Rejoin the server to a different OU"],
    answer: 1,
    rationale: [
      "Un certificado nuevo no corrige un desfase horario que Kerberos rechaza.",
      "Kerberos rechaza tickets si el desfase supera una tolerancia pequeña (5 minutos por defecto); sincronizar con NTP resuelve la causa.",
      "Nada indica que el puerto 88 esté bloqueado; el dato relevante del enunciado es el desfase de reloj.",
      "Cambiar de OU no afecta a la validación temporal de los tickets."
    ],
    explanation: "Pista del enunciado: *clock 12 minutes ahead* + Kerberos = **clock skew** → **NTP**. El reloj también afecta a certificados, TOTP y correlación de logs."
  },
  {
    id: "net-12", type: "single", diff: 2, domain: D, ref: R + "#np-servicios",
    stem: "An email administrator is publishing an SPF policy so that receiving servers can verify which hosts may send mail for example.com. Which DNS record type should hold the SPF policy?",
    stem_es: "Un administrador de correo publica una política SPF para que los servidores receptores verifiquen qué hosts pueden enviar correo de example.com. ¿En qué tipo de registro DNS debe ir la política SPF?",
    choices: ["MX", "PTR", "CNAME", "TXT"],
    answer: 3,
    rationale: [
      "El registro MX indica a dónde se entrega el correo del dominio, no quién puede enviarlo.",
      "El PTR resuelve IP a nombre (zona inversa); no contiene la política SPF.",
      "El CNAME es un alias de nombre; no es el contenedor de SPF.",
      "SPF, DKIM y DMARC se publican como registros TXT."
    ],
    explanation: "**TXT** = texto libre usado para **SPF, DKIM, DMARC** y verificación de dominios. MX = dónde se recibe; TXT = quién puede enviar."
  },
  {
    id: "net-13", type: "single", diff: 1, domain: D, ref: R + "#np-servicios",
    stem: "A company monitors routers and switches with SNMP. A scan reveals the devices still answer to the community string \"public\". Which action BEST improves security while keeping monitoring?",
    stem_es: "Una empresa monitoriza routers y switches con SNMP. Un escaneo revela que siguen respondiendo a la community string \"public\". ¿Qué acción mejora MEJOR la seguridad manteniendo la monitorización?",
    choices: ["Rename the community string to a longer, complex value", "Block UDP 161 on all management interfaces", "Move SNMP to TCP port 8161", "Migrate to SNMPv3 with authentication and encryption"],
    answer: 3,
    rationale: [
      "Cambiar la community string sigue enviándola en claro en v1/v2c.",
      "Bloquear el 161 corta la monitorización, que debía mantenerse.",
      "Cambiar el puerto es seguridad por oscuridad y no añade cifrado.",
      "SNMPv3 añade autenticación de usuario y cifrado (authPriv) manteniendo la monitorización."
    ],
    explanation: "v1/v2c = community string en claro. **SNMPv3 (authPriv)** es la respuesta a *most secure SNMP version*."
  },
  {
    id: "net-14", type: "single", diff: 2, domain: D, ref: R + "#np-switching",
    stem: "Users report intermittent certificate warnings. A packet capture shows that an attacker's workstation is sending gratuitous ARP replies claiming to be the default gateway. Which switch feature BEST prevents this attack?",
    stem_es: "Los usuarios reportan advertencias intermitentes de certificado. Una captura muestra que la estación de un atacante envía respuestas ARP gratuitas haciéndose pasar por el gateway. ¿Qué función del switch previene MEJOR este ataque?",
    choices: ["Port security with a maximum of two MAC addresses", "Dynamic ARP Inspection", "BPDU guard on access ports", "Storm control on trunk ports"],
    answer: 1,
    rationale: [
      "Port security limita MAC por puerto, pero no valida el contenido de las respuestas ARP.",
      "DAI valida los mensajes ARP contra la tabla de DHCP snooping y descarta las falsas.",
      "BPDU guard protege contra switches falsos en STP, no contra ARP spoofing.",
      "Storm control limita broadcast/multicast excesivo, no ARP falsos puntuales."
    ],
    explanation: "ARP spoofing/poisoning (MITM en la LAN) = **Dynamic ARP Inspection**, apoyado en **DHCP snooping**."
  },
  {
    id: "net-15", type: "single", diff: 2, domain: D, ref: R + "#np-switching",
    stem: "A network team wants to ensure that a user plugging a personal switch into an access port cannot influence the spanning tree topology or become the root bridge. Which feature should be enabled on the access ports?",
    stem_es: "Un equipo de red quiere asegurar que un usuario que conecte un switch personal a un puerto de acceso no pueda influir en la topología de spanning tree ni convertirse en root bridge. ¿Qué función debe habilitarse en los puertos de acceso?",
    choices: ["DHCP snooping", "Dynamic ARP Inspection", "802.1Q tagging", "BPDU guard"],
    answer: 3,
    rationale: [
      "DHCP snooping frena servidores DHCP falsos, no manipulaciones de STP.",
      "DAI protege contra ARP falsos; no contra BPDU.",
      "802.1Q etiqueta VLAN en trunks; no protege STP.",
      "BPDU guard deja el puerto en error-disabled si recibe un BPDU, evitando que un switch rogue participe en STP."
    ],
    explanation: "Pista: *rogue switch*, *root bridge* → **BPDU guard** (acceso) y **root guard** (puertos que nunca deben llevar a un nuevo root)."
  },
  {
    id: "net-16", type: "single", diff: 2, domain: D, ref: R + "#np-switching",
    stem: "A penetration tester sends frames with two 802.1Q tags from an access port and reaches hosts in another VLAN. Which configuration change would BEST mitigate this VLAN hopping technique?",
    stem_es: "Un pentester envía tramas con doble etiqueta 802.1Q desde un puerto de acceso y alcanza hosts de otra VLAN. ¿Qué cambio de configuración mitiga MEJOR esta técnica de VLAN hopping?",
    choices: ["Use VLAN 1 as the native VLAN on every trunk", "Enable PortFast on all trunk ports", "Assign an unused VLAN as the native VLAN on trunks", "Increase the MAC aging time on access ports"],
    answer: 2,
    rationale: [
      "Usar la VLAN 1 como nativa es justo la mala práctica que facilita el double tagging.",
      "PortFast acelera la convergencia de STP; no tiene relación con el etiquetado.",
      "Una native VLAN dedicada y sin uso (que ningún puerto de usuario utiliza) impide que la etiqueta exterior se retire y llegue a otra VLAN: anula el double tagging.",
      "El tiempo de envejecimiento de MAC no afecta al etiquetado 802.1Q."
    ],
    explanation: "VLAN hopping = *switch spoofing* (DTP) o *double tagging*. Defensa: puertos en **access** fijo, **DTP off**, **native VLAN** dedicada y sin uso."
  },
  {
    id: "net-17", type: "single", diff: 2, domain: D, ref: R + "#np-routing",
    stem: "A firewall ACL contains these rules, evaluated top-down: 10 deny ip 198.51.100.0/24 any; 20 permit tcp any host 203.0.113.10 eq 443. A user at 198.51.100.50 cannot reach the HTTPS server. What is the cause?",
    stem_es: "Un ACL de firewall contiene estas reglas, evaluadas de arriba abajo: 10 deny ip 198.51.100.0/24 any; 20 permit tcp any host 203.0.113.10 eq 443. Un usuario en 198.51.100.50 no alcanza el servidor HTTPS. ¿Cuál es la causa?",
    choices: ["The implicit deny at the end of the list overrides rule 20", "Rule 10 matches first and denies the traffic", "Rule 20 is stateless and needs a return rule", "ACLs only evaluate the destination port"],
    answer: 1,
    rationale: [
      "El implicit deny solo se aplica si ninguna regla coincide; aquí la regla 10 ya coincidió antes.",
      "Las ACL se evalúan de arriba abajo y gana la primera coincidencia: la regla 10 deniega a toda esa subred.",
      "El problema no es el retorno: el paquete de ida ni siquiera llega a evaluarse con la regla 20.",
      "Las ACL extendidas evalúan origen, destino, protocolo y puerto."
    ],
    explanation: "**First match wins**. Para permitir al servidor, la regla permit debe ir **antes** del deny general (orden de reglas)."
  },
  {
    id: "net-18", type: "single", diff: 2, domain: D, ref: R + "#np-routing",
    stem: "A router has these routes: 10.0.0.0/8 via 192.0.2.1, 10.20.0.0/16 via 192.0.2.2, and 0.0.0.0/0 via 192.0.2.3. A packet arrives for 10.20.5.9. Which next hop is used?",
    stem_es: "Un router tiene estas rutas: 10.0.0.0/8 vía 192.0.2.1, 10.20.0.0/16 vía 192.0.2.2 y 0.0.0.0/0 vía 192.0.2.3. Llega un paquete para 10.20.5.9. ¿Qué siguiente salto se usa?",
    choices: ["192.0.2.3, because the default route is the most general", "192.0.2.1, because it was configured first", "Both 192.0.2.1 and 192.0.2.2 are used equally", "192.0.2.2, because it is the longest matching prefix"],
    answer: 3,
    rationale: [
      "La ruta por defecto solo se usa cuando no hay ninguna coincidencia más específica.",
      "El orden de configuración no influye en la elección de ruta.",
      "No hay balanceo: el router elige una única ruta, la de prefijo más largo.",
      "El /16 es más específico que el /8 y que el /0: gana por longest prefix match."
    ],
    explanation: "Los routers eligen la ruta de **prefijo más largo** (longest prefix match). La default route es el último recurso."
  },
  {
    id: "net-19", type: "single", diff: 2, domain: D, ref: R + "#np-wireless",
    stem: "A company uses WPA2-Personal and is concerned that an attacker could capture the handshake and run an offline dictionary attack against the passphrase. Which wireless protocol feature BEST addresses this concern?",
    stem_es: "Una empresa usa WPA2-Personal y teme que un atacante capture el handshake y ejecute un ataque de diccionario offline contra la contraseña. ¿Qué característica de protocolo inalámbrico lo aborda MEJOR?",
    choices: ["Hiding the SSID broadcast", "WPA3-Personal with SAE", "MAC address filtering on the access points", "Reducing the AP transmit power"],
    answer: 1,
    rationale: [
      "Ocultar el SSID no impide capturar el handshake: el SSID sigue visible en otras tramas.",
      "SAE hace que cada intento requiera interacción con el AP, elimina el ataque offline y aporta forward secrecy.",
      "El filtrado MAC se evita clonando una MAC observada y no protege la contraseña.",
      "Bajar la potencia reduce el alcance pero no la posibilidad de captura cercana."
    ],
    explanation: "Pista: *offline dictionary attack* sobre PSK → **WPA3 SAE**. WPA2-PSK expone el handshake de 4 vías."
  },
  {
    id: "net-20", type: "multi", diff: 2, domain: D, ref: R + "#np-wireless",
    stem: "A company is deploying a guest Wi-Fi network in its offices. Visitors must reach the Internet but never the internal network, and guest devices must not be able to communicate with one another. Which of the following design elements should be implemented?",
    stem_es: "Una empresa despliega una red Wi-Fi de invitados en sus oficinas. Los visitantes deben llegar a Internet pero nunca a la red interna, y los dispositivos de invitados no deben poder comunicarse entre sí. ¿Qué elementos de diseño deben implementarse?",
    choices: ["A dedicated guest SSID mapped to its own VLAN with Internet-only access", "The same PSK as the corporate SSID for simplicity", "Client isolation so guests cannot reach each other", "Bridging the guest SSID into the corporate VLAN", "Hiding the guest SSID as the main control"],
    answer: [0, 2],
    rationale: [
      "SSID y VLAN propios con salida solo a Internet separan el tráfico de invitados del corporativo.",
      "Compartir la PSK corporativa da a un invitado acceso a las credenciales de la red interna.",
      "El aislamiento de clientes impide ataques entre invitados dentro de la misma red.",
      "Unir el SSID a la VLAN corporativa elimina la segmentación.",
      "Ocultar el SSID no es un control de seguridad."
    ],
    explanation: "Guest network = **VLAN y SSID propios**, salida solo a Internet (ACL/firewall), **client isolation** y, normalmente, un **captive portal**."
  },
  {
    id: "net-21", type: "single", diff: 2, domain: D, ref: R + "#np-dispositivos",
    stem: "A security architect must deploy a sensor that blocks known exploit traffic before it reaches the servers. The sensor will sit directly in the traffic path. Which device meets this requirement?",
    stem_es: "Un arquitecto de seguridad debe desplegar un sensor que bloquee tráfico de exploits conocidos antes de llegar a los servidores. El sensor irá directamente en la ruta del tráfico. ¿Qué dispositivo cumple el requisito?",
    choices: ["An IDS connected to a SPAN port", "A network TAP feeding a packet recorder", "A passive NetFlow collector", "An inline IPS"],
    answer: 3,
    rationale: [
      "Un IDS en SPAN recibe una copia: detecta y alerta, pero no puede bloquear.",
      "Un TAP con grabador captura tráfico para análisis, sin bloquear.",
      "NetFlow ofrece metadatos de flujos con fines de visibilidad, sin bloqueo.",
      "Un IPS en línea inspecciona y descarta el tráfico malicioso antes de que llegue al destino."
    ],
    explanation: "Pistas: *block* + *in the traffic path / inline* = **IPS**. *Detect only* + SPAN/TAP = IDS. Valora el modo de fallo (fail-open/closed)."
  },
  {
    id: "net-22", type: "single", diff: 2, domain: D, ref: R + "#np-dispositivos",
    stem: "A company wants laptops that lack current patches or an active EDR agent to be placed automatically into a remediation VLAN when they connect to the wired network. Which solution should be implemented?",
    stem_es: "Una empresa quiere que los portátiles sin parches actuales o sin agente EDR activo se coloquen automáticamente en una VLAN de remediación al conectarse a la red cableada. ¿Qué solución debe implementarse?",
    choices: ["A load balancer with health checks", "Port security with sticky MAC addresses", "A forward proxy with URL filtering", "Network access control with posture assessment"],
    answer: 3,
    rationale: [
      "Los health checks de un balanceador evalúan servidores, no la postura de equipos de usuario.",
      "Port security limita MAC por puerto, pero no evalúa parches ni EDR.",
      "Un proxy filtra navegación web; no decide la VLAN del puerto.",
      "NAC combina 802.1X con evaluación de postura y puede asignar una VLAN de cuarentena a equipos no conformes."
    ],
    explanation: "Pista: *noncompliant* + *remediation/quarantine VLAN* = **NAC + posture assessment**."
  },
  {
    id: "net-23", type: "single", diff: 2, domain: D, ref: R + "#np-wan",
    stem: "A company needs to securely connect two branch offices over the Internet. Each office already has a firewall capable of terminating tunnels, and all traffic between the sites must be encrypted. Which solution BEST meets the requirement?",
    stem_es: "Una empresa necesita conectar de forma segura dos sucursales por Internet. Cada oficina ya tiene un firewall capaz de terminar túneles y todo el tráfico entre sedes debe ir cifrado. ¿Qué solución cumple MEJOR el requisito?",
    choices: ["A site-to-site IPsec VPN in tunnel mode", "A clientless TLS VPN portal for each user", "Split tunneling on every branch laptop", "A WPA3-Enterprise wireless bridge"],
    answer: 0,
    rationale: [
      "IPsec site-to-site en modo túnel cifra todo el tráfico entre las dos redes terminándolo en los firewalls.",
      "Un portal TLS clientless sirve a usuarios remotos individuales, no a enlazar redes completas.",
      "Split tunneling deja parte del tráfico fuera del túnel, contra el requisito de cifrarlo todo.",
      "WPA3-Enterprise protege acceso Wi-Fi local, no un enlace entre sucursales por Internet."
    ],
    explanation: "*Two sites* + *Internet* + *encrypted* = **site-to-site IPsec (tunnel mode)**. TLS VPN/clientless es para **remote access**."
  },
  {
    id: "net-24", type: "single", diff: 1, domain: D, ref: R + "#np-troubleshooting",
    stem: "A user can ping 203.0.113.10 and the default gateway successfully, but browsing to www.example.com fails with a name resolution error. Which tool should the technician use NEXT?",
    stem_es: "Un usuario hace ping con éxito a 203.0.113.10 y al gateway, pero al abrir www.example.com recibe un error de resolución de nombres. ¿Qué herramienta debe usar el técnico a continuación?",
    choices: ["tracert 203.0.113.10", "nslookup www.example.com", "arp -a", "netstat -ano"],
    answer: 1,
    rationale: [
      "El traceroute confirmaría la ruta, pero la conectividad L3 ya está demostrada.",
      "Con conectividad IP correcta y fallo solo por nombre, el sospechoso es el DNS: nslookup/dig prueba la resolución.",
      "arp -a muestra la tabla IP-MAC local; el problema no está en L2.",
      "netstat lista conexiones y puertos locales; no diagnostica la resolución de nombres."
    ],
    explanation: "Metodología: descarta capas. Ping por IP funciona → L1-L3 bien → el fallo está en **DNS** (`nslookup`/`dig`)."
  },
  {
    id: "net-25", type: "single", diff: 2, domain: D, ref: R + "#np-securityx",
    stem: "IP cameras on a flat office network are managed by an NVR on a server subnet. The security team wants to limit lateral movement if a camera is compromised while keeping recording working. Which design BEST achieves this?",
    stem_es: "Unas cámaras IP en una red de oficina plana se gestionan desde un NVR en la subred de servidores. El equipo de seguridad quiere limitar el movimiento lateral si una cámara se compromete sin romper la grabación. ¿Qué diseño lo logra MEJOR?",
    choices: ["Put the cameras on the user VLAN and enable PortFast", "Hide the camera SSID and filter by MAC address", "Use a camera-only VLAN with an ACL permitting only NVR ports", "Enable NAT overload so all cameras share one public address"],
    answer: 2,
    rationale: [
      "Dejarlas en la VLAN de usuarios mantiene el riesgo lateral; PortFast solo afecta a STP.",
      "Ocultar SSID y filtrar MAC son controles débiles y no segmentan.",
      "Una VLAN dedicada más una ACL/firewall L3 que solo permita los puertos del NVR limita el alcance de un equipo comprometido.",
      "NAT oculta direcciones hacia Internet, pero no limita el movimiento lateral interno."
    ],
    explanation: "Segmentación = **VLAN + control L3 (ACL/firewall) con default deny**. Una VLAN por sí sola no es un firewall."
  }
];
