// Preguntas de repaso del modulo "Security+ expres" (semana 00).
const R = "semana-00-nivelacion/teoria-security-plus.html";
const D = "Security+";

export default [
  {
    id: "sec-01", type: "single", diff: 1, domain: D, ref: R + "#sp-conceptos",
    stem: "A security team installs visible cameras at the entrance of a data center mainly to discourage unauthorized visitors. Which of the following control types BEST describes the primary purpose of the cameras in this case?",
    stem_es: "Un equipo de seguridad instala cámaras visibles en la entrada de un centro de datos principalmente para disuadir a visitantes no autorizados. ¿Qué tipo de control describe MEJOR el propósito principal de las cámaras?",
    choices: ["Corrective", "Deterrent", "Directive", "Compensating"],
    answer: 1,
    rationale: [
      "Corrective repara o restaura después de un incidente; las cámaras no restauran nada.",
      "Deterrent: el objetivo declarado es desalentar. La pista es 'discourage' y 'visible'.",
      "Directive indica qué hacer (una política); una cámara no ordena conductas por sí sola.",
      "Compensating sustituye a otro control que no se puede aplicar; el escenario no lo menciona."
    ],
    explanation: "El **tipo** de control depende de la función que cumple. Pistas: *discourage* y *visible* apuntan a **deterrent**; si el objetivo fuera registrar lo ocurrido sería **detective**."
  },
  {
    id: "sec-02", type: "single", diff: 2, domain: D, ref: R + "#sp-conceptos",
    stem: "A hospital runs a legacy infusion controller that cannot support multifactor authentication. The security team places it on an isolated VLAN and reviews every access log daily. Which of the following BEST describes these actions?",
    stem_es: "Un hospital usa un controlador de infusión antiguo que no admite autenticación multifactor. El equipo lo coloca en una VLAN aislada y revisa a diario todos los logs de acceso. ¿Qué describe MEJOR estas acciones?",
    choices: ["Compensating controls", "Preventive managerial controls", "Directive controls", "Corrective controls"],
    answer: 0,
    rationale: [
      "Compensating: sustituyen a MFA, que no puede implementarse. Pista: 'cannot support'.",
      "Hay medidas preventivas, pero la razón de ser es suplir un control imposible, no solo prevenir.",
      "Directive son políticas o instrucciones; aquí se aplican medidas concretas.",
      "Corrective actúa después de un incidente; aquí no hubo ninguno."
    ],
    explanation: "Cuando un control estándar no es viable, se aplican **compensating controls** que ofrecen una protección comparable. Pista: *legacy* + *cannot support*."
  },
  {
    id: "sec-03", type: "single", diff: 1, domain: D, ref: R + "#sp-conceptos",
    stem: "A company wants a decoy credential stored in a file share. Any use of that credential should immediately raise an alert because no legitimate user needs it. Which of the following does this describe?",
    stem_es: "Una empresa quiere una credencial señuelo guardada en un recurso compartido. Cualquier uso de esa credencial debe generar una alerta inmediata porque ningún usuario legítimo la necesita. ¿Qué describe esto?",
    choices: ["Data masking", "A honeytoken", "Tokenization", "A jump host"],
    answer: 1,
    rationale: [
      "Masking oculta partes de datos reales; no es un señuelo.",
      "Honeytoken: dato falso cuyo uso dispara alerta; es deception.",
      "Tokenization reemplaza datos sensibles por tokens para proteger datos reales, sin alertar.",
      "Un jump host es un punto intermedio para administrar sistemas, no un señuelo."
    ],
    explanation: "Los **honeytokens** y **honeypots** son técnicas de *deception*: cualquier interacción es sospechosa, así que dan alertas de alta confianza."
  },
  {
    id: "sec-04", type: "single", diff: 2, domain: D, ref: R + "#sp-cambio",
    stem: "An administrator wants to apply a firewall rule change to production. The change was already tested. Which of the following MUST be in place before approval so the team can recover quickly if the change causes an outage?",
    stem_es: "Un administrador quiere aplicar un cambio de regla de firewall en producción. El cambio ya fue probado. ¿Qué DEBE existir antes de la aprobación para poder recuperarse rápido si el cambio causa una caída?",
    choices: ["A vulnerability scan report", "A backout plan", "A new service-level agreement", "An updated risk register"],
    answer: 1,
    rationale: [
      "Un informe de escaneo evalúa vulnerabilidades, no permite revertir un cambio.",
      "Backout plan: describe cómo volver al estado anterior. Pista: 'recover quickly'.",
      "Un SLA define compromisos de servicio; no ayuda a revertir.",
      "Actualizar el registro de riesgos es útil, pero no recupera el servicio."
    ],
    explanation: "El **backout plan** (*rollback*) es requisito de un buen change management. Pista: *recover quickly if the change causes an outage*."
  },
  {
    id: "sec-05", type: "single", diff: 2, domain: D, ref: R + "#sp-cambio",
    stem: "An engineer receives a request to open a port on a production firewall urgently. Which of the following should the engineer do FIRST under a mature change management process?",
    stem_es: "Un ingeniero recibe la petición urgente de abrir un puerto en un firewall de producción. ¿Qué debe hacer PRIMERO bajo un proceso maduro de gestión de cambios?",
    choices: [
      "Open the port and document it afterwards",
      "Block the request until the next audit",
      "Run an impact analysis and get emergency-path approval",
      "Test the change directly in production with a small group of users"
    ],
    answer: 2,
    rationale: [
      "Saltarse la aprobación crea un cambio no autorizado, aunque se documente después.",
      "Bloquear sin evaluar ignora una necesidad real; existe una vía de emergencia.",
      "Impact analysis y aprobación por la vía de emergencia: acelera sin saltarse el control.",
      "Probar en producción sin aprobación introduce riesgo evitable."
    ],
    explanation: "Los cambios urgentes siguen un proceso acelerado pero **con análisis de impacto y aprobación**. Documentar después no sustituye aprobar antes."
  },
  {
    id: "sec-06", type: "single", diff: 1, domain: D, ref: R + "#sp-cripto",
    stem: "A company needs to prove that a signed purchase order came from a specific employee and that the employee cannot later deny sending it. Which of the following provides this?",
    stem_es: "Una empresa necesita demostrar que una orden de compra firmada vino de un empleado concreto y que este no pueda negar después haberla enviado. ¿Qué lo proporciona?",
    choices: ["A SHA-256 hash of the document", "AES encryption of the document", "A digital signature", "Base64 encoding"],
    answer: 2,
    rationale: [
      "Un hash da integridad, pero cualquiera puede calcularlo; no identifica a la persona.",
      "El cifrado simétrico da confidencialidad, no no repudio.",
      "La firma digital usa la clave privada del firmante: da autenticidad, integridad y non-repudiation.",
      "Base64 es codificación sin clave; no protege nada."
    ],
    explanation: "Pista: *cannot deny* y *specific employee* apuntan a **non-repudiation** y por tanto a **digital signature**."
  },
  {
    id: "sec-07", type: "single", diff: 1, domain: D, ref: R + "#sp-amenazas",
    stem: "A well-funded group maintains long-term, stealthy access to a defense contractor's network to steal designs. Which of the following threat actors BEST fits this description?",
    stem_es: "Un grupo con muchos recursos mantiene acceso sigiloso y prolongado a la red de un contratista de defensa para robar diseños. ¿Qué actor de amenaza encaja MEJOR?",
    choices: ["Hacktivist", "Unskilled attacker", "Shadow IT user", "Nation-state actor"],
    answer: 3,
    rationale: [
      "Un hacktivist busca visibilidad ideológica, no acceso prolongado y silencioso.",
      "Un unskilled attacker usa herramientas ajenas y carece de recursos para persistir.",
      "Shadow IT no es un atacante; es uso no autorizado de servicios.",
      "Nation-state/APT: recursos altos, persistencia y espionaje industrial."
    ],
    explanation: "Pistas: *well-funded*, *long-term*, *stealthy*, *steal designs* son rasgos de un **nation-state** (APT)."
  },
  {
    id: "sec-08", type: "single", diff: 2, domain: D, ref: R + "#sp-amenazas",
    stem: "The accounts payable team receives an email that appears to come from the CEO, asking for an urgent wire transfer to a new vendor. Which of the following controls would be MOST effective at preventing the loss?",
    stem_es: "El equipo de cuentas por pagar recibe un correo que parece del CEO pidiendo una transferencia urgente a un proveedor nuevo. ¿Qué control sería MÁS eficaz para evitar la pérdida?",
    choices: [
      "Installing additional antivirus on payment workstations",
      "Out-of-band verification plus dual approval",
      "Blocking all external email attachments",
      "Encrypting the payment application's database"
    ],
    answer: 1,
    rationale: [
      "No hay malware: el engaño es de ingeniería social.",
      "Verificación fuera de banda y doble aprobación frenan el fraude BEC en su causa.",
      "No hay adjunto; es un mensaje de texto persuasivo.",
      "Cifrar la base de datos protege datos en reposo, no una orden fraudulenta."
    ],
    explanation: "Es **BEC**. La defensa es un **procedimiento de verificación** (canal alterno) más **dual approval**, no una herramienta técnica."
  },
  {
    id: "sec-09", type: "single", diff: 2, domain: D, ref: R + "#sp-amenazas",
    stem: "A software vendor's signed update was compromised, and hundreds of its customers installed the malicious version. Which of the following BEST describes this attack?",
    stem_es: "Una actualización firmada de un proveedor de software fue comprometida y cientos de clientes instalaron la versión maliciosa. ¿Qué describe MEJOR este ataque?",
    choices: ["Watering hole attack", "Supply chain attack", "Pretexting", "Typosquatting"],
    answer: 1,
    rationale: [
      "Un watering hole compromete un sitio visitado por el objetivo, no una actualización de software.",
      "Supply chain: se compromete a un proveedor de confianza para llegar a sus clientes.",
      "Pretexting es una historia falsa para obtener información; aquí no hay engaño a personas.",
      "Typosquatting usa dominios parecidos; el escenario no menciona dominios falsos."
    ],
    explanation: "Pista: *vendor's signed update*. La confianza heredada en el proveedor es la vía de entrada: **supply chain**."
  },
  {
    id: "sec-10", type: "single", diff: 2, domain: D, ref: R + "#sp-malware",
    stem: "Several servers show rapidly increasing network traffic, and the same unpatched service is running on all of them. No user interaction is required for new infections. Which of the following is MOST likely occurring?",
    stem_es: "Varios servidores muestran un aumento rápido del tráfico de red y todos ejecutan el mismo servicio sin parchear. Las nuevas infecciones no requieren interacción de ningún usuario. ¿Qué es MÁS probable que ocurra?",
    choices: ["A logic bomb", "A keylogger infection", "A worm", "A rootkit"],
    answer: 2,
    rationale: [
      "Una logic bomb se activa por una condición, no se propaga sola.",
      "Un keylogger roba lo que se teclea; no explica la propagación ni el tráfico.",
      "Worm: se propaga por red sin intervención humana aprovechando un servicio vulnerable.",
      "Un rootkit oculta presencia; no explica la propagación autónoma."
    ],
    explanation: "Pistas: *no user interaction*, *same unpatched service*, *traffic growing* = **worm**. Control: parcheo y segmentación."
  },
  {
    id: "sec-11", type: "single", diff: 2, domain: D, ref: R + "#sp-malware",
    stem: "An analyst finds no suspicious files on disk, but an approved administration utility is making outbound connections from memory at regular intervals. Signature-based antivirus reports nothing. Which of the following would BEST improve detection of this activity?",
    stem_es: "Un analista no encuentra archivos sospechosos en disco, pero una utilidad de administración aprobada hace conexiones salientes desde memoria a intervalos regulares. El antivirus por firmas no reporta nada. ¿Qué mejoraría MEJOR la detección?",
    choices: [
      "More frequent signature updates",
      "Behavior-based EDR",
      "A longer password policy",
      "Full-disk encryption"
    ],
    answer: 1,
    rationale: [
      "Las firmas no cubren técnicas que no dejan archivos ni malware conocido.",
      "EDR con análisis de comportamiento detecta uso anómalo de herramientas legítimas y beaconing.",
      "Una política de contraseñas no detecta actividad en memoria.",
      "El cifrado de disco protege datos si roban el equipo, no detecta malware."
    ],
    explanation: "Es **fileless malware**. Pista: *approved utility* + *from memory* + *antivirus reports nothing*. Se necesita **behavioral detection (EDR)**."
  },
  {
    id: "sec-12", type: "single", diff: 2, domain: D, ref: R + "#sp-ataques",
    stem: "A SOC analyst sees a single failed login on each of 600 accounts within one hour, all attempting the same common password from one IP address. Which of the following attacks is MOST likely occurring?",
    stem_es: "Un analista del SOC ve un único intento de login fallido en cada una de 600 cuentas durante una hora, todos con la misma contraseña común y desde una sola IP. ¿Qué ataque es MÁS probable?",
    choices: ["Password spraying", "Brute force against one account", "Credential stuffing", "Pass-the-hash"],
    answer: 0,
    rationale: [
      "Spraying: una contraseña común probada contra muchas cuentas.",
      "Brute force prueba muchas contraseñas contra una cuenta, lo contrario del patrón.",
      "Stuffing reutiliza pares usuario/contraseña filtrados, no una contraseña común única.",
      "Pass-the-hash reutiliza un hash robado; no hay contraseñas adivinadas."
    ],
    explanation: "Pistas: *one attempt per account*, *same password*, *many accounts* = **password spraying**. Control: **MFA** y detección."
  },
  {
    id: "sec-13", type: "single", diff: 2, domain: D, ref: R + "#sp-ataques",
    stem: "A web application displays a search term back to the user without sanitizing it, and a tester shows that a script embedded in a link runs in another user's browser. Which of the following is the BEST fix?",
    stem_es: "Una aplicación web muestra el término buscado al usuario sin sanearlo, y un tester demuestra que un script incluido en un enlace se ejecuta en el navegador de otro usuario. ¿Cuál es la MEJOR corrección?",
    choices: [
      "Use parameterized queries",
      "Enable full-disk encryption on the web server",
      "Apply output encoding and CSP",
      "Add a second firewall in front of the server"
    ],
    answer: 2,
    rationale: [
      "Las consultas parametrizadas frenan SQL injection, no XSS.",
      "El cifrado de disco no influye en lo que el navegador ejecuta.",
      "Output encoding y CSP atacan la causa del XSS (salida sin codificar).",
      "Un firewall adicional no corrige un fallo del código de la aplicación."
    ],
    explanation: "Es **XSS reflejado**. La defensa correcta es **output encoding** y **CSP**. Un WAF ayuda, pero no corrige el código."
  },
  {
    id: "sec-14", type: "multi", diff: 2, domain: D, ref: R + "#sp-ataques",
    stem: "A security analyst is hardening an application login portal against credential-based attacks, including credential stuffing. Which of the following controls would be MOST effective?",
    stem_es: "Un analista endurece el portal de login de una aplicación contra ataques basados en credenciales, incluido el credential stuffing. ¿Qué controles serían MÁS eficaces?",
    choices: [
      "Enforcing multifactor authentication",
      "Enabling full-disk encryption on the web server",
      "Rate limiting and bot detection on login attempts",
      "Disabling TLS to reduce latency",
      "Adding a login warning banner only"
    ],
    answer: [0, 2],
    rationale: [
      "MFA hace inútil una contraseña reutilizada y filtrada.",
      "El cifrado de disco no afecta a los intentos de login.",
      "Limitar la tasa y detectar bots frena los intentos masivos automatizados.",
      "Desactivar TLS expone credenciales y empeora la seguridad.",
      "Un banner es disuasorio pero no detiene un ataque automatizado."
    ],
    explanation: "Contra **credential stuffing**, las defensas son **MFA** y **rate limiting / bot detection**. Pista: credenciales reutilizadas y automatización."
  },
  {
    id: "sec-15", type: "single", diff: 2, domain: D, ref: R + "#sp-mitigaciones",
    stem: "After a workstation in the sales office was infected, malware reached the file servers in the data center through unrestricted network access. Which of the following would have MOST effectively limited the spread?",
    stem_es: "Tras infectarse una estación de la oficina de ventas, el malware llegó a los servidores de archivos del centro de datos por un acceso de red sin restricciones. ¿Qué habría limitado MÁS eficazmente la propagación?",
    choices: [
      "Network segmentation with restrictive rules between zones",
      "A longer password expiration period",
      "Additional cameras in the data center",
      "A bigger email attachment size limit"
    ],
    answer: 0,
    rationale: [
      "La segmentación reduce el lateral movement y el radio de explosión.",
      "La caducidad de contraseñas no controla el tráfico de red.",
      "Las cámaras son controles físicos y no frenan malware.",
      "Ampliar el límite de adjuntos no tiene relación con el problema."
    ],
    explanation: "Pista: *unrestricted network access* → **segmentation**. Es la medida estándar para limitar **lateral movement**."
  },
  {
    id: "sec-16", type: "single", diff: 2, domain: D, ref: R + "#sp-mitigaciones",
    stem: "A company wants to guarantee that only approved software can run on its kiosks and that unknown executables are blocked by default. Which of the following BEST meets this requirement?",
    stem_es: "Una empresa quiere garantizar que solo pueda ejecutarse software aprobado en sus quioscos y que los ejecutables desconocidos se bloqueen por defecto. ¿Qué cumple MEJOR el requisito?",
    choices: ["Application deny list", "Application allow list", "Signature-based antivirus", "Host-based firewall"],
    answer: 1,
    rationale: [
      "Una deny list solo bloquea lo conocido; lo nuevo se ejecuta.",
      "Allow list: solo se ejecuta lo aprobado; todo lo demás se bloquea por defecto.",
      "Un antivirus por firmas solo reconoce amenazas ya catalogadas.",
      "Un firewall de host controla tráfico, no qué ejecutables corren."
    ],
    explanation: "Pista: *only approved* y *blocked by default* = **allow list**."
  },
  {
    id: "sec-17", type: "single", diff: 2, domain: D, ref: R + "#sp-arquitectura",
    stem: "A retailer's order system replicates to a secondary site every hour. After a failure, management states the company can lose at most 15 minutes of orders. Which of the following BEST describes the problem?",
    stem_es: "El sistema de pedidos de un minorista se replica a un sitio secundario cada hora. Tras un fallo, la dirección indica que la empresa puede perder como máximo 15 minutos de pedidos. ¿Qué describe MEJOR el problema?",
    choices: [
      "The RTO is shorter than the replication interval",
      "The RPO is not met by hourly replication",
      "The system lacks high availability clustering",
      "The data classification is too low"
    ],
    answer: 1,
    rationale: [
      "El RTO mide tiempo de caída, no pérdida de datos.",
      "RPO: la pérdida máxima tolerable es 15 min, pero una réplica cada hora puede perder hasta 60.",
      "El HA reduce la caída, pero el problema descrito es la pérdida de datos.",
      "La clasificación no tiene relación con la frecuencia de replicación."
    ],
    explanation: "**RPO** = cuántos datos puedes perder (tiempo). Pista: *lose at most 15 minutes*."
  },
  {
    id: "sec-18", type: "single", diff: 2, domain: D, ref: R + "#sp-arquitectura",
    stem: "A company moves its customer database to an IaaS platform. A manager says the cloud provider is now fully responsible for protecting that data. Which of the following BEST corrects this statement?",
    stem_es: "Una empresa traslada su base de datos de clientes a una plataforma IaaS. Un gerente dice que el proveedor ahora es totalmente responsable de proteger esos datos. ¿Qué corrige MEJOR esa afirmación?",
    choices: [
      "The provider is responsible only for physical security of the customer's offices",
      "The customer still owns its data, identities and configuration",
      "The customer is responsible only for the hypervisor",
      "Responsibility transfers fully to the provider if a contract is signed"
    ],
    answer: 1,
    rationale: [
      "El proveedor protege su infraestructura, no las oficinas del cliente.",
      "Shared responsibility: el cliente sigue siendo responsable de datos, accesos y configuración.",
      "El hipervisor es responsabilidad del proveedor en IaaS.",
      "Un contrato no traslada la responsabilidad legal ni técnica sobre los datos."
    ],
    explanation: "El **shared responsibility model** reparte tareas, pero los **datos y las identidades** son del cliente. Es una trampa muy frecuente."
  },
  {
    id: "sec-19", type: "single", diff: 1, domain: D, ref: R + "#sp-iam",
    stem: "A system requires users to enter a password and then answer a security question. Which of the following BEST describes this authentication?",
    stem_es: "Un sistema pide a los usuarios una contraseña y luego responder una pregunta de seguridad. ¿Qué describe MEJOR esta autenticación?",
    choices: [
      "Multifactor authentication, because two steps are required",
      "Single factor: both are something you know",
      "Biometric authentication",
      "Federated authentication"
    ],
    answer: 1,
    rationale: [
      "Dos pasos no son dos factores: ambos pertenecen a la misma categoría.",
      "Ambos son 'something you know': sigue siendo un solo factor.",
      "No hay un rasgo biométrico en el escenario.",
      "La federación es confianza entre dominios; no se menciona un IdP."
    ],
    explanation: "MFA exige factores de **categorías distintas**: *know*, *have*, *are*. Dos de la misma categoría no cuentan."
  },
  {
    id: "sec-20", type: "multi", diff: 2, domain: D, ref: R + "#sp-iam",
    stem: "A security architect must reduce the risk of misuse of administrator accounts in a large enterprise. Which of the following controls should the architect implement?",
    stem_es: "Un arquitecto debe reducir el riesgo de uso indebido de las cuentas de administrador en una gran empresa. ¿Qué controles debe implementar?",
    choices: [
      "Just-in-time privilege elevation",
      "Shared administrator passwords stored in a spreadsheet",
      "Privileged access management with session recording",
      "Permanent domain admin rights for the help desk",
      "Single sign-on without additional factors for admin consoles"
    ],
    answer: [0, 2],
    rationale: [
      "JIT elimina los standing privileges: el acceso es temporal y aprobado.",
      "Una hoja de cálculo con contraseñas compartidas es un riesgo grave, sin trazabilidad.",
      "PAM custodia, rota y graba el uso de credenciales privilegiadas.",
      "Derechos permanentes de administrador violan least privilege.",
      "SSO sin factores adicionales concentra el riesgo en una sola contraseña."
    ],
    explanation: "Para cuentas privilegiadas: **PAM** (vaulting, rotación, grabación) y **JIT** para evitar privilegios permanentes."
  },
  {
    id: "sec-21", type: "single", diff: 2, domain: D, ref: R + "#sp-operaciones",
    stem: "A scanner reports two vulnerabilities: a CVSS 9.8 flaw on an isolated lab server with no network access, and a CVSS 7.5 flaw on an Internet-facing web server that is being exploited in the wild. Which of the following should the team remediate FIRST?",
    stem_es: "Un escáner reporta dos vulnerabilidades: un fallo CVSS 9.8 en un servidor de laboratorio aislado sin acceso a la red, y un CVSS 7.5 en un servidor web expuesto a Internet que se está explotando activamente. ¿Cuál debe remediar PRIMERO el equipo?",
    choices: [
      "The 9.8 flaw, because the score is higher",
      "The 7.5 flaw: exposed and exploited",
      "Neither, until the next quarterly scan",
      "Both at the same time, ignoring change management"
    ],
    answer: 1,
    rationale: [
      "El CVSS por sí solo no basta; el contexto de exposición cambia la prioridad.",
      "Explotación activa y exposición a Internet elevan el riesgo real.",
      "Esperar al siguiente escaneo deja una vulnerabilidad explotada abierta.",
      "Saltarse el change management aumenta el riesgo de caídas y errores."
    ],
    explanation: "Se prioriza por **riesgo**: CVSS + exposición + explotación activa (p. ej. KEV) + valor del activo."
  },
  {
    id: "sec-22", type: "multi", diff: 2, domain: D, ref: R + "#sp-operaciones",
    stem: "An incident responder is collecting evidence from a compromised server that is still running. Which of the following actions are appropriate?",
    stem_es: "Un respondedor recoge evidencia de un servidor comprometido que sigue encendido. ¿Qué acciones son adecuadas?",
    choices: [
      "Capture volatile memory before powering down",
      "Reboot the server to clear the malware first",
      "Hash the collected images and document the chain of custody",
      "Delete the suspicious files to prevent further spread",
      "Work directly on the original disk to save time"
    ],
    answer: [0, 2],
    rationale: [
      "La RAM es lo más volátil; se captura primero según el order of volatility.",
      "Reiniciar destruye evidencia volátil.",
      "El hash demuestra integridad y la cadena de custodia preserva el valor legal.",
      "Borrar archivos destruye evidencia; se contiene aislando el equipo.",
      "Se trabaja sobre copias verificadas para no alterar el original."
    ],
    explanation: "Forense básica: **order of volatility**, **hash** de las imágenes y **chain of custody**. Contener con aislamiento de red, no con borrado."
  },
  {
    id: "sec-23", type: "single", diff: 2, domain: D, ref: R + "#sp-gobierno",
    stem: "A database is valued at 400,000 USD. A breach would destroy 50% of its value, and the event is expected once every four years. Which of the following is the ALE?",
    stem_es: "Una base de datos vale 400.000 USD. Una brecha destruiría el 50 % de su valor y se espera una vez cada cuatro años. ¿Cuál es el ALE?",
    choices: ["50,000 USD", "100,000 USD", "200,000 USD", "800,000 USD"],
    answer: 0,
    rationale: [
      "SLE = 400.000 x 0,5 = 200.000; ARO = 0,25; ALE = 200.000 x 0,25 = 50.000.",
      "Resultaría de usar un ARO de 0,5 (una vez cada dos años), que no es el caso.",
      "Es el SLE, no el ALE: falta multiplicar por el ARO.",
      "No procede de ninguna combinación correcta de las fórmulas."
    ],
    explanation: "**ALE = SLE x ARO**. SLE = AV x EF = 200.000; ARO = 1/4 = 0,25; ALE = 50.000 USD."
  },
  {
    id: "sec-24", type: "single", diff: 1, domain: D, ref: R + "#sp-gobierno",
    stem: "A company purchases a cyber insurance policy to cover the financial cost of a potential data breach, without changing any technical controls. Which of the following risk strategies does this represent?",
    stem_es: "Una empresa contrata un seguro de ciberriesgo para cubrir el costo financiero de una posible brecha, sin cambiar ningún control técnico. ¿Qué estrategia de riesgo representa?",
    choices: ["Risk avoidance", "Risk acceptance", "Risk mitigation", "Risk transfer"],
    answer: 3,
    rationale: [
      "Avoidance implicaría dejar la actividad que genera el riesgo.",
      "Acceptance es asumir el riesgo sin más; aquí se traslada el costo.",
      "Mitigation reduce probabilidad o impacto con controles; no hay cambios técnicos.",
      "Transfer: el seguro traslada la parte financiera a un tercero."
    ],
    explanation: "El seguro es **risk transfer**: cubre el costo, pero no elimina la responsabilidad legal ni reputacional."
  },
  {
    id: "sec-25", type: "single", diff: 2, domain: D, ref: R + "#sp-securityx",
    stem: "An operational technology (OT) environment cannot be patched and must remain available around the clock. Which of the following approaches is BEST to reduce its risk?",
    stem_es: "Un entorno de tecnología operativa (OT) no se puede parchear y debe estar disponible las 24 horas. ¿Qué enfoque es MEJOR para reducir su riesgo?",
    choices: [
      "Patch immediately during production hours",
      "Segment OT and add compensating controls",
      "Replace all OT devices with consumer-grade equipment",
      "Disable monitoring to avoid any performance impact"
    ],
    answer: 1,
    rationale: [
      "Parchear sin pruebas pone en riesgo la disponibilidad y la seguridad física.",
      "Segmentación, monitoreo y compensating controls protegen sin tocar el equipo.",
      "El equipo de consumo no está diseñado para OT y no resuelve el problema.",
      "Eliminar el monitoreo reduce la visibilidad y aumenta el riesgo."
    ],
    explanation: "Combinación recurrente en SecurityX: **segmentation + monitoring + compensating controls** cuando no se puede parchear y la **availability** manda."
  }
];
