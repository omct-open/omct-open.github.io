# Datos de apoyo · Nota Técnica OMCT n.º 01

Material de apoyo para la reproducibilidad de la nota «¿Qué se enseña bajo el nombre de Ciencias de la Tierra y Geociencias? Inventario de los programas en México» (Fernández González, 2026). Nota: https://omct-open.github.io/nt-01.html

Estos archivos no son un producto independiente del OMCT ni tienen DOI propio. Para citarlos, cita la nota. Estos datos acompañan a la versión 1.1 de la nota.

## Archivos

| Archivo | Contenido |
|---|---|
| [`nt01_planes_codificacion.csv`](nt01_planes_codificacion.csv) | Tabla 1: un renglón por plan de estudios (18), con los programas que agrupa, el enlace y la fecha de consulta de cada documento, la codificación por esfera (1 = representada; 0 = no identificada) y la matrícula asociada |
| [`nt01_programas_anuies.csv`](nt01_programas_anuies.csv) | Tabla 2: los 28 programas con «Tierra» o «Geociencia» en el nombre según la ANUIES, con su matrícula, el plan al que corresponden y, si no se codificaron, el motivo |
| [`diccionario.csv`](diccionario.csv) | Descripción, tipo y valores de cada variable |

Formato: CSV, UTF-8, separador coma. Los dos archivos se unen por `plan_id`.

## Cómo reproducir los totales de la Tabla 1

- **Casos con la esfera:** suma de cada columna de esfera en `nt01_planes_codificacion.csv` (18, 12, 15, 1, 11, 10).
- **Estudiantes en planes con la esfera:** suma de `matricula_anuies` de los planes donde la esfera vale 1 (2,132; 1,535; 1,593; 10; 999; 989).
- **Total de la ANUIES:** suma de `matricula_total` en `nt01_programas_anuies.csv` (2,240). Los cinco programas no codificados suman 108.

## Cómo repetir la consulta en la ANUIES

1. Entra a https://anuario.anuies.mx/ (Anuario Estadístico de Educación Superior).
2. Elige el ciclo 2025-2026, con desagregación por entidad federativa, institución, nivel y nombre del programa.
3. Busca en el nombre del programa «Tierra» y «Geociencia».
4. Consulta original: 23 de noviembre de 2026. El anuario se actualiza, así que una consulta posterior puede dar cifras distintas.

## Licencia

- **Inventario, enlaces, fechas y codificación por esfera:** CC BY 4.0, Observatorio Mexicano de Ciencias de la Tierra.
- **Matrícula (`matricula_total`, `matricula_por_sede`, `matricula_anuies`):** cifras citadas del Anuario Estadístico de Educación Superior de la ANUIES, ciclo 2025-2026. Conservan los derechos de su titular (© ANUIES) y no se ofrecen bajo CC BY 4.0. Este repositorio no incluye el extracto descargado del anuario.
- **Documentos curriculares:** solo se enlazan; pertenecen a cada institución.

## Cómo citar

Fernández González, K. (2026). *¿Qué se enseña bajo el nombre de Ciencias de la Tierra y Geociencias? Inventario de los programas en México* (Nota Técnica OMCT n.º 01) [Nota técnica]. Observatorio Mexicano de Ciencias de la Tierra. https://doi.org/10.5281/zenodo.24797971

Este DOI reúne todas las versiones de la nota y lleva siempre a la más reciente.

Fuente de la matrícula: Asociación Nacional de Universidades e Instituciones de Educación Superior. (s. f.). *Anuario Estadístico de la Población Escolar en Educación Superior, ciclo 2025-2026* [Base de datos]. Recuperado el 23 de noviembre de 2026, de https://anuario.anuies.mx/

## Pendiente para la siguiente versión

- Copias archivadas (Wayback Machine) de cada documento consultado.
- Verificación de la Tabla 1 por una segunda persona.

Versión de los datos: 1.0 · 10 de diciembre de 2026 · Contacto: omct.contacto@gmail.com
