<?php

function clean_header(string $value): string
{
    return trim(str_replace(["\r", "\n"], '', $value));
}

function mail_document(array $cfg, string $to, string $subject, string $html): string
{
    $fromEmail = clean_header((string) ($cfg['smtp_from'] ?: $cfg['smtp_user']));
    $to = clean_header($to);
    $name = clean_header((string) ($cfg['from_name'] ?? 'Ronald De la Cruz'));
    $encodedName = '=?UTF-8?B?' . base64_encode($name) . '?=';
    $encodedSubject = '=?UTF-8?B?' . base64_encode($subject) . '?=';
    $headers = [
        "From: {$encodedName} <{$fromEmail}>",
        "To: <{$to}>",
        "Subject: {$encodedSubject}",
        'MIME-Version: 1.0',
        'Content-Type: text/html; charset=UTF-8',
        'Content-Transfer-Encoding: base64',
        'Date: ' . gmdate('D, d M Y H:i:s') . ' +0000',
    ];
    $raw = implode("\r\n", $headers) . "\r\n\r\n" . chunk_split(base64_encode($html));
    return preg_replace('/^\./m', '..', $raw) ?? $raw;
}

function smtp_read($fp): string
{
    $resp = '';
    while (($line = fgets($fp, 1024)) !== false) {
        $resp .= $line;
        if (isset($line[3]) && $line[3] === ' ') {
            break;
        }
    }
    return $resp;
}

function smtp_expect($fp, int $code): string
{
    $resp = smtp_read($fp);
    if ((int) substr($resp, 0, 3) !== $code) {
        $msg = trim($resp);
        throw new RuntimeException($msg !== '' ? $msg : 'Sin respuesta del servidor SMTP');
    }
    return $resp;
}

function smtp_cmd($fp, string $cmd, int $code): string
{
    fwrite($fp, $cmd . "\r\n");
    return smtp_expect($fp, $code);
}

function smtp_send(array $cfg, string $to, string $subject, string $html): array
{
    $host = (string) $cfg['smtp_host'];
    $port = (int) ($cfg['smtp_port'] ?: 465);
    $encryption = strtolower((string) ($cfg['encryption'] ?? 'ssl'));
    $secure = $encryption === 'ssl' || $port === 465;
    $remote = ($secure ? 'ssl://' : 'tcp://') . $host . ':' . $port;
    $context = stream_context_create([
        'ssl' => [
            'verify_peer' => true,
            'verify_peer_name' => true,
            'allow_self_signed' => false,
        ],
    ]);
    $errno = 0;
    $errstr = '';
    $fp = @stream_socket_client($remote, $errno, $errstr, 15, STREAM_CLIENT_CONNECT, $context);
    if (!$fp) {
        return ['ok' => false, 'code' => 0, 'response' => 'SMTP: ' . $errstr . ' (' . $errno . ')'];
    }
    stream_set_timeout($fp, 15);
    try {
        smtp_expect($fp, 220);
        smtp_cmd($fp, 'EHLO ronald-delacruz.pe', 250);
        if ($encryption === 'tls' || $port === 587) {
            smtp_cmd($fp, 'STARTTLS', 220);
            $crypto = STREAM_CRYPTO_METHOD_TLS_CLIENT;
            if (defined('STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT')) {
                $crypto |= STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT;
            }
            if (!stream_socket_enable_crypto($fp, true, $crypto)) {
                throw new RuntimeException('No se pudo iniciar TLS');
            }
            smtp_cmd($fp, 'EHLO ronald-delacruz.pe', 250);
        }
        smtp_cmd($fp, 'AUTH LOGIN', 334);
        smtp_cmd($fp, base64_encode((string) $cfg['smtp_user']), 334);
        smtp_cmd($fp, base64_encode((string) $cfg['smtp_pass']), 235);
        $from = clean_header((string) ($cfg['smtp_from'] ?: $cfg['smtp_user']));
        smtp_cmd($fp, 'MAIL FROM:<' . $from . '>', 250);
        smtp_cmd($fp, 'RCPT TO:<' . clean_header($to) . '>', 250);
        smtp_cmd($fp, 'DATA', 354);
        fwrite($fp, mail_document($cfg, $to, $subject, $html) . "\r\n.\r\n");
        $resp = smtp_expect($fp, 250);
        @fwrite($fp, "QUIT\r\n");
        fclose($fp);
        return ['ok' => true, 'code' => 250, 'response' => trim($resp)];
    } catch (Throwable $e) {
        fclose($fp);
        return ['ok' => false, 'code' => 0, 'response' => $e->getMessage()];
    }
}

function php_mail_send(array $cfg, string $to, string $subject, string $html): array
{
    $fromEmail = clean_header((string) ($cfg['smtp_from'] ?: $cfg['notify_email']));
    $name = clean_header((string) ($cfg['from_name'] ?? 'Ronald De la Cruz'));
    $encodedName = '=?UTF-8?B?' . base64_encode($name) . '?=';
    $encodedSubject = '=?UTF-8?B?' . base64_encode($subject) . '?=';
    $headers = "MIME-Version: 1.0\r\nContent-Type: text/html; charset=UTF-8\r\nFrom: {$encodedName} <{$fromEmail}>\r\n";
    $ok = @mail(clean_header($to), $encodedSubject, $html, $headers);
    if ($ok) {
        return ['ok' => true, 'code' => 250, 'response' => 'Enviado con mail() del hosting'];
    }
    return ['ok' => false, 'code' => 0, 'response' => 'SMTP sin configurar y mail() falló'];
}

function deliver_message(array $cfg, string $to, string $subject, string $html): array
{
    if (!filter_var($to, FILTER_VALIDATE_EMAIL)) {
        return ['ok' => false, 'code' => 0, 'response' => 'Destinatario inválido'];
    }
    $hasSmtp = ($cfg['smtp_host'] ?? '') !== '' && ($cfg['smtp_user'] ?? '') !== '' && ($cfg['smtp_pass'] ?? '') !== '';
    if ($hasSmtp) {
        return smtp_send($cfg, $to, $subject, $html);
    }
    return php_mail_send($cfg, $to, $subject, $html);
}
