# Lab 18 — Trust the platform

> [!KEY] En una frase
> Tras una actualización de BIOS en una empresa ficticia, diagnosticas fallos de attestation leyendo PCR esperados y medidos, explicas por qué BitLocker pide la recovery key, separas Secure Boot de Measured Boot, eliges entre TPM, HSM, vTPM y TEE, ordenas un crypto erase de discos SED y defines controles para portátiles de directivos, la política USB y los requisitos de compra. **Duración:** ~45 min · **Objetivo CAS-005:** 3.4.

## Qué practicas

- Leer un **informe de attestation** (quote, nonce, PCR, event log) y distinguir un cambio legítimo de firmware de uno sospechoso.
- Reconocer qué mide cada PCR (**PCR0** firmware, **PCR4** boot manager, **PCR7** política de Secure Boot).
- Explicar el **sealing** de BitLocker y por qué hay que suspenderlo antes de actualizar el firmware.
- Diferenciar **Secure Boot** (impide) de **Measured Boot** y **remote attestation** (registran y demuestran).
- Elegir **TPM, HSM, vTPM o confidential computing** según el ámbito y el requisito.
- Ordenar un **crypto erase** con verificación y certificado de sanitización (NIST SP 800-88).
- Proteger portátiles frente a ataques físicos (**TPM + PIN**, **Kernel DMA Protection**, BIOS protegida) y definir una política de **device control** USB.
- Fijar requisitos de compra: **self-healing firmware**, TPM 2.0 + Secure Boot y firmware firmado con **anti-rollback**.

## Formato

10 pasos con artefactos (informes de attestation, ticket del service desk, salida de `manage-bde`) y cinco tipos de tarea: selección única, respuesta corta, emparejar, ordenar y selección múltiple. Enunciados en inglés, como en el examen; pistas y explicaciones en español.

## Conceptos previos

- [Roots of trust y TPM 2.0](../../semana-08-eng-network-hw/teoria-hardware-ot.md#tpm)
- [HSM y FIPS 140-3](../../semana-08-eng-network-hw/teoria-hardware-ot.md#hsm)
- [vTPM y confidential computing](../../semana-08-eng-network-hw/teoria-hardware-ot.md#vtpm)
- [Host-based encryption y SED](../../semana-08-eng-network-hw/teoria-hardware-ot.md#disk-encryption)
- [Secure Boot y Measured Boot](../../semana-08-eng-network-hw/teoria-hardware-ot.md#boot-integrity)
- [Self-healing hardware](../../semana-08-eng-network-hw/teoria-hardware-ot.md#self-healing)
- [Amenazas de hardware y sus controles](../../semana-08-eng-network-hw/teoria-hardware-ot.md#hw-ttps)
- Base: [Dónde viven las claves (Semana 01)](../../semana-01-fundamentos/teoria-cripto-pki.md#donde-viven-las-claves)

## Abrir el lab

[Lab 18 — Trust the platform](index.html)
