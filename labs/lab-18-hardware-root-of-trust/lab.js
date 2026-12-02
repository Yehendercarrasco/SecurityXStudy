// labs/lab-18-hardware-root-of-trust/lab.js — Raíz de confianza de hardware: attestation, BitLocker, HSM, SED y USB (3.4)
LabEngine.init({
  id: "lab-18",
  title: "Lab 18 — Trust the platform",
  subtitle_es: "Diagnosticar attestation y BitLocker con PCR, elegir entre TPM, HSM, vTPM y TEE, sanitizar SED y endurecer portátiles y puertos USB",
  objectives: ["3.4"],
  minutes: 45,
  scenario:
    "<p><strong>Meridian Health Analytics</strong> (fictitious) runs 3,000 Windows laptops with BitLocker. A device health attestation service checks each laptop's TPM quote at sign-in, and conditional access blocks devices that fail. The company also operates an internal PKI whose root key lives in an HSM, a data center with self-encrypting drives, and a group of executives who travel with sensitive deal documents.</p>" +
    "<p>Last weekend the endpoint team pushed a vendor-signed BIOS update to the whole fleet. On Monday the help desk is flooded. You are the security engineer responsible for platform security.</p>",
  scenario_es:
    "<p>Empresa ficticia con 3.000 portátiles con BitLocker, attestation del arranque ligada al acceso condicional, una PKI con la raíz en un HSM, discos SED en el centro de datos y directivos que viajan. Tras una actualización de BIOS firmada, empiezan las incidencias: te toca diagnosticar y decidir.</p>",
  skills: [
    "Leer un informe de attestation con PCR esperados y medidos",
    "Distinguir un cambio legítimo de firmware de un cambio sospechoso de Secure Boot",
    "Explicar por qué BitLocker pide la recovery key tras actualizar firmware",
    "Diferenciar Secure Boot (impide) de Measured Boot (registra y demuestra)",
    "Elegir TPM, HSM, vTPM o TEE según el escenario",
    "Ordenar un crypto erase de SED y elegir controles para portátiles y USB"
  ],
  steps: [
    {
      title: "Read the attestation failure for LT-0412",
      body: "<p>Since Monday, 1,900 laptops fail attestation. You open the report for one of them.</p>",
      body_es: "<p>Analiza el informe de attestation de un portátil que falla tras la actualización.</p>",
      artifact: {
        title: "Attestation report — LT-0412",
        lang: "text",
        content:
          "Device: LT-0412          Policy: corp-boot-baseline-v7\n" +
          "Quote signature: VALID (AK certified, chains to the TPM manufacturer's EK CA)\n" +
          "Nonce: VALID (issued 08:02:11, used 08:02:12)\n" +
          "\n" +
          "PCR  expected (baseline v7)   measured        result\n" +
          "0    9b1e...44c2              51d7...a09f     MISMATCH\n" +
          "2    c03a...7f10              c03a...7f10     match\n" +
          "4    e71d...0b3e              e71d...0b3e     match\n" +
          "7    3f8a...d925              3f8a...d925     match\n" +
          "\n" +
          "Event log (PCR0): EV_S_CRTM_VERSION \"1.18.0\"      baseline: \"1.17.2\"\n" +
          "Change record CHG-4410: \"BIOS 1.18.0 rollout, vendor-signed\" approved 2026-11-25"
      },
      task: {
        type: "single",
        stem: "What is the MOST appropriate conclusion and action for LT-0412?",
        stem_es: "¿Cuál es la conclusión y la acción MÁS adecuadas para LT-0412?",
        choices: [
          "The TPM is faulty because the PCR0 value changed; replace the system board",
          "A bootkit replaced the bootloader; isolate the laptop and reimage it",
          "The approved BIOS update changed PCR0; verify the measured version and hash, then update the baseline",
          "Secure Boot was disabled during the update; quarantine the laptop until it is reenabled"
        ],
        answer: 2,
        rationale: [
          "Un PCR distinto no indica avería: el TPM está midiendo bien un firmware diferente, y la firma del quote es válida.",
          "El bootloader se mide en PCR4, que coincide; nada apunta a un bootkit.",
          "Solo cambia PCR0 (código del firmware), el event log muestra la versión 1.18.0 y hay un cambio aprobado: se verifica que versión y hash coinciden con la publicación del fabricante y se actualizan los golden values.",
          "El estado de Secure Boot se refleja en PCR7, que coincide con la baseline."
        ],
        hint: "Mira qué PCR cambia, qué dice el event log y si existe un cambio aprobado que lo explique.",
        explanation: "Una attestation fallida no siempre es un ataque: tras un cambio legítimo hay que **verificar y actualizar la known-good baseline**. Lo importante es que el cambio esté explicado (PCR afectado + evento + cambio aprobado)."
      },
      debrief:
        "<p>Lección operativa: los cambios de firmware deben ir acompañados de la actualización de la baseline de attestation <strong>antes</strong> del despliegue (o con una regla temporal que acepte las dos versiones aprobadas). Si no, el acceso condicional bloquea a media empresa un lunes por la mañana.</p>"
    },
    {
      title: "Compare a second device: LT-0587",
      body: "<p>Among the failures, one report looks different.</p>",
      body_es: "<p>Otro portátil falla de una forma distinta.</p>",
      artifact: {
        title: "Attestation report — LT-0587",
        lang: "text",
        content:
          "Device: LT-0587          Policy: corp-boot-baseline-v7\n" +
          "Quote signature: VALID    Nonce: VALID\n" +
          "\n" +
          "PCR  expected (baseline v7)   measured        result\n" +
          "0    9b1e...44c2              9b1e...44c2     match      (BIOS 1.17.2, update not yet applied)\n" +
          "2    c03a...7f10              c03a...7f10     match\n" +
          "4    e71d...0b3e              a4c9...19e2     MISMATCH\n" +
          "7    3f8a...d925              0be6...7c41     MISMATCH\n" +
          "\n" +
          "Event log (PCR7): EV_EFI_VARIABLE_DRIVER_CONFIG  SecureBoot = 0 (disabled)\n" +
          "Event log (PCR4): EV_EFI_BOOT_SERVICES_APPLICATION  \\EFI\\Boot\\bootx64.efi (unknown hash)\n" +
          "Change records: none for this device"
      },
      task: {
        type: "input",
        stem: "Which PCR shows that the Secure Boot policy changed on LT-0587? Enter its number.",
        stem_es: "¿Qué PCR muestra que cambió la política de Secure Boot en LT-0587? Escribe su número.",
        accept: ["7"],
        normalize: "number",
        placeholder: "Número de PCR",
        hint: "Recuerda el mapa: firmware, option ROMs, boot manager, política de Secure Boot.",
        explanation: "PCR7 registra la política de Secure Boot (su estado y las bases PK, KEK, db, dbx). Aquí el event log muestra SecureBoot = 0, y PCR4 revela además un boot manager con un hash desconocido."
      },
      debrief:
        "<p>LT-0587 no tiene la actualización (PCR0 coincide) y, sin embargo, falla: Secure Boot está desactivado y arranca un bootloader desconocido, sin ningún cambio aprobado. Esto sí se <strong>aísla e investiga</strong>. La attestation hizo su trabajo: el acceso condicional lo bloqueó antes de que tocara datos.</p>"
    },
    {
      title: "Explain the BitLocker recovery prompts",
      body: "<p>Separately from attestation, 37 users report the BitLocker recovery screen after the weekend. You check one of the affected laptops.</p>",
      body_es: "<p>Varios usuarios ven la pantalla de recuperación de BitLocker tras el fin de semana.</p>",
      artifact: [
        {
          title: "Help desk ticket HD-88213 (summary)",
          lang: "text",
          content:
            "37 users: \"Enter the recovery key for this drive\" at first boot on Monday.\n" +
            "Weekend change: BIOS 1.18.0 deployed by the endpoint tool. Deployment script: flash + reboot.\n" +
            "No reports of failed PIN attempts (these devices use TPM-only protectors)."
        },
        {
          title: "manage-bde -protectors -get C: (sample affected laptop)",
          lang: "text",
          content:
            "Volume C: [OS]\n" +
            "All Key Protectors\n" +
            "\n" +
            "    TPM:\n" +
            "      ID: {5C2E...}\n" +
            "      PCR Validation Profile:\n" +
            "        0, 2, 4, 11\n" +
            "\n" +
            "    Numerical Password:\n" +
            "      ID: {9A41...}"
        }
      ],
      task: {
        type: "single",
        stem: "What is the MOST likely cause of the recovery prompts?",
        stem_es: "¿Cuál es la causa MÁS probable de las peticiones de recuperación?",
        choices: [
          "The TPM entered dictionary-attack lockout after repeated failed PIN entries",
          "The BIOS update changed PCR0, which is in the validation profile, and BitLocker was not suspended first",
          "The recovery passwords were never backed up, so BitLocker requested them",
          "The drives failed after the reboot and BitLocker could not read the volume metadata"
        ],
        answer: 1,
        rationale: [
          "Estos equipos no usan PIN (TPM-only) y no hay intentos fallidos: no aplica el anti-hammering.",
          "El perfil de validación incluye PCR0 (código del firmware). El nuevo firmware cambia esa medida, el TPM no entrega la VMK y BitLocker pide la recovery password. Faltó suspender BitLocker en el script.",
          "La custodia de la recovery password afecta a la recuperación, no provoca la petición.",
          "Un fallo de disco no afectaría solo a los equipos actualizados ni encajaría con el momento exacto del cambio."
        ],
        hint: "Compara el perfil de validación de PCR con lo que cambió el fin de semana.",
        explanation: "**Sealing**: la VMK está sellada a PCR 0, 2, 4 y 11. Cambiar el firmware cambia PCR0 → no hay unseal. Arreglo: añadir `Suspend-BitLocker -MountPoint \"C:\" -RebootCount 1` antes de flashear; en equipos UEFI modernos, valorar el perfil basado en Secure Boot (PCR 7 y 11)."
      },
      debrief:
        "<p>¿Por qué solo 37 y no toda la flota? Los equipos con el perfil moderno (PCR 7 y 11) no dependen del código del firmware, así que no se vieron afectados. Los 37 usaban el perfil antiguo que incluye PCR0. Recupéralos con la recovery password custodiada en el directorio y estandariza el perfil.</p>"
    },
    {
      title: "Secure Boot or Measured Boot?",
      body: "<p>The CISO asks a simple question about LT-0587: «Which control should have stopped the unknown bootloader, and which one told us about it?»</p>",
      body_es: "<p>Explica qué control debía impedir el bootloader desconocido y cuál lo detectó.</p>",
      task: {
        type: "single",
        stem: "Which statement is correct?",
        stem_es: "¿Qué afirmación es correcta?",
        choices: [
          "Measured boot should have blocked the bootloader, and Secure Boot should have logged the event",
          "Secure Boot would have blocked the unsigned bootloader if it had been enabled; measured boot recorded the change, and attestation acted on it",
          "Both controls only record events; blocking depends on the EDR agent after the OS starts",
          "Secure Boot encrypts the boot partition, so the bootloader could not have been replaced"
        ],
        answer: 1,
        rationale: [
          "Es al revés: Measured Boot mide y registra; quien bloquea es Secure Boot.",
          "Secure Boot impide ejecutar lo no firmado (o revocado en dbx), pero estaba desactivado; Measured Boot dejó la evidencia en PCR4 y PCR7, y la attestation la convirtió en una decisión de acceso.",
          "Secure Boot sí bloquea, y lo hace antes de que exista un SO donde se ejecute el EDR.",
          "Secure Boot no cifra nada: verifica firmas."
        ],
        hint: "Uno previene; el otro deja constancia para que alguien decida.",
        explanation: "**Secure Boot = prevent** (verifica firmas contra db/dbx). **Measured Boot = record**, y con **attestation** = detect y demostrar. Se combinan: si alguien apaga Secure Boot, PCR7 lo delata."
      },
      debrief:
        "<p>Acción derivada: protege la configuración del firmware con contraseña de administrador de BIOS y alerta de cambios en PCR7. Desactivar Secure Boot no debería ser posible sin credenciales ni pasar desapercibido.</p>"
    },
    {
      title: "Pick the right root of trust",
      body: "<p>The architecture board is reviewing several projects that all mention «hardware security».</p>",
      body_es: "<p>Elige la tecnología adecuada para cada proyecto.</p>",
      task: {
        type: "match",
        stem: "Match each requirement to the technology that BEST meets it.",
        stem_es: "Empareja cada requisito con la tecnología que mejor lo cumple.",
        pairs: [
          ["Protect the offline root CA private key with FIPS 140-3 Level 3 and M-of-N control", "Hardware security module (HSM)"],
          ["Bind each laptop's disk encryption key to its own boot state", "Trusted Platform Module (TPM)"],
          ["Give Windows 11 VMs in the private cloud TPM functions for BitLocker and attestation", "Virtual TPM (vTPM)"],
          ["Analyze patient data in a public cloud so that the provider's administrators cannot read it in memory", "Confidential computing (TEE with attestation)"],
          ["Sign 20,000 API tokens per second for the whole company with a non-exportable key", "Hardware security module (HSM)"]
        ],
        extra: ["Self-encrypting drive (SED)"],
        hint: "¿Ámbito de un equipo, de una VM, de toda la organización o de un proceso que debe esconderse del propio proveedor?",
        explanation: "TPM: un equipo. vTPM: una VM (raíz en el hipervisor). HSM: claves de alto valor y alto volumen para toda la organización. TEE/confidential computing: datos en uso frente al proveedor. El SED cifra datos en reposo en el disco, no es una raíz de confianza para estos casos."
      },
      debrief:
        "<p>Una pista de examen útil: si aparece <em>performance</em> o <em>whole enterprise</em>, piensa en HSM; si aparece <em>this device</em> o <em>boot state</em>, en TPM; si aparece <em>in use</em> o <em>even from the provider</em>, en confidential computing.</p>"
    },
    {
      title: "Decommission data center SEDs",
      body: "<p>Sixty data center drives (Opal-compliant SEDs, FIPS-validated, encrypted since first use) will be returned to the storage vendor at the end of the lease.</p>",
      body_es: "<p>Ordena el procedimiento para devolver discos SED con crypto erase.</p>",
      task: {
        type: "order",
        stem: "Place the decommissioning steps in the correct order.",
        stem_es: "Ordena los pasos de retirada de los discos.",
        items: [
          "Confirm that no legal hold applies and that every drive is recorded in the asset inventory",
          "Confirm that each drive is a validated SED that has been encrypted since first use",
          "Run the cryptographic erase (sanitize) command on each drive",
          "Verify the result in the sanitize log and by sampling reads from each drive",
          "Issue a certificate of sanitization and update the inventory and chain of custody"
        ],
        hint: "Antes de borrar, asegúrate de que puedes y de que el método vale; después, demuéstralo.",
        explanation: "Autorización y control de inventario → requisitos del método (SED cifrado desde el principio) → **crypto erase** → **verificación** → **certificado de sanitización** e inventario (NIST SP 800-88). Un disco averiado que no acepte comandos va a destrucción física."
      },
      debrief:
        "<p>El crypto erase solo es fiable si todo lo escrito se cifró siempre con la clave que se destruye. Por eso se comprueba antes de borrar; si hay dudas o datos de máxima clasificación, la respuesta es destrucción física certificada.</p>"
    },
    {
      title: "Harden the executives' laptops",
      body: "<p>Executives travel with laptops that hold deal documents. They leave laptops in hotel rooms, often closed in sleep mode. The laptops use BitLocker with TPM-only protectors and have Thunderbolt ports.</p>",
      body_es: "<p>Elige controles para portátiles de directivos que viajan.</p>",
      task: {
        type: "multi",
        stem: "Which controls BEST protect these laptops against physical attacks?",
        stem_es: "¿Qué controles protegen MEJOR estos portátiles frente a ataques físicos?",
        choices: [
          "Add a TPM and PIN protector so the disk key is released only after pre-boot authentication",
          "Enable Kernel DMA Protection so external devices cannot read memory through DMA",
          "Set a BIOS administrator password and disable booting from external media",
          "Keep TPM-only protectors so executives are not slowed down by PIN prompts",
          "Disable Secure Boot so the travel docking stations work with every driver",
          "Store the recovery password on a USB drive in the laptop bag for emergencies"
        ],
        answer: [0, 1, 2],
        rationale: [
          "Sin PIN, el portátil se desbloquea solo al encenderse; con PBA, sin el usuario la clave no llega a la memoria.",
          "El IOMMU impide el acceso DMA a la memoria desde dispositivos conectados a Thunderbolt.",
          "Impide cambiar la configuración del firmware o arrancar otro sistema desde un USB.",
          "Es justo la configuración que deja expuesto el equipo robado.",
          "Debilita la cadena de arranque.",
          "Guardar la recovery password con el portátil anula el cifrado."
        ],
        hint: "Piensa en tres puertas: el arranque, la memoria y la configuración del firmware.",
        explanation: "Controles físicos de plataforma: **pre-boot authentication** (TPM + PIN), **Kernel DMA Protection/IOMMU** (amenazas de memoria) y **BIOS password + sin arranque externo** (BIOS/UEFI). Complemento: hibernar en vez de suspender."
      },
      debrief:
        "<p>Añade una política de energía que hiberne al cerrar la tapa: en suspensión la clave sigue en memoria. Para viajes de muy alto riesgo, los sellos <em>tamper-evident</em> en los tornillos del chasis, revisados por IT a la vuelta, delatan una apertura.</p>"
    },
    {
      title: "Write the USB device policy",
      body: "<p>Requirements from the risk committee: only company-issued encrypted USB drives may be used; all other removable storage must be blocked; existing approved keyboards and mice must keep working; new keyboard-like devices must generate an alert. The SOC already collects Windows event 6416 (new external device recognized).</p>",
      body_es: "<p>Elige la política de dispositivos USB que cumple todos los requisitos.</p>",
      task: {
        type: "single",
        stem: "Which policy BEST meets all the requirements?",
        stem_es: "¿Qué política cumple MEJOR todos los requisitos?",
        choices: [
          "Block every USB device class, including keyboards and mice, on all laptops",
          "Allow storage only for the approved encrypted drive model and serials, deny other storage and alert on new HID devices",
          "Allow all USB storage and scan every file with antivirus when it is opened",
          "Disable AutoRun on all laptops and train users not to plug in unknown drives"
        ],
        answer: 1,
        rationale: [
          "Rompe el requisito de que teclados y ratones aprobados sigan funcionando.",
          "Device control por ID de hardware (modelo y número de serie) para el almacenamiento, denegación del resto y alerta sobre dispositivos HID nuevos con el evento 6416 en el SOC.",
          "Permite cualquier unidad, incluida la exfiltración de datos, y no cubre dispositivos que se hacen pasar por teclado.",
          "La formación y el AutoRun ayudan, pero no bloquean el almacenamiento no aprobado ni detectan HID nuevos."
        ],
        hint: "La política debe permitir unas cosas, denegar otras y avisar de una tercera.",
        explanation: "**USB-based attacks** → **device control**: allowlist por VID/PID/serie, denegación por defecto del almacenamiento y monitorización de dispositivos nuevos en el SIEM."
      },
      debrief:
        "<p>Prueba la política en un grupo piloto: los lectores de tarjetas, las diademas USB y los adaptadores de red también son dispositivos USB, y una allowlist mal hecha los deja fuera.</p>"
    },
    {
      title: "Set requirements for the next laptop refresh",
      body: "<p>Procurement is preparing the specification for 3,000 new laptops. You can add three platform-security requirements.</p>",
      body_es: "<p>Elige tres requisitos de seguridad de plataforma para la próxima compra.</p>",
      task: {
        type: "multi",
        stem: "Which requirements should you add?",
        stem_es: "¿Qué requisitos debes añadir?",
        choices: [
          "Self-healing firmware that verifies the BIOS against a protected golden image and restores it automatically",
          "TPM 2.0 and UEFI Secure Boot with manageable db and dbx databases",
          "Vendor-signed firmware updates with anti-rollback protection",
          "Legacy BIOS (CSM) boot mode enabled by default for compatibility",
          "BIOS administrator password left blank to simplify field support",
          "Support for unsigned firmware updates so the vendor can ship fixes faster"
        ],
        answer: [0, 1, 2],
        rationale: [
          "Firmware resiliency (NIST SP 800-193): protege, detecta y recupera sin técnico.",
          "La base de Secure Boot, Measured Boot, BitLocker y attestation; db y dbx deben poder actualizarse.",
          "Firmas y anti-rollback impiden instalar firmware manipulado o versiones antiguas vulnerables.",
          "El modo legacy deshabilita Secure Boot.",
          "Deja la configuración del firmware al alcance de cualquiera.",
          "Abre la puerta al firmware tampering."
        ],
        hint: "Recuperación automática, raíz de confianza y actualizaciones confiables.",
        explanation: "Requisitos de compra coherentes con 3.4: **self-healing hardware**, **TPM 2.0 + Secure Boot** gestionable y **firmware firmado con anti-rollback**."
      },
      debrief:
        "<p>Pide también al fabricante los <em>platform certificates</em> o un mecanismo equivalente para verificar al recibir los equipos que los componentes son los de fábrica: es la contramedida de cadena de suministro frente a la manipulación en tránsito.</p>"
    },
    {
      title: "Explain remote attestation to the service desk",
      body: "<p>To reduce future false alarms, you document how the attestation service decides. Put the steps in order.</p>",
      body_es: "<p>Ordena los pasos de la remote attestation.</p>",
      task: {
        type: "order",
        stem: "Place the remote attestation steps in the correct order.",
        stem_es: "Ordena los pasos de la remote attestation.",
        items: [
          "The verifier sends a fresh nonce to the laptop",
          "The TPM signs a quote of the selected PCRs and the nonce with its attestation key",
          "The laptop sends the quote together with the TCG event log",
          "The verifier checks the signature, the AK certificate chain and the nonce",
          "The verifier replays the event log and confirms that it reproduces the quoted PCR values",
          "The policy compares the measurements with the baseline and grants, limits or denies access"
        ],
        hint: "Frescura, firma, transporte, verificación criptográfica, coherencia del log y decisión.",
        explanation: "Nonce → quote firmado con el AK → envío con el event log → verificación de firma, cadena y nonce → reproducción del log frente a los PCR → comparación con la baseline y decisión de la política."
      },
      debrief:
        "<p>Con este flujo el service desk entiende los dos casos del lab: LT-0412 falló en el último paso por una baseline desactualizada (se corrige actualizándola); LT-0587 falló porque lo medido era realmente distinto e inesperado (se aísla e investiga).</p>"
    }
  ],
  takeaways: [
    "Una attestation fallida no siempre es un ataque: mira qué PCR cambió, el event log y si hay un cambio aprobado.",
    "PCR0 refleja el firmware; PCR7, la política de Secure Boot; un cambio inexplicado en PCR7 se investiga.",
    "BitLocker pide la recovery key si cambia un PCR del perfil de sellado: suspende BitLocker antes de actualizar firmware.",
    "Secure Boot impide; Measured Boot registra; la attestation demuestra y decide.",
    "TPM para un equipo, vTPM para una VM, HSM para claves de toda la organización, TEE para datos en uso.",
    "SED: crypto erase, verificación y certificado; portátiles: TPM + PIN, IOMMU y BIOS protegida; USB: device control y alertas."
  ],
  theory: [
    { label: "Semana 08B — TPM 2.0, PCR y sealing", href: "../../semana-08-eng-network-hw/teoria-hardware-ot.html#tpm" },
    { label: "Semana 08B — HSM y FIPS 140-3", href: "../../semana-08-eng-network-hw/teoria-hardware-ot.html#hsm" },
    { label: "Semana 08B — Secure Boot", href: "../../semana-08-eng-network-hw/teoria-hardware-ot.html#secure-boot" },
    { label: "Semana 08B — Measured Boot y remote attestation", href: "../../semana-08-eng-network-hw/teoria-hardware-ot.html#measured-boot" },
    { label: "Semana 08B — SED y crypto erase", href: "../../semana-08-eng-network-hw/teoria-hardware-ot.html#sed" },
    { label: "Semana 08B — Amenazas de hardware y sus controles", href: "../../semana-08-eng-network-hw/teoria-hardware-ot.html#hw-ttps" }
  ]
});
