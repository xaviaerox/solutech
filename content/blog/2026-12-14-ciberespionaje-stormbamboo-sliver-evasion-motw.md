---
title: "Ciberespionaje con Sliver: la estratagema de evasión MoTW"
date: "2026-12-14T00:26:16+02:00"
slug: "ciberespionaje-stormbamboo-sliver-evasion-motw"
description: "Analizamos la campaña de StormBamboo con el implante Sliver y la técnica de evasión de Microsoft SmartScreen mediante descompresión de archivos TAR.GZ."
categories: ["Ciberseguridad", "Fraude y Phishing"]
keywords: ["Sliver implant", "StormBamboo", "Mark of the Web", "evasion SmartScreen", "phishing avanzado"]
business_impact: "Riesgo de intrusión silenciosa mediante correo legítimo comprometido y anulación del antivirus por fallos en el marcado de archivos descargados de la red."
image: "images/news-ciberespionaje-stormbamboo-sliver-evasion-motw.jpg"
draft: false
source_url: "https://thehackernews.com/2026/12/china-linked-hackers-use-nepal-tibet.html"
---
## El anzuelo perfecto: uso de cuentas de gobierno y desastres naturales

Las campañas de phishing dirigidas de alto impacto han dejado de lado las suplantaciones burdas. La investigación publicada por Volexity revela cómo el grupo de ciberespionaje vinculado a China conocido como **StormBamboo** (relacionado con clusters como Evasive Panda o Bronze Highland) desplegó una operación contra más de 200 objetivos utilizando cuentas de correo oficiales comprometidas de la administración provincial de Bagmati (Nepal).

Aprovechando las inundaciones de agosto de 2026 en la región de Nepal y Tíbet, los atacantes enviaron correos urgentes solicitando asistencia para la identificación de víctimas. La confianza generada al recibir un mensaje emitido desde una infraestructura gubernamental real multiplicó la tasa de apertura de los adjuntos y enlaces maliciosos.

Para alojar el código dañino, el grupo no recurrió a servidores desconocidos, sino que vulneró portales gubernamentales y educativos legítimos en la India (como el AIIMS Raipur o el Departamento de Asuntos del Consumidor), utilizándolos como repositorios para la distribución del malware.

## La evasión de SmartScreen mediante descompresión TAR.GZ: análisis técnico

El aspecto más relevante de esta campaña desde la perspectiva de la ingeniería de seguridad no radica únicamente en la suplantación, sino en el vector de evasión utilizado para burlar las defensas perimetrales y de endpoint en Windows.

Los atacantes distribuyeron un archivo comprimido de doble capa: un contenedor `TAR.GZ` que albergaba en su interior un fichero `ZIP`. La razón de esta combinación responde a un fallo sistemático en la gestión de metadatos del sistema operativo.

Al descargar un archivo desde Internet, Windows le asigna la etiqueta **Mark of the Web (MoTW)**. Esta marca activa los avisos de advertencia de Microsoft Defender SmartScreen antes de ejecutar cualquier binario. Sin embargo, cuando el Explorador de Windows extrae un contenedor `TAR.GZ`, el sistema no propaga la marca MoTW a los ficheros extraídos en su interior.

```text
[ Correo Phishing ] (Enviado desde cuenta gubernamental real)
        │
        ▼
[ Descarga de TAR.GZ ] (Alojado en servidores web vulnerados)
        │
        ▼
[ Extracción via Explorador ] ──► (Windows omite asignar la marca MoTW)
        │
        ▼
[ Fichero ZIP / Ejecutable ] ──► (SmartScreen desactivado por falta de metadatos)
        │
        ▼
[ Carga de HEADACHE / Loader ]
        │
        ▼
[ Implante C2 Sliver ] ──► (Canal de control remoto interactivo)
```

Al despojar al archivo final del atributo de procedencia web, la ejecución de la carga útil se realiza sin que salte ninguna alerta visual para el usuario, permitiendo que el software malicioso inicie su despliegue en memoria sin resistencia previa.

> ⚠️ **Advertencia técnica:** La dependencia exclusiva de las advertencias de SmartScreen o del marcado MoTW deja desprotegido el puesto de trabajo frente a formatos de compresión no estándar o procesados por utilidades nativas sin soporte completo de metadatos de zona.

## Cadena de ejecución: del cargador HEADACHE al implante C2 Sliver

Una vez extraído el contenido malicioso, la cadena de infección ejecuta un cargador denominado `HEADACHE` (también conocido como *Roxwrapper*). Este loader utiliza técnicas de evasión en memoria y se conecta a dominios comprometidos para descargar e instalar el implante **Sliver**.

Sliver es un marco de prueba de denegación y control remoto (C2) de código abierto que está siendo adoptado masivamente por actores de amenaza para reemplazar herramientas comerciales como Cobalt Strike. Si quieres profundizar en cómo los atacantes camuflan estas herramientas para moverse por la red local, puedes consultar nuestro análisis sobre la [detección de herramientas avanzadas y movimiento lateral](/blog/detecciones-herramientas-ciberataque-movimiento-lateral-pymes/).

| Fase del ataque | Componente / Herramienta | Función en el sistema |
| :--- | :--- | :--- |
| **Acceso inicial** | Cuenta de correo legítima vulnerada | Bypassea filtros SPF/DKIM al ser un origen autorizado |
| **Entrega** | Servidor web gubernamental comprometido | Evita bloqueos por reputación de dominio o URL |
| **Evasión MoTW** | Fichero contenedor `TAR.GZ` | Anula las alertas de seguridad de Windows Defender SmartScreen |
| **Cargador** | DLL Loader `HEADACHE` | Descarga de forma cifrada el ejecutable final en memoria |
| **Persistencia y C2** | Implante `Sliver` | Control total del equipo, extracción de credenciales y tunelizado |

Adicionalmente, StormBamboo empleó la suplantación de software legítimo mediante **DLL Sideloading**. En varias muestras analizadas, empaquetaron la aplicación legítima de VPN Lantern junto a binarios de firmas de seguridad comerciales para distraer al usuario mientras el ejecutable real cargaba bibliotecas `.dll` maliciosas en segundo plano.

Esta práctica de empaquetar ejecutables legítimos para camuflar binarios dañinos guarda similitudes con los vectores vistos en el sector servicios, como la [infección silenciosa mediante archivos comprimidos en hostelería](/news/ciberseguridad-hotelera-malware-photo-zip/).

## Implicaciones directas para la infraestructura de una Pyme

Aunque esta campaña concreta se dirija a objetivos geopolíticos y gubernamentales en Asia, las técnicas de evasión utilizadas por StormBamboo se democratizan rápidamente en el ecosistema del cibercrimen financiero y el ransomware corporativo.

Para la dirección de una Pyme, este escenario revela dos vulnerabilidades de proceso muy comunes:

*   **Confianza ciega en la identidad del remitente:** Un correo proveniente de un proveedor, cliente u organismo oficial legítimo no garantiza la inocuidad de sus enlaces ni de sus archivos adjuntos.
*   **Inoperancia de la protección antivirus estándar:** Los motores defensivos basados únicamente en firmas o en avisos de sistema (como MoTW) son sorteados mediante empaquetados específicos y técnicas de sideloading.

Si un puesto de trabajo resulta comprometido con un implante del calibre de Sliver, los atacantes obtienen visibilidad completa de la red local, acceso a las credenciales guardadas en el navegador y capacidad para interceptar la documentación interna de la empresa.

## Estrategias de hardening y mitigación recomendadas

Para neutralizar el impacto de vectores de evasión basados en descompresión de archivos e identidades comprometidas, es imprescindible aplicar directivas de control estricto en la red corporativa:

1.  **Inspección de descargas por comportamiento en endpoint:** Desplegar soluciones EDR/XDR capaces de analizar la ejecución de procesos secundarios independientemente de si el archivo contenedor poseía o no el atributo Mark of the Web.
2.  **Deshabilitar la extracción automática de formatos no estándar:** Bloquear en el pasarela de correo y en la navegación web la descarga de contenedores de archivos poco habituales en entornos de oficina (`.tar`, `.tar.gz`, `.7z`) a menos que existan razones operativas justificadas.
3.  **Filtrado DNS y control de tráfico saliente:** Restringir el tráfico saliente desde las estaciones de trabajo hacia dominios no categorizados o recién registrados para interrumpir los canales de control (C2) de marcos como Sliver o Havoc.

Desde Solutech abogamos por un modelo de gestión informática donde la monitorización continua y la auditoría de identidades permitan identificar estas desviaciones operativas antes de que se traduzcan en una interrupción de la actividad del negocio.

> 💡 **Accede aquí:** [Detección de herramientas avanzadas y movimiento lateral](/blog/detecciones-herramientas-ciberataque-movimiento-lateral-pymes/) (*Guía táctica para identificar implantes C2 en la red*).

## Preguntas Frecuentes

### ¿Qué es exactamente el atributo Mark of the Web (MoTW) en Windows?
Es una marca oculta (Alternate Data Stream) que Windows añade a los archivos descargados de Internet. Sirve para alertar al usuario y activar filtros de seguridad como SmartScreen o la Vista Protegida de Office antes de abrir el archivo.

### ¿Por qué los atacantes usan el marco Sliver en lugar de malware propio?
Sliver es un proyecto de código abierto muy completo, estable y con amplias capacidades de evadir detección. Al ser público, dificulta la atribución del ataque y evita a los grupos de ciberdelincuencia tener que desarrollar infraestructura C2 desde cero.

### ¿Cómo puede una Pyme protegerse si el correo malicioso llega desde una cuenta legítima?
Implementando soluciones de seguridad de correo con análisis de enlaces en tiempo real (*Time-of-Click*), políticas estrictas de ejecución de binarios mediante AppLocker o Software Restriction Policies, y formación continua del personal en verificación de peticiones inusuales.