# Semana 08 (parte A) — Red: troubleshooting de infraestructura (Network infrastructure)

> [!KEY] Qué vas a dominar
> Vas a aprender a diagnosticar como un ingeniero de red senior: leer el síntoma, elegir la herramienta que lo explica (`dig`, `openssl s_client`, `curl -v`, `traceroute`, los `show` del equipo, un log de IKE, una cabecera de correo) y aplicar la configuración que arregla la causa **sin abrir otro agujero**. El recorrido va de la capa 2 al correo y a TLS.
> **Objetivo CAS-005:** 3.3 (*Given a scenario, troubleshoot complex network infrastructure security issues*). La parte B (3.4 hardware, 3.5 sistemas especializados y legacy) está en [su propio módulo](teoria-hardware-ot.md).

:::toc

## 0. Fundamentos previos {#fundamentos}

Esta semana casi nunca se trata de aprender un protocolo nuevo, sino de ver por qué uno que ya conoces se comporta mal. Antes de empezar, comprueba que dominas las piezas de la tabla de abajo: cada fallo que vas a estudiar vive en una capa concreta y rompe una de esas piezas.

> [!TIP] Repaso exprés
> Si algo de esta sección te suena nuevo, repásalo en la Semana 00: [Network+ · IP, subnetting y NAT](../semana-00-nivelacion/teoria-network-plus.md#np-ip) · [Network+ · DNS, DHCP, NTP y syslog](../semana-00-nivelacion/teoria-network-plus.md#np-servicios) · [Network+ · wireless](../semana-00-nivelacion/teoria-network-plus.md#np-wireless) · [Network+ · troubleshooting](../semana-00-nivelacion/teoria-network-plus.md#np-troubleshooting).

Esta tabla te dice qué base necesitas para cada bloque de la semana y dónde repasarla. Si dudas en un tema, la última columna te lleva directo al sitio.

| Necesitas | En una línea | Repaso |
|---|---|---|
| Modelo OSI / TCP-IP | Cada fallo vive en una capa: enlace (VLAN, STP), red (rutas, ACL, MTU), transporte (puertos, estado), aplicación (DNS, TLS, SMTP) | Network+ |
| Firewalls, IDS/IPS, taps | Stateless vs stateful, inline vs out-of-band, fail-open/closed | [Semana 04 §2-§3](../semana-04-arch-resilient/teoria.md#firewall) |
| TLS y PKI | Handshake, cadena de confianza, revocación | [TLS](../semana-01-fundamentos/teoria-cripto-pki.md#tls) · [cadena](../semana-01-fundamentos/teoria-cripto-pki.md#cadena-de-confianza) · [revocación](../semana-01-fundamentos/teoria-cripto-pki.md#revocacion) |
| Tuning de alertas | Precision/recall, excepciones estrechas | [Semana 11 §5.1](../semana-11-ops-siem/teoria.md#fp-fn) |

Cuando una red falla, la tentación es tocar cosas hasta que funcione. El problema es que cada cambio improvisado puede tapar el síntoma y dejar la causa intacta o, peor, abrir un agujero nuevo. Por eso CompTIA propone un método fijo, que conviene tener en la cabeza durante toda la semana.

> [!STEPS] El método de troubleshooting de CompTIA
> 1. **Identify the problem:** reúne los síntomas y averigua **qué cambió** recientemente.
> 2. **Establish a theory:** formula la causa probable y recorre el modelo OSI de abajo arriba para no saltarte capas.
> 3. **Test the theory:** comprueba la hipótesis con algo barato y concreto (un `dig`, un `s_client`, un contador de la ACL).
> 4. **Plan of action:** decide el arreglo y prepara el *rollback*, es decir, cómo volver atrás si empeora.
> 5. **Implement or escalate:** aplica el plan, o pásalo a quien tenga autoridad si no te corresponde.
> 6. **Verify full functionality:** confirma que todo funciona, no solo lo que fallaba.
> 7. **Document:** deja por escrito la causa y el arreglo para que el próximo no empiece de cero.

> [!REMEMBER] Dos frases que ordenan la semana
> 1. **Pregunta primero qué cambió:** casi toda incidencia de red sigue a un cambio.
> 2. **La respuesta correcta arregla la causa sin degradar la seguridad.** Desactivar la validación del certificado, reabrir TLS 1.0 o poner un `permit any any` "temporal" son distractores: quitan el síntoma, pero dejan la red peor de lo que estaba.

## 1. Network misconfigurations {#misconfigurations}

### 1.1 Configuration drift {#config-drift}

Imagina que el equipo de red aprueba una configuración perfecta para el router de borde. Seis meses después, tres administradores han hecho "un ajuste rápido" cada uno, nadie lo apuntó, y el router ya no se parece a lo que se auditó. Nada está roto, pero nadie sabe exactamente qué hay dentro.

**La idea en una frase:** la **[[configuration drift|deriva de configuración]]** es la distancia creciente entre la configuración aprobada (**baseline** o **golden configuration**) y la que corre de verdad en el equipo.

> [!ANALOGY] El plano y las reformas sin permiso
> Piensa en un edificio donde cada vecino tira un tabique "solo esta vez". A los dos años, el plano oficial ya no coincide con lo que hay, y la salida de emergencia está tapiada sin que nadie lo decidiera. *Dónde se rompe:* un edificio no se reforma solo, pero un router sí puede derivar sin manos humanas: un script, una plantilla sin versionar o un firmware nuevo cambian valores por su cuenta.

En la práctica, la configuración de un equipo de red es un fichero de texto. La que está funcionando vive en la memoria del equipo (*running-config*) y la que sobrevive a un reinicio está guardada en su almacenamiento (*startup-config*). Detectar el drift consiste en comparar esos textos con una referencia.

> [!HOW] Cómo se detecta y se corrige
> 1. Define una **baseline** por rol de equipo (router de borde, switch de acceso…), alineada con los CIS Benchmarks o las STIG, y guárdala versionada en Git. Así tienes una referencia con historial.
> 2. Instala un **network configuration manager** (NCM, como Oxidized o RANCID). Este software se conecta a cada equipo, descarga su *running-config* a diario y también después de cada cambio que registre **AAA accounting** (el log de TACACS+ que dice quién ejecutó qué comando). Si la configuración no cuadra con la baseline ni con un ticket de cambio, salta una alerta en el SIEM.
> 3. Corrige por **change management**: el cambio se revierte o se aprueba formalmente. Si generas la configuración desde código (por ejemplo con Ansible), el drift se corrige solo en la siguiente ejecución. Ojo a la diferencia *running* ≠ *startup*: lo que no se guarda se pierde al reiniciar.

Mira cómo se ve un drift real. Un `diff` compara dos textos línea a línea y marca con `+` lo añadido y con `-` lo quitado.

> [!REAL] El diff que lo delata
> ```diff diff -u golden/edge-rtr01.cfg running/edge-rtr01.cfg
> --- golden/edge-rtr01.cfg
> +++ running/edge-rtr01.cfg
> @@ -41,3 +41,5 @@
>  ip access-list extended OUTSIDE-IN
> + permit ip any any
>   permit tcp any host 203.0.113.10 eq 443
> -logging host 10.10.5.20
> +snmp-server community public RO
> +ip http server
> ```
> Hay cuatro cambios sin ticket y ninguno rompe el servicio: abren todo el tráfico entrante, desconectan el envío de logs, activan SNMP con una comunidad pública y levantan un servidor web de administración. Solo los ve una comparación automática.

> [!EXAM] Cómo lo verás en inglés
> *"...no longer matches the approved **baseline**"* → **configuration drift**; *"...detect **unauthorized changes**"* → comparación automática + AAA accounting; *"What should the engineer do FIRST?"* → *review recent changes*. Colocaciones: *revert to the golden config*, *enforce a baseline*.

> [!TRAP] Distractores típicos
> "Reinicia el equipo": si el cambio está guardado, sigue ahí tras reiniciar. "Auditoría manual trimestral": llega tarde, porque el examen premia la comparación **automática y continua**.

### 1.2 Routing errors {#routing-errors}

Un usuario dice que la aplicación "funciona a ratos". Tras añadir un segundo enlace a otra sede, unas conexiones van bien y otras se cuelgan sin motivo aparente. Lo más probable es que no falle ninguna política, sino el camino que siguen los paquetes.

**La idea en una frase:** una ruta ausente o con el *next hop* equivocado, un bucle o una **[[asymmetric routing|ruta asimétrica]]** cortan la conectividad o, con firewalls stateful y uRPF, hacen que se descarte tráfico legítimo.

Un **router** decide por cada paquete a qué vecino (el *next hop*) se lo entrega, consultando su tabla de rutas. Para entender los fallos necesitas saber cómo elige cuando varias rutas encajan.

> [!HOW] Las reglas que deciden el camino
> 1. **Longest prefix match:** gana la ruta más específica. Entre `10.0.0.0/8` y `10.1.1.0/24`, un paquete hacia `10.1.1.5` va por la /24. Si dos rutas tienen el mismo prefijo, gana la de menor **administrative distance** (cuanto más baja, más confiable el origen: estática 1, OSPF 110) y, si aún hay empate, la menor métrica.
> 2. **Routing loop:** dos routers se pasan el paquete el uno al otro hasta que se agota su TTL. En `traceroute` ves los mismos saltos repetidos. Un **black hole** se ve distinto: asteriscos desde un salto en adelante, porque ahí el paquete desaparece.
> 3. **Asymmetric routing:** la ida pasa por el firewall A y la vuelta por el B. Como B no vio nacer la conexión, no tiene estado para ella y descarta el SYN-ACK de respuesta.

Esto último es lo que más se pregunta en el examen, porque parece un fallo de firewall y es de enrutamiento. Así lo dejan los logs.

> [!REAL] La firma de la asimetría en un Cisco ASA
> ```text
> %ASA-6-106015: Deny TCP (no connection) from 10.50.1.10/443 to 10.20.4.31/52844 flags SYN ACK on interface dc-link
> ```
> *No connection* junto a SYN ACK significa que el firewall no tiene estado para esa respuesta. El síntoma típico es "funciona a ratos" o "solo desde algunas sedes".

> [!WHY] ¿Por qué no basta con "permitir el tráfico"?
> Porque un firewall stateful no descarta por falta de regla, sino por falta de estado: el paquete llega a un equipo que nunca vio el SYN original. Abrir una regla no crea ese estado. La causa es de camino, no de política, y el arreglo es **devolver la simetría**: el mismo par de firewalls en ambos sentidos, un clúster con estado compartido, o ajustar métricas o PBR (*policy-based routing*). Si la asimetría es inevitable, usa **uRPF loose** en vez de *strict* (uRPF comprueba que la IP origen de un paquete sea alcanzable por alguna interfaz; en modo strict, por la misma por la que entró). Un *TCP state bypass* quita el síntoma, pero elimina el control.

> [!EXAM] Cómo lo verás en inglés
> *"...connections intermittently fail after a second link was added; **out-of-state** drops"* → **asymmetric routing**; *"...drop **spoofed source addresses**"* → **uRPF**. **Trampa:** abrir reglas no crea el estado.

### 1.3 Switching errors {#switching-errors}

Acabas de conectar un servidor a una VLAN nueva y no responde nadie. El cable está bien y la IP también. En la capa 2, casi siempre el culpable es uno de tres.

**La idea en una frase:** en capa 2 casi todo sale de tres errores: un puerto en la **VLAN** equivocada, un **trunk** que no transporta la VLAN (o con *native VLAN* distinta en cada extremo) y **bucles** de STP.

Una **VLAN** es una red lógica dentro de un switch: separa dominios de broadcast sin cables nuevos. Un **trunk** es el enlace entre switches que lleva varias VLAN a la vez; para distinguirlas inserta en cada trama Ethernet una etiqueta de 4 bytes (**802.1Q**) con el número de VLAN. La **native VLAN** es la única que viaja sin etiqueta por el trunk.

> [!ANALOGY] El montacargas entre edificios
> Imagina que cada VLAN es una planta y el **trunk** es el montacargas que une dos edificios, con las cajas etiquetadas por planta. Si la planta 30 no está en la lista del montacargas (*allowed VLANs*), sus cajas nunca llegan. Si dos pasillos forman un círculo, la gente da vueltas sin fin: eso es un **broadcast storm**. *Dónde se rompe:* las personas se cansan y paran; una trama Ethernet no tiene TTL, así que un bucle de capa 2 circula hasta saturar el switch.

Los switches te cuentan sus problemas en el log. Aprende a leer estas líneas, porque cada una apunta a un error distinto.

> [!REAL] Leer los síntomas
> ```text show interfaces trunk y logs del switch
> Port        Mode         Encapsulation  Status        Native vlan
> Gi1/0/48    on           802.1q         trunking      1
>
> Port        Vlans allowed on trunk
> Gi1/0/48    10,20
>
> %CDP-4-NATIVE_VLAN_MISMATCH: Native VLAN mismatch discovered on GigabitEthernet1/0/48 (1), with CORE-SW1 GigabitEthernet1/0/12 (999).
> %SW_MATM-4-MACFLAP_NOTIF: Host 0050.56a3.1b2c in vlan 20 is flapping between port Gi1/0/3 and port Gi1/0/7
> %SPANTREE-2-BLOCK_BPDUGUARD: Received BPDU on port GigabitEthernet1/0/7 with BPDU Guard enabled. Disabling port.
> ```
> Aquí ves cuatro cosas: la VLAN 30 no está en el trunk, la native VLAN es distinta en cada extremo (1 frente a 999), una MAC que "salta" entre dos puertos (señal de bucle) y **BPDU Guard** apagando el puerto de un switch intruso.

**STP** (*Spanning Tree Protocol*) evita los bucles apagando enlaces redundantes; los switches se hablan con mensajes llamados BPDU. El problema es que un switch ajeno conectado a un puerto de usuario podría alterar ese árbol. La configuración segura lo impide así.

> [!HOW] La configuración segura
> 1. **Puertos de acceso:** usa `switchport mode access`, `spanning-tree portfast` más **BPDU Guard** (el puerto pasa a *err-disabled*, apagado por error, si llega una BPDU) y **storm control**, que limita el broadcast.
> 2. **Trunks:** pon `switchport nonegotiate` para que el trunk no se negocie automáticamente (DTP), permite solo las VLAN **mínimas** y deja una **native VLAN** sin uso e igual en ambos extremos. Eso cierra el **VLAN hopping**, el truco de saltar a otra VLAN abusando de las etiquetas.
> 3. **STP:** fija la prioridad en el core, activa **Root Guard** hacia el acceso y **Loop Guard**, y apaga los puertos sin uso.

> [!TRAP] El error que más caídas provoca
> `switchport trunk allowed vlan 30` **sustituye** la lista entera, así que se caen la 10 y la 20. Para añadir una VLAN sin perder las demás, escribe `switchport trunk allowed vlan add 30`.

> [!QUIZ] Un usuario conecta un switch con STP activo y su puerto pasa a *err-disabled*. ¿Qué pasó y es bueno?
> **BPDU Guard** recibió una BPDU en un puerto PortFast. Es justo lo deseado: evita bucles y que un equipo ajeno altere STP. Tras retirar el switch, recupera el puerto con `shutdown`/`no shutdown` o con `errdisable recovery`.

### 1.4 Insecure routing {#insecure-routing}

¿Qué pasa si un router desconocido te dice "yo llego a `203.0.113.0/24`, mándame el tráfico" y tus routers le creen? Eso es justo lo que ocurre cuando el protocolo de enrutamiento no autentica a nadie. Los routers confían por defecto en lo que les cuentan sus vecinos.

**La idea en una frase:** un protocolo de enrutamiento sin autenticación acepta rutas de cualquiera que lo hable; se protege **autenticando vecinos**, **filtrando lo que aceptas** y **validando el origen con RPKI**.

> [!ANALOGY] Las señales de tráfico
> Si cualquiera puede colgar un cartel de "Aeropuerto → por aquí", desvía el tráfico a donde quiera. Autenticar vecinos equivale a exigir que solo el ayuntamiento ponga señales; **RPKI** es el registro firmado de quién es dueño de cada calle. *Dónde se rompe:* RPKI valida quién **origina** la ruta, no cada tramo del camino.

Los protocolos de enrutamiento interior (OSPF, EIGRP, IS-IS) se protegen con claves compartidas entre vecinos. BGP, el protocolo entre redes de Internet, necesita además defensas contra anuncios falsos, y para eso nació RPKI (*Resource Public Key Infrastructure*), que usa certificados para demostrar quién puede anunciar qué prefijo.

> [!HOW] Controles por protocolo
> 1. **OSPF, EIGRP, IS-IS:** configura una *key chain* con HMAC-SHA (RFC 5709 en OSPFv2; MD5 es heredado), de modo que cada mensaje lleve una firma que solo un vecino con la clave puede generar. Marca además **passive-interface** en los puertos donde no hay routers, para que ni siquiera intenten formar vecindad.
> 2. **BGP:** protege la sesión con **TCP-AO** (RFC 5925) y **GTSM**/TTL security (RFC 5082, que descarta paquetes que no vengan de un vecino a un salto). Añade filtros de prefijos y **maximum-prefix**, que corta la sesión si el vecino anuncia más rutas de las esperadas.
> 3. **RPKI:** el titular de un bloque firma una **ROA** (*Route Origin Authorization*): "AS 64500 puede originar 203.0.113.0/24, máximo /24". Un validador descarga esas ROA y se las entrega al router (protocolo RTR). El router marca cada ruta recibida como **Valid**, **Invalid** o **NotFound** (**route origin validation**, RFC 6811) y **descarta las Invalid**.

La configuración de abajo junta las dos defensas en un solo equipo: autenticación de OSPF y un BGP que rechaza rutas RPKI inválidas.

> [!REAL] OSPF autenticado y BGP que descarta rutas RPKI inválidas (Cisco IOS)
> ```text
> key chain OSPF-KEYS
>  key 1
>   key-string <secreto-largo>
>   cryptographic-algorithm hmac-sha-256
> interface GigabitEthernet0/1
>  ip ospf authentication key-chain OSPF-KEYS
> router ospf 1
>  passive-interface default
>  no passive-interface GigabitEthernet0/1
> !
> route-map PEER-IN deny 10
>  match rpki invalid
> route-map PEER-IN permit 20
> router bgp 64500
>  ! + sesión RTR con el validador RPKI (bgp rpki server ...)
>  neighbor 198.51.100.1 ttl-security hops 1
>  neighbor 198.51.100.1 maximum-prefix 500 80
>  neighbor 198.51.100.1 route-map PEER-IN in
> ```

> [!EXAM] Cómo lo verás en inglés
> *"...an unauthorized router formed an OSPF **adjacency**"* → **routing protocol authentication** + passive interfaces. *"...another network **announced our prefix**"* (**BGP hijacking**) → **ROAs + route origin validation**. Colocaciones: *sign a ROA*, *drop RPKI-invalid routes*.

> [!TRAP] Distractores típicos
> "IPsec evita el secuestro BGP": protege el contenido, no el camino. "RPKI evita cualquier manipulación": solo valida el **origen**, y un camino falsificado exige BGPsec/ASPA y filtros.

### 1.5 VPN/tunnel errors {#vpn-errors}

Una sede nueva dice que "el túnel está arriba" pero nadie llega a los servidores. O al revés: el túnel no sube y el log solo dice "failed". Para no adivinar, necesitas saber en qué etapa se quedó, porque un túnel IPsec se construye por pasos y cada uno falla por razones distintas.

**La idea en una frase:** un túnel IPsec se levanta por etapas (IKE_SA_INIT, IKE_AUTH, ESP) y cada una falla por motivos propios: si sabes en cuál se quedó, sabes qué mirar.

> [!ANALOGY] Dos embajadas abren un canal
> Primero acuerdan cómo hablar en privado (**IKE_SA_INIT**), después se identifican y fijan de qué hablarán (**IKE_AUTH**) y por último se envían valijas selladas (**ESP**). *Dónde se rompe:* entre dos embajadas no hay un portero que reescriba los sobres; en IPsec sí puede haberlo (un dispositivo con NAT), y por eso existe NAT-T.

Ahora la realidad. **IPsec** es un conjunto de protocolos que cifra paquetes IP entre dos extremos. **IKEv2** (*Internet Key Exchange*, RFC 7296) es la parte que negocia las claves, y **ESP** (*Encapsulating Security Payload*) es la que transporta los datos ya cifrados. Cada paquete de IKE viaja por UDP, así que lo que ves en un log es el intercambio de estos mensajes.

> [!HOW] Qué viaja en cada intercambio de IKEv2 (RFC 7296)
> 1. **IKE_SA_INIT** (UDP 500, en claro): cada extremo manda sus propuestas (cifrado, integridad, PRF y grupo Diffie-Hellman), su valor **KE** (*key exchange*), unos *nonces* y la **NAT detection**, con la que cada extremo averigua si hay NAT en medio. Fallos típicos: `NO_PROPOSAL_CHOSEN` (no hay propuesta común) o `INVALID_KE_PAYLOAD` (el grupo DH no coincide).
> 2. **IKE_AUTH** (ya cifrado; en **UDP 4500** si hay NAT): se intercambian identidades, la **AUTH** (prueba con PSK o certificado) y la primera **Child SA** con sus **traffic selectors**, que son las subredes que el túnel protegerá. Fallos típicos: `AUTHENTICATION_FAILED` (PSK distinta, certificado caducado o no confiable, identidad errónea) y `TS_UNACCEPTABLE` (las subredes de un extremo no son el espejo de las del otro: la IKE SA queda arriba **sin tráfico**).
> 3. **ESP** (protocolo IP 50, o UDP 4500 con **NAT-T**): aquí viaja el tráfico real. Si un firewall lo bloquea, el túnel figura *up* y no pasa nada. **CREATE_CHILD_SA** hace los *rekeys* (renovar claves) y **DPD** (*Dead Peer Detection*) detecta peers caídos.
> 4. En IKEv1 el reparto es otro: **Phase 1** (*Main/Aggressive Mode*) equivale a IKE_SA_INIT + IKE_AUTH, y **Phase 2** (*Quick Mode*) a la Child SA.

![IKEv2 + IPsec: los intercambios, qué se negocia en cada uno y el error que delata dónde se quedó el túnel](../shared/img/w08-ike-fases.svg)

Tres logs de strongSwan, uno por cada fallo típico, y los contadores de un Cisco para el caso del túnel "arriba" sin tráfico. Lee los comentarios de la derecha: dicen qué conclusión sacar.

> [!REAL] Tres logs, tres causas (strongSwan), y unos contadores (Cisco)
> ```text
> [CFG] received proposals: IKE:AES_CBC_256/HMAC_SHA2_256_128/PRF_HMAC_SHA2_256/MODP_1024
> [CFG] configured proposals: IKE:AES_GCM_16_256/PRF_HMAC_SHA2_384/ECP_384
> [IKE] received proposals unacceptable          <- 1) el peer aún ofrece DH grupo 2
>
> [IKE] tried 1 shared key for 'hq.example.com' - 'branch12.example.com', but MAC mismatched
> [ENC] generating IKE_AUTH response 1 [ N(AUTH_FAILED) ]      <- 2) PSK distinta
>
> [IKE] received TS_UNACCEPTABLE notify, no CHILD_SA built     <- 3) subredes no espejo
> ```
> ```text show crypto ipsec sa (extracto)
>     #pkts encaps: 18342, #pkts encrypt: 18342, #pkts digest: 18342
>     #pkts decaps: 0, #pkts decrypt: 0, #pkts verify: 0
> ```
> En el caso 1, actualiza el peer y **no** rebajes el concentrador. En los contadores, el equipo envía pero no recibe nada: o está filtrado ESP o UDP 4500, o el otro extremo no tiene ruta de vuelta.

**MTU y MSS.** Al cifrar, el túnel añade unos 50-80 bytes (IP nueva, ESP, IV, relleno, ICV y UDP con NAT-T). Un paquete de 1500 bytes con el bit DF (*Don't Fragment*) que ya no cabe provoca que el router responda un ICMP *Fragmentation Needed* (tipo 3, código 4). Si un firewall filtra ese ICMP, **PMTUD** (*Path MTU Discovery*, el mecanismo que averigua el tamaño máximo del camino) se rompe. El resultado es desconcertante: el ping y SSH funcionan porque son paquetes pequeños, pero las transferencias grandes y los handshakes TLS con certificados grandes se cuelgan.

> [!REAL] Diagnóstico y arreglo del agujero negro de MTU
> ```text
> C:\> ping -f -l 1472 10.50.1.10      ->  Request timed out.
> C:\> ping -f -l 1400 10.50.1.10      ->  Reply from 10.50.1.10: bytes=1400
> $ ping -M do -s 1400 10.50.1.10      (Linux: -M do = DF, -s = carga ICMP)
>
> interface Tunnel10
>  ip mtu 1400
>  ip tcp adjust-mss 1360               ! MSS = MTU - 40 (cabeceras IP + TCP)
> ```
> El ping con DF y 1472 bytes de carga no pasa; con 1400 sí, así que el camino tiene una MTU menor que 1500. **MSS clamping** reescribe el MSS de los SYN para que los extremos nunca generen segmentos que no quepan. Además, permite el ICMP tipo 3 código 4.

> [!EXAM] Cómo lo verás en inglés
> *"Phase 1 completes but **phase 2** fails"* → propuesta ESP o **traffic selectors** (*proxy IDs*); *"...only the site **behind a NAT** device fails"* → **NAT-T** (UDP 4500); *"...**large transfers hang**"* → **MTU/MSS**.

> [!TRAP] Distractores típicos
> "Habilita *aggressive mode* o DH grupo 2": rebajas el concentrador para todos. "Abre ESP" cuando hay NAT: con NAT-T, ESP viaja dentro de UDP 4500.

> [!QUIZ] La IKE SA está *READY*, pero no hay Child SA y el log dice `TS_UNACCEPTABLE`. ¿Qué cambias?
> Los **traffic selectors**: las subredes de un extremo deben ser el espejo de las del otro. La autenticación ya funcionó, así que no toques la PSK.

## 2. Network ACL issues {#acl}

Un administrador añade una regla para bloquear a un equipo concreto, y el equipo sigue entrando. Revisa la regla veinte veces: está bien escrita. El fallo no está en lo que dice, sino en dónde está.

**La idea en una frase:** una ACL se evalúa **de arriba abajo**, gana la **primera coincidencia** y lo que no coincide cae en el **implicit deny**; casi todos sus fallos son de **orden**, **dirección** o **estado**.

Una **ACL** (*access control list*) es una lista de reglas permit/deny que un router, un switch o un firewall aplica a cada paquete en una interfaz. Es un fichero de configuración sin inteligencia: compara campos (IP, puerto, protocolo) con la lista y obedece.

> [!ANALOGY] El portero con una lista
> El portero obedece la **primera** línea que encaja contigo. Si la línea 1 dice "pasa todo IT" y la 3 dice "no pase Juan (de IT)", Juan entra siempre, porque la 1 le sirve antes de llegar a la 3: la regla 3 está **[[shadowed|sombreada]]**. Al final hay una línea invisible: "los demás, no". *Dónde se rompe:* un portero real preguntaría o se daría cuenta del conflicto; la ACL nunca interpreta.

> [!HOW] Cómo se evalúa y qué mirar
> 1. Solo cuenta la ACL de **esa interfaz y esa dirección** (`in`/`out`). Una regla perfecta en la interfaz equivocada no hace nada.
> 2. Se recorre por **número de secuencia**: la primera coincidencia decide y **se acaba**. Si ninguna coincide, aplica el **implicit deny**, que además no cuenta aciertos.
> 3. **Stateless:** una ACL de router o una **NACL** de AWS no recuerdan conexiones. La respuesta (de 443 a un puerto efímero del cliente) necesita su **propia** regla de vuelta. Un *security group* o un firewall stateful la permiten solos.
> 4. Usa los **contadores** (`show access-lists`): una regla con 0 coincidencias está sombreada, mal ubicada o es sobrante.

![Evaluación de una ACL: de arriba abajo, primera coincidencia, regla sombreada e implicit deny; y el tráfico de retorno en una ACL stateless](../shared/img/w08-acl-evaluacion.svg)

> [!REAL] Una regla sombreada, vista en los contadores
> ```text show access-lists ADMIN-TO-SERVERS
> Extended IP access list ADMIN-TO-SERVERS
>     10 permit tcp 10.20.9.0 0.0.0.255 10.50.0.0 0.0.255.255 eq 22 (4182 matches)
>     20 permit tcp 10.20.9.0 0.0.0.255 10.50.0.0 0.0.255.255 eq 3389 (1290 matches)
>     30 deny tcp host 10.20.9.50 10.50.0.0 0.0.255.255 eq 22 log
>     40 deny ip any any log (77 matches)
>
> ip access-list extended ADMIN-TO-SERVERS          ! arreglo
>  5 deny tcp host 10.20.9.50 10.50.0.0 0.0.255.255 eq 22 log
>  no 30
> ```
> La línea 30 no muestra contador: `10.20.9.50` ya encaja en la 10, que es más amplia y va antes. El arreglo mete el deny en la posición 5 y borra la 30. Con una **NACL** pasa algo parecido: si la salida solo permite TCP 443, las respuestas al puerto efímero (1024-65535) mueren en la regla `*` *deny*.

> [!EXAM] Cómo lo verás en inglés
> *"A deny rule shows **zero hits**"* → **rule shadowing**; *"...inbound is allowed but clients **time out**; **stateless** ACL"* → **return traffic** (*ephemeral ports*). Colocaciones: *resequence the ACL*, *apply the ACL inbound*.

> [!TRAP] Distractores típicos
> Añadir la regla **al final**: queda detrás del permiso amplio y nunca se evalúa. Y fiarse de `established` para el retorno: solo mira las banderas ACK/RST, no el estado real ([semana 04](../semana-04-arch-resilient/teoria.md#firewall)).

> [!QUIZ] Alguien metió `permit ip any any` en la posición 5 "por una urgencia". ¿Cómo lo detectas sin leer cada ACL?
> **Comparando con la baseline** (§1.1) y con los contadores: la regla 5 acapara las coincidencias y las de debajo dejan de crecer.

## 3. IPS/IDS issues {#ids-ips}

Un sensor que no suena nunca puede significar dos cosas muy distintas: que no pasa nada o que no está viendo nada. Y uno que suena sin parar acaba ignorado. Esta sección explica por qué un sensor bueno **no detecta** o **detecta de más**.

Base: [semana 04 §3](../semana-04-arch-resilient/teoria.md#ids-ips). Un **IDS** (*Intrusion Detection System*) solo avisa; un **IPS** (*Intrusion Prevention System*) además bloquea, y por eso va en línea con el tráfico.

> [!ANALOGY] El perro detector del aeropuerto
> Un perro bien entrenado (**reglas**) y bien situado (**placement**) encuentra la droga. Sin el olor nuevo en su entrenamiento (**lack of rules**) no la nota; mal entrenado, ladra al champú (**false positive**); en la puerta equivocada, calla ante lo que sí pasa (**false negative**); y no huele una maleta sellada (**tráfico cifrado**). *Dónde se rompe:* al perro no se le "suprime" un olor para un pasajero concreto, y al IDS sí.

> [!HOW] Los cuatro problemas y su arreglo
> 1. **Rule misconfigurations:** `HOME_NET` sin la subred nueva (las reglas `$EXTERNAL_NET -> $HOME_NET` no coinciden), `HTTP_PORTS` incompleto o `alert` donde tocaba `drop`. Prueba la configuración con `suricata -T`.
> 2. **Lack of rules:** las firmas están sin actualizar (`suricata-update`) o hay protocolos sin cobertura (OT, DNS). Añade **NDR** (*network detection and response*) y reglas locales.
> 3. **False positives / false negatives:** un falso positivo en un IPS es una **caída de servicio**, porque bloquea tráfico legítimo. Afina con **suppression** estrecha (una firma, un origen) o con **threshold**, nunca desactivando una categoría entera. Un IPS nuevo debería empezar en modo detección.
> 4. **Placement:** el sensor debe ver **ambos sentidos** del tráfico, estar **tras** la terminación TLS para ver contenido, **antes** del NAT para ver la IP interna, y no colgar de un SPAN saturado.

Un ejemplo de afinado correcto: una excepción con dueño, ticket y fecha de revisión, y una variable corregida tras migrar servidores.

> [!REAL] Suprimir solo lo esperado y corregir una variable (Suricata)
> ```text threshold.config
> # Escáner autorizado: CHG-4471, dueño VulnMgmt, revisar 2027-03-31
> suppress gen_id 1, sig_id 1000231, track by_src, ip 10.20.8.15
> # Una alerta por origen y minuto para una firma ruidosa pero útil
> threshold gen_id 1, sig_id 1000417, type limit, track by_src, count 1, seconds 60
> ```
> ```yaml suricata.yaml (tras migrar servidores a la VPC 172.20.0.0/16)
> vars:
>   address-groups:
>     HOME_NET: "[10.0.0.0/16,172.20.0.0/16]"
> ```
> La firma suprimida sigue activa para cualquier otro origen.

> [!EXAM] Cómo lo verás en inglés
> *"...the vulnerability scanner triggers thousands of alerts"* → **suppress** ese origen; *"...no alerts for the new subnet"* → **rule variables** o **placement**; *"...cannot inspect HTTPS"* → **TLS inspection** o metadatos (SNI, JA3/JA4) + **EDR**.

> [!TRAP] Distractores típicos
> "IPS en fail-open" contra falsos positivos: cambia la reacción ante fallos del equipo, no la precisión. "Subir el umbral de severidad global": cambia falsos positivos por falsos negativos en todas las firmas.

> [!QUIZ] El sensor cuelga de un SPAN del core y, tras activar un segundo ISP, las alertas HTTP caen casi a cero. ¿Hipótesis?
> **Asimetría**: la vuelta ya no pasa por ese core y las firmas con `flow:established` no coinciden. Arreglo: taps en ambos caminos o un *packet broker*.

## 4. Observability {#observability}

Cuando sospechas que un equipo está filtrando datos, necesitas poder preguntarle a la red "¿con quién habló y cuánto envió?" sin haberlo previsto de antemano. Eso es lo que separa una red observable de una que solo "tiene logs".

**La idea en una frase:** **observability** es poder responder preguntas nuevas sobre la red con lo que exporta: **flujos** (quién habló con quién y cuánto), **paquetes** (qué se dijeron) y **telemetría** (cómo está cada equipo).

Esta tabla te ayuda a elegir la fuente adecuada según la pregunta: si necesitas saber *qué* se envió, solo sirve la captura; si necesitas saber *quién* y *cuánto* durante meses, sirven los flujos.

| Fuente | Qué da | Qué no da | Úsala para |
|---|---|---|---|
| **NetFlow v9 / IPFIX** (RFC 7011), **sFlow**, *VPC flow logs* | 5-tuple, bytes, paquetes, tiempos, flags | Contenido | Exfiltración, *beaconing*, DDoS, baselines |
| **Packet capture** (tcpdump, Wireshark) | Todo, hasta el payload si no va cifrado | Escala | Forense, handshakes, IKE, DNS |
| **Telemetry**: gNMI (*streaming*), **SNMPv3** *authPriv*, syslog sobre TLS | CPU, memoria, tablas de estado, errores | Contexto de usuario | Ver el agotamiento antes que el usuario |

El **5-tuple** es el conjunto de cinco datos que identifica una conversación: IP origen, IP destino, puerto origen, puerto destino y protocolo. Un flujo es, en esencia, una fila que resume esa conversación con sus contadores; no guarda el contenido, y por eso es barato de almacenar durante meses.

> [!REAL] Un flujo y una captura acotada
> ```text
> 2 111122223333 eni-0a1b2c3d 10.0.1.25 198.51.100.77 49152 443 6 6800 9421337 1796112000 1796112060 ACCEPT OK
> $ sudo tcpdump -ni eth0 -w ike.pcap 'host 198.51.100.20 and (udp port 500 or udp port 4500 or ip proto 50)'
> ```
> La primera línea es un registro de VPC Flow Logs: 9,4 MB hacia una IP externa en un minuto. La captura guarda en un fichero `.pcap` solo el tráfico IKE/IPsec de un peer, para no llenar el disco.

> [!EXAM] Pistas
> *"...every host that contacted the C2 IP **in the last 90 days**, at low cost"* → **flow data**; *"...**exactly what was sent**"* → **packet capture**; *"...router CPU in real time"* → **streaming telemetry**. **Trampa:** SNMPv2c con comunidad `public`.

## 5. DNS security {#dns}

### 5.1 Resolución recursiva paso a paso {#dns-recursiva}

Escribes `www.example.com` en el navegador. Tu equipo no sabe dónde está ese servidor, y no hay una lista central con todos los nombres de Internet. Para entender cómo se ataca y se defiende DNS, hay que ver el camino que recorre esa pregunta.

**La idea en una frase:** tu equipo (*stub resolver*) pregunta a un **recursive resolver**, que recorre la jerarquía (raíz → TLD → **authoritative**) y guarda la respuesta en **caché** durante el TTL; cada control DNS actúa en un punto de ese camino.

> [!HOW] El viaje de una consulta
> 1. El stub (el cliente DNS mínimo de tu sistema operativo) pide "A de `www.example.com`" a su resolver, por el puerto 53 o por DoT/DoH. Si el resolver ya la tiene en caché, responde al instante.
> 2. Si no, pregunta a un **root server**, que no conoce la respuesta pero da una **referral**: "los servidores de `.com` son estos" (y su DS, que se explica en §5.2). Después pregunta a los de `.com`, que responden con otra referral hacia los NS de `example.com`.
> 3. El servidor **authoritative** de `example.com` da la respuesta definitiva (con RRSIG si la zona está firmada). El resolver la valida, la guarda en caché el tiempo que indica el TTL y se la entrega al cliente.

![Resolución recursiva: el resolver pregunta a raíz, TLD y authoritative; dónde actúan DNSSEC, RPZ/sinkhole, DoH/DoT y la restricción de zone transfers](../shared/img/w08-dns-recursiva.svg)

La herramienta `dig +trace` te deja ver ese recorrido de una vez. Cada bloque que ves es una referral hacia el siguiente nivel.

> [!REAL] Verlo con `dig +trace` (abreviado; direcciones de documentación)
> ```text
> $ dig +trace www.example.com
> .                  518400  IN  NS  a.root-servers.net.
> ;; Received 525 bytes from 10.10.5.53#53(10.10.5.53) in 2 ms
> com.               172800  IN  NS  a.gtld-servers.net.
> ;; Received 1170 bytes from 198.41.0.4#53(a.root-servers.net) in 18 ms
> example.com.       172800  IN  NS  ns1.example.com.
> ;; Received 760 bytes from 192.5.6.30#53(a.gtld-servers.net) in 25 ms
> www.example.com.     3600  IN  A   203.0.113.80
> ;; Received 92 bytes from 198.51.100.53#53(ns1.example.com) in 31 ms
> ```

> [!NOTE] DNS poisoning, en una frase
> En el **DNS cache poisoning**, un resolver guarda una respuesta falsificada y la sirve a todos sus clientes. Se previene **validando DNSSEC en el resolver**, usando puerto e ID aleatorios (con el software al día), sin resolvers abiertos y con la recursión limitada a tus propios clientes.

### 5.2 DNSSEC {#dnssec}

El problema de DNS clásico es que nadie firma nada: si una respuesta falsa llega primero, el resolver se la cree. **DNSSEC** añade firmas criptográficas a las respuestas para que se pueda comprobar que son auténticas.

**La idea en una frase:** **DNSSEC** (RFC 4033-4035) firma los datos DNS para que un resolver que valida compruebe que la respuesta viene de la zona correcta y no se alteró. No cifra nada.

> [!ANALOGY] La cadena de notarios
> Imagina que cada zona sella sus documentos (**RRSIG**) con su propio sello (**DNSKEY**). El notario superior (la zona padre) publica y sella la huella del sello del hijo (**DS**). Así subes de notario en notario hasta el mayor (la raíz), cuyo sello traes de casa (**trust anchor**). *Dónde se rompe:* un notario guarda secretos; DNSSEC no da ninguna confidencialidad, solo prueba de autenticidad.

En concreto, todo esto son registros DNS más, almacenados en el fichero de zona del servidor y pedibles con `dig`. Los cuatro puntos siguientes explican qué guarda cada uno y cómo se enlazan.

> [!HOW] Los registros y la validación
> 1. **DNSKEY:** contiene las claves públicas de la zona. La **ZSK** (*zone-signing key*, flags 256) firma los registros y la **KSK** (*key-signing key*, flags 257) firma el conjunto DNSKEY.
> 2. **RRSIG:** es la firma de cada conjunto de registros, con **fecha de inicio y de expiración**. **NSEC/NSEC3** prueban que un nombre **no existe**, para que no se pueda falsificar un "no existe".
> 3. **DS** (*Delegation Signer*), publicado en la zona **padre**: guarda el hash de la KSK del hijo y está firmado por el padre. Es el eslabón que enlaza una zona con la de arriba.
> 4. El resolver valida la cadena hasta la KSK de la raíz, el **trust anchor** (RFC 5011 explica cómo se actualiza). Si todo cuadra, marca la respuesta con el flag **AD** (*authenticated data*); si algo falla, devuelve **SERVFAIL**.

![DNSSEC chain of trust: RRSIG, DNSKEY (ZSK y KSK) y DS enlazan cada zona con su padre hasta el trust anchor de la raíz](../shared/img/w08-dnssec-cadena.svg)

Un caso muy frecuente: la zona estaba firmada y nadie renovó las firmas. Compara las dos consultas, con y sin validación, porque ese contraste es lo que delata el problema.

> [!REAL] Un fallo clásico: firmas caducadas
> ```text
> $ dig +dnssec www.example.com @10.10.5.53
> ;; ->>HEADER<<- opcode: QUERY, status: SERVFAIL, id: 41321
> ;; flags: qr rd ra; QUERY: 1, ANSWER: 0, AUTHORITY: 0, ADDITIONAL: 1
> ; EDE: 7 (Signature Expired)
>
> $ dig +dnssec +cd www.example.com @10.10.5.53       # cd = checking disabled
> ;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 5170
> ;; flags: qr rd ra cd; QUERY: 1, ANSWER: 2, AUTHORITY: 0, ADDITIONAL: 1
> www.example.com.  3600 IN A      203.0.113.80
> www.example.com.  3600 IN RRSIG  A 13 3 3600 20261125000000 20261111000000 34505 example.com. kX9c...
> ```
> Con `+cd` el dato llega: **el registro existe y falla la validación**. La RRSIG expiró el 25-11-2026 (el primer sello es la fecha de expiración) porque se detuvo la re-firma automática. Otras causas posibles son un **DS del padre que no coincide** con la KSK y el **reloj** del resolver desajustado.

> [!WHY] ¿Qué protege y qué no?
> DNSSEC protege la **integridad y el origen** de los datos DNS hasta el resolver que valida. No da **confidencialidad** (eso lo hacen DoT/DoH), no frena un **DDoS** (las respuestas firmadas son más grandes y amplifican más) y no cubre el tramo stub → resolver si el cliente no valida por su cuenta.

> [!EXAM] Cómo lo verás en inglés
> *"...responses are **authentic** and not **tampered** with"* → **DNSSEC**; *"...queries stay **private**"* → **DoT/DoH**; *"...only **validating** resolvers return SERVFAIL"* → **expired RRSIG** o **DS mismatch**. Colocaciones: *sign the zone*, *roll the KSK*.

> [!TRAP] Distractores típicos
> "DNSSEC cifra las consultas": las firma, no las cifra. "Desactiva la validación en el resolver": deja sin protección a toda la empresa; como mucho, aplica un *negative trust anchor* temporal solo para esa zona.

> [!QUIZ] Migráis la zona firmada a otro proveedor DNS y al día siguiente "media Internet" no os resuelve. ¿Qué olvidasteis?
> Actualizar el **DS** en el registrador: los resolvers que validan ven un DS que no corresponde a la nueva KSK (SERVFAIL); los que no validan siguen resolviendo.

### 5.3 Sinkholing {#sinkholing}

Un equipo infectado necesita llamar a su servidor de control (C2) para recibir órdenes, y casi siempre lo hace por nombre de dominio. Si tu resolver miente a propósito sobre esos dominios, el malware se queda ciego y, de paso, te señala quién está infectado.

**La idea en una frase:** un **[[DNS sinkhole|sumidero DNS]]** hace que tu resolver conteste a dominios maliciosos conocidos con una IP tuya (o NXDOMAIN): el malware no llega a su C2 y los equipos que tocan el sumidero **delatan su infección**.

> [!HOW] Cómo se monta
> 1. Carga *threat intelligence* (listas de dominios maliciosos) en una **response policy zone (RPZ)** del resolver interno. Una RPZ es una zona DNS especial cuyos registros dicen "ante este nombre, contesta esto otro".
> 2. Elige la acción: `CNAME .` devuelve NXDOMAIN (el dominio "no existe"); un registro `A` devuelve la IP del sinkhole, que registra cada conexión que recibe; `CNAME rpz-passthru.` crea una excepción.
> 3. Obliga a usar tu resolver (bloquea el DNS saliente salvo desde él) y correlaciona en el SIEM la consulta con la conexión al sinkhole.

> [!REAL] RPZ en BIND
> ```text
> // named.conf
> options { response-policy { zone "rpz.corp"; }; };
> // zona rpz.corp
> c2-update.example.net     CNAME .            ; NXDOMAIN
> *.c2-update.example.net   CNAME .
> beacon.example.org        A     10.99.99.10  ; IP del sinkhole, con logging
> ```

> [!EXAM] Pistas
> *"...identify infected hosts **and** block C2 lookups"* → **sinkhole/RPZ**. **Trampa:** no sirve si el equipo usa otro resolver (DoH) o si el malware usa IPs fijas; añade *egress filtering* (filtrar el tráfico saliente).

### 5.4 Zone transfers {#zone-transfers}

Un servidor DNS secundario necesita una copia de la zona del primario para seguir respondiendo si este cae. El mecanismo que la copia es útil y, si se deja abierto, regala a un atacante el mapa completo de tu red.

**La idea en una frase:** una **zone transfer** (**AXFR** completa o **IXFR** incremental, por TCP 53) copia la zona del primario a los secundarios; abierta a cualquiera, regala el inventario de nombres y direcciones.

> [!REAL] El hallazgo y la configuración que lo cierra
> ```text
> $ dig @ns1.example.com example.com AXFR          # desde un host NO autorizado
> example.com.          3600 IN SOA ns1.example.com. hostmaster.example.com. 2026112801 3600 900 1209600 300
> vpn-gw01.example.com. 3600 IN A   203.0.113.20
> jira-old.example.com. 3600 IN A   203.0.113.45
> ...
> ;; XFR size: 214 records (messages 1, bytes 6120)
> ```
> ```text named.conf (primario)
> key "xfer-ns2" { algorithm hmac-sha256; secret "<base64 generado con tsig-keygen>"; };
> zone "example.com" {
>     type primary;
>     file "db.example.com";
>     allow-transfer { key "xfer-ns2"; };    // solo quien firme con TSIG
>     also-notify { 198.51.100.54; };
> };
> // en los secundarios: allow-transfer { none; };
> // verificación desde el host no autorizado: "; Transfer failed."
> ```
> Un host no autorizado descargó 214 registros, entre ellos un VPN y un Jira viejo. La segunda configuración lo cierra: solo quien firme con la clave **TSIG** (una firma HMAC compartida entre los dos servidores) puede pedir la zona. En Windows DNS, la opción equivalente es *Only to servers listed on the Name Servers tab*.

> [!EXAM] Pistas
> *"...an external host was able to **enumerate** all DNS records"* → **restrict zone transfers** (secundarios + **TSIG**, RFC 8945). **Trampas:** "bloquear TCP 53" rompe la resolución (TCP 53 también lleva respuestas grandes) y "firmar con DNSSEC" no oculta nada.

### 5.5 DoH, DoT y la visibilidad {#doh-dot}

DNS clásico viaja en claro, y cifrarlo suena a mejora pura. El matiz es que, si el navegador de un empleado cifra sus consultas hacia un resolver público, tu sinkhole, tus políticas y tus logs dejan de ver nada.

**La idea en una frase:** **DoT** (*DNS over TLS*, TCP 853, RFC 7858) y **DoH** (*DNS over HTTPS*, 443, RFC 8484) cifran el tramo stub → resolver; protegen la privacidad, pero si navegadores o malware los usan contra resolvers públicos, **pierdes el sinkhole, las políticas y los logs DNS**.

> [!HOW] Recuperar el control sin renunciar al cifrado
> 1. Ofrece tú el cifrado: monta resolvers internos con DoT/DoH, de modo que los equipos cifren pero hacia ti.
> 2. Aplica política en los equipos gestionados (la directiva `DnsOverHttpsMode` de Chrome y Edge en Windows). Firefox desactiva su DoH por defecto si tu resolver devuelve NXDOMAIN para el dominio canario `use-application-dns.net`.
> 3. Bloquea el 853 saliente y los endpoints DoH públicos conocidos; para lo que escape, confía en el EDR.

> [!EXAM] Pistas
> *"...after a browser update, the sinkhole stopped seeing user lookups"* → **DoH** → política en el endpoint + bloquear DoH externo + DoH interno. **Trampa:** bloquear UDP 53 no frena DoH, porque viaja por 443.

## 6. Email security {#email}

### 6.1 Dos remitentes en cada correo {#email-sobres}

Cuando recibes una carta en papel, hay dos nombres de remitente: el que figura en el sobre y el que firma la carta dentro. Con el correo electrónico pasa lo mismo, y los atacantes lo explotan porque los dos pueden ser dominios distintos.

El **envelope sender** (*RFC5321.MailFrom*) es el `MAIL FROM` que un servidor dice al otro en la conversación SMTP, y acaba guardado en la cabecera `Return-Path`. El **header From** (*RFC5322.From*) es el que el usuario ve en su cliente de correo. El cartero mira el sobre; el lector, la carta. Casi todo lo que sigue (SPF, DKIM, DMARC) consiste en decidir cuál de los dos creerse y cómo comprobar que coinciden.

### 6.2 SPF {#spf}

¿Cómo sabe un servidor que recibe un correo "de `example.com`" que el emisor tiene permiso para enviarlo? **SPF** responde publicando, en el propio DNS del dominio, una lista de las IPs autorizadas.

**La idea en una frase:** **SPF** (*Sender Policy Framework*, RFC 7208) publica en DNS qué IPs pueden enviar para el dominio del **envelope**; el receptor compara con esa lista la IP que le conecta.

Esa lista no es más que un registro DNS de tipo TXT. El receptor lo consulta, lee sus piezas de izquierda a derecha y se detiene en la primera que coincide con la IP que tiene delante.

> [!HOW] El registro, pieza a pieza
> - **Un único** TXT que empieza por `v=spf1`. Si publicas dos registros SPF, el resultado es **permerror**.
> - **Mecanismos**, evaluados hasta la primera coincidencia: `ip4:`/`ip6:` (rangos de IP), `a` y `mx` (las IPs de esos registros del dominio), `include:` (importa el SPF de otro dominio, por ejemplo el de tu proveedor de correo), `exists:`, `ptr` (obsoleto) y `all` (todo lo demás).
> - **Qualifiers**, el prefijo que decide el resultado: `+` pass (por defecto), `-` **fail**, `~` **softfail** y `?` neutral.
> - **Límite de 10 consultas DNS**, contando las anidadas: suman `include`, `a`, `mx`, `ptr`, `exists` y `redirect`; `ip4`, `ip6` y `all` no suman. Pasarse da **permerror**, y para DMARC eso significa que SPF no pasa.

Un SPF típico parece corto, pero esconde consultas anidadas. Audítalo con `dig` siguiendo cada `include`.

> [!REAL] Un SPF sano y cómo auditarlo
> ```text
> $ dig +short TXT example.com
> "v=spf1 ip4:198.51.100.0/27 include:spf.mailer.example.net include:_spf.crm.example.org -all"
> $ dig +short TXT spf.mailer.example.net
> "v=spf1 ip4:192.0.2.0/25 include:spf2.mailer.example.net ~all"
> ```
> Cuenta cada `include` y lo que contenga (aquí, 3 consultas más las de `_spf.crm`). Para bajar el total, usa `ip4:` en lugar de `a`/`mx` y quita los proveedores que ya no uses.

> [!WHY] ¿`-all` o `~all`?
> `-all` dice "cualquier otra IP es ilegítima, puedes rechazar"; `~all` dice "probablemente ilegítima, márcalo". Con `-all`, algunos receptores rechazan **antes** de mirar DKIM y DMARC, y un reenvío legítimo se pierde. Por eso muchos usan `~all` y dejan decidir a **DMARC**. En el examen: `-all` = **hard fail**, `~all` = **soft fail**.

### 6.3 DKIM {#dkim}

SPF dice quién envió, pero no garantiza que el mensaje no se modificó por el camino. **DKIM** añade una firma digital al propio mensaje, para probar que lo firmó un dominio y que nadie lo tocó.

**La idea en una frase:** **DKIM** (*DomainKeys Identified Mail*, RFC 6376) firma el cuerpo y cabeceras elegidas con la clave privada de un dominio (`d=`); el receptor obtiene la clave pública del DNS con el **selector** (`s=`) y comprueba que nada cambió.

> [!HOW] Firma y verificación
> 1. El emisor calcula el hash del cuerpo (`bh=`), firma ese hash junto con las cabeceras listadas en `h=` (siempre `From`) y añade al mensaje una cabecera `DKIM-Signature`.
> 2. El receptor consulta el TXT de `<selector>._domainkey.<dominio>` (la clave pública va en `p=`) y verifica la firma. `dkim=pass` significa que **ese dominio** firmó y que nada cambió.
> 3. Los **selectores** permiten tener una clave por proveedor y rotar claves sin cortes. Usa RSA de 2048 bits (el mínimo es 1024, RFC 8301) o Ed25519.

> [!REAL] La firma y su registro público
> ```text
> DKIM-Signature: v=1; a=rsa-sha256; c=relaxed/relaxed; d=example.com; s=mk1;
>         h=from:to:subject:date:message-id; bh=2jUSOH9NhtVGCQWNr9BrIAPreKQjO6Sn7XIkfJVOzv8=;
>         b=dzdVyOfAKCdLXdJOc9G2q8LoXSlEniSbav+yuU4zGeeruD00lszZVoG4ZHRNiYzR...
> $ dig +short TXT mk1._domainkey.example.com
> "v=DKIM1; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA..."
> ; con un proveedor, delegación: mk1._domainkey.example.com CNAME mk1.dkim.mailer.example.net
> ```

> [!EXAM] Pistas
> *"...the message **was not altered** and was **authorized by the domain**"* → **DKIM**; *"...DKIM fails only after a mailing list"* → la lista modifica el mensaje (ARC, RFC 8617); *"...rotate the key without downtime"* → **selector** nuevo.

### 6.4 DMARC {#dmarc}

SPF y DKIM comprueban dominios, pero ninguno obliga a que ese dominio sea el que ve el usuario en el From. Un atacante puede pasar SPF con su propio dominio y poner el tuyo en el From visible. **DMARC** cierra ese hueco.

**La idea en una frase:** **DMARC** (*Domain-based Message Authentication, Reporting and Conformance*, RFC 7489) publica en `_dmarc.<dominio>` qué hacer cuando un correo con tu dominio en el **From visible** no supera una autenticación **alineada** (SPF o DKIM), y adónde enviarte informes.

> [!ANALOGY] El control de pasaportes
> Imagina que SPF comprueba que el avión salió de un aeropuerto autorizado y DKIM que el equipaje lleva un precinto válido. El agente de aduanas pregunta lo que de verdad importa: **¿el nombre del pasaporte es el del billete?** Eso es la **[[alignment|alineación]]**: el dominio que autenticó SPF o DKIM debe ser el del From. *Dónde se rompe:* en DMARC basta con que **uno** de los dos esté alineado, no hacen falta ambos.

> [!HOW] Cómo decide el receptor
> 1. Toma el dominio del **From** y consulta `_dmarc.example.com`.
> 2. Comprueba la alineación. **SPF alineado:** SPF pasa **y** el dominio del `MAIL FROM` coincide con el del From. **DKIM alineado:** DKIM pasa **y** el `d=` coincide con el del From.
> 3. En modo **relaxed** (`aspf=r`, `adkim=r`, el valor por defecto) basta el mismo dominio organizativo: `news.example.com` alinea con `example.com`. En modo **strict** (`s`) tiene que ser idéntico.
> 4. Si hay uno alineado, el resultado es **dmarc=pass**. Si no hay ninguno, se aplica `p=`: **none** (solo informa), **quarantine** (a spam) o **reject** (se rechaza). `sp=` fija la política para subdominios y `pct=` aplica la política a un porcentaje del tráfico.
> 5. **rua** son los informes agregados diarios por IP de origen (tu inventario de quién envía en tu nombre) y **ruf** son los informes de fallo por mensaje.

![SPF, DKIM y DMARC: qué identidad comprueba cada uno y cómo DMARC exige alineación con el From visible](../shared/img/w08-email-auth.svg)

El despliegue de DMARC se hace por etapas, porque pasar directo a `reject` bloquearía a remitentes legítimos que aún no conoces. Los tres registros de abajo son esas etapas en orden.

> [!REAL] El registro y el despliegue por etapas
> ```text
> _dmarc.example.com. TXT "v=DMARC1; p=none; rua=mailto:dmarc-rua@example.com; fo=1"
>     ; semanas de informes: inventariar remitentes legítimos y arreglar SPF/DKIM
> _dmarc.example.com. TXT "v=DMARC1; p=quarantine; pct=25; rua=mailto:dmarc-rua@example.com"
>     ; subir pct hasta 100 vigilando rua
> _dmarc.example.com. TXT "v=DMARC1; p=reject; sp=reject; rua=mailto:dmarc-rua@example.com"
>     ; un rua hacia otro dominio exige que ese dominio lo autorice:
>     ; example.com._report._dmarc.<su-dominio> TXT "v=DMARC1"
> ```
> Desde febrero de 2024, Gmail y Yahoo exigen a los remitentes masivos SPF, DKIM y DMARC (al menos `p=none`) con el From alineado.

> [!WHY] ¿Por qué hacen falta los tres?
> Cada mecanismo por separado deja un hueco que los otros dos cubren.
>
> | Solo con… | Qué queda abierto |
> |---|---|
> | SPF | Valida el envelope, no el From; y se rompe al reenviar |
> | DKIM | Prueba que **algún** dominio firmó, no que sea el del From, ni qué hacer si falla |
> | + DMARC | Ata la autenticación al From visible, dicta la política e informa |

> [!EXAM] Cómo lo verás en inglés
> *"SPF and DKIM pass but **DMARC fails**"* → **alignment** → **custom DKIM** o **custom return-path**; *"...deploy DMARC **without disrupting** mail"* → `p=none` + **rua** → `quarantine` → `reject`; *"...emails **impersonating our domain**"* → **`p=reject`**.

> [!TRAP] Distractores típicos
> "Añadir el `include:` del proveedor a mi SPF" cuando el `MAIL FROM` es del proveedor: SPF ya pasa, pero para **su** dominio, así que sigue sin alinear. Y "directo a `p=reject`": bloqueas remitentes legítimos que aún no conoces.

> [!NOTE] Dominios parecidos (lookalike) y BEC
> Un **lookalike domain** (`exarnple.com`) puede tener SPF, DKIM y DMARC perfectos, porque tu DMARC solo protege tu dominio. Contra el **business email compromise (BEC)**, el fraude por correo que suplanta a un directivo o a un proveedor para pedir un pago, la defensa es **concienciación**, **etiqueta de remitente externo**, monitorización, registro defensivo de dominios parecidos y **verificación de pagos por otro canal**.

### 6.5 Leer las cabeceras {#email-headers}

Cuando un usuario te reenvía un correo sospechoso, las cabeceras cuentan el viaje completo que hizo. Saber leerlas es lo que distingue una intuición de una prueba.

> [!HOW] Leer como un analista
> 1. Cada servidor por el que pasa el mensaje **añade** su línea `Received:` **arriba** del todo. Por eso se leen **de abajo arriba** para seguir el camino real, y solo debes confiar en las de **tu** infraestructura, porque el atacante puede inventar las demás.
> 2. El salto de tu MX muestra la **IP real** que entregó el correo: la que evaluó SPF.
> 3. `Authentication-Results:` (RFC 8601) resume el veredicto de SPF (`smtp.mailfrom`), DKIM (`header.d`, `header.s`) y DMARC (`header.from`).
> 4. Si `Return-Path` y `From` son dominios distintos, SPF nunca alineará.

> [!REAL] Un boletín legítimo que falla DMARC
> ```text
> Authentication-Results: mx.partner.example.org;
>        dkim=pass header.i=@mailer.example.net header.s=s2026 header.b=Qx7v1Z9k;
>        spf=pass (domain of bounce-7731@bnc.mailer.example.net designates 192.0.2.45 as permitted sender) smtp.mailfrom=bounce-7731@bnc.mailer.example.net;
>        dmarc=fail (p=QUARANTINE sp=QUARANTINE dis=QUARANTINE) header.from=example.com
> Return-Path: <bounce-7731@bnc.mailer.example.net>
> Received: from mta3.mailer.example.net (mta3.mailer.example.net [192.0.2.45])
>         by mx.partner.example.org with ESMTPS id 4f8a2c; Tue, 01 Dec 2026 09:02:11 +0000
> From: Example News <news@example.com>
> ```
> SPF y DKIM pasan, pero para `mailer.example.net`, mientras que el From es `example.com`: nada alinea. El arreglo es que el proveedor firme con `d=example.com` y use un return-path como `bounce.example.com`.

### 6.6 S/MIME vs TLS {#smime}

Todo lo anterior autentica al remitente, pero no impide que alguien lea el correo mientras viaja o descansa en un servidor. Para eso hay dos mecanismos distintos que protegen cosas distintas.

**La idea en una frase:** **TLS** (STARTTLS entre servidores) cifra el correo **salto a salto**; **S/MIME** (RFC 8551) firma o cifra **el propio mensaje**, de extremo a extremo, con certificados X.509 de las personas.

Si dudas entre TLS y S/MIME, la tabla te lo resuelve con una pregunta: ¿quién puede ver el texto por el camino? Con TLS, cada servidor intermedio; con S/MIME cifrado, solo el destinatario.

| | **TLS entre MTAs** (reforzado con **MTA-STS** o **DANE**) | **S/MIME** |
|---|---|---|
| Protege | El canal entre dos servidores | El contenido, en tránsito **y** en los buzones |
| Quién ve el texto | Cada servidor intermedio | Solo el destinatario (si va cifrado) |
| Prueba de origen | No | Firma del remitente: **integridad y no repudio** |
| Claves | Certificado del servidor | Uno por usuario (EKU *emailProtection*); se cifra con la **pública del destinatario** |
| Coste | Bajo, transparente | Distribuir y recuperar claves; la pasarela no inspecciona lo cifrado |

> [!EXAM] Pistas
> *"...only the intended recipient can read it, even if a mail server is compromised"* / *"**non-repudiation**"* → **S/MIME**. *"...prevent **downgrade** to plaintext between mail servers"* → **MTA-STS** (o DANE, que exige DNSSEC) + **TLS-RPT**. **Trampa:** DKIM firma por **dominio** y no cifra.

> [!QUIZ] Llega un correo con `spf=fail`, `dkim=pass header.d=example.com` y `dmarc=pass`. ¿Cómo es posible?
> DMARC necesita **uno** alineado y DKIM lo está. SPF falló, seguramente por un **reenvío** (la IP del reenviador no está en tu SPF): el caso que hace imprescindible a DKIM.

## 7. TLS errors y cipher mismatch {#tls-errors}

"No puedo entrar al portal" es el ticket más ambiguo del mundo, y con TLS puede significar cinco cosas distintas. La clave es no adivinar: cada error indica en qué punto exacto del handshake se detuvo la conexión.

Base: [semana 01, TLS 1.3](../semana-01-fundamentos/teoria-cripto-pki.md#tls). Aquí: **qué se rompe y cómo se ve**. En esencia, el cliente se conecta, ofrece las versiones y suites que soporta, el servidor le entrega un certificado y el cliente decide si se fía de él.

> [!ANALOGY] Un edificio con tres puertas
> Imagina que para entrar tienes que cruzar tres puertas. La primera pregunta si hay camino (TCP). La segunda, si hablamos el mismo idioma (versión y *cipher suite*). La tercera, si tu credencial es válida, vigente, de confianza y con **tu** nombre (el certificado). Cada error te dice en qué puerta te quedaste. *Dónde se rompe:* un vigilante humano te deja pasar "por esta vez"; en TLS, saltarse la tercera puerta (`-k`) anula toda la protección.

> [!HOW] El orden de diagnóstico
> 1. **Conectividad:** si `curl -v` no muestra `Connected to …`, el problema es de red, de ACL o de DNS, no de TLS.
> 2. **Versión y suite:** una alerta **protocol_version (70)** indica que no hay versión común. Una alerta **handshake_failure (40)**, junto con `no shared cipher` en el servidor, indica que no hay suite común.
> 3. **SNI:** si no envías `-servername`, el servidor puede devolver el certificado por defecto, que es de otro sitio. El **SNI** (*Server Name Indication*) es el campo donde el cliente dice a qué nombre quiere hablar.
> 4. **Cadena y fechas:** certificado caducado (`num=10`), aún no válido (`num=9`, y suele ser el **reloj** del cliente), cadena incompleta (`num=20`/`21`) o raíz privada desconocida (`num=19`).
> 5. **Nombre:** el **SAN** (*Subject Alternative Name*) debe contener el host; el CN ya no cuenta. Después comprueba la **revocación** (`num=23`) y el **EKU** (para qué usos se emitió el certificado).

![TLS troubleshooting: árbol de decisión con la salida de openssl s_client y curl -v que delata cada causa](../shared/img/w08-tls-arbol.svg)

Estas tres salidas cubren los errores que más vas a ver en producción y en el examen: caducado, cadena incompleta y nombre equivocado. Fíjate en la línea `verify error` y en el código final.

> [!REAL] Las salidas que tienes que reconocer
> ```text
> $ openssl s_client -connect portal.example.com:443 -servername portal.example.com
> depth=0 CN = portal.example.com
> verify error:num=10:certificate has expired
> notAfter=Nov 28 23:59:59 2026 GMT
> Verify return code: 10 (certificate has expired)
>
> $ openssl s_client -connect api.example.com:443 -servername api.example.com -showcerts
> depth=0 CN = api.example.com
> verify error:num=20:unable to get local issuer certificate
> verify error:num=21:unable to verify the first certificate
> ---
> Certificate chain
>  0 s:CN = api.example.com
>    i:C = US, O = Example Trust, CN = Example Issuing CA 2
> ...
> Verify return code: 21 (unable to verify the first certificate)
>
> $ curl -v https://intranet.example.com
> curl: (60) SSL: no alternative certificate subject name matches target host name 'intranet.example.com'
> ```
> Un certificado **caducado** se arregla renovando y **automatizando** (ACME) con alertas: la validez máxima pública baja por etapas (200 días desde marzo de 2026, 47 en 2029). Si ves **un solo certificado en la cadena**, falta enviar la *full chain*. Si el problema es el **nombre**, hay que reemitir el certificado con el SAN correcto.

### 7.1 Cipher mismatch {#cipher-mismatch}

Una empresa decide endurecer su servidor y desactiva TLS 1.0. Al día siguiente, los escáneres de mano del almacén dejan de conectar. Nada está "roto": cada lado funciona, pero ya no tienen nada en común que ofrecerse.

**La idea en una frase:** el cliente ofrece sus suites en el ClientHello y el servidor elige una de las suyas; si las listas no se cruzan, no hay conexión. Pasa al **endurecer un lado sin el otro**.

Una **cipher suite** es el paquete de algoritmos que se usa en la conexión: intercambio de claves, cifrado y comprobación de integridad. El **ClientHello** es el primer mensaje del handshake, donde el cliente lista lo que soporta.

> [!REAL] Probar en lugar de adivinar
> ```text
> $ openssl s_client -connect legacy-erp.example.com:443 -tls1_2
> ...:error:0A00042E:SSL routines:ssl3_read_bytes:tlsv1 alert protocol version:...:SSL alert number 70
> $ nmap --script ssl-enum-ciphers -p 443 legacy-erp.example.com
> |   TLSv1.0:
> |     ciphers:
> |       TLS_RSA_WITH_3DES_EDE_CBC_SHA (rsa 2048) - C
> |     warnings:
> |       64-bit block cipher 3DES vulnerable to SWEET32 attack
> ```
> ```nginx configuración moderna (las suites de TLS 1.3 son todas AEAD y no se listan)
> ssl_protocols TLSv1.2 TLSv1.3;
> ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384:ECDHE-ECDSA-CHACHA20-POLY1305:ECDHE-RSA-CHACHA20-POLY1305;
> ssl_prefer_server_ciphers off;
> ssl_certificate     /etc/nginx/tls/fullchain.pem;   # leaf + intermedias
> ssl_certificate_key /etc/nginx/tls/privkey.pem;
> ```
> La primera prueba revela que el servidor legacy solo habla TLS 1.0 con 3DES, un cifrado débil. La configuración de nginx es la moderna: solo TLS 1.2 y 1.3, y suites con ECDHE y AEAD. El certificado va en `fullchain.pem`, un fichero PEM (texto en Base64) que concatena la hoja y las intermedias.

> [!HOW] Arreglarlo sin rebajar la seguridad
> 1. Inventaría qué ofrece cada lado (`ssl-enum-ciphers`, testssl.sh).
> 2. En el servidor, deja **TLS 1.2 y 1.3** con **ECDHE + AEAD**, y quita RC4, 3DES, CBC con SHA-1 y el intercambio RSA estático (no da *forward secrecy*: si roban la clave del servidor, se descifra todo el tráfico pasado).
> 3. ¿Cliente legacy imposible de actualizar (OT, escáner de mano)? **No** reabras TLS 1.0 para todos. Aíslalo tras un proxy de terminación TLS, en un segmento controlado (control compensatorio) y con fecha de retirada.

> [!EXAM] Cómo lo verás en inglés
> *"...after **disabling TLS 1.0**, the scanners cannot connect"* / *"**no shared cipher**"* → **cipher mismatch** → actualizar o aislar el cliente; *"...works in the browser but fails in the Java client"* → **incomplete chain**; *"...errors only on some laptops"* → **reloj** (NTP).

> [!TRAP] Distractores típicos
> "Desactiva la verificación" o `curl -k`: quitan el síntoma y también la protección. "Compra un certificado EV": no toca las suites ni la cadena.

> [!QUIZ] Sin `-servername`, `s_client` devuelve el certificado de `default.hosting.example`; con `-servername shop.example.com`, el correcto. ¿Qué clientes fallarán?
> Los que **no envían SNI** (bibliotecas o equipos muy antiguos): reciben el certificado por defecto y fallan por *name mismatch*. Arreglo: un cliente con SNI o una IP/listener dedicado.

## 8. PKI issues {#pki-issues}

Una **PKI** (*Public Key Infrastructure*) es la maquinaria que emite, distribuye y revoca certificados. Cuando algo falla, el síntoma sale en la aplicación, pero la causa suele estar en la cadena, en el almacén de confianza o en el servicio que publica la revocación.

Base: [cadena de confianza](../semana-01-fundamentos/teoria-cripto-pki.md#cadena-de-confianza) y [revocación](../semana-01-fundamentos/teoria-cripto-pki.md#revocacion). Esta tabla funciona al revés que un manual: parte del síntoma que te cuentan y te lleva a la causa y al arreglo. Fallos típicos:

| Síntoma | Causa probable | Arreglo |
|---|---|---|
| Falla solo en contenedores, Linux o Java | Raíz privada ausente del trust store | Distribuirla (GPO, MDM, imagen base) |
| Todo falla el mismo día | Caducó una **intermedia** o la raíz | Alertas de caducidad de toda la cadena |
| Lentitud o fallos con *hard-fail* | **CDP/OCSP** inaccesibles | Publicarlos accesibles; *OCSP stapling* |
| 802.1X o mTLS rechaza un certificado "válido" | **EKU** inadecuado (falta *clientAuth*) | Corregir la plantilla y reemitir |
| El servicio no arranca tras renovar | La clave privada no es la del certificado | Comparar las claves públicas |

Estos cuatro comandos son tu navaja suiza: el primero lee los campos del certificado, el segundo verifica la cadena, el tercero comprueba que certificado y clave privada son pareja y el cuarto hace lo mismo que Windows hace al validar de verdad.

> [!REAL] Comprobaciones rápidas
> ```text
> openssl x509 -in leaf.pem -noout -subject -issuer -dates -ext subjectAltName,extendedKeyUsage
> openssl verify -CAfile root.pem -untrusted intermediate.pem leaf.pem
> openssl x509 -in leaf.pem -noout -pubkey | sha256sum ; openssl pkey -in privkey.pem -pubout | sha256sum
> certutil -verify -urlfetch leaf.cer        # Windows: cadena y CRL/OCSP descargados de verdad
> ```

> [!EXAM] Pistas
> *"...**untrusted** errors only in new containers"* → falta la raíz corporativa; *"...validation times out"* → CRL/OCSP inaccesibles → **stapling**; *"...the private key was exposed"* → **revocar** y emitir con un **par nuevo**.

## 9. Issues with cryptographic implementations {#crypto-implementation}

Puedes elegir AES-256 y aun así tener un sistema inseguro, si desactivas la validación del certificado "para que funcione" o reutilizas un nonce. La criptografía casi nunca se rompe por las matemáticas; se rompe por cómo se usa.

**La idea en una frase:** un algoritmo fuerte mal usado es débil; el fallo suele estar en la **configuración** o en el **código**, no en las matemáticas.

Esta tabla recoge los cinco errores de implementación más habituales y su corrección. Si el escenario del examen describe algo de la columna central, la respuesta está en la tercera.

| Problema | Ejemplo real | Lo correcto |
|---|---|---|
| Cifrados obsoletos | SSLv3, TLS 1.0/1.1, RC4, 3DES, MD5, SHA-1, RSA 1024 | TLS 1.2/1.3, AEAD, ECDHE, SHA-256+, RSA ≥ 2048 |
| **Validación desactivada** | `verify=False`, `curl -k`, `NODE_TLS_REJECT_UNAUTHORIZED=0`, `InsecureSkipVerify: true` | Confiar en la CA privada (`verify="/etc/pki/corp-root.pem"`, `NODE_EXTRA_CA_CERTS`) + reglas SAST |
| Modos y parámetros | AES-ECB, **nonce** repetido en AES-GCM | AES-GCM con nonce único |
| Aleatoriedad y claves | `Math.random()` para tokens, claves *hardcoded* | CSPRNG (`secrets`), gestor de secretos o HSM |
| Criptografía casera | "Nuestro cifrado propio" | Bibliotecas validadas (**FIPS 140-3**) |

> [!EXAM] Pistas
> *"...a developer **disabled certificate validation** to work around the internal CA"* → añadir la **CA privada al trust store**. Amenazas que nombra el examen: **downgrade attack** (se evita retirando versiones antiguas; TLS 1.3 trae protección anti-*downgrade*) y **man-in-the-middle** (lo que permite una validación desactivada).

## 10. DoS/DDoS {#ddos}

Un servidor bien configurado puede caer simplemente porque le llegan más peticiones de las que aguanta. El **DDoS** (*distributed denial of service*) es eso, pero con miles de equipos atacando a la vez, lo que hace inútil bloquear un solo origen.

**La idea en una frase:** un **DDoS** agota un recurso (ancho de banda, tabla de estado, CPU, conexiones) y la defensa es una **arquitectura por capas** contratada y ensayada **antes**: nada on-premises absorbe solo un ataque volumétrico.

> [!ANALOGY] La autopista y el peaje
> Imagina 100 000 coches ante cuatro cabinas de peaje: la cola empieza kilómetros antes de llegar. Hay que desviar tráfico **antes** de la autopista (scrubbing, anycast), filtrar en la entrada (rate limiting) y agilizar cada cabina (SYN cookies, caché). *Dónde se rompe:* en capa 7 cada "coche" parece un cliente legítimo, así que hay que mirar el comportamiento (WAF, *bot management*).

> [!HOW] Capas de mitigación
> 1. **Tipos, por su nombre:** *volumetric* (inundación UDP, **amplificación** DNS/NTP, donde una consulta pequeña provoca una respuesta enorme hacia la víctima), *protocol* (**SYN flood**, que llena la tabla de conexiones a medio abrir) y *application layer* (inundación HTTP).
> 2. **Upstream:** el **scrubbing** desvía tu tráfico por BGP o DNS a un centro que lo limpia, y vuelve a ti limpio, a menudo por un túnel GRE. También cuentas con **RTBH**/Flowspec con el ISP, que descarta el tráfico malo antes de que llegue a tu enlace.
> 3. **Borde:** una **CDN/anycast** reparte el ataque entre muchos puntos y **oculta el origen**.
> 4. **Perímetro:** **rate limiting**, **SYN cookies** (el servidor no guarda estado hasta que se completa el handshake), WAF y **CoPP** (*control plane policing*) para proteger la CPU de los routers.
> 5. **Aplicación:** **autoscaling** con tope de gasto y caché. Y **no seas reflector**: aplica **BCP 38** (filtrar IPs origen falsas) y no dejes resolvers abiertos.

![DDoS mitigation: capas desde el ISP y el scrubbing hasta la aplicación, y qué tipo de ataque frena cada una](../shared/img/w08-ddos-capas.svg)

Así se reconoce un SYN flood desde el propio servidor: el kernel lo avisa, la cola de medio abiertas se dispara y las cookies se activan solas.

> [!REAL] Reconocer un SYN flood en el servidor
> ```text
> $ dmesg | tail -1
> TCP: request_sock_TCP: Possible SYN flooding on port 443. Sending cookies.  Check SNMP counters.
> $ ss -tan state syn-recv | wc -l
> 48211
> $ sysctl net.ipv4.tcp_syncookies
> net.ipv4.tcp_syncookies = 1
> ```
> NetFlow lo confirma: miles de orígenes y flujos de un solo paquete SYN hacia `203.0.113.80:443`.

> [!EXAM] Cómo lo verás en inglés
> *"...a **volumetric** attack saturates the link"* → **upstream scrubbing**/CDN; *"...**SYN flood** exhausts the connection table"* → **SYN cookies**; *"...legitimate-looking HTTP floods"* → **WAF rate limiting**; *"...attackers bypass the CDN"* → **origin cloaking**.

> [!TRAP] Distractores típicos
> "Más ancho de banda": el atacante escala más barato que tú. "Bloquear las IPs una a una": son miles. "Autoscaling ilimitado": cambias la caída por la factura.

### 10.1 Resource exhaustion {#resource-exhaustion}

No siempre hay atacante detrás de un servicio que se queda sin recursos: el **[[resource exhaustion|agotamiento de recursos]]** nace también de una mala configuración o del simple crecimiento. Los recursos que suelen agotarse son:

- La **tabla de estado** del firewall o de NAT (los puertos de PAT).
- La **CPU del plano de control**, y la memoria.
- El **DHCP pool**, agotado por clientes falsos (se previene con DHCP snooping y port security).
- Las conexiones de la aplicación.
- El disco de logs lleno, con un efecto traicionero: el syslog deja de registrar.

Se detecta con **telemetría y baselines** (§4) y se previene con límites por origen, *timeouts* adecuados y alertas al 80 %.

> [!QUIZ] El firewall perimetral rechaza conexiones nuevas, la CPU está al 30 % y `show conn count` marca el máximo. ¿Qué miras?
> La **tabla de conexiones**, que está llena: SYN flood o conexiones zombi por *timeouts* largos. Aplica protección SYN (*TCP intercept*/SYN cookies), límites por origen y *timeouts*; si es volumétrico, scrubbing.

## 11. Comparativas y decisiones {#decisiones}

Esta tabla es el repaso final: lee la columna de la izquierda como si fuera el enunciado del examen y comprueba que, antes de mirar la derecha, ya sabes qué concepto está detrás.

| Si el escenario dice… | Piensa en… |
|---|---|
| "No coincide con la configuración aprobada" | **Configuration drift** → NCM + baseline |
| Descartes *no connection* tras añadir un enlace | **Asymmetric routing** |
| VLAN nueva sin conectividad tras un switch | **Trunk allowed list** / native VLAN |
| `NO_PROPOSAL_CHOSEN` · `AUTHENTICATION_FAILED` · `TS_UNACCEPTABLE` | Propuestas · PSK o certificado · traffic selectors |
| Solo falla el sitio tras NAT / se cuelgan transferencias grandes | **NAT-T** / **MTU-MSS** |
| Regla con 0 coincidencias / *timeouts* con ACL stateless | **Rule shadowing** / **return traffic** |
| El escáner autorizado inunda el IDS | **Suppress** por firma y origen |
| SERVFAIL solo en resolvers que validan | **RRSIG caducada** o **DS** |
| Equipos que llaman a un C2 / cualquiera descarga la zona | **Sinkhole/RPZ** / **AXFR + TSIG** |
| SPF y DKIM pass, DMARC fail | **Alignment** |
| Solo el destinatario puede leerlo | **S/MIME** |
| `no shared cipher` tras endurecer | **Cipher mismatch** → actualizar o aislar |
| Enlace saturado / tabla de conexiones llena | **Scrubbing/CDN** / **SYN cookies** |

## Resumen en inglés (Read it like the exam) {#resumen-en}

When troubleshooting, first ask **what changed**. Detect **configuration drift** by comparing running configurations with an approved **baseline**. **Asymmetric routing** makes stateful firewalls drop return traffic; **trunk** and **native VLAN** mismatches isolate VLANs; **BPDU Guard** protects spanning tree. Secure routing with **neighbor authentication** and **RPKI route origin validation**. In IPsec, **NO_PROPOSAL_CHOSEN** means mismatched proposals, **AUTHENTICATION_FAILED** a PSK or certificate problem and **TS_UNACCEPTABLE** mismatched traffic selectors; NAT requires **NAT-T**, and stalled large transfers point to **MTU/MSS**.

ACLs are processed **top-down**, **first match** wins and an **implicit deny** ends the list; a broader rule can **shadow** a specific one, and **stateless** ACLs need **return traffic** rules. Tune IDS **false positives** with narrow **suppressions** and fix **rule variables** and **placement**.

**DNSSEC** (**RRSIG**, **DNSKEY**, **DS**) provides integrity and origin authentication, not confidentiality. **Sinkholes** block C2 lookups and reveal infected hosts; restrict **zone transfers** with **TSIG**; manage **DoH** to keep visibility. **SPF** authorizes sending IPs for the envelope domain, **DKIM** signs the message and **DMARC** requires **alignment** with the visible From, applies **none**, **quarantine** or **reject** and sends **aggregate reports**. **S/MIME** protects end to end; **TLS** protects each hop.

Diagnose TLS with `openssl s_client` and `curl -v`: version, **cipher mismatch**, expiration, **name mismatch**, **incomplete chain** and **SNI**. Never **disable certificate validation**. Mitigate **DDoS** with upstream **scrubbing**, **CDN/anycast**, **rate limiting** and **SYN cookies**, and watch for **resource exhaustion**.

## Glosario de la semana {#glosario}

:::glossary w08

## Cobertura de objetivos {#cobertura}

| Sub-tema oficial 3.3 (EN) | Dónde se explica |
|---|---|
| Network misconfigurations: Configuration drift | [§1.1](#config-drift) |
| Routing errors | [§1.2](#routing-errors) |
| Switching errors | [§1.3](#switching-errors) |
| Insecure routing | [§1.4](#insecure-routing) |
| VPN/tunnel errors | [§1.5](#vpn-errors) |
| IPS/IDS issues: Rule misconfigurations, Lack of rules, False positives/false negatives, Placement | [§3](#ids-ips) |
| Observability | [§4](#observability) |
| DNS security: DNSSEC, DNS poisoning | [§5.1](#dns-recursiva), [§5.2](#dnssec) |
| Sinkholing | [§5.3](#sinkholing) |
| Zone transfers | [§5.4](#zone-transfers) |
| (complemento) DoH/DoT y visibilidad | [§5.5](#doh-dot) |
| Email security: SPF | [§6.1](#email-sobres), [§6.2](#spf) |
| DKIM | [§6.3](#dkim) |
| DMARC | [§6.4](#dmarc), [§6.5](#email-headers) |
| S/MIME | [§6.6](#smime) |
| Transport Layer Security (TLS) errors | [§7](#tls-errors) |
| Cipher mismatch | [§7.1](#cipher-mismatch) |
| PKI issues | [§8](#pki-issues) |
| Issues with cryptographic implementations | [§9](#crypto-implementation) |
| DoS/distributed denial of service (DDoS) | [§10](#ddos) |
| Resource exhaustion | [§10.1](#resource-exhaustion) |
| Network access control list (ACL) issues | [§2](#acl) |

## Practica {#practica}

- [Preguntas interactivas de 3.3](../evaluaciones/practica.html?obj=3.3)
- Labs: [Lab 08 — NOC escalations](../labs/lab-08-network-troubleshoot/index.html) · [Lab 11 — Email authentication troubleshooting](../labs/lab-11-email-security/index.html)
- [Parte B: hardware, OT y sistemas legacy](teoria-hardware-ot.md) · [Plan de la semana](README.md)
