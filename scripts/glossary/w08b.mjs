// scripts/glossary/w08b.mjs — Semana 08 (parte B): Hardware security (3.4) + Specialized & legacy systems (3.5)
export default [
  /* ------------------------------------------------------------ 3.4 */
  {
    en: "Root of trust (RoT)",
    es: "Raíz de confianza",
    def: "Componente inmutable o muy protegido (normalmente hardware) que se acepta sin verificación y desde el que se verifica todo lo demás.",
    ex: "The boot ROM acts as the hardware **root of trust** that verifies the firmware before it executes."
  },
  {
    en: "Trusted Platform Module (TPM 2.0)",
    es: "Módulo de plataforma confiable",
    def: "Criptoprocesador pasivo ligado a un equipo: guarda claves no exportables, acumula medidas del arranque en PCR y firma informes de attestation.",
    ex: "Store the device certificate's private key in the **TPM** so it cannot be exported."
  },
  {
    en: "Endorsement key (EK)",
    es: "Clave de aval del TPM",
    def: "Clave única de cada TPM, certificada por el fabricante; prueba que el TPM es genuino. Es de descifrado, no de firma.",
    ex: "The attestation service validates the **EK certificate** to confirm the TPM is genuine."
  },
  {
    en: "Storage root key (SRK)",
    es: "Clave raíz de almacenamiento",
    def: "Clave raíz de la jerarquía de almacenamiento del TPM; envuelve las claves hijas que se guardan cifradas fuera del chip.",
    ex: "Child keys are **wrapped** by the **SRK** and can only be loaded into the same TPM."
  },
  {
    en: "Attestation key (AK)",
    es: "Clave de atestación",
    def: "Clave de firma restringida del TPM que solo firma estructuras generadas por el propio TPM, como los quotes.",
    ex: "The TPM signs the PCR **quote** with its **attestation key**."
  },
  {
    en: "Platform Configuration Register (PCR)",
    es: "Registro de configuración de plataforma",
    def: "Registro de hash del TPM que no se escribe: se extiende con cada medida y solo se resetea al reiniciar.",
    ex: "A change in **PCR7** indicates that the Secure Boot configuration was modified."
  },
  {
    en: "PCR extend (to extend a PCR)",
    es: "Extender un PCR",
    def: "Operación PCR = H(PCR anterior || medida): el valor final depende de todas las medidas y de su orden.",
    ex: "Each boot component is hashed and the TPM **extends** the result into a PCR."
  },
  {
    en: "Sealing (to seal / unseal)",
    es: "Sellado",
    def: "Cifrar un secreto con el TPM ligado a una política de PCR: solo se descifra si el estado de arranque coincide.",
    ex: "BitLocker **seals** the volume master key to PCR7 and PCR11."
  },
  {
    en: "Remote attestation (to attest)",
    es: "Atestación remota",
    def: "Un verificador recibe un quote firmado (PCR + nonce) y el event log, lo valida y decide si el equipo es de confianza.",
    ex: "Require **remote attestation** of boot integrity before granting access to the payroll application."
  },
  {
    en: "Hardware security module (HSM)",
    es: "Módulo de seguridad hardware",
    def: "Dispositivo certificado que genera, guarda y usa claves dentro de su frontera física; las claves no salen en claro.",
    ex: "Generate the code-signing key inside a FIPS 140-3 Level 3 validated **HSM**."
  },
  {
    en: "Key ceremony",
    es: "Ceremonia de claves",
    def: "Procedimiento formal, con guion, roles, testigos, grabación y acta, para generar o restaurar claves raíz en un HSM.",
    ex: "The root CA key was generated during a witnessed **key ceremony** in an offline room."
  },
  {
    en: "M-of-N control (quorum)",
    es: "Control M de N (quórum)",
    def: "Una operación crítica exige a M de N custodios (por ejemplo, 3 de 5 tarjetas); nadie la puede hacer solo.",
    ex: "Restoring the HSM backup requires **M-of-N** authentication by three of five custodians."
  },
  {
    en: "FIPS 140-3 security level",
    es: "Nivel de seguridad FIPS 140-3",
    def: "Escala 1-4 de validación de módulos criptográficos: L2 tamper-evident, L3 zeroization al abrir, L4 envolvente completa y protección ambiental.",
    ex: "The HSM must be **FIPS 140-3 Level 3 validated**, not merely FIPS compliant."
  },
  {
    en: "Zeroization (to zeroize)",
    es: "Borrado activo de claves",
    def: "Borrar de forma inmediata y activa claves y parámetros críticos cuando se detecta manipulación.",
    ex: "Opening the HSM chassis triggered **zeroization** of all stored keys."
  },
  {
    en: "Virtual TPM (vTPM)",
    es: "TPM virtual",
    def: "TPM 2.0 emulado por el hipervisor para cada VM; su estado cifrado vive con la VM y su raíz es el hipervisor.",
    ex: "Add a **vTPM** to the VM template so guests can use BitLocker and measured boot."
  },
  {
    en: "Security coprocessor",
    es: "Coprocesador de seguridad",
    def: "Procesador aislado del CPU principal y del SO dedicado a funciones de seguridad (arranque, claves, biometría).",
    ex: "Biometric templates are processed by a dedicated **security coprocessor** and never reach the OS."
  },
  {
    en: "CPU security extensions",
    es: "Extensiones de seguridad del CPU",
    def: "Instrucciones y modos del procesador que añaden protección: AES-NI, NX, CET, cifrado de memoria, TEE, IOMMU.",
    ex: "Enable the **CPU security extensions** that encrypt memory to mitigate cold boot attacks."
  },
  {
    en: "Secure enclave / Trusted execution environment (TEE)",
    es: "Enclave seguro / entorno de ejecución confiable",
    def: "Zona de ejecución aislada por hardware donde código y datos quedan protegidos incluso frente al SO y el hipervisor.",
    ex: "Process the cardholder data inside a **secure enclave** so administrators cannot read it in memory."
  },
  {
    en: "Confidential computing",
    es: "Computación confidencial",
    def: "Proteger los datos en uso procesándolos en un TEE de hardware con attestation antes de liberar las claves.",
    ex: "**Confidential computing** protects data in use, even from the cloud provider."
  },
  {
    en: "Virtual hardware",
    es: "Hardware virtual",
    def: "Dispositivos emulados que el hipervisor presenta a la VM (vCPU, vNIC, USB, UEFI, vTPM); cada uno es superficie de ataque.",
    ex: "Remove unused **virtual hardware** such as serial ports and USB controllers from the template."
  },
  {
    en: "Host-based encryption",
    es: "Cifrado basado en el host",
    def: "Cifrado hecho por el SO o el hipervisor con el CPU (BitLocker, FileVault, LUKS), con claves protegidas por TPM y custodia central.",
    ex: "Use **host-based encryption** with centralized key escrow across a mixed fleet of drives."
  },
  {
    en: "Self-encrypting drive (SED)",
    es: "Disco autocifrado",
    def: "Disco que cifra siempre en su controlador con una DEK interna; estándares TCG Opal y Enterprise.",
    ex: "**SEDs** offload encryption from the CPU and support instant cryptographic erase."
  },
  {
    en: "Cryptographic erase (crypto erase)",
    es: "Borrado criptográfico",
    def: "Sanitizar destruyendo la clave que cifra los datos; en un SED tarda segundos. Debe verificarse y certificarse.",
    ex: "Perform a **cryptographic erase** on the SEDs before returning the leased servers."
  },
  {
    en: "Pre-boot authentication (PBA)",
    es: "Autenticación previa al arranque",
    def: "Exigir PIN o contraseña antes de que arranque el SO para liberar la clave de cifrado del disco.",
    ex: "Enforce **pre-boot authentication** on executives' laptops to protect keys if a device is stolen."
  },
  {
    en: "Secure Boot",
    es: "Arranque seguro",
    def: "Función UEFI que solo ejecuta componentes de arranque firmados por autoridades de db y no revocados en dbx; bloquea lo demás.",
    ex: "**Secure Boot** prevented the unsigned bootloader from executing."
  },
  {
    en: "Signature database (db) / forbidden database (dbx)",
    es: "Base de firmas permitidas / revocadas",
    def: "Variables UEFI: db lista certificados y hashes permitidos; dbx, los revocados. La KEK autoriza sus cambios y la PK (del OEM) autoriza cambios en la KEK.",
    ex: "Apply the latest **dbx** update to revoke the vulnerable bootloader."
  },
  {
    en: "Measured boot",
    es: "Arranque medido",
    def: "Cada etapa mide la siguiente, extiende el PCR y anota el event log; no bloquea, genera evidencia para la attestation.",
    ex: "**Measured boot** records each component so a remote verifier can detect a modified bootloader."
  },
  {
    en: "Anti-rollback protection",
    es: "Protección contra reversión de versión",
    def: "Impide instalar una versión anterior (vulnerable) de firmware aunque esté firmada, con contadores en fusibles o memoria protegida.",
    ex: "**Anti-rollback** protection blocked the attempt to flash an older signed firmware."
  },
  {
    en: "Self-healing hardware (firmware resiliency)",
    es: "Hardware autorreparable",
    def: "Detecta la corrupción de su firmware o un fallo y se restaura solo desde una golden image (NIST SP 800-193: protect, detect, recover).",
    ex: "**Self-healing** firmware automatically restored the BIOS from a protected golden copy."
  },
  {
    en: "Tamper-evident",
    es: "Con evidencia de manipulación",
    def: "Delata la manipulación después de que ocurra (sellos, pintura, bolsas numeradas); exige inspección.",
    ex: "Apply **tamper-evident** seals to card readers and inspect them every shift."
  },
  {
    en: "Tamper-resistant",
    es: "Resistente a la manipulación",
    def: "Dificulta físicamente el acceso (carcasas robustas, resina, tornillos de seguridad).",
    ex: "The module uses a **tamper-resistant** enclosure with potting over the key storage."
  },
  {
    en: "Tamper-responsive",
    es: "Que responde a la manipulación",
    def: "Detecta la intrusión con sensores y reacciona, normalmente con zeroization y una alerta.",
    ex: "A **tamper-responsive** HSM zeroizes its keys when its cover is opened."
  },
  {
    en: "Firmware tampering",
    es: "Manipulación de firmware",
    def: "Modificar el firmware para persistir por debajo del SO; se previene con firmware firmado y anti-rollback y se detecta con measured boot.",
    ex: "Signed updates and measured boot mitigate **firmware tampering** in the supply chain."
  },
  {
    en: "Shimming",
    es: "Shimming (lámina en lectores de chip)",
    def: "Insertar una lámina fina en la ranura de chip de un lector para interceptar datos; se combate con inspección física y terminales certificados.",
    ex: "Regular physical inspection of payment terminals helps detect **shimming** devices."
  },
  {
    en: "Device control (USB)",
    es: "Control de dispositivos",
    def: "Política que permite solo dispositivos aprobados por VID/PID/serie y bloquea almacenamiento o HID desconocidos.",
    ex: "Implement **device control** to allow only company-issued encrypted USB drives."
  },
  {
    en: "Kernel DMA Protection / IOMMU",
    es: "Protección DMA del kernel / IOMMU",
    def: "Uso del IOMMU para impedir que dispositivos externos (Thunderbolt, PCIe) accedan directamente a la memoria.",
    ex: "Enable **Kernel DMA Protection** to block DMA attacks through Thunderbolt ports."
  },
  {
    en: "Electromagnetic interference (EMI) / Electromagnetic pulse (EMP)",
    es: "Interferencia / pulso electromagnético",
    def: "EMI: ruido que corrompe señales (se combate con blindaje); EMP: pulso de alta energía que destruye electrónica (blindaje y redundancia geográfica).",
    ex: "Use shielded cabling to reduce **EMI** near the welding stations."
  },
  /* ------------------------------------------------------------ 3.5 */
  {
    en: "Operational technology (OT)",
    es: "Tecnología operativa",
    def: "Hardware y software que vigila y controla procesos físicos; prioriza safety y disponibilidad.",
    ex: "In **OT** environments, availability and safety take precedence over confidentiality."
  },
  {
    en: "Industrial control system (ICS) / SCADA",
    es: "Sistema de control industrial / supervisión y adquisición de datos",
    def: "ICS es el término paraguas; SCADA supervisa y controla activos dispersos geográficamente por WAN o radio.",
    ex: "The **SCADA** system monitors 40 remote pumping stations over licensed radio."
  },
  {
    en: "Programmable logic controller (PLC)",
    es: "Controlador lógico programable",
    def: "Ordenador industrial que ejecuta la lógica de control en un ciclo de escaneo; quien cambia su lógica cambia el proceso.",
    ex: "Alert on any **PLC** logic download that occurs outside a maintenance window."
  },
  {
    en: "Human-machine interface (HMI)",
    es: "Interfaz hombre-máquina",
    def: "Pantallas del operador para ver y mandar sobre el proceso; a menudo con SO antiguo certificado por el fabricante.",
    ex: "The **HMI** runs an unsupported OS that the vendor will not certify for upgrade."
  },
  {
    en: "Historian",
    es: "Historiador de proceso",
    def: "Base de datos de series temporales del proceso; su réplica en la IDMZ da datos a IT sin abrir OT.",
    ex: "Business analysts query a **historian** mirror in the industrial DMZ."
  },
  {
    en: "Safety instrumented system (SIS)",
    es: "Sistema instrumentado de seguridad",
    def: "Sistema independiente del control que lleva el proceso a estado seguro cuando se superan límites.",
    ex: "Keep the **SIS** independent from the basic process control system."
  },
  {
    en: "Purdue model / Industrial DMZ (IDMZ)",
    es: "Modelo Purdue / DMZ industrial",
    def: "Modelo de niveles 0-5 para segmentar redes industriales con una DMZ (nivel 3.5) donde terminan todos los flujos IT-OT.",
    ex: "Place the jump host and the historian replica in the **industrial DMZ**."
  },
  {
    en: "Zones and conduits (ISA/IEC 62443)",
    es: "Zonas y conductos",
    def: "Zona: activos con los mismos requisitos de seguridad; conduit: canal entre zonas con sus controles.",
    ex: "All traffic between the control **zone** and the DMZ must traverse a monitored **conduit**."
  },
  {
    en: "Security level (SL-T / SL-C / SL-A)",
    es: "Nivel de seguridad objetivo / de capacidad / alcanzado",
    def: "Escala 1-4 de ISA/IEC 62443 según el atacante a resistir, desde la violación casual hasta el estado-nación.",
    ex: "The cell zone was assigned a **target security level** of SL 3."
  },
  {
    en: "Unidirectional gateway (data diode)",
    es: "Pasarela unidireccional (diodo de datos)",
    def: "Enlace físico de un solo sentido que deja salir datos de OT sin ninguna vía de entrada.",
    ex: "Use a **unidirectional gateway** to replicate historian data to the corporate network."
  },
  {
    en: "Passive monitoring",
    es: "Monitoreo pasivo",
    def: "Observar copias del tráfico (SPAN/TAP) con un IDS industrial sin enviar paquetes a los dispositivos.",
    ex: "**Passive monitoring** builds an asset inventory without risking a PLC fault."
  },
  {
    en: "Compensating control",
    es: "Control compensatorio",
    def: "Control alternativo que reduce el riesgo de forma comparable cuando el control principal (por ejemplo, parchear) no es viable.",
    ex: "Application allowlisting was implemented as a **compensating control** for the unpatchable HMI."
  },
  {
    en: "Modbus / DNP3",
    es: "Protocolos industriales heredados",
    def: "Protocolos de control sin autenticación ni cifrado en su forma clásica (Modbus/TCP 502, DNP3 20000); se protegen con segmentación y DPI.",
    ex: "**Modbus** lacks authentication, so restrict write function codes at the conduit firewall."
  },
  {
    en: "System-on-chip (SoC)",
    es: "Sistema en un chip",
    def: "Chip que integra CPU, radios y bloques de seguridad (boot ROM, eFuses, TEE); su boot ROM es la RoT.",
    ex: "Select an **SoC** with a hardware root of trust and fused secure-boot keys."
  },
  {
    en: "Embedded system",
    es: "Sistema embebido",
    def: "Ordenador de función fija dentro de otro equipo, con recursos limitados y vida larga.",
    ex: "The infusion pump is an **embedded system** that cannot run an EDR agent."
  },
  {
    en: "Data aggregation",
    es: "Agregación de datos",
    def: "Combinar muchas lecturas crea un conjunto más sensible que cada dato, y el punto agregador se vuelve crítico.",
    ex: "**Aggregated** smart meter data can reveal occupancy patterns, raising privacy concerns."
  },
  {
    en: "Obsolescence / end of support",
    es: "Obsolescencia / fin de soporte",
    def: "El hardware o software deja de fabricarse o de recibir parches; exige repuestos, compensación y plan de sustitución.",
    ex: "Hardware **obsolescence** means spare controllers can only be bought second-hand."
  },
  {
    en: "Lightweight cryptography",
    es: "Criptografía ligera",
    def: "Algoritmos diseñados para dispositivos muy limitados; NIST eligió la familia Ascon.",
    ex: "Battery-powered sensors should use **lightweight cryptography** instead of RSA."
  }
];
