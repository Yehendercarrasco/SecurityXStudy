# Cloud+ exprés: cloud esencial para SecurityX (Cloud essentials)

> [!KEY] Qué cubre este módulo exprés
> Un repaso **rápido** (unos 110 minutos de lectura) del núcleo de **CompTIA Cloud+ (CV0-004)** que SecurityX da por sabido: modelos de servicio y despliegue, virtualización y contenedores, almacenamiento, redes virtuales, identidad cloud, despliegue con IaC y CI/CD, operaciones, panorama de herramientas de seguridad y troubleshooting.
>
> **Para quién es:** si en el diagnóstico de nivelación sacaste **menos del 70 %** en el bloque de cloud. Si sacaste más, salta a las semanas 04, 06 y 09 y vuelve aquí solo para repasar un tema concreto.
>
> **Qué NO es:** no sustituye a la certificación Cloud+. Omite a propósito lo que SecurityX no usa (costos finos, comandos de proveedor, detalles de cada servicio). El objetivo es que cuando la semana 06 diga "workload identity" o "private endpoint", tú ya sepas qué es.
>
> **Se apoya en:** [semana 04](../semana-04-arch-resilient/teoria.md) (resiliencia, SDLC), [semana 06](../semana-06-arch-cloud-zt/teoria.md) (seguridad cloud y Zero Trust) y [semana 09](../semana-09-eng-automation/teoria.md) (IaC y automatización).

:::toc

## 1. Modelos de servicio y de despliegue {#cl-modelos}

**La idea en una frase:** la nube es **alquilar capacidad de cómputo como servicio medido**, y la pregunta clave de seguridad es siempre *"¿qué parte es del proveedor y qué parte es mía?"*.

> [!WHY] ¿Por qué alquilar en lugar de comprar servidores?
> Imagina que montas una tienda online. Antes de la nube tenías que comprar servidores, meterlos en una sala con refrigeración y electricidad, y dimensionarlos para el día de mayor tráfico del año, aunque el resto del tiempo estuvieran casi vacíos. Si te equivocabas por poco, la web se caía en plena campaña; si te equivocabas por mucho, tenías dinero parado en hierro sin usar.
>
> La nube resuelve esto con una idea sencilla: un proveedor compra una cantidad enorme de hardware y te lo presta por trozos, a demanda y cobrándote por lo que consumes. Tú pides una máquina por una API o por una consola web, la tienes en minutos y la devuelves cuando ya no la necesitas. Lo que no desaparece es la responsabilidad: alguien tiene que seguir protegiendo lo que corre ahí dentro, y de ese reparto trata casi todo este módulo.

La definición clásica (NIST SP 800-145) enumera cinco características: **on-demand self-service** (pides recursos tú mismo, sin llamar a nadie), **broad network access** (accedes por red desde cualquier dispositivo), **resource pooling** (el proveedor reparte un mismo hardware entre varios clientes, lo que se llama *multi-tenant*), **rapid elasticity** (creces o encoges en minutos) y **measured service** (se mide lo que usas y se cobra por ello). Cuando el examen dice "pay only for what you use" o "scale quickly", se refiere a esto.

**Modelos de servicio.** La diferencia entre ellos es cuánto te entrega ya montado el proveedor. Cuanto más arriba en la lista, menos gestionas tú:

- **IaaS (Infrastructure as a Service):** te dan máquinas virtuales, redes y discos. Tú gestionas el sistema operativo, los parches, la aplicación y los datos. Ejemplos: EC2, Azure Virtual Machines, Compute Engine.
- **PaaS (Platform as a Service):** te dan una plataforma donde subes tu código o usas una base de datos gestionada. El proveedor parchea el sistema operativo por ti. Ejemplos: App Service, Cloud SQL, RDS.
- **SaaS (Software as a Service):** usas la aplicación completa desde el navegador. Tú gestionas **identidades, configuración y datos**. Ejemplos: Microsoft 365, Salesforce.
- **FaaS / serverless:** subes funciones sueltas que se ejecutan cuando ocurre un evento y se cobran por cada ejecución (Lambda, Azure Functions). Es, en la práctica, un PaaS muy fino.

> [!ANALOGY] Casa, alquiler y hotel
> IaaS es alquilar un local vacío: tú pones muebles, cerraduras y seguridad. PaaS es un local amueblado: solo traes tu negocio. SaaS es un hotel: entras, usas y lo único tuyo es qué hace tu huésped y quién tiene llave de tu habitación.
> *Dónde se rompe:* en el hotel nunca eres responsable de la cerradura del edificio; en la nube, **siempre** eres responsable de tus llaves (identidades) y de tus datos.

**Modelos de despliegue.** Aquí la pregunta no es cuánto gestionas tú, sino de quién es la infraestructura y quién la comparte. Esta tabla te ayuda a decidir cuál encaja cuando el enunciado habla de control, regulación o dependencia de un proveedor:

| Modelo | Qué es | Cuándo aparece en el examen |
|---|---|---|
| **Public cloud** | Infraestructura compartida (multi-tenant) operada por un proveedor | Elasticidad, bajo capex |
| **Private cloud** | Infraestructura dedicada a una organización, propia o alojada | Control, regulación estricta |
| **Hybrid cloud** | Mezcla de on-premises/privada y pública, conectadas | Migración gradual, *data residency* |
| **Multi-cloud** | Varios proveedores públicos a la vez | Evitar *vendor lock-in*, resiliencia; más complejidad de seguridad |
| **Community cloud** | Compartida por organizaciones con requisitos comunes | Sector público, salud |

**Shared responsibility model** (*modelo de responsabilidad compartida*). Cuando contratas un servicio en la nube, el proveedor te protege una parte y tú la otra, y el fallo más típico es suponer que la tuya también la cubre él. El proveedor es responsable de la seguridad **"of" the cloud**: las instalaciones, el hardware y el hipervisor. Tú eres responsable de la seguridad **"in" the cloud**: lo que pones dentro. La tabla muestra quién gestiona cada capa según el modelo, y la fila de datos e identidades es la que más preguntas genera:

| Capa | On-prem | IaaS | PaaS | SaaS |
|---|---|---|---|---|
| Datos, identidades y accesos | Tú | **Tú** | **Tú** | **Tú** |
| Aplicación | Tú | Tú | Tú | Proveedor |
| Sistema operativo y parches | Tú | **Tú** | Proveedor | Proveedor |
| Red virtual / firewall | Tú | Tú (en parte) | Compartido | Proveedor |
| Hipervisor y hardware | Tú | Proveedor | Proveedor | Proveedor |
| Instalaciones físicas | Tú | Proveedor | Proveedor | Proveedor |

Fíjate en que la fila de arriba nunca cambia: **datos e identidades son siempre tuyos**, uses el modelo que uses. El modelo avanzado (matices por servicio, contratos, SLA) está en la [semana 06](../semana-06-arch-cloud-zt/teoria.md#shared-responsibility).

> [!EXAM] Inglés de examen
> - *"...the company wants to avoid managing operating system patches"* → **PaaS** (o SaaS si es una app completa).
> - *"...full control over the OS and installed software"* → **IaaS**.
> - *"...customer is responsible for"* / *"the CSP is responsible for"*: **CSP = cloud service provider**.
> - *"...avoid vendor lock-in"* → **multi-cloud**, estándares abiertos, contenedores.
> - *"...keep sensitive workloads on-premises and burst to the cloud"* → **hybrid** (*cloud bursting*).
> - **Pista del enunciado:** "who patches...?" → mira el modelo de servicio; "who is accountable for the data?" → siempre el cliente.

> [!REAL] En SecurityX
> La responsabilidad compartida es la base de la [semana 06](../semana-06-arch-cloud-zt/teoria.md#shared-responsibility) (diseño de seguridad cloud) y de la gestión de riesgo de terceros en la [semana 02](../semana-02-grc/teoria.md). Casi toda pregunta de cloud asume que sabes qué parte es tuya.

> [!QUIZ] Tu empresa pasa un servidor web de VMs a un PaaS. ¿Qué deja de ser tu responsabilidad y qué sigue siéndolo?
> Deja de serlo el **parcheo del sistema operativo** y del runtime (lo hace el proveedor). Siguen siéndolo tu **código, la configuración, las identidades con acceso y los datos**.

## 2. Virtualización, contenedores y orquestación {#cl-virtualizacion}

**La idea en una frase:** la virtualización permite que **un servidor físico se comporte como muchos**; los contenedores llevan la idea más lejos compartiendo el kernel para arrancar en segundos.

> [!WHY] ¿Por qué no un servidor físico por aplicación?
> Hasta mediados de los años 2000, lo habitual era dedicar un servidor a cada aplicación para que no se pisaran entre sí. El resultado eran salas llenas de máquinas que usaban el 10 o el 15 % de su CPU, con el gasto de electricidad y espacio de una máquina al 100 %. Y cada vez que necesitabas un servidor nuevo, esperabas semanas a que llegara el hardware.
>
> La virtualización ataca ese desperdicio: en vez de una aplicación por máquina física, una capa de software reparte una sola máquina entre varias máquinas "falsas" aisladas entre sí. Con esa base, el proveedor cloud puede entregarte una VM en minutos, porque no está montando hardware: está arrancando software.

**Hipervisores.** Un **hypervisor** es el software que reparte CPU, memoria y entrada/salida entre **VMs** (*virtual machines*). Cada VM cree que tiene una máquina entera y corre su propio sistema operativo "invitado". En la práctica, una VM es un conjunto de archivos en el host: un archivo de configuración y uno o más archivos de disco virtual (con formatos como VMDK, VHD o qcow2, según el hipervisor). Por eso se pueden copiar, mover y clonar tan fácilmente.

Hay dos tipos, y la diferencia está en qué hay debajo del hipervisor. Esta tabla te sirve para contestar a las preguntas de "dónde se instala" y "cuál tiene menos superficie de ataque":

| | **Type 1 (bare-metal)** | **Type 2 (hosted)** |
|---|---|---|
| Dónde corre | Directamente sobre el hardware | Como aplicación sobre un SO anfitrión |
| Ejemplos | ESXi, Hyper-V, KVM, Xen | VirtualBox, VMware Workstation |
| Uso | Datacenters y nubes | Laboratorios y escritorio |
| Superficie de ataque | Menor | Mayor (el SO anfitrión también cuenta) |

Los proveedores cloud usan hipervisores tipo 1 (o variantes ligeras). Dos riesgos son propios de la virtualización. El **VM escape** ocurre cuando un guest rompe el aislamiento y alcanza el host, y desde ahí a las demás VMs. El **VM sprawl** es la proliferación de VMs olvidadas y sin parches, que nadie vigila pero siguen encendidas. Además, las **snapshots** de VM pueden guardar el estado del disco y, según el tipo, la memoria, así que pueden contener secretos que estaban abiertos en ese momento.

**Contenedores.** Una VM arrastra un sistema operativo completo, y eso pesa y tarda en arrancar. Un **container** da un paso más: empaqueta una aplicación con sus librerías, pero **comparte el kernel del host** en lugar de traer el suyo. Para que dos contenedores no se vean entre sí, el propio kernel los aísla con dos mecanismos: los **namespaces** (qué ve el proceso: sus propios procesos, red y sistema de archivos) y los **cgroups** (cuánto puede consumir de CPU y memoria). Un contenedor en ejecución no es más que un proceso normal del host, con esas restricciones.

Esta tabla compara ambos enfoques. Si dudas entre elegir una VM o un contenedor, lo que decide es el equilibrio entre aislamiento y ligereza:

| | **VM** | **Contenedor** |
|---|---|---|
| Qué incluye | SO completo + app | App + dependencias |
| Arranque | Minutos | Segundos o menos |
| Tamaño | GBs | MBs |
| Aislamiento | Fuerte (hardware virtual) | Más débil (kernel compartido) |
| Portabilidad | Media | Alta ("funciona igual en mi laptop y en producción") |

Tres piezas conviene no mezclar. Una **image** es la plantilla inmutable, formada por capas (se construye normalmente a partir de un archivo de texto llamado Dockerfile). El **container** es esa imagen puesta en ejecución. El **registry** (Docker Hub, ECR, ACR) es el almacén donde se guardan y se descargan las imágenes. Y ojo con la seguridad: un kernel comprometido o un contenedor lanzado con `--privileged` rompen el aislamiento.

**Orquestación.** Con cuatro contenedores puedes arrancarlos a mano. Con cientos, repartidos en decenas de servidores, alguien tiene que decidir dónde corre cada uno, reiniciar los que se caen y repartir el tráfico. Eso es la orquestación, y **Kubernetes (K8s)** es el orquestador estándar. Funciona así, en conceptos mínimos:

1. Tú declaras el **estado deseado** ("quiero 3 réplicas de esta imagen"), normalmente en un archivo YAML.
2. El **control plane** (API server, scheduler, etcd) compara continuamente ese estado con el real y corrige las diferencias: si un contenedor muere, arranca otro. Por eso se habla de *self-healing*.
3. Los **nodes** (workers) son las máquinas que ejecutan los **pods**, que son uno o más contenedores que comparten red y almacenamiento.
4. Un **service** da una dirección estable a un conjunto de pods (que nacen y mueren con otras IPs), y un **ingress** expone HTTP(S) hacia fuera.
5. **Secrets**, **ConfigMaps** y **namespaces** separan las credenciales, la configuración y los equipos.

> [!ANALOGY] Pisos y casas adosadas
> Las VMs son casas independientes (cada una con su propia estructura). Los contenedores son pisos en un mismo edificio: comparten cimientos y tuberías (kernel), pero cada uno tiene su puerta.
> *Dónde se rompe:* en un edificio, un fallo estructural afecta a todos los pisos; igual que una vulnerabilidad del kernel afecta a todos los contenedores del host.

> [!EXAM] Inglés de examen
> - *"...the **hypervisor** is installed directly on the hardware"* → tipo 1.
> - *"...**lightweight**, portable, **start in seconds**"* → containers.
> - *"...ensure the desired number of replicas is always running"* → **orchestration** (Kubernetes), *self-healing*.
> - *"...**VM escape**"*, *"**container breakout**"*, *"**sprawl**"*.
> - *"immutable image"*: no se parchea un contenedor en ejecución; se reconstruye la imagen y se redespliega.

> [!REAL] En SecurityX
> Seguridad de contenedores, Kubernetes, imágenes firmadas y *runtime protection* están en la [semana 06 (§ Contenedores)](../semana-06-arch-cloud-zt/teoria.md#containers). El escape de VM y el hardening de hipervisores aparecen en la semana 08 (hardware) y en los escenarios de aislamiento de la semana 04.

> [!QUIZ] ¿Por qué los contenedores pueden arrancar en segundos y las VMs tardan más?
> Porque el contenedor **no arranca un sistema operativo**: es un proceso aislado que reutiliza el kernel del host. La VM debe arrancar un SO invitado completo.

## 3. Almacenamiento y ciclo de vida de los datos {#cl-almacenamiento}

**La idea en una frase:** en la nube existen tres formas de guardar datos (**block**, **file**, **object**) y escoger la correcta es decidir cómo se accede, cuánto cuesta y cómo se protege.

> [!WHY] ¿Por qué no basta con un disco?
> Un disco duro de un portátil resuelve un caso: un solo equipo lee y escribe en él. Pero en la nube tienes situaciones muy distintas. Una base de datos necesita un disco rapidísimo conectado a una sola VM. Un grupo de servidores web necesita ver los mismos archivos a la vez. Y una aplicación de fotos necesita guardar miles de millones de ficheros sin que nadie tenga que "montar" nada.
>
> Un único tipo de almacenamiento sería lento, caro o imposible de escalar para al menos uno de esos casos. Por eso los proveedores ofrecen tres familias, cada una optimizada para una forma de acceder a los datos.

![Block, file y object storage: qué es cada uno, usos típicos, ejemplos y el riesgo característico de cada uno.](../shared/img/p-cloud-storage.svg)

**Tipos de almacenamiento:**

- **Block storage:** son volúmenes de bloques crudos que normalmente se montan en **una** VM como si fueran un disco más. Ofrecen alto rendimiento y baja latencia (se mide en *IOPS*, operaciones de entrada/salida por segundo). Sirven para el disco del sistema y para las bases de datos.
- **File storage:** es un sistema de archivos compartido por red (**NFS** en Linux, **SMB/CIFS** en Windows) que montan muchas VMs a la vez, de modo que todas ven las mismas carpetas.
- **Object storage:** guarda archivos (**objects**), cada uno con un identificador único y metadatos, dentro de **buckets** o containers, y se accede por API HTTP. Escala enormemente, es barato y ofrece versionado y ciclo de vida. Eso sí, no se "monta" como un disco.

**Tiers (niveles) de almacenamiento.** No todos los datos se usan igual: los de ayer los consultas cada hora, los de hace cinco años casi nunca. Por eso los proveedores ofrecen niveles según la frecuencia de acceso: **hot** (acceso frecuente, caro por GB), **cool/infrequent** y **archive/cold** (barato, pero con recuperación lenta y a veces con cargo por recuperar). Una política de **lifecycle** mueve los objetos automáticamente de un nivel a otro: "a los 30 días pasa a cool, a los 365 a archive, a los 7 años se elimina".

**Snapshots, backup y replicación.** Aquí vive una de las confusiones más caras del examen: creer que cualquier "copia" te protege de cualquier desastre. Esta tabla separa cada mecanismo y te dice qué riesgo cubre y cuál no:

| Mecanismo | Qué hace | Matiz importante |
|---|---|---|
| **Snapshot** | Copia puntual del volumen (normalmente incremental) | Suele vivir en la misma cuenta y región que el original; **no es un backup independiente** salvo que lo copies a otro dominio de fallo |
| **Backup** | Copia en otro dominio de fallo, con retención | Debe probarse (*restore test*) y protegerse contra borrado |
| **Replication** | Copia continua a otra zona o región | Replica también la corrupción y el borrado, **no sustituye al backup** |
| **Versioning** | Guarda versiones previas del objeto | Protege de sobrescritura accidental |
| **Object lock / immutability** | Impide borrar durante un periodo (WORM) | Defensa frente a ransomware |

La razón de fondo es sencilla. Si un atacante con permisos borra el volumen, se borran también sus snapshots si viven en la misma cuenta. Y si un ransomware cifra tus archivos, la replicación copia fielmente los archivos ya cifrados a la otra región. Solo una copia aislada, inmutable y probada te devuelve a un estado bueno.

**Cifrado.** Hay dos momentos que proteger: **at rest** (el dato guardado en disco; en la nube suele ser **AES-256** y viene activado por defecto en muchos servicios) e **in transit** (el dato viajando por la red, con **TLS**). La pregunta real es **quién controla la clave**: *provider-managed keys* (las gestiona el proveedor), *customer-managed keys (CMK)* en un servicio **KMS** (las controlas tú, aunque el servicio las custodie), o claves propias en un **HSM** (un dispositivo físico especializado, que verás en la §8). Cifrar con claves del proveedor protege de un disco robado, pero no de un permiso IAM demasiado amplio: si tu identidad puede leer el objeto, el servicio lo descifra por ti.

**Ciclo de vida de los datos:** *create/collect → store → use → share → archive → destroy*. En la nube no tienes acceso al medio físico, así que **destruir** significa borrado lógico del objeto más **crypto-shredding**: destruir la clave que lo cifraba, de modo que los bytes que queden en algún disco sean ilegibles para siempre.

> [!EXAM] Inglés de examen
> - *"...mount a **shared** volume to multiple servers"* → file storage; *"...**low-latency** volume for a database"* → block; *"...**unstructured** data, **petabytes**, accessed via API"* → object.
> - *"...reduce storage cost for data accessed rarely"* → **tiering / lifecycle policy**.
> - *"...protect against **ransomware**"* → **immutable** backups, **versioning**, **object lock**, copia **offline/air-gapped**.
> - *"...data must be unrecoverable at end of life in the cloud"* → **crypto-shredding** (no hay acceso al disco).
> - **Trampa:** *replication ≠ backup*; *snapshot ≠ backup independiente*.

> [!TRAP] El bucket público
> La causa más común de filtraciones de datos en la nube no es un exploit: es un bucket u object store con **acceso público** o con una URL compartida sin caducidad. "Cifrado en reposo" no lo evita, porque el servicio descifra para quien tiene permiso.

> [!REAL] En SecurityX
> Seguridad de datos cloud, claves gestionadas por el cliente y residencia de datos: [semana 06](../semana-06-arch-cloud-zt/teoria.md#cloud-data) y [claves y licencias](../semana-06-arch-cloud-zt/teoria.md#keys-licenses). Backup, RPO/RTO y recoverability: [semana 04](../semana-04-arch-resilient/teoria.md#recoverability). Destrucción y retención: semana 02 (GRC).

> [!QUIZ] Un objeto cifrado con AES-256 en un bucket sigue siendo descargable por cualquiera. ¿Cómo es posible?
> Porque el cifrado en reposo con claves del proveedor es **transparente**: el servicio descifra para cualquier petición autorizada, y si el bucket es público, "cualquiera" está autorizado. Lo arregla el **control de acceso** (políticas, bloqueo de acceso público), no el cifrado.

## 4. Redes en la nube {#cl-red}

**La idea en una frase:** una **VPC** (o **VNet** en Azure) es **tu propia red privada y aislada** dentro de la nube, que tú divides en subnets, conectas con gateways y proteges con firewalls virtuales.

> [!WHY] ¿Por qué necesitas tu propia red dentro de una nube compartida?
> Cuando alquilas máquinas en un proveedor, lo hacen miles de clientes sobre el mismo hardware y la misma red física. Si todas las máquinas estuvieran en una red común y plana, cualquiera podría intentar hablar con tu base de datos. Tampoco podrías decidir qué máquinas se ven entre sí ni cuáles salen a Internet.
>
> La solución es una red virtual: el proveedor te reserva un espacio de direcciones IP que solo existe para ti, aislado de los demás clientes por software. Dentro de él tú dibujas el plano igual que lo harías en un datacenter propio, pero en lugar de cables y switches, lo haces con configuración.

![VPC con subnet pública y privada: Internet gateway, NAT gateway, route tables, security groups, NACL, private endpoint y peering.](../shared/img/p-cloud-vpc.svg)

**Cómo se construye, paso a paso.** El orden importa, porque cada decisión condiciona la siguiente:

1. Eliges un rango **CIDR** para la VPC (por ejemplo `10.0.0.0/16`), que es el bloque de direcciones IP privadas de toda tu red. Evita solaparlo con tu red on-premises o con otras VPCs que quieras conectar, porque dos redes con las mismas direcciones no pueden enrutarse entre sí.
2. Lo divides en **subnets**, normalmente una o más por **availability zone (AZ)**, para repartir los recursos entre datacenters distintos.
3. Cada subnet tiene una **route table**, que es la lista que dice a dónde va el tráfico según su destino. En AWS, una subnet es **pública** si su tabla tiene una ruta `0.0.0.0/0` hacia un **Internet gateway (IGW)** (y sus recursos tienen IP pública); es **privada** si no la tiene. Fíjate en que lo que hace pública a una subnet no es su nombre, sino esa ruta.
4. Los recursos privados que necesitan **salir** a Internet (para parches o APIs externas) lo hacen por un **NAT gateway** que vive en la subnet pública. Traduce las direcciones privadas a una pública y permite **solo tráfico saliente iniciado desde dentro**: nadie de fuera puede iniciar una conexión hacia esas máquinas.
5. Pones la protección: **security groups** y **NACLs**, que son los firewalls virtuales que comparamos justo debajo.
6. Conectas con otras redes: **peering**, **transit gateway**, **VPN site-to-site** o una línea dedicada (**Direct Connect / ExpressRoute**).

**Security group vs NACL.** Los dos filtran tráfico y a menudo se confunden, pero se comportan distinto: uno recuerda las conexiones y el otro no. Si el enunciado habla de "stateful", de "nivel de instancia" o de "denegar explícitamente un rango", esta tabla te dice cuál es:

| | **Security group (SG)** | **Network ACL (NACL)** |
|---|---|---|
| Nivel | Instancia / interfaz de red | Subnet |
| Estado | **Stateful** (la respuesta se permite sola) | **Stateless** (ida y vuelta por separado) |
| Reglas | Solo **allow** (el tráfico entrante no permitido se descarta; la salida por defecto está permitida) | **Allow y deny**, evaluadas **de menor a mayor número**; la primera que coincide se aplica |
| Origen/destino | IP, CIDR u **otro SG** | IP/CIDR |
| Uso típico | Control principal de microsegmentación | Bloqueos amplios de una subnet, capa extra |

Los nombres varían por proveedor, pero la lógica es parecida. **AWS:** VPC, security group, NACL, IGW, NAT gateway, VPC peering, PrivateLink. **Azure:** VNet, **NSG** (stateful, con reglas allow y deny por prioridad, aplicable a subnet o NIC), NAT Gateway, VNet peering, Private Endpoint. **GCP:** VPC (red global con subnets regionales), reglas de **firewall** de VPC (stateful, allow y deny por prioridad), Cloud NAT, VPC Network Peering, Private Service Connect. Azure y GCP no usan el concepto "IGW" de la misma forma: la salida a Internet depende de las rutas y de la IP pública.

**Otras piezas que verás.** Además de las subnets y los firewalls, hay seis componentes que aparecen una y otra vez en los escenarios:

- **Peering:** es una conexión privada entre dos VPCs. **No es transitivo** (si A está conectada con B y B con C, A no llega a C) y los CIDR no pueden solaparse. Cuando tienes muchas VPCs, lo habitual es usar un **transit gateway/hub** como punto central.
- **Private endpoint / PrivateLink:** es una IP privada dentro de tu VPC que te lleva a un servicio PaaS (storage, base de datos gestionada) **sin pasar por Internet**. Así el tráfico nunca sale a una red pública.
- **Load balancer:** reparte el tráfico entre instancias sanas, que comprueba con *health checks*. Puede ser **L4** (TCP/UDP) o **L7** (HTTP, con enrutado por URL y terminación TLS). Puede ir delante de un **WAF**, el firewall especializado en tráfico web.
- **DNS en la nube:** son servicios gestionados (Route 53, Azure DNS) con zonas **públicas y privadas** (la *private hosted zone* resuelve nombres internos solo dentro de la VPC), *health checks* y enrutado por latencia o geografía.
- **CDN:** es una caché distribuida en el borde que acerca el contenido al usuario, reduce la carga en el origen y absorbe parte de un DDoS.
- **Bastion / jump host**, o mejor **acceso por sesión gestionada** (SSM, Azure Bastion): evita abrir SSH/RDP a Internet. Entras por un único punto controlado en lugar de exponer cada máquina.

> [!ANALOGY] El edificio de oficinas
> La VPC es el edificio; las subnets son plantas. La planta pública tiene recepción con puerta a la calle (IGW). La planta privada solo se llega por dentro. El SG es la cerradura de cada despacho (recuerda a quién dejaste entrar y le deja salir), y la NACL es el control de la entrada de cada planta (no recuerda a nadie: comprueba en cada paso).
> *Dónde se rompe:* en un edificio real la planta "privada" no tiene salida a la calle; aquí el NAT permite salir sin permitir entrar.

> [!EXAM] Inglés de examen
> - *"...instances in a **private subnet** need to download patches but must not be reachable from the Internet"* → **NAT gateway**.
> - *"...access the storage service **without traversing the Internet**"* → **private endpoint** / PrivateLink.
> - *"...**stateful** ... at the instance level"* → security group; *"...**explicitly deny** a malicious IP range at the subnet level"* → NACL.
> - *"...isolate the database tier so only the application tier can reach it"* → regla de SG que referencia el SG de la capa de aplicación.
> - *"...overlapping CIDR blocks"* → impide peering.
> - *"...reduce latency for global users"* → **CDN**.

> [!TRAP] Distractores típicos
> - "Poner la base de datos en la subnet pública con un SG restrictivo": válido técnicamente, pero **no es la mejor práctica**; una BD no debe tener IP pública.
> - Confundir NAT gateway (salida) con Internet gateway (entrada y salida).
> - Creer que peering es transitivo.

> [!REAL] En SecurityX
> La segmentación, microsegmentación y el diseño Zero Trust de red están en la [semana 06](../semana-06-arch-cloud-zt/teoria.md#zt-network) y [conectividad](../semana-06-arch-cloud-zt/teoria.md#connectivity). Firewalls, WAF y CDN: [semana 04](../semana-04-arch-resilient/teoria.md#firewall), [WAF](../semana-04-arch-resilient/teoria.md#waf) y [CDN](../semana-04-arch-resilient/teoria.md#cdn). Aquí está la base de lo que esas semanas dan por sabido.

> [!QUIZ] Una instancia en una subnet privada debe descargar parches, pero no ser alcanzable desde Internet. ¿Qué ruta pones en su route table?
> `0.0.0.0/0` hacia un **NAT gateway** ubicado en una subnet pública (que a su vez enruta al IGW). El NAT solo permite conexiones iniciadas desde dentro; apuntar la ruta directamente al IGW la haría pública.

## 5. Identidad y acceso en la nube (IAM) {#cl-iam}

**La idea en una frase:** en la nube casi todo es una **llamada a una API**, y la API solo comprueba **quién eres y qué te permite tu política**; por eso **la identidad es el nuevo perímetro**.

> [!WHY] ¿Por qué la identidad sustituye al firewall perimetral?
> En un datacenter clásico, la defensa era un muro: lo que estaba dentro de la red corporativa se consideraba de confianza, y el firewall vigilaba la puerta. En la nube ese muro no existe. Crear un servidor, abrir un bucket o borrar una base de datos son llamadas a una API que se puede invocar desde cualquier parte del mundo con Internet.
>
> Si la API es accesible desde fuera, lo único que separa a un atacante de tus recursos es que demuestre ser alguien con permiso. Por eso la identidad (quién eres) y la política (qué puedes hacer) hacen el papel que antes hacía el perímetro de red. Si te roban una credencial con permisos amplios, el atacante entra como tú, sin tocar ningún firewall.

**Piezas básicas.** Antes de ver cómo se decide un acceso, conviene distinguir bien quién es quién:

- **Principal / identidad:** es quien hace la llamada: un **user**, un **role** o una **service identity** (la identidad de una VM, una función o un contenedor; también se llama *workload identity*, *managed identity* o *service account*). Los **groups** solo agrupan usuarios para asignarles permisos de una vez.
- **Policy:** es un documento (normalmente JSON) que dice **qué acciones** sobre **qué recursos** y bajo **qué condiciones** se permiten o se deniegan.
- **Role:** es una identidad **sin credenciales propias** que se **asume** de forma temporal. Se le adjuntan políticas, y quien lo asume hereda esos permisos mientras dure la sesión.
- **Credenciales temporales:** cuando asumes un rol, un servicio de tokens (STS, *Security Token Service*) te entrega credenciales que **caducan** en minutos u horas. Un atacante que robe una credencial temporal la ve expirar; en cambio, una *access key* de larga vida es una bomba de relojería.
- **Federación:** tu **IdP** (*Identity Provider*) corporativo (Entra ID, Okta...) autentica a la persona con **SAML** u **OIDC**, y el proveedor cloud acepta esa identidad. Así tienes un solo lugar para altas, bajas y **MFA**, y se acaban los usuarios locales creados a mano en cada cuenta.
- **Root / cuenta propietaria:** tiene acceso total. Se protege con MFA fuerte, **no se usa a diario** y no debe tener claves de acceso.

**Cómo se evalúa una petición.** El esquema es común a todos los proveedores, y conocerlo te permite razonar por qué un acceso se concede o se niega:

1. Se autentica al principal: el servicio comprueba quién eres.
2. Se recogen todas las políticas aplicables: las de identidad, las del recurso, los límites y las de la organización.
3. Un **deny explícito** gana siempre. Si no hay ninguno, debe existir un **allow**. Si no hay ni uno ni otro, el resultado es un **deny implícito**.
4. Se evalúan las condiciones (IP de origen, MFA presente, hora, tag).

**Least privilege.** El principio es empezar sin permisos y añadir solo los mínimos necesarios. En la práctica, evita `"Action": "*"` y `"Resource": "*"`. Usa **roles por función**, **permission boundaries** o *guardrails* organizativos (SCP, Azure Policy), **JIT** (*just-in-time*) para los privilegios elevados, y revisa periódicamente con *access analyzers* los permisos **que se conceden pero no se usan**.

> [!ANALOGY] El hotel y las tarjetas llave
> Una credencial temporal es la tarjeta del hotel: abre solo tu habitación y deja de funcionar al hacer el check-out. Una access key permanente es una llave maestra copiada que nunca caduca.
> *Dónde se rompe:* las llaves del hotel no se descubren en repositorios públicos; las access keys sí, con bots escaneando GitHub en minutos.

> [!EXAM] Inglés de examen
> - *"...an application running on a VM needs to access a bucket **without storing credentials**"* → **role / managed identity** (credenciales temporales).
> - *"...employees authenticate with their corporate credentials to the cloud console"* → **federation** (SAML/OIDC, SSO).
> - *"...grant only the permissions required"* → **least privilege**; *"...elevated access only when needed"* → **JIT / PAM**.
> - *"...**long-lived access keys** found in a public repository"* → rotar/revocar y migrar a roles.
> - **Pista:** "hard-coded credentials" nunca es la respuesta correcta.

> [!TRAP] Distractores típicos
> - "Crear un usuario con access keys para cada aplicación": peor que un rol.
> - "Usar la cuenta root con MFA para tareas administrativas diarias": la root es solo para tareas excepcionales.
> - "Dar `AdministratorAccess` temporalmente": sigue siendo violar least privilege; prefiere un rol acotado.

> [!REAL] En SecurityX
> La identidad es el eje de la [semana 07 (IAM)](../semana-07-eng-iam/teoria.md) y de Zero Trust en la [semana 06](../semana-06-arch-cloud-zt/teoria.md#zero-trust). Cuando el examen habla de *workload identity*, *secrets management* o *continuous authorization*, parte de esta sección.

> [!QUIZ] ¿Por qué una credencial temporal es mejor que una access key estática?
> Porque **caduca sola**: si se filtra, la ventana de abuso es corta. Además no hay que almacenarla ni rotarla manualmente; el proveedor la emite al asumir el rol.

## 6. Despliegue: migración, IaC, CI/CD y estrategias {#cl-despliegue}

**La idea en una frase:** en la nube la infraestructura se **describe en código**, se despliega con **pipelines** y se **sustituye en lugar de parchearse**.

> [!WHY] ¿Por qué no configurar los servidores a mano?
> Imagina que un compañero crea a mano, desde la consola web, veinte servidores siguiendo una lista de pasos. Al cabo de un mes nadie sabe si los veinte son idénticos: uno tiene un puerto abierto "para probar", otro un parche que los demás no tienen. Si hay que reproducir el entorno en otra región, empieza otra tarde de clics y de olvidos. Y si algo se rompe, no hay registro de qué cambió.
>
> La respuesta es tratar la infraestructura como si fuera software: se escribe en archivos de texto, se guarda en Git, se revisa y se aplica con herramientas. Lo que sigue en esta sección son las piezas de ese enfoque: cómo se llega a la nube, cómo se describe la infraestructura, cómo se automatiza el despliegue y cómo se publica una versión nueva sin romper nada.

**Estrategias de migración.** Mover una aplicación a la nube admite varios caminos, que se conocen como las "R" de la migración. Cloud+ y los proveedores las nombran con pequeñas variaciones, y AWS añade **Relocate** (mover VMs de VMware sin cambios); el número de "R" varía entre 5 y 7 según la fuente. Cuando el enunciado dice cuánto esfuerzo se quiere invertir o cuánto se quiere aprovechar la nube, esta tabla te dice qué estrategia toca:

| Estrategia | Qué haces | Ventaja | Inconveniente |
|---|---|---|---|
| **Rehost** (*lift-and-shift*) | Mueves la VM tal cual a IaaS | Rápido, poco riesgo de cambio | No aprovecha la nube; arrastras deuda técnica |
| **Replatform** (*lift-tinker-and-shift*) | Pequeños cambios (p. ej. BD a servicio gestionado) | Mejor coste/operación sin reescribir | Requiere pruebas |
| **Refactor / re-architect** | Rediseñas como cloud-native (microservicios, serverless) | Máximo beneficio de escala | Caro y lento |
| **Repurchase** | Sustituyes por SaaS | Menos gestión | Migración de datos, lock-in |
| **Retire / retain** | Apagas lo que sobra o lo dejas on-prem | Reduce superficie | Requiere inventario |

Antes de migrar necesitas un inventario de activos, el mapa de dependencias, los requisitos de compliance y de **data residency**, y un plan de **rollback** por si hay que volver atrás.

**Infrastructure as Code (IaC).** Describes la infraestructura en archivos de texto (Terraform, CloudFormation, Bicep, ARM; Ansible se usa más para configuración) y una herramienta los lee y crea los recursos llamando a las APIs del proveedor. Las ventajas son que el resultado es **repetible**, versionable en Git, revisable en *pull request*, auditable y comprobable con escáneres antes de desplegar.

Hay dos estilos para escribir esa descripción, y la diferencia es importante en el examen:

- **Declarativo:** describes el **estado final** ("quiero 3 VMs y esta red") y la herramienta calcula qué hay que cambiar para llegar ahí. Es el estilo de Terraform. Es **idempotente**: aplicarlo dos veces da el mismo resultado, porque la segunda vez ya no hay nada que cambiar.
- **Imperativo:** describes los **pasos** ("crea esto, luego esto") y tú te encargas del orden y de las comprobaciones. Es el estilo de los scripts de shell o de los SDK.

Y dos conceptos que aparecen siempre junto a IaC:

- **Drift:** es la diferencia entre lo que dice el código y lo que existe de verdad, normalmente porque alguien cambió algo a mano en la consola. Se detecta comparando ambos y se corrige reaplicando el código o prohibiendo los cambios manuales.
- **State file:** es el registro de lo que la herramienta cree que existe (en Terraform, por ejemplo, un archivo de estado). Contiene datos sensibles y debe protegerse.

**CI/CD.** Un pipeline automatiza el camino del código hasta producción. **Continuous Integration** compila y prueba cada cambio en cuanto alguien lo sube. **Continuous Delivery/Deployment** lo empaqueta y lo despliega, bien con una aprobación manual, bien de forma automática. Un pipeline típico es *commit → build → tests → escaneos (SAST, SCA, secretos, IaC) → artefacto firmado → despliegue a staging → producción*, y en cada etapa un fallo detiene el flujo antes de llegar a producción.

**Inmutabilidad.** La forma tradicional de actualizar es entrar al servidor y parchearlo, pero así cada servidor termina siendo ligeramente distinto de los demás. En el enfoque inmutable no se toca el servidor: **construyes una nueva imagen** (golden image / AMI / container image), la despliegas y destruyes la antigua. El resultado es que no hay *configuration drift*, el rollback es trivial y el atacante tiene menos oportunidades de persistir.

![Blue/green cambia todo el tráfico entre dos entornos completos; canary lo desplaza gradualmente a la versión nueva.](../shared/img/p-cloud-deploy.svg)

**Estrategias de despliegue.** Publicar una versión nueva siempre tiene riesgo, y cada estrategia es una forma distinta de repartirlo entre coste, velocidad y capacidad de volver atrás:

- **Blue/green:** mantienes dos entornos completos. Pruebas el nuevo (green) y **cambias todo el tráfico de golpe**. El rollback es inmediato, porque basta volver a blue. El coste es tener doble infraestructura durante el cambio.
- **Canary:** envías un **pequeño porcentaje** del tráfico a la versión nueva y lo amplías si las métricas son buenas. Si algo falla, solo lo sufre ese pequeño grupo de usuarios.
- **Rolling:** reemplazas las instancias poco a poco, por lotes. Cuesta menos, pero el rollback es más lento.
- **In-place:** actualizas sobre el mismo servidor. Es lo más sencillo, pero implica más riesgo y más downtime.

> [!EXAM] Inglés de examen
> - *"...migrate with **minimal changes** to the application"* → **rehost / lift-and-shift**; *"...take advantage of **cloud-native** features"* → refactor.
> - *"...ensure the environment can be **reproduced consistently**"* → **IaC**; *"...manual changes in the console caused **drift**"* → detectar drift y prohibir cambios manuales.
> - *"...roll back **immediately** if the new release fails"* → **blue/green**; *"...**limit the blast radius** of a faulty release"* → **canary**.
> - *"...servers are replaced rather than patched"* → **immutable infrastructure**.
> - *"...**pipeline**", "**artifact**", "**gated** deployment"*.

> [!REAL] En SecurityX
> Seguridad del pipeline, SAST/DAST/SCA/SBOM: [semana 04 (CI/CD seguro)](../semana-04-arch-resilient/teoria.md#cicd) y [semana 06](../semana-06-arch-cloud-zt/teoria.md#cicd-iac). IaC, automatización, *policy as code* y *guardrails*: [semana 09](../semana-09-eng-automation/teoria.md#iac).

> [!QUIZ] ¿Qué ventaja de seguridad aporta la infraestructura inmutable?
> Evita el **configuration drift** y los cambios manuales no auditados, hace trivial el rollback y limita la **persistencia** del atacante, porque cualquier modificación en un servidor desaparece cuando se reemplaza por una imagen limpia.

## 7. Operaciones: monitoreo, escalado, disponibilidad y costos {#cl-operaciones}

**La idea en una frase:** operar en la nube es **medir todo, reaccionar automáticamente y diseñar asumiendo que algo va a fallar**.

> [!WHY] ¿Por qué se diseña esperando el fallo?
> Cuando cuentas con miles de componentes, algo falla cada día: un disco, un nodo, a veces un datacenter entero. Intentar que nada falle nunca es carísimo e inútil. Lo que sí se puede hacer es construir de modo que un fallo no derribe el servicio: copias repartidas, instancias que se sustituyen solas y alertas que avisan antes de que lo note el cliente.
>
> Para eso hace falta ver lo que ocurre (monitoreo), crecer o encoger sin intervención (autoescalado), repartir la carga entre zonas (alta disponibilidad), tener un plan de recuperación (backup y DR) y controlar el gasto, que en la nube crece tan fácil como los recursos.

**Monitoreo y observabilidad.** *Monitoring* te dice **que algo va mal**, con umbrales y alertas sobre métricas que ya conocías. *Observability* te permite **preguntar por qué**, incluso sobre situaciones que no habías previsto. Se apoya en tres pilares:

- **Metrics:** son series numéricas en el tiempo (CPU, latencia, errores por segundo).
- **Logs:** son eventos con detalle (de la aplicación, del sistema, de los accesos).
- **Traces:** son el recorrido de una petición a través de varios servicios, para ver dónde se queda esperando.

**Logs de auditoría de la nube.** Cada proveedor registra las llamadas de **control plane**, es decir, quién creó, modificó o borró qué recurso (AWS CloudTrail, Azure Activity Log, Google Cloud Audit Logs). Son la fuente número uno para investigar el abuso de credenciales. Las buenas prácticas son activarlos en **todas las regiones**, enviarlos a una cuenta o almacén **aparte e inmutable** (para que un atacante no pueda borrar sus huellas) y alertar sobre eventos críticos, como desactivar el logging, crear access keys o cambiar políticas. Los **data plane logs** (lecturas de objetos, flow logs de red, logs de aplicación) suelen venir desactivados por defecto por su coste, así que actívalos donde importe.

**Autoescalado (autoscaling).** Un grupo de instancias crece o decrece según una métrica o una programación, de modo que pagas por la capacidad que necesitas en cada momento:

- **Horizontal (scale out/in):** más o menos instancias. Es el estándar en la nube, y exige aplicaciones **stateless**: si una instancia no guarda estado propio, da igual cuál atienda cada petición y cuál se elimine.
- **Vertical (scale up/down):** instancias más grandes o más pequeñas. Suele requerir un reinicio.
- Se combina con un **load balancer** y con *health checks* que sustituyen las instancias enfermas.

**Alta disponibilidad (HA).** Una **availability zone (AZ)** es uno o más datacenters aislados dentro de una **región**. Un diseño HA reparte la carga **en al menos dos AZ** de la misma región, lo que protege de un fallo de datacenter. Un diseño **multi-región** protege de la caída de toda una región, pero es más caro y complejo, porque exige replicar datos y hacer failover de DNS.

**Backup y DR.** Dos métricas gobiernan todo: **RPO** (*recovery point objective*: cuántos datos puedes permitirte perder) y **RTO** (*recovery time objective*: cuánto puedes tardar en volver a funcionar). Cuanto más exigentes sean, más cuesta la solución. Esta tabla ordena las estrategias de DR de la más barata y lenta a la más cara y rápida, y te permite elegir según el tiempo de caída que acepte el enunciado:

| Estrategia | Descripción | RTO/RPO |
|---|---|---|
| **Backup & restore** | Solo copias; reconstruyes al fallar | Horas |
| **Pilot light** | Núcleo mínimo (datos replicados) encendido; escalas al fallar | Decenas de minutos |
| **Warm standby** | Versión reducida funcionando | Minutos |
| **Active-active** (*multi-site*) | Todo funcionando en dos sitios | Casi cero |

**Costos y etiquetado.** La nube cambia **CAPEX por OPEX**: en lugar de una gran inversión inicial en hardware, pagas un gasto continuo por el uso. Eso exige disciplina, y de ahí salen las prácticas FinOps básicas: **tags** (etiquetas clave-valor como `owner`, `env`, `cost-center`, `data-classification`) para asignar costes y responsables, *rightsizing* (ajustar el tamaño a lo que realmente se usa), instancias reservadas o **spot** para cargas que toleran interrupciones, apagar lo que no se usa y **budgets/alertas**. Las etiquetas valen también para seguridad, porque permiten políticas, inventario y respuesta ("¿quién es el dueño de esta VM comprometida?").

> [!EXAM] Inglés de examen
> - *"...must remain available if an entire data center fails"* → **multi-AZ**; *"...if a whole region fails"* → **multi-region** / DR.
> - *"...traffic **spikes** during sales events"* → **autoscaling** (**elasticity**); *"...applications must be **stateless**"*.
> - *"...RPO of 15 minutes"* → copias o replicación al menos cada 15 min.
> - *"...investigate who deleted the resource"* → **audit log** (CloudTrail / Activity Log).
> - *"...identify the owner and cost of resources"* → **tagging**.
> - **Pista:** *"cost-effective"* + *"minutes of downtime acceptable"* → **pilot light / warm standby**, no active-active.

> [!REAL] En SecurityX
> Resiliencia, recoverability, RPO/RTO, escalado y geografía: [semana 04](../semana-04-arch-resilient/teoria.md#disponibilidad). Logging, SIEM y detección de actividad cloud: [semana 11](../semana-11-ops-siem/teoria.md). Backups inmutables ante ransomware: semana 04 y semana 12.

> [!QUIZ] Tu aplicación sobrevive a la caída de una AZ pero no a la de una región. ¿Qué has diseñado y qué te falta?
> Alta disponibilidad **multi-AZ**. Te falta un diseño **multi-región** o un plan de **DR** (por ejemplo pilot light o warm standby en otra región, con datos replicados y failover de DNS), medido contra tu RTO y RPO.

## 8. Panorama de herramientas de seguridad cloud {#cl-seguridad}

**La idea en una frase:** cada sigla de seguridad cloud responde a una pregunta distinta, y reconocer **qué pregunta responde cada una** resuelve la mayoría de las preguntas de examen.

> [!WHY] ¿Por qué hay tantas siglas?
> A medida que las empresas pasaron a la nube, fueron apareciendo problemas que los antivirus y firewalls de siempre no cubrían: configuraciones erróneas que se crean con un clic, aplicaciones SaaS que los empleados contratan sin avisar, cargas de trabajo que viven unas horas y claves repartidas por todas partes. Cada tipo de problema dio lugar a un tipo de herramienta, con su propia sigla.
>
> No hace falta memorizar productos. Basta con asociar cada sigla a la pregunta que responde, como hace la tabla siguiente.

Esta tabla es tu chuleta para el examen. Cuando el enunciado describe una necesidad, busca en la última columna la pregunta que más se parezca:

| Herramienta | En una frase | Pregunta que responde |
|---|---|---|
| **CSPM** (*Cloud Security Posture Management*) | Compara continuamente tu **configuración** de la nube con buenas prácticas y normativas | "¿Hay buckets públicos o puertos abiertos?" |
| **CWPP** (*Cloud Workload Protection Platform*) | Protege **cargas de trabajo** (VMs, contenedores, serverless): runtime, malware, vulnerabilidades | "¿Está sano lo que se ejecuta?" |
| **CNAPP** (*Cloud-Native Application Protection Platform*) | Plataforma que **unifica** CSPM, CWPP, IaC scanning y más, con contexto | "¿Cuál es el riesgo combinado de esta app?" |
| **CASB** (*Cloud Access Security Broker*) | Intermediario entre usuarios y **servicios SaaS**: visibilidad, DLP, control de acceso, shadow IT | "¿Qué apps SaaS usan mis empleados y qué datos suben?" |
| **KMS** (*Key Management Service*) | Servicio gestionado para **crear, rotar y controlar** claves de cifrado | "¿Quién puede usar esta clave y cuándo se rota?" |
| **HSM** (*Hardware Security Module*) | Dispositivo certificado (p. ej. FIPS 140) donde las claves **nunca salen** en claro | "¿Necesito custodia certificada de claves?" |
| **Secrets manager** | Almacena y rota secretos de aplicación (contraseñas, tokens) | "¿Dónde dejo la credencial de la BD sin ponerla en el código?" |
| **Vulnerability management** | Escanea imágenes, VMs, contenedores y registros; prioriza por exposición | "¿Qué CVE tiene mi flota y cuáles son alcanzables?" |
| **SIEM / CDR** | Correlación de logs y detección y respuesta en cloud | "¿Hay actividad anómala ahora?" |
| **WAF / DDoS protection** | Filtran tráfico web y volumétrico en el borde | "¿Cómo freno ataques a la aplicación?" |

**Gestión de vulnerabilidades en la nube.** Cambia respecto al on-premises por tres razones. Primera, los activos son **efímeros** (una VM puede vivir horas), así que se escanea la **imagen o artefacto** en el pipeline (*shift left*, es decir, lo antes posible) además de la flota ya desplegada. Segunda, los agentes o los escaneos **agentless** (que leen snapshots de disco por API) dan visibilidad sin tocar la máquina. Tercera, se prioriza por **exposición** (¿está en Internet? ¿tiene un rol poderoso?) y no solo por CVSS.

**Compliance.** Son los marcos que verás nombrados en los escenarios:

- **PCI DSS:** protege los datos de tarjetas de pago. Exige segmentar el entorno de datos de tarjeta (CDE), cifrar y registrar logs.
- **SOC 2:** es un informe de auditoría (AICPA) sobre un proveedor de servicios, que evalúa los criterios de seguridad (obligatorio), disponibilidad, confidencialidad, integridad de procesamiento y privacidad. **Type I** evalúa el *diseño* de los controles en una fecha concreta; **Type II** evalúa además su *eficacia operativa* durante un periodo (normalmente de 6 a 12 meses), por eso da más garantía. Es lo que pides a tus proveedores.
- **ISO/IEC 27001:** es una certificación, emitida por un organismo acreditado, de un **ISMS** (sistema de gestión de seguridad de la información), y se renueva con auditorías periódicas.
- Otros: **HIPAA** (salud, EE. UU.), **GDPR** (datos personales en la UE), **FedRAMP** (cloud para el gobierno de EE. UU.).

Un matiz clave: que el proveedor tenga la certificación **no** convierte tu carga en conforme. Su alcance cubre su parte del modelo de responsabilidad compartida, y la tuya debes demostrarla tú.

> [!EXAM] Inglés de examen
> - *"...continuously **detect misconfigurations**, such as public buckets"* → **CSPM**.
> - *"...protect **workloads** at runtime"* → **CWPP**; *"...a **single platform** that combines posture, workload protection and IaC scanning"* → **CNAPP**.
> - *"...discover **shadow IT** and enforce DLP on SaaS applications"* → **CASB**.
> - *"...**customer-managed keys** ... **FIPS 140-3** validated"* → KMS respaldado por **HSM**.
> - *"...third-party attestation of controls"* → **SOC 2 Type II**.
> - **Trampa:** CASB no es un firewall y no gestiona la configuración de IaaS (eso es CSPM).

> [!REAL] En SecurityX
> CASB, shadow IT y estrategias de control: [semana 06 (CASB)](../semana-06-arch-cloud-zt/teoria.md#casb) y [control strategies](../semana-06-arch-cloud-zt/teoria.md#control-strategies). Compliance, auditorías y marcos: [semana 02](../semana-02-grc/teoria.md). Gestión de vulnerabilidades y scanners: [semana 04](../semana-04-arch-resilient/teoria.md#scanner-collectors).

> [!QUIZ] Un auditor pide demostrar que ningún bucket es público de forma continua, no solo en la auditoría anual. ¿Qué herramienta?
> **CSPM** (o la capacidad de postura de un CNAPP): evalúa de forma continua la configuración contra una política y alerta o remedia automáticamente cuando aparece una desviación.

## 9. Troubleshooting cloud: los fallos de siempre {#cl-troubleshooting}

**La idea en una frase:** en cloud, los problemas se repiten en un puñado de categorías; si recorres una **lista de comprobación de afuera hacia adentro**, casi siempre lo encuentras rápido.

Cuando algo falla, la tentación es tocar cosas al azar. Funciona mucho mejor un método ordenado: (1) identifica el síntoma exacto y qué cambió justo antes; (2) comprueba **identidad**, luego **red**, luego **aplicación**; (3) cambia una sola cosa cada vez, para saber qué arregló el problema; y (4) documenta lo que hiciste.

Esta tabla relaciona el síntoma que ves con su causa más probable y con la forma de confirmarla. Úsala como lista de comprobación cuando un escenario describa un error y pida el diagnóstico:

| Síntoma | Causa típica | Cómo se diagnostica |
|---|---|---|
| `AccessDenied` / `403` / `Unauthorized` | Política IAM sin el permiso, **deny explícito**, límite de organización, o rol equivocado | Mira el mensaje y el **audit log** (qué principal, qué acción, qué recurso); simulador de políticas |
| Timeout al conectar | **Security group** o **NACL** sin la regla (o NACL sin regla de retorno) | Revisar SG, NACL y *flow logs* (REJECT) |
| Llegas a la subnet pero no a Internet | **Route table** sin ruta a NAT/IGW; NAT mal ubicado; sin IP pública | `traceroute`, tablas de rutas, flow logs |
| No resuelve nombres | **DNS**: zona privada no asociada a la VPC, registro erróneo, resolver bloqueado (UDP/TCP 53) | `nslookup` / `dig` desde la instancia |
| Errores TLS/tokens "not yet valid" | **NTP**: reloj desviado; los certificados y tokens dependen de la hora | Revisar sincronización de hora |
| `LimitExceeded`, no se crean recursos | **Cuotas y límites** del servicio o de la región/cuenta | Consola de cuotas; solicitar aumento |
| Despliegue falla | Error de sintaxis o de dependencias en IaC, falta de permisos del pipeline, *drift*, recurso con nombre duplicado | Log del pipeline, `plan` de la herramienta IaC |
| Rendimiento degradado | Autoescalado mal configurado, *noisy neighbor*, cuello de botella en BD | Métricas, trazas |

**Dos reglas útiles.** Si es un **timeout**, piensa en **red** (SG, NACL, rutas): el paquete ni siquiera llega o no vuelve. Si es un **403/denied**, piensa en **identidad**: llegaste, pero no te dejan pasar. Y "Connection refused" suele indicar que llegaste a la máquina, pero nadie escucha en ese puerto.

**Credenciales filtradas.** Es el incidente cloud más típico. Una *access key* acaba en un repositorio público, un log o una captura de pantalla, y en minutos hay bots probándola. Se trata en dos momentos, primero detectar y luego responder.

- **Detección:** *secret scanning* en el repositorio y en el pipeline (pre-commit, CI), avisos del proveedor, **anomalías en los audit logs** (uso desde una IP o región inusual, creación de recursos caros como mineros de criptomonedas, llamadas `List*` masivas de reconocimiento) y alertas de gasto.
- **Respuesta, en este orden:** (1) **desactivar o revocar** la credencial inmediatamente y **invalidar las sesiones** activas derivadas, porque cada minuto cuenta; (2) revisar el **audit log** para ver qué hizo el atacante; (3) **contener**: revertir los recursos y roles creados y aislar instancias; (4) **rotar** cualquier secreto al que tuviera acceso; (5) erradicar la causa raíz, migrando a **roles/credenciales temporales** y añadiendo secret scanning; (6) extraer las lecciones aprendidas. Borrar el commit del repo **no basta**: el secreto ya está comprometido, y sigue en el historial y en copias.

> [!EXAM] Inglés de examen
> - *"...a developer **accidentally committed** access keys to a public repository. Which of the following should be done **FIRST**?"* → **revoke/deactivate** the keys (no borrar el commit, no "avisar al equipo" primero).
> - *"...users receive **access denied** after a policy change"* → política/IAM; *"...connection **timed out**"* → red.
> - *"...certificate **not yet valid** / authentication failures in only one region"* → **time synchronization (NTP)**.
> - *"...**quota** / **service limit** reached"*.
> - Verbos: **revoke**, **rotate**, **contain**, **audit**, **remediate**.

> [!TRAP] Distractores típicos
> - "Eliminar el repositorio" o "reescribir el historial de Git" como primer paso: tarde y no invalida la clave.
> - Abrir un SG a `0.0.0.0/0` "para ver si funciona": soluciona el síntoma creando una exposición.
> - Culpar al proveedor sin revisar la política IAM.

> [!REAL] En SecurityX
> Respuesta a incidentes en cloud, forense y detección: [semana 12](../semana-12-ops-hunting-ir/teoria.md) y [semana 11](../semana-11-ops-siem/teoria.md). La higiene de secretos y escaneo de secretos en CI/CD: [semana 04](../semana-04-arch-resilient/teoria.md#cicd) y [semana 09](../semana-09-eng-automation/teoria.md).

> [!QUIZ] Una app recibe `403` al leer un bucket justo después de que alguien añadiera una política con un `Deny` a un rol. Al borrar la política la `403` se mantiene. ¿Qué compruebas?
> Que **no haya otro deny** efectivo: políticas del bucket, límites de permisos (*permission boundary*), políticas de organización (SCP) o una condición (IP, MFA, VPC endpoint). Un **deny explícito** en cualquier capa vence a todos los allow. El audit log indica cuál bloquea.

## 10. Dónde lo usarás en SecurityX {#cl-securityx}

Para cerrar el módulo, esta tabla te dice qué debes llevar contigo de cada bloque y en qué semana del curso lo vas a necesitar. Si algún tema de la columna central todavía te suena a ruido, vuelve a su sección antes de seguir.

| Tema de este módulo | Lo que ya debes saber | Dónde lo usarás |
|---|---|---|
| Modelos y responsabilidad compartida | Quién gestiona qué en IaaS/PaaS/SaaS | [Semana 06](../semana-06-arch-cloud-zt/teoria.md#shared-responsibility), [semana 02](../semana-02-grc/teoria.md) (riesgo de terceros) |
| Virtualización y contenedores | Hipervisor 1 vs 2, VM vs contenedor, qué hace K8s | [Semana 06](../semana-06-arch-cloud-zt/teoria.md#containers), semana 08 |
| Almacenamiento y datos | Block/file/object, snapshots vs backup, cifrado y claves | [Semana 06](../semana-06-arch-cloud-zt/teoria.md#cloud-data), [semana 04](../semana-04-arch-resilient/teoria.md#recoverability) |
| Redes cloud | VPC, subnets, SG vs NACL, NAT, private endpoint, peering | [Semana 06](../semana-06-arch-cloud-zt/teoria.md#zt-network), [semana 04](../semana-04-arch-resilient/teoria.md#firewall) |
| IAM cloud | Roles, credenciales temporales, federación, least privilege | [Semana 07](../semana-07-eng-iam/teoria.md), [semana 06](../semana-06-arch-cloud-zt/teoria.md#zero-trust) |
| IaC, CI/CD, estrategias de despliegue | Declarativo, drift, inmutabilidad, blue/green, canary | [Semana 09](../semana-09-eng-automation/teoria.md#iac), [semana 04](../semana-04-arch-resilient/teoria.md#cicd) |
| Operaciones y DR | Logs de auditoría, autoescalado, multi-AZ, RPO/RTO | [Semana 04](../semana-04-arch-resilient/teoria.md#disponibilidad), [semana 11](../semana-11-ops-siem/teoria.md) |
| Herramientas y compliance | CSPM, CWPP, CNAPP, CASB, KMS/HSM, PCI DSS, SOC 2, ISO 27001 | [Semana 06](../semana-06-arch-cloud-zt/teoria.md#casb), [semana 02](../semana-02-grc/teoria.md) |
| Troubleshooting y credenciales filtradas | IAM vs red, NTP, cuotas, revocar primero | [Semana 12](../semana-12-ops-hunting-ir/teoria.md), semana 11 |

## Resumen en inglés (Read it like the exam) {#resumen-en}

Cloud services are delivered as **IaaS**, **PaaS** or **SaaS**, and the **shared responsibility model** says the customer always owns its **data and identities**, while the provider secures the underlying infrastructure. **Hybrid** and **multi-cloud** architectures add flexibility and reduce **vendor lock-in**, but also complexity.

**Hypervisors** (type 1 runs on bare metal) host **VMs**, whereas **containers** share the host kernel, start faster and are orchestrated by **Kubernetes**. For storage, use **block** for databases, **file** for shared volumes and **object** for scalable, API-driven data. **Snapshots** and **replication** are not a substitute for a tested **backup**; **immutable** copies and **object lock** help against ransomware, and **crypto-shredding** destroys data by deleting its key.

A **VPC** is divided into **public** and **private subnets**; a **route table** and an **Internet gateway** make a subnet public, while a **NAT gateway** gives private workloads outbound-only access. **Security groups** are stateful and instance-level; **NACLs** are stateless and subnet-level. **Private endpoints** keep traffic to PaaS services off the Internet.

**Identity is the new perimeter**: prefer **roles** and **temporary credentials** over static keys, **federate** with the corporate IdP, enforce **least privilege** and protect the root account. Deploy with **IaC**, **CI/CD** and **immutable infrastructure**, using **blue/green** for instant rollback or **canary** to limit the blast radius. Operate with **audit logs**, **autoscaling**, multi-AZ design, and **RPO/RTO**-driven DR. **CSPM** finds misconfigurations, **CWPP** protects workloads, **CNAPP** unifies them, and **CASB** governs SaaS. When credentials leak, **revoke first**, then investigate, contain and rotate.

## Glosario {#glosario}

:::glossary p-cloud

## Cobertura {#cobertura}

| Dominio oficial Cloud+ (CV0-004) | Qué se cubre aquí | Qué se omite a propósito |
|---|---|---|
| **Cloud Architecture (23 %)** | Modelos de servicio y despliegue, responsabilidad compartida, virtualización, contenedores, tipos de almacenamiento, redes VPC, DNS y CDN ([§1](#cl-modelos) a [§4](#cl-red)) | Dimensionamiento fino, tipos de instancia, protocolos de almacenamiento (iSCSI, FC) y diseño de datacenter |
| **Deployment (19 %)** | Estrategias de migración, IaC declarativa, CI/CD, inmutabilidad, blue/green y canary ([§6](#cl-despliegue)) | Herramientas y sintaxis de proveedor concretas, aprovisionamiento de hardware, *cloud bursting* detallado |
| **Operations (17 %)** | Observabilidad, logs de auditoría, autoescalado, HA, backup y DR, costos y tags ([§7](#cl-operaciones)) | Gestión de capacidad, parcheo operativo, ciclos de vida de ITSM, FinOps avanzado |
| **Security (19 %)** | IAM, cifrado y claves, CSPM/CWPP/CNAPP/CASB, KMS/HSM, vulnerabilidades y compliance ([§3](#cl-almacenamiento), [§5](#cl-iam), [§8](#cl-seguridad)) | Hardening por proveedor, detalle de cada marco regulatorio, controles físicos |
| **DevOps Fundamentals (10 %)** | Pipelines, IaC, control de versiones y despliegue continuo en concepto ([§6](#cl-despliegue)) | Escritura de código, YAML o Terraform; APIs y SDKs; GitOps profundo |
| **Troubleshooting (12 %)** | Permisos, red, DNS/NTP, cuotas, despliegues fallidos y credenciales filtradas ([§9](#cl-troubleshooting)) | Diagnóstico de rendimiento de bajo nivel y de licenciamiento |
