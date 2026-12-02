// scripts/banks/w08.mjs — Semana 08 (parte A): Network infrastructure troubleshooting (3.3)
const T = "semana-08-eng-network-hw/teoria.html#";

export default [
  /* ------------------------------------------------ Network misconfigurations */
  {
    id: "3.3-01",
    obj: "3.3",
    type: "single",
    diff: 2,
    stem: "During a quarterly review, a network engineer finds that several branch routers accept SNMPv2c with the community string <code>public</code> and no longer send logs to the central collector. The approved build standard requires SNMPv3 and centralized logging, and no change tickets mention these settings. The company wants such deviations to be detected within hours in the future. Which of the following BEST meets this requirement?",
    stem_es: "En una revisión trimestral, un ingeniero de red descubre que varios routers de sucursal aceptan SNMPv2c con la comunidad public y ya no envían logs al colector central. El estándar aprobado exige SNMPv3 y logging centralizado, y ningún ticket de cambio menciona esos ajustes. La empresa quiere que en el futuro estas desviaciones se detecten en cuestión de horas. ¿Qué opción cumple MEJOR este requisito?",
    choices: [
      "Schedule a manual audit of every router configuration against the CIS Benchmark each quarter",
      "Compare running configurations with the golden baseline after every change and alert on drift",
      "Reload the routers during the next maintenance window so that they return to the startup configuration",
      "Disable SNMPv2c polling on the monitoring platform so that community strings are ignored"
    ],
    answer: 1,
    rationale: [
      "Una auditoría trimestral detecta tarde (meses) y depende de una revisión manual: no cumple «within hours».",
      "Un gestor de configuración (NCM) que compara la running-config con la baseline tras cada cambio, apoyado en el AAA accounting, convierte el drift en una alerta en horas y lo canaliza a change management.",
      "Si los cambios se guardaron en la startup-config, reaparecen tras el reinicio; además se pierde evidencia y nada impide que vuelva a ocurrir.",
      "Cambiar la plataforma de monitorización no corrige los routers: seguirían aceptando SNMPv2c con una comunidad por defecto."
    ],
    explanation: "**Configuration drift**: la configuración real se aparta de la **baseline** sin un cambio aprobado. Pistas del enunciado: *approved build standard*, *no change tickets*, *detected within hours* → comparación automática y continua contra la golden config, alertas y change management.",
    ref: T + "config-drift",
    tags: ["drift", "baseline", "change-management"]
  },
  {
    id: "3.3-02",
    obj: "3.3",
    type: "single",
    diff: 3,
    stem: "A company added a second WAN link between headquarters and the data center. The new link terminates on a different firewall that is not clustered with the existing one. Since then, HTTPS sessions from some headquarters users to an internal application fail intermittently. The new firewall logs the following:<pre>%ASA-6-106015: Deny TCP (no connection) from 10.50.1.10/443 to 10.20.4.31/52844 flags SYN ACK on interface dc-link</pre>Which of the following is the MOST likely cause?",
    stem_es: "Una empresa añadió un segundo enlace WAN entre la sede y el centro de datos. El nuevo enlace termina en un firewall distinto que no está en clúster con el existente. Desde entonces, las sesiones HTTPS de algunos usuarios de la sede hacia una aplicación interna fallan de forma intermitente. El nuevo firewall registra lo que se muestra. ¿Cuál es la causa MÁS probable?",
    choices: [
      "The application's TLS certificate is not trusted by the clients that connect from headquarters",
      "The access policy on the new firewall lacks an explicit rule that permits inbound TCP 443",
      "The MSS advertised in the SYN exceeds the new link's MTU, so the handshake is fragmented and dropped",
      "Return traffic is taking a different path than the SYN, so the new firewall has no state for it"
    ],
    answer: 3,
    rationale: [
      "Un problema de confianza en el certificado aparece en el cliente como error TLS, después del saludo TCP; no como un descarte del SYN-ACK en el firewall.",
      "Un rechazo por política se registra como denegación por la access-list (otro mensaje). «No connection» indica falta de estado, no de regla, y abrir reglas no crea el estado que falta.",
      "Un MSS excesivo afecta a los segmentos grandes de datos, no al SYN-ACK del saludo de tres vías, y no provoca descartes por falta de conexión.",
      "106015 «Deny TCP (no connection)» con flags SYN ACK significa que el firewall ve la respuesta de una conexión cuyo SYN pasó por el otro firewall: asimetría de rutas con firewalls stateful que no comparten estado."
    ],
    explanation: "**Asymmetric routing** con firewalls stateful que no comparten estado. Arreglo: devolver la simetría (métricas, PBR) o agrupar los firewalls con el estado sincronizado; nunca desactivar la inspección de estado. Pistas: *different firewall, not clustered*, *intermittently*, *no connection … SYN ACK*.",
    ref: T + "routing-errors",
    tags: ["routing", "asymmetric-routing", "stateful-firewall"]
  },
  {
    id: "3.3-03",
    obj: "3.3",
    type: "single",
    diff: 1,
    stem: "A network administrator created VLAN 30 for IP phones on the core switch and assigned the phone ports on an access switch to that VLAN. The phones cannot obtain DHCP leases, while VLANs 10 and 20 on the same switch work normally. The uplink shows:<pre>Port        Mode   Encapsulation  Status    Native vlan\nGi1/0/48    on     802.1q         trunking  999\n\nPort        Vlans allowed on trunk\nGi1/0/48    10,20,999</pre>Which command on the uplink BEST resolves the issue without affecting the other VLANs?",
    stem_es: "Un administrador creó en el switch core la VLAN 30 para teléfonos IP y asignó a esa VLAN los puertos de los teléfonos de un switch de acceso. Los teléfonos no obtienen dirección por DHCP, mientras que las VLAN 10 y 20 del mismo switch funcionan. El uplink muestra la salida indicada. ¿Qué comando en el uplink resuelve MEJOR el problema sin afectar a las demás VLAN?",
    choices: [
      "switchport trunk allowed vlan 30",
      "switchport trunk native vlan 30",
      "switchport trunk allowed vlan add 30",
      "switchport mode dynamic desirable"
    ],
    answer: 2,
    rationale: [
      "Sin `add`, el comando sustituye la lista: el trunk llevaría solo la VLAN 30 y se cortarían la 10, la 20 y la native.",
      "Cambiar la native VLAN no añade la 30 como VLAN etiquetada y, si no coincide en ambos extremos, provoca un native VLAN mismatch.",
      "Añade la VLAN 30 a la lista de VLAN permitidas del trunk y conserva las demás.",
      "Activar DTP reintroduce la negociación del trunk (riesgo de VLAN hopping por switch spoofing) y no cambia la lista de VLAN permitidas."
    ],
    explanation: "La VLAN no viaja por el trunk: `Vlans allowed on trunk` = 10,20,999. **Trampa clásica:** `allowed vlan 30` sin `add` reemplaza la lista y provoca una caída mayor. Pista del enunciado: *without affecting the other VLANs*.",
    ref: T + "switching-errors",
    tags: ["switching", "vlan", "trunk"]
  },
  {
    id: "3.3-04",
    obj: "3.3",
    type: "single",
    diff: 2,
    stem: "An online retailer holds 203.0.113.0/24 and originates it from AS 64500. Last month, another autonomous system announced the same prefix and part of the internet's traffic to the retailer was diverted for two hours. The retailer wants networks that validate routes to reject such announcements in the future. Which of the following BEST addresses this requirement?",
    stem_es: "Un comercio online es titular de 203.0.113.0/24 y lo origina desde el AS 64500. El mes pasado otro sistema autónomo anunció el mismo prefijo y parte del tráfico de Internet hacia el comercio se desvió durante dos horas. El comercio quiere que, en adelante, las redes que validan rutas rechacen ese tipo de anuncios. ¿Qué opción responde MEJOR a este requisito?",
    choices: [
      "Publish ROAs that authorize AS 64500 to originate 203.0.113.0/24 with a maximum length of /24",
      "Configure TCP-AO authentication on every eBGP session with the retailer's upstream transit providers",
      "Encrypt all customer traffic to the storefront with IPsec tunnels to the data center",
      "Permanently announce two /25 more-specific prefixes so that they win longest prefix match"
    ],
    answer: 0,
    rationale: [
      "Una ROA firmada declara qué AS puede originar el prefijo: las redes que hacen route origin validation marcarán como Invalid el anuncio del otro AS y lo descartarán. Con maxLength /24 tampoco aceptarán prefijos más específicos falsos.",
      "TCP-AO protege la sesión con tus vecinos frente a suplantación o resets, pero no impide que otro AS, en otra parte de Internet, anuncie tu prefijo.",
      "IPsec protege el contenido, no decide por dónde se enruta: el tráfico seguiría desviándose; además no es viable con clientes de Internet.",
      "Anunciar /25 es una reacción táctica durante un secuestro; muchas redes filtran prefijos más largos que /24 y no aporta validación duradera."
    ],
    explanation: "**Insecure routing / BGP hijacking** → **RPKI**: el titular publica **ROAs** y quien recibe aplica **route origin validation** (descarta las rutas Invalid). Pistas: *another AS announced the same prefix*, *networks that validate routes should reject*.",
    ref: T + "insecure-routing",
    tags: ["bgp", "rpki", "routing-security"]
  },
  {
    id: "3.3-05",
    obj: "3.3",
    type: "single",
    diff: 3,
    stem: "A site-to-site IPsec tunnel between a branch and headquarters is up. Branch users can ping servers and open SSH sessions, but SMB file copies and some HTTPS pages stall right after the session starts. A packet capture shows full-size TCP segments with the DF bit set being retransmitted, and no ICMP messages arrive at the sending hosts. A firewall in the path drops all ICMP. Which of the following BEST resolves the issue?",
    stem_es: "Un túnel IPsec site-to-site entre una sucursal y la sede está levantado. Los usuarios de la sucursal hacen ping a los servidores y abren sesiones SSH, pero las copias SMB y algunas páginas HTTPS se quedan colgadas nada más empezar. Una captura muestra segmentos TCP de tamaño completo con el bit DF retransmitiéndose, y a los equipos emisores no les llega ningún mensaje ICMP. Un firewall del camino descarta todo el ICMP. ¿Qué opción resuelve MEJOR el problema?",
    choices: [
      "Change the ESP proposal to AES-GCM so that each packet carries less encryption overhead",
      "Move the tunnel to IKEv1 aggressive mode to shorten the negotiation between the peers",
      "Clamp the TCP MSS on the tunnel interface and permit ICMP fragmentation-needed messages",
      "Clear the DF bit on every server so that routers can fragment all oversized packets"
    ],
    answer: 2,
    rationale: [
      "AES-GCM ahorra unos bytes por paquete, pero los segmentos de tamaño completo con DF seguirían sin caber en el túnel y PMTUD seguiría roto por el ICMP bloqueado.",
      "El modo de IKE afecta a la negociación, que ya funciona; además aggressive mode debilita la protección de la PSK.",
      "MSS clamping (p. ej., `ip tcp adjust-mss 1360`) hace que TCP negocie segmentos que caben en el túnel, y permitir el ICMP tipo 3 código 4 repara PMTUD para el resto del tráfico.",
      "Tocar el bit DF en todos los servidores no es práctico, obliga a fragmentar (más carga y pérdidas) y no corrige la causa: el ICMP filtrado."
    ],
    explanation: "**PMTUD black hole** en un túnel: los paquetes pequeños pasan y los grandes no; DF + ICMP bloqueado. Pistas: *ping and SSH work*, *stall*, *DF bit*, *no ICMP*, *drops all ICMP* → **MSS clamping** y permitir *fragmentation needed*.",
    ref: T + "vpn-errors",
    tags: ["ipsec", "mtu", "mss", "pmtud"]
  },

  /* ------------------------------------------------------------ IPS/IDS issues */
  {
    id: "3.3-06",
    obj: "3.3",
    type: "multi",
    diff: 2,
    stem: "A SOC receives about 6,000 IDS alerts every Tuesday night from a single signature that detects SQL injection attempts. All of them come from 10.20.8.15, the authorized vulnerability scanner, during its approved scan window. The SOC manager wants to reduce the noise without creating a blind spot. Which of the following actions BEST meet this goal?",
    stem_es: "Un SOC recibe unas 6.000 alertas del IDS cada martes por la noche de una sola firma que detecta intentos de inyección SQL. Todas vienen de 10.20.8.15, el escáner de vulnerabilidades autorizado, durante su ventana de escaneo aprobada. El responsable del SOC quiere reducir el ruido sin crear un punto ciego. ¿Qué acciones cumplen MEJOR este objetivo?",
    choices: [
      "Suppress that signature only for source 10.20.8.15, with a documented owner and review date",
      "Disable the SQL injection signature on all sensors until the scan program is redesigned",
      "Verify after the change that the signature still alerts on matching traffic from other sources",
      "Raise the global alert threshold so that only critical-severity events reach the SOC",
      "Add the entire server subnet to the IDS pass list during the weekly scan window",
      "Move the sensor outside the firewall so that internal scanner traffic is not inspected"
    ],
    answer: [0, 2],
    rationale: [
      "Supresión estrecha (una firma y un origen), documentada y con caducidad: elimina el ruido conocido y la firma sigue activa para cualquier otro origen.",
      "Deshabilitar la firma elimina el ruido y también la detección de una inyección SQL real: crea justo el punto ciego que se quiere evitar.",
      "Tras afinar hay que validar que no se creó un falso negativo: la firma debe seguir disparando con tráfico de otros orígenes (p. ej., reproduciendo una captura en laboratorio).",
      "Subir el umbral global cambia falsos positivos por falsos negativos en todas las firmas a la vez.",
      "Excluir toda la subred de servidores durante la ventana deja sin inspección cualquier ataque real contra esos servidores en ese horario.",
      "Mover el sensor cambia lo que ve (pierde el tráfico interno), no la precisión de la regla, y crea un punto ciego mayor."
    ],
    explanation: "Tuning correcto de un **false positive**: **suppression** estrecha (firma + origen), con dueño y fecha de revisión, y **validación** posterior de que la detección sigue funcionando. Pistas: *single signature*, *authorized scanner*, *without creating a blind spot*.",
    ref: T + "ids-ips",
    tags: ["ids", "tuning", "false-positive"]
  },
  {
    id: "3.3-07",
    obj: "3.3",
    type: "single",
    diff: 2,
    stem: "A company migrated its web servers to a new cloud VPC (172.20.0.0/16) and mirrors their traffic to the existing Suricata sensor. An authorized penetration test against those servers generated no alerts, although the same test against the on-premises servers (10.0.0.0/16) triggered dozens. The sensor configuration includes:<pre>vars:\n  address-groups:\n    HOME_NET: \"[10.0.0.0/16]\"\n    EXTERNAL_NET: \"!$HOME_NET\"</pre>Which of the following is the MOST likely cause of the missed detections?",
    stem_es: "Una empresa migró sus servidores web a una nueva VPC (172.20.0.0/16) y espeja su tráfico al sensor Suricata existente. Una prueba de penetración autorizada contra esos servidores no generó ninguna alerta, aunque la misma prueba contra los servidores locales (10.0.0.0/16) disparó decenas. La configuración del sensor incluye lo indicado. ¿Cuál es la causa MÁS probable de las detecciones perdidas?",
    choices: [
      "The rules use $HOME_NET, which does not include the new VPC address range",
      "The sensor needs TLS inspection because traffic inside a cloud VPC is always encrypted",
      "The signature set is outdated and does not cover the techniques used in the test",
      "Traffic mirroring adds latency that causes the sensor to drop most of the packets"
    ],
    answer: 0,
    rationale: [
      "Las reglas típicas son `$EXTERNAL_NET -> $HOME_NET`: si la VPC no está en HOME_NET, su tráfico no coincide con lo que las reglas consideran «nuestro» y no alertan. Hay que añadir 172.20.0.0/16 y recargar.",
      "El tráfico dentro de una VPC no va cifrado «siempre», y el mismo test contra los servidores locales sí generó alertas: apunta a la configuración, no al cifrado.",
      "Las firmas detectaron el mismo test contra los servidores locales: el contenido de las reglas no es el problema.",
      "El espejado no añade latencia a la ruta de inspección, y una pérdida por saturación daría detecciones parciales, no cero."
    ],
    explanation: "**Rule misconfiguration**: variables de red desactualizadas tras un cambio de arquitectura dejan zonas sin cubrir. Pistas: *new VPC*, *the same test against on-premises servers triggered dozens*, `HOME_NET`.",
    ref: T + "ids-ips",
    tags: ["ids", "suricata", "rule-variables"]
  },

  /* ------------------------------------------------------------- Observability */
  {
    id: "3.3-08",
    obj: "3.3",
    type: "single",
    diff: 1,
    stem: "A threat intelligence report lists an IP address that has been used as a command-and-control server for the past three months. The security team must quickly identify every internal host that communicated with that address during that period. Only metadata is needed and the storage budget is limited. Which data source BEST meets this requirement?",
    stem_es: "Un informe de threat intelligence señala una IP usada como servidor de comando y control durante los últimos tres meses. El equipo de seguridad debe identificar rápido todos los equipos internos que se comunicaron con esa dirección en ese periodo. Solo necesita metadatos y el presupuesto de almacenamiento es limitado. ¿Qué fuente de datos cumple MEJOR el requisito?",
    choices: [
      "Full packet captures stored from the internet edge links",
      "Query logs from the internal recursive DNS servers",
      "SNMP interface utilization counters from the core switches",
      "NetFlow/IPFIX records exported by the edge routers"
    ],
    answer: 3,
    rationale: [
      "La captura completa sirve para ver contenido, pero guardar tres meses es carísimo y casi nunca existe ese histórico; el requisito pide solo metadatos.",
      "El indicador es una IP: si el malware se conecta directamente a ella, no hay ninguna consulta DNS que registrar.",
      "Los contadores SNMP son agregados por interfaz: dicen cuánto tráfico hubo, no quién habló con quién.",
      "Los flujos registran origen, destino, puertos, bytes y tiempos de cada conversación: baratos de guardar durante meses y suficientes para saber quién contactó con la IP."
    ],
    explanation: "**Observability**: flujos (NetFlow/IPFIX) = quién, con quién, cuándo y cuánto; captura de paquetes = qué exactamente; telemetría = salud del equipo. Pistas: *every internal host*, *three months*, *only metadata*, *storage budget*.",
    ref: T + "observability",
    tags: ["netflow", "observability"]
  },

  /* -------------------------------------------------------------- DNS security */
  {
    id: "3.3-09",
    obj: "3.3",
    type: "single",
    diff: 3,
    stem: "Users report that the company's public website, www.example.com, fails to resolve through validating resolvers, while some resolvers that do not validate return it normally. On December 1, 2026, an engineer runs the following:<pre>$ dig +dnssec www.example.com @10.10.5.53\n;; -&gt;&gt;HEADER&lt;&lt;- opcode: QUERY, status: SERVFAIL\n\n$ dig +dnssec +cd www.example.com @10.10.5.53\n;; -&gt;&gt;HEADER&lt;&lt;- opcode: QUERY, status: NOERROR\nwww.example.com. 3600 IN A 203.0.113.80\nwww.example.com. 3600 IN RRSIG A 13 3 3600 20261125000000 20261111000000 34505 example.com. kX9c...</pre>Which of the following BEST resolves the issue?",
    stem_es: "Los usuarios informan de que la web pública de la empresa, www.example.com, no resuelve a través de resolvers que validan, mientras que algunos resolvers que no validan la devuelven con normalidad. El 1 de diciembre de 2026 un ingeniero ejecuta lo indicado. ¿Qué opción resuelve MEJOR el problema?",
    choices: [
      "Disable DNSSEC validation on the corporate resolvers until the issue disappears",
      "Re-sign the example.com zone and repair the automated signing process",
      "Flush the resolver caches to remove a poisoned record for www.example.com",
      "Publish a new DS record for example.com directly in the DNS root zone"
    ],
    answer: 1,
    rationale: [
      "Desactivar la validación devuelve el nombre, pero deja a toda la empresa sin protección frente a respuestas falsificadas; el fallo está en la zona, no en el resolver.",
      "El campo de expiración de la RRSIG (20261125000000) ya pasó: los resolvers que validan consideran la respuesta bogus y devuelven SERVFAIL. Re-firmar la zona y arreglar la re-firma automática restaura la cadena.",
      "Con `+cd` el registro existe y es el esperado: no hay un dato envenenado, sino una firma caducada; vaciar la caché no la renueva.",
      "El DS de example.com se publica en la zona padre (.com) a través del registrador, no en la raíz; y no es el DS lo que caducó."
    ],
    explanation: "**DNSSEC troubleshooting**: un SERVFAIL que desaparece con `+cd` (*checking disabled*) es un fallo de validación. En la RRSIG, el primer sello de tiempo es la expiración (25-11-2026), anterior a la fecha de la prueba. Pistas: *validating resolvers fail*, *non-validating resolvers work*, `+cd` → NOERROR.",
    ref: T + "dnssec",
    tags: ["dns", "dnssec", "rrsig"]
  },
  {
    id: "3.3-10",
    obj: "3.3",
    type: "match",
    diff: 2,
    stem: "A security architect is mapping DNS and email problems to the control that BEST addresses each one. Match each problem to its control.",
    stem_es: "Un arquitecto de seguridad relaciona problemas de DNS y de correo con el control que mejor resuelve cada uno. Empareja cada problema con su control.",
    pairs: [
      ["Forged DNS answers are being accepted and cached by the corporate resolvers", "DNSSEC validation on the recursive resolvers"],
      ["Infected hosts try to resolve known command-and-control domains", "DNS sinkhole using a response policy zone"],
      ["Any internet host can download the complete public zone", "Restrict AXFR to the secondaries and require TSIG"],
      ["Browsers send DNS queries over HTTPS to public resolvers, bypassing logging", "Endpoint policy that points DoH to the corporate resolver"],
      ["Contracts must be readable only by the intended recipient, even in mailboxes", "S/MIME encryption with the recipient's certificate"]
    ],
    extra: ["DMARC policy set to p=reject"],
    explanation: "**DNSSEC** frena las respuestas falsificadas (*DNS poisoning*) en el resolver que valida; el **sinkhole/RPZ** bloquea las consultas a C2 y delata a los equipos infectados; **AXFR restringido + TSIG** evita la enumeración de la zona; la **política de DoH en el endpoint** (más bloquear DoH externo) recupera la visibilidad; **S/MIME** cifra el contenido de extremo a extremo. DMARC `p=reject` protege tu dominio contra la suplantación del From, que no es ninguno de estos problemas.",
    ref: T + "dns",
    tags: ["dns", "dnssec", "sinkhole", "zone-transfer", "doh", "smime"]
  },

  /* ------------------------------------------------------------ Email security */
  {
    id: "3.3-11",
    obj: "3.3",
    type: "single",
    diff: 2,
    stem: "A retailer moved its newsletters to an email service provider (ESP). Since the company changed its DMARC policy to p=quarantine, many newsletters land in spam. A recipient's message header shows:<pre>Authentication-Results: mx.receiver.example;\n  dkim=pass header.d=esp-mail.example.net header.s=s1;\n  spf=pass smtp.mailfrom=bounces.esp-mail.example.net;\n  dmarc=fail (p=QUARANTINE) header.from=example.com</pre>Which of the following BEST resolves the issue while keeping the DMARC policy?",
    stem_es: "Un comercio trasladó sus boletines a un proveedor de envío de correo (ESP). Desde que cambió su política DMARC a p=quarantine, muchos boletines acaban en spam. La cabecera de un destinatario muestra lo indicado. ¿Qué opción resuelve MEJOR el problema manteniendo la política DMARC?",
    choices: [
      "Add include:esp-mail.example.net to the SPF record published for example.com",
      "Change the DMARC record to strict alignment (adkim=s; aspf=s) to make the checks consistent",
      "Have the ESP sign with d=example.com using a selector published under example.com",
      "Ask the ESP to add a second DKIM signature that uses the ESP's own domain"
    ],
    answer: 2,
    rationale: [
      "SPF se evalúa contra el dominio del MAIL FROM (bounces.esp-mail.example.net), no contra example.com: añadir el include no cambia el resultado ni crea alineación.",
      "La alineación estricta es más exigente: ni siquiera los subdominios de example.com alinearían; empeora el problema.",
      "Con DKIM `d=example.com` (selector delegado por CNAME o TXT con la clave del ESP), DKIM pasa alineado con el From y DMARC pasa aunque SPF siga sin alinear.",
      "Ya existe una firma válida con el dominio del ESP, pero no está alineada con el From; otra igual no aporta nada."
    ],
    explanation: "**DMARC alignment**: DMARC pasa si SPF **o** DKIM pasan **y** su dominio coincide con el del From. Pistas: *SPF and DKIM pass* + *dmarc=fail* + `header.d` y `smtp.mailfrom` de otro dominio → **custom DKIM** (o un *custom return-path* en un subdominio propio).",
    ref: T + "dmarc",
    tags: ["email", "dmarc", "dkim", "alignment"]
  },

  /* ------------------------------------------ TLS errors, cipher mismatch, PKI */
  {
    id: "3.3-12",
    obj: "3.3",
    type: "single",
    diff: 2,
    stem: "After the security team disabled TLS 1.0, TLS 1.1 and all CBC cipher suites on a warehouse web application, the legacy handheld scanners can no longer connect. The vendor confirms that the scanners support only TLS 1.0 with 3DES and will be replaced in nine months. The server log shows <code>no shared cipher</code>. Which of the following is the BEST course of action?",
    stem_es: "Después de que el equipo de seguridad deshabilitara TLS 1.0, TLS 1.1 y todas las suites CBC en una aplicación web del almacén, los escáneres de mano heredados ya no conectan. El fabricante confirma que solo soportan TLS 1.0 con 3DES y que se sustituirán en nueve meses. El log del servidor muestra «no shared cipher». ¿Cuál es la MEJOR forma de actuar?",
    choices: [
      "Re-enable TLS 1.0 and the 3DES suites on the application server for every client until the scanners are replaced",
      "Replace the server certificate with a 4096-bit RSA certificate that the old scanners can process",
      "Disable certificate validation on the scanners so that the handshake requires fewer steps",
      "Isolate the scanners in a dedicated segment behind a TLS proxy that uses TLS 1.2 to the server"
    ],
    answer: 3,
    rationale: [
      "Reabre protocolos y suites débiles para todos los clientes durante nueve meses; lo esperado es aislar al cliente legacy con un control compensatorio.",
      "El tamaño de la clave del certificado no cambia las versiones ni las suites que soporta el escáner: seguiría sin suite común.",
      "La validación del certificado ocurre después de acordar versión y suite: desactivarla no resuelve el desacuerdo y elimina la protección frente a intermediarios.",
      "Control compensatorio: los escáneres solo hablan TLS 1.0 dentro de un segmento aislado y el proxy usa TLS 1.2 con suites modernas hacia el servidor, hasta su sustitución."
    ],
    explanation: "**Cipher mismatch** con un cliente legacy: no rebajes el servidor para todos; **aísla** el cliente y usa un **TLS proxy** como control compensatorio con fecha de retirada. Pistas: *only TLS 1.0 with 3DES*, *replaced in nine months*, `no shared cipher`.",
    ref: T + "cipher-mismatch",
    tags: ["tls", "cipher-mismatch", "legacy", "compensating-control"]
  },
  {
    id: "3.3-13",
    obj: "3.3",
    type: "single",
    diff: 1,
    stem: "An internal Python integration started failing with <code>CERTIFICATE_VERIFY_FAILED</code> after the API it calls moved to a certificate issued by the company's private CA. A developer proposes setting <code>verify=False</code> in the HTTP client to restore the service. Which of the following should the security engineer recommend INSTEAD?",
    stem_es: "Una integración interna en Python empezó a fallar con CERTIFICATE_VERIFY_FAILED cuando la API a la que llama pasó a usar un certificado emitido por la CA privada de la empresa. Un desarrollador propone poner verify=False en el cliente HTTP para restablecer el servicio. ¿Qué debería recomendar EN SU LUGAR el ingeniero de seguridad?",
    choices: [
      "Configure the client to trust the corporate root CA bundle",
      "Switch the integration from HTTPS to HTTP inside the internal network",
      "Pin the current leaf certificate and skip chain validation",
      "Disable hostname verification but keep chain validation enabled"
    ],
    answer: 0,
    rationale: [
      "La causa es que el cliente no conoce la raíz privada. Añadirla al bundle de confianza de la aplicación (`verify=\"/etc/pki/corp-root.pem\"` o `REQUESTS_CA_BUNDLE`) arregla la validación sin desactivarla.",
      "Pasar a HTTP elimina el cifrado y la autenticación del canal: cualquiera en la red interna podría leer o alterar los datos.",
      "Fijar el leaf y saltarse la cadena se rompe en cada renovación y no valida la confianza real; el pinning se usa además de una validación correcta, no en su lugar.",
      "El error es de confianza en la cadena, no de nombre: seguiría fallando, y quitar la verificación del nombre abriría la puerta a suplantaciones."
    ],
    explanation: "**Issues with cryptographic implementations**: desactivar la validación (`verify=False`, `curl -k`, `InsecureSkipVerify`) es un fallo de implementación, no un arreglo. Pista: *private CA* → distribuir la raíz al trust store de la aplicación (**PKI issue**).",
    ref: T + "crypto-implementation",
    tags: ["pki", "tls", "code", "certificate-validation"]
  },

  /* ------------------------------------------- DoS/DDoS y resource exhaustion */
  {
    id: "3.3-14",
    obj: "3.3",
    type: "multi",
    diff: 2,
    stem: "An online retailer's 10 Gbps internet link is saturated by a UDP reflection attack, and at the same time its web servers report tens of thousands of half-open TCP connections. The company has an on-demand contract with a cloud scrubbing provider. Which of the following actions BEST mitigate the attack?",
    stem_es: "El enlace a Internet de 10 Gbps de un comercio online está saturado por un ataque de reflexión UDP y, a la vez, sus servidores web registran decenas de miles de conexiones TCP a medio abrir. La empresa tiene un contrato bajo demanda con un proveedor de scrubbing en la nube. ¿Qué acciones mitigan MEJOR el ataque?",
    choices: [
      "Divert the targeted prefix to the scrubbing provider with the pre-agreed BGP announcement",
      "Add deny rules for the attacking source addresses on the edge firewall",
      "Enable SYN cookies and per-source connection limits on the load balancers",
      "Ask the current ISP to upgrade the internet link to 20 Gbps",
      "Increase the timeout for half-open connections to tolerate slow clients",
      "Disable logging on the edge firewalls to free CPU during the attack"
    ],
    answer: [0, 2],
    rationale: [
      "Lo volumétrico se limpia antes de tu enlace: el anuncio BGP pactado desvía el prefijo al centro de scrubbing, que devuelve solo tráfico limpio (a menudo por GRE).",
      "El enlace ya está saturado antes de llegar al firewall, y en una reflexión los orígenes son miles de reflectores: filtrar ahí llega tarde.",
      "Las SYN cookies evitan guardar estado hasta que el cliente completa el handshake, y los límites por origen frenan el agotamiento de la tabla de conexiones.",
      "Ampliar el enlace tarda y el atacante escala más barato que tú: no es una mitigación durante el ataque.",
      "Alargar el timeout de las conexiones a medio abrir agrava el agotamiento de recursos: la tabla se llena antes.",
      "Desactivar el logging deja sin visibilidad durante el incidente y no ataca ninguna de las dos causas."
    ],
    explanation: "DDoS por capas: lo **volumétrico** se limpia **antes** de tu enlace (scrubbing o CDN); el **resource exhaustion** de la tabla de estado (SYN flood) se frena en tus equipos con **SYN cookies** y límites. Pistas: *link is saturated*, *half-open connections*, *on-demand scrubbing contract*.",
    ref: T + "ddos",
    tags: ["ddos", "scrubbing", "syn-cookies", "resource-exhaustion"]
  },

  /* ---------------------------------------------------------------- ACL issues */
  {
    id: "3.3-15",
    obj: "3.3",
    type: "order",
    diff: 2,
    stem: "A network engineer must rebuild the ACL that filters traffic from the internal user networks to the servers in 10.50.0.0/16. Requirements: the contractor jump host 10.20.9.50 can never use SSH; the admin subnet 10.20.9.0/24 can use SSH to the servers; no other subnet in 10.20.0.0/16 can use SSH to the servers; every subnet in 10.20.0.0/16 can reach any other TCP service on the servers; all other traffic is dropped and logged. Place the entries in the order in which they must appear in the ACL.",
    stem_es: "Un ingeniero de red debe rehacer la ACL que filtra el tráfico de las redes internas de usuarios hacia los servidores de 10.50.0.0/16. Requisitos: el jump host del contratista 10.20.9.50 nunca puede usar SSH; la subred de administración 10.20.9.0/24 puede usar SSH hacia los servidores; ninguna otra subred de 10.20.0.0/16 puede usar SSH hacia los servidores; todas las subredes de 10.20.0.0/16 pueden llegar a cualquier otro servicio TCP de los servidores; el resto del tráfico se descarta y se registra. Ordena las entradas tal como deben aparecer en la ACL.",
    items: [
      "deny tcp host 10.20.9.50 any eq 22 log",
      "permit tcp 10.20.9.0 0.0.0.255 10.50.0.0 0.0.255.255 eq 22",
      "deny tcp 10.20.0.0 0.0.255.255 10.50.0.0 0.0.255.255 eq 22 log",
      "permit tcp 10.20.0.0 0.0.255.255 10.50.0.0 0.0.255.255",
      "deny ip any any log"
    ],
    explanation: "Cuando las acciones difieren, ordena **de lo más específico a lo más general**: el host del contratista antes que su subred; la subred de administración antes que el deny de SSH para el resto; ese deny antes del permiso TCP general; y, al final, un `deny ip any any log` explícito que deja rastro de lo que el **implicit deny** descartaría en silencio. Si una regla amplia va antes, **sombrea** a la específica (*rule shadowing*) y esta nunca coincide.",
    ref: T + "acl",
    tags: ["acl", "rule-shadowing", "implicit-deny"]
  }
];
