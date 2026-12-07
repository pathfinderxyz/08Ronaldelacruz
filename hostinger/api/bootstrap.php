<?php

if (!function_exists('mb_substr')) {
    function mb_substr(string $string, int $start, ?int $length = null): string
    {
        return $length === null ? substr($string, $start) : substr($string, $start, $length);
    }
}

class HttpError extends RuntimeException
{
    public function __construct(string $message, int $status = 400)
    {
        parent::__construct($message, $status);
    }
}

function fail(int $status, string $detail): void
{
    throw new HttpError($detail, $status);
}

function config(): array
{
    static $cfg = null;
    if ($cfg !== null) {
        return $cfg;
    }
    $file = __DIR__ . '/config.php';
    if (!is_file($file)) {
        throw new RuntimeException('Falta api/config.php. Copia config.sample.php a config.php y completa MySQL, la clave del admin y el correo.');
    }
    $loaded = require $file;
    if (!is_array($loaded)) {
        throw new RuntimeException('config.php debe devolver un array.');
    }
    $cfg = $loaded;
    return $cfg;
}

function db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }
    $c = config()['db'];
    $dsn = sprintf('mysql:host=%s;dbname=%s;charset=%s', $c['host'], $c['name'], $c['charset'] ?? 'utf8mb4');
    $pdo = new PDO($dsn, $c['user'], $c['pass'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
    return $pdo;
}

function content(): array
{
    static $data = null;
    if ($data !== null) {
        return $data;
    }
    $raw = file_get_contents(__DIR__ . '/data/content.json');
    $data = json_decode($raw ?: '', true);
    if (!is_array($data)) {
        throw new RuntimeException('api/data/content.json no es válido.');
    }
    return $data;
}

function send_cors(): void
{
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin !== '') {
        header('Access-Control-Allow-Origin: ' . $origin);
        header('Vary: Origin');
        header('Access-Control-Allow-Credentials: true');
        header('Access-Control-Allow-Headers: Authorization, Content-Type');
        header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    }
}

function json_out($data, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function text_out(string $body, string $type, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: ' . $type);
    echo $body;
    exit;
}

function body(): array
{
    static $parsed = null;
    if ($parsed !== null) {
        return $parsed;
    }
    $raw = file_get_contents('php://input') ?: '';
    $data = json_decode($raw, true);
    $parsed = is_array($data) ? $data : [];
    return $parsed;
}

function request_path(): string
{
    $uri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
    if (str_starts_with($uri, '/api')) {
        $uri = substr($uri, 4);
        if ($uri === '') {
            $uri = '/';
        }
    }
    if ($uri !== '/' && str_ends_with($uri, '/')) {
        $uri = rtrim($uri, '/');
    }
    return $uri;
}

function uuid(): string
{
    $bytes = random_bytes(16);
    $bytes[6] = chr((ord($bytes[6]) & 0x0f) | 0x40);
    $bytes[8] = chr((ord($bytes[8]) & 0x3f) | 0x80);
    return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($bytes), 4));
}

function now_iso(): string
{
    return gmdate('c');
}

function b64url_encode(string $raw): string
{
    return rtrim(strtr(base64_encode($raw), '+/', '-_'), '=');
}

function b64url_decode(string $raw): string
{
    $pad = strlen($raw) % 4;
    if ($pad) {
        $raw .= str_repeat('=', 4 - $pad);
    }
    $out = base64_decode(strtr($raw, '-_', '+/'), true);
    return $raw === '' || $out === false ? '' : $out;
}

function jwt_encode(array $payload): string
{
    $secret = (string) (config()['jwt_secret'] ?? '');
    if ($secret === '' || $secret === 'CAMBIA-ESTA-CADENA-LARGA-Y-ALEATORIA') {
        fail(500, 'Configura jwt_secret en api/config.php');
    }
    $header = b64url_encode(json_encode(['typ' => 'JWT', 'alg' => 'HS256']));
    $body = b64url_encode(json_encode($payload));
    $sig = b64url_encode(hash_hmac('sha256', $header . '.' . $body, $secret, true));
    return $header . '.' . $body . '.' . $sig;
}

function jwt_decode(string $token): array
{
    $parts = explode('.', $token);
    if (count($parts) !== 3) {
        throw new RuntimeException('token');
    }
    [$header, $body, $sig] = $parts;
    $secret = (string) (config()['jwt_secret'] ?? '');
    $expect = b64url_encode(hash_hmac('sha256', $header . '.' . $body, $secret, true));
    if (!hash_equals($expect, $sig)) {
        throw new RuntimeException('firma');
    }
    $payload = json_decode(b64url_decode($body), true);
    if (!is_array($payload) || (int) ($payload['exp'] ?? 0) < time()) {
        throw new RuntimeException('expirado');
    }
    return $payload;
}

function bearer_token(): string
{
    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? ($_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '');
    if (!preg_match('/Bearer\s+(\S+)/i', $header, $m)) {
        fail(401, 'No autenticado');
    }
    return $m[1];
}

function current_user(): array
{
    try {
        $payload = jwt_decode(bearer_token());
    } catch (HttpError $e) {
        throw $e;
    } catch (Throwable $e) {
        fail(401, 'Token inválido o expirado');
    }
    $stmt = db()->prepare('SELECT id, email, name, role FROM users WHERE id = ?');
    $stmt->execute([$payload['sub'] ?? '']);
    $user = $stmt->fetch();
    if (!$user) {
        fail(401, 'Usuario no encontrado');
    }
    return $user;
}

function require_admin(): array
{
    $user = current_user();
    if (($user['role'] ?? '') !== 'admin') {
        fail(403, 'Se requiere acceso de administrador');
    }
    return $user;
}

function require_email(array $input, string $key = 'email'): string
{
    $email = strtolower(trim((string) ($input[$key] ?? '')));
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        fail(422, 'Correo inválido');
    }
    return $email;
}

function json_field($value): ?string
{
    if ($value === null || $value === '') {
        return null;
    }
    if (is_string($value)) {
        return $value;
    }
    return json_encode($value, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
}

function decode_json_fields(array $row, array $fields): array
{
    foreach ($fields as $field) {
        if (!array_key_exists($field, $row) || !is_string($row[$field]) || $row[$field] === '') {
            continue;
        }
        $decoded = json_decode($row[$field], true);
        if ($decoded !== null) {
            $row[$field] = $decoded;
        }
    }
    return $row;
}

function like_param(string $value): string
{
    $escaped = str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $value);
    return '%' . $escaped . '%';
}

function run_schema(PDO $pdo): void
{
    $sql = file_get_contents(__DIR__ . '/schema.sql');
    $sql = preg_replace('/--.*$/m', '', $sql ?? '') ?? '';
    foreach (array_filter(array_map('trim', explode(';', $sql))) as $statement) {
        $pdo->exec($statement);
    }
}
