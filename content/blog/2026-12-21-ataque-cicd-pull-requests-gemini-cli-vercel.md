---
title: "Ataque a CI/CD: Código malicioso via Pull Requests sin Merge"
date: "2026-12-21T18:33:41+02:00"
slug: "ataque-cicd-pull-requests-gemini-cli-vercel"
description: "Analizamos la ola de ataques a Gemini CLI, Vercel y Netlify mediante Pull Requests no fusionados que lograron ejecutar código y exfiltrar secretos en CI/CD."
categories: ["Vulnerabilidades", "Ciberseguridad"]
keywords: ["seguridad CI/CD", "GitHub Actions", "Gemini CLI", "exfiltración de credenciales", "seguridad en software"]
business_impact: "Riesgo crítico de exposición no autorizada de claves API, tokens de la nube y variables de entorno en pipelines de desarrollo automatizados."
image: "images/news-ataque-cicd-pull-requests-gemini-cli-vercel.jpg"
draft: false
source_url: "https://thehackernews.com/2026/12/attackers-run-malicious-code-in-gemini.html"
---
## Ejecución remota sin merge: el vector de ataque que ignora la revisión de código

Una serie de ataques coordinados contra repositorios de código abierto de alto perfil como Gemini CLI, Genesis, tRPC, Supabase y Nodejs.org ha demostrado una vulnerabilidad crítica en la automatización de flujos de integración continua (CI/CD). Los atacantes lograron ejecutar código arbitrario y exfiltrar variables de entorno cifradas utilizando únicamente Pull Requests (PR) creados desde bifurcaciones (*forks*) y cerrados casi de inmediato, sin necesidad de que ningún mantenedor aceptase o fusionase los cambios.

Las firmas de ciberseguridad SafeDep y StepSecurity reconstruyeron la primera oleada a partir de los registros públicos de GitHub. En este primer vector, la cuenta identificada como `massimotest2028` abrió 20 Pull Requests contra 11 repositorios en un lapso de 24 horas, cerrándolos en su mayoría en menos de un minuto. Cada solicitud simulaba ser una corrección rutinaria pero alteraba sutilmente comandos de compilación o instalación para obligar a los motores de automatización (como GitHub Actions, Vercel y Netlify) a ejecutar un *script* malicioso con acceso a los secretos del proyecto.

Este incidente guarda similitudes operativas con otros vectores en la cadena de suministro de desarrollo, como la [infección en la cadena de suministro de LiteLLM a través de hooks de Python](/blog/infeccion-cadena-suministro-litellm-hooks-python/), donde el código del atacante se ejecuta aprovechando la confianza implícita del entorno de construcción antes de cualquier verificación humana.

## Cadena de ejecución en GitHub Actions y plataformas de despliegue previa

El análisis técnico revela que la superficie de exposición varió según la arquitectura de automatización de cada proyecto. En el repositorio oficial de Gemini CLI, el vector de ataque explotó una cadena de flujos de trabajo (*chained workflows*). Un primer flujo de trabajo sin acceso a secretos desencadenó un segundo flujo, titulado `Testing: E2E (Chained)`, que descargó el código de la bifurcación del atacante y lo ejecutó en un entorno habilitado con la variable `GEMINI_API_KEY`.

```
[ Atacante (Fork no fusionado) ] 
              │
              ▼
[ Creación de Pull Request ] ──► (Cerrado en < 60 segundos)
              │
              ├──────► [ GitHub Actions: Workflow Encadenado ]
              │             │
              │             ▼
              │      [ Ejecución de Script Malicioso ] 
              │             │
              │             ▼
              │      [ Lectura de GEMINI_API_KEY / Env Vars ]
              │
              └──────► [ Previsualización Vercel / Netlify ]
                            │
                            ▼
                     [ Extracción de Tokens y Memoria ]
                            │
                            ▼
              [ Exfiltración Cifrada RSA via Webhook ]
```

El script capturó la clave API de 39 caracteres, la cifró en local utilizando una clave pública RSA propiedad del atacante y generó un artefacto público de 812 bytes listo para su descarga. En el caso del proyecto Genesis, el atacante sustituyó el motor de construcción de Python por uno personalizado durante el comando `pip install` dentro del flujo de trabajo `Nyx Plugin`. Esto permitió recolectar nombres de variables de entorno, longitud de tokens y el historial completo de *commits* de repositorios privados adyacentes, exfiltrando un paquete cifrado de 11,7 MB.

Paralelamente, análisis realizados por la firma OX Security confirmaron que las versiones más avanzadas de la carga útil intentaron extraer credenciales temporales de AWS directamente desde la memoria de los procesos de compilación y desde los endpoints de metadatos de la nube (*cloud metadata service*) en las previsualizaciones de Vercel y Netlify.

## Matriz de exposición y canales de exfiltración cifrada

El impacto exacto difirió drásticamente dependiendo del nivel de aislamiento y de las políticas de aprobación previas configuradas en cada plataforma. A continuación se resume el comportamiento de los entornos afectados durante las dos oleadas registradas:

| Proyecto / Plataforma | Vector de Ejecución | Datos Expuestos / Intentos | Estado de la Mitigación |
| :--- | :--- | :--- | :--- |
| **Gemini CLI (GitHub)** | Flujo encadenado (`workflow_run`) | Clave `GEMINI_API_KEY` grabada en log | Notificación de compromiso enviada |
| **Genesis (GitHub)** | Backend de `pip install` alterado | 11,7 MB de metadatos y repositorios | Confirmado segundo intento (`nespresso2020`) |
| **Nodejs.org (GitHub)** | Previsualización de documentación | 19 KB de variables públicas (sin secretos) | Entorno verificado y seguro según informe |
| **Supabase (Vercel)** | 5 PRs consecutivos en < 1 hora | Intento de lectura de variables en memoria | El flujo de aprobación llegó tras la ejecución |
| **svelte.dev (Vercel)** | Solicitud de previsualización | Ninguno (Bloqueado por Fork Protection) | Detenido antes de iniciar la compilación |

Una segunda oleada perpetrada por la cuenta `nespresso2020` repitió el procedimiento contra 11 proyectos, redirigiendo la salida cifrada a direcciones del servicio `webhook.site` en lugar de los canales de `ntfy.sh` utilizados inicialmente.

> ⚠️ **Advertencia de ciberseguridad:** Los atacantes cifraron todos los paquetes exfiltrados con sus propias claves RSA antes de subirlos como artefactos. Esto impide determinar desde el exterior qué credenciales específicas fueron leídas con éxito, por lo que toda variable expuesta durante el incidente debe ser tratada como comprometida.

## Protocolo de hardening inmediato para pipelines de integración continua

Este incidente pone de manifiesto que las restricciones por defecto impuestas a los eventos `pull_request_target` en GitHub no son suficientes si existen tareas de previsualización o flujos encadenados (`workflow_run`) que ejecuten código no verificado. Para mitigar este riesgo en entornos corporativos y de desarrollo, es necesario aplicar las siguientes medidas de hardening:

1. **Rotación inmediata de credenciales:** Cambiar de forma prioritaria cualquier API Key, token de despliegue en Vercel/Netlify, o rol de acceso a la nube (AWS/Azure) que haya estado presente en pipelines que procesaran Pull Requests de terceros desde repositorios públicos.
2. **Activación de protección de bifurcaciones en Vercel y Netlify:** Configurar la opción *Fork Protection* de forma estricta para exigir la aprobación manual de un miembro del equipo antes de iniciar cualquier despliegue de previsualización derivado de una contribución externa.
3. **Aislamiento estricto de flujos encadenados:** Evitar la práctica de descargar el código fuente de un *fork* sin verificar dentro de un flujo de trabajo que posea permisos de escritura o acceso a secretos corporativos.
4. **Principio de menor privilegio en tokens de CI:** Asignar permisos de lectura exclusivamente global (`permissions: read-all`) en la definición del flujo de trabajo y utilizar proveedores de identidad OIDC para la autenticación en la nube en lugar de claves de acceso estáticas.

Desde Solutech recomendamos auditar de forma periódica las políticas de acceso e identidades en los entornos de desarrollo de la empresa. La gestión de credenciales debe centralizarse en arquitecturas seguras con cifrado de conocimiento cero, limitando la visibilidad de los secretos únicamente a los procesos que realmente los requieran durante la producción.

> 💡 **Accede aquí:** [Guía de Hardening de MFA Obligatorio en Servidores SSH](/guias/implementar-mfa-obligatorio-servidor-ssh/) (*Protege los accesos administrativos de tu infraestructura contra el robo de credenciales*).

## Preguntas Frecuentes

### ¿Por qué se ejecutó código malicioso si nadie aceptó ni fusionó las Pull Requests?
Porque muchas herramientas de CI/CD (GitHub Actions, Vercel, Netlify) están configuradas para iniciar pruebas automáticas o generar entornos de previsualización en el mismo momento en que se abre una Pull Request, ejecutando los scripts de compilación incluidos en el propio cambio propuesto.

### ¿Cómo puedo comprobar si mis repositorios son vulnerables a este vector?
Debes revisar si tus flujos de trabajo utilizan activadores como `workflow_run` o `pull_request_target` combinados con instrucciones `checkout` que descarguen el código del autor del PR, o si tus plataformas de despliegue en la nube generan previsualizaciones automáticas sin requerir aprobación previa.

### ¿Qué diferencia existe entre un flujo pull_request tradicional y workflow_run?
El evento `pull_request` estándar se ejecuta en un entorno aislado sin acceso a los secretos del repositorio principal. En cambio, `workflow_run` se ejecuta en el contexto de la rama principal con acceso a los secretos del proyecto, lo que lo convierte en un objetivo crítico si procesa código proveniente de una bifurcación no confiable.

---