# Security+ exprés: fundamentos de seguridad para SecurityX (Security+ express)

> [!KEY] Qué cubre este módulo
> Un repaso **rápido** (lectura de 60-90 min) del núcleo de **Security+ SY0-801** que SecurityX da por sabido: conceptos y tipos de control, change management, amenazas, malware, ataques, mitigaciones, arquitectura básica, IAM, operaciones y gobierno del riesgo. Solo lo que vas a reutilizar en SecurityX, con el inglés con el que lo preguntan.
>
> **Para quién es:** si el diagnóstico de nivelación te dio **menos del 70 %** en este bloque, o si tu Security+ quedó lejos. Si sacaste 70 % o más, usa el módulo solo como mapa ("Dónde lo usarás en SecurityX", al final).
>
> **Importante:** este módulo **no sustituye** a Security+. No te prepara para ese examen ni lo pretende: omite a propósito lo que SecurityX no necesita (ver la tabla de cobertura). El enfoque es **defensivo**: de cada ataque verás qué busca el atacante, qué indicador deja y qué control lo frena, nunca cómo ejecutarlo.

:::toc

## 1. Conceptos y controles: CIA, AAA y la matriz de controles {#sp-conceptos}

**La idea en una frase:** toda decisión de seguridad protege **Confidentiality, Integrity y Availability** (la tríada **CIA**) mediante controles que se clasifican por *qué son* (categoría) y por *qué hacen* (tipo).

La **CIA triad** es el vocabulario base. **Confidentiality** (*confidencialidad*): solo ve los datos quien debe. **Integrity** (*integridad*): los datos no cambian sin autorización. **Availability** (*disponibilidad*): los sistemas están cuando se necesitan. Ransomware ataca disponibilidad (y a menudo confidencialidad por doble extorsión); un cambio no autorizado en una base de datos ataca integridad. A la tríada se añade **non-repudiation** (*no repudio*): que el autor de una acción no pueda negarla después. Lo da una firma digital o un log protegido contra manipulación, no un simple hash.

**AAA** son tres preguntas en orden. **Authentication**: ¿quién eres? **Authorization**: ¿qué puedes hacer? **Accounting** (o *auditing*): ¿qué hiciste? Un fallo clásico es mezclarlas: tener login (authentication) no significa que cada usuario deba ver todo (authorization).

### Categorías y tipos de control

Un control se describe con dos ejes. La **categoría** dice de qué naturaleza es: **technical** (hardware, software, código), **managerial** (gestión: políticas, evaluaciones de riesgo), **operational** (lo ejecutan personas en su rutina: formación, revisión de logs) y **physical** (puertas, cámaras, vallas). El **tipo** dice qué función cumple: **preventive** (evita el incidente), **deterrent** (disuade), **detective** (lo detecta mientras o después de ocurrir), **corrective** (limita el daño y restaura), **compensating** (sustituye a un control que no se puede aplicar) y **directive** (ordena qué hacer, como una policy).

![Matriz de categorías y tipos de control con ejemplos. Un mismo control se describe con una categoría y un tipo; el examen pregunta por uno u otro.](../shared/img/p-sec-controles.svg)

> [!ANALOGY] La casa
> Una cerradura es un control **physical preventive**. El cartel "Protegido por alarma" es **physical deterrent**. La alarma que suena es **detective**. La reparación de la puerta forzada es **corrective** (restaura). Si la puerta antigua no admite cerradura buena y pones un vigilante, el vigilante es **compensating**. *Dónde se rompe:* en la vida real casi todo se mezcla; en el examen, el escenario suele dar una pista que fuerza un solo tipo.

> [!EXAM] Cómo lo verás
> - *"Which of the following control types is a security camera?"* → **detective** (y **physical**). Si el enunciado dice *"discourage"* o *"visible"*, piensa **deterrent**.
> - *"The legacy system cannot be patched, so the team adds additional monitoring"* → **compensating control**.
> - *"A policy that requires..."* → **directive** (y **managerial**).
> - Colocaciones: *implement a control*, *a control gap*, *map controls to a framework*.
> - **Pista:** "*cannot implement the original control*" → compensating.

### Gap analysis y deception

Un **gap analysis** compara el estado actual con un estado objetivo (un framework, una norma, una política) y lista las **diferencias** que hay que cerrar. Es la herramienta típica para empezar a alinearse con ISO 27001, NIST CSF o un requisito regulatorio.

La **deception** (*engaño defensivo*) coloca señuelos que nadie legítimo debería tocar. Un **honeypot** es un sistema señuelo; una **honeynet**, una red de ellos; un **honeyfile** o **honeytoken** es un dato falso (un archivo, una credencial, un registro) cuyo uso dispara una alerta. Su valor: **muy pocos falsos positivos por diseño**, porque quien los toca normalmente no tenía motivo. Son controles **detective** que además dan inteligencia sobre el atacante.

> [!REAL] En SecurityX
> La matriz de controles y el gap analysis reaparecen en **[Semana 02 (GRC)](../semana-02-grc/teoria.md)**, donde se eligen controles según riesgo y marco normativo. La deception y los honeytokens se retoman en **[Semana 12](../semana-12-ops-hunting-ir/teoria.md)** (threat hunting) y la CIA se aplica a todo el diseño de las semanas 04 a 06.

> [!QUIZ] Un servidor SCADA antiguo no admite MFA. El equipo lo aísla y revisa cada acceso manualmente. ¿Qué tipo de control es la revisión manual?
> **Compensating**: sustituye a un control (MFA) que no puede aplicarse. Si además genera registros de revisión, también tiene función detective. Pero la clave del escenario es "no se puede aplicar el control original".

## 2. Change management: por qué un cambio es un control de seguridad {#sp-cambio}

**La idea en una frase:** el **change management** (*gestión de cambios*) asegura que cada modificación de producción esté pedida, evaluada, aprobada, probada, reversible y documentada, porque un cambio descontrolado es una de las principales causas de caídas y brechas.

Piensa en cuántos incidentes empiezan con "alguien abrió un puerto para probar". El proceso busca que ese tipo de acción pase por un filtro. Los pasos habituales:

1. **Request** (*petición*): se describe qué se cambia y por qué.
2. **Impact analysis** (*análisis de impacto*): qué sistemas, usuarios y dependencias se afectan; qué riesgo introduce el cambio, incluido el riesgo de seguridad.
3. **Approval**: un **CAB** (*change advisory board*) o el responsable autorizado aprueba. Los cambios **emergency** siguen una vía acelerada pero se revisan después.
4. **Test**: se prueba en un entorno no productivo.
5. **Backout plan** (*plan de reversa*): cómo deshacer el cambio si sale mal. Sin backout plan no se aprueba.
6. **Maintenance window** (*ventana de mantenimiento*): se ejecuta en el horario pactado para minimizar impacto.
7. **Documentation y actualización de la configuración**: se actualizan diagramas, **CMDB** e inventario, y se registra quién hizo qué y cuándo.

El orden es orientativo: los **resultados de la prueba** y el **backout plan** se presentan **antes** de la aprobación, para que quien aprueba los revise.

| Elemento | Qué evita |
|---|---|
| Aprobación formal | Cambios no autorizados (shadow changes) |
| Impact analysis | Efectos colaterales y brechas por dependencias |
| Backout plan | Caídas prolongadas por un cambio fallido |
| Maintenance window | Interrupciones en horas críticas |
| Documentación | Pérdida de conocimiento y *configuration drift* |

> [!EXAM] Cómo lo verás
> - *"Before implementing the firewall rule change in production, which of the following should the team FIRST do?"* → **impact analysis** y aprobación, antes de ejecutar.
> - *"...in case the update causes an outage"* → **backout plan / rollback**.
> - *Pistas:* "*scheduled*", "*minimal disruption*" → **maintenance window**. "*Unauthorized change*" → falló el change management.
> - Un **emergency change** no se salta la documentación: se documenta después.

> [!TRAP] Trampa frecuente
> "Parchear inmediatamente en producción porque es crítico" suele ser incorrecto si no hay prueba ni backout plan. La respuesta preferida: **probar y aprobar por la vía de cambio de emergencia**, no saltarse el proceso.

> [!REAL] En SecurityX
> La gestión de cambios sostiene el hardening y la configuración segura de la **[Semana 07 (endpoints)](../semana-07-eng-iam/teoria.md)**, la automatización y *infrastructure as code* de la Semana 09 y la gobernanza de la **[Semana 02](../semana-02-grc/teoria.md)**. En operaciones, un cambio sin registro dificulta el análisis forense.

> [!QUIZ] ¿Por qué un backout plan es parte de la seguridad y no solo de la operación?
> Porque la **availability** es parte de la tríada CIA, y un cambio fallido sin reversa puede dejar un servicio caído o inseguro (por ejemplo, un firewall abierto). El plan permite volver a un estado conocido y seguro.

## 3. Criptografía: recordatorio en un párrafo {#sp-cripto}

**La idea en una frase:** cada herramienta criptográfica da una propiedad distinta, y elegir mal es el error más común.

Resumen mínimo: el **hash** (SHA-256) da **integrity** y no usa clave; el **cifrado simétrico** (AES) da **confidentiality** con una clave compartida y es rápido; el **cifrado asimétrico** (RSA, curvas elípticas) resuelve el reparto de claves con un par público/privado; en la práctica TLS usa un esquema **híbrido** (asimétrico para acordar, simétrico para el volumen); la **firma digital** da integridad, autenticidad y **non-repudiation** porque se firma con la clave privada; y **PKI** y los certificados ligan una clave pública a una identidad mediante una **CA**. Las contraseñas se almacenan con **salted hash** y algoritmos lentos (bcrypt, Argon2, PBKDF2), nunca cifradas con AES ni solo codificadas en Base64. Los detalles (cómo funciona el handshake, la revocación, la cadena de confianza) están en **[Criptografía y PKI desde cero](../semana-01-fundamentos/teoria-cripto-pki.md)**.

> [!EXAM] Cómo lo verás
> *"Ensure the file was not altered"* → hash o firma. *"Cannot deny"* → digital signature. *"Data at rest"* → AES. Si dudas, vuelve al módulo de la semana 01.

> [!REAL] En SecurityX
> La criptografía avanzada (modos de cifrado, algoritmos post-cuánticos, gestión de claves, HSM) está en **[Semana 10](../semana-10-eng-crypto/teoria.md)**, y PKI empresarial en la **[Semana 05](../semana-05-arch-access/teoria.md)**.

> [!QUIZ] ¿Qué dos propiedades da una firma digital que un hash simple no da?
> **Authenticity** (origen) y **non-repudiation**, porque solo el titular de la clave privada pudo producir la firma. Un hash lo puede calcular cualquiera.

## 4. Amenazas: actores, vectores, supply chain e ingeniería social {#sp-amenazas}

**La idea en una frase:** una amenaza es **alguien con motivo y capacidad** que aprovecha **una vía de entrada**; tú reduces la superficie de ataque y vigilas las vías más usadas.

### Threat actors

| Actor | Motivación típica | Recursos | Nota |
|---|---|---|---|
| **Nation-state** (estado-nación) | Espionaje, sabotaje, geopolítica | Muy altos, persistentes | Típica **APT** (*advanced persistent threat*) |
| **Organized crime** (crimen organizado) | Dinero (ransomware, fraude) | Altos, estructura de negocio | Ransomware-as-a-service |
| **Hacktivist** | Ideología, visibilidad | Variables | Defacement, DDoS |
| **Insider threat** | Venganza, dinero o error | Acceso legítimo | Puede ser malicioso o **negligente** |
| **Unskilled attacker** (*script kiddie*) | Curiosidad, fama | Bajos, herramientas ajenas | Alto volumen, bajo nivel |
| **Shadow IT** | No es malicioso: comodidad | Servicios no autorizados | Datos fuera del control de TI |

El **insider** es especialmente difícil porque ya tiene acceso: se frena con **least privilege**, separación de funciones y monitoreo del comportamiento. **Shadow IT** crea riesgo sin atacante: un empleado sube datos a un servicio personal y pierde el control de la organización.

### Vectores y superficie de ataque

La **attack surface** (*superficie de ataque*) es la suma de todos los puntos por los que se podría entrar; un **threat vector** es la vía concreta. Vectores típicos: **email**, **mensajería**, **servicios expuestos** a Internet, **credenciales débiles o reutilizadas**, **software sin parchear**, **medios extraíbles**, **redes inalámbricas**, **acceso de terceros** y **supply chain**. Reducir la superficie significa cerrar lo que no se necesita: puertos, cuentas, servicios y software innecesario.

### Supply chain

Un ataque de **supply chain** (*cadena de suministro*) compromete a un proveedor (software, hardware, servicio gestionado) para llegar a sus clientes. El atacante busca **confianza heredada**: tus sistemas confían en la actualización del proveedor. Indicadores: actualizaciones con comportamiento inesperado, proveedores con acceso remoto anómalo. Controles: **vendor assessment**, cláusulas contractuales, verificación de firmas y hashes, **SBOM** (*software bill of materials*), segmentación del acceso de terceros y monitoreo.

### Ingeniería social

La **social engineering** explota la psicología humana (urgencia, autoridad, miedo, curiosidad) más que fallos técnicos.

| Técnica | Qué busca el atacante en una frase | Defensa principal |
|---|---|---|
| **Phishing** (email) | Que hagas clic o entregues credenciales | Filtrado de correo, **MFA** resistente a phishing, formación |
| **Spear phishing** | Phishing dirigido a una persona concreta | Awareness específico, verificación fuera de banda |
| **Vishing** (voz) | Obtener datos por teléfono suplantando a alguien | Verificar por canal conocido, no dar códigos |
| **Smishing** (SMS) | Que pulses un enlace desde el móvil | Concienciación, filtrado de SMS |
| **BEC** (*business email compromise*) | Pagos o datos usando una cuenta o identidad de ejecutivo | Doble aprobación de pagos, verificación por otro canal, **DMARC** |
| **Pretexting** | Una historia creíble para obtener acceso o información | Procedimientos de verificación de identidad |
| **Watering hole** | Comprometer un sitio que visita tu colectivo objetivo | Navegador actualizado, filtrado web, **EDR** |
| **Typosquatting** | Dominios casi iguales al legítimo | Bloqueo de dominios, concienciación |

El mejor control contra ingeniería social es una **cultura de verificación**: cualquier petición urgente de dinero, credenciales o excepciones se confirma por un canal independiente.

![Cadena amenaza, vulnerabilidad, riesgo, control. Un actor sin una debilidad que explotar no produce riesgo; el control reduce probabilidad o impacto.](../shared/img/p-sec-riesgo.svg)

> [!EXAM] Cómo lo verás
> - *"A threat actor with significant resources and a long-term goal of stealing intellectual property"* → **nation-state / APT**.
> - *"An employee installs an unapproved cloud storage app"* → **shadow IT**.
> - *"The CFO receives an email, apparently from the CEO, requesting an urgent wire transfer"* → **BEC**.
> - *"An attacker compromised a vendor's update"* → **supply chain attack**.
> - **Pista de motivación:** "*financial gain*" → organized crime; "*political cause*" → hacktivist; "*grievance*" → insider.

> [!TRAP] Trampa frecuente
> Contra phishing, "más antivirus" no es la mejor respuesta. Piensa en **capas**: filtrado de email, MFA, formación y un procedimiento para reportar. Y recuerda que un insider puede ser **no malicioso**.

> [!REAL] En SecurityX
> El modelado de amenazas, los actores y el riesgo de supply chain se profundizan en **[Semana 03 (amenazas e IA)](../semana-03-grc-threat/teoria.md)**; la gestión de terceros, en la **[Semana 02](../semana-02-grc/teoria.md)**.

> [!QUIZ] Un contratista con acceso legítimo copia datos de clientes antes de irse a la competencia. ¿Qué tipo de actor es y qué control habría limitado más el daño?
> **Insider threat** (malicioso). Habría ayudado **least privilege** y **data loss prevention** con monitoreo de actividad inusual y el cierre inmediato de accesos al fin del contrato.

## 5. Malware: familias, indicadores y controles {#sp-malware}

**La idea en una frase:** **malware** es software hostil; lo que cambia entre familias es *cómo llega, cómo se propaga y qué quiere*, y eso determina el indicador y el control.

| Familia | Qué hace (conceptual) | Indicadores típicos | Controles que ayudan |
|---|---|---|---|
| **Virus** | Se adjunta a archivos y se activa cuando el usuario los ejecuta | Archivos modificados, comportamiento extraño | Antimalware, no ejecutar adjuntos desconocidos |
| **Worm** | Se propaga solo por red sin intervención humana | Tráfico de red anómalo, saturación | Parcheo, segmentación, IPS |
| **Trojan** | Se hace pasar por software legítimo | Software no solicitado, conexiones salientes | Allow listing, descargas solo de fuentes confiables |
| **Ransomware** | Cifra datos y exige un pago; a menudo roba antes | Archivos con extensiones nuevas, nota de rescate, cifrado masivo | **Backups offline/inmutables**, segmentación, EDR, parches, MFA |
| **Rootkit** | Oculta su presencia a nivel profundo (kernel, firmware) | Procesos ocultos, discrepancias entre herramientas | Secure/**measured boot**, integridad, reinstalar desde fuente limpia |
| **Spyware** | Recopila información del usuario sin que lo sepa | Tráfico saliente inusual, lentitud | EDR, filtrado de salida |
| **Keylogger** | Registra lo que se teclea para robar credenciales | Procesos o drivers desconocidos | **MFA**, EDR, gestores de contraseñas |
| **Logic bomb** | Código dormido que se activa con una condición (fecha, evento) | Cambios no autorizados en código; acción súbita | Revisión de código, separación de funciones, FIM |
| **Fileless** | Vive en memoria y abusa de herramientas legítimas del sistema | Poca huella en disco; uso anómalo de scripting/administración | **EDR/behavioral detection**, restringir scripting, logging |
| **Botnet / RAT** | Control remoto de equipos infectados | Conexiones periódicas a un destino externo (beaconing) | Filtrado DNS/egress, EDR |

Dos ideas que aclaran los exámenes: (1) lo que distingue **virus** y **worm** es que el worm no necesita que alguien haga algo; (2) el **fileless** hace que el antivirus basado en firmas falle, por eso el examen empuja hacia **detección por comportamiento (EDR)**. Contra ransomware, la última línea de defensa son los **backups** que el atacante no puede alcanzar (offline, inmutables, probados): sin ellos las opciones se reducen mucho.

> [!EXAM] Cómo lo verás
> - *"Spreads across the network without user interaction"* → **worm**.
> - *"Appears legitimate but performs hidden actions"* → **trojan**.
> - *"A script that deletes data when a particular employee is removed from payroll"* → **logic bomb**.
> - *"No files on disk; PowerShell running from memory"* → **fileless**; la defensa MEJOR es EDR con análisis de comportamiento.
> - *"Files encrypted, ransom note"* → **ransomware**; piensa **contain, isolate, restore from backup**.
> - Colocaciones: *the malware beacons out*, *persistence*, *lateral movement*, *quarantine the host*.

> [!TRAP] Trampa frecuente
> "Pagar el rescate" casi nunca es la mejor respuesta; y "reinstalar el antivirus" no basta si hay un **rootkit**. Ante un rootkit, el examen espera **rebuild from a known-good image**.

> [!REAL] En SecurityX
> Detección y respuesta (EDR/XDR) y hardening se ven en la **[Semana 07](../semana-07-eng-iam/teoria.md)**; el análisis de indicadores y el hunting, en **[Semana 12](../semana-12-ops-hunting-ir/teoria.md)**.

> [!QUIZ] Un analista ve un equipo con CPU alta, ningún archivo sospechoso y un proceso legítimo de administración conectando a Internet. ¿Qué familia sospecha y qué control lo habría detectado mejor?
> **Fileless malware** (abuso de herramientas legítimas). Un **EDR con detección de comportamiento** y logging de scripting, no el antivirus por firmas.

## 6. Ataques: qué busca el atacante, qué indicador deja, qué control lo frena {#sp-ataques}

**La idea en una frase:** cada categoría de ataque tiene un objetivo reconocible y un rastro; si los conoces, eliges el control correcto sin memorizar listas.

| Categoría | Ataque | Qué busca el atacante | Indicador | Control principal |
|---|---|---|---|---|
| **Red** | **DDoS** | Agotar la disponibilidad | Pico de tráfico, servicio lento | Servicio anti-DDoS, CDN, rate limiting |
| **Red** | **On-path** (antes MITM) | Interceptar o alterar comunicaciones | Certificados inesperados, ARP anómalo | TLS con validación, **DAI**, 802.1X |
| **Red** | **DNS poisoning / spoofing** | Redirigir al usuario a un sitio falso | Resoluciones inesperadas | **DNSSEC**, DNS filtrado |
| **Red** | **Rogue AP / evil twin** | Atraer clientes a una wifi falsa | SSID duplicado | WPA3-Enterprise, detección de rogue AP |
| **Aplicación** | **SQL injection** | Que la base de datos ejecute datos como comandos | Errores SQL, consultas extrañas | **Parameterized queries**, validación, WAF |
| **Aplicación** | **XSS** | Ejecutar script en el navegador de la víctima | Scripts inesperados en la salida | **Output encoding**, CSP |
| **Aplicación** | **CSRF** | Que el navegador de la víctima haga una acción sin su intención | Peticiones sin origen legítimo | Tokens anti-CSRF, SameSite |
| **Aplicación** | **Buffer overflow / memoria** | Corromper memoria para ejecutar código | Caídas, comportamiento errático | Validación, ASLR/DEP, lenguajes seguros |
| **Aplicación** | **Privilege escalation** | Obtener más permisos | Cambios de rol, procesos como SYSTEM | Least privilege, parches |
| **Contraseñas** | **Brute force / password spraying** | Adivinar credenciales | Muchos fallos de login, intentos con una sola contraseña en muchas cuentas | **MFA**, bloqueo/limitación, contraseñas largas |
| **Contraseñas** | **Credential stuffing** | Reutilizar credenciales filtradas | Muchos logins fallidos con pares usuario/contraseña distintos, a menudo repartidos entre muchas IP | MFA, no reutilizar contraseñas, detección de bots |
| **Contraseñas** | **Pass-the-hash** | Reutilizar un hash robado sin conocer la contraseña | Logins laterales anómalos | Credential Guard, segmentación, PAM |
| **Criptográficos** | **Downgrade** | Forzar un protocolo débil | Negociaciones con versiones antiguas | Deshabilitar protocolos obsoletos, HSTS |
| **Criptográficos** | **Colisión / fuerza bruta de hash** | Romper o suplantar integridad | Hashes MD5/SHA-1 en uso | SHA-256 o superior; salt y key stretching para contraseñas |
| **Físicos** | **Tailgating / piggybacking** | Entrar siguiendo a alguien autorizado | Accesos sin registro | **Access vestibule**, badges, formación |
| **Físicos** | **Dispositivo malicioso (USB)** | Introducir malware por un puerto | Dispositivo desconocido conectado | Bloquear puertos, control de dispositivos |
| **Físicos** | **Skimming / cloning** | Copiar datos de tarjetas o credenciales físicas | Lectores manipulados | Inspección, tarjetas con chip, MFA |

> [!EXAM] Cómo lo verás
> - *"Many failed logins from one source across hundreds of accounts, each with the same password"* → **password spraying** (no brute force clásico).
> - *"Unexpected `<script>` rendered from user input"* → **XSS** → output encoding.
> - *"Input such as `' OR 1=1`"* → **SQL injection** → parameterized queries.
> - *"Someone follows an employee through a door"* → **tailgating** → access vestibule.
> - Regla de oro: el **control correcto ataca la causa**, no el síntoma: SQL injection se frena en el código, no con "más firewall".

> [!TRAP] Trampa frecuente
> Confundir **spraying** (una contraseña, muchas cuentas) con **brute force** (muchas contraseñas, una cuenta), y **XSS** (ejecuta script en el navegador de la víctima) con **CSRF** (usa la sesión del usuario para actuar). El **WAF** ayuda, pero no sustituye la corrección en el código.

> [!REAL] En SecurityX
> Estos ataques reaparecen como **indicadores** en logs y alertas (**[Semana 11](../semana-11-ops-siem/teoria.md)**), como requisitos de diseño seguro de aplicaciones (**[Semana 07](../semana-07-eng-iam/teoria.md)** y **[Semana 09](../semana-09-eng-automation/teoria.md)**) y como casos de MFA/credenciales en la **[Semana 05](../semana-05-arch-access/teoria.md)**.

> [!QUIZ] El equipo detecta miles de intentos de login fallidos, cada uno con una contraseña distinta, contra una sola cuenta de administrador. ¿Qué es y qué control añade más valor?
> **Brute force** contra una cuenta. **MFA** más límite de intentos y alertas; una contraseña larga también ayuda, pero MFA neutraliza el éxito del adivinado.

## 7. Mitigaciones: el kit estándar de endurecimiento {#sp-mitigaciones}

**La idea en una frase:** casi todo incidente se previene o se contiene con un conjunto reducido de controles aplicados con disciplina.

| Mitigación | Qué hace | Por qué funciona |
|---|---|---|
| **Segmentation** | Divide la red en zonas con reglas entre ellas | Limita el **lateral movement** y el radio de explosión |
| **Hardening** | Desactiva servicios, puertos y cuentas innecesarios y aplica una baseline (CIS Benchmarks) | Reduce la superficie de ataque |
| **Patching** | Corrige vulnerabilidades conocidas | La mayoría de brechas explotan fallos ya publicados |
| **Least privilege** | Cada identidad tiene solo lo necesario | Limita el daño de una cuenta comprometida o un insider |
| **Allow listing** (*application allow list*) | Solo se ejecuta lo aprobado | Frena malware desconocido y shadow IT |
| **Encryption** | Protege datos en reposo y en tránsito | Un robo de datos sin la clave es menos grave |
| **Monitoring** | Logs, alertas, EDR y SIEM | Reduce el tiempo de detección (*dwell time*) |
| **Decommissioning** | Retirada segura de activos: borrado verificado, inventario, revocar accesos | Evita que equipos y datos olvidados sean la puerta de entrada |

Dos matices que preguntan. El **patching** exige prioridad según el riesgo: un sistema expuesto a Internet con explotación activa va antes que uno interno aislado; si no se puede parchear, se aplica un **compensating control** (segmentar, virtual patching con IPS/WAF, aislar). En **decommissioning** hay que **sanitizar** los medios (borrado seguro, destrucción física o *cryptographic erase*) y registrar el proceso, no solo "formatear".

> [!EXAM] Cómo lo verás
> - *"Reduce the attack surface"* → hardening, desactivar servicios.
> - *"Limit lateral movement"* → **segmentation / microsegmentation**.
> - *"Only approved software can run"* → **allow list** (no *deny list*, que bloquea solo lo conocido).
> - *"The system cannot be patched because of a vendor dependency"* → compensating control.
> - *"A retired server still held customer data"* → falló **decommissioning/sanitization**.

> [!TRAP] Trampa frecuente
> Una **deny list** (blocklist) parece segura, pero solo bloquea lo que ya conoces. Para la mayor protección, el examen prefiere **allow list**. Y "borrar los archivos" no es sanitización.

> [!REAL] En SecurityX
> Hardening y endpoints, en la **[Semana 07](../semana-07-eng-iam/teoria.md)**; segmentación y zero trust, en las **[Semanas 04](../semana-04-arch-resilient/teoria.md)** y **[06](../semana-06-arch-cloud-zt/teoria.md)**; ciclo de vida de datos y activos, en **[Semana 02](../semana-02-grc/teoria.md)**.

> [!QUIZ] Un ransomware se propagó de una oficina a los servidores de producción. ¿Qué mitigación de esta lista habría limitado más el avance?
> **Segmentation** entre las oficinas y producción (con reglas estrictas), complementada por least privilege y parcheo. Limita el movimiento lateral.

## 8. Arquitectura: modelos, zonas, protección de datos y resiliencia {#sp-arquitectura}

**La idea en una frase:** diseñar es elegir dónde viven los sistemas y los datos, cómo se separan, cómo se protegen y cómo se recuperan.

### Modelos y trade-offs

| Modelo | Ventaja | Riesgo o límite |
|---|---|---|
| **On-premises** | Control total, incluida la ubicación de los datos | Costo de capital, capacidad fija, tú lo mantienes todo |
| **Cloud** (IaaS/PaaS/SaaS) | Elasticidad, rapidez, menos mantenimiento | **Shared responsibility model**: el cliente sigue siendo responsable de datos, identidades y configuración |
| **Hybrid** | Combina ambos, migración gradual | Complejidad, identidades y redes en varios sitios |
| **IoT / OT / ICS** | Control de procesos físicos y sensores | Equipos antiguos, difíciles de parchear, **safety** y disponibilidad por encima de la confidencialidad |

En la nube, el proveedor protege la infraestructura (*security **of** the cloud*); tú proteges lo que pones dentro (*security **in** the cloud*). En **OT**, la prioridad habitual se invierte: primero seguridad física y disponibilidad, por lo que se segmenta y se compensa en vez de parchear a ciegas.

### Zonas y segmentación

Una **DMZ** (*screened subnet*) aloja servicios expuestos entre Internet y la red interna, de forma que un servidor web comprometido no da acceso directo a la LAN. Otras zonas típicas: **internal**, **guest**, **management/out-of-band**, **OT**. Entre zonas se aplican **firewalls** con **default deny**. Complementos: **VLANs**, **ACLs**, **jump host** (*bastion*) para administración y **microsegmentation** en entornos virtualizados.

### Protección de datos

Los tres **estados**: **at rest** (almacenado: cifrado de disco/BD), **in transit** (en movimiento: TLS, VPN) e **in use** (en memoria o procesándose: más difícil, relacionado con *confidential computing*). La **data classification** (por ejemplo public, internal, confidential, restricted) decide qué controles se aplican. **DLP** (*data loss prevention*): inspecciona y bloquea la salida de datos sensibles según políticas (email, USB, nube). Otras técnicas: **masking**, **tokenization**, **obfuscation**.

### Resiliencia

**High availability (HA)**: redundancia para que un fallo no pare el servicio (clústeres, balanceadores, doble alimentación). **Backups**: copias con la regla **3-2-1** (tres copias, dos medios distintos, una fuera de sitio), idealmente con una copia **offline o inmutable**, y siempre **probadas con una restauración**. **RTO** (*recovery time objective*): cuánto tiempo puedes estar caído. **RPO** (*recovery point objective*): cuántos datos puedes permitirte perder, medido en tiempo. Un RPO de 1 hora exige copias o replicación al menos cada hora.

> [!EXAM] Cómo lo verás
> - *"The company must maintain no more than 15 minutes of data loss"* → **RPO = 15 min**.
> - *"Service must be restored within 4 hours"* → **RTO = 4 h**.
> - *"Prevent sensitive data from being emailed outside"* → **DLP**.
> - *"Customer is responsible for..."* en un escenario SaaS/IaaS → **shared responsibility**.
> - *"Legacy OT cannot be patched"* → segmentación y compensating controls.

> [!TRAP] Trampa frecuente
> Un **RAID** o un clúster de HA **no es un backup**: replica también la corrupción o el ransomware. Y "pasar a la nube" no traslada al proveedor la responsabilidad sobre tus datos y accesos.

> [!REAL] En SecurityX
> La arquitectura resiliente y segura es la **[Semana 04](../semana-04-arch-resilient/teoria.md)**; nube y zero trust, **[Semana 06](../semana-06-arch-cloud-zt/teoria.md)**; red y hardware, **Semana 08**; la clasificación y protección de datos aparecen en las semanas 02 y 04.

> [!QUIZ] Un sistema tiene RPO de 24 h y hace una copia cada noche a las 00:00. Tras un fallo a las 20:00, ¿cuántos datos se pierden y se cumple el RPO?
> Unas 20 horas de datos (desde la copia de las 00:00). Se **cumple** el RPO de 24 h, porque la pérdida nunca supera el intervalo entre copias (24 h). Si el RPO fuera de 1 h, no se cumpliría.

## 9. IAM: autenticación, acceso, privilegios {#sp-iam}

**La idea en una frase:** el **identity and access management** decide quién entra, con qué fuerza se prueba su identidad y qué puede hacer una vez dentro.

**Factores de autenticación:** **something you know** (contraseña, PIN), **something you have** (token, smartcard, app móvil), **something you are** (biometría), y atributos adicionales como **somewhere you are** (ubicación). **MFA** requiere **al menos dos factores de categorías distintas**: contraseña más PIN son dos cosas que sabes, es **single factor** y no MFA. Los métodos resistentes a phishing (**FIDO2/passkeys**, tarjetas) son los más fuertes; los códigos SMS están entre los más débiles.

**SSO** (*single sign-on*): autenticas una vez y accedes a varias aplicaciones, con menos contraseñas y mejor control central. **Federation**: relación de confianza entre dominios o organizaciones, donde un **IdP** (*identity provider*) autentica y la aplicación (*service provider*) confía en su afirmación (protocolos típicos: **SAML**, **OIDC**, **OAuth** para autorización delegada).

### Modelos de control de acceso

| Modelo | Quién decide | Cómo se decide | Ejemplo |
|---|---|---|---|
| **DAC** (*discretionary*) | El propietario del recurso | Comparte a su criterio | Permisos de archivos que decide el dueño |
| **MAC** (*mandatory*) | El sistema por política central | Etiquetas de clasificación y autorización | Entornos militares/gubernamentales |
| **RBAC** (*role-based*) | La función | Permisos por rol | "Helpdesk" puede restablecer contraseñas |
| **ABAC** (*attribute-based*) | Una política con atributos | Usuario, recurso, entorno, hora, dispositivo | "Médicos desde un equipo gestionado, en horario de turno" |
| **Rule-based** | Reglas fijas | Condiciones predefinidas | ACL de firewall por IP |

**PAM** (*privileged access management*) protege las cuentas con poder: bóveda de credenciales (**vaulting**), rotación, **session recording** y aprobación. **JIT** (*just-in-time*) concede privilegios solo cuando se necesitan y por un tiempo limitado, para que no existan **standing privileges** permanentes. Principios que acompañan: **least privilege**, **separation of duties** y revisión periódica de accesos (**access recertification**). El ciclo de vida de la identidad (**provisioning, deprovisioning**) evita cuentas huérfanas tras una baja.

> [!EXAM] Cómo lo verás
> - *"Two factors from different categories"* → MFA. *"Password and security question"* → **no** es MFA.
> - *"Access based on department, device posture and time"* → **ABAC**.
> - *"Permissions assigned according to job function"* → **RBAC**.
> - *"The data owner decides who can access"* → **DAC**.
> - *"Temporary elevation for a task"* → **JIT**; *"vault and rotate admin credentials"* → **PAM**.
> - *"Employee leaves; accounts still active"* → falló **deprovisioning**.

> [!TRAP] Trampa frecuente
> **SSO no es MFA**: SSO reduce autenticaciones, MFA añade factores. Y **OAuth** es autorización delegada, no autenticación (eso lo aporta OIDC por encima).

> [!REAL] En SecurityX
> La **[Semana 05](../semana-05-arch-access/teoria.md)** profundiza en federación, ZTA, PAM y diseño de acceso; la **[Semana 07](../semana-07-eng-iam/teoria.md)** trata la ingeniería de IAM (protocolos, passwordless, gestión de secretos).

> [!QUIZ] Un administrador necesita derechos de dominio durante 30 minutos para una tarea puntual. ¿Qué modelo evita que conserve esos derechos después?
> **JIT access** dentro de un sistema **PAM**: se concede con aprobación, expira solo y queda grabado.

## 10. Operaciones: vulnerabilidades, monitoreo, respuesta, forense e IA {#sp-operaciones}

**La idea en una frase:** operar la seguridad es repetir un ciclo (encontrar, priorizar, corregir, verificar) y tener un plan ensayado para cuando algo falle.

### Gestión de vulnerabilidades

![Ciclo de gestión de vulnerabilidades: descubrir, escanear, priorizar, remediar, verificar, reportar.](../shared/img/p-sec-vulns.svg)

Primero **descubres** los activos (sin inventario no hay cobertura); luego **escaneas** (mejor con credenciales: un **authenticated scan** da menos falsos positivos); **priorizas** combinando la puntuación **CVSS** con contexto (¿hay exploit activo?, ¿el activo está expuesto?, ¿qué valor tiene?; el catálogo **KEV** de CISA lista vulnerabilidades explotadas activamente); **remedias** (patch, mitigación, **compensating control** o **risk acceptance** documentada); **verificas** con un reescaneo; y **reportas** métricas. Distingue **false positive** (alerta sin problema real) de **false negative** (problema real no detectado, más peligroso).

### Monitoreo y alertas

Los **logs** de sistemas, red, identidad y aplicaciones se centralizan en un **SIEM** para **correlacionar** eventos. Un **EDR** vigila endpoints; **IDS/IPS** vigilan la red. El reto es la **alert fatigue**: demasiadas alertas de poca calidad se ignoran. Se combate afinando reglas (*tuning*), priorizando por severidad y automatizando el triage. Sincroniza los relojes (**NTP**): sin tiempo coherente no se puede reconstruir una cronología.

### Respuesta a incidentes

El ciclo clásico (NIST SP 800-61 Rev. 2): **Preparation → Detection & Analysis → Containment, Eradication & Recovery → Post-incident activity** (*lessons learned*). En abril de 2025 la **Rev. 3** sustituyó a la Rev. 2 y reorganizó la respuesta en torno a las funciones de CSF 2.0 (lo verás en la [semana 12](../semana-12-ops-hunting-ir/teoria.md)), pero el vocabulario de fases sigue vigente y es el que usan los enunciados. CompTIA lo desglosa en preparation, detection, analysis, containment, eradication, recovery y lessons learned. Orden práctico en el examen: **identificar y validar, contener (aislar sin destruir evidencias), erradicar la causa, recuperar y verificar, y documentar las lecciones**. Una regla importante: **no apagues un equipo sospechoso sin pensar**, porque pierdes memoria volátil; normalmente se **aísla de la red**.

### Forense básica

La **chain of custody** (*cadena de custodia*) documenta quién tuvo la evidencia, cuándo y qué hizo con ella; sin ella la evidencia pierde valor legal. Se trabaja sobre **copias** verificadas con **hash**, no sobre el original. El **order of volatility** manda recoger primero lo que desaparece antes: **registros de CPU y caché → memoria RAM y estado de red y procesos → archivos temporales y swap → disco → logs remotos → backups y medios de archivo**. Un **legal hold** obliga a conservar datos relevantes para un litigio.

### Automatización e IA en operaciones

La **automatización** (**SOAR**, playbooks, scripts) acelera tareas repetitivas: enriquecer alertas, aislar un host, bloquear un indicador. Se usa para lo **repetible y de bajo riesgo**; las decisiones de alto impacto (apagar un servicio crítico) conservan **human-in-the-loop**. El uso responsable de la **IA** en operaciones significa: tratar sus resultados como una **recomendación que se verifica**, no como un hecho (puede equivocarse o inventar); no enviar datos sensibles a servicios externos no aprobados; registrar qué decidió la IA y quién lo aprobó; y vigilar el sesgo y la deriva del modelo.

> [!EXAM] Cómo lo verás
> - *"Which of the following should be done FIRST after discovering a compromised host?"* → normalmente **contain** (aislar) tras validar; no borrar ni apagar.
> - *"Maintain the integrity of evidence"* → **chain of custody** y trabajar con una **imagen forense verificada por hash**.
> - *"Which evidence should be collected FIRST?"* → la más volátil (memoria).
> - *"Too many low-value alerts"* → **alert fatigue** → tuning / automatización.
> - *"Exploited in the wild"* → priorizar (KEV).

> [!TRAP] Trampa frecuente
> Prioriza por **riesgo**, no solo por CVSS: un 9.8 en un sistema aislado puede esperar más que un 7.5 expuesto y explotado. Y un **scan** no es un **penetration test**: detecta, no explota.

> [!REAL] En SecurityX
> Vulnerabilidades y SIEM, en la **[Semana 11](../semana-11-ops-siem/teoria.md)** (y su módulo de vulnerabilidades); IR, threat hunting y forense, en la **[Semana 12](../semana-12-ops-hunting-ir/teoria.md)**; SOAR y automatización, en la **[Semana 09](../semana-09-eng-automation/teoria.md)**; riesgos de la IA, en **[Semana 03](../semana-03-grc-threat/teoria.md)**.

> [!QUIZ] Un analista debe capturar evidencias de un servidor comprometido que sigue encendido. ¿Qué captura primero y por qué?
> La **memoria RAM** (y el estado volátil: conexiones y procesos), porque se pierde al apagar o reiniciar. Después vienen archivos temporales, el disco y los logs externos, siempre con hash y cadena de custodia.

## 11. Gobierno: políticas, riesgo, terceros, compliance y awareness {#sp-gobierno}

**La idea en una frase:** la seguridad se sostiene en reglas escritas, riesgos medidos y personas que entienden su papel.

### Jerarquía documental

| Documento | Naturaleza | Ejemplo |
|---|---|---|
| **Policy** | Obligatoria, de alto nivel; aprobada por la dirección | "Toda información confidencial debe cifrarse" |
| **Standard** | Obligatorio y específico (el *qué* medible) | "AES-256 para datos en reposo" |
| **Procedure** | Pasos detallados (el *cómo*) | Procedimiento de rotación de claves |
| **Guideline** | Recomendación, **no obligatoria** | Buenas prácticas para elegir contraseñas |

### Riesgo básico

Un **risk register** (*registro de riesgos*) lista cada riesgo con su dueño, probabilidad, impacto, tratamiento y estado. El **risk appetite** es cuánto riesgo está dispuesta a asumir la organización en general; la **risk tolerance** es la desviación aceptable en un caso concreto. Cada riesgo se trata con una de cuatro estrategias: **mitigate** (reducirlo con controles), **transfer** (pasarlo, por ejemplo con un seguro o un proveedor), **avoid** (dejar la actividad) o **accept** (asumirlo con aprobación documentada). Lo que queda tras los controles es el **residual risk**.

Evaluación **cuantitativa**, con fórmulas:

- **SLE** (*single loss expectancy*) = **AV** (valor del activo) x **EF** (exposure factor, % de pérdida).
- **ARO** (*annualized rate of occurrence*) = cuántas veces al año se espera el evento.
- **ALE** (*annualized loss expectancy*) = **SLE x ARO**.

> [!HOW] Ejemplo con números
> 1. Una base de datos de clientes vale **200.000 $** (AV) y una brecha destruiría el **25 %** (EF): **SLE = 50.000 $**.
> 2. Se espera un incidente cada 5 años: **ARO = 0,2**. Entonces **ALE = 50.000 x 0,2 = 10.000 $/año**.
> 3. Un control cuesta **4.000 $/año** y baja el ARO a 0,05: nuevo ALE = 2.500 $. El ahorro es 7.500 $ y supera el costo (4.000 $), así que **el control se justifica**.

La evaluación **cualitativa** usa niveles (alto/medio/bajo) y matrices de probabilidad por impacto: más rápida pero menos precisa.

### Terceros, compliance y awareness

El **third-party risk management** evalúa a proveedores antes y durante la relación: **due diligence**, cuestionarios, informes **SOC 2**, cláusulas de **SLA**, **MOU/MOA**, **NDA**, derecho de auditoría y plan de salida. Un proveedor con acceso a tus datos extiende tu superficie de ataque. **Compliance** es cumplir con leyes y normas (por ejemplo **GDPR**, **HIPAA**, **PCI DSS**, **SOX**); su incumplimiento trae multas y daño reputacional. Las **audits** pueden ser **internas**, **externas** o de **terceros**, y comprueban que los controles existen y funcionan. Los **attestations** son declaraciones formales de cumplimiento. El **security awareness training** incluye formación inicial y periódica, **simulaciones de phishing**, canales para reportar incidentes y métricas de mejora. Una buena formación es un control **preventive** y de cultura.

> [!EXAM] Cómo lo verás
> - *"Mandatory, high-level, management-approved"* → **policy**. *"Optional recommendation"* → **guideline**.
> - *"The company purchases cyber insurance"* → **risk transfer**.
> - *"Management decides to stop offering the service"* → **risk avoidance**.
> - *"Remaining risk after controls"* → **residual risk**.
> - *"Calculate ALE"* → **SLE x ARO**.
> - *"Ongoing monitoring of vendors"* → **third-party risk management**.

> [!TRAP] Trampa frecuente
> **Transfer no elimina la responsabilidad**: el seguro cubre el costo, no la obligación legal ni la reputación. Y confundir **appetite** (nivel global) con **tolerance** (límite operativo).

> [!REAL] En SecurityX
> Toda la **[Semana 02 (GRC)](../semana-02-grc/teoria.md)** descansa en estos conceptos: **ALE** y riesgo cuantitativo, compliance, auditorías, gestión de terceros y awareness. Los marcos y los programas de seguridad que verás ahí son versiones ampliadas de esta sección.

> [!QUIZ] Un activo vale 100.000 $, EF = 40 % y se espera un incidente cada 2 años. ¿Cuál es el ALE?
> SLE = 100.000 x 0,40 = 40.000 $; ARO = 0,5. **ALE = 20.000 $/año**.

## 12. Dónde lo usarás en SecurityX {#sp-securityx}

Tu mapa de uso: cuando un tema de SecurityX te parezca nuevo, vuelve a la fila correspondiente.

| Concepto de Security+ | Dónde lo usarás en SecurityX |
|---|---|
| CIA, AAA, tipos de control, gap analysis | **[Semana 02](../semana-02-grc/teoria.md)** (GRC), todas las decisiones de diseño |
| Change management, backout plan | **[Semana 02](../semana-02-grc/teoria.md)**, **[07](../semana-07-eng-iam/teoria.md)**, Semana 09 (IaC, CI/CD) |
| Criptografía básica | **[Semana 01](../semana-01-fundamentos/teoria-cripto-pki.md)**, **[05](../semana-05-arch-access/teoria.md)**, Semana 10 |
| Threat actors, supply chain, ingeniería social | **[Semana 03](../semana-03-grc-threat/teoria.md)** (modelado de amenazas, IA) |
| Malware y ataques | **[Semana 07](../semana-07-eng-iam/teoria.md)** (endpoints), **[11](../semana-11-ops-siem/teoria.md)** y **[12](../semana-12-ops-hunting-ir/teoria.md)** (indicadores, hunting) |
| Mitigaciones (segmentación, hardening) | **[Semana 04](../semana-04-arch-resilient/teoria.md)**, **[06](../semana-06-arch-cloud-zt/teoria.md)**, **[07](../semana-07-eng-iam/teoria.md)** |
| Arquitectura, zonas, RTO/RPO, HA | **[Semana 04](../semana-04-arch-resilient/teoria.md)** (resiliencia), **[06](../semana-06-arch-cloud-zt/teoria.md)** (nube, zero trust) |
| Factores, SSO, federación, RBAC/ABAC, PAM, JIT | **[Semana 05](../semana-05-arch-access/teoria.md)** y **[07](../semana-07-eng-iam/teoria.md)** |
| Gestión de vulnerabilidades, SIEM, IR, forense | **[Semana 11](../semana-11-ops-siem/teoria.md)** y **[12](../semana-12-ops-hunting-ir/teoria.md)** |
| Policy/standard/procedure, ALE, terceros, compliance | **[Semana 02](../semana-02-grc/teoria.md)** |

> [!QUIZ] En una pregunta de SecurityX, el escenario describe un sistema OT que no se puede parchear. ¿Qué ideas de este módulo conectan?
> **Compensating control**, **segmentation**, **monitoring** y la prioridad de **availability/safety** en OT. Es la combinación que aparece una y otra vez.

## Resumen en inglés (Read it like the exam) {#resumen-en}

Security controls are classified by **category** (technical, managerial, operational, physical) and by **type** (preventive, deterrent, detective, corrective, compensating, directive). When a control cannot be implemented, a **compensating control** is used. A **gap analysis** compares the current state with a target and lists what must be fixed. **Change management** requires an impact analysis, approval, a backout plan and a maintenance window, because uncontrolled changes cause outages and breaches.

**Threat actors** include nation-states, organized crime, hacktivists, insiders and shadow IT, each with different motivations. Attackers use vectors such as phishing, vishing, smishing, **business email compromise** and **supply chain** compromise. Malware families differ in how they spread: a **worm** self-propagates, a **trojan** disguises itself, **ransomware** encrypts data, and **fileless** malware lives in memory, so **behavioral detection (EDR)** is preferred. Attacks such as **SQL injection**, **XSS**, **password spraying** and **tailgating** are stopped by fixing the cause: parameterized queries, output encoding, **MFA** and an access vestibule.

Core mitigations are **segmentation**, **hardening**, **patching**, **least privilege**, **allow listing**, **encryption** and **monitoring**. **RTO** is how long you can be down; **RPO** is how much data you can lose. **MFA** needs factors from different categories; **RBAC** assigns permissions by role, **ABAC** by attributes, and **JIT** access removes standing privileges. In operations, **prioritize vulnerabilities by risk**, contain before eradicating, preserve evidence with a **chain of custody**, and collect the most **volatile** data first. Risk is treated by **mitigation, transfer, avoidance or acceptance**, and **ALE = SLE x ARO**.

## Glosario {#glosario}

:::glossary p-sec

## Cobertura {#cobertura}

| Dominio oficial de Security+ SY0-801 | Qué se cubre aquí | Qué se omite a propósito |
|---|---|---|
| **General Security Concepts** (16 %) | CIA, AAA, non-repudiation, categorías y tipos de control, gap analysis, deception, change management, recordatorio de cripto ([§1](#sp-conceptos), [§2](#sp-cambio), [§3](#sp-cripto)) | Detalle de Zero Trust (se ve en Semana 06), detalles de algoritmos y de PKI (módulo de cripto) |
| **Threats, Vulnerabilities and Attacks** (24 %) | Actores, vectores, supply chain, ingeniería social, malware y ataques, mitigaciones ([§4](#sp-amenazas) a [§7](#sp-mitigaciones)) | Catálogo exhaustivo de ataques, detalles de explotación y herramientas ofensivas (fuera de enfoque defensivo) |
| **Security Architecture** (19 %) | Modelos, zonas, datos, resiliencia ([§8](#sp-arquitectura)) | Diseños de redes concretos, detalles de dispositivos de red (se ven en Network+ y Semana 08) |
| **Security Operations** (27 %) | IAM, vulnerabilidades, monitoreo, IR, forense, automatización e IA ([§9](#sp-iam), [§10](#sp-operaciones)) | Herramientas y comandos concretos, configuración de productos, administración de sistemas operativos |
| **Security Program Management and Oversight** (14 %) | Jerarquía documental, riesgo, terceros, compliance, awareness ([§11](#sp-gobierno)) | Tipos de informes regulatorios y detalle de cada norma (se amplía en la Semana 02) |

Para el mapa de uso en las semanas de SecurityX, consulta [§12](#sp-securityx).
