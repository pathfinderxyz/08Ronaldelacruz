<?php

require __DIR__ . '/bootstrap.php';

header('Content-Type: text/html; charset=utf-8');
$lock = __DIR__ . '/data/.installed';

function page(string $title, string $body): void
{
    echo '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'
        . htmlspecialchars($title) . '</title></head><body style="font-family:Arial,sans-serif;max-width:640px;margin:48px auto;padding:0 20px;color:#041411"><h1>'
        . htmlspecialchars($title) . '</h1>' . $body . '</body></html>';
}

if (is_file($lock)) {
    http_response_code(200);
    page('Sitio ya instalado', '<p>La base ya tiene el contenido inicial. Entra por <a href="/login">/login</a>.</p><p>Si necesitas reinstalar, borra el archivo <code>api/data/.installed</code> por el administrador de archivos y vuelve a abrir esta página. Cuando termines, elimina <code>api/install.php</code>.</p>');
    exit;
}

try {
    run_schema(db());
    require __DIR__ . '/lib/seed.php';
    seed_content(db());
    file_put_contents($lock, now_iso());
    page('Instalación lista', '<p>La base de datos, el usuario admin y el contenido inicial ya están creados.</p><p>Entra en <a href="/login">/login</a> con el correo y la clave de <code>api/config.php</code>.</p><p>Después borra <code>api/install.php</code> desde el administrador de archivos de Hostinger.</p>');
} catch (Throwable $error) {
    http_response_code(500);
    page('No se pudo instalar', '<p>Revisa los datos de MySQL en <code>api/config.php</code> y que la base exista en hPanel.</p><pre style="white-space:pre-wrap;background:#F8F9FA;padding:16px;border-radius:12px">' . htmlspecialchars($error->getMessage()) . '</pre>');
}
