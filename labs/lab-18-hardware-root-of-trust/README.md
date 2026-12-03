# Lab 18 — Trust the platform

> [!KEY] En una frase
> Una empresa ficticia actualiza la BIOS de sus equipos y, al día siguiente, varios portátiles piden la recovery key de BitLocker y el sistema de attestation los marca como sospechosos. ¿Es un ataque o un cambio legítimo? Esa es la clase de duda que el examen quiere que sepas resolver: confiar en un equipo empieza por el hardware, no por el sistema operativo. Al terminar sabrás diagnosticar fallos de attestation leyendo PCR esperados y medidos, explicar por qué BitLocker pide la recovery key, separar Secure Boot de Measured Boot, elegir entre TPM, HSM, vTPM y TEE, ordenar un crypto erase de discos SED y definir controles para portátiles de directivos, la política USB y los requisitos de compra. **Duración:** ~45 min · **Objetivo CAS-005:** 3.4.

## Qué practicas

- Leerás un **informe de attestation** (quote, nonce, PCR, event log) y distinguirás un cambio legítimo de firmware de uno sospechoso.
- Reconocerás qué mide cada PCR: **PCR0** el firmware, **PCR4** el boot manager y **PCR7** la política de Secure Boot.
- Explicarás el **sealing** de BitLocker y por qué hay que suspenderlo antes de actualizar el firmware.
- Diferenciarás **Secure Boot**, que impide, de **Measured Boot** y **remote attestation**, que registran y demuestran.
- Elegirás **TPM, HSM, vTPM o confidential computing** según el ámbito y el requisito.
- Ordenarás un **crypto erase** con verificación y certificado de sanitización (NIST SP 800-88).
- Protegerás portátiles frente a ataques físicos (**TPM + PIN**, **Kernel DMA Protection**, BIOS protegida) y definirás una política de **device control** USB.
- Fijarás requisitos de compra: **self-healing firmware**, TPM 2.0 + Secure Boot y firmware firmado con **anti-rollback**.

## Formato

El lab tiene 10 pasos con artefactos: informes de attestation, un ticket del service desk y la salida de `manage-bde`. Hay cinco tipos de tarea: selección única, respuesta corta, emparejar, ordenar y selección múltiple. Los enunciados están en inglés, como en el examen, y las pistas y explicaciones en español.

## Conceptos previos

Estos apartados de la semana 8 explican cada pieza de hardware que aparece en el lab, y el último enlace es la base de la semana 1.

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
