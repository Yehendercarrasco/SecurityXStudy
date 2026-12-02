// labs/lab-11-email-security/lab.js — Email authentication troubleshooting: SPF, DKIM, DMARC, S/MIME (3.3)
LabEngine.init({
  id: "lab-11",
  title: "Lab 11 — Email authentication troubleshooting",
  subtitle_es: "Arreglar SPF, alinear DKIM, desplegar DMARC por etapas y elegir entre S/MIME y TLS",
  objectives: ["3.3"],
  minutes: 50,
  scenario:
    "<p>You are the messaging security engineer at <strong>Lumen Outdoor Gear</strong> (<code>lumengear.example</code>), an online retailer. Employees use the hosted mail service Cloudmail; marketing sends newsletters through the email service provider <strong>MailBloom</strong>; support uses HelpDeskly and finance uses Billr for invoices.</p>" +
    "<p>Two weeks ago IT changed the DMARC policy from <code>p=none</code> to <code>p=quarantine</code>. Since then, newsletters land in spam, a lookalike domain is targeting customers and Legal wants contracts protected end to end. Read the headers, DNS records and reports, find the root causes and bring the domain to enforcement without losing legitimate mail.</p>",
  scenario_es:
    "<p>Eres el ingeniero de seguridad de correo de Lumen Outdoor Gear. Desde que DMARC pasó a p=quarantine, los boletines de MailBloom acaban en spam. Tendrás que leer Authentication-Results y Received, corregir el SPF (dos registros y más de 10 consultas), alinear DKIM y el return-path, verificar un selector, leer un informe agregado, desplegar DMARC por etapas, responder a un dominio parecido y proteger contratos con S/MIME.</p>",
  skills: [
    "Leer Authentication-Results y las cabeceras Received de abajo arriba",
    "Encontrar por qué DMARC falla aunque SPF y DKIM pasen (alineación)",
    "Diagnosticar un SPF con permerror: registros duplicados y límite de 10 consultas",
    "Alinear un proveedor con custom DKIM y custom return-path",
    "Verificar un selector DKIM con dig",
    "Interpretar un informe agregado (rua) y desplegar DMARC por etapas",
    "Responder a dominios parecidos y elegir S/MIME frente a TLS"
  ],
  steps: [
    {
      title: "Read the verdict on a newsletter",
      body:
        "<p>Marketing reports that many newsletters land in spam since the DMARC policy changed to <code>p=quarantine</code>. A customer with a test mailbox at a large provider forwards you the full headers of this morning's newsletter.</p>",
      body_es: "<p>Lee las cabeceras completas del boletín de esta mañana.</p>",
      artifact: {
        title: "Message headers (newsletter received by test.customer@receiver.example)",
        lang: "email",
        content:
          "Delivered-To: test.customer@receiver.example\n" +
          "Received: by 2002:a05:7300:1b0c:b0:1a2:44f1:9e3c with SMTP id x12csp1882031dyb;\n" +
          "        Tue, 1 Dec 2026 01:02:13 -0800 (PST)\n" +
          "Authentication-Results: mx.receiver.example;\n" +
          "       dkim=pass header.i=@mailbloom.example header.s=mb2026 header.b=Qx7v1Z9k;\n" +
          "       spf=pass (receiver.example: domain of bounce-88123@bnc.mailbloom.example designates 192.0.2.45 as permitted sender) smtp.mailfrom=bounce-88123@bnc.mailbloom.example;\n" +
          "       dmarc=fail (p=QUARANTINE sp=QUARANTINE dis=QUARANTINE) header.from=lumengear.example\n" +
          "Return-Path: <bounce-88123@bnc.mailbloom.example>\n" +
          "Received: from mta7.mailbloom.example (mta7.mailbloom.example. [192.0.2.45])\n" +
          "        by mx.receiver.example with ESMTPS id 5a1b9c2e7d01\n" +
          "        for <test.customer@receiver.example>\n" +
          "        (version=TLS1_3 cipher=TLS_AES_256_GCM_SHA384 bits=256/256);\n" +
          "        Tue, 01 Dec 2026 01:02:12 -0800 (PST)\n" +
          "Received: from app-04.mailbloom.internal (app-04.mailbloom.internal [10.8.4.12])\n" +
          "        by mta7.mailbloom.example (Postfix) with ESMTP id 4QzT1k6fXbz9\n" +
          "        for <test.customer@receiver.example>; Tue, 01 Dec 2026 09:02:11 +0000 (UTC)\n" +
          "DKIM-Signature: v=1; a=rsa-sha256; c=relaxed/relaxed; d=mailbloom.example; s=mb2026;\n" +
          "        h=from:to:subject:date:message-id:list-unsubscribe; bh=8Yx0...; b=Qx7v1Z9k...\n" +
          "From: Lumen Outdoor Gear <news@lumengear.example>\n" +
          "To: test.customer@receiver.example\n" +
          "Subject: Winter sale: 30% off insulated jackets\n" +
          "Date: Tue, 01 Dec 2026 09:02:10 +0000\n" +
          "Message-ID: <20261201090210.88123@mailbloom.example>"
      },
      task: {
        type: "single",
        stem: "Why does DMARC fail even though SPF and DKIM both pass?",
        stem_es: "¿Por qué falla DMARC si SPF y DKIM pasan?",
        choices: [
          "The SPF record published for lumengear.example does not authorize MailBloom's sending IP 192.0.2.45",
          "Neither the SPF domain nor the DKIM d= domain aligns with lumengear.example in the From header",
          "The DKIM signature is invalid because the message was modified in transit",
          "The receiving provider does not support DMARC records that use p=quarantine"
        ],
        answer: 1,
        rationale: [
          "SPF no se evaluó para lumengear.example, sino para el dominio del MAIL FROM (bnc.mailbloom.example), y ahí pasó.",
          "SPF pasó para bnc.mailbloom.example y DKIM para mailbloom.example; el From es lumengear.example. DMARC exige que al menos uno esté alineado con el From, y ninguno lo está.",
          "El resultado es dkim=pass: la firma es válida y el mensaje no cambió.",
          "El receptor aplicó la política (dis=QUARANTINE), así que la entiende perfectamente."
        ],
        hint: "Compara tres dominios: smtp.mailfrom, header.i/d= y header.from.",
        explanation: "DMARC alignment: SPF y DKIM autentican dominios del proveedor, no el del From. Por eso el boletín es legítimo, está autenticado… y aun así falla DMARC."
      },
      debrief:
        "<p>Es el caso más frecuente al desplegar DMARC: un proveedor que envía en tu nombre con <em>sus</em> dominios técnicos. Con <code>p=none</code> no se notaba; con <code>p=quarantine</code>, el receptor aplica la política. La solución no es volver a <code>p=none</code>, sino hacer que el proveedor use identificadores de tu dominio (pasos 5 y 6).</p>"
    },
    {
      title: "Follow the path in the Received headers",
      body: "<p>Before touching DNS, confirm which server really delivered the message to the recipient's provider. That is the address that SPF evaluated.</p>",
      body_es: "<p>Identifica la IP que entregó el mensaje al proveedor del destinatario.</p>",
      task: {
        type: "input",
        stem: "Using the headers from the previous step, which IP address handed the message to mx.receiver.example?",
        stem_es: "Con las cabeceras del paso anterior, ¿qué dirección IP entregó el mensaje a mx.receiver.example?",
        accept: ["192.0.2.45"],
        normalize: "text",
        placeholder: "Dirección IP",
        hint: "Lee los Received de abajo arriba y quédate con el que añadió mx.receiver.example.",
        explanation: "El Received que añadió mx.receiver.example dice «from mta7.mailbloom.example (... [192.0.2.45])»: es la conexión que el receptor vio de verdad y la IP que evaluó SPF («designates 192.0.2.45»). El Received inferior (10.8.4.12) lo escribió el propio emisor y no se puede verificar."
      },
      debrief:
        "<p>Regla de analista: cada servidor añade su <code>Received:</code> <strong>arriba</strong>, así que se leen de abajo arriba, y solo son fiables los que añadió la infraestructura del receptor. Los de abajo puede inventarlos cualquiera (un clásico en phishing para aparentar un origen interno). La línea superior, con la dirección IPv6, es un salto interno del propio proveedor del destinatario.</p>"
    },
    {
      title: "Audit the SPF record of lumengear.example",
      body: "<p>Last week a network engineer «added the new on-premises relay to SPF». You query the domain's TXT records.</p>",
      body_es: "<p>Revisa los TXT del dominio tras el cambio de la semana pasada.</p>",
      artifact: {
        title: "dig +short TXT lumengear.example",
        lang: "text",
        content:
          "\"verification-token=lg-7f3a9c41\"\n" +
          "\"v=spf1 include:spf.cloudmail.example include:_spf.helpdeskly.example include:mailbloom.example include:spf.billr.example a mx ptr ~all\"\n" +
          "\"v=spf1 ip4:198.51.100.0/27 -all\""
      },
      task: {
        type: "single",
        stem: "What result will receivers obtain when they evaluate SPF for lumengear.example?",
        stem_es: "¿Qué resultado obtendrán los receptores al evaluar SPF para lumengear.example?",
        choices: [
          "permerror, because the domain publishes more than one SPF record",
          "pass for every listed provider, because receivers merge both records",
          "fail, because the second record ends with -all and overrides the first",
          "softfail, because the first record ends with ~all and is evaluated first"
        ],
        answer: 0,
        rationale: [
          "RFC 7208: si hay más de un registro que empieza por v=spf1, el resultado es permerror, y para DMARC eso es un SPF que no pasa.",
          "Los receptores no fusionan registros: dos registros SPF son un error de configuración.",
          "No hay precedencia entre registros: la evaluación no llega a aplicar ninguno de los dos.",
          "No existe un «primer» registro: el orden de los TXT en DNS no está garantizado."
        ],
        hint: "Cuenta cuántos TXT empiezan por v=spf1. El TXT de verificación no cuenta.",
        explanation: "Un dominio debe publicar un único registro SPF. Dos registros v=spf1 → permerror: SPF deja de funcionar para todo el dominio, también para Cloudmail."
      },
      debrief:
        "<p>El ingeniero quería añadir el relé y, sin querer, rompió el SPF de toda la empresa: ahora ni el correo corporativo pasa SPF y solo DKIM sostiene DMARC. La forma correcta de añadir un origen es <strong>editar el registro existente</strong> y comprobar el resultado con <code>dig</code> y una herramienta de evaluación SPF antes y después del cambio.</p>"
    },
    {
      title: "Count the DNS lookups of the merged draft",
      body: "<p>You merge both records into one draft and resolve every include to check the 10-lookup limit.</p>",
      body_es: "<p>Cuenta las consultas DNS del borrador fusionado.</p>",
      artifact: {
        title: "Draft record and the records it includes",
        lang: "text",
        content:
          "Draft:\n" +
          "\"v=spf1 ip4:198.51.100.0/27 include:spf.cloudmail.example include:_spf.helpdeskly.example include:mailbloom.example include:spf.billr.example a mx ptr ~all\"\n\n" +
          "$ dig +short TXT spf.cloudmail.example\n" +
          "\"v=spf1 include:spf1.cloudmail.example include:spf2.cloudmail.example -all\"\n" +
          "$ dig +short TXT spf1.cloudmail.example\n" +
          "\"v=spf1 ip4:203.0.113.0/26 ip6:2001:db8:100::/48 -all\"\n" +
          "$ dig +short TXT spf2.cloudmail.example\n" +
          "\"v=spf1 ip4:203.0.113.64/26 -all\"\n" +
          "$ dig +short TXT _spf.helpdeskly.example\n" +
          "\"v=spf1 ip4:192.0.2.128/27 ~all\"\n" +
          "$ dig +short TXT mailbloom.example\n" +
          "\"v=spf1 include:spf.mailbloom.example ~all\"\n" +
          "$ dig +short TXT spf.mailbloom.example\n" +
          "\"v=spf1 ip4:192.0.2.32/27 ~all\"\n" +
          "$ dig +short TXT spf.billr.example\n" +
          "\"v=spf1 a mx ip4:198.51.100.200/29 ~all\""
      },
      task: {
        type: "input",
        stem: "When a receiver evaluates this draft for an IP that matches no mechanism (the worst case), how many DNS lookups count toward the SPF limit?",
        stem_es: "Cuando un receptor evalúa este borrador para una IP que no coincide con ningún mecanismo (el peor caso), ¿cuántas consultas DNS cuentan para el límite de SPF?",
        accept: ["12"],
        normalize: "number",
        placeholder: "Número de consultas",
        hint: "Suma 1 por cada include, a, mx, ptr, exists o redirect, también dentro de los registros incluidos. ip4, ip6 y all no cuentan.",
        explanation: "spf.cloudmail (1) + spf1 y spf2 (2) = 3; _spf.helpdeskly (1) = 4; mailbloom.example (1) + spf.mailbloom (1) = 6; spf.billr (1) + su a y su mx (2) = 9; y el a, el mx y el ptr del propio dominio (3) = 12. Más de 10 → permerror."
      },
      debrief:
        "<p>El límite de 10 cuenta las consultas de toda la evaluación, anidadas incluidas, y se alcanza sobre todo con IPs que no coinciden pronto (un remitente legítimo al final de la lista o un suplantador). Para bajar: quita <code>ptr</code> (obsoleto), sustituye <code>a</code> y <code>mx</code> por <code>ip4:</code> si esos equipos envían (o elimínalos si no) y saca del registro principal a los proveedores que puedan usar un subdominio propio.</p>"
    },
    {
      title: "Choose the corrected SPF record",
      body:
        "<p>Requirements: authorize the on-premises relay 198.51.100.0/27, Cloudmail, HelpDeskly and Billr. MailBloom will move to a custom return-path under a subdomain (next step), so it no longer needs the main record. The company's web server and MX hosts do not send email. The record must stay within the 10-lookup limit.</p>",
      body_es: "<p>Elige el registro SPF que cumple todos los requisitos.</p>",
      task: {
        type: "single",
        stem: "Which record should be published for lumengear.example?",
        stem_es: "¿Qué registro debe publicarse para lumengear.example?",
        choices: [
          "v=spf1 ip4:198.51.100.0/27 include:spf.cloudmail.example include:_spf.helpdeskly.example include:spf.billr.example -all",
          "v=spf1 ip4:198.51.100.0/27 include:spf.cloudmail.example include:_spf.helpdeskly.example include:spf.billr.example include:mailbloom.example a mx ptr ~all",
          "v=spf1 ip4:198.51.100.0/27 include:spf.cloudmail.example include:_spf.helpdeskly.example +all",
          "Two records: v=spf1 include:spf.cloudmail.example include:_spf.helpdeskly.example include:spf.billr.example ~all and v=spf1 ip4:198.51.100.0/27 -all"
        ],
        answer: 0,
        rationale: [
          "Un solo registro, todos los orígenes requeridos y 7 consultas (Cloudmail 3, HelpDeskly 1, Billr 3); -all es coherente porque el inventario de remitentes está cerrado.",
          "Sigue en 12 consultas (permerror) y mantiene a, mx y ptr, que no hacen falta.",
          "Falta Billr y, sobre todo, +all autoriza a cualquier IP de Internet: equivale a no tener SPF.",
          "Repite el error original: dos registros SPF → permerror."
        ],
        hint: "Descarta primero lo que rompe las reglas (dos registros, +all, más de 10 consultas).",
        explanation: "Un único TXT v=spf1, sin mecanismos innecesarios y dentro del límite. -all o ~all son defendibles con DMARC; lo que no lo es: +all, ptr o dos registros."
      },
      debrief:
        "<p>Sobre <code>-all</code> frente a <code>~all</code>: con DMARC en vigor, muchos equipos prefieren <code>~all</code> para que ningún receptor rechace en plena sesión SMTP un reenvío legítimo antes de evaluar DKIM, y dejan que DMARC decida. Ambas son válidas aquí; en el examen, <code>-all</code> = <em>hard fail</em> y <code>~all</code> = <em>soft fail</em>.</p>"
    },
    {
      title: "Align the newsletters",
      body:
        "<p>MailBloom offers two features: <strong>custom DKIM</strong> (it signs with your domain using a selector that you publish) and <strong>custom return-path</strong> (bounces go to a subdomain of yours that points to MailBloom).</p>",
      body_es: "<p>Elige las acciones que hacen que los boletines pasen DMARC.</p>",
      task: {
        type: "multi",
        stem: "Which of the following actions will make the newsletters pass DMARC with relaxed alignment?",
        stem_es: "¿Qué acciones harán que los boletines pasen DMARC con alineación relaxed?",
        choices: [
          "Publish the MailBloom DKIM selector under lumengear.example and have MailBloom sign with d=lumengear.example",
          "Point bounce.lumengear.example to MailBloom and use it as the return-path (MAIL FROM) domain",
          "Add include:mailbloom.example back to the main SPF record of lumengear.example",
          "Change the DMARC policy to p=none permanently for the marketing traffic",
          "Set adkim=s in the DMARC record so that MailBloom's signature is evaluated strictly",
          "Ask customers to add news@lumengear.example to their safe senders list"
        ],
        answer: [0, 1],
        rationale: [
          "Con custom DKIM, d=lumengear.example coincide con el From: DKIM pasa alineado.",
          "Con custom return-path, el MAIL FROM pasa a bounce.lumengear.example, que comparte dominio organizativo con el From: SPF pasa alineado en modo relaxed.",
          "Mientras el MAIL FROM sea bnc.mailbloom.example, el SPF de lumengear.example ni se consulta: no crea alineación.",
          "Volver a p=none no arregla nada: solo deja de aplicar la política, también contra los suplantadores.",
          "La alineación estricta es más exigente y no cambia que d=mailbloom.example no coincida con el From.",
          "Las listas de remitentes seguros de cada cliente no corrigen la autenticación ni escalan."
        ],
        hint: "DMARC necesita que SPF o DKIM pasen con un dominio que coincida con el del From.",
        explanation: "Custom DKIM (d= tu dominio) y custom return-path (MAIL FROM en un subdominio tuyo) dan dos identificadores alineados: si uno falla (p. ej., SPF al reenviar), el otro sostiene DMARC."
      },
      debrief:
        "<p>Con un solo identificador alineado ya pasa DMARC, pero tener los dos es más robusto: un reenvío rompe SPF y una lista de correo puede romper DKIM. Ojo a la seguridad de la delegación: un CNAME hacia el proveedor le permite gestionar ese nombre; revísalo cuando dejes de usar un servicio (los registros huérfanos son un riesgo de <em>subdomain takeover</em>).</p>"
    },
    {
      title: "Verify the new DKIM selector",
      body:
        "<p>Marketing created the selector record in the DNS console and MailBloom switched to <code>d=lumengear.example</code> with selector <code>mb1</code>. The next test message still shows a DKIM problem, so you query DNS.</p>",
      body_es: "<p>El nuevo selector no funciona. Revisa la cabecera y el DNS.</p>",
      artifact: [
        {
          title: "Authentication-Results of the new test message",
          lang: "email",
          content:
            "Authentication-Results: mx.receiver.example;\n" +
            "       dkim=neutral (no key for signature) header.i=@lumengear.example header.s=mb1 header.b=Tz0pQ8wd;\n" +
            "       spf=pass (receiver.example: domain of bounce-90412@bounce.lumengear.example designates 192.0.2.45 as permitted sender) smtp.mailfrom=bounce-90412@bounce.lumengear.example;\n" +
            "       dmarc=pass (p=QUARANTINE sp=QUARANTINE dis=NONE) header.from=lumengear.example"
        },
        {
          title: "dig queries",
          lang: "text",
          content:
            "$ dig +short TXT mb1._domainkey.lumengear.example\n" +
            "$ dig +short CNAME mb1._domainkey.lumengear.example.lumengear.example\n" +
            "mb1.dkim.mailbloom.example."
        }
      ],
      task: {
        type: "single",
        stem: "What is the MOST likely cause of dkim=neutral (no key for signature)?",
        stem_es: "¿Cuál es la causa MÁS probable de dkim=neutral (no key for signature)?",
        choices: [
          "The selector CNAME was created as mb1._domainkey.lumengear.example.lumengear.example",
          "MailBloom signs with a 1024-bit RSA key, which receivers reject as too weak",
          "A forwarding mailing list modified the message body after MailBloom signed it",
          "DMARC had already passed through aligned SPF, so the receiving server skipped the DKIM verification"
        ],
        answer: 0,
        rationale: [
          "La consola DNS añadió el nombre de la zona al FQDN escrito: el CNAME existe con el nombre duplicado y el nombre correcto no devuelve nada; el receptor no encuentra la clave.",
          "Una clave débil o inválida daría fail o permerror, no «no key»; y 1024 bits es el mínimo admitido (RFC 8301).",
          "Una modificación del mensaje da dkim=fail (body hash mismatch), no «no key for signature».",
          "El receptor evalúa SPF y DKIM por separado; el resultado neutral indica precisamente que intentó verificar DKIM y no encontró la clave."
        ],
        hint: "Fíjate en el nombre exacto que devuelve la segunda consulta.",
        explanation: "Error clásico de consola DNS: escribir el FQDN en un campo que ya añade la zona. Arreglo: crear el CNAME como «mb1._domainkey» (relativo) y verificar que dig +short TXT mb1._domainkey.lumengear.example devuelve v=DKIM1 a través del CNAME."
      },
      debrief:
        "<p>¿Por qué preocuparse si DMARC ya pasa gracias a SPF? Porque SPF se rompe con cada reenvío: los boletines que un cliente reenvía desde otra cuenta fallarían DMARC sin un DKIM alineado. Comprueba siempre el selector con <code>dig</code> antes de pedir al proveedor que active la firma, y documenta los selectores activos para rotarlos o retirarlos.</p>"
    },
    {
      title: "Read the DMARC aggregate report",
      body:
        "<p>The record has been at <code>p=quarantine</code> with <code>rua</code> reporting. Before moving to <code>p=reject</code>, you review yesterday's aggregate report from a large receiver (abbreviated). HR mentions that it started using an employee survey platform last month.</p>",
      body_es: "<p>Revisa el informe agregado de ayer antes de pasar a p=reject.</p>",
      artifact: {
        title: "Aggregate report (rua) from receiver.example — abbreviated XML",
        lang: "xml",
        content:
          "<feedback>\n" +
          "  <report_metadata>\n" +
          "    <org_name>receiver.example</org_name>\n" +
          "    <email>noreply-dmarc-support@receiver.example</email>\n" +
          "    <report_id>1450223187730295511</report_id>\n" +
          "    <date_range><begin>1796083200</begin><end>1796169599</end></date_range>\n" +
          "  </report_metadata>\n" +
          "  <policy_published>\n" +
          "    <domain>lumengear.example</domain><adkim>r</adkim><aspf>r</aspf>\n" +
          "    <p>quarantine</p><sp>quarantine</sp><pct>100</pct>\n" +
          "  </policy_published>\n" +
          "  <record>\n" +
          "    <row><source_ip>203.0.113.17</source_ip><count>5210</count>\n" +
          "      <policy_evaluated><disposition>none</disposition><dkim>pass</dkim><spf>pass</spf></policy_evaluated></row>\n" +
          "    <identifiers><header_from>lumengear.example</header_from></identifiers>\n" +
          "    <auth_results><dkim><domain>lumengear.example</domain><result>pass</result></dkim>\n" +
          "      <spf><domain>lumengear.example</domain><result>pass</result></spf></auth_results>\n" +
          "  </record>\n" +
          "  <record>\n" +
          "    <row><source_ip>192.0.2.45</source_ip><count>18044</count>\n" +
          "      <policy_evaluated><disposition>none</disposition><dkim>pass</dkim><spf>pass</spf></policy_evaluated></row>\n" +
          "    <identifiers><header_from>lumengear.example</header_from></identifiers>\n" +
          "    <auth_results><dkim><domain>lumengear.example</domain><result>pass</result></dkim>\n" +
          "      <spf><domain>bounce.lumengear.example</domain><result>pass</result></spf></auth_results>\n" +
          "  </record>\n" +
          "  <record>\n" +
          "    <row><source_ip>198.51.100.90</source_ip><count>640</count>\n" +
          "      <policy_evaluated><disposition>quarantine</disposition><dkim>fail</dkim><spf>fail</spf></policy_evaluated></row>\n" +
          "    <identifiers><header_from>lumengear.example</header_from></identifiers>\n" +
          "    <auth_results><dkim><domain>surveys.example.net</domain><result>pass</result></dkim>\n" +
          "      <spf><domain>surveys.example.net</domain><result>pass</result></spf></auth_results>\n" +
          "  </record>\n" +
          "  <record>\n" +
          "    <row><source_ip>203.0.113.199</source_ip><count>2311</count>\n" +
          "      <policy_evaluated><disposition>quarantine</disposition><dkim>fail</dkim><spf>fail</spf></policy_evaluated></row>\n" +
          "    <identifiers><header_from>lumengear.example</header_from></identifiers>\n" +
          "    <auth_results><spf><domain>lumengear.example</domain><result>fail</result></spf></auth_results>\n" +
          "  </record>\n" +
          "</feedback>"
      },
      task: {
        type: "single",
        stem: "Which action should you take BEFORE moving the policy to p=reject?",
        stem_es: "¿Qué acción debes realizar ANTES de pasar la política a p=reject?",
        choices: [
          "Configure the survey platform to sign with d=lumengear.example or to use an aligned return-path",
          "Add 203.0.113.199 to the SPF record so that its messages stop failing authentication",
          "Stop sending rua reports to the analysis service, because the failing sources are only a small part of the volume",
          "Move to p=reject now, because quarantine already blocks every failing source"
        ],
        answer: 0,
        rationale: [
          "198.51.100.90 es la plataforma de encuestas de RR. HH.: autentica con su propio dominio (surveys.example.net), así que DMARC falla por alineación. Es correo legítimo que p=reject rechazaría.",
          "203.0.113.199 no usa DKIM y falla SPF para lumengear.example: es un suplantador. Autorizarlo legitimaría el abuso.",
          "Los informes rua son la herramienta para encontrar remitentes legítimos y abusos; apagarlos te deja a ciegas justo antes del cambio más delicado.",
          "Pasar a reject ahora haría rechazar los correos de la encuesta de RR. HH., que es un remitente legítimo aún sin alinear."
        ],
        hint: "policy_evaluated muestra el resultado DMARC (con alineación); auth_results muestra SPF y DKIM en bruto y para qué dominio.",
        explanation: "Antes de p=reject, cada remitente legítimo debe pasar alineado. La encuesta de RR. HH. aún no lo hace; el origen 203.0.113.199 es exactamente lo que p=reject debe bloquear."
      },
      debrief:
        "<p>Lee el informe por filas: <strong>203.0.113.17</strong> (Cloudmail) y <strong>192.0.2.45</strong> (MailBloom, ya con return-path y DKIM propios) pasan alineados; <strong>198.51.100.90</strong> es legítimo pero sin alinear; <strong>203.0.113.199</strong> es suplantación. Cuando la encuesta firme con <code>d=lumengear.example</code> y los informes se mantengan limpios unas semanas, sube a <code>p=reject</code> (con <code>sp=reject</code>).</p>"
    },
    {
      title: "Plan DMARC enforcement for an acquired brand",
      body: "<p>Lumen has just acquired a smaller brand, <code>trailpeak.example</code>, which sends mail from several SaaS tools and has no DMARC record at all.</p>",
      body_es: "<p>Ordena el despliegue de DMARC para el dominio de la marca adquirida.</p>",
      task: {
        type: "order",
        stem: "Place the steps to deploy DMARC for trailpeak.example in the correct order.",
        stem_es: "Ordena los pasos para desplegar DMARC en trailpeak.example.",
        items: [
          "Publish v=DMARC1; p=none with a rua address and collect aggregate reports",
          "Inventory every legitimate sender found in the reports and fix SPF and DKIM so that they align",
          "Move to p=quarantine with pct=25 and raise pct to 100 while watching the reports",
          "Move to p=reject (and sp=reject) once legitimate traffic passes consistently",
          "Keep monitoring rua reports and review new senders before they go live"
        ],
        hint: "Primero ver, luego arreglar, después aplicar poco a poco y, por último, mantener.",
        explanation: "p=none + rua (visibilidad) → inventario y alineación de remitentes legítimos → quarantine gradual con pct → reject → vigilancia continua. Saltar pasos bloquea correo legítimo que aún no conoces."
      },
      debrief:
        "<p>Un detalle que el examen aprecia: los subdominios heredan la política salvo que se fije <code>sp=</code>, y un subdominio que no envía correo conviene protegerlo igual (los atacantes buscan el eslabón débil). Y si <code>rua</code> apunta a un servicio externo de análisis, ese dominio debe autorizarlo con su registro <code>trailpeak.example._report._dmarc.&lt;servicio&gt;</code>.</p>"
    },
    {
      title: "A lookalike domain targets customers",
      body:
        "<p>Several customers forward invoices from <code>billing@lumengeer.example</code> (note the double «e») asking them to pay to a new bank account. Header analysis shows that the messages pass SPF, DKIM and DMARC for <code>lumengeer.example</code>. Lumen's own domain is protected by DMARC.</p>",
      body_es: "<p>Un dominio parecido envía facturas falsas con SPF, DKIM y DMARC válidos para su propio dominio.</p>",
      task: {
        type: "single",
        stem: "Which of the following BEST addresses this threat?",
        stem_es: "¿Qué opción responde MEJOR a esta amenaza?",
        choices: [
          "Set adkim=s and aspf=s on lumengear.example so that messages from lookalike domains fail DMARC alignment",
          "Publish an SPF record with -all for lumengeer.example on the company's behalf to block its senders",
          "Train staff and customers, monitor and take down lookalikes, and verify bank changes by phone",
          "Sign the lumengear.example zone with DNSSEC so that customers' resolvers can detect the forged domain"
        ],
        answer: 2,
        rationale: [
          "La política DMARC de lumengear.example solo se aplica a correos cuyo From es lumengear.example; el dominio parecido tiene su propio DMARC y lo pasa.",
          "No puedes publicar registros en un dominio que no es tuyo: lo controla el atacante.",
          "Contra el BEC con dominios parecidos funcionan las capas humanas y de proceso: concienciación y avisos de remitente externo, vigilancia y retirada (takedown) de dominios parecidos y verificación de cambios bancarios por otro canal.",
          "DNSSEC protege la integridad de las respuestas DNS de tu zona; el dominio falso resuelve correctamente con sus propios registros."
        ],
        hint: "¿Sobre qué dominio actúa cada control técnico? El atacante controla el suyo.",
        explanation: "DMARC protege tu dominio exacto, no los parecidos. Contra un lookalike: concienciación, etiqueta de remitente externo, monitorización y takedown, registro defensivo de variantes y verificación de pagos fuera de banda."
      },
      debrief:
        "<p>Este es el patrón del <strong>business email compromise (BEC)</strong>: técnicamente impecable, socialmente engañoso. Medidas útiles: un banner de «remitente externo» en el correo entrante, alertas de dominios recién registrados parecidos a los tuyos, registro defensivo de variantes obvias, aviso a clientes de que los datos bancarios nunca cambian por correo y un procedimiento de llamada a un número conocido antes de cualquier cambio de cuenta.</p>"
    },
    {
      title: "Protect contracts end to end",
      body:
        "<p>Legal must send supplier contracts by email. Requirements: only the named recipient can read a contract, even if a mail server or mailbox along the way is compromised, and the supplier must be able to prove who sent it and that it was not altered.</p>",
      body_es: "<p>Elige el control que cumple confidencialidad de extremo a extremo, integridad y prueba de origen.</p>",
      task: {
        type: "single",
        stem: "Which solution BEST meets these requirements?",
        stem_es: "¿Qué solución cumple MEJOR estos requisitos?",
        choices: [
          "Enforce TLS for the supplier's domain with MTA-STS and monitor TLS-RPT reports",
          "Use S/MIME: sign with the sender's certificate and encrypt with the recipient's public key",
          "Rely on DKIM signatures with d=lumengear.example on all outgoing contracts",
          "Route the contracts through the corporate email gateway with DLP rules and opportunistic STARTTLS"
        ],
        answer: 1,
        rationale: [
          "MTA-STS impide la degradación a texto claro entre servidores, pero cada servidor y buzón intermedio sigue viendo el contrato en claro.",
          "S/MIME cifra el propio mensaje con la clave pública del destinatario (solo su clave privada lo abre) y la firma del remitente aporta integridad y no repudio.",
          "DKIM firma a nivel de dominio para la entrega; no cifra y no identifica a la persona que envía.",
          "DLP y STARTTLS oportunista protegen el canal (si se negocia) y la salida, no el contenido en los buzones ni frente a un servidor comprometido."
        ],
        hint: "¿Salto a salto o de extremo a extremo?",
        explanation: "S/MIME = confidencialidad de extremo a extremo + integridad + no repudio, con certificados X.509 de usuario (EKU emailProtection). TLS/MTA-STS solo protegen el tránsito entre servidores."
      },
      debrief:
        "<p>El precio de S/MIME es la gestión: emitir y distribuir certificados de usuario, intercambiar las claves públicas con el proveedor y planificar la recuperación de claves (key escrow) para no perder los correos cifrados si alguien deja la empresa. Y la pasarela ya no puede inspeccionar el contenido cifrado (DLP, antimalware): decide dónde se descifra y se analiza. En el resto del correo, combina STARTTLS con <strong>MTA-STS</strong> para evitar la degradación.</p>"
    },
    {
      title: "Match each DNS record to what it validates",
      body: "<p>To close the project, you document the email-related DNS records of lumengear.example for the operations team.</p>",
      body_es: "<p>Empareja cada registro DNS con lo que valida o anuncia.</p>",
      task: {
        type: "match",
        stem: "Match each DNS record to what it validates or announces.",
        stem_es: "Empareja cada registro DNS con lo que valida o anuncia.",
        pairs: [
          ["lumengear.example TXT \"v=spf1 ... -all\"", "Which IPs may send for the envelope (MAIL FROM) domain"],
          ["mb1._domainkey.lumengear.example TXT \"v=DKIM1; k=rsa; p=...\"", "The public key that verifies the DKIM-Signature header"],
          ["_dmarc.lumengear.example TXT \"v=DMARC1; p=reject; rua=...\"", "The policy and reports for mail whose From fails aligned checks"],
          ["_mta-sts.lumengear.example TXT \"v=STSv1; id=20261201\"", "That inbound SMTP requires TLS, per a policy published over HTTPS"],
          ["_smtp._tls.lumengear.example TXT \"v=TLSRPTv1; rua=...\"", "Where to send reports about TLS delivery failures"]
        ],
        extra: ["The reverse DNS name of each sending server"],
        hint: "Fíjate en la etiqueta de versión de cada TXT (spf1, DKIM1, DMARC1, STSv1, TLSRPTv1).",
        explanation: "SPF autoriza IPs para el envelope; DKIM publica la clave pública del selector; DMARC fija política e informes ligados al From; MTA-STS anuncia que el correo entrante exige TLS (la política se descarga por HTTPS); TLS-RPT indica adónde enviar informes de fallos TLS. El nombre inverso (PTR) no aparece entre estos registros."
      },
      debrief:
        "<p>Con estos cinco registros el dominio queda protegido contra la suplantación directa (SPF, DKIM, DMARC en <code>p=reject</code>) y contra la degradación a texto claro entre servidores (MTA-STS + TLS-RPT). Lo que queda fuera de su alcance (dominios parecidos, contenido sensible) se cubre con concienciación, procesos y S/MIME.</p>"
    }
  ],
  takeaways: [
    "DMARC pasa si SPF o DKIM pasan con un dominio alineado con el From visible; autenticar no basta.",
    "Los Received se leen de abajo arriba y solo son fiables los que añadió la infraestructura del receptor.",
    "Un único registro SPF y como máximo 10 consultas DNS (anidadas incluidas); dos registros = permerror.",
    "Con un proveedor: custom DKIM (d= tu dominio) y custom return-path en un subdominio propio.",
    "Verifica cada selector con dig: la consola DNS puede duplicar el nombre de la zona.",
    "DMARC por etapas: p=none + rua → arreglar remitentes → quarantine con pct → reject → vigilar.",
    "DMARC no protege frente a dominios parecidos: concienciación, takedown y verificación de pagos.",
    "S/MIME protege el contenido de extremo a extremo; TLS y MTA-STS, solo el tránsito entre servidores."
  ],
  theory: [
    { label: "Semana 08 — Dos remitentes en cada correo", href: "../../semana-08-eng-network-hw/teoria.html#email-sobres" },
    { label: "Semana 08 — SPF", href: "../../semana-08-eng-network-hw/teoria.html#spf" },
    { label: "Semana 08 — DKIM", href: "../../semana-08-eng-network-hw/teoria.html#dkim" },
    { label: "Semana 08 — DMARC", href: "../../semana-08-eng-network-hw/teoria.html#dmarc" },
    { label: "Semana 08 — Leer las cabeceras", href: "../../semana-08-eng-network-hw/teoria.html#email-headers" },
    { label: "Semana 08 — S/MIME vs TLS", href: "../../semana-08-eng-network-hw/teoria.html#smime" }
  ]
});
