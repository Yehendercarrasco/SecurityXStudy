# Semana 09 — Automatización de la seguridad (Security automation)

> [!KEY] Qué vas a dominar
> Cómo construir y operar automatización **segura**: scripts, tareas programadas y eventos, IaC con *policy as code* y drift, formatos de configuración, APIs cloud, IA generativa, contenedores, parcheo por anillos, contención automática, SOAR, escaneo, SCAP y flujos de aprobación. El objetivo 3.6 pregunta casi siempre lo mismo: **qué automatizar, con qué herramienta y con qué frenos**.
> **Objetivo CAS-005:** 3.6 (*Given a scenario, use automation to secure the enterprise*)

:::toc

## 0. Fundamentos previos {#fundamentos}

> [!TIP] Repaso exprés
> Si algo de esta sección te suena nuevo, repásalo en la Semana 00: [Cloud+ · IaC, CI/CD y despliegues](../semana-00-nivelacion/teoria-cloud-plus.md#cl-despliegue) · [CySA+ · SIEM y SOAR](../semana-00-nivelacion/teoria-cysa-plus.md#cy-siem) · [CySA+ · gestión de vulnerabilidades](../semana-00-nivelacion/teoria-cysa-plus.md#cy-vulns).

| Concepto | Qué necesitas recordar |
|---|---|
| **Identidad de ejecución** | Un script actúa con la identidad que lo lanza y hereda **todos** sus permisos |
| **Idempotencia** | Ejecutar dos veces deja el mismo resultado que una: clave si un job se repite o un evento llega duplicado |
| **Declarativo vs. imperativo** | Describir el estado final frente a enumerar los pasos para llegar a él |
| **API REST + JSON** | Casi toda automatización moderna habla HTTP con JSON y se autentica con un token o una identidad |

> [!REMEMBER] Dos frases que ordenan la semana
> 1. La automatización es un **multiplicador**: multiplica tu buen proceso… y también tus errores, a velocidad de máquina.
> 2. Todo lo que automatiza es una **identidad privilegiada que ejecuta código**: protégela como a un administrador.

## 1. Automatizar con seguridad: el marco común {#marco}

**La idea en una frase:** automatiza lo que está **definido, medido y es reversible**, y rodea cada automatización de los controles que exigirías a un administrador humano.

> [!ANALOGY] El empleado incansable y literal
> Un script hace exactamente lo que le dijiste, mil veces por minuto, también cuando lo que le dijiste está mal. *Dónde se rompe:* un humano notaría que «esto huele raro» y pararía; el script solo para si programaste esa comprobación (un **guardrail**).

> [!HOW] Los controles de cualquier automatización
> 1. **Identidad propia y mínimo privilegio:** una *service account* o identidad gestionada por tarea.
> 2. **Secretos fuera del código:** gestor de secretos o identidad gestionada; nunca en el script, el repositorio ni la línea de comandos.
> 3. **Código como producto:** versiones, revisión por pares, firma y pipeline con SAST y *secret scanning*.
> 4. **Entradas no confiables:** lo que llega de un log, una alerta o un email se valida con lista blanca y nunca se ejecuta.
> 5. **Idempotencia y simulación** (`--check`, `-WhatIf`, `terraform plan`), **logs** de cada acción y su identidad, y **guardarraíles**: umbrales, aprobación para lo irreversible, **kill switch** y parar ante lo inesperado (*fail fast*).

> [!WHY] ¿Por qué tanto control sobre «un script»?
> Porque concentra privilegio y se vigila poco: al atacante le basta con modificar el script que corre como administrador cada noche.

> [!EXAM] Cómo lo verás en inglés
> - *"...reduce **human error**, eliminate **repetitive tasks**, ensure **consistency**"* → automatiza; *"...the automation **runs with excessive privileges**"* → **least privilege** + **dedicated service account**.
> - Colocaciones: *automate a task*, *schedule a job*, *trigger a workflow*, *orchestrate tools*, *enforce a guardrail*, *roll back a change*.

> [!TRAP] Distractor típico: «ejecútalo como Domain Admin o root para que no falle». Así se convierte un script en una puerta trasera. Y automatizar un proceso mal definido solo produce errores más rápido.

## 2. Scripting: PowerShell, Bash y Python {#scripting}

| Lenguaje | Dónde brilla | Uso típico en seguridad |
|---|---|---|
| **PowerShell** | Windows, Active Directory, Microsoft 365; trabaja con **objetos** | Logs de eventos, auditoría de AD, hardening, respuesta en endpoints |
| **Bash** | Linux/Unix y contenedores; tuberías de **texto** | Procesar logs con `grep` y `awk`, tareas cron, comprobaciones |
| **Python** | Multiplataforma, APIs REST, JSON | Integraciones SIEM/SOAR, enriquecimiento, auditorías cloud con SDK |

### 2.1 PowerShell {#powershell}

**La idea en una frase:** PowerShell es el lenguaje de administración de Windows y, por eso, favorito del atacante; la defensa no es prohibirlo, sino **controlar qué puede ejecutarse y registrar lo que se ejecuta**.

> [!ANALOGY] Cajas etiquetadas frente a folios
> En Bash viajan **folios de texto** que recortas con `awk`; en PowerShell, **cajas etiquetadas**: objetos con propiedades (`TimeCreated`, `Id`) que filtras por nombre. *Dónde se rompe:* para guardar o enviar, PowerShell también acaba convirtiendo las cajas en texto.

> [!REAL] Logons fallidos de las últimas 24 h, por cuenta e IP
> `-FilterHashtable` filtra en el servicio de logs; el `catch` solo tolera «no hay eventos», y un acceso denegado sigue siendo un error visible.

```powershell Get-WinEvent con filtro en origen
# Requiere leer el log Security (administrador o grupo Event Log Readers)
$filter = @{ LogName = 'Security'; Id = 4625; StartTime = (Get-Date).AddHours(-24) }
try {
    $events = Get-WinEvent -FilterHashtable $filter -ErrorAction Stop
} catch {
    if ($_.FullyQualifiedErrorId -like 'NoMatchingEventsFound*') { $events = @() } else { throw }
}
$events | ForEach-Object {
    $data = @{}
    foreach ($n in ([xml]$_.ToXml()).Event.EventData.Data) { $data[$n.Name] = $n.'#text' }
    [pscustomobject]@{ User = $data['TargetUserName']; Source = $data['IpAddress'] }
} | Group-Object User, Source | Sort-Object Count -Descending | Select-Object -First 10 Count, Name
```

> [!HOW] Las cuatro piezas de la seguridad de PowerShell
> 1. **Execution policy** (`Restricted`, `AllSigned`, `RemoteSigned`, `Unrestricted`, `Bypass`): decide si se cargan archivos `.ps1` y si exigen firma. Microsoft lo dice: **no es una frontera de seguridad**, sino un cinturón contra ejecuciones accidentales; se salta con `-ExecutionPolicy Bypass`, `-EncodedCommand` o pegando el código en la consola.
> 2. **Script signing** (Authenticode): prueba origen e integridad (cambiar un byte invalida la firma), pero solo protege cuando algo **exige** la firma.
> 3. **Application control + Constrained Language Mode (CLM):** con App Control for Business (antes WDAC) o AppLocker, el sistema decide qué scripts son de confianza; esos corren en `FullLanguage` y el resto en **CLM**, que bloquea tipos .NET arbitrarios, `Add-Type` y COM, justo lo que usan los *loaders* de malware. Esa es la frontera real.
> 4. **Logging:** **Script Block Logging** (evento **4104** en `Microsoft-Windows-PowerShell/Operational`) guarda el código ya desofuscado; Module Logging (4103) y la transcripción lo completan. Y elimina **PowerShell 2.0** donde siga presente: carece de estas defensas (ataques de *downgrade*).

> [!REAL] Firmar, verificar y comprobar el modo de lenguaje
> ```powershell
> $cert = Get-ChildItem Cert:\CurrentUser\My -CodeSigningCert | Select-Object -First 1
> Set-AuthenticodeSignature -FilePath .\Collect-Logons.ps1 -Certificate $cert -TimestampServer 'http://timestamp.example.com'
> (Get-AuthenticodeSignature .\Collect-Logons.ps1).Status    # Valid, HashMismatch, NotSigned...
> $ExecutionContext.SessionState.LanguageMode                  # FullLanguage o ConstrainedLanguage
> Get-ExecutionPolicy -List                                    # MachinePolicy, UserPolicy, Process, CurrentUser, LocalMachine
> ```
> El *timestamp* mantiene válida la firma cuando caduca el certificado. Script Block Logging se activa por GPO en *Administrative Templates → Windows Components → Windows PowerShell*.

> [!EXAM] Cómo lo verás en inglés
> - *"...users **bypass** the execution policy"* → **application control** + **CLM**; *"...see the **deobfuscated** commands"* → **script block logging** (4104).
> - *"...ensure only **approved** scripts run"* → **code signing** exigido por application control; *"PowerShell **downgrade**"* → quitar PowerShell 2.0.

> [!TRAP] Distractor típico: «pon la execution policy en Restricted para bloquear al atacante». Se salta en segundos.

> [!QUIZ] ¿Qué aporta firmar un script si la execution policy es `Bypass`?
> Integridad verificable, pero nadie la exige. Para que la firma **proteja**, algo debe imponerla: `AllSigned` como mínimo y, de verdad, una política de application control que solo confíe en tu certificado.

### 2.2 Bash {#bash}

**La idea en una frase:** Bash encadena programas pequeños que procesan texto línea a línea; es rapidísimo para logs, pero castiga cada descuido de entrecomillado y cada error sin comprobar.

> [!REAL] Top 10 de IP con contraseñas SSH fallidas
> `awk` imprime la palabra que sigue a `from` (la IP), con o sin `invalid user`. No se usa `grep | awk` porque `grep` devuelve **1 si no encuentra nada** y, con `set -e` + `pipefail`, un día sin ataques acabaría en error.

```bash ssh-fails.sh
#!/usr/bin/env bash
set -euo pipefail                       # para ante errores, variables sin definir y fallos en tuberías
log="${1:-/var/log/auth.log}"           # en RHEL: /var/log/secure
[[ -r "$log" ]] || { echo "cannot read $log" >&2; exit 1; }

awk '/sshd\[[0-9]+\]: Failed password/ {
       for (i = 1; i <= NF; i++) if ($i == "from") print $(i + 1)
     }' "$log" | sort | uniq -c | sort -rn | head -n 10
```

> [!HOW] `set -euo pipefail` y el entrecomillado
> 1. `-e`: si un comando falla, el script se detiene (salvo en la condición de un `if` o a la izquierda de `&&`/`||`).
> 2. `-u`: usar una variable no definida es un error. Evita el clásico `rm -rf "$DIR"/*` con `DIR` sin definir, que se convierte en `rm -rf /*`; si puede estar vacía, usa `${DIR:?}`.
> 3. `-o pipefail`: la tubería falla si falla **cualquiera** de sus comandos, no solo el último.
> 4. **Entrecomillado:** `"$file"` evita la **word splitting** (un nombre con espacios se vuelve dos argumentos) y el **globbing** (un `*` se expande); `--` marca el fin de las opciones.
> 5. La **inyección de comandos** llega cuando una cadena se entrega a un shell para que la reinterprete: `eval "$x"`, `bash -c "... $x"`, `ssh host "cmd $x"`. Ahí `;`, `|` o `$( )` se ejecutan. Valida con lista blanca: `[[ $host =~ ^[A-Za-z0-9.-]+$ ]] || exit 2`, y revisa los scripts con `shellcheck`.

> [!TRAP] Distractores típicos
> - «Las comillas simples son más seguras»: `'$var'` no se expande; el comando recibe el texto literal `$var`.
> - «Sin comillas, un `;` en la variable ejecuta otro comando»: no; hay *word splitting* y *globbing* (inyección de argumentos). La ejecución llega con `eval`, `sh -c` o `ssh` remoto.

### 2.3 Python {#python}

**La idea en una frase:** Python es el pegamento de las integraciones de seguridad, y sus tres errores clásicos son **secretos en el código**, **TLS desactivado** y **`shell=True` con datos externos**.

```python enrich.py
import ipaddress
import os
import subprocess

import requests

TI_URL = "https://ti.corp.example/api/v2"
CA_BUNDLE = "/etc/pki/tls/certs/corp-root-ca.pem"    # CA interna: nunca verify=False


def lookup(raw_ip: str) -> dict:
    ip = str(ipaddress.ip_address(raw_ip))            # valida: ValueError si no es una IP
    token = os.environ["TI_API_TOKEN"]                 # inyectado por el scheduler o leído de un vault
    resp = requests.get(
        f"{TI_URL}/lookup",
        params={"ip": ip},                             # requests codifica el parámetro
        headers={"Authorization": f"Bearer {token}"},
        timeout=(3.05, 15),                            # conexión y lectura: no hay timeout por defecto
        verify=CA_BUNDLE,
    )
    resp.raise_for_status()                            # 4xx/5xx → excepción, no datos vacíos
    return resp.json()


def reverse_dns(ip: str) -> str:
    # lista de argumentos y sin shell: el dato nunca se interpreta como comando
    out = subprocess.run(["nslookup", ip], capture_output=True, text=True, timeout=10, check=True)
    return out.stdout
```

> [!WHY] ¿Por qué cada línea?
> - **`os.environ` o un vault:** el secreto no vive en el repositorio y, si falta, el script falla (`KeyError`) en vez de seguir sin autenticación; un gestor de secretos además rota y audita.
> - **`verify` con la CA interna:** `verify=False` «porque el certificado daba error» acepta cualquier certificado, también el de un atacante en medio.
> - **`timeout`:** sin él, una API colgada bloquea el job para siempre.
> - **Sin `shell=True`:** con una f-string, una «IP» como `8.8.8.8; curl http://203.0.113.9/x | sh` ejecuta el segundo comando, y ese dato venía de una alerta: **lo controla el atacante**.

> [!EXAM] Cómo lo verás en inglés
> - *"A script contains **hardcoded credentials**"* → **revoke and rotate**, **secrets manager**, **secret scanning**.
> - *"...the developer **disabled certificate validation**"* → restaurarla con la CA correcta; *"...input concatenated into an **OS command**"* → **command injection** → argument list + **allow-list validation**.

> [!TRAP] Distractor típico: «codifica el token en Base64» o «bórralo del último commit». Base64 no es cifrado y el secreto sigue en el historial: primero se **rota**.

> [!QUIZ] Un script de SOAR falla en producción con `CERTIFICATE_VERIFY_FAILED` contra una API interna. ¿Qué haces?
> Configurar el **CA bundle** de la PKI interna (`verify="/ruta/ca.pem"` o `REQUESTS_CA_BUNDLE`), no `verify=False`. El error dice que el cliente no confía en esa CA, no que la verificación sobre.

## 3. Cron, scheduled tasks y event-based triggers {#programacion}

### 3.1 Cron y scheduled tasks {#cron}

**La idea en una frase:** el *scheduler* ejecuta trabajos a una hora o con un intervalo fijos; es el corazón de la higiene automatizada (escaneos, informes, rotaciones) y uno de los mecanismos de **persistencia** favoritos del atacante (MITRE ATT&CK **T1053**).

> [!HOW] Leer una línea de crontab
> ```text
> ┌──────── minuto (0-59)
> │ ┌────── hora (0-23)
> │ │ ┌──── día del mes (1-31)
> │ │ │ ┌── mes (1-12)
> │ │ │ │ ┌ día de la semana (0-7; 0 y 7 = domingo)
> 0 2 * * 1-5   /opt/soc/bin/nightly-scan.sh   →  02:00 de lunes a viernes
> */15 * * * *  /opt/soc/bin/pull-iocs.sh      →  cada 15 minutos
> ```
> `/etc/crontab` y `/etc/cron.d/*` añaden un **sexto campo con el usuario**; las crontabs de usuario (`crontab -l -u nombre`) no. Revisa también `/etc/cron.daily` y similares, los **systemd timers** (`systemctl list-timers --all`) y `at`. En Windows, cada tarea es un XML en `C:\Windows\System32\Tasks` (`Get-ScheduledTask`).

> [!HOW] Un job seguro
> Usuario de servicio (no root salvo necesidad); script **no escribible por otros** (si cualquiera edita lo que cron ejecuta como root, es una escalada servida); rutas absolutas; ningún secreto en la línea (se ve con `ps`); y `flock -n` para evitar solapes.

> [!WHY] Una tarea programada desconocida es un hallazgo
> Sobrevive a reinicios, corre con la identidad que la creó y se esconde entre tareas legítimas. Por eso se mantiene un **inventario de referencia** (osquery: tablas `crontab` y `scheduled_tasks`), se compara periódicamente, se vigila con FIM y se alerta con el evento **4698** (*a scheduled task was created*). Ante una desconocida: **preserva** la evidencia, averigua **quién y cuándo** la creó (logs, tickets de cambio) y **qué hace**, y búscala en la flota **antes** de borrarla.

> [!EXAM] Cómo lo verás en inglés
> - *"An **unknown cron job** / **scheduled task** was found during a review"* → posible **persistence**: preserve evidence, check change records, scope.
> - *"...the nightly job runs with **excessive privileges**"* → **low-privilege service account**. **Pista:** *"Event ID 4698"* → tarea creada.

> [!TRAP] Distractor típico: «borra la tarea y listo». Destruyes evidencia y no sabes cómo entró el atacante ni qué otras persistencias dejó.

### 3.2 Event-based triggers {#event-triggers}

**La idea en una frase:** en lugar de mirar el reloj, la automatización **reacciona** a algo que ocurre (una alerta, un commit, un ticket, un cambio en la nube), y eso permite responder en segundos.

> [!HOW] Fuentes y reglas comunes
> 1. **Webhooks** (GitHub, el SaaS de correo, los tickets), **buses de eventos cloud** (Amazon EventBridge, Azure Event Grid, Google Eventarc), **SIEM → SOAR** y eventos del sistema (`inotify`, tareas *On an event*).
> 2. **Autentica** el evento y trátalo como entrada no confiable.
> 3. Procésalo de forma **idempotente** (la entrega suele ser *at-least-once*), rechaza **replays** (marca de tiempo e ID ya visto) y evita **bucles** (una función que escribe en el bucket que la dispara).

```json EventBridge: aviso cuando alguien abre un security group (vía CloudTrail)
{
  "source": ["aws.ec2"],
  "detail-type": ["AWS API Call via CloudTrail"],
  "detail": {
    "eventSource": ["ec2.amazonaws.com"],
    "eventName": ["AuthorizeSecurityGroupIngress"]
  }
}
```

```python Verificar la firma de un webhook (patrón HMAC-SHA256)
import hashlib
import hmac


def signature_is_valid(secret: bytes, raw_body: bytes, header_value: str) -> bool:
    expected = "sha256=" + hmac.new(secret, raw_body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, header_value or "")   # comparación en tiempo constante
```

> [!WHY] ¿Por qué la firma y no solo HTTPS o una URL secreta?
> TLS autentica al **servidor**, no a quien envía, y una URL «secreta» acaba en logs y proxies. La firma HMAC prueba que el emisor conoce el secreto compartido y que el cuerpo no cambió; se calcula sobre el **cuerpo en bruto**, antes de parsear el JSON.

> [!EXAM] Cómo lo verás en inglés
> - *"...respond **in near real time** when a security group is opened to 0.0.0.0/0"* → **event-driven** automation, no un cron diario.
> - *"...attackers could **forge** webhook requests"* → **verify the HMAC signature** + anti-replay. *"Periodic report"* → **scheduled**; *"react when X happens"* → **event-based trigger**.

> [!TRAP] Distractor típico: «un cron cada minuto equivale a un evento». Añade latencia y carga, y pierde los cambios que alguien hace y deshace entre dos ejecuciones.

## 4. Infrastructure as code (IaC) {#iac}

**La idea en una frase:** describes la infraestructura en archivos versionados y un pipeline la crea y la mantiene; así puedes **revisar, escanear y bloquear** un cambio antes de que exista y **detectar** lo que alguien toque a mano.

> [!ANALOGY] Foto del plato frente a receta
> Lo **imperativo** es una receta («corta, sofríe, añade»): si medio plato ya está hecho, la receta no lo sabe y repite pasos. Lo **declarativo** es la foto del plato terminado: el cocinero (Terraform, CloudFormation, Kubernetes) compara lo que hay con la foto y hace solo lo que falta. *Dónde se rompe:* ese cocinero también puede tirar el plato entero si un detalle le obliga a empezar de cero (un *replace*); por eso **siempre se lee el plan**.

> [!HOW] Los conceptos que pregunta el examen
> 1. **Declarativo vs. imperativo:** Terraform, CloudFormation y Kubernetes declaran el estado deseado; un script con `aws ec2 run-instances` es imperativo. Ansible queda en medio, con módulos **idempotentes**.
> 2. **Drift:** la realidad se separa del código (un puerto abierto en la consola durante un incidente). Se detecta con `terraform plan -detailed-exitcode` (código **2** = diferencias), el *drift detection* de CloudFormation o un CSPM, y se corrige **por pull request**.
> 3. **Immutable infrastructure:** no se modifica lo desplegado; se construye una imagen nueva y se **reemplaza** (menos drift, rollback a la versión anterior).
> 4. **IaC scanning:** Checkov, Trivy (que absorbió tfsec) o KICS revisan las plantillas en el pull request.
> 5. **Policy as code:** las reglas **de tu organización** (cifrado, regiones, etiquetas) en OPA/Rego, Sentinel o cfn-guard evalúan el **plan**; un *deny* detiene el pipeline.

![Pipeline de IaC seguro: commit y revisión, IaC scanning, plan, policy-as-code gate, aprobación humana, apply con identidad de mínimo privilegio y drift detection; el ClickOps genera drift](../shared/img/w09-iac-pipeline.svg)

> [!REAL] Lo que ve el escáner y lo que dice el plan
> ```hcl main.tf
> resource "aws_security_group" "admin" {
>   name   = "admin-ssh"
>   vpc_id = var.vpc_id
>   ingress {
>     description = "SSH for admins"
>     from_port   = 22
>     to_port     = 22
>     protocol    = "tcp"
>     cidr_blocks = ["0.0.0.0/0"]   # cualquiera en Internet
>   }
> }
> ```
> ```text checkov -d .
> Check: CKV_AWS_24: "Ensure no security groups allow ingress from 0.0.0.0:0 to port 22"
> 	FAILED for resource: aws_security_group.admin
> ```
> ```text terraform plan (extracto)
>   # aws_db_instance.orders must be replaced
> -/+ resource "aws_db_instance" "orders" {
>       ~ storage_encrypted = false -> true # forces replacement
>         # (40 unchanged attributes hidden)
>     }
> Plan: 1 to add, 0 to change, 1 to destroy.
> ```
> Símbolos: `+` crear, `-` destruir, `~` modificar en sitio y `-/+` **destruir y recrear**. Ese plan «solo activa el cifrado»… y **borra la base de datos** para crear otra vacía. Por eso una persona revisa el plan, se aplica exactamente el plan guardado (`terraform apply tfplan`) y los recursos críticos llevan `lifecycle { prevent_destroy = true }`.

> [!WHY] ¿Por qué el código y no la consola?
> En el código cada cambio tiene autor, revisión, escaneo e historial; en la consola es invisible hasta que alguien lo descubre… o lo explota.

> [!EXAM] Cómo lo verás en inglés
> - *"...prevent misconfigured resources from being **provisioned**"* → **IaC scanning** / **policy as code**; *"...changes made **outside of** the IaC tool"* → **drift**; *"...replace rather than patch"* → **immutable infrastructure**.
> - El **state** de Terraform y Ansible, a fondo en la semana 06: [Terraform](../semana-06-arch-cloud-zt/teoria.md#terraform) · [Ansible](../semana-06-arch-cloud-zt/teoria.md#ansible).

> [!TRAP] Distractores típicos
> - «Corrige el drift en la consola, que es más rápido»: el código seguirá sin reflejar la realidad.
> - «El escáner de IaC sustituye a la monitorización»: revisa lo que **va** a desplegarse, no lo que cambie después.

> [!QUIZ] El plan de un cambio «menor» muestra `-/+` en la base de datos de pedidos. ¿Qué haces?
> Parar: `-/+` es destruir y recrear, y perderías los datos. Se diseña una migración (snapshot, copia cifrada, cambio de endpoint) y se protege el recurso con `prevent_destroy` o con una política.

## 5. Configuration files: YAML, JSON, XML y TOML {#config-files}

**La idea en una frase:** la automatización vive en archivos de configuración, y cada formato tiene **trampas de sintaxis y de tipos** que pueden cambiar el significado de un control de seguridad sin que nadie lo note.

![El mismo dato en YAML, JSON, XML y TOML, con las trampas y la defensa de cada formato](../shared/img/w09-formatos-config.svg)

| Formato | Comentarios | Tipos | Dónde lo verás | Trampa estrella |
|---|---|---|---|---|
| **YAML** | Sí (`#`) | **Implícitos**; la indentación es estructura | Kubernetes, Ansible, CI/CD | `NO` → false, tabuladores, carga insegura |
| **JSON** | **No** | string, número, bool, null | APIs REST, políticas IAM, logs | Comas finales, claves duplicadas |
| **XML** | Sí | Texto (el esquema XSD da tipos) | SAML, SCAP, configuraciones .NET | **XXE** y *billion laughs* |
| **TOML** | Sí (`#`) | **Explícitos**, fechas nativas | `pyproject.toml`, herramientas modernas | Pocas: es estricto a propósito |

El mismo dato en los cuatro formatos (cada versión, comprobada con su parser):

```yaml job.yaml
# nightly scan job
job: nightly-vuln-scan
enabled: true
schedule: "0 2 * * *"
targets:
  - 10.0.10.0/24
  - 10.0.20.0/24
notify:
  channel: "#soc-alerts"
  severity_min: 7.0
```

```json job.json
{
  "job": "nightly-vuln-scan",
  "enabled": true,
  "schedule": "0 2 * * *",
  "targets": ["10.0.10.0/24", "10.0.20.0/24"],
  "notify": { "channel": "#soc-alerts", "severity_min": 7.0 }
}
```

```xml job.xml
<?xml version="1.0"?>
<!-- nightly scan job -->
<scanJob name="nightly-vuln-scan" enabled="true">
  <schedule>0 2 * * *</schedule>
  <target>10.0.10.0/24</target>
  <target>10.0.20.0/24</target>
  <notify channel="#soc-alerts" severityMin="7.0"/>
</scanJob>
```

```toml job.toml
# nightly scan job
job = "nightly-vuln-scan"
enabled = true
schedule = "0 2 * * *"
targets = ["10.0.10.0/24", "10.0.20.0/24"]

[notify]
channel = "#soc-alerts"
severity_min = 7.0
```

> [!HOW] Las trampas, una a una
> 1. **YAML, indentación:** solo **espacios**; un tabulador rompe el archivo y otra sangría cuelga la clave del padre equivocado.
> 2. **YAML, tipos implícitos:** en YAML 1.1 (el de PyYAML), `NO`, `off` o `yes` sin comillas son **booleanos** (el *Norway problem*), `1.10` es el float `1.1` y `22:22` es 1342 (base 60). Entrecomilla versiones, códigos de país y puertos, y valida con un esquema. Un cron que empiece por `*` sin comillas ni carga: `*` inicia un alias.
> 3. **YAML, carga segura:** `yaml.safe_load()` solo crea tipos básicos; un cargador completo (`yaml.load(..., Loader=yaml.Loader)`) puede construir objetos de Python desde etiquetas como `!!python/object/apply` y ejecutar código (**insecure deserialization**).
> 4. **JSON:** sin comentarios (RFC 8259) ni comas finales; las **claves duplicadas** dan resultados distintos según el parser (en Python gana la última). Valida con **JSON Schema**.
> 5. **XML:** una DTD puede declarar **entidades externas** (`<!ENTITY x SYSTEM "file:///etc/passwd">`) que un parser permisivo resuelve (**XXE**: lectura de archivos o SSRF), y las anidadas agotan la memoria (*billion laughs*). Desactiva DTD y entidades externas; en Python, `defusedxml`.
> 6. **TOML:** `country = NO` es un **error de sintaxis**, no un `false` silencioso. Python lo lee con `tomllib` (3.11+).

> [!WHY] ¿Por qué un fallo de formato es un fallo de seguridad?
> Porque la configuración **es** el control (la lista de países bloqueados, el `runAsNonRoot` de un pod): si el parser entiende otra cosa, el control cambia en silencio.

> [!EXAM] Cómo lo verás en inglés
> - *"...**comments** and **indentation**"* → YAML; *"...REST APIs"* → JSON; *"...schemas, SAML, SCAP"* → XML; *"...**explicit types**"* → TOML.
> - *"...the parser **resolves external entities**"* → **XXE**; *"...untrusted YAML leads to code execution"* → **safe loading**.

> [!TRAP] Distractor típico: «pasa el archivo a JSON y añade comentarios». El JSON estándar no los admite (JSONC o JSON5 son otros formatos). Y el esquema de XML valida la forma, no desactiva las entidades externas.

> [!QUIZ] ¿Por qué entrecomillar `min_agent_version: "1.10"` en el YAML que fija la versión mínima del agente EDR?
> Sin comillas es el número `1.1`: la política aceptaría agentes de la 1.1 a la 1.9, que quizá no tienen la protección exigida. Entre comillas es el texto `"1.10"` y se compara como versión.

## 6. Cloud APIs y SDKs {#cloud-apis}

**La idea en una frase:** en la nube **todo es una llamada a una API autenticada**; los **SDK** (boto3, Azure SDK, Google Cloud client libraries) firman, reintentan y paginan por ti, y el examen mira tres cosas: **con qué credenciales**, **si lees todas las páginas** y **qué haces cuando la API te frena**.

> [!HOW] Las tres reglas
> 1. **Sin secretos guardados:** una identidad de la plataforma (**IAM role**, **managed identity**, cuenta de servicio vinculada en Google Cloud, **OIDC federation** desde el pipeline) cuyas credenciales temporales encuentra el SDK solo (*default credential chain*). Permisos mínimos: el script de auditoría, solo lectura.
> 2. **Paginación:** las listas llegan por páginas con un marcador (`NextToken`, `nextLink`, `pageToken`); si no lo sigues, auditas la primera página y concluyes que «todo está bien».
> 3. **Rate limits:** al superar la cuota, **HTTP 429** o *throttling*. Reintenta con **exponential backoff + jitter** y respeta `Retry-After`; al crear recursos, un **idempotency token** evita duplicados.

```python mfa_audit.py: usuarios IAM sin MFA
import boto3
from botocore.config import Config

cfg = Config(retries={"max_attempts": 10, "mode": "standard"},   # backoff con jitter ante throttling
             connect_timeout=5, read_timeout=30)
iam = boto3.client("iam", config=cfg)       # credenciales del rol: no hay claves en el código

without_mfa = []
for page in iam.get_paginator("list_users").paginate():             # recorre TODAS las páginas
    for user in page["Users"]:
        if not iam.list_mfa_devices(UserName=user["UserName"])["MFADevices"]:
            without_mfa.append(user["UserName"])
print(f"{len(without_mfa)} IAM users without MFA")
```

> [!WHY] ¿Por qué una identidad y no una clave «bien guardada»?
> Una *access key* filtrada sirve durante meses desde cualquier lugar; las credenciales de un rol caducan en horas y quedan atribuidas a esa carga de trabajo en el log de auditoría.

> [!EXAM] Cómo lo verás en inglés
> - *"...the script uses a **long-lived access key**"* → **IAM role / managed identity**; *"...only the first page of results"* → **pagination**; *"...**HTTP 429**"* → **exponential backoff**.
> - Colocaciones: *assume a role*, *rotate an access key*, *throttle requests*, *paginate results*.

> [!TRAP] Distractor típico: «ejecuta el script en paralelo desde varias máquinas» o «pide más cuota». Lo primero multiplica el *throttling*; lo segundo no arregla la paginación.

## 7. Generative AI: code assist y documentation {#genai}

**La idea en una frase:** la IA generativa acelera escribir scripts, reglas y documentación, pero produce el **borrador de un colaborador que no rinde cuentas**: responsabilidad, revisión y controles siguen siendo tuyos.

> [!ANALOGY] El becario brillante que inventa con aplomo
> Escribe rápido, conoce todos los lenguajes y nunca dice «no lo sé»: cuando no sabe, **inventa con la misma seguridad**, sea un parámetro, una librería o una cita. *Dónde se rompe:* un becario aprende de tus correcciones; el asistente puede repetir el error en la siguiente sesión.

> [!HOW] Usos, riesgos y controles
> 1. **Code assist** (scripts, KQL, regex, reglas Sigma, explicar código heredado). **Riesgos:** código inseguro (`shell=True`, `verify=False`, secretos); **package hallucination**: sugiere una librería inexistente y un atacante registra ese nombre (*slopsquatting*); **licencias** (*copyleft*).
> 2. **Documentation** (runbooks, resúmenes de incidentes, notas de cambio). **Riesgo:** comandos u opciones inventados que nadie verifica.
> 3. **En ambos:** **fuga de datos** al pegar código propietario o datos de clientes en una herramienta pública, y **prompt injection** si la IA procesa contenido no confiable.
> 4. **Controles:** herramientas **aprobadas** con contrato empresarial y una política de qué nunca se pega; **revisión humana** y el **mismo pipeline** que el código humano (SAST, SCA, *secret scanning*, licencias); dependencias verificadas e instaladas solo desde el registro interno; runbooks probados en laboratorio; y DLP. El gobierno de la IA se ve en la [semana 03](../semana-03-grc-threat/teoria.md).

> [!EXAM] Cómo lo verás en inglés
> - *"...the AI-generated script **imports a package that does not exist** in the internal registry"* → package hallucination → verify before use.
> - *"...developers **paste proprietary source code** into a public chatbot"* → **data leakage** → approved enterprise tool + policy + DLP.
> - *"...ensure AI-generated code meets security standards"* → **human review** + **SAST/SCA**.

> [!TRAP] Distractores típicos
> - «El proveedor del modelo ya revisa la seguridad del código»: la responsabilidad de lo que despliegas es tuya.
> - «Prohíbe toda IA»: sin alternativa aprobada, la gente la usa a escondidas y pierdes visibilidad.

## 8. Containerization {#containers}

**La idea en una frase:** un contenedor empaqueta una herramienta con sus dependencias en una **imagen inmutable** que corre igual en el portátil, el pipeline y producción: la unidad natural de automatización.

> [!HOW] Qué aporta y cómo se asegura
> 1. **Reproducible y efímero:** la herramienta va en una imagen con versión fija; cada job arranca limpio y se destruye al acabar.
> 2. **Inmutable:** no se parchea un contenedor en marcha; se **reconstruye** la imagen, se escanea, se firma y se redespliega (rollback = imagen anterior).
> 3. **Endurecido:** base mínima fijada por *digest*, sin secretos en capas, escaneo en CI **y** en el registro, usuario no root, solo lectura, sin capacidades extra y **nunca** montar `docker.sock` (equivale a root en el host).

```bash Pipeline: escanear antes de publicar y ejecutar con mínimos privilegios
trivy image --exit-code 1 --severity CRITICAL,HIGH registry.example.com/soc/enricher:1.4.2
docker run --rm --read-only --cap-drop ALL --security-opt no-new-privileges \
  --user 10001:10001 --pids-limit 200 registry.example.com/soc/enricher:1.4.2
```

Imágenes, firma con cosign y Kubernetes, en detalle: [semana 06](../semana-06-arch-cloud-zt/teoria.md#container-security).

> [!EXAM] Cómo lo verás en inglés
> - *"...run security tooling **consistently** across environments"* → **containerization**; *"...a vulnerability in the **base image**"* → **rebuild and redeploy**; *"...mounts the **Docker socket**"* → control total del host.

> [!TRAP] Distractor típico: «entra con `docker exec` y actualiza los paquetes». El cambio se pierde en el siguiente despliegue, crea drift y la imagen del registro sigue vulnerable.

## 9. Automated patching {#patching}

**La idea en una frase:** parchear a velocidad de máquina **sin** romper el negocio: por **anillos**, empezando por un **canary**, con **puertas de salud** medibles, **ventanas** de mantenimiento y un **rollback** preparado.

> [!ANALOGY] El ensayo clínico por fases
> Un medicamento nuevo se prueba primero en pocos voluntarios, luego en más, y se detiene si aparecen efectos adversos. *Dónde se rompe:* un parche normalmente se puede desinstalar… salvo el firmware o una migración de esquema, que pueden no tener vuelta atrás.

![Automated patching por anillos: source y test, canary, pilot, broad y critical, health gates, rollback, verificación, parche de emergencia y cargas inmutables](../shared/img/w09-patch-rings.svg)

> [!HOW] El ciclo completo
> 1. **Inventario** (CMDB, agente, escáner) y **fuente controlada**: **WSUS**, **Intune**, repositorios espejo, AWS Systems Manager Patch Manager o Ansible; **pruebas** en preproducción.
> 2. **Anillos:** *canary* (IT y SOC), *pilot* (muestra de cada área, modelo y app), *broad* (el resto) y, al final, los **críticos** (DC, bases de datos, OT), que en clúster se parchean **nodo a nodo**.
> 3. **Health gates:** tras cada anillo, *soak time* y métricas con umbrales fijados de antemano (caídas, servicios, tickets). Si fallan: **halt + rollback** (desinstalar, snapshot, imagen anterior o *blue/green*).
> 4. **Verificación:** un **reescaneo** confirma el cierre; lo no parcheable pasa a **excepción** con dueño, fecha y control compensatorio (*virtual patching* con WAF o IPS, aislamiento).

```yaml patch-web.yml: canary de 1 host, lotes crecientes y parada ante el primer fallo
- name: Rolling security patching (web tier)
  hosts: web
  become: true
  serial: [1, "10%", "50%"]        # 1 host (canary), luego el 10 % y después lotes del 50 %
  max_fail_percentage: 0            # cualquier fallo detiene el resto del despliegue
  tasks:
    - name: Apply security updates only
      ansible.builtin.dnf:
        name: "*"
        security: true
        state: latest

    - name: Check whether a reboot is required
      ansible.builtin.command: needs-restarting -r
      register: reboot_check
      changed_when: false
      failed_when: reboot_check.rc not in [0, 1]

    - name: Reboot if required
      ansible.builtin.reboot:
        reboot_timeout: 900
      when: reboot_check.rc == 1

    - name: Health check before the next batch
      ansible.builtin.uri:
        url: "https://{{ inventory_hostname }}/healthz"
        status_code: 200
      register: health
      retries: 5
      delay: 10
      until: health.status == 200
```

> [!WHY] ¿Por qué no «todo a la vez, esta noche»?
> Un parche defectuoso en 6.000 equipos a la vez es una caída provocada por ti; los anillos lo convierten en un fallo pequeño que detecta el canary.

> [!EXAM] Cómo lo verás en inglés
> - *"...minimize the risk that a faulty update **disrupts** all systems"* → **ring deployment** + **canary**; *"...**actively exploited**"* → **emergency change** (anillos comprimidos, no saltados); *"...cannot be patched"* → **compensating controls**.
> - Colocaciones: *roll back an update*, *stage a rollout*, *schedule a maintenance window*.

> [!TRAP] Distractor típico: «desactiva las actualizaciones automáticas porque una vez rompieron algo». Cambia un riesgo de disponibilidad por uno de seguridad mayor; la respuesta es poner anillos y gates.

> [!QUIZ] El canary pasa, pero el 3 % del anillo piloto pierde la VPN tras el parche. ¿Qué hace el proceso?
> El **health gate** del piloto falla: se detiene la promoción, se revierte en los afectados y se analiza con el fabricante. Por eso el piloto incluye cada modelo y cada app crítica: el canary de IT no usaba ese cliente VPN.

## 10. Auto-containment {#auto-containment}

**La idea en una frase:** cuando una detección es lo bastante fiable, la plataforma **contiene sola** (aísla el equipo, deshabilita la cuenta, bloquea el indicador) porque el atacante se mueve más rápido que un analista; el arte está en los **guardarraíles** que impiden que un falso positivo apague la empresa.

> [!ANALOGY] El diferencial de la casa
> Ante un cortocircuito, el diferencial corta en milisegundos sin preguntar, pero **solo ese circuito**; si saltara cada vez que enciendes el horno, lo quitarías. *Dónde se rompe:* al diferencial no se le engaña a propósito; a tu automatización, sí (un atacante puede provocar falsos positivos para que te aísles tú solo).

![Auto-containment con guardarraíles: detección, evento al SOAR, comprobaciones de confianza, criticidad, volumen, allowlist y kill switch, y las tres salidas posibles](../shared/img/w09-auto-containment.svg)

> [!HOW] Cómo se diseña
> 1. **Automatiza lo reversible y de radio pequeño:** **network isolation** desde el EDR (mantiene el canal con la consola), revocar sesiones, deshabilitar una cuenta estándar, bloquear un hash, cuarentena de una instancia cloud (security group sin tráfico + snapshot).
> 2. **Umbral de confianza:** severidad alta **y** una señal que la corrobore (otra regla, un archivo señuelo tocado, un hash malicioso conocido).
> 3. **Criticidad del activo:** workstations, automático; DC, servidores críticos, OT o cuentas VIP → **human-in-the-loop** con tiempo límite y escalado.
> 4. **Circuit breaker** (máximo de N aislamientos por hora), **allowlist** (escáneres, *honeypots*) y **kill switch**.
> 5. **Después:** verificar, notificar, fijar un **TTL** de revisión y pasar a respuesta a incidentes: **contener no es erradicar**, y aislar conserva la evidencia que un apagado destruiría. Antes de activarlo, semanas en **modo simulación** para medir los falsos positivos.

> [!REAL] La regla como pseudocódigo de playbook (sintaxis genérica, no de un producto concreto)
> ```yaml auto-contain-ransomware
> trigger: edr.alert
> conditions:
>   - alert.severity == "high" and alert.category == "ransomware"
>   - any_of: [alert.related_alerts >= 1, alert.decoy_file_touched, alert.hash_verdict == "malicious"]
> guardrails:
>   auto_asset_tiers: ["workstation"]       # DC, servidores críticos y OT → aprobación
>   max_isolations_per_hour: 10             # circuit breaker
>   exclude_group: "SOC-Scanners-Honeypots"
>   kill_switch: "flags/auto_contain_enabled"
> actions:
>   - edr.isolate_host: {mode: full, keep_edr_channel: true}
>   - identity.revoke_sessions: {user: alert.user}
>   - case.update: {status: contained, review_ttl_hours: 24}
> on_guardrail_block:
>   - approval.request: {approvers: "soc-leads", timeout_minutes: 15, on_timeout: escalate}
> ```

> [!WHY] ¿Por qué no aislar todo lo que alerte?
> Con miles de alertas al día, incluso una regla con un 99 % de precisión aísla por error varios equipos diarios, y una firma defectuosa puede aislar cientos en minutos: un **DoS autoinfligido**. Automatiza lo reversible, de alta confianza y radio pequeño; para lo crítico o irreversible, pide permiso.

> [!EXAM] Cómo lo verás en inglés
> - *"...respond at **machine speed** / reduce **dwell time**"* → **auto-containment**; *"...minimize **business disruption** from false positives"* → **thresholds**, corroborating signals, **human approval** for critical assets, **rate limits**.
> - *"...contain the host but **preserve volatile evidence**"* → **network isolation**, no apagar ni reinstalar.

> [!TRAP] Distractores típicos
> - «Reinstalación automática del equipo»: irreversible y destruye evidencia.
> - «Aprobación humana para todo»: segura frente a falsos positivos, pero llega tarde contra el ransomware; el examen premia el equilibrio.

> [!QUIZ] El SOAR aisló el servidor de nóminas el día de pago por un falso positivo. ¿Qué guardarraíl faltaba?
> La **criticidad del activo**: un servidor crítico de negocio no se aísla sin **aprobación humana** (con escalado si nadie responde). Probablemente faltaba también una señal que corroborase la alerta.

## 11. SOAR: runbooks y playbooks {#soar}

**La idea en una frase:** una plataforma **SOAR** conecta tus herramientas por API (**orchestration**), ejecuta tareas repetitivas sin intervención (**automation**) y gestiona cada caso con aprobaciones, evidencias y métricas (**response**); el SIEM detecta y correlaciona, el SOAR actúa.

> [!ANALOGY] El director de orquesta y las partituras
> El SOAR no toca ningún instrumento: hace que el gateway de correo, el EDR, el IdP y el firewall toquen **juntos y a tiempo**. El **playbook** es la partitura de la obra (qué suena, cuándo y quién entra); el **runbook**, la técnica exacta de un pasaje. *Dónde se rompe:* a una orquesta no le escribe la partitura el público; a tu SOAR le llegan datos del atacante (el email, la URL) y debe tratarlos como hostiles.

> [!HOW] Las piezas
> 1. **Playbook:** flujo para **un tipo de incidente** (disparador, enriquecimiento, decisiones, acciones, aprobaciones y cierre): *qué hacemos, cuándo y quién decide*. En SOAR es el flujo automatizado.
> 2. **Runbook:** procedimiento **paso a paso** de una tarea concreta (purgar un mensaje, resetear credenciales, aislar un equipo), la pieza automatizable que el playbook invoca: *cómo se hace*. Algunos fabricantes usan los términos como sinónimos; el examen sigue esta distinción.
> 3. **Enrichment** (reputación, sandbox, SPF/DKIM/DMARC, criticidad del activo), **case management** (artefactos, decisiones, quién aprobó qué y tiempos: el **audit trail** y las métricas MTTD y MTTR) y **human-in-the-loop** para lo de alto impacto.

![SOAR phishing playbook: trigger, enrich, decide, contain, notify y close, con la rama de falsos positivos, la aprobación humana y el case management](../shared/img/w09-soar-phishing-playbook.svg)

> [!STEPS] El playbook de phishing, en el orden de una PBQ
> 1. **Trigger:** el usuario reporta el email y el SOAR abre un caso.
> 2. **Parse:** cabeceras, URLs y hashes, con los enlaces desactivados (*defang*).
> 3. **Enrich:** reputación, sandbox, autenticación del dominio, contexto del usuario.
> 4. **Decide:** *malicious*, *suspicious* o *benign* (los falsos positivos se cierran).
> 5. **Scope:** el mismo mensaje en todos los buzones y quién hizo clic.
> 6. **Contain:** purga, bloqueo y, si alguien dio credenciales, reset y revocación de sesiones (con aprobación si es VIP).
> 7. **Notify y close:** informar, documentar y ajustar reglas.

> [!WHY] ¿Por qué SOAR y no un script por herramienta?
> Por la **coordinación**: un flujo que usa diez APIs, decide con reglas visibles, pide aprobación y lo registra todo. Y como guarda credenciales de casi todo, el SOAR es una **joya de la corona**: mínimo privilegio por integración, secretos en un vault, playbooks versionados.

> [!EXAM] Cómo lo verás en inglés
> - *"...analysts spend hours on **repetitive** phishing triage"* → **SOAR playbook**; *"...**integrate** the email gateway, EDR and ticketing"* → **orchestration**.
> - *"...**document** every action for the auditors"* → **case management**; *"...approval before disabling an executive's account"* → **human-in-the-loop**.
> - *"...step-by-step procedure for a specific task"* → **runbook**; *"...decision logic for an incident type"* → **playbook**.

> [!TRAP] Distractor típico: «el SIEM remediará automáticamente». El SIEM detecta y correlaciona; orquestar la respuesta es del SOAR (o de las funciones de respuesta del EDR/XDR). Y automatizar lo irreversible, como borrar cuentas, exige aprobación.

## 12. Vulnerability scanning and reporting {#vuln-scanning}

**La idea en una frase:** escanear es lo fácil; el valor está en elegir **cómo** escanear cada entorno, **priorizar** con contexto y **convertir** los hallazgos en tickets con dueño, plazo y verificación.

| Modo | Cómo funciona | Ventaja | Límite |
|---|---|---|---|
| **Unauthenticated** | Desde la red: puertos, banners, pruebas remotas | La vista del atacante externo | Deduce versiones: más falsos positivos y negativos |
| **Credentialed** | Inicia sesión (SSH, WinRM, SMB) y lee paquetes y configuración | Mucho más preciso | La cuenta de escaneo es un objetivo: dedicada, mínima, en un vault |
| **Agent-based** | Un agente en el equipo informa de inventario y vulnerabilidades | Cubre portátiles fuera de la red | Hay que desplegar agentes; lo **agentless** (red, API o snapshots cloud) evita instalar nada |
| **Passive** | Analiza el tráfico sin enviar sondas | Seguro para OT y dispositivos frágiles | Solo ve lo que habla por la red |

> [!HOW] Priorizar: cuatro preguntas distintas
> 1. **CVSS:** ¿qué tan grave sería? (severidad técnica de 0.0 a 10.0, de FIRST).
> 2. **EPSS:** ¿qué probabilidad hay de que se explote en los próximos 30 días? (FIRST, de 0 a 1, recalculado a diario).
> 3. **CISA KEV:** ¿se está explotando ya? (catálogo de explotación activa confirmada).
> 4. **Contexto:** ¿está expuesto a Internet?, ¿qué criticidad tiene el activo?, ¿hay controles compensatorios?

![Priorizar vulnerabilidades combinando CVSS, EPSS, KEV y contexto del activo en cuatro niveles de acción, con un ejemplo ficticio](../shared/img/w09-priorizacion-vulns.svg)

> [!REAL] Del escaneo al ticket, automatizado
> 1. El escáner exporta (JSON, CSV, XML o ARF) y una automatización **deduplica** por activo y vulnerabilidad.
> 2. Calcula la prioridad y abre un **ticket** al dueño del activo con su SLA; las **excepciones** llevan justificación, control compensatorio y caducidad.
> 3. Un **reescaneo** cierra el ticket solo si el hallazgo desaparece.
> 4. **Reporting** por audiencia: tendencia y cumplimiento de SLA para la dirección; detalle y remediación por activo para los equipos.

> [!WHY] ¿Por qué no basta con ordenar por CVSS?
> CVSS mide gravedad, no probabilidad ni exposición. Un 9.8 en un servidor de pruebas aislado puede esperar al ciclo normal; un 7.5 del catálogo KEV en la VPN expuesta es una emergencia hoy. Más detalle en la [semana 11](../semana-11-ops-siem/teoria-vulnerabilidades.md#priorizacion).

> [!EXAM] Cómo lo verás en inglés
> - *"...the **most accurate** results with the **fewest false positives**"* → **credentialed scan**; *"...laptops that **rarely connect**"* → **agent-based**; *"...**fragile** OT devices"* → **passive**.
> - *"Which vulnerability should be remediated **FIRST**?"* → **KEV + exposed + critical asset**; *"...**likelihood** of exploitation"* → **EPSS**.
> - Colocaciones: *run a credentialed scan*, *validate a finding*, *remediate within the SLA*, *rescan to verify*.

> [!TRAP] Distractores típicos
> - «El escaneo sin credenciales no encontró nada: el servidor está limpio»: solo vio lo que se ve desde fuera.
> - «Usa una cuenta de domain admin para escanearlo todo»: privilegios máximos con sesiones en todas partes son un regalo para el atacante.

> [!QUIZ] Tu política suma CVSS base + 3 si está en KEV + 2 si EPSS ≥ 0,5 + 2 si está expuesto a Internet. ¿Qué va antes: A (CVSS 9.8, EPSS 0,02, interno) o B (CVSS 7.5, en KEV, EPSS 0,94, expuesto)?
> A = 9,8. B = 7,5 + 3 + 2 + 2 = **14,5**. Va primero B, aunque su CVSS sea menor. La fórmula es un ejemplo: cada organización define la suya.

## 13. SCAP {#scap}

**La idea en una frase:** el **Security Content Automation Protocol (SCAP)** es una familia de estándares del NIST (SP 800-126) que define **cómo escribir** checklists, pruebas, nombres y puntuaciones para que cualquier herramienta compatible evalúe un sistema y reporte de la misma forma.

> [!ANALOGY] La inspección técnica del coche
> **XCCDF** es la hoja de inspección (qué se revisa y qué nota necesita cada punto); **OVAL**, el procedimiento y el instrumento de cada medida («mide el dibujo del neumático: debe superar 1,6 mm»); **CPE**, a qué modelos se aplica la hoja; **CVE**, el número oficial de una llamada a revisión, y **CVSS**, lo grave que es el defecto. *Dónde se rompe:* la inspección la hace una persona; SCAP está pensado para que la haga una máquina en miles de equipos cada noche.

![SCAP: el data stream con el benchmark XCCDF y las definiciones OVAL, el escáner, el host y los resultados, más CPE, CCE, CVE y CVSS](../shared/img/w09-scap-componentes.svg)

> [!HOW] Cómo encajan las piezas
> 1. Un **data stream** SCAP (un XML; por ejemplo, `ssg-rhel9-ds.xml` del proyecto SCAP Security Guide) contiene un **benchmark XCCDF** y sus definiciones **OVAL**.
> 2. **XCCDF** define **reglas** (título, severidad, identificadores **CCE**, remediación) y **perfiles** (CIS, DISA STIG, PCI DSS) que las seleccionan; cada regla apunta a su prueba con `check-content-ref`.
> 3. **OVAL** describe la prueba técnica: criterios (AND/OR) que combinan *tests*, y cada test une un **object** (qué mirar: `PermitRootLogin` en `/etc/ssh/sshd_config`) con un **state** (el valor esperado: `no`).
> 4. **CPE** indica a qué plataformas aplica cada regla; si el host no coincide, sale `notapplicable`.
> 5. El escáner (OpenSCAP, DISA SCC o uno comercial validado) produce **resultados XCCDF** por regla (`pass`, `fail`, `error`, `unknown`, `notapplicable`, `notchecked`, `notselected`, `informational`, `fixed`), una **puntuación** y, si se pide, informes **ARF** y HTML.
> 6. Para vulnerabilidades, las definiciones OVAL de los fabricantes citan **CVE** y los informes priorizan con **CVSS**.

```bash Flujo OpenSCAP en RHEL 9 (alto nivel)
sudo dnf install -y openscap-scanner scap-security-guide
DS=/usr/share/xml/scap/ssg/content/ssg-rhel9-ds.xml
oscap info "$DS"                                   # perfiles disponibles y sus IDs
sudo oscap xccdf eval \
  --profile xccdf_org.ssgproject.content_profile_cis_server_l1 \
  --results results.xml --report report.html "$DS"
echo $?                                            # 0 = todo pass, 2 = alguna regla fail o unknown, 1 = error
oscap xccdf generate fix --fix-type ansible \
  --profile xccdf_org.ssgproject.content_profile_cis_server_l1 \
  --output cis-fix.yml "$DS"                       # remediación como playbook: revísala antes de aplicarla
```

> [!REAL] Leer un resultado XCCDF
> ```xml results.xml (extracto)
> <rule-result idref="xccdf_org.ssgproject.content_rule_sshd_disable_root_login" severity="medium" weight="1.000000">
>   <result>fail</result>
>   <check system="http://oval.mitre.org/XMLSchema/oval-definitions-5">
>     <check-content-ref name="oval:ssg-sshd_disable_root_login:def:1" href="#oval0"/>
>   </check>
> </rule-result>
> <score system="urn:xccdf:scoring:default" maximum="100.000000">78.500000</score>
> ```
> La regla «deshabilitar el login de root por SSH» (severidad media) **falló** en este host, según la definición OVAL citada, y el perfil obtiene 78,5 sobre 100. Lo siguiente: remediar, **reescanear** y documentar las excepciones aprobadas.

> [!WHY] ¿Por qué un estándar y no el script de cada equipo?
> Porque el **mismo contenido** (un STIG oficial) da resultados comparables y auditables en herramientas distintas. El NIST valida herramientas SCAP y DISA distribuye los STIG como contenido SCAP.

> [!EXAM] Cómo lo verás en inglés
> - *"...**automate** configuration **compliance** checks against a benchmark"* → **SCAP** (XCCDF + OVAL).
> - *"...checklist language with **rules, profiles and scoring**"* → **XCCDF**; *"...language to describe **system state tests**"* → **OVAL**; *"...**naming scheme for platforms**"* → **CPE**; *"...unique vulnerability **identifier**"* → **CVE**; *"...**severity score**"* → **CVSS**.

> [!TRAP] Distractores típicos
> - «OVAL es el checklist»: el checklist es **XCCDF**; OVAL es la prueba técnica.
> - «CPE identifica vulnerabilidades»: identifica **plataformas**; las vulnerabilidades son **CVE** y los ajustes de configuración, **CCE**.
> - «SCAP es un escáner»: es una familia de estándares; **OpenSCAP** la implementa. Ni **EPSS** ni **KEV** forman parte de SCAP.

> [!QUIZ] Una regla sale `notapplicable` en un servidor y `notchecked` en otro. ¿Qué significa cada resultado?
> `notapplicable`: la regla no aplica a esa plataforma (por ejemplo, el CPE no coincide). `notchecked`: no tiene comprobación automatizable o el motor no la soporta, así que requiere revisión manual. Ninguno es un `pass`.

## 14. Workflow automation {#workflow}

**La idea en una frase:** automatizar el **proceso** alrededor de la tarea técnica (quién pide, quién aprueba, qué ticket se abre, cuándo se escala y cómo se cierra) sin perder la **segregación de funciones** ni el **rastro de auditoría**.

> [!HOW] Patrones habituales
> 1. **Ticketing integrado:** hallazgo → ticket con dueño y SLA → escalado → cierre automático tras verificar.
> 2. **Aprobaciones:** acceso privilegiado aprobado por el responsable y provisionado **con caducidad** (*just-in-time*); el parcheo mensual, como cambio estándar preaprobado.
> 3. **ChatOps:** el ingeniero escribe `/contain host-042`; el bot comprueba su identidad (SSO + MFA) y su rol, pide la aprobación de **otra** persona autorizada, ejecuta vía la API del SOAR y registra ambas identidades en el ticket.
> 4. **Altas y bajas** de RR. HH. al IdP (SCIM), para que una baja revoque los accesos en minutos.

> [!WHY] ¿Por qué automatizar también la burocracia?
> Porque muchos fallos son de proceso (el ticket que nadie revisa, la excepción que nunca caduca) y un flujo automatizado lo hace igual cada vez y deja constancia.

> [!EXAM] Cómo lo verás en inglés
> - *"...ensure **segregation of duties** in automated approvals"* → quien pide no aprueba; *"...track every finding to **closure**"* → **ticketing integration** + rescan; *"...approve from the **chat platform**"* → **ChatOps** con autenticación, autorización y registro.

> [!TRAP] Distractor típico: «aprobaciones respondiendo a un email» o «un bot con una clave de administrador pegada en el canal». Lo primero es falsificable y sin rastro estructurado; lo segundo deja el secreto fuera del vault y sin control de quién ejecuta.

## 15. Comparativas y decisiones {#decisiones}

| Si el escenario dice… | Elige… |
|---|---|
| Los usuarios se saltan la execution policy | **Application control** + **CLM**; firma de scripts |
| Token en el código, `verify=False` o `shell=True` | **Vault** y rotación · TLS con la CA interna · lista de argumentos + validación |
| Cron o tarea programada desconocida | **Posible persistencia**: preservar, investigar origen y alcance |
| Reaccionar en segundos a un cambio cloud | **Event-based trigger** con eventos autenticados |
| Bloquear recursos no conformes antes de crearlos | **IaC scanning** + **policy as code** sobre el plan |
| Cambios manuales en la consola | **Drift detection** y corrección por pull request |
| El script solo audita una página o recibe 429 | **Pagination** · **exponential backoff** |
| Un parche podría romperlo todo | **Anillos + canary + health gates + rollback** |
| Ransomware: contener ya sin caídas masivas | **Auto-containment** con guardarraíles |
| Portátiles remotos · servidores · OT frágil | **Agent** · **credentialed** · **passive** |
| Cumplimiento automático contra CIS o STIG | **SCAP** (XCCDF + OVAL) |

## Resumen en inglés (Read it like the exam) {#resumen-en}

Automation multiplies both good process and mistakes, so every **script**, **scheduled task** and **playbook** runs as a dedicated **service account** with **least privilege**, keeps secrets in a **secrets manager**, and is reviewed, logged and protected by a **kill switch**. The PowerShell **execution policy** is not a security boundary: use **application control** with **Constrained Language Mode**, **script signing** and **script block logging**. In Bash, use `set -euo pipefail` and quote variables; in Python, never **hardcode credentials**, disable **TLS verification** or pass external input to a shell (**command injection**).

An unknown **cron job** or **scheduled task** may be **persistence**. **Event-based triggers** must authenticate events (an **HMAC** signature) and stay **idempotent**. **IaC scanning** and **policy as code** block misconfigurations before deployment, **drift detection** finds manual changes, and **immutable infrastructure** replaces instead of patching. Know the traps of **YAML**, **JSON**, **XML** (**XXE**) and **TOML**. Cloud scripts use **SDKs** with **managed identities**, **pagination** and backoff for **rate limits**. **Generative AI** output needs human review and package verification.

Rebuild **container** images instead of patching them, and roll out **automated patching** through **rings** with a **canary**, health gates and **rollback**. **Auto-containment** isolates hosts at machine speed within **guardrails**, with **human-in-the-loop** approval for critical assets. **SOAR** orchestrates tools with **playbooks** that call **runbooks**, plus **enrichment** and **case management**. Choose **credentialed**, **agent-based** or **passive** scanning per environment and prioritize with **CVSS**, **EPSS**, **KEV** and asset context. **SCAP** combines **XCCDF**, **OVAL**, **CPE**, **CVE** and **CVSS**, and **workflow automation** adds approvals, ticketing and **ChatOps**.

## Glosario de la semana {#glosario}

:::glossary w09

## Cobertura de objetivos {#cobertura}

| Sub-tema oficial (EN) | Dónde se explica |
|---|---|
| Scripting: PowerShell | [§2.1](#powershell) |
| Scripting: Bash | [§2.2](#bash) |
| Scripting: Python | [§2.3](#python) |
| Cron/scheduled tasks | [§3.1](#cron) |
| Event-based triggers | [§3.2](#event-triggers) |
| Infrastructure as code (IaC) | [§4](#iac) |
| Configuration files: YAML, XML, JSON, TOML | [§5](#config-files) |
| Cloud APIs/software development kits (SDKs) | [§6](#cloud-apis) |
| Generative AI: Code assist, Documentation | [§7](#genai) |
| Containerization | [§8](#containers) |
| Automated patching | [§9](#patching) |
| Auto-containment | [§10](#auto-containment) |
| Security orchestration, automation, and response (SOAR): Runbooks, Playbooks | [§11](#soar) |
| Vulnerability scanning and reporting | [§12](#vuln-scanning) |
| SCAP: OVAL, XCCDF, CPE, CVE, CVSS | [§13](#scap) |
| Workflow automation | [§14](#workflow) |
| (base) Principios de automatización segura | [§1](#marco) |

## Practica {#practica}

- [Preguntas interactivas de 3.6](../evaluaciones/practica.html?obj=3.6)
- Lab: [Lab 10 — Automate the SOC safely](../labs/lab-10-automation-scripts/index.html)
- [Plan de la semana](README.md)
