// scripts/banks/w08b.mjs — Semana 08 (parte B): Hardware security (3.4) + Specialized & legacy systems (3.5)
const T = "semana-08-eng-network-hw/teoria-hardware-ot.html#";

export default [
  /* ------------------------------------------------------------------ 3.4 */
  {
    id: "3.4-01",
    obj: "3.4",
    type: "single",
    diff: 2,
    stem: "Shortly after the desktop team deployed a vendor-signed UEFI firmware update, many users whose laptops use BitLocker with a TPM-only protector were prompted for the 48-digit recovery password at the next boot. The update itself installed successfully. Which of the following is the MOST likely cause?",
    stem_es: "Poco después de que el equipo de puesto de trabajo desplegara una actualización de firmware UEFI firmada por el fabricante, muchos usuarios con BitLocker y protector solo TPM vieron cómo se les pedía la recovery password de 48 dígitos en el siguiente arranque. La actualización se instaló correctamente. ¿Cuál es la causa MÁS probable?",
    choices: [
      "The TPM detected malicious code in the update and refused to continue booting",
      "The update changed the PCR values that the volume master key was sealed against",
      "The recovery passwords were never escrowed to Active Directory before the deployment",
      "The firmware update regenerated the TPM endorsement key and its certificate"
    ],
    answer: 1,
    rationale: [
      "El TPM es pasivo: no analiza código ni detiene el arranque; solo deja de entregar la clave si las medidas no coinciden con la política.",
      "Con protector solo TPM, la VMK está sellada a ciertos PCR. El firmware nuevo cambia las medidas, el TPM no hace unseal y BitLocker entra en modo de recuperación.",
      "La custodia de las recovery passwords determina si se pueden recuperar, no por qué el equipo las pidió.",
      "La EK deriva de una semilla de fábrica y no cambia con el firmware; además, no interviene en el unseal de la VMK."
    ],
    explanation: "**Sealing**: la VMK solo se libera si los PCR coinciden con los valores sellados. Actualizar el firmware (o tocar Secure Boot) altera las medidas → *recovery mode*. Buena práctica: `Suspend-BitLocker -RebootCount 1` dentro del proceso de actualización. Pistas del enunciado: *firmware update* + *TPM-only protector* + *recovery password at the next boot*.",
    ref: T + "tpm",
    tags: ["tpm", "sealing", "bitlocker"]
  },
  {
    id: "3.4-02",
    obj: "3.4",
    type: "single",
    diff: 2,
    stem: "A security architect must ensure that only laptops that booted an approved firmware version, with Secure Boot enabled and an unmodified bootloader, can reach the ERP application. The access decision must rely on evidence that malware running on the laptop cannot forge. Which of the following BEST meets this requirement?",
    stem_es: "Un arquitecto debe garantizar que solo accedan al ERP los portátiles que arrancaron con una versión de firmware aprobada, Secure Boot activo y un bootloader sin modificar. La decisión debe basarse en evidencia que un malware del propio portátil no pueda falsificar. ¿Qué opción cumple MEJOR el requisito?",
    choices: [
      "Require the EDR agent to report each laptop's Secure Boot and firmware status to the ERP",
      "Enable UEFI Secure Boot with the latest dbx updates on all corporate laptops",
      "Enforce BitLocker with a TPM and PIN protector on every laptop",
      "Use measured boot with TPM-based remote attestation evaluated by the access policy"
    ],
    answer: 3,
    rationale: [
      "Un informe generado por software del propio equipo puede falsificarse si el equipo está comprometido: no hay prueba criptográfica anclada en hardware.",
      "Secure Boot bloquea lo no firmado en cada equipo, pero no entrega evidencia a un tercero ni detecta, por ejemplo, un firmware antiguo que sigue firmado.",
      "TPM + PIN protege los datos en reposo; no informa a la aplicación de cómo arrancó el equipo.",
      "Los PCR se extienden durante el arranque y el TPM firma un quote con el AK y un nonce; el verificador reproduce el event log, compara con la baseline y la política decide el acceso."
    ],
    explanation: "**Measured boot + remote attestation** aportan evidencia firmada por el TPM (no por el SO) sobre lo que arrancó. Secure Boot previene; la attestation demuestra. Pistas del enunciado: *evidence* + *cannot forge* + *approved firmware version*.",
    ref: T + "measured-boot",
    tags: ["measured-boot", "attestation", "tpm"]
  },
  {
    id: "3.4-03",
    obj: "3.4",
    type: "single",
    diff: 1,
    stem: "An incident responder finds that attackers replaced the bootloader on several workstations with a modified version that loads before the operating system and hides their malware. Which control would have PREVENTED the modified bootloader from executing?",
    stem_es: "Un analista de respuesta descubre que los atacantes sustituyeron el bootloader de varias estaciones por una versión modificada que se carga antes del sistema operativo y oculta su malware. ¿Qué control habría IMPEDIDO que el bootloader modificado se ejecutara?",
    choices: [
      "Measured boot with the measurements recorded in TPM PCRs",
      "A host-based intrusion detection system on every workstation",
      "UEFI Secure Boot with current db and dbx signature databases",
      "Self-encrypting drives with pre-boot authentication"
    ],
    answer: 2,
    rationale: [
      "Measured boot mide y registra: con attestation permite detectar el cambio, pero no impide la ejecución.",
      "Un HIDS se ejecuta cuando el SO ya arrancó: llega tarde frente a un componente que se carga antes.",
      "El firmware solo ejecuta bootloaders firmados por autoridades de db y no revocados en dbx; el bootloader modificado rompe la firma y no arranca.",
      "La PBA libera la clave del disco, pero no verifica la integridad del bootloader que se ejecuta después."
    ],
    explanation: "**Prevent** + componente de arranque → **Secure Boot**. Measured boot **detecta** (con attestation), no bloquea. Pistas del enunciado: *PREVENTED* + *loads before the operating system*.",
    ref: T + "secure-boot",
    tags: ["secure-boot", "bootkit", "uefi"]
  },
  {
    id: "3.4-04",
    obj: "3.4",
    type: "order",
    diff: 2,
    stem: "A company is creating a new offline root CA protected by an HSM. Place the following key ceremony steps in the correct order.",
    stem_es: "Una empresa crea una nueva root CA offline protegida por un HSM. Ordena los pasos de la ceremonia de claves.",
    items: [
      "Approve the ceremony script and assign the administrator, key custodians and witnesses",
      "Verify the serial numbers of the tamper-evident bags holding the HSM and the offline laptop",
      "Initialize the HSM and issue the M-of-N smart cards to the key custodians",
      "Generate the root key pair inside the HSM and create the self-signed root certificate",
      "Back up the key wrapped to a second HSM and seal the custodian cards in separate safes",
      "Have every participant sign the ceremony log and archive the video recording"
    ],
    explanation: "Primero el **guion y los roles**; luego se **verifica la integridad** del hardware (bolsas *tamper-evident*) antes de confiar en él; se **inicializa** el HSM con las tarjetas **M-of-N**; la clave se **genera dentro** del HSM (nunca fuera); el **backup** sale envuelto hacia otro HSM y las tarjetas se custodian por separado; y el **acta firmada** con la grabación queda como evidencia de auditoría.",
    ref: T + "hsm",
    tags: ["hsm", "key-ceremony", "pki"]
  },
  {
    id: "3.4-05",
    obj: "3.4",
    type: "single",
    diff: 3,
    stem: "A payment processor will install cryptographic modules inside unattended kiosks in public areas. The modules must detect penetration attempts from any direction, immediately zeroize all keys, and resist attacks that push voltage or temperature outside normal operating ranges. Which of the following should the security architect require?",
    stem_es: "Un procesador de pagos instalará módulos criptográficos dentro de quioscos sin vigilancia en zonas públicas. Los módulos deben detectar intentos de penetración desde cualquier dirección, borrar al instante todas las claves y resistir ataques que lleven el voltaje o la temperatura fuera de rango. ¿Qué debe exigir el arquitecto?",
    choices: [
      "A FIPS 140-3 Level 2 validated module with tamper-evident seals",
      "A FIPS 140-3 Level 3 validated module with identity-based authentication",
      "A FIPS 140-3 Level 4 validated module",
      "A module the vendor documents as designed to meet FIPS 140-3 Level 4"
    ],
    answer: 2,
    rationale: [
      "Level 2 solo deja evidencia de la manipulación y exige autenticación por roles; no responde a la intrusión.",
      "Level 3 hace zeroization al abrir cubiertas y puertas, pero no exige la envolvente completa ni la protección ambiental obligatoria.",
      "Level 4 detecta la penetración desde cualquier dirección, responde con zeroization inmediata, protege frente a condiciones ambientales fuera de rango y exige autenticación multifactor: pensado para entornos físicamente desprotegidos.",
      "«Designed to meet» no es una validación del CMVP; el requisito debe ser un certificado del módulo concreto."
    ],
    explanation: "**FIPS 140-3 Level 4** = envolvente completa + protección ambiental, para módulos al alcance del atacante. Y siempre **validated**, no *compliant*. Pistas del enunciado: *unattended kiosks in public areas* + *any direction* + *voltage or temperature*.",
    ref: T + "hsm",
    tags: ["fips-140-3", "hsm", "tamper-responsive"]
  },
  {
    id: "3.4-06",
    obj: "3.4",
    type: "single",
    diff: 2,
    stem: "A private cloud team is building a Windows 11 VM template for a sensitive workload. Guests must use BitLocker with a TPM protector and send measured boot data to the attestation service. Hundreds of VMs will be deployed from the template. Which configuration BEST meets these requirements?",
    stem_es: "Un equipo de nube privada prepara una plantilla de VM con Windows 11 para una carga sensible. Los invitados deben usar BitLocker con protector TPM y enviar datos de measured boot al servicio de attestation. Se desplegarán cientos de VMs desde la plantilla. ¿Qué configuración cumple MEJOR los requisitos?",
    choices: [
      "Use UEFI firmware with Secure Boot and a key provider-backed vTPM, replacing the vTPM on each clone",
      "Pass the host's physical TPM through to every VM so all guests share one hardware root of trust",
      "Use legacy BIOS firmware and protect BitLocker with a startup key on a virtual USB drive",
      "Clone the template together with its vTPM state so that every guest inherits the attested baseline"
    ],
    answer: 0,
    rationale: [
      "El vTPM da a cada invitado un TPM 2.0 cuyo estado cifra el key provider; UEFI y Secure Boot virtual son la base de la cadena medida; y un vTPM nuevo por clon evita duplicar claves e identidad.",
      "Un TPM físico no se reparte entre VMs: mezclaría claves y medidas de todos los invitados en un mismo chip y anularía el aislamiento.",
      "La BIOS legacy no ofrece Secure Boot ni la cadena de medidas que exige la attestation; una llave USB virtual no aporta evidencia del arranque.",
      "Clonar el estado del vTPM duplica claves e identidad: todas las VMs parecerían el mismo equipo y comprometer una comprometería a todas."
    ],
    explanation: "**vTPM + virtual hardware moderno** (UEFI, Secure Boot virtual) con el estado cifrado por un *key provider* y un vTPM único por VM. Pistas del enunciado: *BitLocker with a TPM protector* + *measured boot* + *hundreds of VMs from the template*.",
    ref: T + "vtpm",
    tags: ["vtpm", "virtual-hardware", "attestation"]
  },
  {
    id: "3.4-07",
    obj: "3.4",
    type: "single",
    diff: 2,
    stem: "A bank wants to run fraud analytics on customer transaction data in a public cloud. The regulator requires that the provider's administrators, including those with hypervisor access, cannot read the data while it is being processed. Which of the following BEST meets this requirement?",
    stem_es: "Un banco quiere ejecutar analítica antifraude sobre transacciones de clientes en una nube pública. El regulador exige que los administradores del proveedor, incluidos los que tienen acceso al hipervisor, no puedan leer los datos mientras se procesan. ¿Qué opción cumple MEJOR el requisito?",
    choices: [
      "Encrypt the data at rest with customer-managed keys held in the provider's KMS",
      "Use confidential VMs and release the data keys only after attestation succeeds",
      "Require TLS 1.3 with mutual authentication between all analytics nodes",
      "Store the data encryption keys in a vTPM attached to each analytics VM"
    ],
    answer: 1,
    rationale: [
      "Protege los datos en reposo, pero durante el procesamiento están descifrados en la memoria del host.",
      "Un TEE de hardware (AMD SEV-SNP, Intel TDX) cifra la memoria de la VM frente al hipervisor, y la attestation garantiza que solo un entorno genuino recibe las claves.",
      "TLS protege los datos en tránsito, no mientras se procesan.",
      "El vTPM depende del hipervisor: un administrador del host podría acceder a su estado y a la memoria de la VM."
    ],
    explanation: "Datos **en uso** frente al propio proveedor → **confidential computing** con *secure key release* tras la attestation. Pistas del enunciado: *while it is being processed* + *hypervisor access*.",
    ref: T + "secure-enclave",
    tags: ["confidential-computing", "tee", "cpu-extensions"]
  },
  {
    id: "3.4-08",
    obj: "3.4",
    type: "single",
    diff: 1,
    stem: "A company is returning 1,200 leased laptops. Each laptop has an Opal-compliant self-encrypting drive that has been encrypted since deployment. The lease requires a sanitization method that is fast, verifiable and does not physically damage the drives. Which method should the security team use?",
    stem_es: "Una empresa devuelve 1.200 portátiles de renting. Cada uno tiene un disco autocifrado compatible con Opal, cifrado desde su despliegue. El contrato exige un método de sanitización rápido, verificable y que no dañe físicamente los discos. ¿Qué método debe usar el equipo de seguridad?",
    choices: [
      "Perform a quick format of each drive and reinstall the operating system",
      "Overwrite every drive with three passes of random data using a software utility",
      "Degauss each drive before the laptops are returned to the leasing company",
      "Run a cryptographic erase on each drive, verify it and issue a certificate"
    ],
    answer: 3,
    rationale: [
      "Un formateo rápido solo reescribe metadatos: los datos siguen en el disco.",
      "Es lento (horas por disco) y en SSD no garantiza alcanzar las áreas sobreaprovisionadas o reasignadas.",
      "El desmagnetizado no afecta a la memoria flash y destruye los discos magnéticos: incumple «no dañar».",
      "El SED destruye su DEK y genera otra: los datos quedan ilegibles en segundos. Se verifica y se emite el certificado de sanitización (NIST SP 800-88)."
    ],
    explanation: "**Crypto erase** es el método natural en un SED: rápido, sin daño físico y verificable. Pistas del enunciado: *self-encrypting drive* + *encrypted since deployment* + *fast, verifiable, no physical damage*.",
    ref: T + "sed",
    tags: ["sed", "crypto-erase", "sanitization"]
  },
  {
    id: "3.4-09",
    obj: "3.4",
    type: "single",
    diff: 2,
    stem: "A manufacturer moved its network distribution cabinet next to a row of arc-welding stations. Since the move, the switches report frequent CRC errors and intermittent link failures, although their configuration has not changed. Which of the following should the engineer do FIRST?",
    stem_es: "Un fabricante trasladó su armario de distribución de red junto a una fila de puestos de soldadura por arco. Desde entonces, los switches registran muchos errores CRC y caídas intermitentes de enlace, aunque su configuración no ha cambiado. ¿Qué debe hacer PRIMERO el ingeniero?",
    choices: [
      "Use fiber or shielded cabling and move the cabinet away from the welding stations",
      "Enable port security and 802.1X on the switches to block unauthorized devices",
      "Build a Faraday enclosure around the whole plant to protect it from a pulse event",
      "Upgrade the switch firmware to the latest signed release and reboot the stack"
    ],
    answer: 0,
    rationale: [
      "La soldadura por arco genera interferencia electromagnética que corrompe las señales en cobre; la fibra es inmune y el blindaje y la distancia reducen el acoplamiento.",
      "No es un problema de acceso: errores CRC con la configuración intacta apuntan a una causa física.",
      "Desproporcionado: un EMP es un pulso puntual de alta energía, no la interferencia continua de una soldadura.",
      "Nada indica un fallo de firmware; lo que cambió fue la ubicación física."
    ],
    explanation: "**EMI**: interferencia continua de fuentes cercanas (soldadura, motores, radares) → blindaje, fibra, distancia y puesta a tierra. **EMP**: pulso de alta energía → instalaciones endurecidas y redundancia geográfica. Pistas del enunciado: *arc-welding* + *CRC errors* + *configuration has not changed*.",
    ref: T + "hw-ttps",
    tags: ["emi", "emp", "physical"]
  },
  {
    id: "3.4-10",
    obj: "3.4",
    type: "single",
    diff: 2,
    stem: "A hospital operates 2,000 workstations in clinical areas. The CISO wants each platform to detect unauthorized modification of its BIOS and return to a trusted firmware state automatically, without waiting for a technician, because clinical downtime must be minimal. Which requirement should be added to the next hardware purchase?",
    stem_es: "Un hospital tiene 2.000 estaciones en áreas clínicas. El CISO quiere que cada equipo detecte la modificación no autorizada de su BIOS y vuelva solo a un firmware de confianza, sin esperar a un técnico, porque el tiempo de inactividad clínica debe ser mínimo. ¿Qué requisito debe añadirse a la próxima compra de hardware?",
    choices: [
      "A BIOS administrator password and booting from external media disabled",
      "Nightly endpoint backups so that the operating system image can be restored quickly",
      "Self-healing firmware that checks the BIOS against a protected golden image",
      "Self-encrypting drives with pre-boot authentication for all clinical users"
    ],
    answer: 2,
    rationale: [
      "Protege la configuración frente a cambios locales, pero no detecta ni repara un firmware ya modificado.",
      "Restaurar el sistema operativo no repara el firmware: la persistencia está por debajo del disco.",
      "La firmware resiliency (NIST SP 800-193) protege, detecta y recupera: el RoT verifica la BIOS en cada arranque y la restaura desde una copia dorada protegida.",
      "Un SED protege los datos en reposo; no verifica ni restaura el firmware."
    ],
    explanation: "**Self-healing hardware**: *protect, detect, recover* sin intervención humana, con actualizaciones firmadas y anti-rollback. Pistas del enunciado: *detect* + *return to a trusted state automatically* + *without waiting for a technician*.",
    ref: T + "self-healing",
    tags: ["self-healing", "firmware-tampering", "nist-800-193"]
  },
  {
    id: "3.4-11",
    obj: "3.4",
    type: "single",
    diff: 1,
    stem: "A retailer's fraud team links dozens of cloned chip cards to a single store. Investigators suspect that a thin device was inserted into the chip slot of a payment terminal. Which of the following would BEST help store staff detect this type of tampering in the future?",
    stem_es: "El equipo de fraude de un minorista relaciona decenas de tarjetas de chip clonadas con una misma tienda. Los investigadores sospechan que se insertó un dispositivo muy fino en la ranura de chip de un terminal de pago. ¿Qué ayudaría MEJOR al personal de la tienda a detectar este tipo de manipulación en el futuro?",
    choices: [
      "Network segmentation that places the payment terminals in a separate VLAN",
      "Tamper-evident seals on each terminal plus an inspection every shift",
      "Encryption of card data from the terminal to the payment processor",
      "Weekly authenticated vulnerability scans of the terminals and the store network"
    ],
    answer: 1,
    rationale: [
      "Segmentar protege la red, no la ranura física del lector.",
      "El shimming es una manipulación física: los sellos tamper-evident y una inspección documentada en cada turno la delatan.",
      "El cifrado protege el tránsito, pero el shim captura en el propio lector, antes de cifrar.",
      "Un escaneo de red no ve un dispositivo físico pasivo dentro de la ranura."
    ],
    explanation: "**Shimming** → controles físicos: **tamper-evident** + inspección periódica (y terminales certificados *tamper-responsive* para prevenir). Pistas del enunciado: *thin device* + *chip slot* + *detect*.",
    ref: T + "tamper",
    tags: ["shimming", "tamper-evident", "pos"]
  },
  {
    id: "3.4-12",
    obj: "3.4",
    type: "multi",
    diff: 2,
    stem: "A manufacturer uses shared Windows kiosks on the shop floor. A visitor recently plugged in a USB device that identified itself as a keyboard and typed commands within seconds. Operators must still be able to use each kiosk's built-in keyboard and barcode scanner. Which of the following controls would BEST reduce this risk?",
    stem_es: "Un fabricante usa quioscos Windows compartidos en planta. Un visitante conectó hace poco un dispositivo USB que se identificó como teclado y escribió comandos en segundos. Los operarios deben poder seguir usando el teclado y el lector de códigos de cada quiosco. ¿Qué controles reducirían MEJOR este riesgo?",
    choices: [
      "A device control policy that allows only the approved keyboard and scanner by hardware ID",
      "Physical USB port blockers on the kiosks' unused external ports",
      "Disabling AutoRun and AutoPlay for all removable media",
      "Full-disk encryption of the kiosks with a TPM and PIN protector",
      "Daily full antivirus scans on every kiosk",
      "Moving the kiosks to a dedicated VLAN without Internet access"
    ],
    answer: [0, 1],
    rationale: [
      "Una allowlist por VID/PID/serie impide que el sistema acepte un teclado nuevo, sin afectar a los dispositivos aprobados.",
      "Los bloqueadores físicos impiden conectar nada en los puertos libres de un equipo expuesto al público.",
      "Útil contra malware en medios extraíbles, pero un dispositivo que emula un teclado no necesita AutoRun.",
      "Protege los datos en reposo, no la inyección de pulsaciones con el equipo en marcha.",
      "Un escaneo diario llega tarde y no ve las pulsaciones inyectadas.",
      "Limita el impacto posterior, pero no impide que el dispositivo ejecute comandos en el quiosco."
    ],
    explanation: "Un **USB-based attack** que emula un teclado (HID) se frena impidiendo que el sistema acepte dispositivos nuevos (**device control**) y evitando la conexión física (**port blockers**). Para detectar: evento 6416 en el SIEM. Pista del enunciado: *identified itself as a keyboard*.",
    ref: T + "hw-ttps",
    tags: ["usb", "device-control", "hid"]
  },
  {
    id: "3.4-13",
    obj: "3.4",
    type: "multi",
    diff: 3,
    stem: "Executives travel with laptops that hold merger documents. The threat model includes the theft of a laptop left in sleep mode and attackers who connect a malicious device to a Thunderbolt port to read memory. The laptops currently use BitLocker with a TPM-only protector. Which of the following should the security engineer implement?",
    stem_es: "Los directivos viajan con portátiles que contienen documentos de una fusión. El modelo de amenazas incluye el robo de un portátil en suspensión y atacantes que conectan un dispositivo malicioso a un puerto Thunderbolt para leer la memoria. Hoy usan BitLocker con protector solo TPM. ¿Qué debe implementar el ingeniero?",
    choices: [
      "Enable Kernel DMA Protection backed by the IOMMU",
      "Add a TPM and PIN protector for pre-boot authentication",
      "Configure the laptops to hibernate instead of sleeping",
      "Change the BitLocker cipher strength from AES-128 to AES-256",
      "Disable Secure Boot so that docking-station drivers load correctly",
      "Keep the recovery password in a sealed envelope inside the laptop bag"
    ],
    answer: [0, 1, 2],
    rationale: [
      "El IOMMU impide que un dispositivo externo acceda por DMA a la memoria hasta que su driver lo permite.",
      "Sin PIN, el equipo se desbloquea solo al encenderse y la clave queda en memoria; con PIN, sin el usuario no hay clave.",
      "En suspensión la clave sigue en RAM; al hibernar sale de la memoria y la PBA vuelve a ser necesaria.",
      "La longitud de la clave no importa si el atacante la lee de la memoria.",
      "Debilita la cadena de arranque y aumenta el riesgo.",
      "Guardar la recovery password junto al portátil anula el cifrado."
    ],
    explanation: "Amenazas de **memory** (*cold boot*, **DMA**) sobre **host-based encryption**: IOMMU/Kernel DMA Protection (una CPU security extension), **TPM + PIN** (pre-boot authentication) e **hibernación**. Pistas del enunciado: *sleep mode* + *Thunderbolt* + *TPM-only*.",
    ref: T + "hw-ttps",
    tags: ["memory", "dma", "bitlocker", "pre-boot-authentication"]
  },

  /* ------------------------------------------------------------------ 3.5 */
  {
    id: "3.5-01",
    obj: "3.5",
    type: "single",
    diff: 1,
    stem: "A water utility wants business analysts to view hourly process data from the plant historian without allowing any connection from the corporate network into the control network. Where should the system that the analysts query be placed?",
    stem_es: "Una empresa de agua quiere que los analistas de negocio vean datos horarios del proceso procedentes de la historian de planta sin permitir ninguna conexión desde la red corporativa hacia la red de control. ¿Dónde debe ubicarse el sistema que consultan los analistas?",
    choices: [
      "A historian mirror in the industrial DMZ (Level 3.5)",
      "The plant historian at Level 3, with a firewall rule for the analysts' subnet",
      "A database in the corporate network (Level 4) that queries the PLCs directly",
      "A reporting server at Level 2 next to the operator HMIs"
    ],
    answer: 0,
    rationale: [
      "La historian de planta replica hacia el mirror de la IDMZ (flujo iniciado desde OT); los analistas consultan el mirror y ningún flujo de IT entra en OT.",
      "Una regla desde la red corporativa hasta el nivel 3 atraviesa la DMZ de un salto: justo lo que se quiere evitar.",
      "Consultar los PLC desde el nivel 4 es el flujo directo IT → control que prohíbe el modelo.",
      "El nivel 2 está todavía más cerca del control: sería peor."
    ],
    explanation: "**Purdue + IDMZ**: lo que IT necesita de OT se **replica** en la DMZ. Pista del enunciado: *without allowing any connection from the corporate network into the control network*.",
    ref: T + "purdue",
    tags: ["purdue", "idmz", "historian"]
  },
  {
    id: "3.5-02",
    obj: "3.5",
    type: "single",
    diff: 1,
    stem: "During an OT security assessment, a consultant's network scan caused two legacy PLCs to fault and stop a production line. Management still requires a complete inventory of the devices and their communications. Which approach BEST meets this requirement while minimizing operational risk?",
    stem_es: "Durante una evaluación de seguridad OT, el escaneo de red de un consultor hizo fallar dos PLC antiguos y paró una línea de producción. La dirección sigue exigiendo un inventario completo de los dispositivos y de sus comunicaciones. ¿Qué enfoque lo cumple MEJOR minimizando el riesgo operativo?",
    choices: [
      "Repeat the active scan at night using a slower timing template and fewer ports",
      "Deploy an OT-aware IDS that passively analyzes traffic from a network TAP",
      "Install an endpoint agent on each PLC to report its configuration",
      "Request the asset list from the integrator and treat it as authoritative"
    ],
    answer: 1,
    rationale: [
      "Sigue enviando paquetes a dispositivos frágiles: reduce el riesgo, pero no lo elimina, y la planta también produce de noche.",
      "Un IDS industrial con DPI construye el inventario y el mapa de comunicaciones a partir de una copia del tráfico, sin enviar nada a los PLC.",
      "Los PLC no admiten agentes de endpoint.",
      "La documentación del integrador suele estar desactualizada: es un punto de partida, no la verdad."
    ],
    explanation: "En OT, **passive monitoring** (SPAN/TAP + IDS que entiende los protocolos industriales). Pistas del enunciado: *caused PLCs to fault* + *minimizing operational risk*.",
    ref: T + "ot-safety",
    tags: ["ot", "passive-monitoring", "asset-inventory"]
  },
  {
    id: "3.5-03",
    obj: "3.5",
    type: "single",
    diff: 2,
    stem: "A nuclear power plant must send real-time process data and security logs from its control network to the corporate SOC. Site policy states that no data or command may ever enter the control network from outside, even if a firewall is misconfigured. Which solution BEST meets this requirement?",
    stem_es: "Una central nuclear debe enviar datos de proceso en tiempo real y logs de seguridad desde su red de control al SOC corporativo. La política del sitio establece que ningún dato ni orden puede entrar jamás en la red de control desde fuera, aunque se configure mal un firewall. ¿Qué solución cumple MEJOR el requisito?",
    choices: [
      "A next-generation firewall that permits only outbound connections from OT",
      "An IPsec site-to-site VPN between the control network and the SOC",
      "A unidirectional gateway that replicates the historian and syslog",
      "A jump server in the IDMZ that SOC analysts use to read the logs"
    ],
    answer: 2,
    rationale: [
      "Un firewall es configurable: una regla errónea abre la vía de entrada que la política prohíbe.",
      "Una VPN es bidireccional y extiende la red de control hacia fuera.",
      "El gateway unidireccional es físicamente de un solo sentido: el software de cada extremo replica la historian y reenvía los logs, y nada puede volver.",
      "Añade sesiones interactivas y un canal bidireccional entre el SOC y la infraestructura de OT."
    ],
    explanation: "**Unidirectional gateway (data diode)**: la garantía la da la física, no una regla. Pistas del enunciado: *never enter* + *even if a firewall is misconfigured* + *send ... to the SOC*.",
    ref: T + "ot-safety",
    tags: ["unidirectional-gateway", "data-diode", "ot"]
  },
  {
    id: "3.5-04",
    obj: "3.5",
    type: "multi",
    diff: 2,
    stem: "A chemical plant's operator HMIs run an operating system that no longer receives security updates. The HMI vendor certifies its software only on that OS, and the replacement project is budgeted for two years from now. Which of the following are the BEST compensating controls until then?",
    stem_es: "Las HMI de operación de una planta química usan un sistema operativo que ya no recibe actualizaciones de seguridad. El fabricante solo certifica su software en ese SO y el proyecto de sustitución está presupuestado para dentro de dos años. ¿Cuáles son los MEJORES controles compensatorios hasta entonces?",
    choices: [
      "Place the HMIs in a dedicated zone whose conduit permits only the required flows",
      "Enforce application allowlisting so that only the approved HMI binaries can run",
      "Monitor the HMI zone passively and alert on new connections or file transfers",
      "Upgrade one HMI to a supported OS and roll it out if no issues appear",
      "Enable account lockout after three failed logons on every HMI",
      "Publish the HMIs through a remote desktop gateway so the vendor can maintain them"
    ],
    answer: [0, 1, 2],
    rationale: [
      "Aislar la HMI en su zona reduce la superficie expuesta a lo estrictamente necesario.",
      "En equipos estáticos, el allowlisting bloquea el código no aprobado aunque el SO tenga vulnerabilidades sin parche.",
      "El monitoreo pasivo detecta abusos sin poner en riesgo el proceso.",
      "Anula la certificación del fabricante y puede detener la planta: no es un control compensatorio, es un cambio no validado.",
      "Bloquear a un operador durante una emergencia es un riesgo de safety.",
      "Amplía la exposición; el acceso del proveedor debe ir por jump host, con MFA, JIT y grabación."
    ],
    explanation: "*Unsupported software* + *unable to secure* (certificación) + *obsolescence* (dos años) → **aislar + allowlisting + monitoreo** y una excepción documentada con plan de sustitución. Pistas del enunciado: *no longer receives security updates* + *certifies only on that OS*.",
    ref: T + "legacy",
    tags: ["legacy", "compensating-controls", "hmi"]
  },
  {
    id: "3.5-05",
    obj: "3.5",
    type: "single",
    diff: 2,
    stem: "A water utility uses Modbus/TCP between its SCADA servers and PLCs. The PLCs cannot be upgraded to support authentication. An assessment found that any host on the control network can write to the PLC registers. Which of the following is the BEST way to reduce this risk?",
    stem_es: "Una empresa de agua usa Modbus/TCP entre sus servidores SCADA y los PLC, que no pueden actualizarse para admitir autenticación. Una evaluación descubrió que cualquier equipo de la red de control puede escribir en los registros de los PLC. ¿Cuál es la MEJOR forma de reducir este riesgo?",
    choices: [
      "Enable TLS for Modbus on the PLCs and require client certificates",
      "Move the Modbus service to a nonstandard TCP port to hide it",
      "Place every control network host in a VLAN separate from corporate users",
      "Deploy a protocol-aware firewall that allows writes only from the EWS"
    ],
    answer: 3,
    rationale: [
      "Los PLC no lo soportan: el enunciado dice que no se pueden actualizar.",
      "Es seguridad por oscuridad: quien descubra el puerto escribirá igual.",
      "Separar la red de control de los usuarios es bueno, pero el hallazgo es que cualquier equipo **de la red de control** puede escribir.",
      "Un firewall con DPI de Modbus permite lecturas a quien las necesita y limita las funciones de escritura (códigos 5, 6, 15 y 16) a la engineering workstation, con alertas."
    ],
    explanation: "Protocolo sin autenticación + equipos no actualizables → **compensating controls** de red: filtrar por función con DPI en el conduit y vigilar con un IDS industrial. Pistas del enunciado: *cannot be upgraded* + *any host ... can write*.",
    ref: T + "ot-protocols",
    tags: ["modbus", "dpi", "compensating-controls"]
  },
  {
    id: "3.5-06",
    obj: "3.5",
    type: "single",
    diff: 2,
    stem: "After an audit, a security engineer proposes enforcing a 15-minute idle lock and an account lockout after five failed logon attempts on the control room HMIs. Operators must be able to respond to process alarms within seconds. Which of the following is the BEST recommendation?",
    stem_es: "Tras una auditoría, un ingeniero de seguridad propone bloquear la sesión tras 15 minutos de inactividad y bloquear la cuenta tras cinco intentos fallidos en las HMI de la sala de control. Los operadores deben poder responder a las alarmas del proceso en segundos. ¿Cuál es la MEJOR recomendación?",
    choices: [
      "Keep the HMIs unlocked, restrict control room access and monitor all HMI actions",
      "Apply the policy as proposed because it matches the corporate security baseline",
      "Replace HMI passwords with smart cards and keep the same lockout policy",
      "Apply the policy but increase the lockout duration to sixty minutes"
    ],
    answer: 0,
    rationale: [
      "En OT manda safety: no se bloquea al operador. Se compensa con control físico de la sala, cuentas nominales y registro y monitoreo de las acciones en la HMI.",
      "La línea base corporativa no tiene en cuenta el riesgo físico de no poder actuar ante una alarma.",
      "Las smart cards mejoran la autenticación, pero el bloqueo seguiría impidiendo responder en una emergencia.",
      "Agrava el problema: el operador estaría bloqueado aún más tiempo."
    ],
    explanation: "Cuando **safety** y security chocan, gana safety y se compensa con controles físicos y monitoreo. Pistas del enunciado: *respond to process alarms within seconds* + *control room*.",
    ref: T + "ot-safety",
    tags: ["safety", "hmi", "account-lockout"]
  },
  {
    id: "3.5-07",
    obj: "3.5",
    type: "order",
    diff: 2,
    stem: "A PLC vendor needs remote access to troubleshoot a packaging line. Place the following steps of a secure vendor remote access process in the correct order.",
    stem_es: "Un fabricante de PLC necesita acceso remoto para diagnosticar una línea de envasado. Ordena los pasos de un proceso seguro de acceso remoto de proveedores.",
    items: [
      "Open a change request that defines the asset, the scope and the maintenance window",
      "The vendor authenticates with a named account and MFA at the IDMZ remote access gateway",
      "Grant just-in-time access from the jump host to the specific PLC for the approved window",
      "Supervise and record the session, with an operator able to terminate it at any time",
      "Disable the account, close the conduit rule and compare the PLC logic with the baseline"
    ],
    explanation: "**Aprobación** (qué, dónde, cuándo) → **autenticación fuerte** en la IDMZ → acceso **mínimo y temporal** al activo concreto → **supervisión y grabación** → **cierre y verificación** de que no quedó nada cambiado. Nunca una VPN permanente a OT ni software de control remoto instalado en la HMI.",
    ref: T + "ot-remote-access",
    tags: ["remote-access", "jump-host", "ot"]
  },
  {
    id: "3.5-08",
    obj: "3.5",
    type: "multi",
    diff: 2,
    stem: "A data center's HVAC controllers are managed by a third-party facilities company, which connects through a permanent site-to-site VPN that terminates on the corporate network. The controllers use BACnet/IP. Which of the following would BEST reduce the risk of this arrangement?",
    stem_es: "Los controladores de climatización (HVAC) de un centro de datos los gestiona una empresa externa de mantenimiento, que se conecta por una VPN site-to-site permanente que termina en la red corporativa. Los controladores usan BACnet/IP. ¿Qué opciones reducirían MEJOR el riesgo?",
    choices: [
      "Move the HVAC controllers to a dedicated building-automation segment that only permits BACnet to the BAS server",
      "Replace the VPN with access through a jump host that requires MFA and records each session",
      "Install an EDR agent on each HVAC controller to detect malicious activity",
      "Accept the facilities company's SOC 2 report as sufficient assurance",
      "Enable BACnet broadcast discovery across the corporate VLANs for visibility",
      "Restrict the existing site-to-site VPN so it is only available during business hours"
    ],
    answer: [0, 1],
    rationale: [
      "Segmentar el BAS limita lo que un controlador o el proveedor comprometido pueden alcanzar.",
      "El acceso del tercero pasa a ser nominal, con MFA, grabación y sin aterrizar en la red corporativa.",
      "Los controladores embebidos no admiten agentes de endpoint.",
      "Un informe de auditoría no reduce el riesgo técnico de una conexión permanente a la red corporativa.",
      "Amplía la superficie y la exposición del BAS.",
      "Reduce la ventana, pero el proveedor sigue entrando con acceso amplio a la red corporativa."
    ],
    explanation: "**HVAC/environmental** gestionado por terceros: **segmentar** el BAS y canalizar el acceso por un **jump host** con MFA y grabación. La brecha de Target (2013) empezó con credenciales de un proveedor de climatización. Pistas del enunciado: *third-party* + *permanent VPN* + *corporate network*.",
    ref: T + "hvac",
    tags: ["hvac", "bas", "third-party"]
  },
  {
    id: "3.5-09",
    obj: "3.5",
    type: "single",
    diff: 2,
    stem: "A product team is designing a connected insulin pump built on a system-on-chip. Only manufacturer-signed firmware may run, and an attacker must not be able to install an older firmware version that is also signed but vulnerable. Which design choice BEST meets these requirements?",
    stem_es: "Un equipo de producto diseña una bomba de insulina conectada basada en un system-on-chip. Solo puede ejecutarse firmware firmado por el fabricante, y un atacante no debe poder instalar una versión anterior que también esté firmada pero sea vulnerable. ¿Qué decisión de diseño cumple MEJOR los requisitos?",
    choices: [
      "Deliver firmware updates over TLS from the manufacturer's update server",
      "Secure boot from the SoC boot ROM with fused keys and anti-rollback counters",
      "Publish a SHA-256 checksum of every firmware image on the support website",
      "Disable the JTAG and UART debug interfaces on every unit before it is shipped"
    ],
    answer: 1,
    rationale: [
      "TLS protege el transporte de la actualización, pero no impide ejecutar una versión antigua firmada.",
      "La RoT del boot ROM verifica la firma con claves grabadas en eFuses, y el contador anti-rollback rechaza versiones anteriores aunque estén firmadas.",
      "Un checksum publicado no se comprueba en el dispositivo al arrancar y no evita el downgrade.",
      "Es buena práctica frente al acceso físico, pero no garantiza firmware firmado ni impide el downgrade por actualización."
    ],
    explanation: "**SoC / embedded**: *only signed firmware* → secure boot desde la RoT del chip; *older ... also signed* → **anti-rollback**. Pistas del enunciado: *system-on-chip* + *older firmware version that is also signed*.",
    ref: T + "soc",
    tags: ["soc", "embedded", "anti-rollback"]
  },
  {
    id: "3.5-10",
    obj: "3.5",
    type: "single",
    diff: 3,
    stem: "A gas utility collects telemetry from 60 unmanned compressor stations over a licensed radio network. Twice this month several stations lost contact with the SCADA master for hours, and the radio logs show a sudden rise in the channel noise floor while no configuration changes occurred. Which of the following should the security architect recommend?",
    stem_es: "Una empresa de gas recoge telemetría de 60 estaciones de compresión sin personal mediante una red de radio con licencia. Dos veces este mes varias estaciones perdieron contacto con el maestro SCADA durante horas, y los registros de radio muestran una subida brusca del ruido de fondo del canal sin cambios de configuración. ¿Qué debe recomendar el arquitecto?",
    choices: [
      "Encrypt the radio link with AES-256 to protect the confidentiality of telemetry",
      "Increase the polling rate of the SCADA master so outages are detected faster",
      "Add RF spectrum monitoring and a diverse backup path such as private-APN cellular",
      "Replace the licensed radios with Wi-Fi access points that use WPA3-Enterprise authentication"
    ],
    answer: 2,
    rationale: [
      "El cifrado no resuelve un problema de disponibilidad: quien interfiere el canal no necesita leer los datos.",
      "Detectaría antes la caída, pero no mantendría la comunicación.",
      "La monitorización del espectro detecta y ayuda a localizar la interferencia, y una ruta diversa mantiene la telemetría mientras dura.",
      "Wi-Fi no cubre esas distancias y también se puede interferir; WPA3 protege la autenticación, no la disponibilidad."
    ],
    explanation: "Subida del ruido + pérdida de enlace sin cambios de configuración → **jamming** o interferencia RF, un ataque a la **disponibilidad**. Respuesta: monitorización RF + **ruta alternativa**; nunca depender solo de la radio. Pistas del enunciado: *noise floor* + *lost contact* + *no configuration changes*.",
    ref: T + "wireless-rf",
    tags: ["rf", "jamming", "scada"]
  },
  {
    id: "3.5-11",
    obj: "3.5",
    type: "single",
    diff: 3,
    stem: "An electric utility plans to send 15-minute interval readings from 500,000 smart meters to a cloud analytics platform for demand forecasting. The privacy officer warns that, combined, the readings can reveal when customers are at home, which is subject to privacy regulation. Which of the following BEST addresses the concern while preserving the business purpose?",
    stem_es: "Una eléctrica quiere enviar lecturas cada 15 minutos de 500.000 contadores inteligentes a una plataforma de analítica en la nube para prever la demanda. El responsable de privacidad advierte que, combinadas, las lecturas revelan cuándo están los clientes en casa, algo sujeto a la normativa de privacidad. ¿Qué opción resuelve MEJOR la preocupación sin perder el propósito de negocio?",
    choices: [
      "Encrypt the readings with TLS in transit and with provider-managed keys at rest in the cloud",
      "Classify each reading as public, since a single value reveals almost nothing",
      "Restrict access to the analytics platform to data scientists who use MFA",
      "Pseudonymize and aggregate the readings before export to the needed granularity"
    ],
    answer: 3,
    rationale: [
      "El cifrado protege frente a terceros, pero la plataforma y sus usuarios siguen viendo los patrones de ocupación: el riesgo nace del propio análisis.",
      "Es justo el error de agregación: cada lectura parece inocua, pero el conjunto no lo es.",
      "Limitar el acceso ayuda, pero el conjunto sigue siendo igual de sensible y sale de la empresa sin minimizar.",
      "Agregar por zona o franja y seudonimizar antes de exportar reduce la sensibilidad (minimización) y mantiene la previsión de demanda."
    ],
    explanation: "**Aggregation**: datos inocuos uno a uno se vuelven sensibles juntos; **data analytics** con minimización y **regulatory** (privacidad). Pistas del enunciado: *combined ... reveal* + *privacy regulation* + *preserving the business purpose*.",
    ref: T + "ot-considerations",
    tags: ["aggregation", "privacy", "data-analytics"]
  },
  {
    id: "3.5-12",
    obj: "3.5",
    type: "match",
    diff: 2,
    stem: "A consultant is preparing recommendations for clients in several sectors. Match each industry-specific challenge to the control that BEST addresses it.",
    stem_es: "Un consultor prepara recomendaciones para clientes de varios sectores. Empareja cada reto sectorial con el control que mejor lo resuelve.",
    pairs: [
      ["Utilities: unmanned substations with SCADA links that use DNP3", "Physical intrusion detection and DNP3 Secure Authentication"],
      ["Healthcare: imaging devices whose software cannot change without manufacturer validation", "Segmentation and NAC by device type, using the vendor's MDS2 and SBOM"],
      ["Manufacturing: the assembly line must keep running if corporate IT is hit by ransomware", "IT/OT segmentation that lets the plant run in island mode"],
      ["Financial: ATMs with an embedded legacy OS in unattended locations", "Application allowlisting, disk encryption and tamper sensors"],
      ["Transportation: train positioning that depends on satellite signals", "Multi-source positioning and timing with GNSS interference detection"],
      ["Government/defense: files must move between classified and unclassified networks", "A cross-domain solution with content inspection"]
    ],
    extra: ["A cloud access security broker in API mode"],
    explanation: "**Utilities**: sitios sin personal y protocolos de telecontrol → seguridad física + DNP3 SA. **Healthcare**: dispositivos certificados → compensar en la red con información del fabricante (MDS2, SBOM). **Manufacturing**: continuidad → modo isla. **Financial**: cajeros legacy expuestos → allowlisting, cifrado y sensores. **Transportation**: dependencia de GNSS → fuentes múltiples y detección de interferencias. **Government/defense**: niveles de clasificación → cross-domain solution. El CASB en modo API protege SaaS, no estos entornos.",
    ref: T + "industries",
    tags: ["industries", "utilities", "healthcare"]
  },
  {
    id: "3.5-13",
    obj: "3.5",
    type: "single",
    diff: 3,
    stem: "A building owner is deploying 5,000 battery-powered occupancy sensors with 32-KB microcontrollers and a ten-year battery-life requirement. Every sensor message must be authenticated and confidential all the way to the gateway. Which approach BEST fits these constraints?",
    stem_es: "Un propietario de edificios despliega 5.000 sensores de ocupación a batería, con microcontroladores de 32 KB y un requisito de diez años de autonomía. Cada mensaje debe ir autenticado y cifrado hasta el gateway. ¿Qué enfoque encaja MEJOR con estas restricciones?",
    choices: [
      "Use an authenticated lightweight cipher such as Ascon with per-device keys",
      "Run TLS 1.3 with RSA-4096 certificates directly on every battery sensor",
      "Send the readings in cleartext and rely on the isolation of the radio network",
      "Sign every message with a hash of the sensor's serial number"
    ],
    answer: 0,
    rationale: [
      "Un cifrado autenticado ligero (NIST eligió Ascon) da confidencialidad e integridad con poco cómputo y energía; las claves por dispositivo limitan el daño si se compromete un sensor.",
      "RSA-4096 en un microcontrolador de 32 KB agota la CPU y la batería.",
      "El aislamiento no da confidencialidad ni autenticidad: cualquiera dentro del alcance de radio puede escuchar o inyectar.",
      "El hash de un valor conocido no autentica nada: cualquiera puede calcularlo; hace falta una clave secreta."
    ],
    explanation: "**Highly constrained compute** → **lightweight cryptography** (AEAD) con claves por dispositivo, o descargar la seguridad en el gateway. Pistas del enunciado: *battery-powered* + *32-KB microcontrollers* + *authenticated and confidential*.",
    ref: T + "legacy",
    tags: ["constrained-compute", "lightweight-crypto", "iot"]
  }
];
