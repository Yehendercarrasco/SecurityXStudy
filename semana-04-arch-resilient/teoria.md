# Semana 04 — Sistemas resilientes, SDLC seguro y controles de arquitectura (Resilient systems, secure SDLC & architecture controls)

> [!KEY] Qué vas a dominar
> Diseñar como un arquitecto: dónde colocar cada componente de seguridad y qué pasa cuando falla, cómo hacer que un servicio aguante caídas, cómo meter seguridad en todo el ciclo de vida del software y qué controles integrar para reducir la superficie de ataque, detectar intrusos y proteger los datos. Es el bloque con más peso del dominio 2 y el favorito de las PBQ *"drag the component to the correct location"*.
> **Objetivos CAS-005:** 2.1 (*Given a scenario, analyze requirements to design resilient systems*), 2.2 (*Given a scenario, implement security in the early stages of the systems life cycle and throughout subsequent stages*) y 2.3 (*Given a scenario, integrate appropriate controls in the design of a secure architecture*).

:::toc

## 0. Fundamentos previos {#fundamentos}

> [!TIP] Repaso exprés
> Si algo de esta sección te suena nuevo, repásalo en la Semana 00: [Network+ · dispositivos de red](../semana-00-nivelacion/teoria-network-plus.md#np-dispositivos) · [Network+ · switching y VLAN](../semana-00-nivelacion/teoria-network-plus.md#np-switching) · [Network+ · routing y ACL](../semana-00-nivelacion/teoria-network-plus.md#np-routing) · [Security+ · arquitectura y resiliencia](../semana-00-nivelacion/teoria-security-plus.md#sp-arquitectura).

| Concepto | Qué significa | Por qué importa |
|---|---|---|
| **Inline** vs **out-of-band** | Inline: el tráfico atraviesa el dispositivo. Out-of-band: recibe una copia | Solo lo inline bloquea, y solo lo inline tumba el servicio si falla |
| **North-south** vs **east-west** | N-S: Internet ↔ data center. E-W: entre sistemas internos | El intruso se mueve E-W (*lateral movement*) |
| **L3/L4** vs **L7** | IP, puertos, TCP/UDP frente a HTTP, DNS, SMTP | Un firewall clásico ve "TCP 443"; un WAF ve `POST /login` con `' OR 1=1--` |
| **TLS termination** | Donde se descifra TLS | Solo se inspecciona lo descifrado |
| **Fail-open** vs **fail-closed** | Si el control falla, ¿deja pasar o bloquea? | Disponibilidad frente a seguridad |

Métricas (§11): **RTO** (*Recovery Time Objective*, cuánto puedes estar caído) y **RPO** (*Recovery Point Objective*, cuántos datos puedes perder, medido en tiempo). **High availability (HA)** evita la caída; **disaster recovery (DR)** te recupera cuando ya caíste. Y todo lo inline es un [[single point of failure|punto único de fallo]] (SPOF) potencial, salvo que lo dupliques.

## 1. Cómo razonar la colocación de componentes {#colocacion}

**La idea en una frase:** cada componente es un par de ojos en una posición fija: solo ve lo que pasa por donde está y solo decide sobre lo que entiende. Para cada uno pregúntate **¿qué ve?, ¿qué decide?, ¿dónde va?, ¿qué pasa si falla?**: esas cuatro preguntas resuelven casi cualquier PBQ de ubicación.

> [!ANALOGY] El aeropuerto
> La valla y las puertas son el **firewall**. El escáner por el que *tienes que pasar* es el **IPS**: si detecta algo, no pasas; si se avería, o se para la fila o se pasa sin escanear. Las cámaras son el **IDS**: ven una copia de todo y avisan, pero no detienen a nadie. El control de pasaportes es el **NAC**; el mostrador que atiende *en nombre* de la aerolínea, el **reverse proxy**; y la sala de control que recibe las grabaciones, el **SIEM** alimentado por **collectors**.
> *Dónde se rompe:* el tráfico cifrado es una maleta opaca: nadie ve su contenido si no se descifra TLS.

![Arquitectura de referencia: dónde va cada componente de 2.1 (línea continua = tráfico inline; discontinua = copias y logs)](../shared/img/w04-arquitectura-referencia.svg)

> [!EXAM] Cómo lo verás en inglés
> - Verbos: *deploy inline*, *place in front of*, *mirror traffic to*, *install a network tap*, *terminate TLS at*, *forward logs to the SIEM*.
> - Pistas: *"must not introduce latency"* → out-of-band; *"must block"* → inline; *"encrypted traffic"* → ¿dónde se termina TLS?

## 2. Firewalls: stateless, stateful y NGFW {#firewall}

**La idea en una frase:** un **firewall** decide qué conexiones se permiten entre zonas; los tipos se diferencian en *cuánto recuerdan* y *cuánto entienden*.

> [!ANALOGY] El portero con y sin libreta
> El **stateless firewall** (un ACL de router) es un portero sin memoria que mira a cada persona contra la lista. El **stateful** lleva una libreta: apunta "Ana salió hacia el servidor X" y, cuando alguien vuelve diciendo ser la respuesta de X para Ana, lo comprueba. El **NGFW** además entiende idiomas: sabe que eso que va por el 443 es BitTorrent y que el usuario es `ana@corp`.
> *Dónde se rompe:* la libreta tiene páginas finitas: un SYN flood que llena la **state table** agota al portero.

> [!HOW] Qué ocurre con cada paquete
> 1. **Stateless:** reglas de arriba abajo, gana la **primera coincidencia**. Como no sabe si el paquete pertenece a una conexión, las respuestas exigen reglas amplias: el `established` de Cisco solo mira si trae ACK o RST, algo fácil de fabricar.
> 2. **Stateful:** el primer paquete (SYN) se evalúa contra las reglas y, si pasa, crea una entrada en la **state table** (5-tuple + estado TCP). Las respuestas se validan contra esa entrada; un ACK "huérfano" se descarta.
> 3. **NGFW:** identifica la **aplicación** sin importar el puerto, asocia IP con **usuario** (AD/IdP), puede descifrar TLS e integra IPS, filtrado de URL y *threat intelligence*.
> 4. Todo termina en **implicit deny** (*default deny*): lo que no está permitido, se bloquea.

```bash iptables: stateful con default deny
# política por defecto: denegar
iptables -P INPUT DROP
# aceptar las respuestas de conexiones que ya conoce la state table
iptables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT
# permitir solo conexiones nuevas al 443
iptables -A INPUT -p tcp --dport 443 -m conntrack --ctstate NEW -j ACCEPT
```

> [!WHY] ¿Por qué default deny?
> Con *default allow*, cada servicio olvidado queda expuesto sin que nadie lo note; con *default deny*, el error típico es "algo no funciona", que se ve y se corrige.

**Dónde va:** perímetro (N-S), entre segmentos (**internal segmentation firewall**, E-W), nube (los *security groups* son stateful) y host; y filtra también la salida (**egress filtering**) para cortar el *command and control*. **Si falla:** normalmente fail-closed, por eso va en **HA pair** con la state table sincronizada.

> [!EXAM] Cómo lo verás en inglés
> - *"...block traffic based on the **application** regardless of port"* / *"...per **user identity**"* → **NGFW**. *"...return traffic is automatically allowed"* → **stateful**.
> - *"...restrict **east-west** traffic between the web and database tiers"* → **internal segmentation firewall**. Colocaciones: *implicit deny*, *rule shadowing*, *egress filtering*.

> [!TRAP] Distractores típicos
> - "El NGFW sustituye al WAF": reconoce la aplicación, pero no la lógica de *tu* web (parámetros, sesiones, OWASP Top 10).
> - Un `deny` específico debajo de un `permit` amplio nunca se aplica; y las reglas `any any` "temporales" se corrigen con **change management** y revisiones periódicas.

> [!QUIZ] Un ACL permite "TCP established" desde Internet hacia la LAN. ¿Por qué es más seguro un stateful firewall?
> Porque `established` solo comprueba las flags ACK/RST, que cualquiera fabrica. El stateful solo acepta respuestas de conexiones que *vio iniciarse* desde dentro.

## 3. IDS, IPS, taps y SPAN {#ids-ips}

**La idea en una frase:** el **IDS** (*intrusion detection system*) analiza una *copia* del tráfico y avisa; el **IPS** (*intrusion prevention system*) está *en medio* y puede bloquear. El motor suele ser el mismo (Snort, Suricata): cambia **la posición**.

> [!ANALOGY] La cámara y el torniquete
> El IDS es una cámara: graba y avisa, pero no detiene a nadie y, si se apaga, la gente sigue entrando. El IPS es un torniquete: puede cerrar el paso, pero si se atasca, o no entra nadie ([[fail-closed|falla cerrado: el tráfico se detiene]]) o se deja abierto y se entra sin control ([[fail-open|falla abierto: el tráfico pasa sin inspección]]).
> *Dónde se rompe:* un IDS puede reaccionar algo (TCP resets, pedir un bloqueo al firewall), pero siempre tarde: el primer paquete ya pasó.

> [!HOW] El camino del paquete
> 1. **IDS (out-of-band):** un **network tap** o un **SPAN port** (*port mirroring*) copia el tráfico hacia el sensor, cuya interfaz de captura no tiene IP. El motor reensambla flujos, compara con firmas (*signature-based*) o con un perfil normal (*anomaly-based*) y alerta al SIEM. Latencia añadida: cero.
> 2. **IPS (inline):** el sensor está entre dos segmentos (modo *bridge* o *routed*) y cada paquete solo sale si el veredicto es *pass*; si no, *drop* o reset. Coste: latencia, throughput limitado y un nuevo SPOF.
> 3. **Fail mode:** si el IPS se cuelga o se satura, o un *bypass* deja pasar el tráfico sin inspección (**fail-open**) o el tráfico se detiene (**fail-closed**).

![IDS fuera de banda (tap/SPAN) frente a IPS inline, y qué ocurre en fail-open y fail-closed](../shared/img/w04-ids-ips-fail-modes.svg)

> [!REAL] Fail-open y fail-closed en una línea de iptables
> Según el manual de iptables, si **ningún programa escucha** en una cola NFQUEUE, sus paquetes se **descartan**; con `--queue-bypass`, la regla se comporta como `ACCEPT`:
> ```bash
> # fail-closed (zona de pagos): sin Suricata escuchando, se descarta
> iptables -I FORWARD -j NFQUEUE --queue-num 0
> # fail-open (red clínica): sin Suricata escuchando, se acepta
> iptables -I FORWARD -j NFQUEUE --queue-num 0 --queue-bypass
> # Suricata como IPS inline sobre la cola 0
> suricata -c /etc/suricata/suricata.yaml -q 0
> ```
> En appliances físicos se usa un **bypass switch** con *heartbeat*: si el IPS no responde, une los dos lados.

> [!WHY] ¿Cuándo cada modo?
> Pregunta qué duele más: ¿que el servicio se pare o que pase tráfico sin inspeccionar? En un hospital, OT o producción mandan la **disponibilidad** y la **safety** → fail-open con alerta inmediata. En una zona regulada (*cardholder data environment*) manda la **confidencialidad** → fail-closed, con el IPS en **HA** para que fallar no signifique caer.

### Taps vs SPAN {#taps-span}

| | **Network TAP** | **SPAN / port mirroring** |
|---|---|---|
| Qué es | Hardware insertado en el enlace | Función del switch que copia puertos o VLANs |
| Fidelidad | Copia **todo**, incluidas tramas con errores | Puede **descartar** copias bajo carga y no copia tramas erróneas |
| Si falla | El pasivo no necesita energía; el activo lleva relés para no cortar | No afecta a producción |
| Ideal para | Forense, enlaces críticos, cumplimiento | Visibilidad rápida, troubleshooting |

Un **network packet broker** reparte muchos taps entre varias herramientas (IDS, NDR, grabador), filtrando y deduplicando.

> [!EXAM] Cómo lo verás en inglés
> - *"...**without introducing latency** or a **single point of failure**"* → **IDS** + **tap**. *"...must **actively block**"* → **IPS inline**.
> - *"...if the device fails, patient monitoring must continue"* → **fail-open**. *"...no uninspected traffic may reach the CDE"* → **fail-closed** + HA. *"...the IDS misses packets at peak hours"* → SPAN sobresuscrito → **tap**.

> [!TRAP] Distractores típicos
> - Sensor colocado **antes** de la TLS termination: solo verá bytes opacos.
> - Un *false positive* en un IPS corta tráfico legítimo; en un IDS es ruido. Por eso el IPS nuevo empieza en **modo detección** y se ajusta (*tuning*).

> [!QUIZ] Tu IDS cuelga del SPAN de un switch con 48 puertos de 1 Gbps y puerto destino de 1 Gbps. ¿Qué predices?
> Sobresuscripción: hasta 48 Gbps hacia 1 Gbps. El switch descarta copias y el IDS sufre **false negatives** silenciosos. Solución: tap en el uplink o packet broker.

## 4. Forward proxy y reverse proxy {#proxy}

**La idea en una frase:** un **proxy** termina una conexión y abre otra en nombre de alguien; la clave es **a quién representa**: el **forward proxy** representa a los *clientes* y los oculta de Internet; el **reverse proxy** representa a los *servidores* y los oculta de los clientes.

> [!ANALOGY] El asistente de compras y la recepción del hotel
> El **forward proxy** es tu asistente de compras: la tienda le ve a él, nunca a ti, y tu empresa puede prohibirle ciertas tiendas y guardar registro de todo. El **reverse proxy** es la recepción del hotel: nadie llama directamente a las habitaciones.
> *Dónde se rompe:* el asistente no abre tus sobres; un forward proxy con [[TLS inspection|descifrar, inspeccionar y volver a cifrar]] sí, y para eso tus equipos confían en la CA corporativa.

![Forward proxy frente a reverse proxy: quién se oculta de quién](../shared/img/w04-forward-vs-reverse-proxy.svg)

> [!HOW] Mecánica
> **Forward proxy** (salida de los usuarios; como producto, **secure web gateway, SWG**):
> 1. Uso **explícito** (GPO/MDM, PAC o WPAD) o **transparente** (*intercepting proxy*).
> 2. Para HTTPS el cliente envía `CONNECT host:443`. Sin inspección solo ve el destino; con **TLS inspection** genera al vuelo un certificado firmado por la CA corporativa, descifra, inspecciona (URL, malware, DLP vía **ICAP**) y vuelve a cifrar.
> 3. Aplica la política y registra *quién* fue *adónde*.
>
> **Reverse proxy** (en la DMZ, delante de los servidores): el DNS público apunta a él; **termina TLS**, inspecciona, aplica WAF o caché, reenvía al backend adecuado y añade `X-Forwarded-For` con la IP real del cliente, ocultando la topología interna.

```nginx reverse proxy con TLS termination (nginx)
server {
    listen 443 ssl;
    server_name portal.example.com;
    ssl_certificate     /etc/nginx/tls/portal.crt;
    ssl_certificate_key /etc/nginx/tls/portal.key;
    location / {
        # backend interno, invisible desde fuera
        proxy_pass http://10.0.2.20:8080;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

> [!WHY] ¿Por qué no publicar el servidor directamente?
> Porque el reverse proxy concentra en un punto controlado lo que el servidor no debería hacer (certificados, inspección, caché) y un atacante que no ve el backend no puede atacarlo directamente. El forward proxy existe por la razón inversa: visibilidad y control de la salida.

> [!EXAM] Cómo lo verás en inglés
> - *"...inspect and filter **outbound** web traffic"*, *"log which users visited"* → **forward proxy / SWG**.
> - *"...**hide** the internal web servers"*, *"**offload** TLS"*, *"single public entry point"* → **reverse proxy**. Colocaciones: *explicit vs transparent proxy*, *TLS interception*, *TLS offloading*.

> [!TRAP] Distractores típicos
> - Reverse proxy para controlar la navegación de los empleados: dirección equivocada.
> - El **certificate pinning** rompe la TLS inspection: esas apps (y la banca o la salud, por privacidad) van en **exclusiones**.

## 5. Web application firewall (WAF) {#waf}

**La idea en una frase:** un **WAF** es un reverse proxy especializado que entiende HTTP y la semántica de la aplicación, y bloquea ataques de capa 7 (inyecciones, XSS, *path traversal*) antes de que lleguen al código.

> [!ANALOGY] El revisor de formularios
> El firewall de red mira el remitente del sobre; el WAF lee el formulario: "en *nombre* pone `' OR 1=1--`; eso no es un nombre". Usa lista negra (**negative security model**: patrones de ataque) o lista blanca (**positive security model**: solo los campos, tipos y longitudes esperados).
> *Dónde se rompe:* el revisor no sabe si *tú* puedes ver el expediente 1043 en vez del 1042: la **lógica de negocio** y la autorización por objeto se le escapan.

> [!HOW] Qué hace con cada petición
> 1. **Ve la petición en claro:** termina TLS o la recibe descifrada del load balancer o la CDN.
> 2. **Normaliza** (URL-encoding, Unicode, rutas como `/./`) para que `%27%20OR%201%3D1` no se le escape.
> 3. **Evalúa reglas.** Con el **OWASP Core Rule Set (CRS)** cada coincidencia **suma puntos** (*anomaly scoring*: CRITICAL 5, ERROR 4, WARNING 3, NOTICE 2) y se bloquea al alcanzar el umbral (por defecto **5** en peticiones y 4 en respuestas).
> 4. **Actúa:** bloquea (HTTP 403), registra o presenta un reto. **Modos:** *detection* y *blocking*; despliegue inline como reverse proxy, en la nube/CDN o como módulo del servidor web.

```apache ModSecurity: detección primero, bloqueo tras el tuning
# fase 1: registra sin bloquear y revisa los falsos positivos
SecRuleEngine DetectionOnly
# fase 2, tras crear exclusiones para el tráfico legítimo:
# SecRuleEngine On
```

> [!WHY] ¿WAF si ya hay IPS?
> El IPS busca exploits de protocolos y servicios; el WAF entiende cookies, parámetros, JSON y sesiones de *tu* aplicación, y permite el [[virtual patching|parcheo virtual: bloquear la explotación sin tocar el código]] mientras el arreglo del código llega.

> [!EXAM] Cómo lo verás en inglés
> - *"...a vulnerable **legacy web application** that cannot be fixed for six weeks"* → **WAF** + **virtual patch**. *"...SQL injection and XSS attempts"* → **WAF**.
> - *"...minimize false positives during rollout"* → **detection mode** → tuning → **blocking mode**.

> [!TRAP] Distractores típicos
> - El WAF **no arregla** el código: es un control compensatorio.
> - Contra *broken object level authorization* o el abuso de la lógica de negocio se corrige la autorización en la aplicación, no con "más reglas".

## 6. API gateway {#api-gateway}

**La idea en una frase:** el **API gateway** es la puerta única a un conjunto de APIs (a menudo microservicios): autentica a quien llama y aplica políticas comunes, dejando a cada servicio solo su lógica.

> [!HOW] Qué decide en cada llamada
> 1. **Authentication:** valida el token (firma, emisor, `exp` y `aud` de un **JWT** OAuth 2.0/OIDC), la API key o el certificado cliente (**mTLS**).
> 2. **Authorization gruesa:** ¿tiene el cliente el *scope* `orders:read` para esta ruta?
> 3. **Rate limiting y quotas:** al superarlas, **HTTP 429 Too Many Requests**, opcionalmente con `Retry-After` (RFC 6585); mitiga el *scraping* y **API4:2023 Unrestricted Resource Consumption** (OWASP API Security Top 10).
> 4. **Schema validation** contra la especificación **OpenAPI**, enrutamiento y versionado, y **logging** centralizado de cada llamada.

```nginx rate limiting en el gateway (nginx)
limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
location /api/ {
    limit_req zone=api burst=20 nodelay;
    limit_req_status 429;
    proxy_pass http://api_backend;
}
```

**Dónde va:** DMZ o borde cloud, delante de los servicios (a menudo tras el WAF o la CDN). **Si falla:** caen *todas* las APIs → HA.

> [!EXAM] Cómo lo verás en inglés
> - *"...enforce **rate limiting**, validate **OAuth tokens** and log every call **centrally** for dozens of microservices"* → **API gateway**. *"...a partner is **scraping** the API"* → cuotas por API key.

> [!TRAP] Distractores típicos
> - La autorización por objeto (**API1:2023 Broken Object Level Authorization**) va en el servicio: el gateway no sabe de quién es cada dato.
> - Una API key identifica a una *aplicación*; no autentica a un *usuario*.

## 7. Content delivery network (CDN) {#cdn}

**La idea en una frase:** una **CDN** es una red de servidores **edge** que sirven copias en caché cerca del usuario, absorben tráfico (incluido DDoS) y suelen terminar TLS y aplicar WAF en el borde.

> [!HOW] Cómo funciona
> 1. El DNS apunta a la CDN; con **anycast** la misma IP se anuncia desde muchos puntos: el usuario llega al más cercano y un ataque se diluye.
> 2. El edge **termina TLS**, aplica WAF y responde desde caché si la copia es válida (`Cache-Control`); si no (*cache miss*), la pide al **origin**.
> 3. **Origin cloaking:** el origen solo acepta conexiones de la CDN (allowlist de rangos o **authenticated origin pulls** con mTLS) y su IP no se publica. Si se filtra, el atacante se salta la CDN (**origin bypass**).

> [!EXAM] Cómo lo verás en inglés
> - *"...reduce latency for global users and **absorb volumetric DDoS**"* → **CDN**. *"...attackers are **bypassing the CDN** and hitting the origin"* → restringir el origen a la CDN y cambiar la IP expuesta.

> [!TRAP] Distractores típicos
> - La CDN termina TLS, así que ve los datos en claro: implicaciones de confianza y de **data sovereignty**.
> - Cachear respuestas con datos personales es una fuga: marca lo sensible con `Cache-Control: private, no-store`.

## 8. VPN y NAC {#vpn-nac}

### VPN {#vpn}

Una **VPN** crea un túnel cifrado y autenticado sobre una red no confiable; el **VPN concentrator** (*headend*) termina cientos de túneles.

- **Site-to-site:** une redes completas, normalmente con **IPsec/IKEv2** (UDP 500, y UDP 4500 con NAT; datos en **ESP**, protocolo IP 50).
- **Remote access:** une a un usuario, con IPsec/IKEv2 o **TLS VPN** (puerto 443, atraviesa casi cualquier firewall).
- **Split tunnel** vs **full tunnel:** con *split* solo el tráfico corporativo va por el túnel y el resto sale desde casa **sin pasar por tus controles**; con *full* todo sale por el proxy y el firewall corporativos.

**Dónde va:** borde o DMZ, y el tráfico **descifrado** que sale del concentrador debe pasar por firewall e IPS. **Si falla:** los remotos se quedan fuera → HA. *Always-on VPN* y ZTNA: semana 06.

> [!EXAM] VPN en inglés
> *"...remote users' web traffic must be **inspected by corporate controls**"* → **full tunnel**. *"...reduce headend load from video calls"* → **split tunnel** acotado a destinos de confianza. *"...connect the branch permanently"* → **site-to-site IPsec**.

### NAC {#nac}

**La idea en una frase:** el **network access control (NAC)** decide si un dispositivo entra, a qué segmento y con qué permisos, según *quién es* y *cómo está* (**posture**: parches, antivirus, cifrado).

> [!ANALOGY] El portero de la discoteca
> Pide identificación (802.1X) y revisa el código de vestimenta (posture); si no cumples, a la sala de espera (**quarantine VLAN**); y si dentro te portas mal, te saca (**post-admission**).
> *Dónde se rompe:* impresoras y cámaras no tienen "identificación" (supplicant): se las reconoce por MAC y perfil, y una MAC se falsifica.

> [!HOW] 802.1X paso a paso
> 1. El **supplicant** se conecta y el switch o AP (**authenticator**) deja el puerto *unauthorized*: solo pasa **EAPOL**.
> 2. El authenticator reenvía el diálogo EAP por **RADIUS** al **authentication server** (NAC), que valida credenciales o certificado; un agente o una comprobación sin agente evalúa la **posture**.
> 3. *Access-Accept* con atributos (VLAN dinámica, ACL) o *Access-Reject*; el equipo no conforme va a cuarentena (**pre-admission**).
> 4. **Post-admission:** si el estado cambia (el EDR detecta malware), un **RADIUS Change of Authorization** (CoA, RFC 5176) reautentica o aísla el puerto.
> 5. Sin supplicant: **MAB** (*MAC Authentication Bypass*) + *profiling* (DHCP, CDP/LLDP) hacia un segmento restringido.

```text Cisco IOS (extracto de interfaz): 802.1X + MAB y qué hacer si cae RADIUS
interface GigabitEthernet1/0/10
 switchport mode access
 authentication port-control auto
 mab
 dot1x pae authenticator
 authentication event server dead action authorize vlan 99
! fail mode: si RADIUS no responde, el puerto entra en la VLAN 99 (segmento limitado)
! en lugar de dejar sin red a toda la planta
```

> [!EXAM] NAC en inglés
> - *"...only **compliant** devices may connect"*, *"check patches and AV **before granting access**"* → NAC con **posture assessment**.
> - *"...printers do not support 802.1X"* → **MAB** + profiling + segmento restringido. *"...isolate a device **already connected**"* → **CoA**.

> [!TRAP] Distractor típico
> MAB por sí solo no es autenticación fuerte (las MAC se falsifican): úsalo con profiling y segmentación, nunca como único control.

## 9. Vulnerability scanners y collectors {#scanner-collectors}

### Vulnerability scanner {#vuln-scanner}

**Qué ve:** las respuestas a sus sondas (puertos, banners, versiones) o, con credenciales, la configuración real. **Qué decide:** nada; informa (CVE, CVSS, evidencia). **Dónde va:** *scan engines* **dentro de cada segmento** (para que firewall e IPS no distorsionen el resultado) y escaneos **externos** desde Internet. **Si falla:** sin caída, pero con puntos ciegos.

| Tipo | Cómo funciona | Cuándo |
|---|---|---|
| **Non-credentialed** | Sondea desde fuera y deduce por banners | Vista del atacante; más falsos positivos y negativos |
| **Credentialed** | Inicia sesión (SSH, SMB/WMI) y lee parches y configuración | Precisión: parches que faltan, *misconfigurations* |
| **Agent-based** | Un agente evalúa desde el host | Portátiles fuera de la red, nube efímera |
| **Passive** | Analiza el tráfico observado, sin sondear | OT y equipos médicos frágiles |

> [!EXAM] Escáneres en inglés
> *"...**many false positives** and missed patches"* → **credentialed scan**. *"...laptops rarely on the corporate network"* → **agent-based**. *"...PLCs crash when scanned"* → **passive scanning**. **Trampa:** las cuentas de escaneo son muy privilegiadas: protégelas con PAM y ubica el escáner en un segmento de gestión.

### Collectors {#collectors}

Un **collector** recibe eventos de muchas fuentes, los normaliza, los almacena temporalmente y los reenvía al SIEM: es la tubería de la detección.

- **Fuentes:** **syslog** (UDP 514, sin garantía de entrega; **syslog over TLS**, RFC 5425, puerto 6514), **NetFlow/IPFIX** (quién habló con quién, cuánto y cuándo, sin contenido), **agentes** (endpoints, Windows Event Forwarding) y **APIs** cloud/SaaS.
- **Dónde va:** cerca de las fuentes (uno por sede o segmento), en la red de gestión, con **store-and-forward** (búfer en disco) y transporte cifrado.
- **Si falla:** el negocio sigue, pero se pierden eventos justo cuando más se necesitan; por eso se vigila el pipeline (*non-reporting devices*, semana 11).

```text rsyslog: reenvío cifrado con cola en disco
*.* action(type="omfwd" target="collector01.corp.local" port="6514" protocol="tcp"
           StreamDriver="gtls" StreamDriverMode="1" StreamDriverAuthMode="x509/name"
           queue.type="LinkedList" queue.filename="fwd_q" queue.saveOnShutdown="on"
           action.resumeRetryCount="-1")
```

## 10. Load balancing {#load-balancing}

**La idea en una frase:** un **load balancer (LB)** reparte las peticiones entre varios servidores iguales tras una dirección virtual (**VIP**) y saca de la rotación a los que fallan (**health checks**): convierte servidores frágiles en un servicio resiliente.

> [!ANALOGY] El jefe de sala del restaurante
> Reparte a los clientes entre camareros: al que tiene menos mesas (*least connections*) o por turnos (*round robin*); cada poco comprueba que sigan en pie (*health check*) y, si uno cae, deja de mandarle mesas. Si un cliente quiere "su" camarero, lo sienta con él (*session persistence*).
> *Dónde se rompe:* si el camarero cae con tu pedido apuntado en *su* libreta (sesión en la memoria del servidor), el siguiente no sabe qué pediste: las sesiones deben vivir fuera del servidor.

> [!HOW] Qué ocurre por dentro
> 1. **L4 vs L7:** el LB de **capa 4** reparte conexiones TCP/UDP por IP y puerto sin ver el contenido; el de **capa 7** termina HTTP/TLS, ve URL, cabeceras y cookies, y puede enviar `/api` a un pool e `/img` a otro.
> 2. **Algoritmos:** *round robin*, *weighted*, *least connections*, *least response time*, *source IP hash*.
> 3. **Health checks:** activos (pide `GET /healthz` cada N segundos y espera 200) o pasivos (observa errores reales).
> 4. **Session persistence (sticky sessions)** por IP o cookie; la alternativa resiliente es una app **stateless** con la sesión en un almacén compartido (p. ej., Redis).
> 5. **Connection draining** antes de retirar un nodo, el LB en **par HA** con IP flotante y, entre regiones, **GSLB** (*global server load balancing*, basado en DNS).

```text HAProxy: L7, least connections, health check HTTP real y persistencia por cookie
backend be_portal
    mode http
    balance leastconn
    option httpchk GET /healthz
    http-check expect status 200
    cookie SRV insert indirect nocache
    server app1 10.0.2.11:8080 check inter 2s fall 3 rise 2 cookie app1
    server app2 10.0.2.12:8080 check inter 2s fall 3 rise 2 cookie app2
```

![Patrones de alta disponibilidad: active-passive frente a active-active, y escalado vertical frente a horizontal](../shared/img/w04-ha-patrones.svg)

> [!WHY] ¿Por qué no basta un check TCP?
> Un servidor puede aceptar conexiones en el 8080 y responder *HTTP 500* a todo (base de datos caída, disco lleno). El check L4 dice "sano"; uno L7 contra un endpoint que prueba sus dependencias lo saca de la rotación.

> [!EXAM] Cómo lo verás en inglés
> - *"...users are **randomly logged out** after the web tier was scaled out"* → sesión en memoria → **shared session store**.
> - *"...the load balancer keeps sending traffic to a server that returns errors"* → **layer 7 health check**. *"...route by URL path"* → **L7 load balancer**. Colocaciones: *drain connections*, *N+1 redundancy*.

> [!TRAP] Distractores típicos
> - **Active-active** sin margen: dos nodos al 70% y uno cae → el otro necesita 140% → caída en cascada. Cada nodo debe poder absorber la carga del que falle (**N+1**).
> - Si el LB termina TLS y el cumplimiento lo exige (PCI DSS, salud), el tramo LB → backend vuelve a cifrarse.

> [!QUIZ] Dos nodos active-active con 99,9% de disponibilidad cada uno (fallos independientes); basta uno para dar servicio. ¿Disponibilidad del conjunto?
> 1 − (0,001 × 0,001) = 99,9999%: en paralelo se multiplican las probabilidades de *fallo*. Pero si ambos dependen de una base de datos al 99,9% en serie, el total vuelve a ≈ 99,9%: manda el eslabón serie más débil.

## 11. Recoverability {#recoverability}

**La idea en una frase:** **recoverability** es la capacidad *demostrada* de volver a un estado bueno dentro del **RTO** y perdiendo como máximo lo que permite el **RPO**: no es "tener backups", es haber probado que se restauran a tiempo.

| Estrategia (de menor a mayor coste) | Cómo funciona | RTO/RPO orientativos |
|---|---|---|
| **Backup and restore** | Copias periódicas; se reconstruye todo | Horas |
| **Pilot light** | Datos replicados y núcleo mínimo encendido | Decenas de minutos |
| **Warm standby** | Copia reducida funcionando; se escala al activar | Minutos |
| **Multi-site active-active** | Varios sitios sirviendo a la vez | Casi cero |

> [!HOW] Las piezas que fijan RTO y RPO
> 1. **Replicación síncrona:** la escritura no se confirma hasta existir en ambos sitios → RPO ≈ 0, pero cada escritura paga la ida y vuelta: solo a distancias cortas (zonas de una región).
> 2. **Replicación asíncrona:** se confirma en local y se copia después → sin penalización, pero se pierde lo que estaba "en vuelo". Es la opción entre regiones lejanas.
> 3. **Copias immutable u offline:** la replicación copia también la corrupción y el ransomware; solo un [[point-in-time restore|restauración a un instante anterior]] desde copias inmutables vuelve a "antes del ataque" (requisito de **integridad**).
> 4. **Failover automatizado** (health checks + DNS/GSLB + IaC) y *failback* planificado: el RTO real incluye detectar, decidir y conmutar. Sin pruebas de restauración no hay recoverability.

> [!EXAM] Cómo lo verás en inglés
> - *"...**RPO of zero**"* → **synchronous replication** a corta distancia; *"...DR site 1,000 km away"* → **asynchronous**. *"...ransomware also encrypted the replicas"* → **immutable / offline backups**.
> - *"...the MOST cost-effective design that meets a 4-hour RTO"* → no elijas active-active si un pilot light cumple. RTO y RPO salen del **BIA** (semana 02).

## 12. Escalado, persistencia, interoperabilidad y geografía {#disponibilidad}

### Vertical vs horizontal scaling {#scaling}

- **Vertical scaling (scale up):** máquina más grande. Sencillo, pero con techo físico, normalmente con reinicio y **sigue siendo un SPOF**.
- **Horizontal scaling (scale out):** más nodos iguales tras un LB, a menudo con **autoscaling**. Da resiliencia además de capacidad, pero exige una app **stateless** y nodos idénticos (imagen dorada, IaC).

En seguridad, escalar horizontalmente obliga a reconstruir desde imagen (no parchear nodo a nodo), a repartir secretos desde un gestor y a limitar el autoscaling para evitar un *denial of wallet*.

### Persistence vs non-persistence {#persistencia}

> [!ANALOGY] La pizarra y el cuaderno
> Un escritorio **non-persistent** es una pizarra que se borra al terminar la clase: el malware que alguien escribió desaparece. Uno **persistent** es un cuaderno que lo conserva todo, también lo que otro escribió sin permiso.
> *Dónde se rompe:* al borrar la pizarra borras también las pruebas: los **logs y artefactos forenses** deben enviarse fuera antes de reiniciar.

- **Golden image:** imagen base endurecida y aprobada; se parchea la imagen y se **redespliega** (*immutable infrastructure*: reemplazar, no modificar), lo que elimina el **configuration drift**.
- **VDI no persistente** (el perfil del usuario vive aparte) y **contenedores** (efímeros, con datos en volúmenes externos). Ojo: la *base de datos* sí persiste; lo efímero es el cómputo.

> [!EXAM] Persistencia en inglés
> *"...kiosks must **revert to a known-good state** after each session"* → **non-persistent** + golden image. *"...eliminate configuration drift"* → **immutable infrastructure**. **Trampa:** parchear en caliente una instancia inmutable reintroduce el drift.

### Interoperability {#interoperability}

**Interoperability** es que componentes de distintos fabricantes, versiones o nubes funcionen juntos: el failover suele llevarte a *otro* equipo (otro firewall en el sitio de DR) y los controles intercambian datos. Prefiere **estándares abiertos** (SAML/OIDC, syslog/CEF, STIX/TAXII, IPsec/IKEv2), pruébalos en los ejercicios de DR y evita el **mínimo común denominador**: si un legacy solo habla TLS 1.0, no bajes el estándar de todos; aíslalo tras un intermediario con TLS moderno.

### Geographical considerations {#geografia}

- **Distancia:** el sitio de DR debe quedar fuera del radio del mismo desastre, pero más distancia es más latencia (adiós a la replicación síncrona). Las **availability zones** dan HA con baja latencia; otra **región** da DR.
- **Data sovereignty / residency:** los datos quedan bajo las leyes del país donde se almacenan o procesan (p. ej., datos personales de la UE y el GDPR). Condiciona réplicas, backups, dónde termina TLS la CDN y dónde se gestionan las claves.

## 13. Requisitos de seguridad {#requisitos}

**La idea en una frase:** la seguridad más barata es la que se especifica antes de escribir código, con requisitos explícitos, medibles y verificables.

- **Functional requirements** (*qué hace*): "el sistema bloqueará la cuenta tras 5 intentos fallidos", "los administradores usarán MFA".
- **Non-functional requirements** (*cómo de bien*): rendimiento, disponibilidad (99,95%)... y atributos de seguridad como "todo el tráfico usará TLS 1.2 o superior" o "los logs se conservarán un año".
- **Abuse / misuse cases** ("como atacante, quiero enumerar usuarios por los mensajes de error") generan requisitos que nadie escribiría.

**Security vs usability trade-off:** la fricción excesiva produce atajos (post-its, cuentas compartidas, *shadow IT*). La respuesta de arquitecto es **reducir la fricción manteniendo la garantía**: autenticación adaptativa por riesgo, factores rápidos y resistentes a phishing (FIDO2/passkeys, tarjeta de proximidad), SSO. NIST SP 800-63B va en esa línea: longitud antes que reglas de complejidad.

> [!EXAM] Requisitos en inglés
> *"The application **shall** respond within 2 seconds"* → **non-functional**; *"The system **shall** lock the account after five failed attempts"* → **functional**. *"Clinicians **bypass** MFA by sharing sessions"* → mejorar la usabilidad del control (tap-and-go, contexto), no eliminarlo. **Trampa:** "el sistema será seguro" no es un requisito: no se puede probar.

## 14. Software assurance: SAST, DAST, IAST y RASP {#sast-dast-iast-rasp}

**La idea en una frase:** **SAST** lee el código sin ejecutarlo, **DAST** ataca la aplicación en marcha desde fuera, **IAST** observa desde dentro mientras se prueba y **RASP** se queda dentro en producción para bloquear.

> [!ANALOGY] Construir y vigilar un edificio
> **SAST** revisa los planos ("esta puerta no tiene cerradura"). **DAST** prueba las puertas desde la calle, sin planos. **IAST** va *dentro de las paredes* durante el simulacro y apunta qué tubería falló. **RASP** son los rociadores del edificio habitado: actúan en el momento.
> *Dónde se rompe:* el rociador apaga el fuego pero no arregla el cableado: RASP **no corrige** la vulnerabilidad.

![SAST, DAST, IAST y RASP: dónde miran, en qué fase y qué encuentran](../shared/img/w04-sast-dast-iast-rasp.svg)

> [!HOW] Cómo funciona cada uno por dentro
> 1. **SAST** (*white-box*): parsea el código y, con [[taint analysis|seguimiento de datos no confiables]], sigue la entrada desde las **sources** (parámetros HTTP) hasta los **sinks** peligrosos (consulta SQL, `exec`, salida HTML), avisando si no pasa por un **sanitizer**. Funciona desde el IDE y la pull request; no ve configuración ni lógica de autorización y da **muchos falsos positivos** (no sabe si un camino es alcanzable).
> 2. **DAST** (*black-box*): rastrea la aplicación en ejecución, le lanza cargas maliciosas y analiza las respuestas. Encuentra fallos de ejecución y configuración sin necesitar el código, pero no señala la línea, y un escaneo activo puede alterar datos: va contra **staging**.
> 3. **IAST** (*gray-box*): un **agente** instrumenta el runtime (p. ej., sondas en el bytecode Java) mientras corren las pruebas funcionales; ve la petición real *y* el código que la procesa, y reporta URL, parámetro y línea con **pocos falsos positivos**, solo del código ejercitado.
> 4. **RASP**: la misma instrumentación **en producción y en modo protección**: ve que la *estructura* de la consulta SQL cambió por la entrada del usuario y bloquea esa operación, incluso con tráfico cifrado de extremo a extremo. Coste: rendimiento y riesgo de bloquear lo legítimo.

```bash Ejemplos reales en un pipeline
# SAST: código de salida 1 si hay hallazgos
semgrep scan --config auto --error
# DAST "baseline" de ZAP: araña y analiza de forma pasiva, sin lanzar ataques
docker run -t ghcr.io/zaproxy/zaproxy:stable \
  zap-baseline.py -t https://staging.example.com
```

### Vulnerability analysis {#vulnerability-analysis}

El **vulnerability analysis** decide qué hallazgos importan: triaje (¿es real?), explotabilidad (¿exploit público?, ¿**CISA KEV**?, ¿**EPSS**?), **reachability** (¿se ejecuta el código vulnerable?) e impacto según la criticidad del activo; lo completan la revisión manual de código, el **fuzzing** y el **pentest**.

### Formal methods {#formal-methods}

Los **formal methods** especifican el sistema matemáticamente y **demuestran** (*model checking*, *theorem proving*) que cumple propiedades como "una clave nunca sale del módulo". El microkernel **seL4** tiene una prueba formal de corrección funcional y AWS ha usado **TLA+** para verificar diseños distribuidos. Caros: se reservan para lo crítico (criptografía, protocolos, kernels); es lo que exige **EAL7** (§17).

> [!EXAM] Cómo lo verás en inglés
> - *"...find flaws **as early as possible**, before the code is compiled"* → **SAST** (*shift left*). *"...**third-party** web app, **no source code**"* → **DAST**.
> - *"...pinpoint the **vulnerable line** with few false positives while QA runs tests"* → **IAST**. *"...**protect the application in production** from within the runtime"* → **RASP**. *"...**mathematically prove** the protocol is safe"* → **formal methods**.

> [!TRAP] Distractores típicos
> - "SAST encuentra las vulnerabilidades de las librerías de terceros": eso es **SCA** (§15). Y DAST activo en producción crea basura, bloquea cuentas o tumba servicios.
> - **IAST = pruebas (encuentra)**; **RASP = producción (bloquea)**. Ninguno sustituye a corregir el código.

> [!QUIZ] SAST reporta 400 hallazgos y el equipo no da abasto. ¿Qué añadirías para quedarte con los explotables?
> **IAST** durante las pruebas automatizadas que ya se ejecutan: confirma los flujos *source → sink* reales con la petición y la línea exacta. Para el resto, análisis de *reachability*.

## 15. SCA, SBOM y VEX {#sca-sbom}

**La idea en una frase:** el **software composition analysis (SCA)** inventaría los componentes de terceros de tu software (incluidas las dependencias de tus dependencias) y los cruza con bases de vulnerabilidades y licencias; el **SBOM** (*software bill of materials*) es ese inventario en formato estándar, y **VEX** dice si una vulnerabilidad de un componente afecta de verdad al producto.

> [!ANALOGY] La lista de ingredientes
> Ante la alerta "lote contaminado del ingrediente X", quien tiene la lista de ingredientes sabe en minutos qué retirar; quien no, abre todos los envases. VEX es la nota del fabricante: "este producto lleva X, pero de un lote no afectado".
> *Dónde se rompe:* una receta no cambia; el software sí: el SBOM caduca con cada build.

> [!HOW] De las dependencias a la decisión
> 1. **Inventario:** lee manifiestos y lockfiles (`package-lock.json`, `pom.xml`) o analiza binarios e imágenes, y resuelve las dependencias **directas y transitivas**.
> 2. **Identificación** por nombre, versión e identificador único (**purl** como `pkg:npm/lodash@4.17.21`, o **CPE**), y **cruce** con bases de vulnerabilidades (NVD, OSV, GitHub Advisory) y de licencias.
> 3. **SBOM** en **SPDX** (Linux Foundation; **ISO/IEC 5962:2021**) o **CycloneDX** (OWASP; **ECMA-424**). Los *minimum elements* de NTIA (2021): proveedor, nombre, versión, otros identificadores únicos, relación de dependencia, autor del SBOM y marca de tiempo.
> 4. **VEX** (*Vulnerability Exploitability eXchange*): por vulnerabilidad, `not_affected`, `affected`, `fixed` o `under_investigation`; un `not_affected` exige justificación (`component_not_present`, `vulnerable_code_not_present`, `vulnerable_code_not_in_execute_path`, `vulnerable_code_cannot_be_controlled_by_adversary`, `inline_mitigations_already_exist`).
> 5. **Gate:** el pipeline falla ante una vulnerabilidad por encima del umbral sin VEX ni excepción aprobada.

```bash SBOM y escaneo en CI (Syft + Grype)
# genera el SBOM en formato CycloneDX
syft ./portal -o cyclonedx-json=./sbom.cdx.json
# escanea el SBOM: código de salida 2 si hay severidad >= high
grype sbom:./sbom.cdx.json --fail-on high
```

> [!WHY] ¿Por qué tanto interés en el SBOM?
> Porque ante una CVE nueva en un componente omnipresente, "¿dónde lo tenemos?" tarda semanas sin inventario; con SBOM de todos los productos, propios y comprados, es una consulta.

> [!EXAM] Cómo lo verás en inglés
> - *"...identify **vulnerable open-source libraries** and **license** issues in every build"* → **SCA**. *"...new critical CVE in a widely used library: which products are affected?"* → consulta el **SBOM** (FIRST).
> - *"...the vendor states the product is **not affected** because the vulnerable function is never called"* → **VEX** con `vulnerable_code_not_in_execute_path`.

> [!TRAP] Distractores típicos
> - El SBOM es un inventario, no un escáner: hay que cruzarlo con bases de vulnerabilidades y regenerarlo en cada build.
> - Un `not_affected` debe venir con **justificación**, no con fe.

## 16. CI/CD seguro {#cicd}

**La idea en una frase:** en **CI/CD** (*continuous integration / continuous delivery-deployment*) cada cambio atraviesa una cadena automática de comprobaciones (**security gates**) que impide que el código inseguro llegue a producción, al ritmo de los despliegues.

![Pipeline CI/CD con security gates, de commit a producción, y el bucle de mejora continua](../shared/img/w04-pipeline-cicd.svg)

> [!HOW] El recorrido de un cambio
> 1. **Commit:** *pre-commit hooks* con **linter** y **secrets scan**; en la **pull request**, la **branch protection** exige revisión y comprobaciones superadas.
> 2. **CI build:** coding standards, **SAST**, **SCA + SBOM** y secrets scan; cada gate puede **romper el build** según umbrales acordados.
> 3. **Build y firma:** artefacto firmado (p. ej., `cosign sign`) con [[provenance|procedencia verificable: quién, cómo y desde qué código se construyó]]; **SLSA** define niveles de build L0-L3.
> 4. **IaC scan** y **staging** con pruebas de integración y regresión, **DAST** e **IAST**.
> 5. **Canary** con *rollback* automático y, en producción, **RASP** y monitorización.

```yaml GitHub Actions (las herramientas se instalan en pasos previos)
name: ci
on: [pull_request]
jobs:
  security:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci && npm run lint                  # coding standards + linting
      - run: semgrep scan --config auto --error      # SAST
      - run: gitleaks git -v --redact                # secrets en el historial
      - run: syft . -o cyclonedx-json=sbom.cdx.json  # SCA: genera el SBOM
      - run: grype sbom:sbom.cdx.json --fail-on high # SCA: gate de CVE
```

### Coding standards, linting y branch protection {#branch-protection}

Los **coding standards** (guías de codificación segura, OWASP ASVS) definen lo aceptable y el **linting** lo comprueba en cada cambio (ESLint, Pylint, ShellCheck, Bandit). La **branch protection**, con los nombres de GitHub: *Require pull request reviews before merging*, *Require status checks to pass before merging*, *Require signed commits*, *Require linear history*, sin *force pushes* y **Do not allow bypassing the above settings** (ni los administradores).

> [!WHY] ¿Por qué firmar commits y artefactos?
> En Git, el autor es un texto que cualquiera escribe (`git config user.name`); la firma lo ata a una clave. Y firmar el artefacto prueba que a producción llega exactamente lo que salió del pipeline.

### Testing activities {#testing}

| Prueba | Qué verifica | Ejemplo de seguridad |
|---|---|---|
| **Unit** | Una función aislada, con dependencias simuladas | La validación rechaza `../../etc/passwd` |
| **Integration** | Componentes juntos (servicio + BD + IdP) | El API rechaza un JWT con `aud` de otra app |
| **Regression** | Que un cambio no rompa lo que funcionaba ni reintroduzca fallos | Cada vulnerabilidad corregida deja un test que la reproduce |
| **Canary** | La versión nueva con una fracción del tráfico real | 5% de usuarios; si suben los errores, *rollback* automático |
| **Automated test and retest** | Pruebas en cada cambio y **re-ejecución** tras corregir | Tras el parche, el pipeline relanza el escaneo y el test del fallo |

### Continuous improvement {#mejora-continua}

El pipeline nunca está terminado: se miden el tiempo de remediación, el *escape rate* (fallos que llegan a producción) y los falsos positivos de cada herramienta, y cada **retrospectiva** se convierte en un control automático (regla SAST, test de regresión, estándar actualizado).

> [!EXAM] Cómo lo verás en inglés
> - *"...prevent **merging** code that was not reviewed or fails security tests"* → **branch protection**. *"...verify the **identity of the committer**"* → **signed commits**.
> - *"...release to a **small subset of users** and roll back automatically"* → **canary**. *"...ensure a fixed vulnerability is **not reintroduced**"* → **regression test**.

> [!TRAP] Distractores típicos
> - Las herramientas lentas en cada commit hacen que el pipeline se esquive: lo rápido en la PR, el DAST completo en staging o nightly.
> - Branch protection sin *do not allow bypassing* deja la puerta abierta a una cuenta de administrador comprometida.

> [!QUIZ] Con una cuenta de desarrollador robada, alguien empuja directamente a `main` con un nombre de autor falso. ¿Qué dos ajustes lo habrían impedido o delatado?
> *Require pull request reviews before merging* (no se empuja directo; otra persona aprueba) y *Require signed commits* (sin la clave registrada del autor, el commit no entra).

## 17. Supply chain y hardware assurance {#supply-chain}

**La idea en una frase:** la **supply chain** es todo lo que ejecutas sin haberlo fabricado (librerías, herramientas de build, actualizaciones, firmware, chips); atacarla compromete a miles de víctimas a la vez, a menudo con firmas legítimas.

> [!REAL] Dos casos que debes conocer
> - **SolarWinds Orion (2020):** según la directiva de emergencia **ED 21-01** de CISA (13 de diciembre de 2020), los atacantes tuvieron acceso prolongado al **proceso de build** de Orion e insertaron la puerta trasera SUNBURST en versiones concretas, distribuidas **firmadas** por el propio proveedor. La firma prueba *quién* publicó, no que el build estuviera limpio.
> - **XZ Utils (CVE-2024-3094, marzo de 2024, CVSS 10.0):** un colaborador que se ganó la confianza del mantenedor durante años metió una puerta trasera en las versiones **5.6.0 y 5.6.1** de liblzma, que algunas distribuciones cargaban en `sshd`. El activador solo estaba en los **tarballs de release** y la carga útil, en archivos binarios de "test". Se descubrió porque los logins SSH pasaron de unos 0,3 s a 0,8 s; CISA recomendó volver a una versión limpia (p. ej., 5.4.6).

| Ataque de software | Cómo funciona | Control |
|---|---|---|
| **Dependency confusion** | Un paquete público con el *nombre* de uno interno y versión mayor; el gestor prefiere el público | **Scopes/namespaces** propios, registro privado como única fuente, *pinning* |
| **Typosquatting** | Nombre casi igual a uno popular (`crossenv` por `cross-env`) | Allowlist y revisión de dependencias nuevas |
| **Account takeover** | Roban la cuenta de un mantenedor y publican una versión maliciosa | MFA en registros, lockfiles con *hashes* |
| **Build compromise** | Alteran el código al compilar | Build efímero y aislado, provenance firmada (SLSA) |

```text Fijar dependencias: instalas exactamente lo revisado
# instala solo lo que dice package-lock.json, verificando la integridad
npm ci
pip install --require-hashes -r requirements.txt
# .npmrc: los paquetes @acme solo pueden venir del registro interno
@acme:registry=https://npm.acme.internal/
```

**Hardware:** componentes **falsificados** (*counterfeit*) del mercado gris, **implantes** de hardware o firmware y manipulación durante el envío. Controles: **distribuidores autorizados**, cadena de custodia y precintos, verificación al recibir (firmware firmado, *secure boot* y atestación, semana 08) y fabricación confiable como el **Trusted Foundry** del Departamento de Defensa de EE. UU. (desde 2004, hoy *trusted supplier program*), que acredita proveedores evaluando personas y procesos.

### Hardware assurance: certificación y validación {#hardware-assurance}

**Hardware assurance** es la confianza justificada en que un componente hace lo que dice y nada más: un laboratorio acreditado **valida** el producto contra un estándar y un organismo lo **certifica**.

- **FIPS 140-3** (programa **CMVP** de NIST y el Canadian Centre for Cyber Security) valida **módulos criptográficos** (HSM, librerías, tarjetas) en 4 niveles, de requisitos básicos (1) a protección física completa con respuesta a la manipulación (4). En vigor desde el 22 de septiembre de 2019; según NIST, los certificados **FIPS 140-2** pasaron a la *Historical List* el 22 de septiembre de 2026, así que en compras nuevas busca certificados 140-3 activos. Cubre una versión y configuración concretas: en modo no aprobado, el módulo no está "en FIPS".
- **Common Criteria (ISO/IEC 15408):** el fabricante declara qué hace el producto (**Security Target**), normalmente contra un **Protection Profile**; un laboratorio lo evalúa y un esquema nacional certifica un **EAL1-EAL7** (EAL1 *functionally tested*, EAL4 *methodically designed, tested and reviewed*, EAL7 *formally verified design and tested*). El EAL mide la **profundidad de la evaluación**, no "cuánta seguridad" tiene.
- **Proceso:** evaluación → certificación → listado público → **re-evaluación** si el producto cambia. Antes de comprar, comprueba vigencia, versión y configuración.

> [!EXAM] Cómo lo verás en inglés
> - *"...requires **validated cryptographic modules**"* → **FIPS 140-3** (CMVP), en modo aprobado.
> - *"...code inserted in the vendor's **build process**; updates were **digitally signed**"* → supply chain (SolarWinds). *"...internal package name published to the **public registry**"* → **dependency confusion**. *"...switches from an **unauthorized reseller** at a steep discount"* → **counterfeit**.

> [!TRAP] Distractores típicos
> - "Está firmado, luego es seguro": la firma prueba origen e integridad desde que se firmó, no que el build estuviera limpio.
> - "EAL alto = más seguro": el EAL mide el rigor de la evaluación de lo declarado en el Security Target.

## 18. End-of-life (EOL) {#eol}

Cuando un producto llega a **end-of-life / end-of-support (EOS)**, el fabricante deja de publicar parches y cada vulnerabilidad nueva queda abierta para siempre (*end of sale* solo significa que deja de venderse). Ejemplo: Windows 10 llegó a fin de soporte el 14 de octubre de 2025, con **Extended Security Updates (ESU)** de pago por tiempo limitado. Opciones, por orden de preferencia: **migrar** (planificado desde la compra), **soporte extendido** como puente, **aislar y compensar** (segmentación, *virtual patching*, *application allowlisting*, más monitorización) y, al retirar, **sanitizar** los medios (NIST SP 800-88). Aplica también a dependencias sin mantenimiento y a algoritmos obsoletos.

> [!EXAM] EOL en inglés
> *"...the OS reaches **end of support** in three months and the vendor will not certify the new version until next year"* → ESU temporal + aislamiento + plan de migración con fecha. **Trampa:** "está detrás del firewall" no es respuesta: la aceptación del riesgo debe ser formal, temporal y con controles compensatorios.

## 19. Attack surface management y defense in depth {#attack-surface}

**La idea en una frase:** la **attack surface** es la suma de puntos por los que un atacante puede interactuar con tus sistemas (puertos, servicios, APIs, cuentas, dependencias, personas); reducirla es la seguridad más barata: lo que no existe no se puede atacar.

> [!HOW] El ciclo de reducción
> 1. **Descubrir:** inventario interno y externo, incluido el *shadow IT*; **external attack surface management (EASM)** para ver lo que Internet ve de ti.
> 2. **Eliminar lo innecesario** (**least functionality**): software, servicios, puertos, cuentas y APIs que nadie usa.
> 3. **Endurecer** lo que queda, **gestionar sus vulnerabilidades** y **contener** con segmentación.
> 4. **Verificar** y repetir: la superficie cambia cada día.

### Vulnerability management {#vuln-management}

Es un ciclo, no un escaneo: descubrir → evaluar → **priorizar** → remediar, mitigar con un control compensatorio o aceptar formalmente → **verificar** con un nuevo escaneo → informar. Priorizar no es ordenar por CVSS: combina la severidad con la explotación real (**CISA KEV**, explotadas activamente; **EPSS**, probabilidad de explotación), la **exposición** (¿accesible desde Internet?) y la **criticidad del activo**.

### Hardening {#hardening}

**Hardening** es configurar un sistema para minimizar su exposición: partir de una **secure baseline** (**CIS Benchmarks**, **DISA STIGs**), aplicarla con automatización (GPO, Ansible, imágenes doradas) y vigilar el **configuration drift** con escaneos de cumplimiento (**SCAP**, semana 09). Ejemplos: desactivar SMBv1, quitar cuentas por defecto, forzar TLS moderno.

### Defense in depth {#defense-in-depth}

> [!ANALOGY] El castillo
> Foso, muralla, rastrillo, patrulla y una torre del tesoro con cerradura propia: ninguna capa es perfecta, pero el atacante debe vencerlas *todas* y cada una da tiempo para detectarlo.
> *Dónde se rompe:* en TI una credencial robada salta varias capas de golpe; por eso la identidad y la detección también son capas.

![Defense in depth: capas desde las políticas y las personas hasta los datos, con detección transversal](../shared/img/w04-defense-in-depth.svg)

**Defense in depth** combina capas independientes (perímetro, red, host, aplicación, datos, identidad) y controles de **distinto tipo** (preventivos, detectivos, correctivos) y, para lo crítico, de **distintos fabricantes** (*control diversity*), para que un mismo fallo no tumbe dos capas.

### Legacy components within an architecture {#legacy}

Un componente **legacy** (sistema sin soporte, equipo médico certificado que el fabricante no deja tocar, PLC) no se puede parchear como el resto: se **encapsula** con [[compensating controls|controles compensatorios: reducen el riesgo cuando el control principal no es posible]]:

1. **Aislar:** segmento propio, ACLs de **allowlist** (solo los flujos imprescindibles), sin salida a Internet.
2. **Intermediar:** acceso solo por **jump host**/PAM con MFA y grabación de sesión.
3. **Proteger desde fuera** (*virtual patching* con IPS/WAF, *application allowlisting* si lo admite) y **vigilar más** (IDS en su segmento).
4. **Planificar la salida:** riesgo aceptado formalmente, con fecha y presupuesto de reemplazo.

> [!EXAM] Cómo lo verás en inglés
> - *"...reduce the **attack surface** of the new servers"* → **least functionality** + baseline de hardening.
> - *"...which vulnerability should be remediated FIRST?"* → **KEV + exposición + criticidad**, no solo CVSS.
> - *"...a **legacy** system that cannot be patched must remain in production"* → **compensating controls**. *"...a single control failure must not lead to compromise"* → **defense in depth**.

> [!TRAP] Distractores típicos
> - Instalar un agente no certificado en el equipo médico puede anular su certificación o romperlo: el control va *alrededor*, no dentro.
> - "Defense in depth = más productos del mismo fabricante": la profundidad viene de capas independientes.

> [!QUIZ] Una CVE de CVSS 9,8 en un servidor interno de pruebas sin datos, y otra de 7,5 incluida en KEV en el portal público. ¿Cuál primero?
> La del portal: explotación activa confirmada, expuesta a Internet y en un activo crítico. El CVSS mide severidad técnica, no el riesgo para *tu* organización.

## 20. Detección y threat hunting {#deteccion}

**La idea en una frase:** no detectas lo que no registras ni cazas donde no ves; los *enablers* de detección son decisiones de arquitectura.

- **Centralized logging:** autenticación, endpoints, red, nube y aplicaciones en un **SIEM** vía collectors (§9), con **NTP** en todas las fuentes (sin hora común no hay línea temporal), **integridad** (TLS, almacenamiento inmutable/WORM, administración separada) y **retención** acorde a la regulación.
- **Continuous monitoring:** vigilancia permanente de controles, vulnerabilidades y amenazas en lugar de auditorías puntuales (NIST SP 800-137).
- **Alerting:** umbrales, **correlación**, severidad y destinatario claros, y **tuning** continuo contra la **alert fatigue**.

### Sensor placement {#sensor-placement}

> [!HOW] Dónde poner ojos
> 1. **Perímetro (N-S):** tras el firewall de borde y tras la terminación TLS.
> 2. **Interior (E-W):** taps en el núcleo y entre zonas de distinta confianza (usuarios ↔ servidores, IT ↔ OT); en la nube, **VPC Traffic Mirroring** (AWS) o **Packet Mirroring** (Google Cloud) y *flow logs*. Aquí se ve el **lateral movement**.
> 3. **Endpoints:** **EDR** (procesos, comandos y lo cifrado de extremo a extremo).
> 4. **Identidad:** controladores de dominio e IdP (eventos 4624 con *logon type* 3 o 10, 4769 de Kerberos): el intruso usa credenciales legítimas.
> 5. **Señuelos:** *honeypots* y *honeytokens* internos (semana 12).

> [!EXAM] Cómo lo verás en inglés
> - *"...could not reconstruct the timeline because **timestamps did not match**"* → **NTP**. *"...analysts ignore alerts due to **alert fatigue**"* → tuning y correlación.
> - *"...attackers moved **laterally** for weeks; sensors only at the Internet edge"* → sensores **east-west** + EDR + logs de identidad.

> [!TRAP] Distractores típicos
> - Más sensores en el borde no ven el tráfico entre dos servidores internos.
> - Reenviar todos los logs sin filtro dispara costes y ruido: elige las fuentes por casos de uso de detección.

## 21. Clasificación, labeling y tagging {#clasificacion}

**La idea en una frase:** la **classification** asigna a cada dato un nivel según su impacto, el **labeling** lo hace visible para las personas y el **tagging** lo hace legible para las máquinas, que así aplican los controles solas.

- **Classification models:** gubernamental (*Top Secret, Secret, Confidential, Unclassified*) o empresarial (*Restricted, Confidential, Internal, Public*). Lo decide el **data owner**; el **data custodian** implementa los controles.
- **Data labeling:** marca visible (encabezado "CONFIDENCIAL", marca de agua, banner en el correo).
- **Tagging:** metadatos (*sensitivity labels* de Microsoft Purview, que pueden cifrar; *tags* cloud como `data-classification=confidential`) que alimentan DLP, cifrado, **ABAC** (semana 05) y retención.
- **Tagging strategies:** taxonomía única y corta, tags **obligatorios** impuestos por política al crear el recurso, clasificación automática como red de seguridad, herencia y revisión periódica. **Nunca** metas datos sensibles *dentro* de un tag (aparecen en facturas y logs).

> [!EXAM] Clasificación en inglés
> *"Who should **classify** the data?"* → **data owner**. *"...every new storage bucket must carry a classification"* → **mandatory tagging enforced by policy**.

## 22. Data loss prevention (DLP) {#dlp}

**La idea en una frase:** la **DLP** encuentra datos sensibles, observa cómo se mueven y aplica una política (permitir, avisar, cifrar, bloquear) según el contenido, el contexto y quién los mueve.

> [!ANALOGY] La aduana
> Inspecciona lo que sale (**in transit**), hace inventario de los almacenes (**at rest** / **data discovery**) y a veces vigila la fábrica por dentro (**in use**, en el endpoint). Reconoce la mercancía por su forma (patrón), por su número de lote exacto (EDM) o porque se parece a un objeto registrado (*fingerprinting*).
> *Dónde se rompe:* la aduana abre maletas; la DLP de red **no lee lo cifrado** si nadie lo descifra.

![DLP en reposo, en tránsito y en uso, y las técnicas de detección](../shared/img/w04-dlp-estados.svg)

> [!HOW] Cómo reconoce el dato sensible
> 1. **Regex + validación:** el patrón de una tarjeta más el **algoritmo de Luhn**, que descarta números aleatorios; y **keywords** o diccionarios.
> 2. [[Exact Data Match|coincidencia exacta con los valores reales de tus bases de datos]] (**EDM**): se cargan *hashes* de los valores reales, así que solo coinciden datos tuyos.
> 3. **Document fingerprinting:** huellas de documentos modelo; detecta copias completas o parciales.
> 4. **ML classifiers** entrenados con ejemplos y las **labels/tags** ya aplicadas.

| Estado | Dónde | Qué hace |
|---|---|---|
| **At rest** + **data discovery** | File servers, bases de datos, almacenamiento cloud | Localiza y clasifica; cifra, mueve, pone en cuarentena o ajusta permisos |
| **In transit** | Pasarela de correo, **forward proxy** con la DLP vía **ICAP**, CASB | Inspecciona lo saliente; bloquea, cifra o pide justificación |
| **In use** | Agente en el endpoint | USB, impresión, portapapeles, subidas por el navegador |

> [!WHY] El problema del TLS
> Casi todo sale cifrado y una DLP de red en un tap solo ve bytes opacos. Opciones: inspeccionar en el **forward proxy con TLS interception**, que entrega el contenido a la DLP por ICAP (con exclusiones por privacidad y *pinning*); inspeccionar en el **endpoint**, antes del cifrado; o usar las APIs del SaaS (CASB).

> [!EXAM] Cómo lo verás en inglés
> - *"...**does not know where** cardholder data is stored"* → **data discovery** primero. *"...network DLP **cannot inspect** HTTPS uploads"* → **TLS inspection** + DLP, o endpoint DLP.
> - *"...too many **false positives** on random 16-digit numbers"* → **EDM** o Luhn + contexto. *"...block copying records to **USB drives**"* → **endpoint DLP**.

> [!TRAP] Distractores típicos
> - DLP en el WAF o la CDN: miran el tráfico **entrante** a tus apps; las fugas de empleados salen por correo, proxy y endpoint.
> - Bloquear desde el primer día: se empieza en **monitor mode** y se ajusta, igual que con el WAF y el IPS.

> [!QUIZ] ¿Por qué EDM da menos falsos positivos que una regex de tarjetas, incluso con Luhn?
> La regex acepta cualquier número con forma de tarjeta; EDM solo coincide con valores que *están* en tu base de datos (comparando hashes).

## 23. Infraestructuras híbridas e integraciones con terceros {#hibrida-terceros}

### Hybrid infrastructures {#hibrida}

Una arquitectura **híbrida** combina on-premises y una o varias nubes; su gran riesgo es la **inconsistencia** (dos identidades, dos juegos de reglas, logs dispersos). Diseño: **identidad federada** única con las mismas políticas de MFA y acceso condicional; **conectividad cifrada** (AWS documenta que **Direct Connect no cifra el tráfico por defecto**: "privado" no es "cifrado", así que se añade **IPsec** o **MACsec**); **política como código** con la misma segmentación y hardening; un solo SIEM; y responsabilidades claras por servicio (semana 06).

### Third-party integrations {#terceros}

Cada integración (SaaS conectado a tu tenant, proveedor con acceso remoto, API de un socio, webhook) es una puerta que no controlas del todo: en la brecha de **Target (2013)** los atacantes entraron con credenciales robadas a un proveedor de climatización. Controles: proveedores por **PAM** con **just-in-time access**, MFA y grabación de sesión (nunca una VPN plana); OAuth con los **scopes** mínimos y tokens **revocables**; webhooks con **firma HMAC** verificada y datos del socio tratados como no confiables (**API10:2023 Unsafe Consumption of APIs**); y contrato con notificación de brechas y *right to audit*.

> [!EXAM] Híbrido y terceros en inglés
> *"...traffic over the **dedicated private link** must be encrypted"* → IPsec o MACsec. *"...a vendor needs occasional access to one server"* → **PAM + JIT + session recording**. *"...a SaaS app requests **full mailbox access**"* → *least-privilege scopes*. **Trampa:** "el proveedor tiene SOC 2" no sustituye a limitar y vigilar su acceso.

## 24. Efectividad de los controles {#efectividad}

Un control en el papel no es un control efectivo: hay que demostrar que está **bien diseñado** (cubre el riesgo) y que **opera** como se espera.

- **Assessments:** auditorías de diseño y operación, **pentests**, **purple team** y **breach and attack simulation (BAS)**, que ejecutan técnicas reales (MITRE ATT&CK) para ver si se detectan y bloquean.
- **Scanning** continuo: vulnerabilidades, cumplimiento de configuración (SCAP, CIS-CAT) y postura cloud (**CSPM**) para detectar el *drift*.
- **Metrics** medibles y ligadas al riesgo: **cobertura** (% de activos con EDR, % de segmentos con sensores), **velocidad** (MTTD, MTTR, días para remediar críticas), **calidad** (% de técnicas detectadas, falsos positivos) y **cumplimiento**. Los **KPI** miden el rendimiento; los **KRI** anticipan el riesgo.

> [!EXAM] Efectividad en inglés
> *"Which of the following BEST demonstrates the new controls are **effective**?"* → un ejercicio que ejecuta las técnicas y mide la **detección** (purple team/BAS) + cobertura. **Trampa:** las *vanity metrics* (alertas generadas, reglas creadas, dinero invertido) no prueban efectividad.

## 25. Comparativas y decisiones {#decisiones}

| Si el escenario dice... | Elige |
|---|---|
| "monitor without adding latency or a point of failure" | IDS + **tap** |
| "availability is life-critical" / "no uninspected traffic may pass" | IPS **fail-open** con bypass / IPS **fail-closed** en HA |
| "control employees' web access" / "hide back-end servers" | **Forward proxy (SWG)** / **reverse proxy** |
| "unpatched web app under attack" / "many microservices: tokens, quotas" | **WAF** / **API gateway** |
| "users logged out after scale-out" / "RPO zero" | **Shared session store** / replicación **síncrona** cercana |
| "earliest feedback" / "no source code" / "QA with line numbers" / "block in production" | **SAST** / **DAST** / **IAST** / **RASP** |
| "which products contain the vulnerable library?" | **SBOM** (+ VEX) |
| "unpatchable legacy system" | Segmentar + allowlist + jump host + monitorizar |
| "lateral movement undetected" | Sensores **east-west** + EDR + logs de identidad |
| "network DLP blind to HTTPS" | **TLS inspection** + DLP, o endpoint DLP |

## Resumen en inglés (Read it like the exam) {#resumen-en}

Resilient design starts with **component placement**: for every device ask what it sees, what it decides, where it sits and what happens when it fails. An **NGFW** enforces **default deny**; an **IDS** fed by a **network tap** works **out-of-band**, while an **IPS** sits **inline** and must **fail open** (availability, safety) or **fail closed** (confidentiality). A **forward proxy** controls **outbound** traffic; a **reverse proxy** hides servers and **terminates TLS**; a **WAF** enables **virtual patching**; an **API gateway** centralizes **authentication** and **rate limiting**; a **CDN** absorbs **DDoS** if the **origin** is locked down; **NAC** relies on **802.1X** and **posture**. Availability needs **load balancing** with real **health checks**, **stateless** tiers that **scale horizontally**, replication chosen by **RPO** and distance, **immutable backups** and **non-persistent** golden images. A secure SDLC adds measurable requirements, **SAST**, **DAST**, **IAST**, **RASP**, **SCA** with **SBOM** and **VEX**, **branch protection**, **canary** and **regression testing**, and **supply chain** and **hardware assurance** controls. Finally, **reduce the attack surface**, apply **defense in depth**, wrap **legacy** systems in **compensating controls**, place sensors **east-west**, **classify and tag** data, deploy **DLP** at rest, in transit and in use, and prove **control effectiveness**.

## Glosario de la semana {#glosario}

:::glossary w04

## Cobertura de objetivos {#cobertura}

| Sub-tema oficial (EN) | Dónde se explica |
|---|---|
| **2.1** Firewall · IPS · IDS · Taps | [§2](#firewall) · [§3](#ids-ips) · [Taps](#taps-span) |
| Proxy · Reverse proxy · WAF · API gateway · CDN | [§4](#proxy) · [§5](#waf) · [§6](#api-gateway) · [§7](#cdn) |
| VPN · NAC · Vulnerability scanner · Collectors | [§8](#vpn) · [NAC](#nac) · [§9](#vuln-scanner) · [Collectors](#collectors) |
| Load balancing · Recoverability | [§10](#load-balancing) · [§11](#recoverability) |
| Vertical vs. horizontal scaling · Persistence vs. non-persistence | [§12](#scaling) · [Persistencia](#persistencia) |
| Interoperability · Geographical considerations | [§12](#interoperability) · [Geografía](#geografia) |
| **2.2** Functional / non-functional requirements · Security vs. usability trade-off | [§13](#requisitos) |
| SAST · DAST · IAST · RASP · Vulnerability analysis · Formal methods | [§14](#sast-dast-iast-rasp) · [Análisis](#vulnerability-analysis) · [Formal](#formal-methods) |
| Software composition analysis (SCA) · SBoM | [§15](#sca-sbom) |
| Coding standards and linting · Branch protection · Continuous improvement | [§16](#branch-protection) · [Mejora](#mejora-continua) |
| Testing: canary, regression, integration, automated test and retest, unit | [§16](#testing) |
| Supply chain risk management (software, hardware) · Hardware assurance | [§17](#supply-chain) · [Certificación](#hardware-assurance) |
| End-of-life (EOL) considerations | [§18](#eol) |
| **2.3** Vulnerability management · Hardening · Defense-in-depth · Legacy components | [§19](#vuln-management) · [Hardening](#hardening) · [DiD](#defense-in-depth) · [Legacy](#legacy) |
| Centralized logging · Continuous monitoring · Alerting · Sensor placement | [§20](#deteccion) · [Sensores](#sensor-placement) |
| Classification models · Data labeling · Tagging strategies | [§21](#clasificacion) |
| DLP: at rest, in transit, data discovery | [§22](#dlp) |
| Hybrid infrastructures · Third-party integrations | [§23](#hibrida) · [Terceros](#terceros) |
| Control effectiveness: assessments, scanning, metrics | [§24](#efectividad) |

## Practica {#practica}

- Preguntas interactivas: [2.1 Resilient systems](../evaluaciones/practica.html?obj=2.1) · [2.2 Secure SDLC](../evaluaciones/practica.html?obj=2.2) · [2.3 Architecture controls](../evaluaciones/practica.html?obj=2.3)
- Lab PBQ: [Lab 19 — Design the secure architecture](../labs/lab-19-architecture-placement/index.html) (ubicación de componentes, fail modes, HA, gates, DLP, SBOM y sensores)
