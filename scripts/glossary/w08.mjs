// scripts/glossary/w08.mjs — Semana 08 (parte A): Network infrastructure troubleshooting (3.3)
export default [
  {
    en: "Golden configuration (to revert to the golden config)",
    es: "Configuración de referencia aprobada",
    def: "Configuración base aprobada y versionada para cada tipo de equipo; sirve para detectar y revertir la deriva (configuration drift).",
    ex: "The engineer **reverted the router to the golden config** after the compliance scan flagged an unauthorized ACL entry."
  },
  {
    en: "Network configuration manager (NCM)",
    es: "Gestor de configuraciones de red",
    def: "Herramienta que descarga y versiona las configuraciones de los equipos, las compara con la baseline y alerta de los cambios no aprobados.",
    ex: "An **NCM** that compares running configurations with the baseline would have detected the drift within hours."
  },
  {
    en: "Asymmetric routing",
    es: "Enrutamiento asimétrico",
    def: "La ida y la vuelta de una conexión siguen caminos distintos; un firewall stateful que solo ve un sentido descarta el tráfico por falta de estado.",
    ex: "**Asymmetric routing** caused the second firewall to drop SYN-ACK packets as out-of-state traffic."
  },
  {
    en: "Unicast Reverse Path Forwarding (uRPF)",
    es: "Verificación de la ruta inversa",
    def: "Comprueba que existe una ruta de vuelta hacia la IP de origen; strict exige que salga por la interfaz de entrada, loose solo que exista.",
    ex: "Enable **uRPF** in strict mode on single-homed edge interfaces to drop packets with spoofed source addresses."
  },
  {
    en: "Trunk port (802.1Q)",
    es: "Puerto troncal",
    def: "Enlace que transporta varias VLAN etiquetadas; solo pasan las VLAN de su lista de permitidas (allowed VLANs).",
    ex: "VLAN 30 was missing from the **trunk's allowed VLAN list**, so the phones never reached the DHCP server."
  },
  {
    en: "Native VLAN mismatch",
    es: "Discrepancia de VLAN nativa",
    def: "Los dos extremos de un trunk usan una VLAN nativa (sin etiqueta) distinta: mezcla tráfico entre VLAN y lo detecta CDP con un aviso.",
    ex: "The switch logged a **native VLAN mismatch** between the access switch and the core."
  },
  {
    en: "VLAN hopping",
    es: "Salto de VLAN",
    def: "Ataque que alcanza otra VLAN suplantando un switch (DTP) o con doble etiqueta; se previene con trunks fijos sin DTP y native VLAN sin uso.",
    ex: "Disabling DTP with `switchport nonegotiate` and using an unused native VLAN mitigates **VLAN hopping**."
  },
  {
    en: "BPDU Guard",
    es: "Protección BPDU",
    def: "Función de STP que pone en err-disabled un puerto de acceso (PortFast) si recibe una BPDU, para evitar bucles y switches no autorizados.",
    ex: "**BPDU Guard** shut down the port when a user connected an unmanaged switch with spanning tree enabled."
  },
  {
    en: "Routing protocol authentication (to authenticate neighbors)",
    es: "Autenticación del protocolo de enrutamiento",
    def: "Clave compartida o HMAC entre routers vecinos (OSPF, EIGRP, BGP) para que solo los autorizados formen adyacencias e intercambien rutas.",
    ex: "Configure **OSPF authentication** with HMAC-SHA so that a rogue router cannot form an adjacency."
  },
  {
    en: "BGP hijacking (route hijack)",
    es: "Secuestro de rutas BGP",
    def: "Otro sistema autónomo anuncia un prefijo ajeno (o uno más específico) y desvía el tráfico; se mitiga con RPKI, ROV y filtros de prefijos.",
    ex: "After a **BGP hijack** diverted traffic, the company published ROAs for all its prefixes."
  },
  {
    en: "Resource Public Key Infrastructure (RPKI)",
    es: "Infraestructura de clave pública de recursos",
    def: "PKI que vincula prefijos IP y números de AS con sus titulares mediante certificados y objetos firmados como las ROA.",
    ex: "**RPKI** lets networks verify which autonomous system is authorized to originate a prefix."
  },
  {
    en: "Route Origin Authorization (ROA)",
    es: "Autorización de origen de ruta",
    def: "Objeto RPKI firmado por el titular de un prefijo que indica qué AS puede originarlo y con qué longitud máxima.",
    ex: "The ROA allows **AS 64500 to originate 203.0.113.0/24 with a maximum length of /24**."
  },
  {
    en: "Route origin validation (ROV)",
    es: "Validación del origen de ruta",
    def: "El router compara cada anuncio BGP con las ROA validadas y lo marca Valid, Invalid o NotFound; la política suele descartar los Invalid.",
    ex: "The ISP enabled **route origin validation** and now drops RPKI-invalid routes."
  },
  {
    en: "IKE_SA_INIT / IKE_AUTH (IKEv2 exchanges)",
    es: "Intercambios iniciales de IKEv2",
    def: "IKE_SA_INIT negocia algoritmos y Diffie-Hellman; IKE_AUTH autentica (PSK o certificado) y crea la primera Child SA. Equivalen a Phase 1 de IKEv1 (y Phase 2 a la Child SA).",
    ex: "The tunnel failed in **IKE_SA_INIT** with NO_PROPOSAL_CHOSEN, so authentication was never attempted."
  },
  {
    en: "Traffic selectors (proxy IDs)",
    es: "Selectores de tráfico",
    def: "Las subredes local y remota que protege una SA de IPsec; deben ser espejo en ambos extremos o aparece TS_UNACCEPTABLE.",
    ex: "Phase 2 failed because the **traffic selectors** on both peers did not match."
  },
  {
    en: "NAT traversal (NAT-T)",
    es: "Atravesar NAT",
    def: "Extensión que detecta NAT en IKE y encapsula ESP en UDP 4500 para que el túnel funcione detrás de dispositivos NAT.",
    ex: "Only the branch behind the carrier's NAT failed until **UDP 4500 was allowed for NAT-T**."
  },
  {
    en: "MSS clamping (to adjust the TCP MSS)",
    es: "Ajuste del MSS de TCP",
    def: "El router reescribe el MSS anunciado en los SYN para que los segmentos quepan en el túnel y no dependan de la fragmentación ni de PMTUD.",
    ex: "**Clamping the TCP MSS** to 1360 on the tunnel interface fixed the stalled file transfers."
  },
  {
    en: "Path MTU discovery (PMTUD) black hole",
    es: "Agujero negro de PMTUD",
    def: "Los paquetes grandes con DF se pierden en silencio porque se filtran los ICMP «fragmentation needed»: lo pequeño pasa y lo grande se cuelga.",
    ex: "Blocking all ICMP at the firewall created a **PMTUD black hole** for traffic through the tunnel."
  },
  {
    en: "Rule shadowing (to resequence an ACL)",
    es: "Regla sombreada",
    def: "Una regla más amplia situada antes coincide primero y hace que una regla posterior, más específica, nunca se aplique.",
    ex: "The deny entry had zero hits because of **rule shadowing**, so the engineer **resequenced the ACL**."
  },
  {
    en: "Stateless ACL / ephemeral ports",
    es: "ACL sin estado / puertos efímeros",
    def: "Una ACL sin estado (ACL de router, NACL) necesita reglas explícitas para el tráfico de retorno hacia los puertos efímeros del cliente.",
    ex: "Clients timed out because the **stateless NACL** had no outbound rule for **ephemeral ports** 1024-65535."
  },
  {
    en: "Alert suppression (to suppress a signature)",
    es: "Supresión de alertas",
    def: "Silenciar una firma solo para un origen, destino o contexto concreto y documentado, manteniéndola activa para el resto.",
    ex: "The team **suppressed the signature for the authorized scanner's IP** instead of disabling it."
  },
  {
    en: "Rule variables (HOME_NET)",
    es: "Variables de red de las reglas",
    def: "Definiciones de redes y puertos que usan las reglas del IDS/IPS; si no incluyen una subred nueva, las reglas no la cubren.",
    ex: "Update **HOME_NET** after the migration, or the rules will ignore the new VPC."
  },
  {
    en: "Sensor placement",
    es: "Ubicación del sensor",
    def: "Dónde se coloca un IDS/IPS: debe ver ambos sentidos, estar tras la terminación TLS si inspecciona contenido y antes del NAT si necesita la IP real.",
    ex: "Poor **sensor placement** meant the IDS saw only one direction of the asymmetric flows."
  },
  {
    en: "Flow data (NetFlow / IPFIX)",
    es: "Datos de flujo",
    def: "Metadatos de cada conversación (5-tuple, bytes, paquetes, tiempos) exportados por routers y switches; baratos de guardar y útiles para investigar.",
    ex: "**NetFlow** records showed which internal hosts contacted the C2 address over the last 90 days."
  },
  {
    en: "Full packet capture (PCAP)",
    es: "Captura completa de paquetes",
    def: "Grabación de los paquetes completos, con su contenido; máxima fidelidad forense con un alto coste de almacenamiento.",
    ex: "Only a **full packet capture** can show exactly what data was exfiltrated over the unencrypted session."
  },
  {
    en: "Streaming telemetry",
    es: "Telemetría en streaming",
    def: "Envío continuo de métricas de los equipos (CPU, memoria, tablas, interfaces) mediante modelos como YANG sobre gNMI/gRPC; más rápido que el sondeo SNMP.",
    ex: "**Streaming telemetry** alerted the NOC that the firewall's connection table was nearly full."
  },
  {
    en: "Recursive resolver",
    es: "Resolver recursivo",
    def: "Servidor DNS que resuelve en nombre de los clientes consultando raíz, TLD y servidores authoritative, y guarda las respuestas en caché.",
    ex: "Restrict the **recursive resolver** to internal clients so that it cannot be abused as an open resolver."
  },
  {
    en: "DNS cache poisoning",
    es: "Envenenamiento de la caché DNS",
    def: "Un resolver acepta y guarda una respuesta falsificada que luego sirve a sus clientes; se previene validando DNSSEC y con puertos e ID aleatorios.",
    ex: "Enabling DNSSEC validation on the resolvers mitigates **DNS cache poisoning**."
  },
  {
    en: "DNS Security Extensions (DNSSEC)",
    es: "Extensiones de seguridad de DNS",
    def: "Firmas digitales sobre los registros DNS que permiten verificar su integridad y su origen hasta un trust anchor; no cifran nada.",
    ex: "**DNSSEC** ensures that DNS responses are authentic, but it does not keep queries confidential."
  },
  {
    en: "RRSIG record",
    es: "Registro de firma",
    def: "Firma de un conjunto de registros DNS con fechas de inicio y expiración; si caduca, los resolvers que validan devuelven SERVFAIL.",
    ex: "The zone stopped resolving on validating resolvers because the **RRSIG had expired**."
  },
  {
    en: "DNSKEY (KSK / ZSK)",
    es: "Clave pública de la zona",
    def: "Registro con las claves públicas de una zona: la ZSK firma los registros y la KSK firma el conjunto DNSKEY.",
    ex: "After **rolling the KSK**, the administrator must update the DS record at the registrar."
  },
  {
    en: "Delegation Signer (DS) record",
    es: "Registro de firmante de delegación",
    def: "Hash de la KSK de una zona hija publicado y firmado en la zona padre; es el eslabón de la cadena de confianza entre zonas.",
    ex: "A **DS mismatch** after the DNS provider change made the domain bogus for validating resolvers."
  },
  {
    en: "DNS sinkhole",
    es: "Sumidero DNS",
    def: "El resolver interno responde a dominios maliciosos conocidos con una IP controlada o NXDOMAIN, bloqueando el C2 y señalando a los equipos infectados.",
    ex: "Hosts that contacted the **DNS sinkhole** were isolated and reimaged."
  },
  {
    en: "Response policy zone (RPZ)",
    es: "Zona de política de respuesta",
    def: "Zona especial del resolver que reescribe respuestas según reglas (NXDOMAIN, redirección, excepción) alimentadas por threat intelligence.",
    ex: "The SOC added the new C2 domains to the **response policy zone**."
  },
  {
    en: "Zone transfer (AXFR / IXFR)",
    es: "Transferencia de zona",
    def: "Copia completa (AXFR) o incremental (IXFR) de una zona del primario a los secundarios por TCP 53; abierta a cualquiera, revela todo el inventario.",
    ex: "**Restrict zone transfers** to the secondary servers and require TSIG."
  },
  {
    en: "Transaction signature (TSIG)",
    es: "Firma de transacción",
    def: "Autenticación de mensajes DNS (transferencias, actualizaciones) con una clave compartida y HMAC entre servidores concretos.",
    ex: "The primary only allows AXFR requests that are **signed with the TSIG key** shared with ns2."
  },
  {
    en: "DNS over HTTPS (DoH) / DNS over TLS (DoT)",
    es: "DNS sobre HTTPS / DNS sobre TLS",
    def: "Cifran el tramo entre cliente y resolver (DoH por 443, DoT por 853); dan privacidad, pero pueden saltarse el resolver, las políticas y los logs corporativos.",
    ex: "Browsers using **DoH** with public resolvers bypassed the corporate DNS sinkhole."
  },
  {
    en: "Sender Policy Framework (SPF)",
    es: "Marco de políticas del remitente",
    def: "TXT que lista las IP autorizadas a enviar para el dominio del envelope (MAIL FROM); -all es hard fail, ~all soft fail, y hay un límite de 10 consultas DNS.",
    ex: "The **SPF record** returned permerror because it required more than 10 DNS lookups."
  },
  {
    en: "Envelope sender (MAIL FROM / Return-Path)",
    es: "Remitente del sobre",
    def: "Dirección usada en la sesión SMTP para los rebotes; es la que evalúa SPF y puede ser distinta del From visible.",
    ex: "The ESP used its own **envelope sender**, so SPF passed for the ESP's domain, not for ours."
  },
  {
    en: "DomainKeys Identified Mail (DKIM)",
    es: "Correo identificado con claves de dominio",
    def: "Firma criptográfica del cuerpo y de cabeceras seleccionadas con la clave privada del dominio d=; el receptor la verifica con la clave pública publicada en DNS.",
    ex: "**DKIM** proves that the message was not altered and was authorized by the signing domain."
  },
  {
    en: "DKIM selector",
    es: "Selector DKIM",
    def: "Etiqueta (s=) que indica qué clave pública usar: se publica en selector._domainkey.dominio y permite varias claves y rotarlas.",
    ex: "Publish a new **DKIM selector** to rotate the signing key without downtime."
  },
  {
    en: "Domain-based Message Authentication, Reporting, and Conformance (DMARC)",
    es: "Autenticación, informes y conformidad de mensajes basados en dominio",
    def: "Política en _dmarc.dominio que exige SPF o DKIM alineados con el From y dice qué hacer si fallan (none, quarantine, reject), con informes rua y ruf.",
    ex: "The company **enforced DMARC with p=reject** after fixing all legitimate senders."
  },
  {
    en: "Identifier alignment",
    es: "Alineación de identificadores",
    def: "Coincidencia entre el dominio del From y el dominio autenticado por SPF (MAIL FROM) o DKIM (d=); relaxed admite el mismo dominio organizativo.",
    ex: "SPF and DKIM passed, but DMARC failed because neither identifier was **aligned** with the From domain."
  },
  {
    en: "DMARC aggregate report (rua)",
    es: "Informe agregado de DMARC",
    def: "Informe XML diario que envían los receptores con los volúmenes por IP de origen y sus resultados SPF, DKIM y DMARC.",
    ex: "Review the **aggregate reports** to find legitimate senders before moving to p=reject."
  },
  {
    en: "Authentication-Results header",
    es: "Cabecera de resultados de autenticación",
    def: "Cabecera que añade el servidor receptor con los resultados de SPF, DKIM y DMARC y los dominios evaluados.",
    ex: "The **Authentication-Results header** showed dkim=pass for the ESP's domain and dmarc=fail."
  },
  {
    en: "Secure/Multipurpose Internet Mail Extensions (S/MIME)",
    es: "Extensiones seguras de correo",
    def: "Firma y cifrado del propio mensaje con certificados X.509 de los usuarios: confidencialidad de extremo a extremo, integridad y no repudio.",
    ex: "Use **S/MIME** so that only the intended recipient can decrypt the contract."
  },
  {
    en: "MTA-STS",
    es: "Política de TLS estricto entre servidores de correo",
    def: "Mecanismo con el que un dominio publica que su correo entrante exige TLS válido, evitando la degradación a texto claro entre MTA.",
    ex: "Deploy **MTA-STS** to prevent downgrade attacks on SMTP connections between mail servers."
  },
  {
    en: "Lookalike domain",
    es: "Dominio parecido",
    def: "Dominio que imita al legítimo (letras cambiadas, guiones, otro TLD); puede tener SPF, DKIM y DMARC válidos, así que DMARC del dominio real no lo frena.",
    ex: "The BEC campaign used a **lookalike domain**, so the company added external-sender warnings and monitoring."
  },
  {
    en: "Cipher mismatch",
    es: "Discrepancia de suites de cifrado",
    def: "Cliente y servidor no comparten ninguna cipher suite (o versión de protocolo) y el handshake TLS falla con handshake_failure.",
    ex: "A **cipher mismatch** appeared after the server was hardened and the legacy scanners still offered only 3DES."
  },
  {
    en: "Server Name Indication (SNI)",
    es: "Indicación del nombre del servidor",
    def: "Extensión del ClientHello que indica el nombre del sitio; sin ella, un servidor con varios sitios en la misma IP entrega su certificado por defecto.",
    ex: "Old clients that do not send **SNI** received the default certificate and reported a name mismatch."
  },
  {
    en: "Incomplete certificate chain",
    es: "Cadena de certificados incompleta",
    def: "El servidor envía solo el certificado final sin las intermedias; los navegadores a veces lo compensan, pero muchos clientes fallan con «unable to verify the first certificate».",
    ex: "Configure the server to send the **full chain** to fix the incomplete chain error in the Java client."
  },
  {
    en: "Certificate validation bypass",
    es: "Desactivación de la validación de certificados",
    def: "Código o herramientas que aceptan cualquier certificado (verify=False, curl -k, InsecureSkipVerify); elimina la protección frente a intermediarios.",
    ex: "The code review flagged a **certificate validation bypass** in the payment integration."
  },
  {
    en: "Scrubbing center",
    es: "Centro de limpieza de tráfico",
    def: "Servicio que recibe el tráfico desviado por BGP o DNS durante un DDoS, descarta el malicioso y devuelve el limpio al cliente.",
    ex: "The company **diverted its prefix to the scrubbing center** when the internet link became saturated."
  },
  {
    en: "SYN cookies",
    es: "Cookies SYN",
    def: "Técnica por la que el servidor no reserva estado para una conexión hasta que el cliente completa el handshake; mitiga los SYN floods.",
    ex: "**SYN cookies** kept the web servers responsive during the SYN flood."
  },
  {
    en: "Resource exhaustion",
    es: "Agotamiento de recursos",
    def: "Consumo total de un recurso finito (tabla de estado, CPU, memoria, puertos NAT, pool DHCP, disco de logs) por ataque o mala configuración.",
    ex: "The outage was caused by **resource exhaustion** of the firewall's connection table."
  }
];
