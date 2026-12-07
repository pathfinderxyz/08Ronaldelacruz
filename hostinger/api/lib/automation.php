<?php

function mail_settings(): array
{
    $base = config()['mail'] ?? [];
    try {
        $stmt = db()->query("SELECT * FROM settings WHERE id = 'site'");
        $row = $stmt ? $stmt->fetch() : false;
    } catch (Throwable $e) {
        $row = false;
    }
    if (!$row) {
        return $base;
    }
    foreach (['notify_email', 'smtp_host', 'smtp_port', 'smtp_user', 'smtp_pass', 'smtp_from', 'from_name', 'encryption'] as $key) {
        if (isset($row[$key]) && $row[$key] !== '') {
            $base[$key] = $row[$key];
        }
    }
    return $base;
}

function event_label(string $type): string
{
    $labels = [
        'b2b_contact' => 'Contacto de consultoría',
        'certification_unlock' => 'Desbloqueo de certificación',
        'micro_saas_report' => 'Reporte de herramienta',
        'newsletter' => 'Suscripción al newsletter',
        'test_event' => 'Correo de prueba',
        'lead_contact' => 'Nuevo lead',
    ];
    return $labels[$type] ?? $type;
}

function build_payload(string $eventType, array $lead, array $context, bool $notifyVisitor): array
{
    return [
        'event_id' => uuid(),
        'event_type' => $eventType,
        'timestamp' => now_iso(),
        'notify_visitor' => $notifyVisitor,
        'lead' => [
            'name' => $lead['name'] ?? '',
            'email' => $lead['email'] ?? '',
            'phone' => $lead['phone'] ?? null,
            'company' => $lead['company'] ?? null,
            'profile_tier' => $lead['profile_tier'] ?? null,
            'inquiry_type' => $lead['inquiry_type'] ?? null,
            'message' => $lead['message'] ?? null,
        ],
        'context' => [
            'source_url' => $context['source_url'] ?? null,
            'certification_slug' => $context['certification_slug'] ?? null,
            'tool_name' => $context['tool_name'] ?? null,
            'tool_inputs_and_results' => $context['tool_inputs_and_results'] ?? [],
            'assigned_bonus' => $context['assigned_bonus'] ?? null,
        ],
    ];
}

function h(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function detail_rows(array $pairs): string
{
    $html = '';
    foreach ($pairs as [$label, $value]) {
        if ($value === null || $value === '') {
            continue;
        }
        if (is_array($value)) {
            $value = json_encode($value, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        }
        $html .= '<tr><td style="padding:6px 12px 6px 0;color:#818181;vertical-align:top">' . h((string) $label)
            . '</td><td style="padding:6px 0;color:#1A1A1A">' . h((string) $value) . '</td></tr>';
    }
    return $html;
}

function admin_notice_html(array $payload): string
{
    $lead = $payload['lead'] ?? [];
    $ctx = $payload['context'] ?? [];
    $rows = detail_rows([
        ['Evento', event_label((string) ($payload['event_type'] ?? ''))],
        ['Nombre', $lead['name'] ?? ''],
        ['Correo', $lead['email'] ?? ''],
        ['Teléfono', $lead['phone'] ?? ''],
        ['Empresa', $lead['company'] ?? ''],
        ['Perfil', $lead['profile_tier'] ?? ''],
        ['Tipo de consulta', $lead['inquiry_type'] ?? ''],
        ['Mensaje', $lead['message'] ?? ''],
        ['Certificación', $ctx['certification_slug'] ?? ''],
        ['Herramienta', $ctx['tool_name'] ?? ''],
        ['Bonus', $ctx['assigned_bonus'] ?? ''],
        ['Origen', $ctx['source_url'] ?? ''],
        ['Resultado de la herramienta', $ctx['tool_inputs_and_results'] ?? null],
    ]);
    return '<table role="presentation" width="100%"><tr><td style="padding:24px;font-family:Arial,sans-serif">'
        . '<h2 style="color:#041411;margin:0 0 12px">Nuevo aviso del sitio</h2>'
        . '<table role="presentation">' . $rows . '</table>'
        . '<p style="font-size:12px;color:#888;margin-top:24px">Aviso automático de ronald-delacruz.pe. Este correo no pide contraseñas ni datos de tarjeta.</p>'
        . '</td></tr></table>';
}

function visitor_notice_html(array $lead, ?string $bonus): string
{
    $name = h((string) ($lead['name'] ?: 'hola'));
    $bonusHtml = $bonus
        ? '<p>Como agradecimiento, pronto recibirás: <strong>' . h($bonus) . '</strong>.</p>'
        : '';
    return '<table role="presentation" width="100%"><tr><td style="padding:24px;font-family:Arial,sans-serif;color:#1A1A1A">'
        . '<h2 style="color:#041411">¡Gracias, ' . $name . '!</h2>'
        . '<p>Hemos recibido tu solicitud correctamente. En breve nos pondremos en contacto contigo.</p>'
        . $bonusHtml
        . '<p><a href="https://ronald-delacruz.pe" style="color:#339966">Volver al sitio</a></p>'
        . '<p style="font-size:12px;color:#888;margin-top:24px">Enviado por Ronald De la Cruz · ronald-delacruz.pe · Nunca te pediremos tu contraseña ni datos de tarjeta por correo.</p>'
        . '</td></tr></table>';
}

function send_payload(array $payload): array
{
    $cfg = mail_settings();
    $notify = (string) ($cfg['notify_email'] ?? '');
    $results = [];
    $ok = true;
    $code = 0;
    if ($notify === '') {
        return ['ok' => false, 'code' => 0, 'response' => 'Falta el correo de aviso en la configuración'];
    }
    $admin = deliver_message(
        $cfg,
        $notify,
        event_label((string) $payload['event_type']) . ' · ' . (string) ($payload['lead']['name'] ?: $payload['lead']['email']),
        admin_notice_html($payload)
    );
    $results[] = 'aviso: ' . $admin['response'];
    $ok = $admin['ok'];
    $code = $admin['code'];
    $visitor = (string) ($payload['lead']['email'] ?? '');
    if (!empty($payload['notify_visitor']) && $visitor !== '') {
        $bonus = $payload['context']['assigned_bonus'] ?? null;
        $copy = deliver_message(
            $cfg,
            $visitor,
            'Hemos recibido tu solicitud · Ronald De la Cruz',
            visitor_notice_html($payload['lead'], is_string($bonus) ? $bonus : null)
        );
        $results[] = 'visitante: ' . $copy['response'];
        $ok = $ok && $copy['ok'];
        $code = $copy['ok'] ? $code : $copy['code'];
    }
    return ['ok' => $ok, 'code' => $code, 'response' => implode(' | ', $results)];
}

function dispatch_event(string $eventType, array $lead, array $context, bool $notifyVisitor): string
{
    $payload = build_payload($eventType, $lead, $context, $notifyVisitor);
    $id = uuid();
    $now = now_iso();
    $stmt = db()->prepare('INSERT INTO automation_logs (id, event_id, event_type, payload, status, http_code, response, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
    $stmt->execute([$id, $payload['event_id'], $eventType, json_encode($payload, JSON_UNESCAPED_UNICODE), 'pending', null, null, $now, $now]);
    $result = send_payload($payload);
    $upd = db()->prepare('UPDATE automation_logs SET status = ?, http_code = ?, response = ?, updated_at = ? WHERE id = ?');
    $upd->execute([$result['ok'] ? 'delivered' : 'failed', $result['code'], mb_substr($result['response'], 0, 1000), now_iso(), $id]);
    return $id;
}

function retry_automation(string $id): bool
{
    $stmt = db()->prepare('SELECT payload FROM automation_logs WHERE id = ?');
    $stmt->execute([$id]);
    $row = $stmt->fetch();
    if (!$row) {
        return false;
    }
    $payload = json_decode($row['payload'], true);
    if (!is_array($payload)) {
        return false;
    }
    $result = send_payload($payload);
    $upd = db()->prepare('UPDATE automation_logs SET status = ?, http_code = ?, response = ?, updated_at = ? WHERE id = ?');
    $upd->execute([$result['ok'] ? 'delivered' : 'failed', $result['code'], mb_substr($result['response'], 0, 1000), now_iso(), $id]);
    return true;
}
