// labs/lab-08-network-troubleshoot/lab.js — NOC escalations: troubleshooting de infraestructura de red (3.3)
LabEngine.init({
  id: "lab-08",
  title: "Lab 08 — NOC escalations: network infrastructure troubleshooting",
  subtitle_es: "Una semana de escalados al nivel 3: deriva, trunks, IPsec, MTU, ACL, DNS, TLS, IDS y DDoS",
  objectives: ["3.3"],
  minutes: 55,
  scenario:
    "<p>You are the tier-3 network security engineer at <strong>Meridian Freight</strong>, a logistics company with a headquarters, a data center, 14 branches and a customer portal. On Saturday, a maintenance window hardened the VPN concentrator, renewed several certificates and changed the edge router. Since Monday morning, the NOC has been escalating tickets to you.</p>" +
    "<p>For each ticket, read the artifacts (configuration diffs, <code>show</code> outputs, IKE logs, <code>dig</code>, <code>openssl s_client</code>, IDS events and flow data), find the root cause and choose the fix that solves it <strong>without weakening security</strong>.</p>",
  scenario_es:
    "<p>Eres el ingeniero de seguridad de red de nivel 3 de Meridian Freight (sede, centro de datos, 14 sucursales y un portal de clientes). Tras una ventana de mantenimiento el sábado, el NOC te escala tickets: deriva de configuración, una VLAN sin servicio, un túnel IPsec caído, transferencias que se cuelgan, una ACL que no bloquea, transferencias de zona abiertas, errores TLS, ruido en el IDS y un DDoS. En cada caso: causa raíz y arreglo que no degrade la seguridad.</p>",
  skills: [
    "Detectar configuration drift con un diff contra la golden config y el calendario de cambios",
    "Leer show interfaces trunk y corregir la lista de VLANs permitidas sin provocar una caída",
    "Interpretar un log de IKEv2 (NO_PROPOSAL_CHOSEN) y calcular el MSS a partir de pruebas con DF",
    "Encontrar una regla sombreada en los contadores de una ACL",
    "Restringir las zone transfers con TSIG",
    "Diagnosticar errores TLS con openssl s_client y curl -v",
    "Afinar un falso positivo del IDS sin crear puntos ciegos",
    "Ordenar la respuesta a un DDoS en curso"
  ],
  steps: [
    {
      title: "NOC-4101 — The edge router differs from its baseline",
      body:
        "<p>Monday 08:10. The edge router <code>edge-rtr01</code> works normally, but the nightly configuration compliance job flagged it. The change calendar lists two approved changes for Saturday's window: <strong>CHG-7712</strong> (new NTP servers) and <strong>CHG-7715</strong> (updated description on the ISP uplink).</p>",
      body_es: "<p>El trabajo nocturno de cumplimiento marcó el router de borde. Solo hay dos cambios aprobados: NTP (CHG-7712) y la descripción del uplink (CHG-7715).</p>",
      artifact: {
        title: "diff -u golden/edge-rtr01.cfg running/edge-rtr01.cfg",
        lang: "diff",
        content:
          "--- golden/edge-rtr01.cfg\t2026-11-20 02:00:04\n" +
          "+++ running/edge-rtr01.cfg\t2026-11-30 02:00:03\n" +
          "@@ -12,5 +12,5 @@\n" +
          " interface GigabitEthernet0/0\n" +
          "- description ISP-A uplink\n" +
          "+ description ISP-A uplink - circuit 77-AX-1042\n" +
          "  ip address 203.0.113.2 255.255.255.252\n" +
          "  ip access-group OUTSIDE-IN in\n" +
          " !\n" +
          "@@ -30,4 +30,4 @@\n" +
          " !\n" +
          "-ntp server 10.10.5.10\n" +
          "-ntp server 10.10.5.11\n" +
          "+ntp server 10.10.5.21\n" +
          "+ntp server 10.10.5.22\n" +
          " !\n" +
          "@@ -41,5 +41,6 @@\n" +
          " ip access-list extended OUTSIDE-IN\n" +
          "+ permit ip any any\n" +
          "  permit tcp any host 203.0.113.10 eq 443\n" +
          "  permit udp any host 203.0.113.53 eq domain\n" +
          " !\n" +
          "-logging host 10.10.5.20\n" +
          "+snmp-server community public RO"
      },
      task: {
        type: "multi",
        stem: "Which of the following differences are unauthorized drift that weakens security and must be reverted?",
        stem_es: "¿Qué diferencias son deriva no autorizada que debilita la seguridad y deben revertirse?",
        choices: [
          "The new description on GigabitEthernet0/0",
          "The replacement of the two NTP servers",
          "The permit ip any any entry inserted at the top of OUTSIDE-IN",
          "The removal of logging host 10.10.5.20",
          "The SNMPv2c community public with read-only access",
          "The permit for DNS (UDP 53) to host 203.0.113.53"
        ],
        answer: [2, 3, 4],
        rationale: [
          "Cambio aprobado (CHG-7715) y sin impacto en la seguridad.",
          "Cambio aprobado (CHG-7712).",
          "Sin ticket y en la primera posición: al ganar la primera coincidencia, abre todo el perímetro y deja muertas las reglas de debajo.",
          "Sin ticket: el router deja de enviar logs al colector, así que el SIEM pierde visibilidad justo del equipo que se cambió.",
          "Sin ticket: SNMPv2c con la comunidad por defecto expone la configuración y el estado del equipo a cualquiera que la conozca.",
          "No es una diferencia: la línea empieza por espacio, es contexto del diff y existe en la golden config."
        ],
        hint: "Cruza cada línea con + o - con el calendario de cambios. Las líneas que empiezan por espacio son contexto, no cambios.",
        explanation: "Drift = toda diferencia sin cambio aprobado. NTP y la descripción tienen ticket; el permit any any, la pérdida del envío de logs y SNMPv2c con comunidad public no lo tienen y debilitan la seguridad."
      },
      debrief:
        "<p>Que el router «funcione» no significa nada: ninguno de los tres cambios rompe el servicio y por eso solo los ve una comparación con la <strong>golden config</strong>. Revierte por <strong>change management</strong> (o reaplicando la plantilla de Ansible) y busca quién lo hizo en el <strong>AAA accounting</strong> de TACACS+. Prevención: comparación automática tras cada cambio con alerta al SIEM, cambios en producción solo por pipeline y SNMPv3 <em>authPriv</em> en la baseline.</p>"
    },
    {
      title: "NOC-4102 — The new voice VLAN has no service",
      body:
        "<p>Facilities installed IP phones on floor 3. VLAN 30 (VOICE) exists on the core, and the phone ports on access switch <code>acc-sw3</code> are in VLAN 30, but the phones display <em>No DHCP</em>. Users in VLANs 10 and 20 on the same switch work normally. The core side of the uplink already allows VLAN 30.</p>",
      body_es: "<p>Los teléfonos de la VLAN 30 no obtienen dirección; las VLAN 10 y 20 funcionan. El extremo del core ya permite la VLAN 30.</p>",
      artifact: {
        title: "acc-sw3# show vlan brief / show interfaces trunk",
        lang: "text",
        content:
          "acc-sw3# show vlan brief\n\n" +
          "VLAN Name                             Status    Ports\n" +
          "---- -------------------------------- --------- -------------------------------\n" +
          "1    default                          active\n" +
          "10   DATA                             active    Gi1/0/1, Gi1/0/2, Gi1/0/3, Gi1/0/4\n" +
          "20   PRINTERS                         active    Gi1/0/20, Gi1/0/21\n" +
          "30   VOICE                            active    Gi1/0/5, Gi1/0/6, Gi1/0/7, Gi1/0/8\n" +
          "999  NATIVE-UNUSED                    active\n" +
          "1002 fddi-default                     act/unsup\n" +
          "1003 token-ring-default               act/unsup\n" +
          "1004 fddinet-default                  act/unsup\n" +
          "1005 trnet-default                    act/unsup\n\n" +
          "acc-sw3# show interfaces trunk\n\n" +
          "Port        Mode         Encapsulation  Status        Native vlan\n" +
          "Gi1/0/48    on           802.1q         trunking      999\n\n" +
          "Port        Vlans allowed on trunk\n" +
          "Gi1/0/48    10,20,999\n\n" +
          "Port        Vlans allowed and active in management domain\n" +
          "Gi1/0/48    10,20,999\n\n" +
          "Port        Vlans in spanning tree forwarding state and not pruned\n" +
          "Gi1/0/48    10,20,999"
      },
      task: {
        type: "input",
        stem: "Type the interface command for Gi1/0/48 that lets VLAN 30 cross the trunk without removing any VLAN that is already allowed.",
        stem_es: "Escribe el comando de interfaz para Gi1/0/48 que permite que la VLAN 30 cruce el trunk sin quitar ninguna VLAN ya permitida.",
        accept: ["switchport trunk allowed vlan add 30"],
        normalize: "text",
        placeholder: "Comando completo de interfaz",
        hint: "El comando sin la palabra clave adecuada sustituye la lista entera.",
        explanation: "switchport trunk allowed vlan add 30 añade la VLAN 30 a la lista (10,20,999 → 10,20,30,999). Sin «add», el comando dejaría el trunk solo con la VLAN 30 y cortaría datos, impresoras y la native."
      },
      debrief:
        "<p>El resto del trunk ya sigue buenas prácticas: modo fijo (<code>on</code>), native VLAN 999 sin uso e igual en ambos extremos y una lista mínima de VLANs. Así se cierra el <strong>VLAN hopping</strong>. Después del cambio, comprueba que la 30 aparece en las tres últimas secciones de <code>show interfaces trunk</code> (permitida, activa y en <em>forwarding</em>) y que los teléfonos reciben dirección. Lección de change management: crear la VLAN en el core no basta; hay que añadirla a cada trunk que deba transportarla.</p>"
    },
    {
      title: "NOC-4103 — Branch 12's tunnel is down after the hardening",
      body:
        "<p>On Saturday the security team hardened the VPN concentrator <code>vpn-hq</code>: IKE and ESP proposals now follow the corporate crypto standard (AES-GCM-256, PRF SHA-384, ECP-384). The migrated branches are up, but the site-to-site tunnel to branch 12 (<code>198.51.100.77</code>) is down. You pull the concentrator log.</p>",
      body_es: "<p>Tras endurecer las propuestas del concentrador, el túnel con la sucursal 12 no levanta. Revisa el log de strongSwan.</p>",
      artifact: {
        title: "vpn-hq — /var/log/charon.log (strongSwan)",
        lang: "text",
        content:
          "Dec  1 07:42:10 vpn-hq charon: 10[NET] received packet: from 198.51.100.77[500] to 203.0.113.20[500] (464 bytes)\n" +
          "Dec  1 07:42:10 vpn-hq charon: 10[ENC] parsed IKE_SA_INIT request 0 [ SA KE No N(NATD_S_IP) N(NATD_D_IP) N(FRAG_SUP) N(HASH_ALG) N(REDIR_SUP) ]\n" +
          "Dec  1 07:42:10 vpn-hq charon: 10[IKE] 198.51.100.77 is initiating an IKE_SA\n" +
          "Dec  1 07:42:10 vpn-hq charon: 10[CFG] received proposals: IKE:AES_CBC_256/HMAC_SHA2_256_128/PRF_HMAC_SHA2_256/MODP_1024\n" +
          "Dec  1 07:42:10 vpn-hq charon: 10[CFG] configured proposals: IKE:AES_GCM_16_256/PRF_HMAC_SHA2_384/ECP_384\n" +
          "Dec  1 07:42:10 vpn-hq charon: 10[IKE] received proposals unacceptable\n" +
          "Dec  1 07:42:10 vpn-hq charon: 10[ENC] generating IKE_SA_INIT response 0 [ N(NO_PROP) ]\n" +
          "Dec  1 07:42:10 vpn-hq charon: 10[NET] sending packet: from 203.0.113.20[500] to 198.51.100.77[500] (36 bytes)"
      },
      task: {
        type: "single",
        stem: "Which action BEST restores the tunnel while complying with the crypto standard?",
        stem_es: "¿Qué acción restablece MEJOR el túnel cumpliendo el estándar criptográfico?",
        choices: [
          "Add AES-CBC and MODP_1024 back to the concentrator's IKE proposal for all peers",
          "Update branch 12's IKE proposal to AES-GCM-256 with PRF SHA-384 and ECP-384",
          "Replace the pre-shared key on both peers and restart the IKE daemons",
          "Allow UDP 4500 on the branch firewall so that NAT traversal can start"
        ],
        answer: 1,
        rationale: [
          "Funcionaría, pero rebaja el concentrador para todos los peers y reintroduce un grupo DH de 1024 bits que el estándar retiró.",
          "El peer aún ofrece la propuesta antigua (AES-CBC, SHA-256, MODP_1024 = grupo 2); igualarlo a la propuesta endurecida hace que IKE_SA_INIT encuentre una propuesta común.",
          "La negociación se cae en IKE_SA_INIT, antes de autenticar: la PSK ni siquiera se llega a probar.",
          "No hay ningún indicio de un problema de NAT: el fallo es de propuestas en el primer intercambio, por UDP 500."
        ],
        hint: "Compara las líneas «received proposals» y «configured proposals». ¿En qué intercambio estamos?",
        explanation: "NO_PROPOSAL_CHOSEN (N(NO_PROP)) en IKE_SA_INIT = no hay propuesta común. El arreglo correcto es actualizar el peer rezagado, no rebajar el concentrador."
      },
      debrief:
        "<p>El log del extremo que responde lo dice todo: lo que recibió y lo que tenía configurado. Orden mental para cualquier túnel: <strong>IKE_SA_INIT</strong> (propuestas, DH: <code>NO_PROPOSAL_CHOSEN</code>, <code>INVALID_KE_PAYLOAD</code>) → <strong>IKE_AUTH</strong> (PSK o certificado: <code>AUTHENTICATION_FAILED</code>; subredes: <code>TS_UNACCEPTABLE</code>) → <strong>ESP</strong> (filtrado, NAT-T, MTU). Revisa también la propuesta ESP de la sucursal 12: si solo arreglas IKE, la Child SA fallará en IKE_AUTH con el mismo tipo de error.</p>"
    },
    {
      title: "NOC-4104 — The tunnel is up, but downloads hang",
      body:
        "<p>Branch 12 is up. Users can browse the intranet and use SSH, but downloads from the HQ file server <code>fs01</code> stall after a few seconds and some HTTPS pages never finish loading. At HQ, a firewall between the server VLAN and the VPN gateway drops all ICMP. You test from <code>fs01</code> toward a branch PC with the Don't Fragment bit set.</p>",
      body_es: "<p>El túnel está arriba, pero las descargas desde la sede se cuelgan. Un firewall de la sede descarta todo el ICMP. Pruebas con DF desde el servidor.</p>",
      artifact: {
        title: "fs01 — ping with DF (Linux)",
        lang: "text",
        content:
          "fs01$ ping -c 1 -M do -s 1472 10.12.0.25\n" +
          "PING 10.12.0.25 (10.12.0.25) 1472(1500) bytes of data.\n\n" +
          "--- 10.12.0.25 ping statistics ---\n" +
          "1 packets transmitted, 0 received, 100% packet loss, time 0ms\n\n" +
          "fs01$ ping -c 1 -M do -s 1418 10.12.0.25\n" +
          "PING 10.12.0.25 (10.12.0.25) 1418(1446) bytes of data.\n" +
          "1426 bytes from 10.12.0.25: icmp_seq=1 ttl=125 time=24.3 ms\n\n" +
          "--- 10.12.0.25 ping statistics ---\n" +
          "1 packets transmitted, 1 received, 0% packet loss, time 0ms\n" +
          "rtt min/avg/max/mdev = 24.301/24.301/24.301/0.000 ms\n\n" +
          "fs01$ ping -c 1 -M do -s 1419 10.12.0.25\n" +
          "PING 10.12.0.25 (10.12.0.25) 1419(1447) bytes of data.\n\n" +
          "--- 10.12.0.25 ping statistics ---\n" +
          "1 packets transmitted, 0 received, 100% packet loss, time 0ms"
      },
      task: {
        type: "input",
        stem: "Based on these tests, what is the largest TCP MSS, in bytes, that fs01 can use toward branch 12 without fragmentation?",
        stem_es: "Según estas pruebas, ¿cuál es el MSS de TCP más grande, en bytes, que fs01 puede usar hacia la sucursal 12 sin fragmentación?",
        accept: ["1406"],
        normalize: "number",
        placeholder: "MSS en bytes",
        hint: "El número entre paréntesis es el tamaño total del paquete IP. Al MTU del camino réstale las cabeceras IP (20) y TCP (20).",
        explanation: "El mayor paquete que pasa mide 1446 bytes (1418 de carga ICMP + 8 de cabecera ICMP + 20 de IP). MSS = 1446 − 20 (IP) − 20 (TCP) = 1406. En la práctica se fija un valor algo menor y redondo, como ip tcp adjust-mss 1360, para dejar margen."
      },
      debrief:
        "<p>Fíjate en lo que <em>no</em> aparece: con PMTUD sano, el ping de 1447 bytes devolvería «Frag needed and DF set (mtu = 1446)». Aquí solo hay silencio: el ICMP <em>fragmentation needed</em> existe, pero el firewall lo descarta y el servidor nunca se entera (<strong>PMTUD black hole</strong>). Ping y SSH usan paquetes pequeños; SMB y TLS con certificados grandes llenan los segmentos y se cuelgan. Arreglos complementarios: <strong>MSS clamping</strong> en la interfaz del túnel y permitir ICMP tipo 3 código 4 (no hace falta abrir todo el ICMP).</p>"
    },
    {
      title: "NOC-4105 — A contractor reached SSH despite the deny rule",
      body:
        "<p>An audit found SSH sessions from the contractor jump host <code>10.20.9.50</code> to production servers, although the ACL on the distribution switch was supposed to block them. The ACL is applied inbound on the admin VLAN interface.</p>",
      body_es: "<p>El jump host del contratista entró por SSH a producción pese a una regla de denegación. Revisa los contadores de la ACL.</p>",
      artifact: {
        title: "dist-sw1 — show access-lists / show running-config interface Vlan209",
        lang: "text",
        content:
          "dist-sw1# show access-lists ADMIN-TO-SERVERS\n" +
          "Extended IP access list ADMIN-TO-SERVERS\n" +
          "    10 permit tcp 10.20.9.0 0.0.0.255 10.50.0.0 0.0.255.255 eq 22 (4182 matches)\n" +
          "    20 permit tcp 10.20.9.0 0.0.0.255 10.50.0.0 0.0.255.255 eq 3389 (1290 matches)\n" +
          "    30 deny tcp host 10.20.9.50 10.50.0.0 0.0.255.255 eq 22 log\n" +
          "    40 permit icmp 10.20.9.0 0.0.0.255 10.50.0.0 0.0.255.255 echo (310 matches)\n" +
          "    50 deny ip any any log (77 matches)\n\n" +
          "dist-sw1# show running-config interface Vlan209\n" +
          "interface Vlan209\n" +
          " description ADMIN-VLAN\n" +
          " ip address 10.20.9.1 255.255.255.0\n" +
          " ip access-group ADMIN-TO-SERVERS in"
      },
      task: {
        type: "single",
        stem: "Why did the contractor host reach SSH, and what is the BEST fix?",
        stem_es: "¿Por qué el host del contratista llegó por SSH y cuál es el MEJOR arreglo?",
        choices: [
          "Entry 10 matches first and shadows entry 30; insert the deny as sequence 5 and remove entry 30",
          "The ACL is applied in the wrong direction; it should be applied outbound on Vlan209 instead of inbound",
          "Entry 50 overrides entry 30 because explicit denies are processed last; delete entry 50",
          "The log keyword prevents entry 30 from being enforced; remove the keyword from the entry"
        ],
        answer: 0,
        rationale: [
          "La primera coincidencia gana: 10.20.9.50 pertenece a 10.20.9.0/24, así que la regla 10 lo permite y la 30 nunca se evalúa (no tiene contador). Hay que poner la denegación antes.",
          "Aplicada de entrada en la VLAN de origen es correcto: filtra el tráfico que entra desde los administradores hacia el resto de la red.",
          "No existe «procesar los deny al final»: las entradas se evalúan por número de secuencia y la 50 solo recoge lo que nadie más coincidió.",
          "La palabra log solo genera mensajes cuando la entrada coincide; no impide aplicarla."
        ],
        hint: "Mira qué entradas tienen contador y cuál no. ¿Qué entrada coincide primero con 10.20.9.50 → puerto 22?",
        explanation: "Rule shadowing: una regla más amplia antes de la específica. Arreglo: ip access-list extended ADMIN-TO-SERVERS, «5 deny tcp host 10.20.9.50 10.50.0.0 0.0.255.255 eq 22 log» y «no 30»."
      },
      debrief:
        "<p>En IOS, una entrada sin «(n matches)» es una entrada que nunca coincidió: la pista más rápida de una regla sombreada o mal ubicada. Tras el cambio, valida que el contador de la entrada 5 sube cuando el contratista lo intenta y que aparece <code>%SEC-6-IPACCESSLOGP: list ADMIN-TO-SERVERS denied tcp 10.20.9.50(...) -&gt; 10.50.x.x(22)</code>. Y cuestiona el diseño: un contratista dentro de la subred de administradores necesita su propia subred o un acceso por PAM con su política.</p>"
    },
    {
      title: "NOC-4106 — Anyone can download the DNS zone",
      body:
        "<p>During an external assessment, the tester ran a zone transfer against the public authoritative server <code>ns1</code> from a cloud VM and received the whole zone. You reproduce it from a guest Wi-Fi laptop and review the primary's configuration. The only secondary is <code>ns2</code> (198.51.100.54).</p>",
      body_es: "<p>Cualquiera puede hacer AXFR de la zona pública. Reprodúcelo y revisa named.conf del primario.</p>",
      artifact: [
        {
          title: "guest-laptop$ dig @ns1.meridianfreight.example meridianfreight.example AXFR",
          lang: "text",
          content:
            "; <<>> DiG 9.18.28 <<>> @ns1.meridianfreight.example meridianfreight.example AXFR\n" +
            "; (1 server found)\n" +
            ";; global options: +cmd\n" +
            "meridianfreight.example. 3600 IN SOA ns1.meridianfreight.example. hostmaster.meridianfreight.example. 2026112801 3600 900 1209600 300\n" +
            "meridianfreight.example. 3600 IN NS  ns1.meridianfreight.example.\n" +
            "meridianfreight.example. 3600 IN NS  ns2.meridianfreight.example.\n" +
            "meridianfreight.example. 3600 IN MX  10 mx1.meridianfreight.example.\n" +
            "vpn-hq.meridianfreight.example.      3600 IN A 203.0.113.20\n" +
            "portal.meridianfreight.example.      3600 IN A 203.0.113.25\n" +
            "jira-old.meridianfreight.example.    3600 IN A 203.0.113.45\n" +
            "citrix-test.meridianfreight.example. 3600 IN A 203.0.113.46\n" +
            "...\n" +
            "meridianfreight.example. 3600 IN SOA ns1.meridianfreight.example. hostmaster.meridianfreight.example. 2026112801 3600 900 1209600 300\n" +
            ";; Query time: 38 msec\n" +
            ";; SERVER: 198.51.100.53#53(ns1.meridianfreight.example) (TCP)\n" +
            ";; WHEN: Tue Dec 01 09:14:03 CET 2026\n" +
            ";; XFR size: 214 records (messages 1, bytes 6120)"
        },
        {
          title: "ns1 — /etc/named.conf (excerpt)",
          lang: "text",
          content:
            "options {\n" +
            "    directory \"/var/named\";\n" +
            "    recursion no;\n" +
            "    allow-transfer { any; };\n" +
            "};\n\n" +
            "zone \"meridianfreight.example\" {\n" +
            "    type primary;\n" +
            "    file \"db.meridianfreight.example\";\n" +
            "};"
        }
      ],
      task: {
        type: "single",
        stem: "Which change BEST prevents unauthorized zone transfers without breaking replication to ns2?",
        stem_es: "¿Qué cambio evita MEJOR las transferencias de zona no autorizadas sin romper la replicación hacia ns2?",
        choices: [
          "Block TCP port 53 to ns1 on the perimeter firewall for all external sources",
          "Sign the zone with DNSSEC so that transferred records cannot be read by outsiders",
          "Set allow-transfer to a TSIG key shared only with ns2 and configure ns2 to use it",
          "Enable recursion only for internal clients and keep the current transfer setting"
        ],
        answer: 2,
        rationale: [
          "TCP 53 también transporta respuestas grandes a resolvers legítimos (DNSSEC, muchas direcciones); bloquearlo rompe la resolución, y no distingue a ns2 de un intruso si ns2 está fuera.",
          "DNSSEC firma, no cifra ni oculta: los registros transferidos se leen igual (y NSEC incluso facilita enumerar la zona).",
          "allow-transfer con una clave TSIG compartida solo con ns2 autoriza al secundario legítimo y rechaza a cualquier otro: replicación intacta y zona protegida.",
          "La recursión ya está desactivada y no tiene relación con AXFR; dejar allow-transfer { any; } mantiene el problema."
        ],
        hint: "Busca la opción que distinga criptográficamente al secundario legítimo de cualquier otro host.",
        explanation: "Restringe las zone transfers a los secundarios y exige TSIG (RFC 8945). Verificación: el AXFR desde el portátil devuelve «; Transfer failed.» y ns2 sigue recibiendo los NOTIFY e IXFR."
      },
      debrief:
        "<p>Configuración resultante en el primario: <code>key \"xfer-ns2\" { algorithm hmac-sha256; secret \"...\"; };</code> (generada con <code>tsig-keygen</code>) y <code>allow-transfer { key \"xfer-ns2\"; };</code>; en ns2, <code>server 198.51.100.53 { keys { \"xfer-ns2\"; }; };</code> y <code>allow-transfer { none; };</code>. El hallazgo trae una segunda lección: la zona pública anuncia <code>jira-old</code> y <code>citrix-test</code>. Retira lo que no debe estar expuesto y separa lo interno con <strong>split DNS</strong>: la mejor zona es la que no regala inventario.</p>"
    },
    {
      title: "NOC-4107 — The partner's API client fails after a certificate renewal",
      body:
        "<p>A logistics partner reports that their Java client can no longer call <code>api.meridianfreight.example</code> since the certificate was renewed on Friday. Browsers open the API documentation page on the same host without any warning. You test from a Linux jump host.</p>",
      body_es: "<p>Tras renovar el certificado, el cliente Java del socio falla y los navegadores no. Prueba con openssl s_client.</p>",
      artifact: {
        title: "openssl s_client -connect api.meridianfreight.example:443 -servername api.meridianfreight.example -showcerts",
        lang: "text",
        content:
          "CONNECTED(00000003)\n" +
          "depth=0 CN = api.meridianfreight.example\n" +
          "verify error:num=20:unable to get local issuer certificate\n" +
          "verify return:1\n" +
          "depth=0 CN = api.meridianfreight.example\n" +
          "verify error:num=21:unable to verify the first certificate\n" +
          "verify return:1\n" +
          "depth=0 CN = api.meridianfreight.example\n" +
          "verify return:1\n" +
          "---\n" +
          "Certificate chain\n" +
          " 0 s:CN = api.meridianfreight.example\n" +
          "   i:C = US, O = Example Trust Services, CN = Example TLS Issuing CA 2\n" +
          "   a:PKEY: rsaEncryption, 2048 (bit); sigalg: RSA-SHA256\n" +
          "   v:NotBefore: Nov 27 00:00:00 2026 GMT; NotAfter: Jun 14 23:59:59 2027 GMT\n" +
          "-----BEGIN CERTIFICATE-----\n" +
          "MIIF...\n" +
          "-----END CERTIFICATE-----\n" +
          "---\n" +
          "...\n" +
          "New, TLSv1.3, Cipher is TLS_AES_256_GCM_SHA384\n" +
          "...\n" +
          "    Verify return code: 21 (unable to verify the first certificate)"
      },
      task: {
        type: "single",
        stem: "What is the MOST likely cause, and the BEST fix?",
        stem_es: "¿Cuál es la causa MÁS probable y el MEJOR arreglo?",
        choices: [
          "The server sends only the leaf certificate; configure it to send the full chain with the intermediate",
          "The partner's Java trust store does not contain the new leaf certificate; ask them to import it manually",
          "The certificate was issued for the wrong hostname; reissue it with the correct SAN",
          "The partner does not support TLS 1.3; re-enable TLS 1.0 on the API endpoint"
        ],
        answer: 0,
        rationale: [
          "La cadena solo tiene la posición 0 (el leaf) y los errores 20/21 dicen que el cliente no encuentra el emisor: falta la intermedia en lo que envía el servidor.",
          "Importar el leaf en cada cliente es un parche frágil que se rompe en la siguiente renovación; el cliente debe confiar en la raíz y el servidor enviar la cadena.",
          "El CN/SAN coincide con el host y no hay ningún error de nombre en la salida.",
          "El handshake se completó con TLS 1.3; el fallo está en la verificación de la cadena, no en la versión."
        ],
        hint: "Cuenta cuántos certificados aparecen en «Certificate chain» y lee los códigos 20 y 21.",
        explanation: "Cadena incompleta: el servidor debe enviar leaf + intermedias (p. ej., ssl_certificate con fullchain.pem en nginx). Verifica que aparecen las posiciones 0 y 1 y «Verify return code: 0 (ok)»."
      },
      debrief:
        "<p>¿Por qué el navegador no se queja? Porque suele «arreglar» la cadena por su cuenta (descarga la intermedia vía AIA o la tiene en caché), mientras que Java, Python o curl no. Por eso la pista del examen es <em>works in the browser but fails in the client</em>. La renovación es además una oportunidad: con validez máxima de 200 días para los certificados públicos, automatiza (ACME), instala siempre la <em>full chain</em> y prueba con <code>s_client</code> antes de dar el cambio por cerrado.</p>"
    },
    {
      title: "NOC-4108 — Triage the overnight TLS tickets",
      body: "<p>Five more TLS tickets arrived overnight. For each one, the engineer on duty attached the key line of the diagnostic output.</p>",
      body_es: "<p>Empareja cada salida de diagnóstico con su causa.</p>",
      task: {
        type: "match",
        stem: "Match each diagnostic output to its MOST likely cause.",
        stem_es: "Empareja cada salida de diagnóstico con su causa MÁS probable.",
        pairs: [
          ["verify error:num=10:certificate has expired", "The certificate is past its notAfter date"],
          ["verify error:num=9:certificate is not yet valid (only on one kiosk PC)", "The client's clock is behind"],
          ["curl: (60) SSL: no alternative certificate subject name matches target host name", "The requested name is not in the SAN"],
          ["tlsv1 alert protocol version (SSL alert number 70) when the client forces TLS 1.2", "No protocol version is common to both sides"],
          ["sslv3 alert handshake failure (40); the server logs no shared cipher", "No cipher suite is common to both sides"]
        ],
        extra: ["The server does not send the intermediate certificate"],
        hint: "Separa los errores de verificación del certificado (num=…) de las alertas del handshake (40, 70).",
        explanation: "num=10 = caducado (renovar y automatizar); num=9 en un solo equipo = reloj (NTP); «no alternative certificate subject name» = SAN; alerta 70 = versión; alerta 40 con «no shared cipher» = suites. La intermedia ausente da num=20/21, como en el ticket anterior."
      },
      debrief:
        "<p>Arreglos que no degradan la seguridad: renovar y monitorizar la caducidad; corregir NTP en el quiosco; reemitir con el SAN correcto; actualizar el cliente o el servidor para tener TLS 1.2/1.3 en común; y, para el <em>cipher mismatch</em>, suites ECDHE + AEAD en ambos lados o aislar el cliente legacy tras un proxy. Nunca <code>curl -k</code>, <code>verify=False</code> ni reabrir TLS 1.0 para todos.</p>"
    },
    {
      title: "NOC-4109 — The vulnerability scanner floods the IDS",
      body:
        "<p>Every Tuesday from 22:00 to 02:00 the SOC receives about 6,000 alerts from one local signature on the DMZ sensor. The source is <code>10.20.8.15</code>, the authorized vulnerability scanner (scan program CHG-4471). The SOC lead proposes disabling the signature. You export the alerts (Suricata <code>eve.json</code>, abbreviated).</p>",
      body_es: "<p>El escáner autorizado genera miles de alertas cada martes. Revisa los eventos antes de decidir.</p>",
      artifact: {
        title: "eve.json — event_type: alert, signature_id 1000231 (abbreviated)",
        lang: "json",
        content:
          "{\"timestamp\":\"2026-11-24T22:14:07.512+0100\",\"event_type\":\"alert\",\"src_ip\":\"10.20.8.15\",\"src_port\":51922,\"dest_ip\":\"10.50.3.21\",\"dest_port\":80,\"proto\":\"TCP\",\"alert\":{\"action\":\"allowed\",\"gid\":1,\"signature_id\":1000231,\"rev\":3,\"signature\":\"LOCAL WEB SQL injection attempt in URI\",\"category\":\"Web Application Attack\",\"severity\":1}}\n" +
          "{\"timestamp\":\"2026-11-24T22:14:07.538+0100\",\"event_type\":\"alert\",\"src_ip\":\"10.20.8.15\",\"src_port\":51923,\"dest_ip\":\"10.50.3.22\",\"dest_port\":80,\"proto\":\"TCP\",\"alert\":{\"action\":\"allowed\",\"gid\":1,\"signature_id\":1000231,\"rev\":3,\"signature\":\"LOCAL WEB SQL injection attempt in URI\",\"category\":\"Web Application Attack\",\"severity\":1}}\n" +
          "... 5,982 more alerts with src_ip 10.20.8.15 between 22:00 and 02:00 ...\n" +
          "{\"timestamp\":\"2026-11-27T15:02:44.104+0100\",\"event_type\":\"alert\",\"src_ip\":\"198.51.100.201\",\"src_port\":40412,\"dest_ip\":\"10.50.3.21\",\"dest_port\":80,\"proto\":\"TCP\",\"alert\":{\"action\":\"allowed\",\"gid\":1,\"signature_id\":1000231,\"rev\":3,\"signature\":\"LOCAL WEB SQL injection attempt in URI\",\"category\":\"Web Application Attack\",\"severity\":1}}"
      },
      task: {
        type: "single",
        stem: "Which tuning action BEST removes the noise without creating a blind spot?",
        stem_es: "¿Qué ajuste elimina MEJOR el ruido sin crear un punto ciego?",
        choices: [
          "Disable signature 1000231 on all sensors and rely on the web application firewall for SQL injection",
          "Suppress signature 1000231 for source 10.20.8.15 only, documented with an owner and a review date",
          "Add the 10.50.3.0/24 web servers to a pass rule during the Tuesday scan window",
          "Apply a threshold of one alert per day for signature 1000231 from any source"
        ],
        answer: 1,
        rationale: [
          "Deshabilitar la firma habría silenciado también la alerta del 27 de noviembre desde 198.51.100.201, un intento real desde Internet.",
          "Supresión estrecha (firma + origen), documentada y con fecha de revisión: desaparecen las 6.000 alertas esperadas y la firma sigue vigilando a todos los demás orígenes.",
          "Excluir los servidores web durante la ventana deja sin inspección cualquier ataque real contra ellos en ese horario.",
          "Un umbral global de una alerta al día por firma ocultaría casi todo un ataque real y su volumen."
        ],
        hint: "Antes de decidir, mira la última línea del artefacto: ¿de dónde viene y cuándo?",
        explanation: "Tuning de un falso positivo (actividad benigna y esperada): suppress gen_id 1, sig_id 1000231, track by_src, ip 10.20.8.15 en threshold.config, con ticket, dueño y caducidad, y validación posterior de que la firma sigue disparando."
      },
      debrief:
        "<p>Algunos equipos llaman a esto <em>benign true positive</em>: la firma acertó (hubo intentos de inyección), pero era actividad autorizada. Da igual el nombre: la respuesta es la misma. Tras suprimir, reproduce en laboratorio una petición de prueba desde otro origen para confirmar que la firma sigue disparando, y revisa la alerta del 27 de noviembre: es la razón de que nunca se deshabilite una firma útil.</p>"
    },
    {
      title: "NOC-4110 — DDoS in progress",
      body:
        "<p>Wednesday 11:05. The customer portal (<code>203.0.113.80</code>) is unreachable, the internet links are at 100 % and the edge router CPU is at 95 %. Meridian has an on-demand contract with a cloud scrubbing provider, activated by announcing <code>203.0.113.0/24</code> through the provider, and a documented DDoS runbook.</p>",
      body_es: "<p>DDoS en curso contra el portal. Ordena la respuesta según el runbook.</p>",
      artifact: {
        title: "Flow collector — top talkers, last 5 minutes (NetFlow summary)",
        lang: "text",
        content:
          "Destination        Proto/Port        Packets/s   Bits/s     Distinct sources\n" +
          "203.0.113.80       UDP  src 53       2.9 M       9.6 Gbps   41,233\n" +
          "203.0.113.80       TCP  dst 443 SYN  380 k       190 Mbps   12,870\n\n" +
          "Top source ports to 203.0.113.80: UDP 53 (97 %), UDP 123 (2 %)\n" +
          "Edge interface Gi0/0 (ISP-A, 10 Gbps): input 9.9 Gbps, input drops 31 %"
      },
      task: {
        type: "order",
        stem: "Place the response actions in the order the runbook should follow.",
        stem_es: "Ordena las acciones de respuesta tal como debe seguirlas el runbook.",
        items: [
          "Confirm the attack type and target from flow data: UDP/53 reflection plus a SYN flood against 203.0.113.80",
          "Declare a DDoS incident and activate the scrubbing service by announcing 203.0.113.0/24 as agreed in the runbook",
          "Check with the provider that clean traffic is returning through the GRE tunnel and that the edge links are no longer saturated",
          "Verify from outside the network that legitimate customers can log in to the portal again",
          "After the attack, accept portal traffic only from the provider's ranges and update the runbook with the lessons learned"
        ],
        hint: "Identificar → mitigar donde cabe el volumen → comprobar la red → comprobar el servicio → mejorar.",
        explanation: "Primero confirmas y clasificas (volumétrico por reflexión DNS + SYN flood), después mitigas aguas arriba porque el enlace está saturado, verificas de abajo arriba (red y luego servicio) y, al final, cierras el hueco: origen accesible solo desde el proveedor (origin cloaking) y runbook actualizado."
      },
      debrief:
        "<p>Bloquear IPs en tu firewall no sirve: el enlace ya está lleno antes de llegar a él y los orígenes son 41.000 reflectores. El tráfico residual de SYN, cuando el volumétrico ya esté limpio, se frena en el balanceador con <strong>SYN cookies</strong> y límites por origen. Y como buen vecino: <strong>BCP 38</strong> en tu salida y ningún resolver abierto, para no ser tú el reflector de otro.</p>"
    }
  ],
  takeaways: [
    "Pregunta siempre qué cambió: un diff contra la golden config y el calendario de cambios separan el cambio aprobado del drift.",
    "switchport trunk allowed vlan add: sin add, sustituyes la lista entera y provocas una caída mayor.",
    "En IPsec, el log del extremo que responde dice en qué intercambio falla: NO_PROPOSAL_CHOSEN, AUTHENTICATION_FAILED, TS_UNACCEPTABLE.",
    "Ping sí, transferencias grandes no: MTU/MSS y un ICMP «fragmentation needed» filtrado. MSS = MTU − 40.",
    "En una ACL gana la primera coincidencia: una entrada sin contador está sombreada, mal ubicada o sobra.",
    "Zone transfers solo hacia los secundarios y con TSIG; bloquear TCP 53 rompe la resolución.",
    "Funciona en el navegador y falla en el cliente = cadena incompleta: el servidor debe enviar las intermedias.",
    "Afinar un IDS es suprimir de forma estrecha y validar, nunca deshabilitar una firma útil.",
    "DDoS volumétrico: se mitiga aguas arriba (scrubbing/CDN); tu firewall llega tarde."
  ],
  theory: [
    { label: "Semana 08 — Configuration drift", href: "../../semana-08-eng-network-hw/teoria.html#config-drift" },
    { label: "Semana 08 — Switching errors", href: "../../semana-08-eng-network-hw/teoria.html#switching-errors" },
    { label: "Semana 08 — VPN/tunnel errors (IKE, MTU, NAT-T)", href: "../../semana-08-eng-network-hw/teoria.html#vpn-errors" },
    { label: "Semana 08 — Network ACL issues", href: "../../semana-08-eng-network-hw/teoria.html#acl" },
    { label: "Semana 08 — Zone transfers", href: "../../semana-08-eng-network-hw/teoria.html#zone-transfers" },
    { label: "Semana 08 — TLS errors y cipher mismatch", href: "../../semana-08-eng-network-hw/teoria.html#tls-errors" },
    { label: "Semana 08 — IPS/IDS issues", href: "../../semana-08-eng-network-hw/teoria.html#ids-ips" },
    { label: "Semana 08 — DoS/DDoS", href: "../../semana-08-eng-network-hw/teoria.html#ddos" }
  ]
});
