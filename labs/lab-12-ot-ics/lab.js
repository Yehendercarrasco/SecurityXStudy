// labs/lab-12-ot-ics/lab.js — Proteger una planta de tratamiento de agua (3.5)
LabEngine.init({
  id: "lab-12",
  title: "Lab 12 — Securing a water treatment plant",
  subtitle_es: "Segmentar con el modelo Purdue, compensar lo que no se puede parchear, vigilar sin tocar y responder a un cambio de setpoint sospechoso",
  objectives: ["3.5"],
  minutes: 50,
  scenario:
    "<p><strong>Rio Claro Water</strong> (fictitious) runs a drinking-water treatment plant that serves 180,000 people. The process goes from raw-water intake pumps through filtration and <strong>chlorine dosing</strong> to the distribution pumps. PLCs talk Modbus/TCP to a SCADA server; operators work on two HMIs in the control room; an engineering workstation (EWS) programs the PLCs; and a plant historian stores process data. An independent safety instrumented system (SIS) stops the dosing pump if residual chlorine exceeds a safe limit.</p>" +
    "<p>After a regional advisory about attacks on water utilities, the board asked you, the security architect, to review the plant design against <strong>NIST SP 800-82</strong> and <strong>ISA/IEC 62443</strong>. Safety and continuous operation are non-negotiable.</p>",
  scenario_es:
    "<p>Planta potabilizadora ficticia: PLC con Modbus/TCP, servidor SCADA, dos HMI, una EWS, historian de planta y un SIS independiente que para la dosificación de cloro si se supera un límite. Debes revisar el diseño con NIST SP 800-82 e ISA/IEC 62443 sin comprometer la seguridad física ni la continuidad del servicio.</p>",
  skills: [
    "Ubicar activos industriales en el modelo Purdue y en la IDMZ",
    "Detectar flujos que rompen la segmentación IT/OT",
    "Elegir controles compensatorios para una HMI que no se puede actualizar",
    "Decidir entre monitoreo pasivo y activo",
    "Ordenar un acceso remoto seguro para el proveedor",
    "Equilibrar safety y security; elegir un unidirectional gateway",
    "Revisar un registro de cambios de setpoints y decidir la primera respuesta"
  ],
  steps: [
    {
      title: "Map the assets to the Purdue model",
      body: "<p>The asset inventory below comes from the integrator's documentation, verified during a site walk-down. Before writing any firewall rule, place each asset group in its Purdue level.</p>",
      body_es: "<p>Ubica cada grupo de activos en su nivel del modelo Purdue antes de diseñar reglas.</p>",
      artifact: {
        title: "Asset inventory (extract)",
        lang: "text",
        content:
          "asset                         function\n" +
          "CL2-AN1, CL2-P1               chlorine residual analyzer, dosing pump\n" +
          "PLC-CL2                       runs the chlorine dosing control logic\n" +
          "HMI-01, HMI-02                operator screens in the control room\n" +
          "HIST-01, OT-DC01              plant historian, OT domain controller\n" +
          "HIST-MIR, JUMP-01             historian mirror, remote access jump host\n" +
          "BILL-APP, MAIL-01             customer billing, corporate email"
      },
      task: {
        type: "match",
        stem: "Match each asset group to its Purdue level.",
        stem_es: "Empareja cada grupo de activos con su nivel Purdue.",
        pairs: [
          ["Chlorine analyzer and dosing pump", "Level 0 — Physical process"],
          ["PLC-CL2 running the dosing logic", "Level 1 — Basic control"],
          ["Operator HMIs in the control room", "Level 2 — Area supervisory control"],
          ["Plant historian and OT domain controller", "Level 3 — Site operations"],
          ["Historian mirror and remote access jump host", "Level 3.5 — Industrial DMZ"],
          ["Customer billing and corporate email", "Levels 4-5 — Enterprise"]
        ],
        hint: "Empieza por abajo: lo que toca el agua es el nivel 0; lo que IT consulta sin entrar en OT vive en la DMZ.",
        explanation: "Sensores y actuadores → L0; PLC → L1; HMI → L2; historian de planta y servicios de OT → L3; mirror y jump host → IDMZ (L3.5); sistemas de negocio → L4-5."
      },
      debrief:
        "<p>La IDMZ no es «otra VLAN»: es el lugar donde <strong>terminan</strong> todas las conexiones entre IT y OT. Si un servicio lo usan ambos mundos (datos de la historian, acceso remoto, parches), su punto de encuentro está en la DMZ, nunca en L3 ni por debajo.</p>"
    },
    {
      title: "Find the flow that breaks the design",
      body: "<p>You export the allowed sessions from the two firewalls around the industrial DMZ for the last 24 hours.</p>",
      body_es: "<p>Revisa los flujos permitidos por los firewalls que rodean la IDMZ.</p>",
      artifact: {
        title: "Firewall session summary (allowed, last 24 h)",
        lang: "text",
        content:
          "#  source                         destination                    service      count\n" +
          "1  10.30.1.15  HIST-01 (L3)       172.16.35.10 HIST-MIR (DMZ)    TCP/443      1,440\n" +
          "2  10.10.4.22  BILL-ANALYST (L4)  172.16.35.10 HIST-MIR (DMZ)    TCP/443        212\n" +
          "3  10.10.8.40  IT-ADM-LT07 (L4)   10.30.2.11   HMI-01 (L2)       TCP/3389         3\n" +
          "4  172.16.35.20 JUMP-01 (DMZ)     10.30.2.30   EWS-01 (L2)       TCP/3389         1\n" +
          "5  10.30.2.10  SCADA-01 (L2)      10.30.3.21   PLC-CL2 (L1)      TCP/502     86,400"
      },
      task: {
        type: "single",
        stem: "Which flow MOST clearly violates the industrial DMZ design?",
        stem_es: "¿Qué flujo incumple MÁS claramente el diseño de la DMZ industrial?",
        choices: [
          "Flow 1: the plant historian replicating to the historian mirror",
          "Flow 2: a billing analyst reading the historian mirror",
          "Flow 3: a corporate IT laptop opening RDP sessions directly to HMI-01",
          "Flow 4: the jump host opening an RDP session to the engineering workstation"
        ],
        answer: 2,
        rationale: [
          "Es el patrón correcto: la historian de planta empuja sus datos hacia la DMZ (el flujo sale de OT).",
          "Correcto por diseño: el usuario de negocio consulta la réplica en la DMZ y no entra en OT.",
          "Un equipo de nivel 4 entra directamente en una HMI de nivel 2: atraviesa la DMZ de un salto, justo lo que el modelo prohíbe.",
          "Puede ser legítimo si forma parte de un acceso aprobado, con MFA y en ventana; hay que comprobarlo, pero no rompe la arquitectura."
        ],
        hint: "Busca el flujo que empieza en IT y termina dentro de OT sin pasar por un servidor de la DMZ.",
        explanation: "La regla de oro de la IDMZ: ningún flujo atraviesa de un salto. El flujo 3 conecta L4 con L2 directamente; debe cerrarse y el soporte de IT a la HMI debe pasar por el jump host con MFA."
      },
      debrief:
        "<p>Un flujo así suele nacer de una «excepción temporal» para dar soporte que nadie cerró. Cierra la regla, revisa qué se hizo en esas tres sesiones (logs de la HMI) y canaliza el soporte por el jump host. El flujo 4 merece otra pregunta: ¿había ticket y ventana aprobada? Lo verás en el paso 8.</p>"
    },
    {
      title: "Protect an HMI that cannot be updated",
      body: "<p>HMI-01 and HMI-02 run an operating system that no longer receives security updates. The HMI software vendor certifies version 4.2 only on that OS; the replacement is part of the control system upgrade budgeted for 2028.</p>",
      body_es: "<p>Las HMI usan un SO sin soporte que el fabricante exige; la sustitución llegará en 2028.</p>",
      artifact: {
        title: "HMI-01 — system information",
        lang: "text",
        content:
          "Hostname:            HMI-01\n" +
          "OS:                  Windows 7 Professional SP1 (end of support)\n" +
          "Application:         PlantView HMI 4.2 (vendor-certified on this OS only)\n" +
          "Listening services:  TCP/3389 (RDP), TCP/445 (SMB), TCP/5900 (VNC, installed by integrator)\n" +
          "USB ports:           4 front, 2 rear, unrestricted\n" +
          "Local accounts:      operator (shared), integrator, Administrator"
      },
      task: {
        type: "multi",
        stem: "Which compensating controls should you apply FIRST to the HMIs?",
        stem_es: "¿Qué controles compensatorios aplicarías PRIMERO a las HMI?",
        choices: [
          "Place the HMIs in their own zone and allow only the flows the HMI application needs",
          "Enforce application allowlisting so only the approved HMI binaries can run",
          "Remove the unneeded VNC service and block USB storage, using a scanning station for media",
          "Upgrade the HMIs to a supported OS during the next weekend",
          "Install the corporate EDR agent with automatic updates enabled",
          "Enable account lockout after three failed logons on both HMIs"
        ],
        answer: [0, 1, 2],
        rationale: [
          "Aislar la HMI reduce la superficie expuesta a lo estrictamente necesario (conduit mínimo).",
          "En equipos estáticos, el allowlisting impide ejecutar código no aprobado aunque el SO tenga vulnerabilidades sin parche.",
          "Hardening: quitar servicios innecesarios y controlar los medios extraíbles cierra dos vías de entrada habituales.",
          "Anula la certificación del fabricante y puede dejar la planta sin HMI: es un cambio no validado, no una compensación.",
          "Sin validación del fabricante, un agente con actualizaciones automáticas puede romper la HMI; además, el SO puede no estar soportado por el agente.",
          "Bloquear la cuenta de un operador durante una incidencia de proceso es un riesgo de safety."
        ],
        hint: "Tres ideas: aislar, impedir que se ejecute lo no aprobado y quitar lo que sobra.",
        explanation: "Para *unsupported software* que el negocio necesita: zona propia + allowlisting + hardening (servicios y USB) + monitoreo, con la excepción documentada y su fecha de revisión."
      },
      debrief:
        "<p>Fíjate en la cuenta <code>operator (shared)</code>: en salas de control es habitual por la rotación de turnos. No se arregla con bloqueos, sino con cuentas nominales cuando el software lo permite, control físico de la sala y registro de acciones. Y el VNC «instalado por el integrador» es un clásico: inventaria y elimina accesos remotos no gestionados.</p>"
    },
    {
      title: "Choose how to monitor the control network",
      body: "<p>The corporate security team proposes adding the OT network to its weekly authenticated vulnerability scan. The PLC vendor's advisory warns that unexpected traffic patterns can put the controller into fault mode.</p>",
      body_es: "<p>IT propone escanear la red OT cada semana; el fabricante avisa de que el PLC puede fallar.</p>",
      task: {
        type: "single",
        stem: "Which approach BEST provides visibility while protecting availability?",
        stem_es: "¿Qué enfoque da MEJOR visibilidad protegiendo la disponibilidad?",
        choices: [
          "Run the weekly scan, but only during the night shift when demand is lower",
          "Deploy an OT-aware IDS fed by network TAPs and correlate it with vendor advisories",
          "Scan only the HMIs and the historian because they run standard operating systems",
          "Rely on the integrator's documentation and review it once per year"
        ],
        answer: 1,
        rationale: [
          "La planta funciona 24/7: de noche también hay proceso, y el riesgo de fallo del PLC sigue ahí.",
          "Los TAP copian el tráfico sin tocar los dispositivos; el IDS industrial entiende Modbus, inventaría activos y alerta de anomalías, y las vulnerabilidades se cruzan con el inventario y los avisos del fabricante.",
          "Escanear las HMI también genera tráfico en la red de control y puede afectar a equipos frágiles cercanos; la visibilidad seguiría siendo parcial.",
          "La documentación se queda desactualizada: no detecta dispositivos nuevos ni comportamientos anómalos."
        ],
        hint: "¿Hay forma de ver todo sin enviar un solo paquete a los PLC?",
        explanation: "En OT, **passive monitoring** (SPAN/TAP + IDS con DPI de protocolos industriales). Las consultas activas, si se usan, son nativas del protocolo, limitadas y en una ventana aprobada."
      },
      debrief:
        "<p>El tráfico OT es muy repetitivo: el mismo maestro lee los mismos registros cada segundo. Por eso una línea base pasiva detecta enseguida lo raro: un maestro nuevo, una escritura fuera de horario o una descarga de lógica. Esa misma visibilidad será tu fuente en el paso 8.</p>"
    },
    {
      title: "Design remote access for the PLC vendor",
      body: "<p>The PLC vendor must occasionally connect to troubleshoot the filtration logic. Today the vendor has a permanent VPN account that lands on the corporate network.</p>",
      body_es: "<p>Rediseña el acceso remoto del proveedor, que hoy entra con una VPN permanente a la red corporativa.</p>",
      task: {
        type: "order",
        stem: "Place the steps of the new vendor remote access process in the correct order.",
        stem_es: "Ordena los pasos del nuevo proceso de acceso remoto del proveedor.",
        items: [
          "The vendor requests access through a change ticket that names the asset, the task and the window",
          "Plant operations approves the ticket and schedules the window",
          "The vendor authenticates with a named account and MFA at the IDMZ remote access gateway",
          "The conduit opens just-in-time from JUMP-01 to the named asset only",
          "An operator supervises the recorded session and can terminate it",
          "Access is revoked, the rule is closed and the PLC logic is compared with the baseline"
        ],
        hint: "Primero el papel, luego la identidad, después el mínimo acceso y por último el cierre.",
        explanation: "Solicitud → aprobación → autenticación fuerte en la IDMZ → acceso JIT mínimo → supervisión y grabación → revocación y verificación de cambios."
      },
      debrief:
        "<p>La VPN permanente tiene tres problemas: siempre está abierta, aterriza en la red corporativa y no deja claro quién del proveedor entró. El nuevo diseño convierte cada acceso en un evento aprobado, nominal, mínimo, supervisado y verificable.</p>"
    },
    {
      title: "Balance safety and security",
      body: "<p>An integration project proposes connecting the engineering port of the chlorine SIS to the SCADA network so the SIS can be monitored and updated remotely, like the PLCs.</p>",
      body_es: "<p>Proponen conectar el puerto de ingeniería del SIS a la red SCADA para gestionarlo en remoto.</p>",
      task: {
        type: "single",
        stem: "Which recommendation BEST protects both safety and security?",
        stem_es: "¿Qué recomendación protege MEJOR tanto la seguridad física como la seguridad de la información?",
        choices: [
          "Approve the connection so the SIS receives the same patching and monitoring as the PLCs",
          "Keep the SIS in its own safety zone, provide read-only status data and allow changes only locally under change control",
          "Approve the connection but protect the SIS engineering port with a strong shared password",
          "Remove the SIS and rely on alarm limits configured in the HMIs"
        ],
        answer: 1,
        rationale: [
          "Integrar el SIS en la red de control elimina su independencia: un compromiso del control podría desactivar también la protección.",
          "El SIS debe ser independiente: se monitoriza en solo lectura (conduit restringido) y los cambios se hacen localmente, con selector de llave y gestión de cambios.",
          "Una contraseña compartida no restaura la independencia y es difícil de auditar.",
          "Las alarmas de la HMI dependen del mismo sistema de control que pretenden vigilar: no son una función de seguridad independiente."
        ],
        hint: "El SIS es la última barrera si todo lo demás falla. ¿Qué pasa si comparte red y destino con lo que debe vigilar?",
        explanation: "**Safety** exige independencia del SIS (IEC 61511). En ISA/IEC 62443 se modela como una zona propia con un conduit muy restringido, típicamente de solo lectura."
      },
      debrief:
        "<p>Los ataques que han apuntado a sistemas de seguridad industriales (TRITON, en 2017) refuerzan esta regla: el SIS no se administra desde la red de control y las conexiones de ingeniería se vigilan. Monitorizar en solo lectura da visibilidad sin abrir una vía de cambio.</p>"
    },
    {
      title: "Share process data with no path back into OT",
      body: "<p>The state regulator requires daily water-quality reports, and the corporate office wants near-real-time dashboards. The board has ruled that nothing may ever enter the control network from outside, even through a misconfigured firewall.</p>",
      body_es: "<p>Hay que sacar datos de calidad del agua sin ninguna vía posible de entrada a OT.</p>",
      task: {
        type: "single",
        stem: "Which solution BEST meets the board's requirement?",
        stem_es: "¿Qué solución cumple MEJOR el requisito del consejo?",
        choices: [
          "A firewall rule that only allows outbound connections from HIST-01 to the mirror",
          "A unidirectional gateway that replicates HIST-01 to the mirror in the IDMZ",
          "A site-to-site VPN between the plant and the corporate data center",
          "Weekly CSV exports copied from HIST-01 to a USB drive by an operator"
        ],
        answer: 1,
        rationale: [
          "Es mejor que nada, pero un firewall es configurable: una regla errónea abriría la entrada que el consejo prohíbe.",
          "El diodo de datos es físicamente de un solo sentido; el software de cada extremo replica la historian y nada puede volver a OT.",
          "Una VPN es bidireccional y extiende la red de control.",
          "No es en tiempo casi real y obliga a mover medios extraíbles por la planta, otra vía de riesgo."
        ],
        hint: "La palabra clave es «even through a misconfigured firewall».",
        explanation: "**Unidirectional gateway**: la garantía la da la física. Encaja con flujos que solo deben salir: historian, logs, telemetría para dashboards e informes regulatorios."
      },
      debrief:
        "<p>El precio del diodo es que nada entra por él: parches, firmas antivirus o el acceso remoto necesitan otro camino controlado (la IDMZ con su firewall y el jump host). Elige diodo para los flujos de salida y deja los de entrada en el menor número posible.</p>"
    },
    {
      title: "Review the setpoint change log",
      body: "<p>The passive IDS raised an alert overnight. You pull the HMI and EWS audit log for the chlorine dosing system. Approved changes always reference a change ticket.</p>",
      body_es: "<p>Revisa el registro de cambios de setpoints de la dosificación de cloro.</p>",
      artifact: {
        title: "Audit log — chlorine dosing tags (HMI-01, HMI-02, EWS-01)",
        lang: "text",
        content:
          "time (2026-11-18/19)  station  user           tag            old          new          source                 ticket\n" +
          "18 06:02:11          HMI-01   op.garcia      CL2_DOSE_SP    1.20 mg/L    1.30 mg/L    10.30.2.11 HMI-01      -\n" +
          "18 09:15:40          EWS-01   eng.ruiz       FLT2_BKWASH    48 h         36 h         10.30.2.30 EWS-01      CHG-2231\n" +
          "18 14:20:05          HMI-02   op.lopez       PMP3_SPEED     72 %         75 %         10.30.2.12 HMI-02      -\n" +
          "19 02:47:33          EWS-01   vendor.tech2   CL2_DOSE_SP    1.30 mg/L    8.50 mg/L    172.16.35.20 JUMP-01   -\n" +
          "19 02:47:58          EWS-01   vendor.tech2   CL2_HI_ALARM   4.00 mg/L    9.90 mg/L    172.16.35.20 JUMP-01   -\n" +
          "19 02:49:10          SIS      -              CL2_HIHI_TRIP  -            ACTIVE       SIS-CL2 (local)        -"
      },
      task: {
        type: "input",
        stem: "At what time (HH:MM:SS) did the FIRST suspicious change occur?",
        stem_es: "¿A qué hora (HH:MM:SS) se produjo el PRIMER cambio sospechoso?",
        accept: ["02:47:33"],
        normalize: "number",
        placeholder: "HH:MM:SS",
        hint: "Busca la combinación de cuenta, origen, hora y ausencia de ticket que no encaja con el resto.",
        explanation: "02:47:33: una cuenta del proveedor, desde el jump host, de madrugada y sin ticket, sube el setpoint de dosificación muy por encima de lo normal; 25 segundos después eleva también el umbral de alarma para que no salte."
      },
      debrief:
        "<p>Los cambios de los operadores son pequeños y de día; el de ingeniería lleva ticket. El patrón sospechoso es el de las 02:47: <strong>setpoint</strong> y <strong>umbral de alarma</strong> modificados juntos, sin ticket, por una cuenta remota. Fíjate en la última línea: el <strong>SIS independiente</strong> disparó a las 02:49. Por eso su independencia (paso 6) no es negociable.</p>"
    },
    {
      title: "Decide the first response",
      body: "<p>The SIS has tripped the dosing pump. You must decide what the incident response team does FIRST.</p>",
      body_es: "<p>Decide la primera acción de respuesta.</p>",
      task: {
        type: "single",
        stem: "What should the team do FIRST?",
        stem_es: "¿Qué debe hacer PRIMERO el equipo?",
        choices: [
          "Have operators verify the actual chlorine level, restore the approved setpoint and alarm limit and keep the process in a safe state",
          "Power off JUMP-01 and EWS-01 immediately and send them for forensic imaging",
          "Email the vendor to ask why vendor.tech2 changed the setpoint overnight",
          "Disconnect every network in the plant and switch all PLCs to program mode"
        ],
        answer: 0,
        rationale: [
          "En OT la prioridad es la seguridad de las personas y del proceso: comprobar el valor real, volver a los valores aprobados y asegurar un estado seguro (con análisis de laboratorio si hace falta). Justo después, contener: deshabilitar la cuenta y cerrar el conduit.",
          "La evidencia importa, pero apagar equipos de ingeniería antes de asegurar el proceso puede dejar a los operadores sin herramientas y destruye la memoria volátil.",
          "Preguntar al proveedor no protege el proceso ni contiene el acceso; además, puede alertar a quien esté usando esa cuenta.",
          "Pasar todos los PLC a modo programa detiene el tratamiento de agua para 180.000 personas: la reacción crea un riesgo mayor."
        ],
        hint: "¿Qué es lo primero que debe estar bajo control: los equipos, la cuenta o el agua?",
        explanation: "Orden de respuesta en OT: **safety first** (estado seguro del proceso) → contención (cuenta del proveedor, regla del conduit, sesión) → preservación de evidencias → notificación (regulador, autoridades) → erradicación y recuperación."
      },
      debrief:
        "<p>Tras estabilizar el proceso: deshabilita <code>vendor.tech2</code>, cierra la regla de JUMP-01 hacia la EWS, conserva los logs del jump host, de la EWS y del IDS, y compara la lógica de PLC-CL2 con la copia de referencia. Notifica según la normativa aplicable a servicios de agua.</p>"
    },
    {
      title: "Prevent a repeat",
      body: "<p>The post-incident review must recommend controls that would have prevented the change or detected it earlier.</p>",
      body_es: "<p>Recomienda controles para evitar que se repita.</p>",
      task: {
        type: "multi",
        stem: "Which recommendations BEST address the root causes?",
        stem_es: "¿Qué recomendaciones atacan MEJOR las causas raíz?",
        choices: [
          "Enforce engineering limits in the PLC logic so dosing setpoints outside the safe range are rejected",
          "Allow vendor access only just-in-time against an approved ticket, with a supervised session",
          "Alert in real time on setpoint or alarm-limit changes made from remote sessions or outside approved windows",
          "Give the vendor a permanent VPN into the control network to speed up support",
          "Rely on the vendor's annual security attestation instead of monitoring vendor sessions",
          "Let operators share a single HMI account to make shift changes faster"
        ],
        answer: [0, 1, 2],
        rationale: [
          "Límites de ingeniería en el propio PLC: aunque alguien cambie el valor desde la HMI o la EWS, el controlador rechaza lo inseguro.",
          "Sin ticket aprobado no hay conduit abierto: la sesión de las 02:47 no habría existido.",
          "Detecta en segundos el patrón del incidente (setpoint y umbral cambiados juntos desde una sesión remota).",
          "Es exactamente el tipo de acceso permanente que hay que eliminar.",
          "Una atestación anual no sustituye a la supervisión técnica de cada sesión.",
          "Las cuentas compartidas impiden atribuir acciones; van en sentido contrario."
        ],
        hint: "Una barrera en el controlador, otra en el acceso y otra en la detección.",
        explanation: "Defensa en profundidad para OT: **límites de ingeniería** (controlador), **acceso JIT** con aprobación (conduit) y **detección** de cambios críticos (monitoreo), además del SIS independiente como última barrera."
      },
      debrief:
        "<p>Resumen del lab: segmenta con Purdue e IDMZ, compensa lo que no se puede parchear, vigila en pasivo, canaliza a los proveedores por un acceso JIT supervisado, protege la independencia del SIS y responde poniendo primero el proceso en estado seguro.</p>"
    }
  ],
  takeaways: [
    "Purdue + IDMZ: ningún flujo cruza de IT a OT de un salto; lo que IT necesita se replica en la DMZ.",
    "Una HMI sin soporte se compensa: zona propia, allowlisting, hardening y monitoreo, con excepción documentada.",
    "En OT, monitoreo pasivo (TAP + IDS industrial); los escaneos activos pueden parar el proceso.",
    "Acceso remoto del proveedor: ticket, MFA en la IDMZ, JIT, supervisión, grabación y cierre verificado.",
    "El SIS es independiente y se monitoriza en solo lectura; safety manda cuando choca con security.",
    "Unidirectional gateway para datos que solo deben salir; en un incidente OT, primero el estado seguro del proceso."
  ],
  theory: [
    { label: "Semana 08B — OT y componentes", href: "../../semana-08-eng-network-hw/teoria-hardware-ot.html#ot" },
    { label: "Semana 08B — Modelo Purdue e IDMZ", href: "../../semana-08-eng-network-hw/teoria-hardware-ot.html#purdue" },
    { label: "Semana 08B — ISA/IEC 62443 zones and conduits", href: "../../semana-08-eng-network-hw/teoria-hardware-ot.html#iec-62443" },
    { label: "Semana 08B — Safety, monitoreo pasivo y data diodes", href: "../../semana-08-eng-network-hw/teoria-hardware-ot.html#ot-safety" },
    { label: "Semana 08B — Protocolos industriales", href: "../../semana-08-eng-network-hw/teoria-hardware-ot.html#ot-protocols" },
    { label: "Semana 08B — Sistemas legacy", href: "../../semana-08-eng-network-hw/teoria-hardware-ot.html#legacy" }
  ]
});
