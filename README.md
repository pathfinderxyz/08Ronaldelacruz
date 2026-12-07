# Ronald De la Cruz — sitio para Hostinger

Sitio público (consultoría, certificaciones, blog, videos y herramientas) más panel de administración. La versión que se sube al hosting es **PHP 8 + MySQL**: es lo que Hostinger ejecuta en el plan compartido. El frontend sigue siendo React y se publica ya compilado.

Cada lead se guarda en MySQL y el propio sitio manda dos correos por SMTP (aviso a Ronald y confirmación a quien escribió). No hace falta n8n ni otro servicio externo.

La carpeta `backend/` es el servidor Python anterior. No se usa en Hostinger.

## Subir a Hostinger

1. En hPanel crea una base **MySQL** y un buzón de correo del dominio (por ejemplo `hola@tudominio.com`).
2. Copia `hostinger/api/config.sample.php` a `hostinger/api/config.php` y completa base de datos, clave de admin (mínimo 8 caracteres), `jwt_secret` y el correo SMTP (`smtp.hostinger.com`, puerto 465, SSL).
3. En la raíz del repo ejecuta `powershell -File scripts\empaquetar-hostinger.ps1`. Genera el React y lo copia dentro de `hostinger/`.
4. En hPanel elige **PHP 8.1 o superior**.
5. Sube **el contenido** de `hostinger/` a `public_html` (deben quedar `index.html`, `.htaccess` y la carpeta `api/` en la raíz del dominio).
6. Abre `https://tudominio.com/api/install.php` una vez. Crea las tablas, el admin y el contenido inicial.
7. Entra en `/login`. En el panel, pestaña Configuración, guarda el correo y pulsa **Enviar correo de prueba**.
8. Borra `api/install.php` desde el administrador de archivos.

Si el WordPress actual sigue en línea, en Contenido puedes pulsar **Traer contenido de WordPress** para copiar artículos, videos y preguntas frecuentes.

## Probar en local

Hace falta PHP 8.1+ y MySQL. Con `config.php` listo e `install.php` ya ejecutado:

```
php -S 127.0.0.1:8080 -t hostinger hostinger/router.php
```

En otra terminal, dentro de `frontend`: `yarn start`. El sitio de desarrollo llama a `/api` en ese PHP.
