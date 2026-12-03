# Semana 08 (parte B) — Hardware, OT e IoT (Hardware security & specialized systems)

> [!KEY] Qué vas a dominar
> Cómo se ancla la confianza en el hardware (TPM, HSM, vTPM, enclaves), cómo arranca un equipo demostrando que nadie lo manipuló (Secure Boot, Measured Boot, attestation), cómo se cifran y se borran los discos y cómo se detecta la manipulación física. Después, OT, ICS, IoT, embebidos y legacy: el modelo Purdue, ISA/IEC 62443 y los controles compensatorios que espera el examen.
> **Objetivos CAS-005:** 3.4 (*Given a scenario, implement hardware security technologies and techniques*) · 3.5 (*Given a set of requirements, secure specialized and legacy systems against threats*)

:::toc

## 0. Fundamentos previos {#fundamentos}

Esta semana tiene dos mitades que parecen lejanas y comparten una pregunta: ¿en qué puedo confiar cuando el software ya no es de fiar? En la primera mitad la respuesta son chips y firmas que el software no puede reescribir. En la segunda, un proceso físico (una bomba, un reactor) que no puede permitirse que la seguridad lo detenga. Antes de empezar, repasa estas cuatro ideas.

> [!TIP] Repaso exprés
> Si algo de esta sección te suena nuevo, repásalo en la Semana 00: [Security+ · arquitectura y resiliencia](../semana-00-nivelacion/teoria-security-plus.md#sp-arquitectura).

| Concepto | Qué necesitas recordar |
|---|---|
| **Hash y firma** | El hash es una huella; la firma prueba origen e integridad. Secure Boot y el firmware firmado se apoyan en ellas |
| **Dónde viven las claves** | Archivo → almacén del SO → TPM → HSM. Repaso en [Semana 01 §14](../semana-01-fundamentos/teoria-cripto-pki.md#donde-viven-las-claves) |
| **Firmware, BIOS y UEFI** | El código que se ejecuta antes del SO; UEFI sustituye a la BIOS |
| **Tríada CIA** | IT prioriza la confidencialidad; OT pone *safety* y disponibilidad primero |

Dos detalles de la tabla merecen una frase más. El **firmware** es el programa que viene grabado en una memoria flash soldada a la placa base (en un PC, un chip de tipo SPI), así que está ahí antes de que exista cualquier disco, sistema operativo o antivirus. Y la **tríada CIA** (confidentiality, integrity, availability) es el orden de prioridades con el que se decide qué proteger primero: en una oficina gana la confidencialidad, en una planta industrial gana la seguridad física de las personas.

> [!REMEMBER] Dos frases que ordenan la semana
> 1. **Hardware security** es anclar la confianza en algo que el software no puede reescribir.
> 2. En **OT** manda el proceso físico: los controles se adaptan a la seguridad de las personas y a la disponibilidad, nunca al revés.

## 1. Roots of trust: dónde empieza la confianza {#roots-of-trust}

Cuando enciendes un portátil, ¿cómo sabes que el programa que arranca primero es el legítimo? Para comprobarlo necesitas otro programa que lo verifique, y a ese, otro más. Esa cadena de comprobaciones tiene que acabar en algún sitio: en un primer eslabón que nadie verifica y que simplemente se acepta. Elegir bien ese primer eslabón es todo el problema.

**La idea en una frase:** una **[[root of trust|raíz de confianza]] (RoT)** es el componente que se acepta sin verificarlo desde arriba, porque desde él se verifica todo lo demás; por eso debe ser pequeño, inmutable y vivir en hardware.

> [!ANALOGY] El notario que precinta la primera caja
> En una cadena de custodia cada persona firma que recibió la caja intacta, pero todo depende del notario que la precintó: si es falso, las firmas posteriores valen cero. *Dónde se rompe:* al notario se le audita; a la RoT no, por eso se le exige ser inmutable o estar certificada.

En la realidad, ese «notario» es un trozo de código grabado en una memoria de solo lectura (**ROM**) dentro del propio procesador o de un chip dedicado de la placa, o un chip criptográfico como el TPM. No se puede sobrescribir con un programa porque ni siquiera tiene una operación de escritura accesible al software. Esa es la diferencia con un antivirus, que es software y por tanto puede ser modificado por quien ya haya conseguido ejecutar código en el equipo.

> [!HOW] Las tres funciones de una RoT (modelo del TCG)
> El **Trusted Computing Group (TCG)** es el consorcio de fabricantes que define estos estándares. Según su modelo, una raíz de confianza cumple tres tareas.
> 1. **Measurement (RTM):** el primer código que se ejecuta (*Core RTM*, en ROM) mide la siguiente etapa antes de cederle el control. «Medir» significa calcular su hash y anotarlo.
> 2. **Storage (RTS):** guarda medidas y claves fuera del alcance del software (los PCR y las claves del TPM).
> 3. **Reporting (RTR):** firma un informe de lo medido para un verificador externo (*attestation*).

> [!EXAM] Cómo lo verás en inglés
> *"establish a **hardware root of trust**"*, *"build a **chain of trust** from power-on"*. **Pista:** *"cannot be modified by software"*, *"immutable"* → RoT de hardware.

### 1.1 TPM 2.0 {#tpm}

Imagina que quieres cifrar el disco de un portátil. La clave tiene que guardarse en algún sitio. Si está en un archivo del mismo disco, quien robe el equipo la lee junto con los datos. Si la escribes en un papel, nadie arranca el equipo sin ti. Hace falta un lugar que guarde la clave y la entregue solo si el equipo arrancó de forma legítima. Eso es un TPM.

**La idea en una frase:** el **Trusted Platform Module (TPM)** es un criptoprocesador **pasivo** ligado a un equipo: guarda claves que no se exportan en claro y acumula medidas del arranque en registros que nadie puede reescribir.

Se presenta en cuatro formas. Puede ser un chip discreto (**dTPM**), una pastilla pequeña soldada a la placa y conectada por un bus de bajo ancho de banda; firmware que corre en el entorno seguro del CPU (**fTPM**); parte de un *security processor* integrado (Microsoft **Pluton**); o virtual (**vTPM**, §1.3). Lo especifica el **Trusted Computing Group (TCG)**. Pasivo significa que no da órdenes: espera peticiones del firmware y del SO y responde.

> [!ANALOGY] Caja de seguridad y libro de actas con tinta indeleble
> Las llaves no salen de la caja, y cada etapa del arranque escribe en el libro una línea que resume todas las anteriores: solo se añade, nunca se borra. *Dónde se rompe:* el libro no impide que entre nadie, solo deja constancia.

Ahora, la realidad detrás de la analogía. Dentro del TPM hay varias piezas, cada una con un papel distinto, y conviene no confundirlas porque el examen juega con ellas.

> [!HOW] Las piezas que debes reconocer
> 1. **Endorsement Key (EK):** clave única de cada TPM con un certificado del fabricante: prueba «soy un TPM genuino». Es de descifrado, no de firma.
> 2. **Storage Root Key (SRK):** **envuelve** (*wraps*) las claves hijas, que se guardan cifradas fuera del chip. Así el TPM, que tiene muy poca memoria, puede proteger muchas claves.
> 3. **Attestation Key (AK):** clave de firma **restricted**: solo firma estructuras creadas por el propio TPM, como un *quote*. Por eso nadie puede hacerle firmar un mensaje inventado.
> 4. **Platform Configuration Registers (PCR):** 24 registros de hash por banco (SHA-1, SHA-256) que no se escriben, se **extienden**: `PCR = H(PCR_anterior || medida)`. Vuelven a cero solo al reiniciar.
> 5. Además: generador aleatorio y **anti-hammering** (bloqueo tras demasiados PIN fallidos).

![TPM 2.0 por dentro: EK, SRK, AK y PCR; la operación extend y el sealing de la clave de BitLocker ligado a PCR7 y PCR11](../shared/img/w08b-tpm-pcr-sealing.svg)

Cada PCR guarda la huella de una parte concreta del arranque. Este es el mapa que te conviene memorizar: **PCR0** contiene el código del firmware, **PCR2** las option ROMs (el firmware de tarjetas añadidas), **PCR4** el boot manager, **PCR7** la política de Secure Boot (su estado, PK, KEK, db y dbx) y **PCR 8-15** quedan para el SO (BitLocker usa **PCR11**).

**[[Sealing|sellado]]:** consiste en cifrar un secreto con una política del tipo «solo se descifra si estos PCR valen esto». BitLocker sella así su **Volume Master Key (VMK)**, en equipos UEFI con Secure Boot contra PCR7 y PCR11. Si cambia un PCR de la política (otro bootloader, Secure Boot desactivado, firmware nuevo si el perfil incluye PCR0), el TPM no hace el *unseal* y aparece la pantalla de **recovery key**. Es un comportamiento correcto: el TPM te avisa de que algo del arranque ya no es lo que era.

> [!WHY] ¿Por qué *extend* y no *write*?
> Si el software pudiera escribir un PCR, el malware pondría el valor «bueno» y listo. Con *extend*, el valor final depende de **todas** las medidas y de su **orden**: solo el software esperado produce el valor esperado, y lo que arranca después llega tarde, porque su medida ya quedó registrada.

> [!REAL] Ver los PCR y preparar una actualización de firmware
> ```bash Linux (tpm2-tools)
> tpm2_pcrread sha256:0,2,4,7
> sudo tpm2_eventlog /sys/kernel/security/tpm0/binary_bios_measurements
> ```
> ```powershell Windows
> Get-Tpm
> manage-bde -protectors -get C:
> Suspend-BitLocker -MountPoint "C:" -RebootCount 1   # antes de actualizar BIOS/UEFI
> ```

> [!EXAM] Cómo lo verás en inglés
> - *"**bind** a key to the device"*, *"**non-exportable** keys"*, *"**seal** the key to PCR values"*, *"the TPM **extends** a PCR"*.
> - *"After a BIOS update, users are prompted for the **BitLocker recovery key**"* → cambiaron los PCR sellados: suspender BitLocker antes de actualizar.
> - **Pista:** *"per-device"*, *"boot integrity"* → TPM; *"thousands of signatures per second for the enterprise"* → HSM.

> [!TRAP] Distractores típicos
> - «El TPM bloquea el arranque»: es pasivo; bloquea Secure Boot o la política que lee los PCR.
> - «El EK firma la attestation»: firma el **AK**; el EK prueba que el TPM es genuino.
> - «*TPM clear* es inofensivo»: destruye las claves que protege; sin recovery key custodiada, los datos se pierden.

### 1.2 HSM {#hsm}

Un TPM protege las claves de un equipo. Pero una autoridad de certificación que firma miles de certificados al día, o un banco que valida miles de PINs por segundo, necesita algo más grande, más rápido y certificado por un tercero. Si su clave privada estuviera en un servidor normal, bastaría con comprometer ese servidor para suplantar a toda la organización.

**La idea en una frase:** un **[[hardware security module|módulo de seguridad hardware]] (HSM)** es un dispositivo dedicado y certificado que genera, guarda y usa claves **dentro** de su frontera física: las aplicaciones le piden «firma esto», pero nunca reciben la clave.

> [!ANALOGY] La cámara acorazada con ventanilla
> Entregas el documento por la ventanilla y te lo devuelven sellado; nunca tocas el sello, y si alguien taladra la pared, la cámara lo destruye. *Dónde se rompe:* el cajero sella lo que pida quien tenga acceso a la ventanilla; si roban las credenciales de la aplicación, el HSM firmará para el atacante. De ahí los roles, el *quorum* y los logs.

Físicamente, un HSM es una tarjeta PCIe dentro de un servidor, un aparato de rack conectado a la red o un dispositivo USB, según la escala. Dentro lleva su propio procesador, su generador de números aleatorios y sensores que detectan una apertura.

> [!HOW] Cómo se opera
> 1. Las claves nacen dentro y son **non-exportable**; para backup o alta disponibilidad solo salen **envueltas** (cifradas con otra clave) hacia HSM del mismo dominio de seguridad.
> 2. Las aplicaciones lo usan por **PKCS#11** (una API estándar de claves en hardware), CNG/KSP (la capa equivalente de Windows) o KMIP (un protocolo para gestionar claves), separadas en **particiones**.
> 3. Roles separados (*security officer*, *crypto officer*, *crypto user*) y operaciones críticas con **M-of-N** (por ejemplo, 3 de 5 tarjetas de custodios): ninguna persona sola puede hacer lo más delicado.
> 4. Log de auditoría y cluster para no crear un punto único de fallo.

**Usos típicos:** Root CA e intermedias, **code signing**, pagos (HSM de pago bajo PCI), DNSSEC, claves maestras de TDE y el respaldo de los **KMS cloud** y *cloud HSM*.

**[[Key ceremony|ceremonia de claves]]:** la clave raíz se genera con guion escrito, roles (administrador, custodios M-of-N, testigos, auditor), sala controlada, equipo offline en bolsas *tamper-evident* numeradas, grabación y acta firmada; cada custodio guarda su tarjeta en una caja fuerte distinta. Todo ese teatro tiene un motivo: que nadie tenga que fiarse de la palabra de una sola persona.

Para saber cuánto se puede confiar en un HSM concreto existe una certificación. **FIPS 140-3** (sustituye a FIPS 140-2, alineada con ISO/IEC 19790) valida módulos criptográficos a través del **CMVP** (NIST y el Canadian Centre for Cyber Security):

![FIPS 140-3: los cuatro niveles; cada uno añade protección física y autenticación sobre el anterior](../shared/img/w08b-fips-140-3-levels.svg)

Si el enunciado te describe el entorno físico del módulo (una sala vigilada, una sucursal sin personal), esta tabla te dice qué nivel exigir: cada nivel suma protección física y una forma de autenticación más fuerte.

| Nivel | Protección física | Autenticación |
|---|---|---|
| 1 | Componentes de producción | No exigida |
| 2 | **Tamper-evident** | **Role-based** |
| 3 | Detecta la apertura y hace **zeroization** | **Identity-based** |
| 4 | Envolvente completa + protección ambiental | **Multi-factor** |

> [!WHY] ¿Por qué no un archivo con buena contraseña?
> Un archivo se copia y se ataca sin prisa, con todos los equipos que el atacante quiera. Una clave que nunca sale del HSM solo se usa **a través** de él, con control de acceso y log, y desaparece si lo abren.

> [!EXAM] Cómo lo verás en inglés
> - *"FIPS 140-3 **Level 3 validated** HSM"*, *"**M-of-N** control"*, *"**split knowledge** and **dual control**"*, *"conduct a **key ceremony**"*.
> - *"Highest protection for the root CA private key"* → **offline HSM** + ceremonia + M-of-N.
> - **Pista:** *"tamper-evident"* → Level 2; *"zeroize on tamper"* → Level 3; *"physically unprotected environment"* → Level 4.

> [!TRAP] Distractores típicos
> - «Cumple FIPS porque usa AES»: hace falta el **certificado** del módulo concreto, en su versión y en **modo aprobado**.
> - «Exporta la clave a un USB para el backup»: el backup sale **envuelto** hacia otro HSM del dominio.

> [!QUIZ] Un módulo en una sucursal sin vigilancia debe destruir sus claves ante cualquier penetración o ante voltajes y temperaturas extremos. ¿Qué nivel?
> **Level 4**. Level 3 hace *zeroization* al abrir cubiertas y puertas, pero no exige la envolvente completa ni la protección ambiental.

### 1.3 Virtual TPM (vTPM) {#vtpm}

En un centro de datos casi nadie ejecuta un sistema en un equipo físico propio: ejecuta máquinas virtuales (VM). Una VM no tiene placa base, así que tampoco tiene un chip TPM al que conectarse. Si quieres BitLocker o Measured Boot dentro de la VM, alguien tiene que ofrecerle uno.

**La idea en una frase:** un **vTPM** es un TPM 2.0 que el hipervisor emula para cada VM, de modo que el invitado tiene BitLocker, Measured Boot o attestation como si tuviera el chip.

> [!HOW] Cómo funciona y dónde está su raíz
> 1. El estado del vTPM (semillas y claves) vive en un archivo de la VM, **cifrado** con una clave de un *key provider* (en vSphere, un KMS o el Native Key Provider; en Hyper-V, las **shielded VMs** con el **Host Guardian Service**).
> 2. En la nube viene integrado: **Azure Trusted Launch**, **Google Shielded VM**, **AWS NitroTPM**.
> 3. Su raíz es el **hipervisor**: un administrador del host malicioso podría leerlo; si el proveedor no es de confianza, añade **confidential computing** (§2.2).

**Pista:** *"BitLocker and measured boot **inside the VMs**"* → vTPM. **Trampa:** clonar una plantilla con su vTPM duplica identidad y claves; cada VM necesita el suyo.

## 2. Security coprocessors {#coprocessors}

¿Y si el procesador principal es el que está comprometido? Un **security coprocessor** es un procesador aparte, aislado del CPU principal y del SO, dedicado a funciones de seguridad; si el SO cae, él sigue siendo de fiar. Ejemplos: el **Secure Enclave** de Apple (datos de Face ID y claves), los chips **Titan** de Google, **Microsoft Pluton**, el **AMD Platform Security Processor** y los *secure elements* de tarjetas y móviles (la pastilla de la tarjeta bancaria con chip es uno de ellos).

### 2.1 CPU security extensions {#cpu-extensions}

No todas las protecciones necesitan un chip extra: los procesadores modernos incorporan instrucciones y modos que añaden defensa por sí mismos. Esta tabla agrupa las que el examen menciona, con el ataque que cada familia frena (por ejemplo, **ROP** es el ataque que encadena trozos de código ya existente para saltarse la prohibición de ejecutar datos).

| Familia | Ejemplos | Qué protege |
|---|---|---|
| Aceleración criptográfica | **AES-NI** | Cifrado de disco y TLS sin penalizar rendimiento |
| Memoria y ejecución | **NX/XD**, **SMEP/SMAP**, **Intel CET** (shadow stack) | Ejecutar datos, saltos a código de usuario, ROP |
| Cifrado de memoria | **Intel TME**, **AMD SME** | Lectura física de la RAM (*cold boot*) |
| Aislamiento (TEE) | **Arm TrustZone**, **Intel SGX**, **AMD SEV-SNP**, **Intel TDX** | Código y datos frente al SO o el hipervisor |
| Root of trust dinámica | **Intel TXT** | Relanzar un entorno medido con el sistema en marcha |
| Aislamiento de E/S | **IOMMU** (VT-d, AMD-Vi) | Ataques DMA por PCIe o Thunderbolt |

### 2.2 Secure enclave y confidential computing {#secure-enclave}

Los datos se pueden cifrar en el disco (*at rest*) y por la red (*in transit*), pero para calcular con ellos hay que descifrarlos en la memoria RAM. Ahí, durante el cálculo, quedan expuestos al SO, al hipervisor y, en la nube, a los administradores del proveedor. Ese hueco es el de los **datos en uso**.

**La idea en una frase:** un **secure enclave** o **Trusted Execution Environment (TEE)** es una zona de ejecución aislada por hardware donde código y datos quedan protegidos (memoria cifrada) incluso frente al SO y el hipervisor; **confidential computing** es usarla para proteger los **datos en uso**.

> [!ANALOGY] La sala blindada dentro de la biblioteca
> El bibliotecario (el SO) controla el edificio y puede negarte la entrada, pero no ver qué lees en la sala blindada ni cambiar tus papeles; antes de que metas documentos valiosos, la sala enseña su certificado de fábrica (attestation). *Dónde se rompe:* el bibliotecario sí ve cuánto tiempo pasas dentro: los **side channels**, el talón de Aquiles de los TEE.

En la práctica, el propio procesador cifra con una clave interna la parte de la RAM que pertenece al enclave, así que quien lea los módulos de memoria, o el SO, solo ve datos cifrados. Veamos cómo se entrega un secreto a ese entorno sin fiarse de nadie.

> [!HOW] Cómo se protege un dato en uso
> 1. El hardware lanza el TEE, **mide** el código cargado y emite un **attestation report** firmado con una clave del fabricante del CPU.
> 2. El KMS (el servicio que custodia las claves) verifica el informe y **solo entonces** entrega la clave de los datos (*secure key release*).
> 3. El dato se descifra únicamente dentro de la memoria protegida.

> [!EXAM] Cómo lo verás en inglés
> - *"protect data **in use**"*, *"even from the cloud provider's administrators"*, *"**confidential VM**"*, *"hardware-based **TEE** with **attestation**"*.
> - *At rest* → cifrado de disco; *in transit* → TLS; *in use* → **confidential computing**.

> [!TRAP] Distractor típico
> «Ejecuta el cálculo confidencial en el TPM»: el TPM guarda claves y medidas; **no ejecuta tu código**.

## 3. Virtual hardware {#virtual-hardware}

En una VM todo es **virtual hardware** (vCPU, vNIC, discos, USB, UEFI virtual, vTPM). El detalle que importa es que cada dispositivo emulado es código del hipervisor expuesto al invitado: cuanto más hardware virtual hay, más código que un atacante dentro de la VM puede intentar explotar para salir de ella, lo que se llama **VM escape**. Por eso endurecer una VM empieza quitando piezas.

> [!STEPS] Endurecer el hardware virtual
> 1. Usa VM con UEFI (en Hyper-V, *Generation 2*) con **Secure Boot virtual** y **vTPM**, para que el invitado tenga la misma cadena de arranque que un equipo físico.
> 2. Quita lo que no se usa (CD/DVD, puertos serie, USB, sonido) y desactiva copiar/pegar con la consola, porque cada dispositivo es superficie de ataque y cada canal con el host es una vía de fuga.
> 3. El *passthrough* de un dispositivo físico da acceso **DMA** (acceso directo a la memoria): solo con **IOMMU** y justificación.
> 4. Protege el host (parches, Secure Boot, attestation) y cifra discos y snapshots, porque pueden contener memoria con claves.

**Pista:** *"reduce the **attack surface** the hypervisor exposes to guests"* → quitar hardware virtual innecesario.

## 4. Cifrado de disco: host-based encryption y SED {#disk-encryption}

Si alguien roba un portátil, puede sacar el disco y leerlo en otro equipo. Cifrar el disco es la defensa. La pregunta es quién hace el trabajo de cifrar: el procesador del equipo, con software del sistema operativo, o el propio disco con su controlador. Son las dos subsecciones que siguen.

### 4.1 Host-based encryption {#host-based-encryption}

En **host-based encryption** cifra el sistema operativo con el CPU: BitLocker, FileVault, LUKS. En BitLocker, los datos se cifran con la **FVEK** (*Full Volume Encryption Key*), protegida por la **VMK**, que a su vez protegen los **protectors**: TPM, **TPM + PIN** (*pre-boot authentication*), llave USB y una **recovery password** de 48 dígitos custodiada en AD DS o Entra ID **antes** de cifrar. Esta jerarquía de claves en capas permite cambiar un protector sin recifrar todo el disco.

```powershell BitLocker con PIN de arranque (requiere la GPO que lo permite)
manage-bde -protectors -add C: -TPMAndPIN
```

> [!WHY] ¿Por qué TPM + PIN en portátiles de riesgo?
> Con solo TPM, el equipo se desbloquea al encenderse y la clave queda en memoria, expuesta a ataques a la RAM, al bus del TPM discreto o por DMA. Con PIN, sin el usuario la clave nunca llega a memoria.

### 4.2 Self-encrypting drive (SED) {#sed}

El cifrado por software gasta CPU y depende de que el SO esté bien configurado. Los fabricantes de discos llegaron a una idea más sencilla: que el cifrado ocurra en el propio disco, en cada escritura y sin que nadie tenga que activarlo.

**La idea en una frase:** un **[[self-encrypting drive|disco autocifrado]] (SED)** cifra en su controlador **todo** lo que escribe, siempre, con una clave que nace y muere dentro del disco (estándares **TCG Opal** y **TCG Enterprise**).

> [!ANALOGY] La caja fuerte con cerradura integrada
> Con host-based, el cerrajero es tu SO; con un SED, la caja trae su cerradura y tú solo das la combinación. Para inutilizar todo el contenido basta con destruir el mecanismo interno. *Dónde se rompe:* te fías de la cerradura del fabricante y no puedes revisar su firmware.

> [!HOW] Claves, PBA y borrado
> 1. El disco genera una **DEK/MEK** (AES-256) que nunca sale del controlador, el chip del propio disco que gestiona lecturas y escrituras.
> 2. La DEK se guarda envuelta por una **KEK** derivada de la credencial; sin credencial configurada, el disco descifra para cualquiera: hay que **activar el bloqueo**.
> 3. Al encender, presenta una **shadow MBR** (un pequeño arranque falso guardado en el disco) con la **pre-boot authentication (PBA)**; con la credencial se desbloquea y arranca el SO real.
> 4. **Crypto erase:** un comando (sanitize criptográfico o *PSID revert*) destruye la DEK y genera otra: los datos son ruido en segundos. NIST SP 800-88 lo admite, con verificación.

![Self-encrypting drive: jerarquía de claves, pre-boot authentication y crypto erase](../shared/img/w08b-sed-crypto-erase.svg)

La consecuencia práctica del paso 4 es que dejas de sobrescribir terabytes durante horas: al destruir la única clave, lo que queda en las celdas es indescifrable.

> [!REAL] Crypto erase de un NVMe con nvme-cli
> ```bash
> nvme sanitize /dev/nvme0n1 --sanact=4    # 4 = Crypto Erase
> nvme sanitize-log /dev/nvme0n1           # progreso y resultado
> ```
> Antes: sin retención legal y con el disco inventariado. Después: verificar, certificado de sanitización e inventario. Un disco averiado va a destrucción física.

> [!EXAM] Cómo lo verás en inglés
> - *"perform a **cryptographic erase**"*, *"**sanitize** drives before **decommissioning**"*, *"enforce **pre-boot authentication**"*.
> - **Pista:** *"offload encryption from the CPU"* → SED; *"centrally managed"*, *"key escrow"*, *"mixed hardware"* → host-based; *"failed drive"* o *"top-secret data"* → destrucción física.

> [!TRAP] Distractores típicos
> - «Un formateo rápido basta»: solo reescribe metadatos.
> - «El SED protege el portátil suspendido»: en *sleep* sigue desbloqueado; hibernación o PBA al reanudar.

## 5. Secure Boot y Measured Boot {#boot-integrity}

Un **bootkit** es un malware que se instala en la cadena de arranque, antes de que el SO y el antivirus existan, de modo que nada de lo que carga después puede detectarlo. Hay dos respuestas complementarias: impedir que arranque lo que no esté firmado (Secure Boot) y dejar constancia de lo que arrancó (Measured Boot). Esta figura las contrasta.

![Secure Boot vs Measured Boot: uno verifica firmas y bloquea; el otro mide, extiende los PCR y deja evidencia para la remote attestation](../shared/img/w08b-secure-vs-measured-boot.svg)

### 5.1 Secure Boot {#secure-boot}

**La idea en una frase:** con **UEFI Secure Boot**, el firmware solo ejecuta componentes de arranque **firmados** por una autoridad de **db** y no revocados en **dbx**; si la firma falla, **no arranca**.

> [!ANALOGY] El portero con lista de invitados y lista negra
> Solo entra quien trae invitación de los organizadores (db) y no está en la lista negra (dbx); las listas solo las cambian el dueño (PK) o su gerente (KEK). *Dónde se rompe:* el portero no juzga conductas; un invitado legítimo con malas intenciones (un bootloader firmado pero vulnerable) entra hasta que lo añadan a dbx.

Esas listas son variables guardadas en la memoria no volátil del firmware UEFI, en la placa base, y el firmware las consulta cada vez que va a cargar un componente. Así se encadena la verificación.

> [!HOW] La cadena de firmas
> 1. Antes de UEFI, el hardware verifica el propio firmware (Intel Boot Guard, AMD Platform Secure Boot).
> 2. **Platform Key (PK)**, del OEM, autoriza cambios en la **KEK**; la **KEK** autoriza cambios en **db** y **dbx**.
> 3. **db** contiene las autoridades permitidas (la CA de Microsoft para Windows Boot Manager, la CA de UEFI que firma *shim* y option ROMs); **dbx**, lo revocado (bootloaders vulnerables como los afectados por BootHole o BlackLotus).
> 4. Cada etapa verifica la siguiente: Windows **Trusted Boot** carga primero el antimalware **ELAM**; en Linux, *shim* (un pequeño cargador firmado) verifica GRUB y el kernel con la clave de la distribución o con claves **MOK**.

> [!REAL] Comprobar el estado
> `mokutil --sb-state` (Linux) y `Confirm-SecureBootUEFI` (Windows). Mantén al día KEK, db y dbx: Microsoft está sustituyendo los certificados de Secure Boot de 2011, que caducan en 2026, por versiones de 2023.

> [!EXAM] Cómo lo verás en inglés
> *"prevent **unsigned** bootloaders from executing"*, *"**bootkit**"*, *"**revoke** a bootloader through the **dbx**"*. **Pista:** *"prevent"*, *"block"*, *"only signed"* → Secure Boot.

> [!TRAP] Distractor típico
> «Desactiva Secure Boot para instalar el driver del proveedor»: pide el driver firmado o inscribe su clave de forma controlada (MOK).

### 5.2 Measured Boot y remote attestation {#measured-boot}

Secure Boot tiene un límite: decide en el propio equipo y nadie fuera se entera. Una empresa que quiere dejar entrar a su red solo a portátiles sanos necesita algo más: que el portátil demuestre, ante un tercero, cómo arrancó. Y no puede bastar con que el portátil lo afirme, porque un equipo infectado mentiría.

**La idea en una frase:** con **Measured Boot** cada etapa **mide** la siguiente, **extiende** la medida en un PCR y la anota en el **TCG event log**; **no bloquea nada**: produce evidencia para un *unseal* o para una **[[remote attestation|atestación remota]]**.

> [!ANALOGY] La cámara de la entrada y el auditor
> Secure Boot es el portero; Measured Boot, la cámara de la puerta: graba quién entró y en qué orden, sin detener a nadie. La grabación solo sirve si un auditor la revisa: eso es la attestation. *Dónde se rompe:* una grabación se puede borrar; un PCR no, y el TPM firma el resumen.

El event log es un archivo que el firmware y el SO van rellenando en memoria con una línea por medida (qué componente, qué hash). Se puede falsear por sí solo, pero los PCR no, y esa diferencia es lo que permite comprobarlo en el siguiente proceso.

> [!HOW] Remote attestation paso a paso
> 1. El **verifier** (servicio de attestation, NAC, MDM) envía un **nonce**, un número aleatorio de un solo uso.
> 2. El TPM genera un **quote**: PCR seleccionados + nonce, firmados con el **AK**; el equipo adjunta el event log.
> 3. El verifier valida la firma y la cadena del AK, comprueba el nonce (sin *replay*) y **reproduce** el log: si sus eventos dan los mismos PCR, el log es auténtico.
> 4. Compara con los **golden values** (firmware aprobado, Secure Boot activo) y decide: acceso, acceso limitado o cuarentena.

> [!WHY] ¿Por qué combinar los dos?
> Secure Boot **previene** lo no firmado o revocado; Measured Boot con attestation **demuestra** lo que de verdad arrancó, incluido lo firmado pero indebido (Secure Boot desactivado, firmware antiguo). Alimenta decisiones de NAC y *conditional access* (en Intune, la *device health attestation*).

> [!EXAM] Cómo lo verás en inglés
> - *"provide **evidence** of boot integrity"*, *"**attest** device health before granting access"*, *"compare against a **known-good baseline**"*, *"the **nonce** prevents **replay**"*.
> - **Pista:** *"verify"*, *"report"*, *"prove"* → Measured Boot + attestation; *"prevent"*, *"block"* → Secure Boot.

> [!TRAP] Distractores típicos
> - «Measured Boot impide que arranque el bootkit»: lo registra; impedir es tarea de Secure Boot.
> - «Si la attestation falla tras un parche, el TPM está averiado»: casi siempre cambió una medida legítima; verifica y **actualiza la baseline**.

> [!QUIZ] Tras desplegar una BIOS firmada, 40 portátiles fallan la attestation por PCR0 con PCR7 intacto. ¿Qué haces?
> Comprobar en el event log que versión y hash coinciden con la actualización aprobada y **actualizar los golden values** de PCR0. Un cambio inexplicado en PCR7 (Secure Boot desactivado, otra autoridad) sería motivo para aislar e investigar.

## 6. Self-healing hardware {#self-healing}

Imagina un servidor en un centro de datos remoto cuyo firmware se corrompe, por un fallo de actualización o por un atacante. El SO no arranca, reinstalarlo no sirve (el firmware está en un chip, no en el disco) y el técnico más cercano está a cuatro horas. Los equipos modernos intentan evitar esa visita.

**La idea en una frase:** **self-healing hardware** detecta por sí mismo que su firmware (o un componente) está corrupto o ha fallado y **se recupera solo** a un estado conocido y bueno. NIST lo ordena en **SP 800-193 (Platform Firmware Resiliency)**: **protect**, **detect**, **recover**.

> [!HOW] Cómo se cura un firmware
> 1. Un RoT de hardware guarda una **golden image** del firmware en memoria aislada.
> 2. En cada arranque verifica la firma del firmware activo; si no cuadra, lo **restaura**, registra el evento y avisa (BMC, SIEM). El **BMC** es el pequeño controlador de gestión remota de los servidores.
> 3. La copia solo cambia con actualizaciones **firmadas** y **anti-rollback** (rechaza versiones anteriores aunque estén firmadas, para que nadie reinstale una versión vulnerable).

Ejemplos: la recuperación automática de BIOS de portátiles empresariales (HP Sure Start) y los *silicon RoT* de los controladores de servidores; en sentido amplio, también la memoria **ECC** (que corrige errores de bits) y los componentes redundantes.

**Pista:** *"**automatically recover** from firmware corruption without technician intervention"* → self-healing. **Trampa:** reinstalar el SO no arregla un firmware corrupto.

## 7. Tamper detection and countermeasures {#tamper}

Hasta aquí protegimos claves y arranque contra software. Pero hay atacantes que tienen el equipo en la mano: abren la carcasa, sueldan un cable, cambian un chip. Contra ellos ninguna firma ayuda. La defensa se plantea en tres escalones, cada uno más exigente.

**La idea en una frase:** frente a quien tiene el equipo en la mano hay tres escalones: que se **note** (*tamper-evident*), que **cueste** (*tamper-resistant*) y que el dispositivo **reaccione** (*tamper-responsive*), normalmente con **[[zeroization|borrado activo de claves]]**.

> [!ANALOGY] Mermelada, caja fuerte y maletín de tinta
> El botón de la tapa de la mermelada delata la apertura (evident); la caja fuerte exige herramientas y tiempo (resistant); el maletín de fondos mancha los billetes si lo fuerzan (responsive). *Dónde se rompe:* el precinto solo sirve si alguien lo **inspecciona**.

La tabla siguiente te sirve para decidir qué nivel de protección encaja con cada escenario y qué te cuesta mantenerlo.

| Nivel | Ejemplos | Requiere |
|---|---|---|
| **Tamper-evident** | Sellos numerados, pintura en tornillos, bolsas de seguridad, registro de *chassis intrusion* | Inspección periódica y control de series |
| **Tamper-resistant** | Carcasas robustas, resina (*potting*), tornillos de seguridad | Diseño y certificación |
| **Tamper-responsive** | Interruptores, sensores de luz, temperatura y voltaje, mallas → **zeroization** y alerta | Batería y plan de recuperación de claves |

**Countermeasures:** inspección al recibir equipos (sellos contra albarán), **platform certificates** del fabricante, alertas de apertura del chasis al SIEM, terminales de pago certificados (PCI PTS) y cadena de custodia.

> [!EXAM] Cómo lo verás en inglés
> *"tamper-**evident** seals"*, *"a tamper-**responsive** module **zeroizes** its keys"*, *"**chassis intrusion** alert"*. **Pista:** *"detect after the fact"* → evident; *"destroy keys automatically"* → responsive. **Trampa:** *tamper-proof* no existe.

## 8. Threat-actor TTPs de hardware y su control {#hw-ttps}

El temario nombra siete amenazas de hardware. Desde el lado defensivo basta con reconocer cada una y saber qué la previene y qué la detecta. La tabla es tu chuleta para los escenarios: busca la amenaza del enunciado y lee de izquierda a derecha el control preventivo y el detectivo.

| Amenaza | En una frase | Previene | Detecta |
|---|---|---|---|
| **Firmware tampering** | Modificar el firmware (equipo, disco, NIC, BMC) para persistir bajo el SO | Firmware **firmado** verificado por un RoT, **anti-rollback** | **Measured boot** + attestation, escáneres de integridad, self-healing |
| **Shimming** | Lámina en la ranura de chip de un lector que intercepta la comunicación | Terminales certificados, sellos | **Inspección física** periódica, analítica de fraude |
| **USB-based attacks** | Dispositivos que emulan un teclado, medios con malware, cargadores maliciosos | **Device control** (allowlist por VID/PID/serie), bloquear almacenamiento, AutoRun desactivado, bloqueadores de puerto | Evento 6416 de Windows en el SIEM, EDR, estaciones de escaneo de medios |
| **BIOS/UEFI** | Bootkits y cambios no autorizados de firmware o configuración | **Secure Boot**, contraseña de BIOS, sin arranque externo, actualizaciones firmadas | Measured boot (PCR0, PCR7) |
| **Memory** | Leer la RAM: *cold boot*, DMA por Thunderbolt, *RAM scraping* | **Cifrado de memoria**, **IOMMU** + Kernel DMA Protection, TPM + PIN, hibernar | EDR con escaneo de memoria |
| **EMI** | Interferencia que corrompe señales o facilita captar emanaciones | **Blindaje**, cables apantallados, distancia, TEMPEST en entornos clasificados | Tasas de error, monitorización del espectro |
| **EMP** | Pulso de alta energía que destruye la electrónica de un área | Instalaciones **blindadas**, supresores, repuestos en contenedores Faraday | Sin aviso útil: **redundancia geográfica** |

> [!EXAM] Cómo lo verás en inglés
> *"a found USB drive **emulated a keyboard**"* → **device control** + bloqueo de HID nuevos; *"**DMA attack** through Thunderbolt"* → **Kernel DMA Protection/IOMMU**; *"switches next to arc welders show errors"* → **EMI shielding**; *"operate after a high-altitude **EMP**"* → instalación endurecida + sitio alternativo lejano.

## 9. Operational technology (OT): cuando el proceso manda {#ot}

Cuando una cuenta de correo se compromete, se pierden datos. Cuando se compromete el sistema que dosifica el cloro en una planta de agua, se envenena a una ciudad. Esa diferencia de consecuencias es la que obliga a pensar la seguridad de otra manera.

La **operational technology (OT)** vigila y **controla procesos físicos**: bombear agua, dosificar químicos, abrir un interruptor. Su fallo no es una fuga de datos sino una avería, una explosión o un apagón. Guía de referencia: **NIST SP 800-82 Rev. 3**.

Esta tabla compara cómo se trabaja en IT y en OT. Si en un escenario te piden elegir entre «parchear ya» y «esperar a la parada», la fila de parches decide.

| Rasgo | IT | OT |
|---|---|---|
| Prioridad | Confidencialidad, integridad, disponibilidad | **Safety**, disponibilidad, integridad, confidencialidad |
| Vida útil | 3-5 años | 15-30 años |
| Parches | Mensuales, automáticos | En **paradas planificadas**, validados por el fabricante |
| Pruebas | Escaneo activo | Un escaneo puede colgar un PLC: **monitoreo pasivo** |

### 9.1 Componentes: ICS, SCADA, DCS, PLC, RTU, HMI, historian y SIS {#ot-components}

Antes de proteger una planta hay que saber de qué piezas se compone. Todas son equipos reales: armarios metálicos con controladores, pantallas táctiles y cableado hasta los sensores. La analogía de la orquesta ordena quién hace qué.

> [!ANALOGY] La orquesta
> Sensores y actuadores son los músicos; el **PLC**, el jefe de sección que marca el compás cada pocos milisegundos; la **HMI**, el atril desde el que el operador ve y ordena; la **historian** graba el concierto; y el **SIS** es el bombero de guardia que desaloja si hay fuego. *Dónde se rompe:* en una orquesta nadie cambia la partitura a distancia; en una planta, quien llega al PLC sí.

La tabla describe cada componente con la razón por la que lo vas a ver en preguntas de seguridad. Si tienes que priorizar qué aislar primero, la columna de la derecha te lo indica.

| Componente | Qué hace | Por qué importa |
|---|---|---|
| **ICS** | Término paraguas de los sistemas de control industrial | Incluye SCADA, DCS y sistemas con PLC |
| **SCADA** | Supervisa activos **dispersos** (agua, oleoductos, red eléctrica) por WAN o radio | Enlaces remotos, protocolos sin autenticación |
| **DCS** | Control de procesos dentro de **una** planta | Ecosistema de un fabricante, cambios muy controlados |
| **PLC** | Ejecuta la lógica en un **ciclo de escaneo**: leer entradas, ejecutar, escribir salidas | Quien cambia su lógica cambia el proceso; selector físico RUN/PROG |
| **RTU** | Unidad remota que recoge telemetría y ejecuta órdenes | Sitios sin personal |
| **HMI** | Pantallas del operador | A menudo Windows antiguo certificado |
| **Engineering workstation** | Programa los PLC | El activo más valioso para un atacante |
| **Historian** | Base de datos de series temporales del proceso | Se replica hacia IT: frontera clave |
| **SIS** | Sistema **independiente** que lleva el proceso a estado seguro (IEC 61511) | Fue objetivo de TRITON: aislarlo y vigilar sus conexiones |

### 9.2 HVAC/environmental {#hvac}

La climatización parece un asunto de edificios, pero en un centro de datos o en un quirófano es parte del proceso crítico. Los **building automation systems (BAS)** controlan climatización (**HVAC**), presión de quirófanos o temperatura y humedad de centros de datos, con protocolos como **BACnet**, a menudo gestionados por un tercero con acceso remoto (la puerta de entrada de la brecha de Target en 2013). Controles: **segmentar** el BAS, acceso del proveedor por jump host con MFA y alarmas ambientales (temperatura, humedad, agua) monitorizadas.

## 10. Modelo Purdue y la DMZ industrial {#purdue}

Durante décadas las redes industriales estuvieron aisladas. Luego la empresa quiso ver la producción en tiempo real desde la oficina, y alguien tendió un cable. Una sola ruta entre la red corporativa y los PLC basta para que el ransomware de un correo llegue a la planta. El modelo Purdue da el orden para evitarlo.

**La idea en una frase:** el **Purdue model** (derivado de PERA e ISA-95) ordena la red en **niveles**, del proceso físico (0) a la empresa (5), e intercala una **industrial DMZ (IDMZ, Level 3.5)** donde terminan todos los flujos entre IT y OT.

![Purdue model con IDMZ: niveles 0 a 5, firewalls a ambos lados de la DMZ y flujos permitidos y prohibidos](../shared/img/w08b-purdue-idmz.svg)

En la parte baja (Levels 0 y 1) están los sensores, actuadores y PLC; en el Level 2 las HMI y el control de área; en el 3 las operaciones de la planta (historian, servidores de producción); y arriba, la red de empresa. De esa disposición salen las reglas.

> [!HOW] Las reglas que se derivan
> 1. **Nada atraviesa de un salto:** cada conexión de IT **termina** en un servidor de la DMZ.
> 2. Lo que IT necesita de OT se **replica** en la DMZ: la historian empuja sus datos a un **historian mirror**.
> 3. Lo que OT necesita de fuera (parches, firmas AV) se **deposita** en la DMZ y se recoge desde dentro.
> 4. Acceso remoto solo por un **[[jump host|servidor de salto]]** en la DMZ con MFA y grabación.
> 5. **Firewalls a ambos lados** y, en flujos críticos, **unidirectional gateways** (§12).

> [!WHY] ¿Por qué una DMZ y no un solo firewall?
> Con un único firewall, cada regla abierta es un camino directo de la oficina al PLC. La DMZ obliga a comprometer otro sistema vigilado y permite aislar OT (**modo isla**) sin parar la planta.

> [!EXAM] Cómo lo verás en inglés
> *"Where should the historian that analysts query be placed?"* → réplica en la **IDMZ**; PLC → Level 1; HMI → Level 2; sensores → Level 0. *"**broker** all IT/OT traffic"*, *"no **direct** communication between enterprise and control networks"*.

> [!TRAP] Distractor típico
> «Abre una regla para que la red corporativa consulte la historian de planta»: replica a la DMZ. Y Purdue es un **modelo de referencia**, no un control: los controles son los firewalls y gateways que lo implementan.

## 11. ISA/IEC 62443: zones and conduits {#iec-62443}

Purdue dice dónde va cada cosa, pero no cuánta seguridad necesita cada parte ni cómo demostrarla. Para eso existe la serie ISA/IEC 62443, un estándar pensado para quien diseña, fabrica y opera sistemas industriales.

**La idea en una frase:** la serie **ISA/IEC 62443** (seguridad de sistemas de automatización y control industrial, IACS) agrupa los activos en **zones** con requisitos comunes, convierte cada canal entre zonas en un **conduit** controlado y asigna a cada uno un **security level (SL)** objetivo.

![ISA/IEC 62443: zones and conduits con unidirectional gateway y security levels](../shared/img/w08b-zones-conduits.svg)

> [!HOW] Cómo se aplica
> 1. Evaluación de riesgos del sistema (62443-3-2): activos y consecuencia física de su compromiso.
> 2. **Zones** por función y criticidad; **conduits** con su control (firewall con DPI, gateway unidireccional, VPN).
> 3. **SL-T** (el nivel objetivo) por zona: SL1 (violación casual), SL2 (intencional con medios simples), SL3 (sofisticada, con conocimientos de ICS), SL4 (recursos de estado-nación).
> 4. Si el **SL-C** (la capacidad real) de los componentes no llega (62443-3-3, 4-2), el conduit compensa la diferencia.

Otras partes: **2-1** (programa del propietario), **2-4** (proveedores de servicio), **4-1** (desarrollo seguro). Los siete *foundational requirements* van de identificación y autenticación a disponibilidad de recursos, pasando por **restricted data flow**.

> [!EXAM] Cómo lo verás en inglés
> *"group assets with common security requirements into **zones**"*, *"all inter-zone traffic must pass through a **conduit**"*, *"**target security level**"*.

## 12. Por qué en OT mandan safety y availability {#ot-safety}

**Safety** es que el proceso no dañe a personas ni al entorno; **availability**, que no se pare (un reactor detenido puede tardar semanas en volver). De ahí salen unas reglas de trabajo que en IT te parecerían raras.

> [!STEPS] Cuatro reglas prácticas
> 1. **Parcheo planificado:** prueba en una réplica, **visto bueno del fabricante** e instalación en paradas planificadas; mientras, *virtual patching* (una regla en la red que bloquea el ataque sin tocar el equipo), *allowlisting* y segmentación.
> 2. **Monitoreo pasivo:** un escaneo activo puede colgar un PLC, porque muchos controladores antiguos se bloquean con tráfico inesperado. El tráfico se copia por **SPAN o TAP** a un IDS industrial que entiende los protocolos e inventaría lo que ve.
> 3. **[[Unidirectional gateway|pasarela unidireccional]] (data diode):** si un flujo solo debe salir (historian, logs), un enlace físico de un solo sentido garantiza que nada entre, aunque alguien configure mal un firewall.
> 4. **No estorbar a la seguridad física:** sin *account lockout* en las HMI (un operador bloqueado en una emergencia es un riesgo), IPS en modo detección en los lazos de control y paradas de emergencia sin contraseña; se compensa con seguridad física de la sala y monitoreo.

> [!REAL] Alertar de escrituras Modbus que no vienen de la EWS
> ```text Suricata (habilita el parser modbus y define las variables)
> alert modbus !$OT_EWS any -> $PLC_NET 502 (msg:"OT Modbus write from non-engineering host"; modbus: access write; classtype:policy-violation; sid:4100001; rev:1;)
> ```

> [!WHY] Cuando safety y security chocan
> Gana **safety**: la puerta de evacuación se abre en un incendio (*fail-safe*) aunque seguridad la preferiría cerrada (*fail-secure*). El arquitecto busca el control que protege sin crear riesgo físico.

> [!EXAM] Cómo lo verás en inglés
> - *"**passive** monitoring"*, *"**network TAP**"*, *"patch during a **scheduled outage** after **vendor validation**"*.
> - *"Active scanning caused a PLC to **fault**"* → monitoreo pasivo; *"historian data must reach IT with **no possibility of inbound** traffic"* → unidirectional gateway.

> [!TRAP] Distractores típicos
> - «Un firewall de solo salida equivale a un data diode»: el firewall es configurable; el diodo es físicamente incapaz de transmitir hacia dentro.
> - «Air gap y listo»: los air gaps reales son raros (portátiles de ingeniería, USB de proveedores); sigue haciendo falta control de medios.

### 12.1 Acceso remoto seguro para proveedores {#ot-remote-access}

El fabricante de una turbina necesita diagnosticarla a las tres de la madrugada y no vive en la planta. Dejarle una VPN directa a la red de control es exactamente lo que no hay que hacer. El patrón correcto, en orden:
1. **Solicitud y aprobación** del cambio (activo, alcance, ventana).
2. **Cuenta nominal + MFA** en el jump host de la IDMZ; nunca una VPN directa a OT ni software de control remoto en la HMI.
3. Acceso **just-in-time** al activo concreto: la regla del conduit solo se abre en la ventana.
4. Sesión **supervisada y grabada**, que un operador puede cortar.
5. Al cerrar: cuenta deshabilitada, reglas cerradas y revisión de los cambios (lógica del PLC frente a la copia de referencia).

## 13. Protocolos industriales heredados y controles compensatorios {#ot-protocols}

Los protocolos industriales se diseñaron cuando la red de la planta era un cable propio, sin conexión al exterior, y se daba por hecho que todo el que hablaba era de confianza. Nacieron en redes aisladas: en su forma clásica casi ninguno autentica ni cifra, así que quien llega a la red puede **escribir** valores del proceso.

Esta tabla te ayuda a reconocer el protocolo por su puerto y a saber qué seguridad lleva de serie, que casi siempre es poca.

| Protocolo | Uso | Puerto | Seguridad nativa |
|---|---|---|---|
| **Modbus/TCP** | PLC y sensores | TCP 502 | Ninguna (existe Modbus/TCP Security sobre TLS, poco desplegada) |
| **DNP3** | Utilities | TCP 20000 | Ninguna; **DNP3 Secure Authentication** autentica, no cifra |
| **BACnet/IP** | Edificios y HVAC | UDP 47808 | Mínima (BACnet/SC añade TLS) |
| **EtherNet/IP (CIP)** | Fabricación | TCP 44818 | Ninguna en su forma clásica (CIP Security) |
| **OPC UA** | Integración moderna | TCP 4840 | Firma y cifrado con X.509: la opción segura |

Como no puedes cambiar el protocolo ni el PLC, compensas desde fuera. Los **[[Compensating control|control compensatorio]]s**, por orden: **segmentación**; **conduits con firewall industrial** que entienda el protocolo (DPI) y solo permita lo necesario (lecturas desde la historian, escrituras solo desde la EWS en ventana); **allowlist** de maestros; **IDS industrial** que alerte de escrituras, descargas de lógica o un maestro nuevo; **IPsec** en enlaces WAN hacia sitios remotos; y controles físicos (selector del PLC en RUN).

**Pista:** *"the protocol **lacks authentication**"* + *"cannot be upgraded"* → segmentación + DPI + monitoreo, no «activa TLS en el PLC».

## 14. IoT, SoC, embedded systems y wireless/RF {#iot-embedded}

### 14.1 IoT {#iot}

En el **Internet of Things (IoT)** hay dispositivos con sensores o actuadores conectados a la red y a la nube: cámaras, cerraduras, sensores de edificio, equipos médicos. El problema es que se fabrican barato y salen al mercado sin pensar en seguridad. Los fallos típicos son las **credenciales por defecto** (la botnet Mirai se construyó con ellas), el firmware sin actualizaciones y los servicios innecesarios. Controles: inventario y **perfilado por NAC**, **segmento propio** que solo hable con su controlador y su nube (*egress allowlist*), credenciales únicas, identidad por certificado (802.1X/EAP-TLS), **OTA firmadas** (actualizaciones por el aire, con firma) y requisitos de compra (soporte garantizado, SBOM, líneas base como **ETSI EN 303 645** o **NIST IR 8259**).

### 14.2 System-on-chip (SoC) {#soc}

Un **System-on-chip (SoC)** reúne CPU, radios y bloques de seguridad en un solo chip: boot ROM, aceleradores criptográficos, TEE y **eFuses** (pequeños fusibles que se queman una sola vez) para claves y contadores anti-rollback. El **boot ROM** es la RoT y no se puede parchear; dependes del fabricante del SoC para el firmware, y **JTAG/UART** (los puertos de depuración) deben quedar deshabilitados en producción.

### 14.3 Embedded systems {#embedded}

Los **embedded systems** son ordenadores de función fija dentro de otro equipo (bombas de infusión, ECU, impresoras, PLC), con RTOS (un sistema operativo de tiempo real mínimo), poca CPU, sin agente EDR posible y vida larga. La seguridad se diseña **dentro** (secure boot, firmware firmado, servicios mínimos) y se compensa **fuera** (red, monitoreo).

### 14.4 Wireless technologies / RF {#wireless-rf}

Allí donde no llega un cable se usa radio: Wi-Fi, Bluetooth, Zigbee, LoRaWAN, celular (LTE-M, 5G privado), WirelessHART y radios licenciadas de telemetría SCADA. Amenazas: **jamming** (ataca la disponibilidad), escucha, *replay* y dispositivos falsos. Controles: cifrado y autenticación mutua en el enlace (WPA3-Enterprise, claves de sesión AES-128 en LoRaWAN), **WIDS** y monitorización del espectro, APN privado para los módems de las RTU y nunca depender **solo** de la radio para una función de safety.

> [!EXAM] Cómo lo verás en inglés
> - *"devices with **hard-coded credentials**"* → segmento aislado + compensar; *"devices may only talk to the vendor cloud"* → **egress allowlist**.
> - *"only authentic firmware on the SoC and no **downgrades**"* → secure boot con claves en eFuses + **anti-rollback**.
> - *"telemetry is lost when the radio is **jammed**"* → monitorización RF + **ruta alternativa**.

## 15. Consideraciones de seguridad y privacidad {#ot-considerations}

Esta es la lista de ocho consideraciones que el temario agrupa para OT e IoT. La tabla explica cada una y el control típico, y sirve para contestar preguntas del estilo «¿qué falta en este diseño?».

| Consideración | Qué significa | Control típico |
|---|---|---|
| **Segmentation** | Zonas y conduits; IoT y OT fuera de la red general | IDMZ, VLAN + ACL, gateways unidireccionales |
| **Monitoring** | Ver sin tocar; el tráfico OT es determinista y las anomalías destacan | TAP + IDS industrial, logs al SIEM por la DMZ |
| **Aggregation** | El conjunto de miles de lecturas es más sensible que cada una, y quien agrega (gateway, historian) manda sobre muchos | Clasificar el agregado, reducir granularidad, endurecer el agregador |
| **Hardening** | Quitar lo que sobra en equipos que cambian poco | Servicios mínimos, sin credenciales por defecto, **application allowlisting**, USB bloqueado |
| **Data analytics** | Telemetría para mantenimiento predictivo y detección de anomalías | Salida controlada (broker, diodo), integridad, privacidad |
| **Environmental** | Calor, polvo, humedad, sitios remotos sin personal | Equipos *rugged*, sensores de apertura, SAI, alarmas ambientales |
| **Regulatory** | Normas sectoriales | NERC CIP (electricidad), NIS2 (UE), FDA (dispositivos médicos), HIPAA, PCI DSS |
| **Safety** | No dañar personas ni entorno | SIS independiente (IEC 61508/61511), análisis de riesgos con ciberseguridad |

> [!EXAM] Cómo lo verás en inglés
> *"individually, meter readings are low risk, but **aggregated** they reveal when homes are occupied"* → tratar el conjunto como más sensible, reducir granularidad y seudonimizar antes del análisis.

## 16. Retos por industria {#industries}

Cada sector arrastra su propio problema de fondo. Esta tabla relaciona la industria que menciona el enunciado con su reto característico y con la respuesta que el examen espera.

| Industria | Reto característico | Respuesta esperada |
|---|---|---|
| **Utilities** | SCADA extenso, subestaciones sin personal, estados nación (apagones de Ucrania de 2015 y 2016), PLC de agua expuestos a Internet | IDMZ y data diodes, seguridad física, DNP3 SA, cero exposición a Internet, **NERC CIP** |
| **Transportation** | Activos móviles, señales sin autenticar (ADS-B, AIS), dependencia de GNSS, bus CAN | Gateways entre redes del vehículo, OTA firmadas, tiempo de varias fuentes, UNECE R155 |
| **Healthcare** | Dispositivos médicos certificados que no se pueden modificar, 24/7, HIPAA | Inventario, segmentación por tipo y NAC, **MDS2** y SBOM del fabricante |
| **Manufacturing** | Producción *just-in-time*, recetas y propiedad intelectual, ransomware de IT que para OT | Segmentación que permita **modo isla**, copias de lógica y recetas, IEC 62443 |
| **Financial** | Cajeros con SO antiguo sin vigilancia, terminales de pago (*shimming*), HSM de pago | Allowlisting y cifrado en cajeros, sensores de manipulación, PCI DSS, DORA |
| **Government/defense** | Redes clasificadas, sistemas de décadas, piezas falsificadas, emanaciones | **Cross-domain solutions**, control de medios, TEMPEST, NIST SP 800-171 y CMMC |

## 17. Sistemas legacy y especializados: características {#legacy}

Una planta no puede apagar su sistema de control porque el fabricante dejó de dar soporte, y un marcapasos no se actualiza como un móvil. Los sistemas legacy y especializados comparten cuatro rasgos. Esta tabla los define con un ejemplo y la respuesta con la que se gestionan.

| Característica | Ejemplo | Respuesta |
|---|---|---|
| **Unable to secure** | Sin autenticación, contraseña grabada, no admite agente o cambiarlo anula la certificación | Aceptar el riesgo formalmente y **compensar**: zona propia, jump host, monitoreo |
| **Obsolescence** | El hardware ya no se fabrica, faltan repuestos y conocimientos | Repuestos en almacén, virtualizar servidores (P2V de la HMI), hoja de ruta de sustitución |
| **Unsupported software** | SO o aplicación sin parches (EOL) | ESU si existe, *virtual patching*, **allowlisting**, aislar, plan de migración |
| **Highly constrained compute** | Sensores de batería con pocos KB de RAM | **Lightweight cryptography** (NIST eligió **Ascon**), ECC en vez de RSA, CoAP con DTLS u OSCORE, seguridad en un **gateway** |

> [!ANALOGY] El coche clásico
> Un coche de 1975 no admite airbags (*unable to secure*), sus piezas ya no se fabrican (*obsolescence*), nadie le da servicio (*unsupported*) y su centralita no ejecuta nada moderno (*constrained*). No lo modernizas: rutas controladas, conductor experto y plan de sustitución. *Dónde se rompe:* el coche se queda en el garaje; el legacy de una planta no se puede apagar.

> [!HOW] El marco de decisión que espera el examen
> 1. **Inventariar** dueño, función y por qué no se actualiza, porque no puedes proteger lo que no sabes que existe.
> 2. **Evaluar el riesgo** por su consecuencia física y de negocio.
> 3. **Aislar** (zona propia, conduit mínimo, sin Internet) y **compensar** (allowlisting, virtual patching, MFA en el salto).
> 4. **Monitorizar** de forma pasiva.
> 5. **Planificar la retirada** y registrar la **excepción** con fecha de revisión y aprobación del dueño del riesgo.

> [!EXAM] Cómo lo verás en inglés
> - *"the vendor no longer provides patches"*, *"an **end-of-life** OS must remain in production"*, *"implement **compensating controls**"*.
> - *"battery-powered sensors with **limited processing power**"* → **[[lightweight cryptography|criptografía ligera]]** o ECC, no RSA-4096.

> [!TRAP] Distractores típicos
> - «Instala un EDR en la HMI legacy»: suele prohibirlo el fabricante o no existe para ese SO; allowlisting y red.
> - «Sustituye hoy todos los PLC»: correcto a largo plazo, irreal como respuesta inmediata.

> [!QUIZ] Una HMI con Windows sin soporte debe seguir dos años en producción. ¿Qué tres controles priorizas?
> **Aislarla** en su zona con un conduit mínimo, **application allowlisting** y **monitoreo pasivo** con alertas; además, USB bloqueado, acceso remoto solo por jump host y la excepción documentada con su plan de sustitución.

## 18. Comparativas y decisiones {#decisiones}

Para cerrar, dos tablas de repaso. La primera compara las cuatro tecnologías que más se confunden (TPM, HSM, vTPM y TEE) por ámbito, función y raíz de confianza.

| | TPM | HSM | vTPM | Secure enclave / TEE |
|---|---|---|---|---|
| Ámbito | Un equipo | Toda la organización | Una VM | Un proceso o VM |
| Qué hace | Claves del equipo, medidas, attestation | Claves de alto valor a gran escala | TPM para el invitado | Ejecuta código sobre datos protegidos |
| Raíz | Chip o firmware del CPU | Hardware FIPS 140-3 | Hipervisor | El propio CPU |

La segunda tabla traduce frases típicas del enunciado en la respuesta que se espera.

| Si el escenario dice… | Elige… |
|---|---|
| Clave de Root CA o de firma de código | **HSM** FIPS 140-3 L3 + ceremonia + M-of-N |
| Impedir un bootloader no firmado / demostrar lo que arrancó | **Secure Boot** / **Measured Boot + attestation** |
| BitLocker pide recovery tras actualizar firmware | **Suspender BitLocker** antes de actualizar |
| Borrar miles de discos rápido | **Crypto erase** + verificación + certificado |
| Firmware corrupto que se recupera solo | **Self-healing** (NIST SP 800-193) |
| USB que se hace pasar por teclado | **Device control** + bloqueo de HID nuevos |
| Historian para negocio sin vía de entrada | **Mirror en la IDMZ** vía **unidirectional gateway** |
| Un escaneo activo colgó un PLC | **Monitoreo pasivo** (TAP + IDS industrial) |
| Protocolo sin autenticación que no se puede cambiar | **Segmentación + DPI + monitoreo** |
| Proveedor que necesita entrar a la planta | **Jump host + MFA + JIT + grabación** |
| SO sin soporte que debe seguir | **Aislar + allowlisting + plan de retirada** |

## Resumen en inglés (Read it like the exam) {#resumen-en}

A **root of trust** is the hardware-anchored starting point from which everything else is verified. A **TPM** binds keys to one device: the **EK** proves the TPM is genuine, the **SRK** wraps child keys, the **AK** signs **quotes**, and **PCRs** can only be **extended**, so **sealed** keys are released only when the boot state matches. An **HSM** generates and uses **non-exportable** keys for the enterprise and is validated under **FIPS 140-3**; root keys are created in a witnessed **key ceremony** under **M-of-N** control. A **vTPM** gives VMs TPM functions, and **secure enclaves** enable **confidential computing** for **data in use**.

**Secure Boot** prevents unsigned or revoked boot components from running; **measured boot** records what actually ran, and **remote attestation** turns that evidence into an access decision. **SEDs** encrypt inside the drive and allow an instant **crypto erase**. **Self-healing hardware** restores known-good firmware, and **tamper-evident**, **tamper-resistant** and **tamper-responsive** designs counter physical attacks.

In **OT**, **safety** and **availability** come first. Segment with the **Purdue model** and an **industrial DMZ**, apply **zones and conduits**, monitor **passively**, patch during **planned outages**, and use **unidirectional gateways** for outbound-only data. Legacy protocols such as **Modbus** lack authentication, so rely on **compensating controls**. Systems that are **unable to secure**, **obsolete**, **unsupported** or **highly constrained** need isolation, allowlisting, **lightweight cryptography** and a retirement plan.

## Glosario de la semana {#glosario}

:::glossary w08b

## Cobertura de objetivos {#cobertura}

| Sub-tema oficial (EN) | Dónde se explica |
|---|---|
| 3.4 Roots of trust: TPM, HSM, vTPM | [§1](#roots-of-trust), [§1.1](#tpm), [§1.2](#hsm), [§1.3](#vtpm) |
| 3.4 Security coprocessors: CPU security extensions, Secure enclave | [§2](#coprocessors), [§2.1](#cpu-extensions), [§2.2](#secure-enclave) |
| 3.4 Virtual hardware | [§3](#virtual-hardware) |
| 3.4 Host-based encryption | [§4.1](#host-based-encryption) |
| 3.4 Self-encrypting drive (SED) | [§4.2](#sed) |
| 3.4 Secure Boot | [§5.1](#secure-boot) |
| 3.4 Measured boot | [§5.2](#measured-boot) |
| 3.4 Self-healing hardware | [§6](#self-healing) |
| 3.4 Tamper detection and countermeasures | [§7](#tamper) |
| 3.4 Threat-actor TTPs: Firmware tampering, Shimming, USB-based attacks, BIOS/UEFI, Memory, EMI, EMP | [§8](#hw-ttps) |
| 3.5 Operational technology (OT): SCADA, ICS | [§9](#ot), [§9.1](#ot-components), [§10](#purdue), [§11](#iec-62443), [§12](#ot-safety), [§13](#ot-protocols) |
| 3.5 OT: HVAC/environmental | [§9.2](#hvac) |
| 3.5 Internet of Things (IoT) | [§14.1](#iot) |
| 3.5 System-on-chip (SoC) | [§14.2](#soc) |
| 3.5 Embedded systems | [§14.3](#embedded) |
| 3.5 Wireless technologies/radio frequency (RF) | [§14.4](#wireless-rf) |
| 3.5 Security and privacy considerations: Segmentation, Monitoring, Aggregation, Hardening, Data analytics, Environmental, Regulatory, Safety | [§15](#ot-considerations) |
| 3.5 Industry-specific challenges: Utilities, Transportation, Healthcare, Manufacturing, Financial, Government/defense | [§16](#industries) |
| 3.5 Characteristics of specialized/legacy systems: Unable to secure, Obsolescence, Unsupported software, Highly constrained compute | [§17](#legacy) |

## Practica {#practica}

- [Preguntas interactivas de 3.4 (hardware security)](../evaluaciones/practica.html?obj=3.4) · [Preguntas de 3.5 (specialized and legacy systems)](../evaluaciones/practica.html?obj=3.5)
- Labs: [Lab 12 — Securing a water treatment plant](../labs/lab-12-ot-ics/index.html) · [Lab 18 — Trust the platform](../labs/lab-18-hardware-root-of-trust/index.html)
- Base: [Dónde viven las claves (Semana 01)](../semana-01-fundamentos/teoria-cripto-pki.md#donde-viven-las-claves) · [Plan de la semana](README.md)
