# Semana 08 (parte A) — Red: troubleshooting de infraestructura (Network infrastructure)

> [!KEY] Qué vas a dominar
> A diagnosticar como un ingeniero de red senior: leer el síntoma, elegir la herramienta (`dig`, `openssl s_client`, `curl -v`, `traceroute`, los `show` del equipo, un log de IKE, una cabecera de correo) y aplicar la configuración que arregla la causa **sin abrir otro agujero**, de la capa 2 al correo y a TLS.
> **Objetivo CAS-005:** 3.3 (*Given a scenario, troubleshoot complex network infrastructure security issues*). La parte B (3.4 hardware, 3.5 sistemas especializados y legacy) está en [su propio módulo](teoria-hardware-ot.md).

:::toc

## 0. Fundamentos previos {#fundamentos}

> [!TIP] Repaso exprés
> Si algo de esta sección te suena nuevo, repásalo en la Semana 00: [Network+ · IP, subnetting y NAT](../semana-00-nivelacion/teoria-network-plus.md#np-ip) · [Network+ · DNS, DHCP, NTP y syslog](../semana-00-nivelacion/teoria-network-plus.md#np-servicios) · [Network+ · wireless](../semana-00-nivelacion/teoria-network-plus.md#np-wireless) · [Network+ · troubleshooting](../semana-00-nivelacion/teoria-network-plus.md#np-troubleshooting).

| Necesitas | En una línea | Repaso |
|---|---|---|
| Modelo OSI / TCP-IP | Cada fallo vive en una capa: enlace (VLAN, STP), red (rutas, ACL, MTU), transporte (puertos, estado), aplicación (DNS, TLS, SMTP) | Network+ |
| Firewalls, IDS/IPS, taps | Stateless vs stateful, inline vs out-of-band, fail-open/closed | [Semana 04 §2-§3](../semana-04-arch-resilient/teoria.md#firewall) |
| TLS y PKI | Handshake, cadena de confianza, revocación | [TLS](../semana-01-fundamentos/teoria-cripto-pki.md#tls) · [cadena](../semana-01-fundamentos/teoria-cripto-pki.md#cadena-de-confianza) · [revocación](../semana-01-fundamentos/teoria-cripto-pki.md#revocacion) |
| Tuning de alertas | Precision/recall, excepciones estrechas | [Semana 11 §5.1](../semana-11-ops-siem/teoria.md#fp-fn) |

> [!STEPS] El método de troubleshooting de CompTIA
> **Identify the problem** (síntomas y **qué cambió**) → **establish a theory** (OSI de abajo arriba) → **test the theory** (un `dig`, un `s_client`, un contador) → **plan of action** con *rollback* → **implement or escalate** → **verify full functionality** → **document**.

> [!REMEMBER] Dos frases que ordenan la semana
> 1. **Pregunta primero qué cambió:** casi toda incidencia de red sigue a un cambio.
> 2. **La respuesta correcta arregla la causa sin degradar la seguridad.** Desactivar la validación del certificado, reabrir TLS 1.0 o un `permit any any` "temporal" son distractores.

## 1. Network misconfigurations {#misconfigurations}

### 1.1 Configuration drift {#config-drift}

**La idea en una frase:** la **[[configuration drift|deriva de configuración]]** es la distancia creciente entre la configuración aprobada (**baseline** o **golden configuration**) y la que corre de verdad.

> [!ANALOGY] El plano y las reformas sin permiso
> Cada vecino tira un tabique "solo esta vez" y, a los dos años, la salida de emergencia está tapiada. *Dónde se rompe:* un edificio no se reforma solo; un router sí deriva sin manos humanas (un script, una plantilla sin versionar, un firmware nuevo).

> [!HOW] Cómo se detecta y se corrige
> 1. **Baseline** por rol, alineada con CIS Benchmarks o STIG y versionada en Git.
> 2. Un **network configuration manager** (NCM: Oxidized, RANCID) descarga la *running-config* a diario y tras cada cambio que registra **AAA accounting** (TACACS+); lo que no cuadra con baseline ni ticket alerta en el SIEM.
> 3. Se remedia por **change management**; generarla desde código (Ansible) corrige el drift sola. Ojo a *running* ≠ *startup*: lo no guardado se pierde al reiniciar.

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
> Cuatro cambios sin ticket y ninguno rompe el servicio: solo los ve una comparación.

> [!EXAM] Cómo lo verás en inglés
> *"...no longer matches the approved **baseline**"* → **configuration drift**; *"...detect **unauthorized changes**"* → comparación automática + AAA accounting; *"What should the engineer do FIRST?"* → *review recent changes*. Colocaciones: *revert to the golden config*, *enforce a baseline*.

> [!TRAP] Distractores típicos
> "Reinicia el equipo" (si el cambio está guardado, sigue ahí) y "auditoría manual trimestral" (tarde: el examen premia la comparación **automática y continua**).

### 1.2 Routing errors {#routing-errors}

**La idea en una frase:** una ruta ausente o con el *next hop* equivocado, un bucle o una **[[asymmetric routing|ruta asimétrica]]** cortan la conectividad o, con firewalls stateful y uRPF, hacen descartar tráfico legítimo.

> [!HOW] Las reglas que deciden el camino
> 1. **Longest prefix match:** gana la ruta más específica; a igual prefijo, la menor **administrative distance** (estática 1, OSPF 110) y luego la métrica.
> 2. **Routing loop:** en `traceroute`, saltos repetidos hasta agotar el TTL; **black hole:** asteriscos desde un salto.
> 3. **Asymmetric routing:** la ida pasa por el firewall A y la vuelta por el B, que descarta un SYN-ACK de una conexión que no vio nacer.

> [!REAL] La firma de la asimetría en un Cisco ASA
> ```text
> %ASA-6-106015: Deny TCP (no connection) from 10.50.1.10/443 to 10.20.4.31/52844 flags SYN ACK on interface dc-link
> ```
> *No connection* + SYN ACK = no hay estado para esa respuesta. Síntoma: "funciona a ratos" o solo desde algunas sedes.

> [!WHY] ¿Por qué no basta con "permitir el tráfico"?
> Porque la causa es de camino, no de política: **devuelve la simetría** (mismo par de firewalls en ambos sentidos, clúster con estado compartido, métricas o PBR); si es inevitable, **uRPF loose** en vez de *strict*. Un *TCP state bypass* elimina el control.

> [!EXAM] Cómo lo verás en inglés
> *"...connections intermittently fail after a second link was added; **out-of-state** drops"* → **asymmetric routing**; *"...drop **spoofed source addresses**"* → **uRPF**. **Trampa:** abrir reglas no crea el estado.

### 1.3 Switching errors {#switching-errors}

**La idea en una frase:** en capa 2 casi todo sale de tres errores: puerto en la **VLAN** equivocada, **trunk** que no transporta la VLAN (o con *native VLAN* distinta en cada extremo) y **bucles** de STP.

> [!ANALOGY] El montacargas entre edificios
> Cada VLAN es una planta y el **trunk** (802.1Q) es el montacargas, con cajas etiquetadas por planta: si la 30 no está en su lista (*allowed VLANs*), sus cajas nunca llegan. Si dos pasillos forman un círculo, la gente da vueltas sin fin (**broadcast storm**). *Dónde se rompe:* las personas se cansan; una trama Ethernet no tiene TTL.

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
> VLAN 30 fuera del trunk, native VLAN distinta en cada extremo, una MAC que "salta" (bucle) y **BPDU Guard** apagando el puerto de un switch intruso.

> [!HOW] La configuración segura
> 1. **Acceso:** `switchport mode access`, `spanning-tree portfast` + **BPDU Guard** (*err-disabled* si llega una BPDU) y **storm control**.
> 2. **Trunks:** `switchport nonegotiate` (sin DTP), VLANs **mínimas** y **native VLAN** sin uso e igual en ambos extremos: cierra el **VLAN hopping**.
> 3. **STP:** prioridad fija en el core, **Root Guard** hacia el acceso y **Loop Guard**; puertos sin uso, apagados.

> [!TRAP] El error que más caídas provoca
> `switchport trunk allowed vlan 30` **sustituye** la lista (se caen la 10 y la 20). Para añadir: `switchport trunk allowed vlan add 30`.

> [!QUIZ] Un usuario conecta un switch con STP activo y su puerto pasa a *err-disabled*. ¿Qué pasó y es bueno?
> **BPDU Guard** recibió una BPDU en un puerto PortFast. Es lo deseado: evita bucles y que un equipo ajeno altere STP. Tras retirarlo, `shutdown`/`no shutdown` o `errdisable recovery`.

### 1.4 Insecure routing {#insecure-routing}

**La idea en una frase:** un protocolo de enrutamiento sin autenticación acepta rutas de cualquiera que lo hable; se protege **autenticando vecinos**, **filtrando lo que aceptas** y **validando el origen con RPKI**.

> [!ANALOGY] Las señales de tráfico
> Si cualquiera puede colgar "Aeropuerto → por aquí", desvía el tráfico. Autenticar vecinos es exigir que solo el ayuntamiento ponga señales; **RPKI** es el registro firmado de quién es dueño de cada calle. *Dónde se rompe:* RPKI valida quién **origina** la ruta, no cada tramo.

> [!HOW] Controles por protocolo
> 1. **OSPF, EIGRP, IS-IS:** *key chain* con HMAC-SHA (RFC 5709 en OSPFv2; MD5 es heredado) y **passive-interface** donde no hay routers.
> 2. **BGP:** **TCP-AO** (RFC 5925), **GTSM**/TTL security (RFC 5082), filtros de prefijos y **maximum-prefix**.
> 3. **RPKI:** el titular firma una **ROA** ("AS 64500 puede originar 203.0.113.0/24, máximo /24"); el validador entrega la lista al router (RTR), que marca cada ruta **Valid**, **Invalid** o **NotFound** (**route origin validation**, RFC 6811) y **descarta las Invalid**.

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
> "IPsec evita el secuestro BGP" (protege el contenido, no el camino) y "RPKI evita cualquier manipulación" (solo valida el **origen**; un camino falsificado exige BGPsec/ASPA y filtros).

### 1.5 VPN/tunnel errors {#vpn-errors}

**La idea en una frase:** un túnel IPsec se levanta por etapas (IKE_SA_INIT, IKE_AUTH, ESP) y cada una falla por razones distintas: si sabes en qué etapa se quedó, sabes qué mirar.

> [!ANALOGY] Dos embajadas abren un canal
> Acuerdan cómo hablar en privado (**IKE_SA_INIT**), se identifican y fijan de qué hablarán (**IKE_AUTH**) y envían valijas selladas (**ESP**). *Dónde se rompe:* las embajadas no cruzan un portero que reescribe los sobres; IPsec sí (NAT), y por eso existe NAT-T.

> [!HOW] Qué viaja en cada intercambio de IKEv2 (RFC 7296)
> 1. **IKE_SA_INIT** (UDP 500, en claro): propuestas (cifrado, integridad, PRF, grupo DH), **KE**, *nonces* y **NAT detection**. Fallos: `NO_PROPOSAL_CHOSEN` o `INVALID_KE_PAYLOAD` (grupo DH).
> 2. **IKE_AUTH** (cifrado; en **UDP 4500** si hay NAT): identidades, **AUTH** (PSK o certificado) y la primera **Child SA** con sus **traffic selectors**. Fallos: `AUTHENTICATION_FAILED` (PSK, certificado caducado o no confiable, identidad) y `TS_UNACCEPTABLE` (subredes no espejo: IKE SA arriba **sin tráfico**).
> 3. **ESP** (protocolo IP 50, o UDP 4500 con **NAT-T**): si se bloquea, el túnel figura *up* y no pasa nada. **CREATE_CHILD_SA** hace los *rekeys*; **DPD** detecta peers caídos.
> 4. IKEv1: **Phase 1** (*Main/Aggressive Mode*) ≈ IKE_SA_INIT + IKE_AUTH; **Phase 2** (*Quick Mode*) ≈ Child SA.

![IKEv2 + IPsec: los intercambios, qué se negocia en cada uno y el error que delata dónde se quedó el túnel](../shared/img/w08-ike-fases.svg)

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
> Caso 1: actualiza el peer, **no** rebajes el concentrador. Contadores: envías y no recibes nada → ESP o UDP 4500 filtrado, o el otro extremo sin ruta de vuelta.

**MTU y MSS:** el túnel añade unos 50-80 bytes (IP nueva, ESP, IV, relleno, ICV y UDP con NAT-T). Un paquete de 1500 con DF que no cabe provoca un ICMP *Fragmentation Needed* (tipo 3, código 4); si un firewall lo filtra, **PMTUD** se rompe: ping y SSH funcionan, pero las transferencias grandes y los handshakes TLS con certificados grandes se cuelgan.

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
> **MSS clamping** reescribe el MSS de los SYN para que no se generen segmentos que no quepan. Además, permite el ICMP tipo 3 código 4.

> [!EXAM] Cómo lo verás en inglés
> *"Phase 1 completes but **phase 2** fails"* → propuesta ESP o **traffic selectors** (*proxy IDs*); *"...only the site **behind a NAT** device fails"* → **NAT-T** (UDP 4500); *"...**large transfers hang**"* → **MTU/MSS**.

> [!TRAP] Distractores típicos
> "Habilita *aggressive mode* o DH grupo 2" (rebaja el concentrador para todos) y "abre ESP" cuando hay NAT (con NAT-T, ESP viaja en UDP 4500).

> [!QUIZ] La IKE SA está *READY*, pero no hay Child SA y el log dice `TS_UNACCEPTABLE`. ¿Qué cambias?
> Los **traffic selectors**: las subredes de un extremo deben ser el espejo de las del otro. La autenticación ya funcionó: no toques la PSK.

## 2. Network ACL issues {#acl}

**La idea en una frase:** una ACL se evalúa **de arriba abajo**, gana la **primera coincidencia** y lo que no coincide cae en el **implicit deny**; casi todos sus fallos son de **orden**, **dirección** o **estado**.

> [!ANALOGY] El portero con una lista
> Obedece la **primera** línea que encaja contigo. Si la 1 dice "pasa todo IT" y la 3 "no pase Juan (de IT)", Juan entra siempre: la 3 está **[[shadowed|sombreada]]**. Al final, una línea invisible: "los demás, no". *Dónde se rompe:* un portero preguntaría; la ACL nunca interpreta.

> [!HOW] Cómo se evalúa y qué mirar
> 1. Solo cuenta la ACL de **esa interfaz y esa dirección** (`in`/`out`).
> 2. Por **número de secuencia**, la primera coincidencia decide y **se acaba**; si ninguna coincide, **implicit deny**, sin contador.
> 3. **Stateless:** una ACL de router o una **NACL** de AWS no recuerdan conexiones; la respuesta (443 → puerto efímero) necesita su **propia** regla. Un *security group* o un firewall stateful la permiten solos.
> 4. **Contadores** (`show access-lists`): 0 coincidencias = sombreada, mal ubicada o sobrante.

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
> La 30 no muestra contador: 10.20.9.50 ya encaja en la 10. **NACL:** con salida solo TCP 443, las respuestas al puerto efímero (1024-65535) mueren en la regla `*` *deny*.

> [!EXAM] Cómo lo verás en inglés
> *"A deny rule shows **zero hits**"* → **rule shadowing**; *"...inbound is allowed but clients **time out**; **stateless** ACL"* → **return traffic** (*ephemeral ports*). Colocaciones: *resequence the ACL*, *apply the ACL inbound*.

> [!TRAP] Distractores típicos
> Añadir la regla **al final** (queda detrás del permiso amplio) y fiarse de `established` para el retorno (solo mira ACK/RST, [semana 04](../semana-04-arch-resilient/teoria.md#firewall)).

> [!QUIZ] Alguien metió `permit ip any any` en la posición 5 "por una urgencia". ¿Cómo lo detectas sin leer cada ACL?
> **Comparando con la baseline** (§1.1) y con los contadores: la 5 acapara coincidencias y las de debajo dejan de crecer.

## 3. IPS/IDS issues {#ids-ips}

Base: [semana 04 §3](../semana-04-arch-resilient/teoria.md#ids-ips). Aquí: por qué un buen sensor **no detecta** o **detecta de más**.

> [!ANALOGY] El perro detector del aeropuerto
> Bien entrenado (**reglas**) y bien situado (**placement**) encuentra la droga; sin el olor nuevo (**lack of rules**) no la nota; mal entrenado ladra al champú (**false positive**); en la puerta equivocada calla (**false negative**); y no huele una maleta sellada (**tráfico cifrado**). *Dónde se rompe:* al IDS sí se le "suprime" para un pasajero concreto.

> [!HOW] Los cuatro problemas y su arreglo
> 1. **Rule misconfigurations:** `HOME_NET` sin la subred nueva (las reglas `$EXTERNAL_NET -> $HOME_NET` no coinciden), `HTTP_PORTS` incompleto, `alert` donde tocaba `drop`. Prueba con `suricata -T`.
> 2. **Lack of rules:** firmas sin actualizar (`suricata-update`) o protocolos sin cobertura (OT, DNS): añade **NDR** y reglas locales.
> 3. **False positives / false negatives:** un FP en un IPS es una **caída de servicio**. Afina con **suppression** estrecha (una firma, un origen) o **threshold**, nunca desactivando una categoría; un IPS nuevo empieza en modo detección.
> 4. **Placement:** ver **ambos sentidos**, estar **tras** la terminación TLS para ver contenido, **antes** del NAT para ver la IP interna, y no colgar de un SPAN saturado.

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
> "IPS en fail-open" contra falsos positivos (cambia la reacción ante fallos, no la precisión) y "subir el umbral de severidad global" (cambia FP por FN en todas las firmas).

> [!QUIZ] El sensor cuelga de un SPAN del core y, tras activar un segundo ISP, las alertas HTTP caen casi a cero. ¿Hipótesis?
> **Asimetría**: la vuelta ya no pasa por ese core y las firmas con `flow:established` no coinciden. Arreglo: taps en ambos caminos o un *packet broker*.

## 4. Observability {#observability}

**La idea en una frase:** **observability** es poder responder preguntas nuevas sobre la red con lo que exporta: **flujos** (quién habló con quién y cuánto), **paquetes** (qué se dijeron) y **telemetría** (cómo está cada equipo).

| Fuente | Qué da | Qué no da | Úsala para |
|---|---|---|---|
| **NetFlow v9 / IPFIX** (RFC 7011), **sFlow**, *VPC flow logs* | 5-tuple, bytes, paquetes, tiempos, flags | Contenido | Exfiltración, *beaconing*, DDoS, baselines |
| **Packet capture** (tcpdump, Wireshark) | Todo, hasta el payload si no va cifrado | Escala | Forense, handshakes, IKE, DNS |
| **Telemetry**: gNMI (*streaming*), **SNMPv3** *authPriv*, syslog sobre TLS | CPU, memoria, tablas de estado, errores | Contexto de usuario | Ver el agotamiento antes que el usuario |

> [!REAL] Un flujo y una captura acotada
> ```text
> 2 111122223333 eni-0a1b2c3d 10.0.1.25 198.51.100.77 49152 443 6 6800 9421337 1796112000 1796112060 ACCEPT OK
> $ sudo tcpdump -ni eth0 -w ike.pcap 'host 198.51.100.20 and (udp port 500 or udp port 4500 or ip proto 50)'
> ```
> El flujo (VPC Flow Logs): 9,4 MB hacia una IP externa en un minuto. La captura guarda solo el IKE/IPsec de un peer.

> [!EXAM] Pistas
> *"...every host that contacted the C2 IP **in the last 90 days**, at low cost"* → **flow data**; *"...**exactly what was sent**"* → **packet capture**; *"...router CPU in real time"* → **streaming telemetry**. **Trampa:** SNMPv2c con comunidad `public`.

## 5. DNS security {#dns}

### 5.1 Resolución recursiva paso a paso {#dns-recursiva}

**La idea en una frase:** tu equipo (*stub resolver*) pregunta a un **recursive resolver**, que recorre la jerarquía (raíz → TLD → **authoritative**) y guarda la respuesta en **caché** durante el TTL; cada control DNS actúa en un punto de ese camino.

> [!HOW] El viaje de una consulta
> 1. El stub pide "A de `www.example.com`" a su resolver (53, o DoT/DoH); si está en caché, responde ya.
> 2. Un **root server** da una **referral** a los NS de `.com` (y su DS); `.com`, la referral a los NS de `example.com`.
> 3. El authoritative responde (con RRSIG si la zona está firmada); el resolver valida, guarda en caché y contesta.

![Resolución recursiva: el resolver pregunta a raíz, TLD y authoritative; dónde actúan DNSSEC, RPZ/sinkhole, DoH/DoT y la restricción de zone transfers](../shared/img/w08-dns-recursiva.svg)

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
> En el **DNS cache poisoning** un resolver guarda una respuesta falsificada y la sirve a todos; se previene **validando DNSSEC en el resolver**, con puerto e ID aleatorios (software al día), sin resolvers abiertos y con la recursión limitada a tus clientes.

### 5.2 DNSSEC {#dnssec}

**La idea en una frase:** **DNSSEC** (RFC 4033-4035) firma los datos DNS para que un resolver que valida compruebe que la respuesta viene de la zona correcta y no se alteró. No cifra nada.

> [!ANALOGY] La cadena de notarios
> Cada zona sella sus documentos (**RRSIG**) con su sello (**DNSKEY**); el notario superior (la zona padre) publica y sella la huella del sello del hijo (**DS**). Subes hasta el notario mayor (la raíz), cuyo sello traes de casa (**trust anchor**). *Dónde se rompe:* un notario guarda secretos; DNSSEC no da confidencialidad.

> [!HOW] Los registros y la validación
> 1. **DNSKEY:** la **ZSK** (flags 256) firma los registros y la **KSK** (flags 257), el conjunto DNSKEY.
> 2. **RRSIG:** firma de cada conjunto de registros, con **inicio y expiración**; **NSEC/NSEC3** prueban que un nombre **no existe**.
> 3. **DS**, en la zona **padre**: hash de la KSK del hijo, firmado por el padre.
> 4. Se valida hasta la KSK de la raíz, el **trust anchor** (RFC 5011 lo actualiza). Todo bien → flag **AD**; algo falla → **SERVFAIL**.

![DNSSEC chain of trust: RRSIG, DNSKEY (ZSK y KSK) y DS enlazan cada zona con su padre hasta el trust anchor de la raíz](../shared/img/w08-dnssec-cadena.svg)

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
> Con `+cd` el dato llega: **el registro existe; falla la validación**. La RRSIG expiró el 25-11-2026 (primer sello: expiración) porque se detuvo la re-firma automática. Otras causas: un **DS del padre que no coincide** y el **reloj** del resolver.

> [!WHY] ¿Qué protege y qué no?
> Protege **integridad y origen** de los datos DNS hasta el resolver que valida. No da **confidencialidad** (DoT/DoH), no frena un **DDoS** (las respuestas firmadas amplifican más) ni cubre el tramo stub → resolver si el cliente no valida.

> [!EXAM] Cómo lo verás en inglés
> *"...responses are **authentic** and not **tampered** with"* → **DNSSEC**; *"...queries stay **private**"* → **DoT/DoH**; *"...only **validating** resolvers return SERVFAIL"* → **expired RRSIG** o **DS mismatch**. Colocaciones: *sign the zone*, *roll the KSK*.

> [!TRAP] Distractores típicos
> "DNSSEC cifra las consultas" (las firma) y "desactiva la validación en el resolver" (deja sin protección a toda la empresa; como mucho, un *negative trust anchor* temporal para esa zona).

> [!QUIZ] Migráis la zona firmada a otro proveedor DNS y al día siguiente "media Internet" no os resuelve. ¿Qué olvidasteis?
> Actualizar el **DS** en el registrador: los resolvers que validan ven un DS que no corresponde a la nueva KSK (SERVFAIL); los que no validan siguen resolviendo.

### 5.3 Sinkholing {#sinkholing}

**La idea en una frase:** un **[[DNS sinkhole|sumidero DNS]]** hace que tu resolver conteste a dominios maliciosos conocidos con una IP tuya (o NXDOMAIN): el malware no llega a su C2 y los equipos que tocan el sumidero **delatan su infección**.

> [!HOW] Cómo se monta
> 1. Carga *threat intelligence* en una **response policy zone (RPZ)** del resolver interno.
> 2. Acción: `CNAME .` → NXDOMAIN; un `A` → IP del sinkhole, que registra cada conexión; `CNAME rpz-passthru.` → excepción.
> 3. Obliga a usar tu resolver (bloquea DNS saliente salvo desde él) y correlaciona en el SIEM consulta + conexión al sinkhole.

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
> *"...identify infected hosts **and** block C2 lookups"* → **sinkhole/RPZ**. **Trampa:** no sirve si el equipo usa otro resolver (DoH) o el malware usa IPs fijas: añade *egress filtering*.

### 5.4 Zone transfers {#zone-transfers}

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
> En Windows DNS: *Only to servers listed on the Name Servers tab*.

> [!EXAM] Pistas
> *"...an external host was able to **enumerate** all DNS records"* → **restrict zone transfers** (secundarios + **TSIG**, RFC 8945). **Trampas:** "bloquear TCP 53" rompe la resolución (TCP 53 también lleva respuestas grandes) y "firmar con DNSSEC" no oculta nada.

### 5.5 DoH, DoT y la visibilidad {#doh-dot}

**La idea en una frase:** **DoT** (TCP 853, RFC 7858) y **DoH** (443, RFC 8484) cifran el tramo stub → resolver; protegen la privacidad, pero si navegadores o malware los usan contra resolvers públicos, **pierdes el sinkhole, las políticas y los logs DNS**.

> [!HOW] Recuperar el control sin renunciar al cifrado
> 1. Ofrece tú el cifrado: resolvers internos con DoT/DoH.
> 2. Política en los equipos gestionados (directiva `DnsOverHttpsMode` de Chrome y Edge, Windows); Firefox desactiva su DoH por defecto si tu resolver da NXDOMAIN al dominio canario `use-application-dns.net`.
> 3. Bloquea el 853 saliente y los endpoints DoH públicos conocidos; para lo que escape, EDR.

> [!EXAM] Pistas
> *"...after a browser update, the sinkhole stopped seeing user lookups"* → **DoH** → política en el endpoint + bloquear DoH externo + DoH interno. **Trampa:** bloquear UDP 53 no frena DoH.

## 6. Email security {#email}

### 6.1 Dos remitentes en cada correo {#email-sobres}

El **envelope sender** (*RFC5321.MailFrom*, el `MAIL FROM` de SMTP, que acaba en `Return-Path`) y el **header From** (*RFC5322.From*, el que ve el usuario) pueden ser dominios distintos, como el remite del sobre y la firma de la carta: el cartero mira el sobre; el lector, la carta.

### 6.2 SPF {#spf}

**La idea en una frase:** **SPF** (RFC 7208) publica en DNS qué IPs pueden enviar para el dominio del **envelope**; el receptor compara con esa lista la IP que le conecta.

> [!HOW] El registro, pieza a pieza
> - **Un único** TXT que empieza por `v=spf1`; dos registros SPF → **permerror**.
> - **Mecanismos** hasta la primera coincidencia: `ip4:`/`ip6:`, `a`, `mx`, `include:` (el SPF de otro dominio, p. ej., tu proveedor), `exists:`, `ptr` (obsoleto) y `all`.
> - **Qualifiers:** `+` pass (por defecto), `-` **fail**, `~` **softfail**, `?` neutral.
> - **Límite de 10 consultas DNS**, contando las anidadas: suman `include`, `a`, `mx`, `ptr`, `exists` y `redirect`; `ip4`, `ip6` y `all`, no. Pasarse → **permerror** (para DMARC, SPF no pasa).

> [!REAL] Un SPF sano y cómo auditarlo
> ```text
> $ dig +short TXT example.com
> "v=spf1 ip4:198.51.100.0/27 include:spf.mailer.example.net include:_spf.crm.example.org -all"
> $ dig +short TXT spf.mailer.example.net
> "v=spf1 ip4:192.0.2.0/25 include:spf2.mailer.example.net ~all"
> ```
> Cuenta cada `include` y lo que contenga (aquí, 3 consultas más las de `_spf.crm`). Para bajar: `ip4:` en lugar de `a`/`mx` y fuera proveedores que ya no usas.

> [!WHY] ¿`-all` o `~all`?
> `-all` dice "otra IP es ilegítima, puedes rechazar"; `~all`, "probablemente ilegítima, marca". Con `-all`, algunos receptores rechazan **antes** de mirar DKIM y DMARC, y un reenvío legítimo se pierde; por eso muchos usan `~all` y dejan decidir a **DMARC**. En el examen: `-all` = **hard fail**, `~all` = **soft fail**.

### 6.3 DKIM {#dkim}

**La idea en una frase:** **DKIM** (RFC 6376) firma el cuerpo y cabeceras elegidas con la clave privada de un dominio (`d=`); el receptor obtiene la pública del DNS con el **selector** (`s=`) y comprueba que nada cambió.

> [!HOW] Firma y verificación
> 1. El emisor calcula el hash del cuerpo (`bh=`), firma ese hash con las cabeceras de `h=` (siempre `From`) y añade `DKIM-Signature`.
> 2. El receptor consulta el TXT de `<selector>._domainkey.<dominio>` (clave en `p=`): `dkim=pass` = **ese dominio** firmó y nada cambió.
> 3. Los **selectores** permiten una clave por proveedor y rotar sin cortes. RSA de 2048 bits (mínimo 1024, RFC 8301) o Ed25519.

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

**La idea en una frase:** **DMARC** (RFC 7489) publica en `_dmarc.<dominio>` qué hacer cuando un correo con tu dominio en el **From visible** no supera una autenticación **alineada** (SPF o DKIM), y adónde enviarte informes.

> [!ANALOGY] El control de pasaportes
> SPF comprueba que el avión salió de un aeropuerto autorizado; DKIM, que el equipaje lleva un precinto válido. El agente pregunta lo que importa: **¿el nombre del pasaporte es el del billete?** Eso es la **[[alignment|alineación]]**: el dominio que autenticó SPF o DKIM debe ser el del From. *Dónde se rompe:* en DMARC basta con **uno** de los dos alineado.

> [!HOW] Cómo decide el receptor
> 1. Toma el dominio del **From** y consulta `_dmarc.example.com`.
> 2. **SPF alineado:** pass **y** el dominio del `MAIL FROM` coincide con el del From. **DKIM alineado:** pass **y** `d=` coincide con el del From.
> 3. **Relaxed** (`aspf=r`, `adkim=r`, por defecto): basta el mismo dominio organizativo (`news.example.com` alinea con `example.com`); **strict** (`s`): idéntico.
> 4. Uno alineado → **dmarc=pass**; ninguno → `p=`: **none** (solo informa), **quarantine** o **reject**; `sp=` para subdominios y `pct=` para un porcentaje.
> 5. **rua:** informes agregados diarios por IP de origen (tu inventario de quién envía en tu nombre); **ruf:** informes de fallo por mensaje.

![SPF, DKIM y DMARC: qué identidad comprueba cada uno y cómo DMARC exige alineación con el From visible](../shared/img/w08-email-auth.svg)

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
> | Solo con… | Qué queda abierto |
> |---|---|
> | SPF | Valida el envelope, no el From; y se rompe al reenviar |
> | DKIM | Prueba que **algún** dominio firmó, no que sea el del From, ni qué hacer si falla |
> | + DMARC | Ata la autenticación al From visible, dicta la política e informa |

> [!EXAM] Cómo lo verás en inglés
> *"SPF and DKIM pass but **DMARC fails**"* → **alignment** → **custom DKIM** o **custom return-path**; *"...deploy DMARC **without disrupting** mail"* → `p=none` + **rua** → `quarantine` → `reject`; *"...emails **impersonating our domain**"* → **`p=reject`**.

> [!TRAP] Distractores típicos
> "Añadir el `include:` del proveedor a mi SPF" cuando el `MAIL FROM` es suyo (SPF ya pasa, para **su** dominio: sigue sin alinear) y "directo a `p=reject`" (bloqueas remitentes legítimos que aún no conoces).

> [!NOTE] Dominios parecidos (lookalike) y BEC
> Un **lookalike domain** (`exarnple.com`) puede tener SPF, DKIM y DMARC perfectos: tu DMARC solo protege tu dominio. Contra el **business email compromise (BEC)**: **concienciación**, **etiqueta de remitente externo**, monitorización y registro defensivo de dominios parecidos y **verificación de pagos por otro canal**.

### 6.5 Leer las cabeceras {#email-headers}

> [!HOW] Leer como un analista
> 1. Cada servidor **añade** su `Received:` **arriba**: léelos **de abajo arriba** y confía solo en los de **tu** infraestructura.
> 2. El salto de tu MX muestra la **IP real** que entregó el correo: la que evaluó SPF.
> 3. `Authentication-Results:` (RFC 8601) resume SPF (`smtp.mailfrom`), DKIM (`header.d`, `header.s`) y DMARC (`header.from`).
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
> SPF y DKIM pasan para `mailer.example.net`, pero el From es `example.com`: nada alinea. Arreglo: que el proveedor firme con `d=example.com` y use un return-path como `bounce.example.com`.

### 6.6 S/MIME vs TLS {#smime}

**La idea en una frase:** **TLS** (STARTTLS entre servidores) cifra el correo **salto a salto**; **S/MIME** (RFC 8551) firma o cifra **el propio mensaje**, de extremo a extremo, con certificados X.509 de las personas.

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

Base: [semana 01, TLS 1.3](../semana-01-fundamentos/teoria-cripto-pki.md#tls). Aquí: **qué se rompe y cómo se ve**.

> [!ANALOGY] Un edificio con tres puertas
> ¿Hay camino? (TCP). ¿Hablamos el mismo idioma? (versión y *cipher suite*). ¿Tu credencial es válida, vigente, de confianza y con **tu** nombre? (certificado). Cada error dice en qué puerta te quedaste. *Dónde se rompe:* un vigilante te deja pasar "por esta vez"; en TLS, saltarse la tercera puerta (`-k`) anula la protección.

> [!HOW] El orden de diagnóstico
> 1. **Conectividad:** sin `Connected to …` en `curl -v`, es red, ACL o DNS.
> 2. **Versión:** alerta **protocol_version (70)**. **Cipher suite:** alerta **handshake_failure (40)** y `no shared cipher` en el servidor.
> 3. **SNI:** sin `-servername`, llega el certificado por defecto, de otro sitio.
> 4. **Cadena y fechas:** caducado (`num=10`), aún no válido (`num=9`: el **reloj** del cliente), cadena incompleta (`num=20`/`21`), raíz privada desconocida (`num=19`).
> 5. **Nombre:** el **SAN** debe contener el host (el CN ya no cuenta). Después, **revocación** (`num=23`) y **EKU**.

![TLS troubleshooting: árbol de decisión con la salida de openssl s_client y curl -v que delata cada causa](../shared/img/w08-tls-arbol.svg)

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
> **Caducado** → renovar y **automatizar** (ACME) con alertas: la validez máxima pública baja por etapas (200 días desde marzo de 2026, 47 en 2029). **Un solo certificado en la cadena** → enviar la *full chain*. **Nombre** → reemitir con el SAN correcto.

### 7.1 Cipher mismatch {#cipher-mismatch}

**La idea en una frase:** el cliente ofrece sus suites en el ClientHello y el servidor elige una de las suyas; si las listas no se cruzan, no hay conexión. Pasa al **endurecer un lado sin el otro**.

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

> [!HOW] Arreglarlo sin rebajar la seguridad
> 1. Inventaría qué ofrece cada lado (`ssl-enum-ciphers`, testssl.sh).
> 2. Servidor: **TLS 1.2 y 1.3** con **ECDHE + AEAD**; fuera RC4, 3DES, CBC con SHA-1 e intercambio RSA estático (sin *forward secrecy*).
> 3. ¿Cliente legacy imposible de actualizar (OT, escáner de mano)? **No** reabras TLS 1.0 para todos: aíslalo tras un proxy de terminación TLS en un segmento controlado (control compensatorio) con fecha de retirada.

> [!EXAM] Cómo lo verás en inglés
> *"...after **disabling TLS 1.0**, the scanners cannot connect"* / *"**no shared cipher**"* → **cipher mismatch** → actualizar o aislar el cliente; *"...works in the browser but fails in the Java client"* → **incomplete chain**; *"...errors only on some laptops"* → **reloj** (NTP).

> [!TRAP] Distractores típicos
> "Desactiva la verificación" o `curl -k` (quitan síntoma y protección) y "compra un certificado EV" (no toca las suites ni la cadena).

> [!QUIZ] Sin `-servername`, `s_client` devuelve el certificado de `default.hosting.example`; con `-servername shop.example.com`, el correcto. ¿Qué clientes fallarán?
> Los que **no envían SNI** (bibliotecas o equipos muy antiguos): reciben el certificado por defecto → *name mismatch*. Arreglo: cliente con SNI o IP/listener dedicado.

## 8. PKI issues {#pki-issues}

Base: [cadena de confianza](../semana-01-fundamentos/teoria-cripto-pki.md#cadena-de-confianza) y [revocación](../semana-01-fundamentos/teoria-cripto-pki.md#revocacion). Fallos típicos:

| Síntoma | Causa probable | Arreglo |
|---|---|---|
| Falla solo en contenedores, Linux o Java | Raíz privada ausente del trust store | Distribuirla (GPO, MDM, imagen base) |
| Todo falla el mismo día | Caducó una **intermedia** o la raíz | Alertas de caducidad de toda la cadena |
| Lentitud o fallos con *hard-fail* | **CDP/OCSP** inaccesibles | Publicarlos accesibles; *OCSP stapling* |
| 802.1X o mTLS rechaza un certificado "válido" | **EKU** inadecuado (falta *clientAuth*) | Corregir la plantilla y reemitir |
| El servicio no arranca tras renovar | La clave privada no es la del certificado | Comparar las claves públicas |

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

**La idea en una frase:** un algoritmo fuerte mal usado es débil; el fallo suele estar en la **configuración** o en el **código**, no en las matemáticas.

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

**La idea en una frase:** un **DDoS** agota un recurso (ancho de banda, tabla de estado, CPU, conexiones) y la defensa es una **arquitectura por capas** contratada y ensayada **antes**: nada on-premises absorbe solo un ataque volumétrico.

> [!ANALOGY] La autopista y el peaje
> Con 100 000 coches ante cuatro cabinas, la cola empieza kilómetros antes: hay que desviar tráfico **antes** de la autopista (scrubbing, anycast), filtrar en la entrada (rate limiting) y agilizar cada cabina (SYN cookies, caché). *Dónde se rompe:* en capa 7 cada "coche" parece un cliente legítimo; hay que mirar comportamiento (WAF, *bot management*).

> [!HOW] Capas de mitigación
> 1. **Tipos, por su nombre:** *volumetric* (inundación UDP, **amplificación** DNS/NTP), *protocol* (**SYN flood**) y *application layer* (inundación HTTP).
> 2. **Upstream:** **scrubbing** (desvío por BGP o DNS; vuelve limpio, a menudo por GRE) y **RTBH**/Flowspec con el ISP.
> 3. **Borde:** **CDN/anycast** reparte el ataque y **oculta el origen**.
> 4. **Perímetro:** **rate limiting**, **SYN cookies** (sin estado hasta completar el handshake), WAF y **CoPP** para la CPU de los routers.
> 5. **Aplicación:** **autoscaling** con tope de gasto y caché. Y **no seas reflector:** **BCP 38**, sin resolvers abiertos.

![DDoS mitigation: capas desde el ISP y el scrubbing hasta la aplicación, y qué tipo de ataque frena cada una](../shared/img/w08-ddos-capas.svg)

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
> "Más ancho de banda" (el atacante escala más barato), "bloquear las IPs una a una" (son miles) y "autoscaling ilimitado" (cambias la caída por la factura).

### 10.1 Resource exhaustion {#resource-exhaustion}

No siempre hay atacante: el **[[resource exhaustion|agotamiento de recursos]]** nace también de una mala configuración o del crecimiento. Recursos típicos: **tabla de estado** del firewall o de NAT (puertos de PAT), **CPU del plano de control**, memoria, **DHCP pool** (agotado por clientes falsos: DHCP snooping y port security), conexiones de la aplicación y disco de logs lleno (¡el syslog deja de registrar!). Se detecta con **telemetría y baselines** (§4) y se previene con límites por origen, *timeouts* adecuados y alertas al 80 %.

> [!QUIZ] El firewall perimetral rechaza conexiones nuevas, la CPU está al 30 % y `show conn count` marca el máximo. ¿Qué miras?
> La **tabla de conexiones**, llena: SYN flood o conexiones zombi por *timeouts* largos. Protección SYN (*TCP intercept*/SYN cookies), límites por origen y *timeouts*; si es volumétrico, scrubbing.

## 11. Comparativas y decisiones {#decisiones}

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
