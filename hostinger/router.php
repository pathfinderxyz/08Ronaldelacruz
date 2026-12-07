<?php
/**
 * Router del servidor embebido de PHP, solo para desarrollo local:
 * php -S 127.0.0.1:8080 router.php
 * (ejecutado dentro de esta carpeta)
 */
$uri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$file = __DIR__ . str_replace('/', DIRECTORY_SEPARATOR, $uri);
if ($uri !== '/' && is_file($file)) {
    return false;
}
if (preg_match('#^/(api(?:/|$)|sitemap\.xml$|robots\.txt$|llms\.txt$|llms-full\.txt$)#', $uri)) {
    require __DIR__ . '/api/index.php';
    return true;
}
$index = __DIR__ . '/index.html';
if (is_file($index)) {
    header('Content-Type: text/html; charset=utf-8');
    readfile($index);
    return true;
}
http_response_code(404);
header('Content-Type: text/plain; charset=utf-8');
echo "Falta el frontend. Desde la raíz del repo ejecuta scripts\\empaquetar-hostinger.ps1\n";
return true;
