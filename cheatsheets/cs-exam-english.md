# Cheatsheet — Exam English (CAS-005)

> [!KEY] Para qué sirve
> Esta hoja te ayuda a leer enunciados en inglés bajo presión **sin traducir palabra por palabra**. Úsala junto con el [drill de lectura](../evaluaciones/drill-exam-english.html), las [flashcards de vocabulario](../flashcards/flashcards-vocabulario.html) (en modo ES → EN) y el [glosario buscable](../glosario.html).

## 1. Anatomía de un enunciado de CompTIA {#anatomia}

```text
[Contexto]     A multinational retailer recently migrated its payment platform to a public cloud provider.
[Rol]          The security architect must
[Objetivo]     recommend a solution that allows developers to deploy changes rapidly
[Restricción]  while ensuring compliance with PCI DSS and without increasing operational overhead.
[Ask]          Which of the following BEST meets these requirements?
```

Cada enunciado se parece a este esquema, y esta tabla te dice qué hacer con cada pieza.

| Pieza | Palabras que la delatan | Qué haces con ella |
|---|---|---|
| **Ask** (la última frase) | BEST, MOST, FIRST, NEXT, LEAST, PRIMARY | Léela **primero**: te dice qué tipo de decisión tomas |
| **Restricción** (*constraint*) | *while*, *without*, *must not*, *ensuring*, *limited*, *legacy*, *cannot* | Elimina las opciones que la violan |
| **Objetivo** | *allow*, *enable*, *ensure*, *prevent*, *detect* | Define qué debe conseguir la respuesta |
| **Rol** | *security architect*, *SOC analyst*, *CISO*… | Te dice desde qué nivel decidir (diseño, operación o negocio) |
| **Contexto** | Sector, nube, OT, fusión… | Activa el marco correcto (PCI DSS, Purdue, shared responsibility…) |

## 2. Método de lectura (45-60 segundos) {#metodo}

Con este método de cinco pasos decides sin perderte en el texto.

1. **Ask:** lee la última frase y localiza BEST, FIRST, LEAST…
2. **Constraint:** vuelve al escenario y marca la restricción.
3. **Eliminate:** descarta las dos opciones que la violan.
4. **Pick:** entre las que quedan, elige la que resuelve el *ask* sin romper la restricción.
5. **Re-read:** relee la última frase antes de confirmar, por si decía NOT o LEAST.

No traduzcas el párrafo entero. Traduce solo **rol + problema + restricción + ask**.

## 3. Palabras del ask {#ask}

La palabra que acompaña a "Which of the following" cambia por completo lo que te piden, y esta tabla recoge cada una con su trampa.

| Stem | Qué te piden | Trampa típica |
|---|---|---|
| **BEST / MOST appropriate** | La mejor opción para ESTE escenario, entre varias que ayudan | Elegir la "perfecta en teoría" que choca con la restricción |
| **MOST likely** | La explicación mejor respaldada por la evidencia | Elegir el peor caso posible |
| **FIRST / IMMEDIATELY** | La primera acción en la secuencia correcta | Saltarse contención o evidencia en respuesta a incidentes |
| **NEXT** | Lo que sigue a lo que **ya** se hizo | No identificar en qué fase estás |
| **LEAST / NOT** | La opción que **no** encaja o no ayuda | Leer MOST donde dice LEAST |
| **PRIMARY / MAIN** | El motivo o beneficio principal | Elegir un beneficio secundario que también es cierto |
| **MOST cost-effective** | Cumplir el requisito al menor costo razonable | Lo barato que no resuelve; comprar algo nuevo |
| **LEAST administrative overhead** | Lo que menos carga operativa añade | Soluciones manuales o que exigen más personal |
| **GREATEST level of assurance** | Lo más robusto y verificable | Soluciones "suficientes" pero débiles |
| **(Select TWO.)** | Exactamente dos que se complementen | Elegir dos que dicen lo mismo |

## 4. Restricciones frecuentes → a qué apuntan {#restricciones}

Una restricción del escenario casi siempre descarta una familia de respuestas y favorece otra.

| Si lees… | Suele descartar… | Suele favorecer… |
|---|---|---|
| *cannot be patched*, *legacy*, *unsupported* | Parchear, instalar agentes | **Compensating controls**: segmentación, monitoreo, allow-listing |
| *without impacting availability*, *minimal downtime* | Reinicios, cortes, cambios disruptivos | Cambios en caliente, despliegues *canary/rolling*, modo monitor |
| *limited budget*, *cost-effective* | Comprar productos nuevos | Reconfigurar lo existente (*leverage existing*) |
| *no 24/7 staff*, *small team* | SOC propio | Servicios gestionados (MDR, MSSP), automatización |
| *regulatory*, *must comply* | Opciones que no dejan evidencia | Controles documentados y auditables |
| *data must remain in-country* | Regiones fuera de la jurisdicción | **Data residency/sovereignty**, claves gestionadas por el cliente |
| *OT*, *safety*, *industrial* | Escaneo activo, parches inmediatos | Monitoreo pasivo, segmentación (Purdue), cambios planificados |
| *cloud-native*, *serverless* | Appliances físicos | Controles del proveedor, IaC, políticas como código |

## 5. Pistas del enunciado → concepto {#pistas}

Cuando reconoces la frase en inglés de la primera columna, ya sabes qué concepto pide el enunciado.

| Pista (EN) | Concepto que suele pedir |
|---|---|
| *cannot deny having sent / proof of origin* | **Non-repudiation** → digital signature |
| *verify the file was not altered* | **Hashing** / code signing |
| *past sessions must stay protected if the key is stolen* | **Forward secrecy** (ECDHE) |
| *real-time certificate status* | **OCSP**; con *reduce latency/privacy* → **OCSP stapling** |
| *users see certificate warnings on some clients* | Cadena incompleta (**missing intermediate**) |
| *identify unsanctioned SaaS* | **CASB** / shadow IT discovery |
| *continuously verify every request* | **Zero Trust** |
| *only approved software may run* | **Application allow listing** |
| *order to collect evidence* | **Order of volatility** |
| *inconsistent timestamps across logs* | **NTP / time synchronization** |
| *email appears to come from the CEO's domain* | **SPF / DKIM / DMARC** |
| *after a merger/acquisition* | **Discovery + risk assessment** antes de integrar |

## 6. Verbos de examen {#verbos}

Estos verbos aparecen una y otra vez en los enunciados, y cada uno sugiere una acción concreta.

| EN | ES | En el examen suele implicar |
|---|---|---|
| **mitigate** | mitigar | Reducir probabilidad o impacto (no necesariamente eliminar) |
| **remediate** | remediar | Corregir la causa: parche, reconfiguración |
| **contain** | contener | Limitar la propagación de un incidente |
| **eradicate** | erradicar | Eliminar la amenaza y su persistencia |
| **harden** | endurecer / bastionar | Baselines, CIS, quitar servicios |
| **provision / deprovision** | dar de alta / de baja | Ciclo joiner-mover-leaver |
| **decommission** | retirar | Sanitizar datos, revocar accesos y certificados |
| **leverage** | aprovechar | Reutilizar lo que ya existe |
| **enforce** | hacer cumplir | Política aplicada técnicamente (no solo escrita) |
| **attest / attestation** | atestiguar / atestación | Informe de tercero (SOC 2) o prueba del estado de un dispositivo (TPM) |
| **federate** | federar | Confianza entre IdP y SP (SAML/OIDC) |
| **orchestrate** | orquestar | SOAR, contenedores, pipelines |
| **correlate** | correlacionar | SIEM multi-fuente |
| **roll out / roll back** | desplegar / revertir | Gestión de cambios |
| **phase out / sunset** | retirar gradualmente | Fin de vida (EOL) |

## 7. Falsos amigos (cuidado) {#falsos-amigos}

Estas palabras se parecen a una española pero significan otra cosa, y un error aquí cambia la respuesta.

| Inglés | Significa | NO significa |
|---|---|---|
| **actual** | real, verdadero | actual (= *current*) |
| **eventually** | finalmente, al final | eventualmente (= *possibly*) |
| **sensitive** (data) | sensible, confidencial | sensato (= *sensible*) |
| **compromised** | vulnerado, tomado por un atacante | comprometido con algo |
| **comprehensive** | exhaustivo, completo | comprensivo (= *understanding*) |
| **consistent** | coherente, uniforme | consistente en el sentido de sólido |
| **library** | biblioteca (de código) | librería (= *bookstore*) |
| **to realize** | darse cuenta | realizar (= *to carry out*) |
| **to support** | admitir, ser compatible | soportar en el sentido de aguantar (= *to bear*) |
| **assurance** | garantía, confianza demostrable | seguro (= *insurance*) |
| **deception** (technology) | engaño (honeypots, honeytokens) | decepción |
| **record** | registro | recuerdo |

## 8. Frases trampa (distractores) {#distractores}

Estas frases suenan razonables, pero casi siempre son la opción incorrecta, y la columna derecha explica por qué.

| Si lees… | Suele ser distractor porque… |
|---|---|
| *Disable logging to improve performance* | Rompe la detección y la forense |
| *Grant domain admin for convenience* | Viola least privilege |
| *Buy a new tool* (sin que el escenario lo pida) | Una herramienta no sustituye a la gobernanza ni a la configuración |
| *Wipe the disk before imaging memory* | Viola el order of volatility y destruye evidencia |
| *Temporarily open 0.0.0.0/0* | "Temporarily" casi nunca es BEST |
| *Rely only on the network perimeter* | Contrario a Zero Trust |
| *Encrypt the passwords with AES* | Las contraseñas se guardan con salted hash + key stretching |
| *Eliminate all risk* | El riesgo se reduce, transfiere, evita o acepta; casi nunca se elimina |

## 9. Roles en los enunciados {#roles}

El rol del enunciado te dice desde qué nivel debes decidir.

| Rol en el stem | Desde dónde decides |
|---|---|
| **Security architect** | Diseño, controles, trade-offs, estándares |
| **Security engineer** | Implementación, configuración, troubleshooting |
| **SOC analyst** | Alertas, correlación, triage, escalado |
| **Incident responder** | Contener, preservar evidencia, erradicar, recuperar |
| **GRC / compliance officer** | Frameworks, auditorías, evidencias, riesgo |
| **CISO** | Riesgo de negocio, priorización, presupuesto, comunicación a la junta |

## 10. Rutina diaria (10 minutos) {#rutina}

Diez minutos al día bastan si los haces con constancia.

1. Repasa 10 tarjetas del mazo de [vocabulario](../flashcards/flashcards-vocabulario.html), alternando EN → ES y ES → EN.
2. Resuelve 5 ítems del [drill de lectura](../evaluaciones/drill-exam-english.html) o de la [práctica](../evaluaciones/practica.html).
3. Por cada pregunta fallada, escribe una línea en tu cuaderno: `Ask | Constraint | Clue word | Por qué fallé`.
