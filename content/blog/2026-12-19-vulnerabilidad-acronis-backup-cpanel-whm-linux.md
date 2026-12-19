---
title: "Alerta en Acronis para cPanel: falla crítica de control root"
date: "2026-12-19T14:51:27+02:00"
slug: "vulnerabilidad-acronis-backup-cpanel-whm-linux"
description: "CISA confirma la explotación activa de fallos críticos en el plugin de Acronis para cPanel y WHM. Revisa los riesgos y el plan de mitigación técnica."
categories: ["Vulnerabilidades", "Ciberseguridad"]
keywords: ["vulnerabilidad Acronis cPanel", "CVE-2026-152070", "seguridad servidor Linux WHM", "ciberseguridad Pyme"]
business_impact: "Exposición a la toma de control absoluto del servidor web y de los datos de respaldo corporativos por usuarios locales no autorizados."
image: "images/news-vulnerabilidad-acronis-backup-cpanel-whm-linux.jpg"
draft: false
source_url: "https://thehackernews.com/2026/12/hackers-exploit-two-acronis-backup.html"
---
## CISA confirma la explotación activa de múltiples fallos en cPanel y WHM

La Agencia de Seguridad de Infraestructura y Ciberseguridad de EE. UU. (CISA) ha incorporado dos vulnerabilidades de alta gravedad presentes en el plugin de Acronis Backup para cPanel y WebHost Manager (WHM) a su catálogo de Vulnerabilidades Explotadas Conocidas (KEV). La medida responde a evidencias confirmadas de ataques activos en entornos reales de producción.

Los fallos afectan a instalaciones del módulo de copias de seguridad de Acronis sobre servidores Linux anteriores al despliegue `1.9.3.1039`. La rápida inclusión en la lista de amenazas prioritarias se produce tras los avisos del Centro Canadiense de Ciberseguridad, alertando de que los vectores de ataque ya están siendo aprovechados por actores maliciosos.

Con este anuncio, ascienden a cuatro las vulnerabilidades en este mismo componente integradas en el catálogo KEV desde septiembre de 2026, lo que evidencia un interés sistemático por parte de los ciberdelincuentes hacia los módulos de soporte en entornos de alojamiento web.

## Vectores de ataque: inyección de comandos y elevación de privilegios root

Las vulnerabilidades identificadas de forma inicial (CVE-2026-152070 y CVE-2026-152079) presentan una puntuación CVSSv3 de 8.8 sobre 10. Ambas permiten a un atacante con acceso local limitado elevar sus privilegios dentro de la máquina hasta obtener control total como usuario administrador (`root`).

El primer vector (CVE-2026-152070) radica en una autorización deficiente dentro del componente encargado de la recolección de registros del sistema (`system log collection`). El segundo (CVE-2026-152079) corresponde a una inyección de comandos en el sistema operativo, permitiendo la ejecución ilícita de instrucciones del sistema.

```text
+-----------------------------------------------------------------------+
| Usuario local con bajos privilegios (ej. cuenta cPanel vulnerada)     |
+-----------------------------------------------------------------------+
                                   |
                                   v  [Explotación CVE-2026-152079 / Inyección]
+-----------------------------------------------------------------------+
| Componente de recolección de logs en Plugin Acronis Backup            |
+-----------------------------------------------------------------------+
                                   |
                                   v  [Falta de autorización / Ejecución]
+-----------------------------------------------------------------------+
| Escalada de privilegios a nivel ROOT en el servidor Linux (WHM)       |
+-----------------------------------------------------------------------+
```

A estos fallos se suman tres vulnerabilidades adicionales corregidas de forma simultánea por el fabricante: CVE-2026-155513 (CVSS 8.8), CVE-2026-152080 (CVSS 8.8) y la fuga de información local CVE-2026-155514 (CVSS 3.3), asociada a una condición de carrera de tipo TOCTOU (*Time-of-Check to Time-of-Use*).

> ⚠️ **Advertencia técnica:** La combinación de fallos en componentes de copia de seguridad con [vulnerabilidades críticas en motores web como PHP2Shell](/blog/vulnerabilidad-critica-php-php2shell-rce-impacto-pymes/) permite a los atacantes convertir una brecha menor de un usuario secundario en una toma de control absoluta de la máquina.

## El riesgo latente para las Pymes con infraestructura hosting dedicada

Para una Pyme que administra su sitio web, tienda online o portales de clientes en servidores dedicados o VPS con cPanel/WHM, este tipo de vulnerabilidad representa una amenaza crítica. Un atacante no necesita credenciales de administración directa de inicio; basta con comprometer una cuenta de hosting alojada en la máquina mediante un formulario web mal protegido o una contraseña débil.

Una vez dentro de ese entorno limitado, el atacante ejecuta la vulnerabilidad del plugin de respaldo para saltar las barreras de aislamiento (*chroot* o contenedores del usuario) y adquirir permisos de superusuario en todo el servidor.

El impacto inmediato incluye:
- Alteración o filtración masiva de bases de datos de clientes e información confidencial.
- Sabotaje o borrado directo de los archivos de copia de seguridad gestionados por el módulo.
- Interrupción prolongada del servicio de correo electrónico y de las páginas corporativas alojadas.

## Plan de acción e instrucciones de actualización a la versión 1.9.3 HF6

La remediación de estas vulnerabilidades exige la actualización inmediata del plugin a la versión `1.9.3 HF6` (build `1.9.3.1040`). No obstante, el proceso requiere respetar un orden específico de dependencias para evitar la inestabilidad de los servicios.

Antes de aplicar la actualización del plugin en el servidor cPanel/WHM, es imprescindible verificar y actualizar el agente de protección base y la consola central:

1. Actualizar el agente de protección de Acronis Cyber Cloud a la versión `C26.11`.
2. Aplicar el parche `1.9.3 HF6` en la infraestructura Linux.
3. Para aquellas instalaciones que hayan actualizado previamente a la rama `1.9.4`, el fabricante recomienda desescalar temporalmente a la versión `1.9.3` para aplicar el Hotfix correspondiente de forma segura.

Si gestionas la actualización mediante línea de comandos en tu servidor cPanel/WHM, puedes verificar la versión activa del plugin ejecutando el comando de comprobación interna del gestor de paquetes:

```bash
# Comprobación de versión instalada del plugin de Acronis en cPanel/WHM
rpm -qa | grep -i acronis-backup-cpanel
```

En caso de mostrar una compilación inferior a `1.9.3.1040`, debe forzarse el proceso de actualización desde la interfaz de administración del servidor o actualizar los repositorios oficiales.

> 💡 **Accede aquí:** [Guía de Hardening SSH con MFA Obligatorio](/guias/implementar-mfa-obligatorio-servidor-ssh/) (*Blindar el acceso administrativo a tus servidores Linux frena el impacto de las escaladas de privilegios*).

## Estrategias preventivas frente a vulnerabilidades en herramientas de gestión

Las herramientas de administración y copia de seguridad se han convertido en un objetivo prioritario para los grupos de ciberdelincuencia debido a los elevados privilegios con los que operan en el sistema operativo. Mantener una política de parches reactiva suele ser insuficiente si no se combina con un aislamiento estricto de las funciones de gestión.

En Solutech acompañamos a las empresas en la implantación de un modelo de gestión informática continua (MSP), donde el mantenimiento de la infraestructura, las copias de seguridad inmutables y la revisión constante de parches se realizan de forma coordinada dentro de la jornada laboral de la Pyme. Este enfoque preventivo reduce los tiempos de exposición ante vulnerabilidades publicadas de forma repentina sin poner en riesgo la continuidad de las operaciones.

## Preguntas frecuentes

### ¿Cómo sé si mi servidor cPanel está afectado por estas vulnerabilidades?
Si tu servidor Linux utiliza cPanel/WHM con el plugin de Acronis Backup en una versión anterior a la compilación 1.9.3.1040 (HF6), el sistema se encuentra expuesto a la elevación local de privilegios.

### ¿Puedo parchear el plugin directamente desde el panel gráfico de cPanel?
Sí, la actualización puede realizarse desde el módulo de gestión de plugins de WHM, asegurándote previamente de que el agente de protección base de Acronis esté actualizado a la versión C26.11.

### ¿Un ataque remoto puede explotar directamente esta falla sin credenciales?
Estas vulnerabilidades requieren ejecución local. Sin embargo, un atacante puede aprovechar cualquier fallo en una aplicación web del servidor para ganar acceso inicial y luego ejecutar la escalada a root mediante Acronis.

---