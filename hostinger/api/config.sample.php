<?php
/**
 * Copia este archivo como config.php (en la misma carpeta) y completa los datos
 * de la base MySQL que crees en hPanel → Bases de datos MySQL.
 * No subas config.php a un repositorio público.
 */
return [
    'db' => [
        'host' => 'localhost',
        'name' => 'NOMBRE_DE_LA_BASE',
        'user' => 'USUARIO_DE_LA_BASE',
        'pass' => 'CLAVE_DE_LA_BASE',
        'charset' => 'utf8mb4',
    ],
    'admin' => [
        'email' => 'hola@ronald-delacruz.pe',
        'password' => 'CAMBIAR-ESTA-CLAVE',
        'name' => 'Ronald De la Cruz',
    ],
    'jwt_secret' => 'CAMBIA-ESTA-CADENA-LARGA-Y-ALEATORIA',
    'public_site_url' => 'https://ronald-delacruz.pe',
    'mail' => [
        // Correo que recibe cada lead. Créalo en hPanel → Correos.
        'notify_email' => 'hola@ronald-delacruz.pe',
        'smtp_host' => 'smtp.hostinger.com',
        'smtp_port' => 465,
        'smtp_user' => 'hola@ronald-delacruz.pe',
        'smtp_pass' => '',
        'smtp_from' => 'hola@ronald-delacruz.pe',
        'from_name' => 'Ronald De la Cruz',
        // ssl = puerto 465. tls = puerto 587.
        'encryption' => 'ssl',
    ],
];
