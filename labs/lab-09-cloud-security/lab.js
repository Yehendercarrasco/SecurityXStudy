// labs/lab-09-cloud-security/lab.js — Auditoría de seguridad de una cuenta cloud (2.5)
LabEngine.init({
  id: "lab-09",
  title: "Lab 09 — Cloud account security audit",
  subtitle_es: "Auditar una cuenta cloud: datos expuestos, IAM, Terraform, contenedores, IMDSv2, claves y shadow IT",
  objectives: ["2.5", "4.2"],
  minutes: 55,
  scenario:
    "<p>You are the cloud security architect at <strong>Altamira Health</strong>, a regional hospital network preparing for a HIPAA risk assessment and a SOC 2 Type II audit. The production AWS account (<code>111122223333</code>) hosts the patient portal on EC2, the claims database on RDS for PostgreSQL and data exports in S3. Staff collaborate in Microsoft 365.</p>" +
    "<p>Over the last quarter, teams moved fast: buckets were shared with partners, the CI role was granted broad permissions \"temporarily\", and the portal is being containerized. Your job is to audit the account, decide what matters most and recommend remediations that will hold up in front of the auditors.</p>",
  scenario_es:
    "<p>Eres el arquitecto de seguridad cloud de Altamira Health, una red hospitalaria que prepara una evaluación de riesgos HIPAA y una auditoría SOC 2 Type II. Debes auditar la cuenta AWS de producción (portal en EC2, base de datos en RDS, exportaciones en S3, Microsoft 365), priorizar hallazgos y proponer remediaciones defendibles.</p>",
  skills: [
    "Delimitar el alcance con el modelo de responsabilidad compartida",
    "Leer políticas de S3 e IAM y logs de acceso para medir una exposición",
    "Detectar secretos en el state de Terraform y drift de configuración",
    "Endurecer una imagen de contenedor y elegir controles de Kubernetes",
    "Reconocer un SSRF contra el metadata service y forzar IMDSv2",
    "Elegir el modelo de claves y clasificar controles (proactive, preventative, detective)"
  ],
  steps: [
    {
      title: "Scope the audit with the shared responsibility model",
      body:
        "<p>Altamira uses three cloud services: the patient portal on <strong>EC2</strong> (IaaS), the claims database on <strong>RDS for PostgreSQL</strong> (PaaS) and <strong>Microsoft 365</strong> (SaaS). Before collecting evidence, you must define which controls are Altamira's responsibility and therefore in scope for your audit.</p>",
      body_es: "<p>Antes de reunir evidencias, define qué controles son responsabilidad de Altamira.</p>",
      task: {
        type: "multi",
        stem: "Which of the following are Altamira's responsibility and must be in scope?",
        stem_es: "¿Cuáles de los siguientes son responsabilidad de Altamira y deben entrar en el alcance?",
        choices: [
          "Patching the guest operating system of the EC2 instances",
          "Patching the host operating system that runs the RDS database engine",
          "Configuring external sharing and guest access in Microsoft 365",
          "Physical security of the provider's data centers",
          "Managing RDS database users and the security groups that reach the database",
          "Maintaining the hypervisor that runs the EC2 instances"
        ],
        answer: [0, 2, 4],
        rationale: [
          "En IaaS, el SO invitado y sus parches son del cliente.",
          "En PaaS, el proveedor parchea el SO y el motor de la base de datos gestionada.",
          "En SaaS, la configuración de compartición y el acceso de invitados son del cliente.",
          "La seguridad física es del proveedor; se verifica con sus atestaciones (SOC 2, ISO 27001).",
          "Los usuarios de la base de datos y las reglas de red que la alcanzan siguen siendo del cliente, incluso en PaaS.",
          "El hipervisor lo opera el proveedor en IaaS."
        ],
        hint: "Repasa el diagrama de capas: datos, identidades y configuración nunca se delegan; el SO invitado en IaaS tampoco.",
        explanation: "El alcance de la auditoría es todo lo que el modelo deja en manos del cliente: SO invitado en IaaS, identidades y red en PaaS y configuración en SaaS. Lo del proveedor se cubre con sus informes de atestación."
      },
      debrief:
        "<p>Separar «lo mío» de «lo del proveedor» evita dos errores típicos: auditar lo que no controlas y, sobre todo, dar por hecho que el proveedor cubre configuraciones que son tuyas. Para la parte del proveedor pide su <strong>SOC 2 Type II</strong> y revisa los <em>complementary user entity controls</em> que el informe espera que implemente el cliente.</p>"
    },
    {
      title: "Investigate an exposed bucket",
      body:
        "<p>A CSPM alert flags the bucket <code>altamira-patient-exports</code>, which a team created to share monthly claims extracts with a billing partner. You collect its configuration.</p>",
      body_es: "<p>Un CSPM alerta sobre un bucket de exportaciones compartido con un socio de facturación.</p>",
      artifact: [
        {
          title: "aws s3api get-public-access-block --bucket altamira-patient-exports",
          lang: "json",
          content:
            "{\n    \"PublicAccessBlockConfiguration\": {\n        \"BlockPublicAcls\": false,\n        \"IgnorePublicAcls\": false,\n        \"BlockPublicPolicy\": false,\n        \"RestrictPublicBuckets\": false\n    }\n}"
        },
        {
          title: "aws s3api get-bucket-policy --bucket altamira-patient-exports --query Policy --output text",
          lang: "json",
          content:
            "{\"Version\":\"2012-10-17\",\"Statement\":[{\"Sid\":\"PartnerDownload\",\"Effect\":\"Allow\",\"Principal\":\"*\",\"Action\":\"s3:GetObject\",\"Resource\":\"arn:aws:s3:::altamira-patient-exports/*\"}]}"
        },
        {
          title: "aws s3api get-bucket-encryption --bucket altamira-patient-exports",
          lang: "json",
          content:
            "{\n    \"ServerSideEncryptionConfiguration\": {\n        \"Rules\": [\n            {\n                \"ApplyServerSideEncryptionByDefault\": {\n                    \"SSEAlgorithm\": \"AES256\"\n                },\n                \"BucketKeyEnabled\": false\n            }\n        ]\n    }\n}"
        }
      ],
      task: {
        type: "single",
        stem: "The bucket is encrypted with SSE-S3. Which statement BEST describes the exposure?",
        stem_es: "El bucket está cifrado con SSE-S3. ¿Qué afirmación describe MEJOR la exposición?",
        choices: [
          "The data is protected because it is encrypted at rest with AES-256",
          "Anyone on the internet who knows or guesses an object key can download it, and S3 decrypts it transparently",
          "Only principals that have kms:Decrypt permission on the bucket key can read the objects",
          "Only AWS operators can read the objects because the account itself is private"
        ],
        answer: 1,
        rationale: [
          "El cifrado en reposo protege los discos, no el acceso: S3 descifra para cualquier petición que la política autorice.",
          "Principal \"*\" con s3:GetObject permite descargas anónimas. Sin s3:ListBucket hay que conocer la clave del objeto, pero nombres con fecha se adivinan con facilidad.",
          "Con SSE-S3 no interviene KMS; S3 gestiona las claves y no hay permiso kms:Decrypt que exigir.",
          "La política concede acceso a cualquiera; que la cuenta sea privada no limita una política pública."
        ],
        hint: "Mira el Principal de la política y pregúntate quién descifra los objetos cuando alguien los pide.",
        explanation: "Data exposure por mala configuración: Block Public Access desactivado y una política con Principal \"*\". El cifrado SSE-S3 no cambia nada para un lector autorizado por la política, incluido uno anónimo."
      },
      debrief:
        "<p>Esta es la trampa favorita del examen: <em>\"the data is encrypted at rest\"</em> no responde a una pregunta de exposición. El cifrado en reposo protege frente a robo de soportes; la <strong>autorización</strong> (políticas, Block Public Access) decide quién lee.</p>"
    },
    {
      title: "Measure the exposure in the access logs",
      body:
        "<p>Server access logging was enabled on the bucket. You extract the relevant lines (trailing fields omitted). Altamira's own NAT egress address is <code>203.0.113.10</code>. Anonymous requests show <code>-</code> as the requester.</p>",
      body_es: "<p>Revisa los logs de acceso del bucket para medir cuántas IP externas descargaron datos de forma anónima.</p>",
      artifact: {
        title: "S3 server access log — altamira-patient-exports (fields truncated)",
        lang: "text",
        content:
          "79a59df9EXAMPLE altamira-patient-exports [02/Mar/2026:01:12:44 +0000] 203.0.113.10 arn:aws:sts::111122223333:assumed-role/export-job/run-311 3E57427F3EXAMPLE REST.PUT.OBJECT exports/2026-03-01-claims.csv \"PUT /exports/2026-03-01-claims.csv HTTP/1.1\" 200 - - 5242880 210 35 \"-\" \"aws-sdk-java/2.25.10\"\n" +
          "79a59df9EXAMPLE altamira-patient-exports [02/Mar/2026:03:40:02 +0000] 198.51.100.23 - 4F82A1B7EXAMPLE REST.GET.OBJECT exports/2026-03-01-claims.csv \"GET /exports/2026-03-01-claims.csv HTTP/1.1\" 200 - 5242880 5242880 1840 22 \"-\" \"curl/8.5.0\"\n" +
          "79a59df9EXAMPLE altamira-patient-exports [02/Mar/2026:03:41:15 +0000] 198.51.100.23 - 5A11C0D2EXAMPLE REST.GET.OBJECT exports/2026-02-01-claims.csv \"GET /exports/2026-02-01-claims.csv HTTP/1.1\" 200 - 5011712 5011712 1702 19 \"-\" \"curl/8.5.0\"\n" +
          "79a59df9EXAMPLE altamira-patient-exports [02/Mar/2026:05:10:58 +0000] 192.0.2.77 - 6B23D9E4EXAMPLE REST.GET.BUCKET - \"GET /?list-type=2 HTTP/1.1\" 403 AccessDenied 243 - 12 - \"-\" \"python-requests/2.32.3\"\n" +
          "79a59df9EXAMPLE altamira-patient-exports [02/Mar/2026:05:11:19 +0000] 192.0.2.77 - 7C34EAF5EXAMPLE REST.GET.OBJECT exports/2026-03-01-claims.csv \"GET /exports/2026-03-01-claims.csv HTTP/1.1\" 200 - 5242880 5242880 1911 25 \"-\" \"python-requests/2.32.3\"\n" +
          "79a59df9EXAMPLE altamira-patient-exports [02/Mar/2026:08:02:37 +0000] 203.0.113.10 - 8D45FB06EXAMPLE REST.GET.OBJECT exports/2026-03-01-claims.csv \"GET /exports/2026-03-01-claims.csv HTTP/1.1\" 200 - 5242880 5242880 1650 20 \"-\" \"Mozilla/5.0\"\n" +
          "79a59df9EXAMPLE altamira-patient-exports [02/Mar/2026:11:27:03 +0000] 198.51.100.140 - 9E56AC17EXAMPLE REST.GET.OBJECT exports/2026-01-01-claims.csv \"GET /exports/2026-01-01-claims.csv HTTP/1.1\" 200 - 4890624 4890624 1555 21 \"-\" \"Wget/1.21.4\"\n" +
          "79a59df9EXAMPLE altamira-patient-exports [02/Mar/2026:11:27:40 +0000] 198.51.100.140 - AF67BD28EXAMPLE REST.GET.OBJECT exports/2025-12-15-claims.csv \"GET /exports/2025-12-15-claims.csv HTTP/1.1\" 403 AccessDenied 243 - 9 - \"-\" \"Wget/1.21.4\"\n" +
          "79a59df9EXAMPLE altamira-patient-exports [02/Mar/2026:14:55:12 +0000] 192.0.2.200 - B078CE39EXAMPLE REST.GET.OBJECT exports/2026-03-02-claims.csv \"GET /exports/2026-03-02-claims.csv HTTP/1.1\" 403 AccessDenied 243 - 8 - \"-\" \"curl/8.5.0\""
      },
      task: {
        type: "input",
        stem: "How many distinct external IP addresses (excluding Altamira's egress 203.0.113.10) successfully downloaded objects anonymously?",
        stem_es: "¿Cuántas IP externas distintas (sin contar la salida de Altamira, 203.0.113.10) descargaron objetos de forma anónima y con éxito?",
        accept: ["3"],
        normalize: "number",
        placeholder: "Número de IP",
        hint: "Busca líneas con requester '-', operación REST.GET.OBJECT y estado 200, y descarta la IP propia.",
        explanation: "Tres IP externas descargaron con éxito (200): 198.51.100.23, 192.0.2.77 y 198.51.100.140. 192.0.2.200 solo obtuvo 403 y la petición anónima desde 203.0.113.10 es tráfico propio."
      },
      debrief:
        "<p>Fíjate en los <code>403 AccessDenied</code>: el intento de listar el bucket falla porque la política no concede <code>s3:ListBucket</code>, y sin ese permiso S3 responde 403 (no 404) también para claves que no existen. Los atacantes estaban <strong>adivinando nombres</strong> con fechas. Como hubo descargas reales de datos de pacientes por terceros desconocidos, el hallazgo activa el proceso de evaluación de brecha (HIPAA) además de la remediación técnica.</p>"
    },
    {
      title: "Contain the exposure and prevent recurrence",
      body:
        "<p>The billing partner has been moved to short-lived presigned URLs, so the bucket no longer needs public access. You must contain the exposure now and make sure no bucket in the account can become public again by mistake.</p>",
      body_es: "<p>El socio ya usa URL prefirmadas; contén la exposición y evita que se repita en toda la cuenta.</p>",
      task: {
        type: "single",
        stem: "Which action BEST contains the exposure and prevents recurrence across the account?",
        stem_es: "¿Qué acción contiene MEJOR la exposición y evita que se repita en toda la cuenta?",
        choices: [
          "Enable versioning and MFA Delete on the bucket to protect the exported objects",
          "Rotate the access keys of every IAM user in the account and force new sign-in sessions",
          "Turn on account-level S3 Block Public Access and delete the public bucket policy statement",
          "Enable default encryption with SSE-S3 on every bucket that stores patient data"
        ],
        answer: 2,
        rationale: [
          "Versioning y MFA Delete protegen frente a borrados, no frente a lecturas públicas.",
          "Las descargas fueron anónimas: no se usó ninguna clave de acceso, así que rotarlas no cierra nada.",
          "Quita el acceso público hoy (política) y lo impide a futuro en toda la cuenta (Block Public Access a nivel de cuenta).",
          "El bucket ya estaba cifrado; el cifrado no impide lecturas autorizadas por la política."
        ],
        hint: "Busca la opción que actúa sobre la autorización y que además aplica a toda la cuenta, no solo a este bucket.",
        explanation: "Contención + prevención: borrar la sentencia pública y activar S3 Block Public Access a nivel de cuenta (y, mejor aún, impedir con una SCP que nadie lo desactive)."
      },
      debrief:
        "<p>El patrón para cualquier exposición: <strong>contener</strong> (quitar el acceso), <strong>prevenir</strong> (un guardrail a nivel de cuenta u organización) y <strong>detectar</strong> (CSPM o Config rule que avise si vuelve a pasar). Las URL prefirmadas dan al socio acceso temporal y firmado, sin abrir el bucket.</p>"
    },
    {
      title: "Review an over-privileged CI role",
      body:
        "<p>The pipeline role <code>ci-deploy-role</code> was granted broad permissions \"temporarily\" six months ago. You pull its policy and a 90-day activity summary prepared from CloudTrail and IAM last-accessed data.</p>",
      body_es: "<p>El rol del pipeline tiene permisos totales; compara con lo que realmente ha usado en 90 días.</p>",
      artifact: [
        {
          title: "Inline policy attached to ci-deploy-role",
          lang: "json",
          content:
            "{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [\n    { \"Effect\": \"Allow\", \"Action\": \"*\", \"Resource\": \"*\" }\n  ]\n}"
        },
        {
          title: "Activity summary for ci-deploy-role (last 90 days)",
          lang: "text",
          content:
            "Service        Last used    Actions used\n" +
            "Amazon S3      2026-03-01   s3:PutObject on altamira-artifacts/*\n" +
            "Amazon ECR     2026-03-01   ecr:GetAuthorizationToken, ecr:InitiateLayerUpload, ecr:UploadLayerPart,\n" +
            "                            ecr:CompleteLayerUpload, ecr:PutImage (repository: portal)\n" +
            "AWS Lambda     2026-02-27   lambda:UpdateFunctionCode on claims-export\n" +
            "All others     -            not used in the tracking period"
        }
      ],
      task: {
        type: "single",
        stem: "Which remediation BEST applies least privilege without breaking the pipeline?",
        stem_es: "¿Qué remediación aplica MEJOR el mínimo privilegio sin romper el pipeline?",
        choices: [
          "Add an MFA condition to the role's trust policy",
          "Rotate the role's access keys every 30 days",
          "Replace the policy with one generated from the role's activity, scoped to the bucket, repository and function it uses",
          "Add an explicit Deny for iam:* while keeping the Allow on all other actions"
        ],
        answer: 2,
        rationale: [
          "Un pipeline no puede completar MFA, y la condición no reduce lo que el rol puede hacer.",
          "Los roles no tienen claves de larga duración: emiten credenciales temporales por STS. La opción delata un malentendido.",
          "Una política generada a partir de la actividad real (p. ej., con IAM Access Analyzer) y acotada a recursos concretos cumple least privilege sin romper nada.",
          "Sigue permitiendo prácticamente todo lo demás, incluidos datos y red."
        ],
        hint: "Compara lo concedido (todo) con lo usado (cuatro servicios, recursos concretos).",
        explanation: "Least privilege basado en datos: genera la política desde la actividad observada, limítala a los ARN concretos y añade un permissions boundary para que el rol no pueda escalar."
      },
      debrief:
        "<p>«Temporal» es la palabra más peligrosa en IAM. Revisa periódicamente los permisos no usados (last accessed, Access Analyzer) y trata el rol del pipeline como lo que es: una identidad que puede cambiar producción. Combínalo con credenciales efímeras por OIDC para que no existan claves que robar.</p>"
    },
    {
      title: "Inspect the Terraform state",
      body:
        "<p>The infrastructure repository <code>infra-prod</code> is readable by all 140 engineers. You find the state file committed alongside the code; there is no <code>backend</code> block, so Terraform uses local state.</p>",
      body_es: "<p>El state de Terraform está versionado en Git y contiene la contraseña de la base de datos.</p>",
      artifact: [
        {
          title: "infra-prod repository",
          lang: "text",
          content:
            "infra-prod/\n├── main.tf\n├── variables.tf\n├── terraform.tfvars\n└── terraform.tfstate      (committed 41 times)"
        },
        {
          title: "terraform.tfstate (excerpt)",
          lang: "json",
          content:
            "{\n  \"version\": 4,\n  \"terraform_version\": \"1.9.8\",\n  \"resources\": [\n    {\n      \"mode\": \"managed\",\n      \"type\": \"aws_db_instance\",\n      \"name\": \"claims\",\n      \"instances\": [\n        {\n          \"attributes\": {\n            \"identifier\": \"claims-prod\",\n            \"username\": \"claims_admin\",\n            \"password\": \"Alt4mira-Claims-2026!\",\n            \"storage_encrypted\": true\n          },\n          \"sensitive_attributes\": [[{ \"type\": \"get_attr\", \"value\": \"password\" }]]\n        }\n      ]\n    }\n  ]\n}"
        }
      ],
      task: {
        type: "multi",
        stem: "Which actions should you recommend?",
        stem_es: "¿Qué acciones deberías recomendar?",
        choices: [
          "Rotate the database master password immediately",
          "Move the state to a remote backend with encryption, versioning, state locking and least-privilege access",
          "Remove terraform.tfstate from the repository and purge it from the Git history",
          "Mark the password variable as sensitive so Terraform encrypts it in the state",
          "Base64-encode the password in terraform.tfvars",
          "Add terraform.tfstate to .gitignore and keep the existing commits for auditing"
        ],
        answer: [0, 1, 2],
        rationale: [
          "140 personas y todos sus clones han tenido acceso: la credencial está comprometida y hay que rotarla.",
          "El state debe vivir en un backend remoto cifrado, versionado, con bloqueo y con acceso mínimo y auditado.",
          "Hay que eliminar el archivo y purgarlo del historial para cerrar la exposición en el repositorio.",
          "El state ya marca el atributo como sensible (sensitive_attributes) y aun así guarda el valor en claro: sensitive solo oculta la salida.",
          "Base64 es codificación reversible, no protección.",
          "Ignorar el archivo a partir de ahora no elimina las 41 versiones ya publicadas."
        ],
        hint: "Fíjate en sensitive_attributes: Terraform sabe que es sensible… y aun así lo guarda en claro.",
        explanation: "Rotar + remote backend protegido + purgar el historial. Para que no vuelva a persistirse, usa write-only arguments (Terraform 1.11+) o un gestor de secretos que genere y rote la contraseña."
      },
      debrief:
        "<p>El state es un mapa de tu infraestructura y, a menudo, un llavero. Trátalo como un secreto: backend remoto (S3 con <code>encrypt</code> y <code>use_lockfile</code>, HCP Terraform, azurerm o GCS), acceso solo para el pipeline y logs de quién lo lee.</p>"
    },
    {
      title: "Explain an unexpected Terraform plan",
      body:
        "<p>The nightly pipeline runs <code>terraform plan</code> on the portal stack. Nobody changed the code this week, yet the plan wants to modify a security group. CloudTrail shows an <code>AuthorizeSecurityGroupIngress</code> call made through the console by an administrator on 2026-03-02 at 22:05 UTC.</p>",
      body_es: "<p>Nadie tocó el código, pero el plan quiere cambiar un security group.</p>",
      artifact: {
        title: "terraform plan (portal stack)",
        lang: "text",
        content:
          "aws_security_group.portal: Refreshing state... [id=sg-0a1b2c3d4e5f67890]\n\n" +
          "Note: Objects have changed outside of Terraform\n\n" +
          "Terraform detected the following changes made outside of Terraform since the\n" +
          "last \"terraform apply\" which may have affected this plan:\n\n" +
          "  # aws_security_group.portal has changed\n" +
          "  ~ resource \"aws_security_group\" \"portal\" {\n" +
          "        id      = \"sg-0a1b2c3d4e5f67890\"\n" +
          "      ~ ingress = [\n" +
          "          + {\n" +
          "              + cidr_blocks = [\"0.0.0.0/0\"]\n" +
          "              + from_port   = 22\n" +
          "              + protocol    = \"tcp\"\n" +
          "              + to_port     = 22\n" +
          "            },\n" +
          "            # (1 unchanged element hidden)\n" +
          "        ]\n" +
          "    }\n\n" +
          "Terraform will perform the following actions:\n\n" +
          "  # aws_security_group.portal will be updated in-place\n" +
          "  ~ resource \"aws_security_group\" \"portal\" {\n" +
          "      ~ ingress = [\n" +
          "          - {\n" +
          "              - cidr_blocks = [\"0.0.0.0/0\"]\n" +
          "              - from_port   = 22\n" +
          "              - protocol    = \"tcp\"\n" +
          "              - to_port     = 22\n" +
          "            },\n" +
          "            # (1 unchanged element hidden)\n" +
          "        ]\n" +
          "    }\n\n" +
          "Plan: 0 to add, 1 to change, 0 to destroy."
      },
      task: {
        type: "single",
        stem: "What does this output indicate, and what is the BEST preventive control?",
        stem_es: "¿Qué indica esta salida y cuál es el MEJOR control preventivo?",
        choices: [
          "A provider bug; upgrade the AWS provider and rerun the plan",
          "Configuration drift from a manual console change; allow production changes only through the pipeline and schedule drift detection",
          "State file corruption; delete the state and re-import all resources",
          "A module version change; pin the module versions in the configuration"
        ],
        answer: 1,
        rationale: [
          "No hay ningún indicio de fallo del provider: Terraform describe un cambio real hecho fuera de él.",
          "SSH abierto a Internet añadido a mano desde la consola = drift. El plan lo revertirá, pero hay que impedir los cambios manuales en producción y detectarlos de forma continua.",
          "El state no está corrupto; refleja correctamente lo que existe. Borrarlo sería mucho peor.",
          "El código no cambió y los módulos no explican un cambio registrado en CloudTrail desde la consola."
        ],
        hint: "Lee la nota «Objects have changed outside of Terraform» junto al evento de CloudTrail.",
        explanation: "Configuration drift: alguien abrió el puerto 22 a 0.0.0.0/0 desde la consola. Prevención: consola de producción en solo lectura (o break-glass auditado), cambios solo por pipeline y drift detection programada (plan -refresh-only, Config rules o CSPM)."
      },
      debrief:
        "<p>Además de revertir, investiga por qué alguien sintió la necesidad de abrir SSH a Internet: suele faltar un acceso administrativo seguro (SSM Session Manager, bastión con PAM o ZTNA). Si no lo ofreces, el drift volverá.</p>"
    },
    {
      title: "Harden the portal container image",
      body:
        "<p>The portal is being containerized. The developers share their Dockerfile and the result of the image scan in CI.</p>",
      body_es: "<p>Revisa el Dockerfile del portal y el resultado del escáner de vulnerabilidades.</p>",
      artifact: [
        {
          title: "Dockerfile",
          lang: "dockerfile",
          content:
            "FROM python:latest\nENV DB_PASSWORD=Alt4mira-Claims-2026!\nRUN apt-get update && apt-get install -y curl netcat-openbsd vim\nCOPY . /app\nRUN pip install -r /app/requirements.txt\nEXPOSE 8080\nCMD [\"python\", \"/app/portal.py\"]"
        },
        {
          title: "trivy image registry.altamira.example/portal:latest (summary)",
          lang: "text",
          content:
            "registry.altamira.example/portal:latest (debian 12)\nTotal: 142 (UNKNOWN: 0, LOW: 61, MEDIUM: 57, HIGH: 21, CRITICAL: 3)"
        }
      ],
      task: {
        type: "multi",
        stem: "Which changes BEST reduce the risk of this image?",
        stem_es: "¿Qué cambios reducen MEJOR el riesgo de esta imagen?",
        choices: [
          "Use a minimal base image pinned by digest and remove the debugging tools",
          "Add a non-root USER and run the container with a read-only root filesystem",
          "Remove the password from the image, inject it at runtime from a secrets manager and rotate it",
          "Add a HEALTHCHECK instruction so that failed containers restart automatically",
          "Run the container with --privileged to avoid permission errors",
          "Squash the image layers so that the password is no longer visible"
        ],
        answer: [0, 1, 2],
        rationale: [
          "Una base slim o distroless fijada por digest reduce CVE y superficie; curl, netcat y vim solo ayudan a un atacante.",
          "Sin USER el proceso corre como root; no root + filesystem de solo lectura limita mucho un compromiso.",
          "El ENV queda en la configuración de la imagen (docker inspect): hay que sacarlo, inyectarlo en runtime y rotarlo porque ya circuló.",
          "HEALTHCHECK mejora la disponibilidad, no la seguridad.",
          "--privileged da al contenedor casi todos los poderes del host: lo contrario de lo que se busca.",
          "El ENV sigue en la configuración y el secreto ya se distribuyó en la imagen anterior."
        ],
        hint: "Piensa en tres problemas: qué trae la base, con qué usuario corre y dónde está el secreto.",
        explanation: "Base mínima y fijada, usuario no root con filesystem de solo lectura y secretos fuera de la imagen (con rotación). Después: firmar la imagen y verificarla al desplegar."
      },
      debrief:
        "<p>Un Dockerfile endurecido usa una base <code>-slim</code> o distroless con <code>@sha256:</code>, <em>multi-stage</em> para no llevar herramientas a producción, <code>USER</code> no privilegiado y <code>RUN --mount=type=secret</code> para secretos de build. Recuerda: escanear encuentra CVE, pero no prueba quién construyó la imagen.</p>"
    },
    {
      title: "Choose the Kubernetes controls",
      body:
        "<p>The portal will run on a managed Kubernetes cluster in the namespace <code>portal</code>, with the database in the namespace <code>data</code>. The platform team asks you to map each requirement to the right control.</p>",
      body_es: "<p>Empareja cada requisito del clúster con el control de Kubernetes que lo implementa.</p>",
      task: {
        type: "match",
        stem: "Match each requirement to the control that implements it.",
        stem_es: "Empareja cada requisito con el control que lo implementa.",
        pairs: [
          ["Limit which users and service accounts can create pods or exec into them in the portal namespace", "RBAC Role and RoleBinding"],
          ["Reject pods that run as root or request privileged mode", "Pod Security Admission (restricted)"],
          ["Allow only portal pods to reach the database pods on TCP 5432", "NetworkPolicy"],
          ["Protect Secret objects stored in etcd and in its backups", "Encryption at rest with a KMS provider"],
          ["Run only images signed by the release pipeline", "Admission policy that verifies cosign signatures"]
        ],
        extra: ["ResourceQuota", "HorizontalPodAutoscaler"],
        hint: "Quién pide (RBAC), qué se admite (admission), con quién habla (red) y cómo se guarda (etcd).",
        explanation: "RBAC controla quién llama a la API; Pod Security Admission y las políticas de admisión deciden qué se acepta; NetworkPolicy decide con quién habla un pod; el cifrado en reposo protege los Secrets en etcd. ResourceQuota y HPA gestionan capacidad, no seguridad de acceso."
      },
      debrief:
        "<p>Recuerda dos detalles que caen en el examen: los Secrets van en base64 y <strong>sin cifrar por defecto</strong> en etcd, y una NetworkPolicy no hace nada si el CNI no la implementa. En un clúster gestionado, el proveedor opera el control plane; RBAC, políticas y cargas de trabajo siguen siendo tuyos.</p>"
    },
    {
      title: "Investigate an SSRF alert",
      body:
        "<p>GuardDuty raises a finding about instance credentials used from outside AWS. You correlate the portal's web server log with CloudTrail.</p>",
      body_es: "<p>Correlaciona el log del portal con un evento de CloudTrail.</p>",
      artifact: [
        {
          title: "Portal web server access log",
          lang: "text",
          content:
            "198.51.100.77 - - [03/Mar/2026:02:14:09 +0000] \"GET /api/preview?url=http://169.254.169.254/latest/meta-data/iam/security-credentials/ HTTP/1.1\" 200 15 \"-\" \"Mozilla/5.0\"\n" +
            "198.51.100.77 - - [03/Mar/2026:02:14:31 +0000] \"GET /api/preview?url=http://169.254.169.254/latest/meta-data/iam/security-credentials/portal-ec2-role HTTP/1.1\" 200 1338 \"-\" \"Mozilla/5.0\""
        },
        {
          title: "CloudTrail event (excerpt)",
          lang: "json",
          content:
            "{\n  \"eventTime\": \"2026-03-03T02:19:55Z\",\n  \"eventSource\": \"s3.amazonaws.com\",\n  \"eventName\": \"ListBuckets\",\n  \"sourceIPAddress\": \"198.51.100.77\",\n  \"userAgent\": \"aws-cli/2.15.30 Python/3.11.8 Linux/6.5.0\",\n  \"userIdentity\": {\n    \"type\": \"AssumedRole\",\n    \"arn\": \"arn:aws:sts::111122223333:assumed-role/portal-ec2-role/i-0f1e2d3c4b5a69788\",\n    \"accessKeyId\": \"ASIAEXAMPLE7QXJ4PZ2K\"\n  }\n}"
        }
      ],
      task: {
        type: "single",
        stem: "What is the MOST likely sequence of events?",
        stem_es: "¿Cuál es la secuencia de hechos MÁS probable?",
        choices: [
          "An IAM user's long-term access keys were phished and then used from the attacker's machine",
          "A server-side request forgery reached IMDSv1 and leaked the instance role's temporary credentials, which were then used externally",
          "The attacker exploited the hypervisor to read the memory of the EC2 instance",
          "The bucket policy allowed anonymous principals to call ListBuckets on the account"
        ],
        answer: 1,
        rationale: [
          "El prefijo ASIA indica credenciales temporales de STS y la sesión lleva el ID de la instancia: es el rol de la instancia, no un usuario IAM.",
          "El parámetro url pide el metadata service, que devuelve el nombre del rol y luego sus credenciales; minutos después se usan desde la misma IP externa.",
          "No hay ningún indicio de ataque al hipervisor; los logs explican todo el recorrido.",
          "ListBuckets es una llamada de cuenta y la hizo una identidad autenticada (el rol asumido), no un anónimo."
        ],
        hint: "Sigue la IP 198.51.100.77 del log web a CloudTrail y mira el prefijo de la clave.",
        explanation: "SSRF clásico: la función de previsualización hizo GET al metadata service (IMDSv1), obtuvo credenciales temporales del rol y el atacante las usó desde su máquina."
      },
      debrief:
        "<p>Es el patrón de algunas de las brechas cloud más conocidas. Respuesta inmediata: revocar las sesiones del rol (una política de denegación condicionada a sesiones emitidas antes de una hora concreta, o retirar el instance profile), corregir el SSRF y revisar lo que hizo el atacante con esas credenciales en CloudTrail.</p>"
    },
    {
      title: "Enforce IMDSv2",
      body:
        "<p>You check the metadata options of the portal instance.</p>",
      body_es: "<p>Comprueba la configuración del metadata service de la instancia.</p>",
      artifact: {
        title: "aws ec2 describe-instances --instance-ids i-0f1e2d3c4b5a69788 --query \"Reservations[].Instances[].MetadataOptions\"",
        lang: "json",
        content:
          "[\n    {\n        \"State\": \"applied\",\n        \"HttpTokens\": \"optional\",\n        \"HttpPutResponseHopLimit\": 1,\n        \"HttpEndpoint\": \"enabled\",\n        \"HttpProtocolIpv6\": \"disabled\",\n        \"InstanceMetadataTags\": \"disabled\"\n    }\n]"
      },
      task: {
        type: "input",
        stem: "To which value must HttpTokens be set so that metadata requests without a session token are rejected?",
        stem_es: "¿Qué valor debe tener HttpTokens para que se rechacen las peticiones al metadata service sin token de sesión?",
        accept: ["required"],
        normalize: "text",
        placeholder: "Valor de HttpTokens",
        hint: "Hoy el valor es «optional»: se aceptan IMDSv1 e IMDSv2.",
        explanation: "HttpTokens = required obliga a usar IMDSv2: antes de leer hay que obtener un token con un PUT y la cabecera X-aws-ec2-metadata-token-ttl-seconds. Sin token, el servicio responde 401. Comando: aws ec2 modify-instance-metadata-options --instance-id i-0f1e2d3c4b5a69788 --http-tokens required --http-endpoint enabled."
      },
      debrief:
        "<p>Por qué funciona: un SSRF típico solo consigue que el servidor haga un <code>GET</code> sin cabeceras propias, así que no puede obtener el token. Además, los <code>PUT</code> con <code>X-Forwarded-For</code> se rechazan y el <em>hop limit</em> de 1 impide que la respuesta salga de la instancia. Para toda la organización: una SCP que deniegue <code>ec2:RunInstances</code> si <code>ec2:MetadataHttpTokens</code> no es <code>required</code>. Y recuerda: los security groups no filtran el tráfico al metadata service.</p>"
    },
    {
      title: "Choose the key management model",
      body:
        "<p>The auditors ask how patient data in S3, EBS and RDS is encrypted. Today everything uses the default AWS managed keys. The compliance team lists its requirements.</p>",
      body_es: "<p>Elige el modelo de claves que cumple todos los requisitos de cumplimiento.</p>",
      artifact: [
        {
          title: "Compliance requirements",
          lang: "text",
          content:
            "R1  Altamira controls the key policy and can disable a key within minutes.\n" +
            "R2  Keys rotate at least yearly, and every use is logged for audit.\n" +
            "R3  Key material may reside in the provider's FIPS-validated HSMs.\n" +
            "R4  Native integration with S3, EBS and RDS is required.\n" +
            "R5  Altamira does not operate an on-premises HSM."
        },
        {
          title: "aws kms describe-key --key-id alias/aws/s3 --query \"KeyMetadata.[KeyManager,KeyState,Origin]\"",
          lang: "json",
          content: "[\n    \"AWS\",\n    \"Enabled\",\n    \"AWS_KMS\"\n]"
        }
      ],
      task: {
        type: "single",
        stem: "Which key management option BEST satisfies all requirements?",
        stem_es: "¿Qué opción de gestión de claves cumple MEJOR todos los requisitos?",
        choices: [
          "Keep using the AWS managed keys, such as aws/s3, for all services",
          "Customer managed keys in AWS KMS with automatic rotation enabled",
          "BYOK: generate keys in an on-premises HSM and import the key material",
          "HYOK through an external key store connected to a third-party key manager"
        ],
        answer: 1,
        rationale: [
          "Con una AWS managed key (KeyManager = AWS) no puedes cambiar la política ni deshabilitarla: falla R1.",
          "Una CMK permite controlar la política y deshabilitarla al momento (R1), rotar y registrar cada uso en CloudTrail (R2), vive en HSM del proveedor (R3) y se integra con S3, EBS y RDS (R4).",
          "Exige un HSM propio para generar el material, que Altamira no tiene (R5), y añade carga operativa sin que ningún requisito lo pida.",
          "R3 no exige sacar la clave del proveedor; HYOK añade un gestor externo que operar y el riesgo de que su caída deje los datos ilegibles."
        ],
        hint: "Busca la opción que da control sin añadir hardware ni gestores externos que nadie ha pedido.",
        explanation: "Customer managed keys: control de política, deshabilitación, rotación y auditoría sin operar HSM propios. BYOK y HYOK solo compensan cuando un requisito exige generar o retener la clave fuera del proveedor."
      },
      debrief:
        "<p>Con una CMK también ganas <strong>crypto-shredding</strong>: programar su borrado deja ilegibles todos los datos y backups que protege, lo que ayuda frente a la remanencia de datos al desmantelar un sistema. Ojo: migrar de una AWS managed key a una CMK exige volver a cifrar los recursos existentes (p. ej., copiar snapshots con la nueva clave).</p>"
    },
    {
      title: "Respond to shadow IT findings",
      body:
        "<p>To check for data leaving through other channels, you upload 30 days of proxy and firewall logs to the CASB's discovery feature.</p>",
      body_es: "<p>El discovery del CASB revela apps cloud no autorizadas. Ordena la respuesta.</p>",
      artifact: {
        title: "CASB cloud discovery — proxy and firewall logs, last 30 days",
        lang: "text",
        content:
          "App                          Category        Users  Uploaded  Risk  Status\n" +
          "Box (corporate tenant)       Cloud storage     812    1.9 TB  Low   Sanctioned\n" +
          "WeTransfer                   File transfer      37   18.4 GB  Med   Unsanctioned\n" +
          "Personal Google Drive        Cloud storage     112    6.1 GB  Med   Unsanctioned\n" +
          "pdf-convert-online.example   Document tools     54    2.3 GB  High  Unsanctioned\n" +
          "Free AI chat assistant       Generative AI     210    0.9 GB  High  Unsanctioned"
      },
      task: {
        type: "order",
        stem: "Place the response steps in the correct order.",
        stem_es: "Ordena los pasos de respuesta.",
        items: [
          "Validate the discovered apps and identify their business owners",
          "Risk-rate each app against security and compliance criteria, such as CSA CCM attributes and data residency",
          "Decide per app: sanction, sanction with controls or block, and offer approved alternatives",
          "Enforce the decisions with inline controls (forward proxy or SWG with DLP) and API connectors for sanctioned apps",
          "Monitor continuously and review the app inventory periodically"
        ],
        hint: "Primero entiendes qué hay y para qué se usa; después decides y aplicas; por último vigilas.",
        explanation: "Visibilidad → evaluación de riesgo → decisión con el negocio → aplicación técnica → monitorización. Bloquear sin entender rompe procesos y empuja a canales aún menos visibles."
      },
      debrief:
        "<p>Para Altamira, los 210 usuarios del chatbot gratuito y los 54 del conversor de PDF son los más urgentes: pueden estar subiendo datos de pacientes a servicios sin contrato ni BAA. La respuesta madura combina una alternativa aprobada (un asistente de IA corporativo, una herramienta PDF interna) con DLP en línea. Prohibir sin ofrecer nada a cambio rara vez funciona.</p>"
    },
    {
      title: "Close the audit: classify the remediations",
      body:
        "<p>Your report must explain how each remediation keeps the account compliant over time. Classify the controls you recommended.</p>",
      body_es: "<p>Clasifica las remediaciones por estrategia de control.</p>",
      task: {
        type: "match",
        stem: "Match each remediation to its cloud control strategy.",
        stem_es: "Empareja cada remediación con su estrategia de control cloud.",
        pairs: [
          ["Account-level S3 Block Public Access locked in place by an SCP", "Preventative"],
          ["A Config rule that flags EC2 instances whose HttpTokens setting is optional", "Detective"],
          ["A pipeline check that fails when a Terraform plan contains a public bucket policy", "Proactive"],
          ["Automatic remediation that sets HttpTokens to required on noncompliant instances", "Corrective"]
        ],
        extra: ["Deterrent"],
        hint: "¿Actúa antes de crear el recurso, en la llamada a la API, después de detectar o arreglando lo detectado?",
        explanation: "Proactive = antes de aprovisionar (plan o plantilla); preventative = bloquea la acción en la API para toda la cuenta u organización; detective = encuentra lo que ya existe; corrective = remedia lo detectado."
      },
      debrief:
        "<p>Un buen informe de auditoría no solo lista hallazgos: demuestra que cada riesgo tiene al menos un control preventivo o proactivo <em>y</em> uno detectivo. Así, si algo falla en una capa, la siguiente lo atrapa. Es exactamente lo que buscará el auditor de SOC 2 al probar la eficacia operativa de los controles.</p>"
    }
  ],
  takeaways: [
    "Datos, identidades y configuración son siempre del cliente: el cifrado en reposo no corrige un bucket público.",
    "Ante una exposición: contener, prevenir con un guardrail a nivel de cuenta u organización y detectar si se repite.",
    "El state de Terraform guarda secretos en claro aunque estén marcados sensitive: rotar, purgar y usar un backend remoto protegido.",
    "Imágenes mínimas, no root, sin secretos y firmadas; en Kubernetes, RBAC + admission + NetworkPolicy + cifrado de etcd.",
    "SSRF contra el metadata service: IMDSv2 obligatorio, corregir el SSRF y least privilege en el rol (los security groups no filtran IMDS).",
    "CMK es el equilibrio habitual entre control y esfuerzo; BYOK y HYOK solo si un requisito lo exige.",
    "Shadow IT: visibilidad primero, decisión con el negocio y alternativas aprobadas antes de bloquear."
  ],
  theory: [
    { label: "Semana 06 — Shared responsibility model", href: "../../semana-06-arch-cloud-zt/teoria.html#shared-responsibility" },
    { label: "Semana 06 — Cloud data security e IMDSv2", href: "../../semana-06-arch-cloud-zt/teoria.html#cloud-data" },
    { label: "Semana 06 — Terraform y CI/CD", href: "../../semana-06-arch-cloud-zt/teoria.html#terraform" },
    { label: "Semana 06 — Container security y Kubernetes", href: "../../semana-06-arch-cloud-zt/teoria.html#containers" },
    { label: "Semana 06 — Encryption keys", href: "../../semana-06-arch-cloud-zt/teoria.html#encryption-keys" },
    { label: "Semana 06 — CASB y shadow IT", href: "../../semana-06-arch-cloud-zt/teoria.html#casb" },
    { label: "Semana 06 — Cloud control strategies", href: "../../semana-06-arch-cloud-zt/teoria.html#control-strategies" }
  ]
});
