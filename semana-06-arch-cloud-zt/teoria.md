# Semana 06 — Seguridad cloud y Zero Trust (Cloud security & Zero Trust)

> [!KEY] Qué vas a dominar
> Cómo se reparte la seguridad en la nube, cómo se controla el uso de SaaS (CASB), cómo se blinda la infraestructura que nace del código (Terraform, Ansible, contenedores, Kubernetes, serverless, APIs) y cómo se protegen datos y claves. Después, Zero Trust: quién decide, quién ejecuta y dónde se aplica cada acceso (NIST SP 800-207), y cómo pasar de la VPN a ZTNA, microsegmentación y SASE.
> **Objetivos CAS-005:** 2.5 (*Given a scenario, securely implement cloud capabilities in an enterprise environment*) · 2.6 (*Given a scenario, integrate Zero Trust concepts into system architecture design*)

:::toc

## 0. Fundamentos previos {#fundamentos}

Esta semana mezcla dos mundos que se apoyan el uno en el otro: la nube, donde la infraestructura se crea con llamadas a una API, y Zero Trust, donde la red deja de ser la fuente de confianza. Antes de entrar, comprueba que dominas los cinco conceptos de la tabla, porque los vamos a usar en casi todas las secciones.

> [!TIP] Repaso exprés
> Si algo de esta sección te suena nuevo, repásalo en la Semana 00: [Cloud+ · modelos y responsabilidad compartida](../semana-00-nivelacion/teoria-cloud-plus.md#cl-modelos) · [Cloud+ · redes en la nube](../semana-00-nivelacion/teoria-cloud-plus.md#cl-red) · [Cloud+ · identidad cloud](../semana-00-nivelacion/teoria-cloud-plus.md#cl-iam) · [Network+ · VPN y WAN](../semana-00-nivelacion/teoria-network-plus.md#np-wan).

| Concepto | Qué necesitas recordar |
|---|---|
| **IaaS / PaaS / SaaS** | Infraestructura, plataforma o aplicación «como servicio»: define qué capas gestionas tú (§1) |
| **Control plane vs data plane** | La API de gestión (crear, borrar, dar permisos) frente al tráfico de la aplicación: quien controla la API controla tu infraestructura |
| **IAM policy** | *Principal* (quién) + *action* (qué hace) + *resource* (sobre qué) + *condition* (bajo qué circunstancias); un *explicit deny* gana siempre |
| **VPC/VNet, security group, NACL** | Red virtual; el SG es *stateful* y solo permite; la NACL es *stateless* y permite o deniega |
| **Instance metadata service** | Endpoint local `169.254.169.254` con credenciales temporales de la instancia (§8.5) |

> [!REMEMBER] Dos frases que ordenan la semana
> 1. En la nube **todo es una llamada a una API autenticada**: proteger identidades, permisos y configuración es proteger la infraestructura.
> 2. Zero Trust es dejar de dar confianza por **ubicación de red** y decidir cada acceso con política dinámica.

## 1. Shared responsibility model {#shared-responsibility}

Cuando una empresa migra su base de datos a la nube, alguien tiene que seguir parcheando, cifrando y decidiendo quién entra. La pregunta es quién, y la respuesta cambia según el tipo de servicio. El **[[shared responsibility model|modelo de responsabilidad compartida]]** es el reparto por capas de la seguridad entre el proveedor (el CSP, *Cloud Service Provider*) y tú. Cuanto más «as a service» es lo que contratas, más capas asume el proveedor, pero **datos, identidades y configuración del servicio son siempre tuyos**.

> [!ANALOGY] Local vacío, piso amueblado y hotel
> **IaaS** es alquilar un local vacío: el dueño responde de la estructura y las acometidas, y tú pones las cerraduras y la alarma. **PaaS** es un piso amueblado: la cocina es del dueño, pero tú decides a quién das llave. **SaaS** es un hotel: te lo da casi todo hecho, pero tú decides a quién das copia de la tarjeta de tu habitación.
> *Dónde se rompe:* en un hotel no puedes dejar tu habitación «abierta para cualquiera»; en SaaS sí (un enlace *anyone with the link*), y esa decisión es solo tuya.

Esa es la intuición. La realidad es que el reparto se aplica sobre una pila de capas concretas: instalaciones físicas, hardware, red, hipervisor, sistema operativo, runtime, aplicación, datos e identidades. En IaaS el proveedor llega hasta el hipervisor y tú empiezas en el sistema operativo invitado. En PaaS tú solo traes aplicación y datos. En SaaS traes solo datos y accesos. Lo que nunca se mueve de tu lado es lo que el proveedor no puede saber: qué datos son sensibles, quién debe verlos y cómo se configura el servicio.

> [!HOW] Cómo se aplica
> 1. Clasifica cada servicio que usas (una VM es IaaS; RDS, PaaS; Microsoft 365, SaaS) y asigna un dueño a cada capa del diagrama, de modo que no quede ninguna sin responsable.
> 2. Verifica la parte del proveedor con **attestations**, que son informes de auditoría independientes (SOC 2 Type II, ISO/IEC 27001, CSA STAR), y con el contrato. No basta con fiarse de su web comercial.
> 3. Controla y monitoriza la parte tuya con CSPM (que revisa la configuración de tus cuentas), logs y revisiones de acceso. Las capas *shared*, donde ambos intervienen, van a una matriz RACI que dice quién ejecuta, quién responde, quién es consultado y quién es informado.

![Shared responsibility model: datos, identidades y configuración del servicio son siempre del cliente; las capas inferiores pasan al proveedor de IaaS a SaaS](../shared/img/w06-shared-responsibility.svg)

> [!WHY] ¿Por qué el proveedor no puede hacer tu parte?
> Imagina que el proveedor decidiera por ti quién ve cada archivo. Tendría que conocer tu organigrama, tus contratos y tu normativa, y no los conoce. Te da los controles (cifrado, permisos, bloqueo público), pero **configurarlos es tu trabajo**. Por eso casi todas las brechas cloud son *misconfigurations* del cliente y no fallos de la infraestructura del proveedor.

> [!REAL] Bloquear el acceso público a S3 en toda la cuenta
> Desde abril de 2023 los buckets nuevos nacen con *Block Public Access*; los antiguos y los cambios manuales siguen siendo cosa tuya:
> ```bash
> aws s3control put-public-access-block --account-id 111122223333 \
>   --public-access-block-configuration \
>   BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
> ```

> [!EXAM] Cómo lo verás en inglés
> - *security **of** the cloud* (proveedor) vs *security **in** the cloud* (cliente); *a fully managed service*.
> - *"In IaaS, who patches the guest OS?"* → the customer (en PaaS, the provider). *"Data classification and user access in SaaS"* → siempre el cliente.
> - **Pista:** *publicly accessible / misconfigured* → fallo del cliente.

> [!TRAP] Distractores típicos
> - «El proveedor cifra por defecto, así que los datos están protegidos»: un bucket público entrega los objetos ya descifrados a cualquiera que los pida.
> - «Al pasar a SaaS transferimos la responsabilidad»: se delegan tareas, pero no la **accountability** (la rendición de cuentas) ante el regulador.

> [!QUIZ] Migras SQL Server de una VM (IaaS) a una base de datos gestionada (PaaS). ¿Qué deja de ser tuyo y qué no?
> Dejas de parchear el SO y el motor. Sigues gestionando usuarios y permisos de la base de datos, la clasificación y las claves de cifrado y, en parte, la red (private endpoint, firewall del servicio).

## 2. CASB y shadow IT {#casb}

Piensa en una empresa donde cada departamento contrata sus propias herramientas SaaS con una tarjeta, y donde los empleados suben archivos a servicios que IT ni conoce. El firewall clásico sirve de poco: el tráfico va cifrado por HTTPS hacia dominios legítimos y los datos viven en servidores ajenos. Para recuperar el control nació el **Cloud Access Security Broker (CASB)**, un punto de control entre usuarios y servicios cloud que aporta visibilidad, cumplimiento, DLP (*Data Loss Prevention*, prevención de pérdida de datos) y detección de amenazas. **Lo que ve y lo que puede bloquear depende de cómo se conecta**: en línea (*proxy*) o fuera de banda (*API*).

> [!ANALOGY] Aduana, portero y auditor
> El **forward proxy** es la aduana de salida de tu casa: todo lo que sale de tus equipos pasa por ella, vaya adonde vaya. El **reverse proxy** es el portero del edificio del proveedor: controla a cualquiera que entre, venga de donde venga, pero solo en ese edificio. El **API-based CASB** es el auditor con llave del archivo: ve lo que hay y lo que pasó, pero actúa después.
> *Dónde se rompe:* el auditor no tarda días, actúa en minutos (*near real time*), aunque nunca antes de la acción.

![CASB deployment modes: forward proxy, reverse proxy, API-based y shadow IT discovery](../shared/img/w06-casb-modes.svg)

### 2.1 Proxy-based CASB: forward y reverse {#casb-proxy}

Un **proxy** es un intermediario: recibe la petición en nombre de otro, la inspecciona y la reenvía. Según de quién sea el intermediario (de tu lado o del lado del servicio), tienes forward o reverse. Fíjate en que en ambos casos el tráfico pasa **por** el CASB, y por eso se llaman *inline* (en línea) y pueden bloquear antes de que la acción se complete.

> [!HOW] Forward proxy (inline, desde el equipo)
> 1. Un agente instalado en el equipo, un archivo PAC (que le dice al navegador por qué proxy salir) o el SWG (*Secure Web Gateway*, pasarela web segura) envían el tráfico del equipo gestionado al CASB. El CASB hace **TLS inspection**: abre el HTTPS y lo vuelve a cifrar, y para ello el equipo debe confiar en la CA (*Certificate Authority*) del CASB.
> 2. Con el tráfico ya legible, identifica la app, la **instancia** (el tenant corporativo o una cuenta personal) y la actividad (login, upload, share).
> 3. Aplica la política en línea: permitir, bloquear, avisar al usuario (*coaching*) o activar DLP. Ve **todas** las apps, también las no sancionadas, pero exige controlar el endpoint (no cubre BYOD sin agente) y puede romper apps con *certificate pinning*, que rechazan cualquier certificado distinto del suyo.

> [!HOW] Reverse proxy (inline, delante de la app)
> 1. El usuario abre la app sancionada y esta lo redirige al **IdP** (*Identity Provider*, el sistema que autentica, por SAML u OIDC). El IdP, con *conditional access*, envía la sesión a través del CASB en lugar de directamente a la app.
> 2. El CASB reescribe las URL (*URL rewriting*) de las respuestas para que cada clic siguiente vuelva a pasar por él.
> 3. Aplica **session controls**: bloquear descargas en equipos no gestionados, dejar solo lectura o poner marcas de agua. No necesita agente, así que es ideal para BYOD. A cambio, solo cubre apps sancionadas federadas con el IdP, y el *URL rewriting* puede romper algunas funciones.

### 2.2 API-based CASB {#casb-api}

El problema de los proxies es que solo ven lo que pasa por ellos a partir de hoy. ¿Y los miles de archivos que ya estaban compartidos públicamente en el SaaS antes de desplegar nada? Para eso existe el modo API, que no se pone en medio del tráfico sino que habla directamente con el servicio.

> [!HOW] Fuera de banda, contra el tenant
> 1. Un administrador autoriza al CASB (consentimiento OAuth) en la API del tenant SaaS, igual que autorizas a una app móvil a leer tu calendario.
> 2. El CASB escanea lo que **ya existe** (archivos, permisos de compartición, configuración, logs), incluido lo anterior a su despliegue. Así detecta PII compartida con *anyone with the link*, malware o apps OAuth con permisos excesivos.
> 3. Remedia por API: quita el enlace, pone el archivo en cuarentena o suspende la sesión. Vale para cualquier dispositivo, pero **no bloquea en línea**, depende de la API del proveedor y no descubre shadow IT.

> [!WHY] ¿Por qué los productos son *multimode*?
> Ningún modo lo ve todo: la API da el histórico, el proxy da el tiempo real y el *discovery* encuentra lo desconocido. Por eso hoy los tres vienen juntos en plataformas SSE (§17).

> [!REAL] PAC file que manda el tráfico cloud al proxy
> ```javascript forward proxy vía PAC
> function FindProxyForURL(url, host) {
>   if (shExpMatch(host, "*.corp.local")) return "DIRECT";
>   return "PROXY casb-proxy.example.net:8080";
> }
> ```

> [!EXAM] Cómo lo verás en inglés
> - *"Block downloads from **unmanaged devices** in real time **without an agent**"* → **reverse proxy**.
> - *"Scan files **already stored** in the tenant"* → **API-based**. *"Prevent uploads to **personal** cloud storage from corporate laptops"* → **forward proxy**.
> - *"Identify **unsanctioned** cloud applications"* → **shadow IT discovery** por logs.

> [!TRAP] Distractores típicos
> - «El CASB API bloqueará la subida en tiempo real»: actúa después de la acción.
> - «El reverse proxy descubre shadow IT»: solo ve lo que redirige tu IdP, así que lo no sancionado le es invisible.

> [!QUIZ] Contratistas deben usar el CRM corporativo desde portátiles personales, sin poder descargar informes. ¿Qué modo?
> **Reverse proxy** con el IdP: *session controls* sin instalar nada (el API no bloquea en línea; el forward proxy necesita agente).

### 2.3 Shadow IT detection {#shadow-it}

¿Cuántas aplicaciones usa de verdad tu empresa? Casi nadie lo sabe con exactitud. **Shadow IT** es todo servicio usado sin aprobación de IT: un SaaS pagado con una tarjeta de departamento, almacenamiento personal, chatbots de IA, una cuenta cloud «de pruebas». El problema de fondo es que no puedes proteger ni investigar lo que ignoras.

> [!STEPS] Detectar y responder
> 1. **Visibilidad primero:** sube al *discovery* del CASB los logs que ya tienes (firewall, proxy, SWG, DNS), porque ahí quedan los dominios a los que se conecta tu gente. Añade los consentimientos OAuth del IdP, los gastos y un CSPM para encontrar cuentas cloud desconocidas.
> 2. Decide app por app, junto con su dueño: **sancionar**, tolerar con controles o **bloquear**, ofreciendo siempre una alternativa aprobada para que la gente no vuelva a esquivarte.
> 3. Aplica la decisión con forward proxy/SWG + DLP y sigue monitorizando, porque el shadow IT reaparece.

**Pista:** *"What should the team do **FIRST**?"* → *gain visibility*; bloquear todo lo no categorizado rompe procesos legítimos.

## 3. CI/CD, infraestructura como código y cadena de suministro {#cicd-iac}

Hace años, montar un servidor era abrir una consola y hacer clic. Hoy la infraestructura **es código**: se describe en archivos, se revisa como cualquier otro cambio y se despliega con un pipeline. Eso tiene una ventaja enorme, porque puedes revisar y bloquear antes de que algo exista. Y una consecuencia incómoda: **quien controla el pipeline controla producción**.

![Secure IaC pipeline: puertas de control en CI/CD, remote state cifrado con bloqueo, Ansible y detección de drift](../shared/img/w06-iac-pipeline.svg)

### 3.1 CI/CD pipeline en la nube {#cicd}

> [!ANALOGY] Cadena de montaje con inspectores
> Cada estación (commit, build, test, despliegue) tiene un inspector que puede parar la línea. Si llega un coche defectuoso al concesionario, es que alguien no inspeccionó… o que el coche entró por la puerta de atrás (un cambio manual).

En la realidad, un **pipeline CI/CD** (*Continuous Integration / Continuous Delivery*) es un conjunto de trabajos definidos en un archivo (por ejemplo un YAML en el repositorio) que un servidor ejecuta en cada cambio: compila, prueba y despliega. Los controles que el examen espera son estos: **branch protection** y revisión obligatoria; **secret scanning**, SAST, SCA + SBOM e IaC scanning (Checkov, Trivy) en cada build; **separation of duties** (quien escribe no aprueba producción); **credenciales efímeras** con **OIDC workload identity federation** en vez de *access keys* de larga duración; y artefactos firmados con su procedencia (SLSA).

La federación OIDC resuelve un problema muy concreto: si el pipeline necesita desplegar en tu cuenta cloud, la solución ingenua es guardar una clave de acceso como secreto, y esa clave puede filtrarse y no caduca. Con OIDC, el proveedor del pipeline emite un token firmado que dice «soy este repositorio, en esta rama», y la nube lo cambia por credenciales temporales.

> [!REAL] GitHub Actions asume un rol de AWS sin claves guardadas
> ```yaml
> permissions:
>   id-token: write    # permite pedir un token OIDC
>   contents: read
> steps:
>   - uses: aws-actions/configure-aws-credentials@v4
>     with:
>       role-to-assume: arn:aws:iam::111122223333:role/gha-deploy
>       aws-region: eu-west-1
> ```
> La *trust policy* del rol solo acepta tokens de ese repositorio y esa rama.

### 3.2 Terraform {#terraform}

**Terraform** es IaC (*Infrastructure as Code*) **declarativa**: en lugar de escribir los pasos para construir la red, describes cómo quieres que quede. Escribes el estado deseado en archivos `.tf`, Terraform lo compara con lo que existe (gracias al **state file**) y calcula un plan que luego aplica.

> [!ANALOGY] Plano, inventario y obra
> Los `.tf` son el plano; el **state** es el inventario de lo construido, con el identificador real de cada pieza… y a veces con las llaves apuntadas en el margen. `plan` es el presupuesto y `apply`, la obra.
> *Dónde se rompe:* si alguien tira un tabique sin avisar (un cambio en la consola), el inventario deja de coincidir con la realidad: eso es **drift**.

Fíjate en que el state no es una metáfora: es un archivo JSON (por defecto `terraform.tfstate`) donde Terraform apunta, para cada recurso, qué ID real tiene en la nube y con qué atributos se creó. Sin él, Terraform no sabría qué existe ya.

> [!HOW] Qué ocurre en cada paso
> 1. `terraform init` descarga los providers (los plugins que saben hablar con cada nube) y conecta con el **backend** donde vive el state. Después, `terraform plan -out=tfplan` compara la realidad con el código y guarda el diff exacto.
> 2. **Policy as code** (OPA/Conftest o Sentinel) evalúa el plan en JSON; un *deny* detiene el pipeline antes de crear nada.
> 3. Otra persona aprueba y `terraform apply tfplan` aplica **exactamente** lo aprobado, ni una línea más.
> 4. Mientras tanto, el backend mantiene el **lock** durante la operación, para que dos ejecuciones no se pisen, y versiona el state.

**El state guarda valores sensibles en texto claro** (contraseñas, claves privadas generadas). `sensitive = true` solo los oculta en la salida del CLI: **siguen en el state y en el plan**. Los valores `ephemeral` (Terraform 1.10+) y los *write-only arguments* (1.11+) no se persisten, si el provider los soporta. Por eso el state va a un **remote backend** cifrado, versionado, con **state locking** y acceso mínimo y auditado.

> [!REAL] Backend remoto, plan revisable y una política
> ```hcl backend.tf
> terraform {
>   backend "s3" {
>     bucket       = "acme-tfstate-prod"
>     key          = "network/terraform.tfstate"
>     region       = "eu-west-1"
>     encrypt      = true                  # cifra state y lock
>     kms_key_id   = "arn:aws:kms:eu-west-1:111122223333:key/EXAMPLE"
>     use_lockfile = true                  # lock nativo en S3 (el de DynamoDB está deprecado)
>   }
> }
> ```
> ```bash
> terraform plan -out=tfplan && terraform show -json tfplan > plan.json
> conftest test plan.json              # políticas Rego de ./policy
> terraform plan -refresh-only         # ¿alguien cambió algo a mano?
> ```
> ```rego policy/s3.rego
> package main
> deny contains msg if {
>   some rc in input.resource_changes
>   rc.type == "aws_s3_bucket_public_access_block"
>   rc.change.after.block_public_acls == false
>   msg := sprintf("%s: block_public_acls must be true", [rc.address])
> }
> ```

**Drift:** si el plan dice *"Objects have changed outside of Terraform"*, alguien tocó la consola. Lleva el cambio al código (o revíertelo) y deja la consola de producción en solo lectura. Los **módulos** de terceros son *supply chain*: fija su versión y sírvelos desde un registro privado. **Sentinel** es el *policy as code* de HCP Terraform/Enterprise (que también admiten OPA); **OPA/Conftest** sirve en cualquier pipeline.

> [!WHY] ¿Por qué tanto cuidado con state y plan?
> El state es a la vez el mapa y el llavero de tu infraestructura, así que quien lo lee sabe qué tienes y con qué credenciales se creó. El plan guardado, por su parte, garantiza que lo que se revisó es exactamente lo que se aplica.

> [!EXAM] Cómo lo verás en inglés
> - *"The state file contains **plaintext** credentials"* → backend remoto cifrado + **rotar**; *"two concurrent applies corrupted the state"* → **state locking**.
> - *"Modified **outside of** the IaC tool"* → **drift**; *"ensure no public storage is ever **provisioned**"* → **policy as code** (§9).

> [!TRAP] Distractores típicos
> - «Marca la variable `sensitive` para cifrarla en el state»: no cifra nada.
> - «Añade `terraform.tfstate` al `.gitignore`»: no borra el historial ni invalida el secreto; hay que purgar **y** rotar. Y `terraform refresh` (deprecado) no corrige el drift: solo reescribe el state.

> [!QUIZ] Aparece `terraform.tfstate` en un repositorio Git con la contraseña maestra de la base de datos. ¿Tres acciones?
> **Rotar** la contraseña; mover el state a un **remote backend** cifrado, versionado, con locking y acceso mínimo; y **purgar** el archivo del historial.

### 3.3 Ansible {#ansible}

Terraform crea los servidores, pero ¿quién configura lo que hay **dentro** de ellos (paquetes, usuarios, archivos de configuración)? Esa es la tarea de **Ansible**, una herramienta de *configuration management*. Es **agentless**: no instalas nada en los servidores, porque el *control node* se conecta por **SSH** (Linux) o **WinRM**/SSH (Windows), envía módulos pequeños y los ejecuta. Las tareas se escriben en **playbooks** YAML y los módulos son **idempotentes**: describen el estado deseado, así que una segunda ejecución sin cambios reales reporta `changed=0`.

> [!ANALOGY] El cocinero que no repite pasos
> Si la sal ya está en el plato, no la vuelve a echar. Por eso puedes ejecutar el playbook cada noche para **corregir drift** sin miedo a romper nada.

> [!REAL] Secretos y pruebas sin riesgo
> ```bash
> ansible-vault encrypt_string 'S3cr3t-DB!' --name 'db_password'   # cifra el valor (AES256)
> ansible-playbook site.yml --check --diff --ask-vault-pass        # simula y muestra el diff
> ```
> ```yaml
> - name: Configure DB connection
>   ansible.builtin.template: { src: db.conf.j2, dest: /etc/app/db.conf, mode: "0600" }
>   no_log: true          # el secreto no acaba en logs ni en la salida
> ```

**Pistas:** *agentless*, *idempotent*, *playbook* → Ansible. El **control node** guarda claves con privilegios sobre toda la flota, así que protégelo como un sistema PAM (gestión de accesos privilegiados). **Trampa:** «Ansible necesita un agente en cada nodo».

### 3.4 Package monitoring {#package-monitoring}

Cada librería que importas se ejecuta con los mismos permisos que tu aplicación, y tú no escribiste ni revisaste su código. **Package monitoring** es vigilar de forma continua qué paquetes usas, de dónde vienen y qué les pasa (nuevas CVE, versiones maliciosas, mantenedores que cambian). Las amenazas típicas son tres:

- **[[Dependency confusion|Confusión de dependencias]]:** alguien publica en el registro público un paquete con el **mismo nombre** que uno interno y con **versión más alta**, y el resolvedor elige el público. Alex Birsan lo demostró en 2021.
- **Typosquatting:** un paquete con un nombre casi idéntico al legítimo (`reqeusts`) que espera a quien se equivoque al teclear.
- **Paquetes legítimos comprometidos:** el paquete es el de siempre, pero alguien ha tomado control de su publicación.

> [!REAL] Controles concretos
> ```ini .npmrc
> @acme:registry=https://npm.acme.internal/   # scope interno: solo el registro privado
> registry=https://npm.acme.internal/         # el resto, vía el proxy corporativo
> ```
> ```bash
> npm ci            # instala exactamente el lockfile (con hashes)
> pip install --require-hashes -r requirements.txt
> ```
> Y en el pipeline: SCA continuo (Dependabot, OSV), un **SBOM** por artefacto (SPDX, ISO/IEC 5962:2021, o CycloneDX, ECMA-424) y verificación de firmas.

Un **SBOM** (*Software Bill of Materials*) es la lista de ingredientes de tu software: qué componentes y versiones contiene. Cuando aparece una vulnerabilidad nueva, te dice en minutos qué aplicaciones la incluyen.

**Pistas:** *"an internal package was resolved from the **public** registry"* → **scoped packages** + **private registry** sin *fallback*; *"determine **quickly** which apps include the vulnerable library"* → **SBOM**. **Trampa:** SAST no detecta una dependencia maliciosa, y fijar solo la versión *major* sigue aceptando una *minor* maliciosa.

## 4. Contenedores y Kubernetes {#containers}

### 4.1 Container security {#container-security}

Una máquina virtual arranca un sistema operativo entero para cada aplicación, y eso pesa: gigabytes, minutos de arranque. Los contenedores nacieron para ir más ligeros. Un contenedor no es una VM: es un **proceso aislado** que **comparte el kernel del host**. El aislamiento lo da el propio kernel de Linux con dos mecanismos: los *namespaces*, que le hacen creer que tiene su propia red, sus propios procesos y su propio sistema de archivos, y los *cgroups*, que limitan cuánta CPU y memoria puede gastar. Como todos comparten kernel, la seguridad se construye en todo el ciclo de vida.

> [!ANALOGY] Pisos de un mismo edificio
> Una VM es una casa independiente; un contenedor, un piso con paredes propias y cañerías comunes (el kernel). Si alguien revienta la cañería común (*container escape*), afecta a todo el edificio.
> *Dónde se rompe:* a esa cañería sí puedes ponerle filtros (seccomp, AppArmor, SELinux) que limitan lo que un proceso puede pedirle al kernel.

La realidad física: una **imagen** de contenedor es un conjunto de capas, cada una un archivo comprimido (tarball), más un archivo de configuración con variables de entorno y el comando de arranque. Se construye a partir de un `Dockerfile`, se guarda en un **registro** y, al ejecutarla, el motor la convierte en un proceso con su vista aislada del sistema.

> [!HOW] Controles por fase
> 1. **Build:** parte de una base **mínima** (slim, distroless, sin shell ni gestor de paquetes) **fijada por digest**, es decir, por el hash exacto de la imagen y no por una etiqueta que puede cambiar. Usa *multi-stage* para no arrastrar herramientas de compilación y no dejes **ningún secreto** en capas, `ENV` ni `ARG`.
> 2. **Scan** (Trivy, Grype) en CI y en el registro, para encontrar CVE conocidas; **sign** con **Sigstore/cosign**, para dejar constancia de quién la construyó; y el *admission controller* del clúster verifica la firma al desplegar.
> 3. **Run:** **no root**, filesystem **read-only**, sin capabilities extra ni `privileged`, sin montar `docker.sock`, con límites de recursos y detección en runtime (Falco).

> [!REAL] Imagen endurecida, secreto de build y firma
> ```dockerfile Dockerfile
> FROM python:3.12-slim@sha256:<digest>      # base mínima y fijada (no :latest)
> RUN useradd --uid 10001 --no-create-home app
> WORKDIR /app
> COPY --chown=10001 requirements.txt app.py ./
> RUN --mount=type=secret,id=pipconf,target=/etc/pip.conf \
>     pip install --no-cache-dir -r requirements.txt     # el secreto no queda en ninguna capa
> USER 10001                                  # nunca root
> CMD ["python", "app.py"]
> ```
> ```bash
> docker build --secret id=pipconf,src=./pip.conf -t registry.acme.io/portal:1.4.2 .
> # keyless: certificado efímero de Fulcio + entrada en el log de Rekor
> cosign sign --yes registry.acme.io/portal@sha256:<digest>
> cosign verify \
>   --certificate-identity=https://github.com/acme/portal/.github/workflows/release.yml@refs/heads/main \
>   --certificate-oidc-issuer=https://token.actions.githubusercontent.com \
>   registry.acme.io/portal@sha256:<digest>
> ```

> [!WHY] ¿Por qué el secreto no puede ir en la imagen?
> Recuerda que una imagen son capas (tarballs) más una configuración. Quien haga `pull` puede leer las variables con `docker inspect` o extraer las capas una a una, aunque una capa posterior «borrara» el archivo: el contenido sigue en la capa anterior.

> [!EXAM] Cómo lo verás en inglés
> - *"Only images **built and approved by the pipeline** may run"* → **image signing** + verificación en **admission**.
> - *"The image contains **hardcoded credentials**"* → secrets manager en runtime **y rotación**. *"Reduce the **impact of a container escape**"* → no root, drop capabilities.

> [!TRAP] Distractores típicos
> - «La escaneamos, así que es de confianza»: el escaneo busca CVE, pero no prueba **quién** la construyó.
> - «Aplana las capas (*squash*) para quitar la contraseña»: el `ENV` sigue en la configuración y el secreto ya circuló, así que hay que rotarlo.

### 4.2 Container orchestration: Kubernetes {#kubernetes}

Un contenedor suelto se gestiona a mano, pero una aplicación real son decenas o cientos que hay que arrancar, reiniciar y repartir entre servidores. **Kubernetes** es el orquestador que lo automatiza: un clúster con un *control plane* (cuyo corazón es la API) y nodos donde corren los **pods**, la unidad mínima que agrupa uno o más contenedores. En Kubernetes todo pasa por la API del clúster, y cada petición cruza tres puertas en orden: **authentication**, **authorization** (RBAC) y **admission control**. Después, en runtime, los pods se limitan con *securityContext*, **NetworkPolicy** y **Pod Security Standards**.

![Kubernetes security layers: camino de una petición (authn, RBAC, admission, etcd) y controles de runtime](../shared/img/w06-k8s-layers.svg)

> [!HOW] Qué protege cada pieza
> 1. **Authentication** responde a «¿quién eres?»: certificados X.509, tokens OIDC del IdP y tokens de *ServiceAccount* (la identidad de un pod).
> 2. **RBAC** responde a «¿qué puedes hacer?»: `Role`/`ClusterRole` + *bindings*. Ojo, porque quien puede crear pods en un namespace puede leer sus Secrets: basta con montarlos en un pod propio.
> 3. **Admission** responde a «¿acepto este objeto?»: primero los controladores *mutating* (que pueden modificarlo) y luego los *validating* (que lo aceptan o rechazan). Aquí viven Pod Security Admission, Kyverno, OPA Gatekeeper, *ValidatingAdmissionPolicy* (CEL, estable desde v1.30) y la verificación de firmas.
> 4. **etcd** es la base de datos del clúster: los **Secrets van en base64, sin cifrar por defecto**. Activa *encryption at rest* (idealmente con KMS) y restringe etcd y sus backups.
> 5. **Pod Security Standards** son tres perfiles, `privileged`, `baseline` y `restricted`, que se aplican por etiqueta de namespace en modo `enforce`, `audit` o `warn` (PodSecurityPolicy se eliminó en v1.25).
> 6. **NetworkPolicy** parte de un hecho incómodo: sin políticas, todo pod habla con todo. Son aditivas y solo permiten (**default deny** + *allow*), y requieren un CNI, el plugin de red del clúster, que las implemente.

> [!REAL] Namespace endurecido y default deny
> ```yaml
> apiVersion: v1
> kind: Namespace
> metadata:
>   name: payments
>   labels:
>     pod-security.kubernetes.io/enforce: restricted
> ---
> apiVersion: networking.k8s.io/v1
> kind: NetworkPolicy
> metadata: { name: default-deny-all, namespace: payments }
> spec:
>   podSelector: {}          # todos los pods del namespace
>   policyTypes: ["Ingress", "Egress"]
> ```

> [!WHY] ¿Por qué tantas capas?
> Porque cada una responde a una pregunta distinta: RBAC, **quién** pide; admission, **qué** se acepta; NetworkPolicy, **con quién** habla un pod; cifrado de etcd, **lo guardado**. Si una falla, las otras siguen contiendo el daño. En EKS, AKS o GKE el proveedor opera el *control plane*, pero RBAC, políticas y cargas siguen siendo tuyos.

> [!EXAM] Cómo lo verás en inglés
> - *"Any pod can reach any other pod"* → **NetworkPolicy** default deny; *"prevent privileged containers"* → **Pod Security Admission**.
> - *"Secrets recoverable from an etcd backup"* → **encryption at rest**; *"limit who can `exec` into pods"* → **RBAC**.

> [!TRAP] Distractores típicos
> - «Los namespaces aíslan el tráfico»: son un ámbito lógico (nombres, RBAC, cuotas); el aislamiento de red lo dan las NetworkPolicies.
> - «Base64 es cifrado»: es una codificación reversible por cualquiera.

> [!QUIZ] Creas una NetworkPolicy *default deny* y los pods siguen hablando. ¿Causa más probable?
> El CNI no implementa NetworkPolicy (o la política no selecciona esos pods ni declara el `policyType`). El objeto existe en la API, pero nadie lo aplica.

## 5. Serverless: workloads, functions y resources {#serverless}

¿Y si ni siquiera quisieras gestionar el servidor donde corre tu código? En **serverless** (AWS Lambda, Azure Functions, Cloud Run functions) subes el código y el proveedor lo ejecuta cuando llega un **evento**, cobrándote solo por ejecución. Hay servidores, pero no son tuyos. Conviene separar tres piezas:

- **Function:** el código con su configuración (memoria, *timeout*, variables, concurrencia) y su identidad (**execution role**), que es el rol cloud con el que la función llama a otros servicios.
- **Workload:** la aplicación completa: funciones + *triggers* (HTTP, colas, subidas a un bucket, cron) + servicios gestionados.
- **Resources:** lo que la función toca (buckets, colas, tablas) y quién puede invocarla (*resource-based policy*).

> [!ANALOGY] Taxi frente a coche propio
> No mantienes el motor (el proveedor parchea SO y runtime), pero sigues decidiendo adónde vas y qué metes en el maletero: código, dependencias, permisos y datos.

> [!HOW] Qué asegurar
> 1. **Un execution role por función**, con lo mínimo. Si todas comparten un rol amplio, comprometer una función compromete todo lo que el rol alcanza.
> 2. **Valida el evento** (*event injection*): el evento de entrada es tan poco fiable como cualquier otra entrada de usuario. Guarda los secretos en un gestor, no en variables de entorno en claro.
> 3. **Logs y trazas centralizados**: la instancia es **efímera**, así que cuando investigues ya no existirá y solo quedará lo que enviaste fuera.
> 4. **Límites de concurrencia** contra la recursión y el *denial of wallet*, un ataque que te arruina la factura en lugar de tirar el servicio (en Lambda, una ejecución dura como máximo 15 minutos).

**Pistas:** *"all functions share one broad role"* → least privilege por función; *"investigators cannot reconstruct what the function did"* → centralized logging. **Trampa:** «serverless no tiene superficie de ataque»: no desaparece, cambia de sitio (código, permisos, eventos).

## 6. API security {#api-security}

Cuando abres una app móvil o una web moderna, casi todo lo que ves llega por una API, y los servicios cloud también se hablan entre sí por API. Son la puerta principal y el pegamento de las aplicaciones. Para el examen, el trío clave es **authorization** en cada objeto, **logging** útil y **rate limiting**, normalmente centralizados en un **API gateway**, el punto de entrada único delante de los servicios.

> [!ANALOGY] La ventanilla del banco
> *Authentication* es enseñar el DNI; *authorization*, comprobar que **esa** cuenta es tuya; *rate limiting*, los turnos por persona; *logging*, la cámara y el libro de registro.
> *Dónde se rompe:* la API debe comprobar la propiedad del objeto en **cada** petición; no basta con haber entrado en el banco.

> [!HOW] El recorrido de una petición
> 1. TLS y autenticación: un token OAuth 2.0, mTLS o una API key (que identifica a una app, no a un usuario). Se valida el token y se aplica una autorización gruesa por **scope**.
> 2. **Rate limiting** y cuotas por cliente, usuario o IP.
> 3. Autorización fina en el backend, que es donde se juega todo: ¿la factura 2002 es de quien la pide? Esto es la autorización **object-level**.
> 4. Log estructurado (quién, operación, objeto, resultado, *correlation ID*) hacia el SIEM, sin tokens ni datos sensibles.

**Authorization.** El riesgo número uno del **OWASP API Security Top 10 (2023)** es **Broken Object Level Authorization (BOLA)**, el IDOR de las API: cambias `/invoices/1001` por `/invoices/1002` y ves una factura ajena. Le acompañan *Broken Object Property Level Authorization* (campos que no deberías ver o cambiar) y *Broken Function Level Authorization* (un usuario normal llama a un endpoint de administración). Los **OAuth scopes** son gruesos, de modo que no sustituyen la comprobación de propiedad.

**Rate limiting** protege la disponibilidad (*Unrestricted Resource Consumption*) y frena fuerza bruta y *scraping*. El **token bucket** admite ráfagas hasta el tamaño del cubo y luego limita al ritmo de recarga; *fixed* y *sliding window* cuentan peticiones por intervalo. La respuesta estándar es **HTTP 429 Too Many Requests** (RFC 6585), a menudo con `Retry-After`. **Logging:** registra fallos de autenticación y autorización con el ID del objeto, y mantén el inventario de API expuestas.

> [!REAL] Un BOLA en los logs y el freno de volumen
> ```text api-gateway.log
> 2026-03-04T10:12:01Z client=app-mobile sub=user-1001 GET /api/v1/invoices/2001 200 corr=9f1a
> 2026-03-04T10:12:01Z client=app-mobile sub=user-1001 GET /api/v1/invoices/2002 200 corr=9f1b
> 2026-03-04T10:12:02Z client=app-mobile sub=user-1001 GET /api/v1/invoices/2003 200 corr=9f1c
> ```
> ```http
> HTTP/1.1 429 Too Many Requests
> Retry-After: 30
> ```
> El mismo `sub` recorre IDs secuenciales y recibe `200`: el backend no comprueba la propiedad. El 429 frena el ritmo, pero **la corrección es la autorización por objeto**.

> [!EXAM] Cómo lo verás en inglés
> - *"A user changes the identifier in the URL and retrieves another customer's record"* → **BOLA** → *object-level authorization checks*.
> - *"Overwhelmed by excessive requests"* → **rate limiting** (429); *"trace a request across microservices"* → **centralized logging** con *correlation IDs*.

> [!TRAP] Distractores típicos
> - «Usa UUID», «aplica rate limiting» o «añade un WAF»: dificultan o ralentizan el abuso, pero un BOLA es una petición perfectamente válida; solo lo corrige la autorización por objeto.

## 7. Cloud vs customer-managed: claves y licencias {#keys-licenses}

### 7.1 Encryption keys {#encryption-keys}

Si tus datos están cifrados en el proveedor, la pregunta que importa es quién tiene la llave. Quien **genera, guarda, controla y puede destruir** la clave decide quién lee los datos. En la nube eliges un punto en un espectro que va desde «lo gestiona el proveedor» hasta «la clave nunca sale de mi HSM» (*Hardware Security Module*, un dispositivo físico a prueba de manipulación que guarda claves).

> [!ANALOGY] La caja de seguridad del banco
> **Provider-managed:** el banco guarda caja y llave. **CMK:** la llave está en el banco, pero se usa con tus reglas y puedes anularla. **BYOK:** fabricas tú la llave y le das una copia. **HYOK / external key manager:** la llave nunca sale de tu casa; el banco te llama cada vez que necesita abrir.
> *Dónde se rompe:* con BYOK, mientras la copia esté activa, el banco la usa sin llamarte.

![Cloud vs customer-managed encryption keys: provider-managed, CMK, BYOK y HYOK](../shared/img/w06-cloud-keys.svg)

Por debajo, casi todos los servicios cloud usan **envelope encryption**: cifrar los datos con una clave rápida y cifrar esa clave con otra, la maestra. Así, la clave maestra nunca toca los datos y puedes revocarla en un solo sitio.

> [!HOW] Envelope encryption, por debajo
> 1. El servicio pide al KMS (*Key Management Service*, el servicio que custodia las claves) una **data key** (DEK) protegida por tu clave maestra (KEK/CMK).
> 2. El KMS comprueba la *key policy*, lo registra y devuelve la DEK en claro y también cifrada.
> 3. El servicio cifra los datos con la DEK, guarda la DEK cifrada junto a ellos y descarta la versión en claro.
> 4. Para leer, pide al KMS descifrar la DEK: nueva comprobación y nuevo registro.
> 5. Si deshabilitas o borras la CMK, nadie puede descifrar las DEK y, por tanto, los datos quedan ilegibles: eso es **crypto-shredding**.

Estos son los nombres reales de cada punto del espectro. **Provider-managed** son las *AWS owned/managed keys* o las *platform-managed keys* de Azure (en AWS no puedes cambiar la política de una AWS managed key ni programar su borrado). Una **CMK** vive en el KMS del proveedor pero la administras tú: *key policy*, *grants*, rotación, *disable* y borrado programado (en AWS, tras 7 a 30 días). Con **BYOK** importas material generado en tu HSM y custodias el original. Con **HYOK** la clave vive fuera (AWS External Key Store, Google Cloud EKM; en Microsoft 365, Double Key Encryption): si tu gestor cae, **nadie lee los datos**.

> [!REAL] Ciclo de vida de una CMK
> ```bash
> aws kms create-key --description "patient-data CMK"
> aws kms enable-key-rotation --key-id <key-id>
> aws kms disable-key --key-id <key-id>          # corte inmediato
> # crypto-shredding (espera mínima de 7 días)
> aws kms schedule-key-deletion --key-id <key-id> --pending-window-in-days 7
> ```

> [!EXAM] Cómo lo verás en inglés
> - *"Keys must **never reside** with the provider / revoke its ability to decrypt immediately"* → **HYOK / external KMS**.
> - *"Control key policy and rotation with **minimal operational overhead**"* → **CMK**. *"Keys **generated in our own HSM**, with native integration"* → **BYOK**.
> - *"Render data unrecoverable without physical access to the disks"* → **crypto-shredding**.

> [!TRAP] Distractores típicos
> - «Con BYOK el proveedor nunca puede usar la clave»: tiene una copia activa.
> - «HYOK no tiene contrapartidas»: añade riesgo de disponibilidad, latencia y menos servicios compatibles.

### 7.2 Licenses {#licenses}

La nube también cambia cómo pagas el software, y una licencia mal gestionada es un riesgo de cumplimiento tan real como una clave expuesta. Hay tres modelos:

- **License included** (*pay-as-you-go*): el precio por hora incluye la licencia y el proveedor gestiona el cumplimiento.
- **BYOL** (*bring your own license*): reutilizas tus licencias y **tú** respondes de los términos del fabricante (movilidad, conteo por núcleo o socket). A veces exige *dedicated hosts* y se vigila con herramientas como AWS License Manager (Azure Hybrid Benefit es un ejemplo).
- **SaaS por usuario:** la licencia va unida a la identidad, así que un *deprovisioning* tardío cuesta dinero **y** deja acceso abierto.

**Riesgos:** multas en auditorías y autoescalado que supera lo licenciado. **Pista:** *"existing licenses tied to physical cores"* → BYOL en *dedicated hosts*; *"minimize licensing overhead"* → license included.

## 8. Cloud data security {#cloud-data}

Los datos en la nube se pierden de cuatro maneras distintas, y el examen las separa con cuidado porque cada una tiene su propia solución. La analogía las junta para que las distingas de un vistazo.

> [!ANALOGY] Puerta abierta, puerta de servicio y pizarra mal borrada
> **Data exposure** es dejar la puerta abierta; **data leakage**, que alguien de dentro saque cajas por la puerta de servicio; **data remanence**, lo que sigue en la pizarra tras «borrarla»; un **insecure storage resource**, un almacén con candado de juguete.

### 8.1 Data exposure {#data-exposure}

Los datos quedan accesibles por una mala configuración: buckets públicos, snapshots compartidos con «todos», bases de datos con puertos abiertos hacia Internet. Se **detecta** con CSPM y analizadores de acceso, y se **previene** con bloqueo de acceso público a nivel de organización, SCP y *policy as code*.

### 8.2 Data leakage {#data-leakage}

Aquí el dato sale por canales legítimos: un informe subido a almacenamiento personal, datos pegados en un chatbot. Se combate con **DLP** (CASB/SSE), etiquetas de clasificación y el *data perimeter* (§16). La diferencia con la exposición es que no hay una puerta mal configurada, sino **movimiento** del dato.

### 8.3 Data remanence {#data-remanence}

Tras borrar un dato, quedan restos: snapshots, backups, réplicas, versiones antiguas y discos reutilizados. Como no puedes destruir físicamente los discos del proveedor, usas **crypto-shredding**, borras snapshots y réplicas, y te apoyas en su sanitización (NIST SP 800-88), que verificas en auditorías.

### 8.4 Insecure storage resources {#insecure-storage}

Es el almacenamiento sin cifrado, versionado ni logs de acceso, con tokens sin caducidad (URL prefirmadas, SAS) o con secretos dentro (un state de Terraform). La regla de oro: cifrado + bloqueo público + versionado + logs + acceso mínimo.

> [!EXAM] Cómo lo verás en inglés
> *"A **publicly accessible** bucket"* → data exposure (CSPM, Block Public Access); *"users upload confidential files to **personal** storage"* → data leakage (DLP); *"ensure deleted data **cannot be recovered** from the provider's media"* → crypto-shredding; *"requests to **169.254.169.254**"* → SSRF contra IMDS.

### 8.5 Caso clásico: SSRF contra el metadata service e IMDSv2 {#imds}

Una instancia EC2 necesita saber cosas sobre sí misma (su rol, su región) y obtener credenciales temporales sin llevar claves guardadas. Para eso AWS le ofrece el **instance metadata service (IMDS)**, un endpoint que solo responde dentro de la propia instancia, en la IP local `169.254.169.254`. El problema aparece cuando la aplicación de esa instancia se puede engañar para que haga peticiones por cuenta del atacante: eso es **SSRF** (*Server-Side Request Forgery*), y el atacante le pide que consulte precisamente ese endpoint.

> [!HOW] El ataque, paso a paso
> 1. Una app en EC2 tiene una función «previsualizar URL» que descarga lo que le pidas (**SSRF**).
> 2. El atacante pide `http://169.254.169.254/latest/meta-data/iam/security-credentials/` y obtiene el nombre del rol.
> 3. Pide `.../security-credentials/<rol>` y recibe credenciales temporales (`AccessKeyId` que empieza por `ASIA`, `SecretAccessKey` y `Token`).
> 4. Las usa **desde su máquina** contra la API de AWS, con los permisos del rol.

> [!WHY] ¿Por qué IMDSv2 lo frena?
> Con **IMDSv2** primero hay que hacer un `PUT` a `/latest/api/token` con la cabecera `X-aws-ec2-metadata-token-ttl-seconds` y luego enviar el token recibido en `X-aws-ec2-metadata-token`. Un SSRF típico solo logra `GET` sin cabeceras propias, así que no pasa del primer paso. Además, los `PUT` con `X-Forwarded-For` se rechazan y la respuesta tiene un *hop limit* de 1, de modo que no sale de la instancia. Con `HttpTokens=required`, una petición sin token recibe `401`.

> [!REAL] Imponerlo
> ```bash
> aws ec2 modify-instance-metadata-options --instance-id i-0abc123 \
>   --http-tokens required --http-endpoint enabled
> ```
> Una SCP puede denegar `ec2:RunInstances` cuando `ec2:MetadataHttpTokens` no sea `required`. Y corrige el SSRF (*allowlist* de destinos) y reduce los permisos del rol.

> [!TRAP] El distractor favorito
> «Bloquea 169.254.169.254 en el security group»: los security groups **no filtran** el tráfico al metadata service. La respuesta combina IMDSv2 obligatorio, corregir el SSRF y least privilege.

## 9. Cloud control strategies {#control-strategies}

¿En qué momento conviene detener un error de configuración: antes de que el recurso exista, en el instante en que alguien lo intenta o cuando ya lo han creado? Las tres respuestas son válidas y se complementan. Los controles cloud se clasifican justo por **cuándo** actúan: **proactive** (antes de que el recurso exista), **preventative** (impiden la acción, venga de donde venga) y **detective** (encuentran lo que ya está mal). AWS Control Tower usa esta clasificación para sus *controls* (antes *guardrails*).

> [!ANALOGY] La obra
> *Proactive* es revisar los planos antes de construir. *Preventative*, la valla que impide construir fuera de la parcela, uses los planos que uses. *Detective*, el inspector que recorre la obra terminada.

Cuando un enunciado te dé un escenario, esta tabla te dice qué estrategia encaja según el momento en que debe actuar el control y qué herramientas son las típicas de cada una.

| Estrategia | Cuándo | Ejemplos |
|---|---|---|
| **Proactive** | Antes de aprovisionar | *Policy as code* sobre el plan (OPA, Sentinel), CloudFormation Hooks (los *proactive controls* de Control Tower) |
| **Preventative** | En la llamada a la API | SCP, RCP y *declarative policies* de AWS Organizations, Azure Policy *deny*, Google Organization Policy |
| **Detective** | Después, de forma continua | AWS Config rules, CSPM, alertas de CloudTrail, detección de drift |
| *(Corrective)* | Tras detectar | Remediación automática de lo detectado |

> [!REAL] Preventative: que nadie desactive el bloqueo de acceso público
> ```json SCP
> {
>   "Version": "2012-10-17",
>   "Statement": [{ "Sid": "DenyChangingAccountBPA", "Effect": "Deny",
>                   "Action": "s3:PutAccountPublicAccessBlock", "Resource": "*" }]
> }
> ```

> [!EXAM] Pistas y trampas
> *"Before resources are **provisioned**"* → proactive; *"**prevent** any account from…"* → preventative; *"**identify** existing noncompliant resources"* → detective. **Trampas:** una SCP **no concede** permisos (solo pone techo) y una Config rule **no impide** crear (detecta).

### 9.1 CSPM, CWPP y CNAPP {#cnapp}

Con tantas siglas parecidas, lo más fácil es distinguirlas por qué miran cada una: la configuración de la cuenta, las cargas en ejecución o los permisos de las identidades. El CNAPP las junta todas.

- **CSPM** (*Cloud Security Posture Management*): revisa la **configuración** de las cuentas contra benchmarks (CIS) y normativas; es tu gran control detective.
- **CWPP** (*Cloud Workload Protection Platform*): protege las **cargas de trabajo** (VM, contenedores, funciones) en runtime. Su papel en contenedores lo tienes en [§4.1](#container-security).
- **CIEM** (*Cloud Infrastructure Entitlement Management*): analiza los **permisos** efectivos de identidades humanas y de máquina.
- **CNAPP** (*Cloud-Native Application Protection Platform*): une CSPM + CWPP + CIEM + escaneo de IaC, del código al runtime.

## 10. Conectividad, integración y adopción de servicios cloud {#connectivity}

### 10.1 Customer-to-cloud connectivity {#customer-to-cloud}

Tu oficina y tu nube necesitan hablarse, y tienes tres formas de conectarlas. Si dudas entre ellas, esta tabla te lo resuelve según lo que pida el enunciado: rapidez y coste (VPN), latencia estable y volumen (interconnect) o llegar a un servicio sin pasar por Internet (private endpoint).

| Opción | Cuándo elegirla | Ojo con |
|---|---|---|
| **Site-to-site VPN** (IPsec por Internet) | Rápida, barata, cifrada; backup del enlace dedicado | Latencia variable |
| **Dedicated interconnect** (AWS Direct Connect, Azure ExpressRoute, Google Cloud Interconnect) | Latencia estable y gran volumen sin pasar por Internet | **No cifra por defecto**: añade MACsec o IPsec |
| **Private endpoints** (AWS PrivateLink, Azure Private Endpoint, Google Private Service Connect) | Consumir PaaS/SaaS con IP privada | DNS privado y *endpoint policies* |

**Pistas:** *"consistent latency, large transfers"* → interconnect; *"…and must be encrypted"* → interconnect **+** MACsec o IPsec; *"reach the storage service without traversing the Internet"* → private endpoint.

### 10.2 Cloud service integration {#cloud-integration}

Cada vez que conectas un servicio con otro creas un camino de confianza, y los atacantes buscan el eslabón más débil de esa cadena. Hay cuatro frentes que vigilar:

- **Identidad:** SSO federado + **SCIM** (el estándar para dar de alta y de baja cuentas automáticamente). El *deprovisioning* es lo que más falla.
- **Servicio a servicio:** roles o *workload identity federation* en vez de claves estáticas, y `ExternalId` entre cuentas contra el *confused deputy* (un servicio con privilegios al que engañan para actuar por otro).
- **Logs:** envíalos al SIEM.
- **Terceros:** revisa los consentimientos OAuth que has concedido.

### 10.3 Cloud service adoption {#cloud-adoption}

Antes de contratar un servicio cloud nuevo hay que decidir si es seguro hacerlo, y eso se resuelve con un proceso, no con una intuición.

> [!STEPS] Adopción segura de un servicio cloud
> 1. Parte de la necesidad de negocio y de la **clasificación** de los datos que se van a procesar: no se exige lo mismo a un servicio de memes internos que a uno de nóminas.
> 2. Haz la **due diligence**: SOC 2 Type II, ISO/IEC 27001, registro **CSA STAR**, **CAIQ**, subencargados y residencia de datos.
> 3. Cierra el **contrato**: SLA, derecho de auditoría, notificación de brechas, borrado de datos y plan de salida.
> 4. Termina con la **integración** (SSO/SCIM, CASB/SSE, logs, claves) y la **monitorización continua**.

La **CSA Cloud Controls Matrix (CCM)** organiza 197 *control objectives* en 17 dominios; la versión 4.1 integra el cuestionario **CAIQ**. En **STAR**, el nivel 1 es una autoevaluación y el nivel 2 añade auditoría de un tercero. **Pista:** *"BEST assurance of a SaaS provider's controls"* → informe **independiente** (SOC 2 Type II, STAR nivel 2), no un cuestionario autocompletado.

## 11. Zero Trust: la idea y NIST SP 800-207 {#zero-trust}

Durante décadas, la seguridad de red funcionó como un castillo: una muralla (el firewall perimetral), un foso (la DMZ) y, una vez dentro, confianza casi total. Ese modelo falla cuando un empleado trabaja desde casa, las aplicaciones viven en SaaS y un solo portátil infectado, ya dentro de la muralla, puede moverse por toda la red. **Zero Trust** responde a eso eliminando la confianza implícita por ubicación de red: cada acceso de un sujeto a un recurso se **autentica, autoriza y cifra**, se decide con **política dinámica**, se concede **por sesión** con mínimo privilegio y se reevalúa mientras dura.

> [!ANALOGY] El edificio con lectores en cada sala
> En la oficina clásica hay un guardia en la puerta y, una vez dentro, entras en casi cualquier sala. En una oficina Zero Trust cada sala tiene un lector que pregunta en el momento a seguridad central: «¿esta persona, con este portátil, a esta hora, puede entrar en **esta** sala?». Si a mitad de reunión salta una alerta sobre su tarjeta, la sala la invita a salir.
> *Dónde se rompe:* en la oficina las salas se ven desde el pasillo; en ZT, lo no permitido ni siquiera es visible.

### 11.1 Los siete tenets {#zt-tenets}

NIST SP 800-207 (agosto de 2020) resume la idea en siete principios o *tenets*. Aquí los tienes con mis palabras, y fíjate en cómo cada uno ataca una suposición del modelo de castillo:

1. **Todo es un recurso**: datos y servicios, también SaaS y equipos personales si se decide.
2. **Toda comunicación se protege sin importar la ubicación**: estar «dentro» no da confianza.
3. **El acceso a cada recurso se concede por sesión**, con mínimo privilegio.
4. **Decide una política dinámica**: identidad, aplicación y estado del activo, más comportamiento y entorno.
5. **Se vigila la integridad y la postura de todos los activos**; ninguno es confiable por defecto.
6. **Autenticación y autorización son dinámicas y se aplican antes de cada acceso**, con posible reautenticación continua.
7. **Se recoge toda la información posible** para mejorar las políticas.

### 11.2 PE, PA, PEP y fuentes de señal {#zt-components}

Para que esos principios sean más que un eslogan, NIST define una arquitectura lógica con tres piezas: quien decide, quien ejecuta la decisión y quien la hace cumplir en el camino del tráfico. Obsérvalas en el diagrama antes de leer el paso a paso.

![Zero Trust logical components (NIST SP 800-207): PE, PA, PEP, fuentes de datos, control plane y data plane](../shared/img/w06-zt-nist-logical.svg)

> [!HOW] Quién hace qué
> 1. El **sujeto** pide un recurso. La petición llega al **Policy Enforcement Point (PEP)** (un agente, un gateway, un proxy o un portal), que la traslada por el **control plane** al **Policy Administrator (PA)**.
> 2. El **Policy Engine (PE)** decide (*grant, deny or revoke*) con el **trust algorithm**, la política y las señales que recibe: **CDM system**, **industry compliance**, **threat intelligence**, **activity logs**, **data access policies**, **enterprise PKI**, **ID management** y **SIEM**. PE + PA = **Policy Decision Point (PDP)**.
> 3. El PA genera el token de sesión y **configura el PEP**. La sesión es solo con ese recurso, y tras el PEP queda una **implicit trust zone** mínima.
> 4. Si cambia el contexto, el PE revoca y el PA ordena al PEP cortar la sesión.

El **trust algorithm** es la lógica con la que el PE puntúa la petición: combina la petición misma, los datos del sujeto y del activo, los requisitos del recurso y la inteligencia de amenazas. Puede ser **criteria-based** (cumple o no una lista de condiciones) o **score-based** (suma una puntuación y compara con un umbral), y **singular** (mira cada petición aislada) o **contextual** (incluye la historia reciente). NIST describe tres enfoques de despliegue: *enhanced identity governance*, *micro-segmentation* y *network infrastructure and software defined perimeters*.

> [!WHY] ¿Por qué ahora?
> El perímetro ya no contiene lo que protege (SaaS, teletrabajo, BYOD), y casi toda intrusión grave sigue el mismo patrón: acceso inicial y después **lateral movement**, saltar de máquina en máquina con la confianza de «estar dentro». ZT reduce el *blast radius* de cada credencial comprometida.

> [!REAL] Una política como la evalúa un PE (pseudo-política)
> ```yaml
> resource: payroll-app
> allow_when:
>   subject.group: hr-payroll
>   device.compliant: true          # señal de MDM/EDR (CDM)
>   auth.mfa: phishing_resistant
>   risk.user: low                  # threat intel / UEBA
> step_up_when:
>   risk.user: medium               # reautenticación por contexto (§12)
> otherwise: deny
> ```

> [!EXAM] Cómo lo verás en inglés
> - *"Which component **makes** the access decision?"* → **policy engine**; *"…**executes** it / configures the enforcement point?"* → **policy administrator**; *"…terminates the connection?"* → **PEP**, por orden del PA.
> - *never trust, always verify*, *assume breach*, *per-session access*, *shrink implicit trust zones*.

> [!TRAP] Distractores típicos
> - «Zero Trust es un producto»: es una arquitectura; los productos implementan piezas (PEP, PDP, señales).
> - «Tras autenticar dentro de la red, el tráfico interno es confiable»: justo lo contrario.

> [!QUIZ] En una solución ZTNA, ¿qué es el PEP y qué el PDP?
> El agente y el connector delante de la app forman el **PEP** (NIST admite un PEP partido en lado cliente y lado recurso); el servicio de políticas del broker es el **PDP**.

### 11.3 CISA Zero Trust Maturity Model {#cisa-ztmm}

Saber qué es Zero Trust no te dice por dónde empezar ni cuánto has avanzado. Para medir y planificar sirve el **CISA ZTMM v2.0** (abril de 2023), que organiza el camino en cinco **pillars** (*Identity, Devices, Networks, Applications and Workloads, Data*), tres **cross-cutting capabilities** (*Visibility and Analytics, Automation and Orchestration, Governance*) y cuatro etapas: **Traditional → Initial → Advanced → Optimal**.

**Pista:** *"assess current zero trust posture and prioritize improvements by pillar"* → CISA ZTMM; *"reference architecture with PE, PA and PEP"* → NIST SP 800-207 (para aplicaciones cloud-native multiubicación existe además SP 800-207A).

## 12. Continuous authorization y context-based reauthentication {#continuous-authorization}

Imagina que Marta inicia sesión a las 9:00 desde su portátil corporativo y, a las 11:00, el EDR detecta malware en ese mismo equipo. Con el modelo clásico, su sesión sigue válida hasta que caduque el token, y el malware aprovecha esa ventana. Con **continuous authorization** la autorización deja de ser un evento del login y pasa a ser una evaluación **continua** que reacciona a señales. Su cara visible es la **context-based reauthentication**: si el contexto cambia, vuelves a demostrar quién eres.

> [!ANALOGY] El aeropuerto
> Pasas el control (login), pero en la puerta de un vuelo internacional te vuelven a pedir el pasaporte (recurso más sensible). Y si durante el embarque llega una alerta sobre tu pasaporte, no subes aunque ya pasaste el control.

> [!HOW] Cómo funciona por dentro
> 1. Un sensor emite una señal: el EDR marca el equipo como comprometido, el IdP detecta riesgo alto o el usuario cambia de red.
> 2. La señal llega al PE por una API autenticada. El estándar para esto es el **Shared Signals Framework** de la OpenID Foundation, con su perfil **CAEP**.
> 3. El PE recalcula la decisión y el PA ordena al PEP **revocar**, **degradar** (por ejemplo, a solo lectura) o pedir **step-up**, una autenticación más fuerte.
> 4. El usuario completa un MFA resistente a phishing (FIDO2, *passkeys*) o se queda fuera.

> [!REAL] Microsoft Entra Continuous Access Evaluation (CAE)
> Basado en CAEP: Exchange, SharePoint o Teams se suscriben a **eventos críticos** (cuenta deshabilitada, cambio de contraseña, revocación de *refresh tokens*, riesgo de usuario alto) y los aplican casi en tiempo real (hasta 15 minutos; las políticas de IP, al instante). En la práctica, el recurso rechaza el token vigente con `401` y un *claim challenge*.

### 12.1 Context-based reauthentication {#context-reauth}

¿Cuándo debe volver a preguntarte el sistema quién eres? Los desencadenantes típicos son una ubicación nueva o un *impossible travel* (dos logins desde sitios que no se pueden recorrer en ese tiempo), un equipo nuevo o con postura degradada, una acción más sensible (una transferencia, la consola de administración), un riesgo elevado o el tiempo desde la última autenticación. Pedir MFA a todas horas causa **MFA fatigue**, que lleva a la gente a aprobar sin mirar; pedirlo solo cuando cambia el riesgo es *risk-based / adaptive authentication*.

> [!EXAM] Cómo lo verás en inglés
> - *"The user's risk changes **mid-session**"* → **continuous authorization** (revocar o reevaluar la sesión).
> - *"Sensitive app from an **unfamiliar location**, without blocking travel"* → **step-up authentication**; *"reduce MFA prompts"* → *risk-based conditional access*.

> [!TRAP] Distractores típicos
> - «Reduce la vida del token a 5 minutos»: es un instrumento romo que degrada la experiencia y aun así deja una ventana abierta.
> - «El MFA del login basta toda la jornada»: ignora que el contexto cambia.

## 13. Arquitectura de red: segmentación, microsegmentación, VPN y always-on VPN {#zt-network}

### 13.1 Segmentation vs microsegmentation {#microsegmentation}

Cuando un ransomware entra por un portátil, lo que decide si es un incidente o un desastre es hasta dónde puede llegar desde allí. La **segmentation** divide la red en zonas grandes (VLAN, subredes, VPC) con un firewall entre ellas. La **microsegmentation** lleva la política hasta cada carga de trabajo, con reglas basadas en **identidad o etiquetas** (no en IP) aplicadas por software, y deja el tráfico este-oeste (el que circula entre servidores dentro del centro de datos) en *default deny*.

> [!ANALOGY] El barco
> La segmentación son los compartimentos estancos del casco; la microsegmentación, que cada camarote tenga además su puerta estanca y su lista de quién puede entrar.

> [!HOW] Desplegarla sin romper producción
> 1. **Descubre los flujos** reales (flow logs, agentes en modo monitor) y **etiqueta** las cargas (`app=payroll`, `tier=db`). No puedes prohibir lo que no sabes que existe.
> 2. **Modela** las reglas allow: `web → app:8443`, `app → db:1433`, `app → logs:514`. Cada regla dice qué capa puede hablar con cuál y por qué puerto.
> 3. Pruébalas en **modo monitor**, ajusta lo que rompa y solo entonces aplica **default deny**. Mantén las políticas como código.

Se implementa con agentes o firewalls de host, el firewall distribuido del hipervisor, *security groups* por etiqueta, **NetworkPolicy** de Kubernetes o un *service mesh* con mTLS. La regla **sigue a la carga** aunque cambie su IP: de ahí los nombres **identity-based** y **software-defined** segmentation.

> [!WHY] ¿Por qué no basta con VLAN?
> Dentro de una VLAN todo habla con todo, y el ransomware se propaga justo por ahí (SMB, RDP). Microsegmentar encoge cada *implicit trust zone* al tamaño de una aplicación.

> [!EXAM] Pistas y trampas
> *"Workloads **autoscale** and IPs change"* o *"stop **east-west** lateral movement"* → microsegmentación por identidad; *"reduce PCI scope"* → segmentar el CDE. **Trampa:** «VLAN por departamento = microsegmentación».

### 13.2 VPN, always-on VPN y ZTNA {#vpn-ztna}

Una VPN clásica resolvió un problema de 1990: llevar la oficina a casa de un empleado. Pero lo hace dándole una IP **dentro** de la red, con todo lo que eso implica. ZTNA propone lo contrario: no te meto en la red, te doy una sesión con una sola aplicación. Esta tabla te resuelve la duda más típica del examen, qué cambia entre las tres opciones en lo que te dan, cómo se decide y qué queda expuesto.

![Remote-access VPN vs ZTNA: acceso a la red frente a acceso por aplicación](../shared/img/w06-vpn-vs-ztna.svg)

| | Remote-access VPN | Always-on VPN | ZTNA |
|---|---|---|---|
| Qué te da | Una IP dentro de la red | Lo mismo, conectado siempre | Una sesión con **una aplicación** |
| Decisión | Una vez, al conectar | Una vez por conexión, automática | Por sesión y continua (identidad + postura) |
| Apps visibles | Todas alcanzables | Todas alcanzables | Solo las autorizadas |
| Exposición | Concentrador con puerto abierto | Igual | Connector solo con salida |

La **always-on VPN** se conecta sola y el usuario no puede desactivarla (en Windows, un *device tunnel* conecta antes del inicio de sesión y un *user tunnel* tras el login), pero **sigue siendo acceso de red**. En **ZTNA**, un broker (PDP) decide por aplicación y un *connector* (PEP) abre una conexión **saliente** hacia él. El acceso puede ser con agente o **clientless** (a través de un portal web). Su antecedente es el *Software-Defined Perimeter* (SDP) de la CSA.

> [!EXAM] Cómo lo verás en inglés
> - *"Contractors need **one internal web app** from **unmanaged** devices"* → **clientless ZTNA**.
> - *"Laptops must always route traffic through corporate inspection, even before sign-in, and users must not disable it"* → **always-on VPN** (*device tunnel*).
> - *"Eliminate lateral movement by remote users and **stop exposing** the VPN concentrator"* → **ZTNA**.

> [!TRAP] Distractores típicos
> - «ZTNA es una VPN con MFA»: la VPN con MFA sigue dando red.
> - «Always-on VPN = Zero Trust»: garantiza el túnel, pero no la decisión por recurso.

> [!QUIZ] ¿Por qué se dice que en ZTNA las aplicaciones están «a oscuras» (*dark*)?
> Porque el connector solo hace conexiones **salientes** hacia el broker y no publica puertos de entrada: un escaneo desde Internet no encuentra nada, y solo un sujeto autorizado por el PDP obtiene sesión con esa app.

## 14. API integration and validation {#zt-api}

En Zero Trust, las API cumplen dos papeles: son el canal por el que llegan las **señales** al PE (EDR, MDM, IdP, threat intel) y el canal entre servicios. Eso las convierte en un objetivo atractivo: si un atacante falsifica una señal, engaña al motor de decisión. La regla única es que **ninguna llamada es confiable por venir de dentro**, y se traduce en cuatro prácticas:

- **Autentica cada llamada:** mTLS, *OAuth client credentials* o identidades de carga de trabajo (SPIFFE).
- **Valida el token entero:** firma (JWKS), `iss`, `aud` (¡que sea **para ti**!), `exp`, *scopes* y algoritmo (rechaza `alg: none`).
- **Valida la entrada** contra el esquema (OpenAPI) en el gateway y en el servicio.
- **Protege las señales:** eventos firmados (*Security Event Tokens*) y credenciales de integración mínimas.

**Pistas:** *"a token issued for the inventory API was **accepted** by the payroll API"* → falta validar la **audience** (y los *scopes*); *"an attacker could **spoof** posture data sent to the policy engine"* → integración **autenticada y firmada**; *"malformed payloads reach the backend"* → **schema validation**.

## 15. Asset identification and management {#asset-management}

No puedes decidir accesos sobre algo que no sabes que existe. Por eso Zero Trust exige un inventario vivo de **dispositivos, cargas de trabajo, identidades (humanas y no humanas), datos y aplicaciones**, cada uno con dueño y clasificación (CMDB, la base de datos de activos de TI). Además necesitas tres cosas más:

- Una forma fuerte de **reconocer** cada activo: un certificado de dispositivo emitido al inscribirse en MDM, idealmente ligado al **TPM**, el chip de la placa base que guarda la clave sin dejarla salir.
- Su **postura** (parches, EDR, cifrado) como señal para el PE.
- **Descubrimiento** de lo no inventariado (NAC, DHCP, escaneos, APIs cloud), que recibe menos acceso o ninguno.

**Pista:** *"What should be done **FIRST** in a zero trust initiative?"* → identificar activos, sujetos, datos y flujos (*protect surfaces*). **Trampa:** MAC, IP o nombre de equipo como identidad: se falsifican con facilidad.

## 16. Security boundaries: data perimeters, secure zones y system components {#security-boundaries}

### 16.1 Data perimeters {#data-perimeter}

Si ya no hay muralla de red, ¿cómo evitas que un dato acabe en la cuenta de otra empresa? Un **data perimeter** es un conjunto de guardrails de grano grueso que asegura que tus datos solo se mueven entre **identidades de confianza**, **recursos de confianza** y **redes esperadas**. En AWS se construye con SCP, RCP, políticas de recursos y de VPC endpoint, con claves de condición como `aws:PrincipalOrgID`, `aws:ResourceOrgID`, `aws:SourceIp` o `aws:SourceVpc`.

![Data perimeter: trusted identities, trusted resources y expected networks](../shared/img/w06-data-perimeter.svg)

> [!REAL] VPC endpoint policy: desde mi red, solo buckets de mi organización
> ```json
> {
>   "Statement": [{
>     "Sid": "OnlyOrgBuckets", "Effect": "Allow", "Principal": "*",
>     "Action": "s3:*", "Resource": "*",
>     "Condition": { "StringEquals": { "aws:ResourceOrgID": "o-a1b2c3d4e5" } }
>   }]
> }
> ```

### 16.2 Secure zones {#secure-zones}

Algunas cosas merecen un recinto aparte. Una **secure zone** (enclave) agrupa recursos con requisitos más estrictos (el entorno de tarjetas, la red de gestión, una zona OT) y solo se entra por un PEP (un *jump host* con PAM, ZTNA, un gateway), con monitorización reforzada. En lenguaje NIST, es una *implicit trust zone* pequeña y muy vigilada.

### 16.3 System components {#system-components}

En ZT la frontera se encoge hasta el **componente**: cada carga, servicio o dispositivo es su propio micro-perímetro, con identidad, autenticación mutua y política propias. Los componentes que controlan a los demás (PDP, IdP, KMS, pipeline CI/CD, controlador SDN) son objetivos de alto valor: se aíslan con un plano de gestión separado y se vigilan más de cerca.

**Pistas:** *"prevent copying data to **buckets owned by other accounts**"* → **trusted resources**; *"only our organization's identities may access our buckets"* → **trusted identities**.

## 17. Deperimeterization: SD-WAN, SDN y SASE {#deperimeterization}

**Deperimeterization** (término popularizado por el Jericho Forum a mediados de los 2000) reconoce que el perímetro se ha disuelto: la seguridad va con la identidad, el dato y el dispositivo, no con la red. Tres tecnologías la hacen posible, y el diagrama las apila: SDN como base, SD-WAN para la conectividad y SSE para la seguridad, que juntas forman SASE.

![SASE = SD-WAN + SSE, y la base: SDN con control plane y data plane separados](../shared/img/w06-sase.svg)

### 17.1 SD-WAN {#sd-wan}

Una empresa con sucursales solía pagar líneas MPLS caras y mandar todo el tráfico a la sede. **SD-WAN** monta un *overlay* (una red virtual encima) sobre varios transportes (MPLS, banda ancha, LTE/5G) con un **orquestador central**, túneles cifrados y **enrutamiento por aplicación**, lo que permite el *local Internet breakout*: salir a Internet directamente desde la sucursal. **Ojo:** SD-WAN sola **no inspecciona** el tráfico.

### 17.2 SDN {#sdn}

**Software-defined networking** separa el **control plane** (un *controller* central decide) del **data plane** (los switches solo reenvían). Las apps hablan con el controller por **northbound APIs** (REST) y este programa los equipos por **southbound APIs** (OpenFlow, NETCONF). Permite microsegmentar y automatizar, pero la contrapartida es clara: quien controla el controller controla la red.

### 17.3 SASE {#sase}

Hasta ahora, la seguridad vivía en el firewall de la sede, y los usuarios remotos tenían que dar un rodeo hasta él. **Secure Access Service Edge (SASE)**, término de Gartner (2019), une la red (**SD-WAN**) y la seguridad entregada desde la nube (**SSE**, *Security Service Edge*, de 2021: **SWG + CASB + ZTNA**, a menudo con **FWaaS** y DLP) en PoP (puntos de presencia) cercanos al usuario, con **una sola política** para sede, sucursales y teletrabajo.

> [!ANALOGY] Controles en cada salida de la autopista
> Antes todos los coches iban a la comisaría central a pasar la inspección (*backhaul* al firewall de la sede). Con SASE hay un control idéntico en cada salida: misma normativa, sin desvíos.

> [!WHY] ¿Qué gana y qué cuesta?
> Gana política coherente, menos latencia hacia SaaS y adiós a los concentradores VPN. Cuesta dependencia del proveedor, cobertura de sus PoP y decisiones sobre residencia de logs y privacidad de la inspección TLS.

> [!EXAM] Cómo lo verás en inglés
> - *"Branch traffic is **backhauled** to HQ"* → **SASE**; *"SWG, CASB and ZTNA in one **cloud-delivered** service"* → **SSE**.
> - *"**Application-aware routing** across WAN links"* → **SD-WAN**; *"**separate the control plane** from the data plane"* → **SDN**.

> [!TRAP] Distractores típicos
> - «SD-WAN da seguridad»: da conectividad inteligente; la seguridad la aporta SSE o un firewall.
> - «SASE es un appliance para cada sucursal»: es un servicio cloud; en la sucursal queda, como mucho, el *edge* SD-WAN.

## 18. Defining subject-object relationships {#subject-object}

Detrás de toda política Zero Trust hay la misma frase: **qué sujeto** puede hacer **qué operación** sobre **qué objeto** y **en qué condiciones**. Cada parte significa algo concreto:

- **Subject:** quien actúa: usuario, servicio, dispositivo, proceso o agente de IA. Los sujetos **no humanos** suelen ser mayoría y los más olvidados.
- **Object:** sobre lo que se actúa: dato, archivo, API, tabla o registro concreto.
- **Operation y conditions:** leer, escribir, aprobar; desde qué dispositivo, a qué hora, con qué riesgo.

Definirlas consiste en mapear los **flujos de transacción** de cada *protect surface* y escribir **solo** lo permitido. John Kindervag lo llama **método Kipling** (*who, what, when, where, why, how*). Conecta con ABAC (NIST SP 800-162) y con el BOLA de §6, que es justamente una relación sujeto-objeto mal comprobada.

**Pista:** *"document which **subjects** require which **operations** on which **objects** under what conditions"* → **defining subject-object relationships**. No es clasificar datos (eso dice qué es sensible, no quién lo usa) ni segmentar por subred.

## 19. Comparativas y decisiones {#decisiones}

Para terminar, esta tabla junta los escenarios más repetidos de la semana con su respuesta. Úsala como repaso rápido: si reconoces la frase del enunciado, deberías ser capaz de explicar por qué la opción de la derecha es la correcta y las demás no.

| Si el escenario dice… | Elige… |
|---|---|
| Bloquear descargas en BYOD sin agente, en una app sancionada | **Reverse proxy CASB** (session controls vía IdP) |
| PII ya compartida públicamente en el tenant SaaS | **API-based CASB** |
| Secretos en claro en el state de Terraform | **Remote backend** cifrado + locking + **rotar** |
| Solo imágenes construidas por CI en el clúster | **cosign + verificación en admission** |
| Usuario cambia el ID en la URL y ve datos ajenos | **Object-level authorization** (BOLA) |
| La clave nunca puede estar en el proveedor | **HYOK / external KMS** |
| SSRF que roba credenciales de instancia | **IMDSv2 obligatorio** + corregir SSRF |
| Que ninguna cuenta de la organización pueda hacer X | **Preventative** (SCP/RCP) |
| El riesgo del equipo cambia a mitad de sesión | **Continuous authorization** |
| Acceso sensible desde un lugar nuevo | **Step-up authentication** |
| Terceros con acceso a una sola app interna | **ZTNA clientless** |
| Sucursales con *backhaul* y SaaS lento | **SASE** |

## Resumen en inglés (Read it like the exam) {#resumen-en}

In the **shared responsibility model**, the provider secures the cloud itself, while the customer always owns **data, identities and service configuration**; most cloud breaches are customer **misconfigurations**. A **CASB** in **forward proxy** mode inspects all traffic from managed devices, including **shadow IT**; in **reverse proxy** mode it enforces **session controls** on sanctioned apps from unmanaged devices; in **API-based** mode it scans data at rest and remediates **out-of-band**, but cannot block inline.

Infrastructure is code. Secure the **CI/CD pipeline** with **policy as code** and short-lived **OIDC** credentials; keep the **Terraform state** in an encrypted, locked remote backend and detect **drift**. **Ansible** is agentless and idempotent. Monitor packages to stop **dependency confusion**. Run minimal, **signed** images as non-root; in **Kubernetes**, combine **RBAC**, **admission control**, **Pod Security Standards**, default-deny **NetworkPolicies** and **encryption at rest** for Secrets. Give each **serverless function** its own least-privilege role. Enforce **object-level authorization**, **rate limiting** and centralized **logging** for APIs. Choose **provider-managed keys, CMK, BYOK or HYOK** by balancing control against availability, and use **crypto-shredding** against **data remanence**.

**Zero Trust** (NIST SP 800-207) removes implicit trust based on network location. The **policy engine** decides, the **policy administrator** executes and the **policy enforcement point** enforces, using signals such as CDM, threat intelligence and identity. **Continuous authorization** and **context-based reauthentication** re-evaluate sessions when risk changes. **Microsegmentation** limits lateral movement, **ZTNA** replaces network-level VPN access with per-application access, **data perimeters** restrict who, what and from where, and **SASE** combines **SD-WAN** with cloud-delivered **SSE**.

## Glosario de la semana {#glosario}

:::glossary w06

## Cobertura de objetivos {#cobertura}

| Sub-tema oficial (EN) | Dónde se explica |
|---|---|
| 2.5 CASB: API-based, Proxy-based | [§2](#casb), [§2.1](#casb-proxy), [§2.2](#casb-api) |
| 2.5 Shadow IT detection | [§2.3](#shadow-it) |
| 2.5 Shared responsibility model | [§1](#shared-responsibility) |
| 2.5 CI/CD pipeline | [§3.1](#cicd) |
| 2.5 Terraform | [§3.2](#terraform) |
| 2.5 Ansible | [§3.3](#ansible) |
| 2.5 Package monitoring | [§3.4](#package-monitoring) |
| 2.5 Container security | [§4.1](#container-security) |
| 2.5 Container orchestration | [§4.2](#kubernetes) |
| 2.5 Serverless: Workloads, Functions, Resources | [§5](#serverless) |
| 2.5 API security: Authorization, Logging, Rate limiting | [§6](#api-security) |
| 2.5 Cloud vs. customer-managed: Encryption keys, Licenses | [§7.1](#encryption-keys), [§7.2](#licenses) |
| 2.5 Cloud data security: Data exposure, Data leakage, Data remanence, Insecure storage resources | [§8](#cloud-data), [§8.5](#imds) |
| 2.5 Cloud control strategies: Proactive, Detective, Preventative | [§9](#control-strategies), [§9.1](#cnapp) |
| 2.5 Customer-to-cloud connectivity | [§10.1](#customer-to-cloud) |
| 2.5 Cloud service integration | [§10.2](#cloud-integration) |
| 2.5 Cloud service adoption | [§10.3](#cloud-adoption) |
| 2.6 Continuous authorization | [§12](#continuous-authorization) |
| 2.6 Context-based reauthentication | [§12.1](#context-reauth) |
| 2.6 Network architecture: Segmentation, Microsegmentation | [§13.1](#microsegmentation) |
| 2.6 Network architecture: VPN, Always-on VPN | [§13.2](#vpn-ztna) |
| 2.6 API integration and validation | [§14](#zt-api) |
| 2.6 Asset identification or management | [§15](#asset-management) |
| 2.6 Security boundaries: Data perimeters, Secure zone, System components | [§16](#security-boundaries) |
| 2.6 Deperimeterization: SASE, SD-WAN, SDN | [§17](#deperimeterization) |
| 2.6 Defining subject-object relationships | [§18](#subject-object) |
| 2.6 (base) Zero Trust, NIST SP 800-207, CISA ZTMM | [§11](#zero-trust) |

## Practica {#practica}

- [Preguntas interactivas de 2.5 (cloud)](../evaluaciones/practica.html?obj=2.5) · [Preguntas de 2.6 (Zero Trust)](../evaluaciones/practica.html?obj=2.6)
- Labs: [Lab 09 — Cloud account security audit](../labs/lab-09-cloud-security/index.html) · [Lab 20 — From VPN to Zero Trust](../labs/lab-20-zero-trust/index.html)
- [Plan de la semana](README.md)
