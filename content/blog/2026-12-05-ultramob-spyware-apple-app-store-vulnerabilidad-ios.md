---
title: "Spyware UltraMob en la App Store de Apple: Cómo el malware comercial evadió el control oficial durante 6 meses"
seo_title: "Spyware UltraMob en la App Store de Apple"
date: "2026-12-05T17:41:43+02:00"
slug: "ultramob-spyware-apple-app-store-vulnerabilidad-ios"
description: "Análisis técnico de UltraMob: el spyware comercial italiano que burló la revisión de Apple usando Atajos de iOS, un escape de Sandbox y falsas pruebas de cobertura."
categories: ["Ciberseguridad"]
keywords: ["spyware iPhone", "vulnerabilidad iOS", "ciberseguridad Pymes", "seguridad movil corporativa"]
business_impact: "Riesgo crítico de espionaje corporativo y fuga de conversaciones de WhatsApp mediante la infección silenciosa de dispositivos iPhone y Android de directivos."
image: "images/news-ultramob-spyware-apple-app-store-vulnerabilidad-ios.jpg"
draft: false
source_url: "https://thehackernews.com/2026/12/commercial-iphone-spyware-ultramob-went.html"
---
El mito de la inviolabilidad del ecosistema cerrado de Apple ha sufrido un nuevo revés. Durante seis meses, una aplicación de spyware comercial denominada **UltraMob** permaneció disponible para su descarga directa desde la App Store oficial de Apple, eludiendo todos los controles estáticos y dinámicos de seguridad de la compañía de Cupertino.

El malware, desarrollado por la firma italiana Robco SpA y distribuido bajo la entidad instrumental MKV Srls, se camuflaba bajo la apariencia de una herramienta legítima de diagnóstico de red llamada *MySupport*. Su objetivo: monitorizar de forma encubierta a directivos y usuarios estratégicos extrayendo historiales de WhatsApp, grabaciones ambientales y geolocalización en tiempo real.

## La arquitectura del engaño: eludir la revisión de la App Store mediante activadores durmientes

El mayor logro técnico de UltraMob no reside únicamente en sus capacidades de espionaje, sino en su sofisticada estrategia para eludir el proceso de revisión de aplicaciones (*App Review Process*) de Apple. La aplicación incorporaba una base de datos local con más de 100.000 antenas de telefonía móvil de Italia para ofrecer una funcionalidad operativa real y no levantar sospechas durante el análisis estático.

Para evitar que los analistas de Apple o sus entornos de sandbox automáticos detectaran el comportamiento malicioso, el código ejecutable permanecía latente tras la instalación. La infección no se desencadenaba de forma automática, sino que requería un mecanismo de dos fases apoyado en la aplicación nativa **Atajos de iOS (Shortcuts)** y un sistema de canje de códigos remotos.

> ⚠️ **Advertencia de Seguridad:** Los entornos de análisis automatizados de tiendas oficiales no ejecutan flujos complejos de ingeniería social. Si una amenaza requiere un código de activación entregado por una vía secundaria (SMS o llamada), la aplicación maliciosa pasará la inspección inicial como un software completamente inofensivo.

Cuando la víctima instalaba la app, el atacante la guiaba para ejecutar un Atajo de iOS específico. Este script extraía la dirección del servidor de Comando y Control (C2) y un identificador del dispositivo (*deviceID*). Si el identificador no contenía una clave de activación "Pro" válida, la aplicación devolvía una respuesta neutra y detenía la ejecución, neutralizando cualquier intento de análisis forense automatizado.

```text
+-------------------------------------------------------------------+
|                   VECTORES DE INFECCIÓN ULTRAMOB                   |
+-------------------------------------------------------------------+
                                      |
         +----------------------------+----------------------------+
         |                                                         |
         v (Vector iOS / App Store)                                v (Vector Android / Phishing)
    [App Store: "MySupport"]                                  [Portales Phishing Telco]
         |                                                         |
    [Atajo iOS (Shortcuts)]                                   [Descarga APK "Smart Scan"]
         |                                                         |
    [Código Activación C2]                                    [Dropper: Bypass Restricted]
         |                                                         |
    [Exploit "bad_query"]                                     [Abuso Servicios Accesibilidad]
         |                                                         |
         +----------------------------+----------------------------+
                                      |
                                      v
    [Exfiltración WebSocket: Micrófono, WhatsApp, Contactos y Ubicación GPS]
```

## Anatomía técnica de la infección en iOS y Android

UltraMob fue concebido como un marco de espionaje multiplataforma. Mientras que en iOS aprovechaba el canal oficial de distribución para generar falsa confianza, en Android utilizaba portales de phishing que suplantaban la identidad de operadores de telecomunicaciones italianos (TIM, Vodafone, WindTre, entre otros) invitando a descargar un ejecutable APK denominado *Smart Scan*.

| Vector de Análisis | Implementación en iOS (iPhone) | Implementación en Android |
| :--- | :--- | :--- |
| **Vía de Entrada** | Tienda oficial App Store (*MySupport*) | Phishing / Sideloading (*Smart Scan*) |
| **Mecanismo de Evasión** | Latencia por código "Pro" y Atajos de iOS | Dropper `com.smart.scan.installer` |
| **Elevación de Privilegios** | Exploit `bad_query` (Escape de Sandbox) | Abuso de Servicios de Accesibilidad |
| **Persistencia en Memoria** | Bucle de audio MP3 silencioso | Bypass de *Google Restricted Settings* |
| **Canal C2** | WebSockets + Push Notifications (APNs) | WebSockets bidireccionales |

En los dispositivos Android, el malware utilizaba una fase intermedia o *dropper* diseñada específicamente para eludir la función *Restricted Settings* de Google Play Protect. Una vez instalada la carga útil secundaria, el spyware solicitaba permisos de accesibilidad mostrando una pantalla falsa de "Actualización en progreso", mientras silenciaba completamente las alertas del sistema para autorizar de forma autónoma todos los permisos requeridos.

## El bypass de la Sandbox de iOS y la manipulación del factor humano

En la plataforma de Apple, la versión 1.1.7 de la aplicación dio un salto cualitativo al integrar el exploit conocido como `bad_query`. Esta vulnerabilidad de escape de sandbox afectaba a dispositivos con versiones entre iOS 26.0 y 26.6.1 (así como la beta de iOS 27.0), permitiendo a la aplicación romper el aislamiento del sistema operativo y leer directamente los archivos de datos de aplicaciones de terceros, centrando su objetivo en las bases de datos SQLite de **WhatsApp**.

Para garantizar la captura ininterrumpida de audio a través del micrófono sin que el sistema operativo suspendiera la aplicación en segundo plano, UltraMob implementó un truco técnico clásico pero efectivo: la reproducción en bucle de un archivo MP3 completamente silencioso.

Sin embargo, el acceso a los sensores y datos confidenciales no dependió únicamente del exploit de software. El malware utilizó técnicas avanzadas de ingeniería social dentro de la interfaz para engañar a los propios usuarios:

* **Acceso al Micrófono:** La app incluía una supuesta "Prueba de calidad de audio" que pedía al usuario repetir unos números en voz alta, logrando que este concediera voluntariamente el permiso de micrófono.
* **Acceso a Galería y Contactos:** Se ofrecía una herramienta para "Eliminar fotos duplicadas" y "Limpiar contactos repetidos", lo que justificaba ante la víctima la solicitud de acceso a la fototeca y la agenda completa, datos que inmediatamente eran exfiltrados al servidor C2.

Para comprender cómo los atacantes utilizan herramientas legítimas o exploits de software para realizar [movimientos laterales y evasión en redes corporativas](/blog/detecciones-herramientas-ciberataque-movimiento-lateral-pymes/), es vital evaluar los vectores de riesgo que no detecta el antivirus tradicional.

## Implicaciones para la gestión de dispositivos móviles corporativos (BYOD)

Este incidente demuestra que la estrategia de ciberseguridad móvil de una empresa no puede basarse exclusivamente en la confianza ciega en las tiendas oficiales de aplicaciones. El uso de teléfonos inteligentes personales o corporativos para gestionar información confidencial de la empresa representa un vector de exposición crítico si no existen políticas estrictas de gestión de identidades y endpoints.

Las organizaciones deben asumir que los cibercriminales y los proveedores de spyware comercial utilizan tácticas diseñadas para eludir tanto los filtros de red como el control estricto de los sistemas operativos. En este contexto, la implementación de auditorías de seguridad periódicas y la adopción de arquitecturas de confianza cero son obligatorias.

Para mitigar estos riesgos en el entorno corporativo, se deben establecer de inmediato las siguientes medidas operativas:

* **Actualización inmediata de iOS:** Verificar que todos los dispositivos móviles de la organización con acceso a correo o datos corporativos estén actualizados a la última versión disponible para parchear el exploit `bad_query`.
* **Restricción de Atajos no verificados:** Bloquear mediante directivas MDM (*Mobile Device Management*) la ejecución de automatizaciones de origen desconocido en dispositivos de empresa.
* **Segmentación y Control de Accesos:** Limpiar los accesos de red y limitar la autenticación remota desde dispositivos móviles que no cumplan con un perfil mínimo de cumplimiento de seguridad.

Si tu empresa necesita reforzar los accesos y la gestión de identidades en infraestructuras críticas, te recomendamos consultar nuestra guía técnica sobre [implementación de MFA obligatorio en entornos de administración](/guias/implementar-mfa-obligatorio-servidor-ssh/).

> 💡 **Accede aquí:** [Implementación de MFA Obligatorio en Servidores SSH](/guias/implementar-mfa-obligatorio-servidor-ssh/) (*Guía técnica de hardening con autenticación multifactor y llaves FIDO2*).

### Preguntas Frecuentes

### ¿Cómo pudo una app con spyware superar el proceso de revisión de la App Store?
UltraMob no ejecutaba código malicioso durante su instalación. Permanecía latente y requería una combinación externa de un Atajo de iOS y un código de activación remoto enviado al usuario, evitando así que los escáneres automáticos de Apple detectaran su comportamiento real.

### ¿Qué datos de la empresa pueden verse comprometidos por este tipo de malware?
Al conseguir permisos de accesibilidad o romper la sandbox del sistema operativo, el spyware exfiltra chats de WhatsApp, mensajes de texto, registros de llamadas, ubicación GPS continua, lista de contactos, fotografías y audio ambiental mediante el uso encubierto del micrófono.

### ¿Basta con tener un iPhone actualizado para estar protegido frente a UltraMob?
No es suficiente. Aunque la actualización de iOS corrige exploits conocidos como `bad_query`, UltraMob también utilizaba técnicas de ingeniería social para que el propio usuario concediera permisos al micrófono o la agenda. Es imprescindible contar con soluciones MDM y formación en concienciación.

---