<?php

function article_row(array $row, bool $withHtml = false): array
{
    if (!$withHtml) {
        unset($row['content_html']);
    }
    return decode_json_fields($row, ['tags']);
}

function faq_row(array $row): array
{
    return [
        'id' => $row['id'],
        'category' => $row['category'],
        'question' => $row['question'],
        'answer' => $row['answer'],
        'order' => (int) $row['sort_order'],
    ];
}

function lead_row(array $row): array
{
    return decode_json_fields($row, ['tool_inputs_and_results']);
}

function save_lead(array $input, string $event, ?string $certSlug = null, ?string $bonus = null): array
{
    $lead = [
        'id' => uuid(),
        'name' => trim((string) ($input['name'] ?? '')),
        'email' => require_email($input),
        'phone' => $input['phone'] ?? null,
        'company' => $input['company'] ?? null,
        'cargo' => $input['cargo'] ?? null,
        'profile_tier' => $input['profile_tier'] ?? null,
        'inquiry_type' => $input['inquiry_type'] ?? null,
        'message' => $input['message'] ?? null,
        'event_type' => $event,
        'source_url' => $input['source_url'] ?? null,
        'certification_slug' => $certSlug ?: ($input['certification_slug'] ?? null),
        'tool_name' => $input['tool_name'] ?? null,
        'tool_inputs_and_results' => json_field($input['tool_inputs_and_results'] ?? null),
        'assigned_bonus' => $bonus,
        'created_at' => now_iso(),
    ];
    $stmt = db()->prepare('INSERT INTO leads (id, name, email, phone, company, cargo, profile_tier, inquiry_type, message, event_type, source_url, certification_slug, tool_name, tool_inputs_and_results, assigned_bonus, created_at) VALUES (:id, :name, :email, :phone, :company, :cargo, :profile_tier, :inquiry_type, :message, :event_type, :source_url, :certification_slug, :tool_name, :tool_inputs_and_results, :assigned_bonus, :created_at)');
    $params = [];
    foreach ($lead as $key => $value) {
        $params[':' . $key] = $value;
    }
    $stmt->execute($params);
    return lead_row($lead);
}

function require_name(array $input): void
{
    if (trim((string) ($input['name'] ?? '')) === '') {
        fail(422, 'El nombre es obligatorio');
    }
}

function h_root(): void
{
    json_out(['message' => 'Ronald De la Cruz API', 'status' => 'ok']);
}

function h_login(): void
{
    $input = body();
    $email = require_email($input);
    $stmt = db()->prepare('SELECT * FROM users WHERE email = ?');
    $stmt->execute([$email]);
    $user = $stmt->fetch();
    if (!$user || !password_verify((string) ($input['password'] ?? ''), (string) $user['password_hash'])) {
        fail(401, 'Credenciales incorrectas');
    }
    $token = jwt_encode([
        'sub' => $user['id'],
        'email' => $user['email'],
        'role' => $user['role'],
        'type' => 'access',
        'exp' => time() + 7 * 86400,
    ]);
    json_out([
        'access_token' => $token,
        'user' => [
            'id' => $user['id'],
            'email' => $user['email'],
            'name' => $user['name'],
            'role' => $user['role'],
        ],
    ]);
}

function h_me(): void
{
    json_out(current_user());
}

function h_config(): void
{
    $c = content();
    json_out([
        'site' => $c['site'],
        'stats' => $c['site']['stats'],
        'specializations' => $c['specializations'],
        'pillars' => $c['pillars'],
        'profiles' => $c['profiles'],
        'tools' => $c['tools'],
        'bonuses' => $c['bonuses'],
        'video_categories' => $c['video_categories'],
    ]);
}

function h_articles(): void
{
    $sql = 'SELECT slug, title, category, excerpt, tldr, hero_image, date, read_time, tags, video_url, updated_at FROM articles WHERE 1=1';
    $params = [];
    $category = $_GET['category'] ?? null;
    $q = trim((string) ($_GET['q'] ?? ''));
    if ($category && $category !== 'Todos') {
        $sql .= ' AND category = ?';
        $params[] = $category;
    }
    if ($q !== '') {
        $sql .= " AND (title LIKE ? ESCAPE '\\\\' OR excerpt LIKE ? ESCAPE '\\\\')";
        $like = like_param($q);
        $params[] = $like;
        $params[] = $like;
    }
    $sql .= ' ORDER BY date DESC LIMIT 500';
    $stmt = db()->prepare($sql);
    $stmt->execute($params);
    $items = array_map(fn ($row) => article_row($row), $stmt->fetchAll());
    $cats = db()->query('SELECT DISTINCT category FROM articles ORDER BY category')->fetchAll(PDO::FETCH_COLUMN);
    json_out(['articles' => $items, 'categories' => array_merge(['Todos'], $cats ?: [])]);
}

function h_article(string $slug): void
{
    $stmt = db()->prepare('SELECT * FROM articles WHERE slug = ?');
    $stmt->execute([$slug]);
    $article = $stmt->fetch();
    if (!$article) {
        fail(404, 'Artículo no encontrado');
    }
    $rel = db()->prepare('SELECT slug, title, category, excerpt, tldr, hero_image, date, read_time, tags, video_url, updated_at FROM articles WHERE slug <> ? AND category = ? ORDER BY date DESC LIMIT 3');
    $rel->execute([$slug, $article['category']]);
    json_out([
        'article' => article_row($article, true),
        'related' => array_map(fn ($row) => article_row($row), $rel->fetchAll()),
    ]);
}

function h_videos(): void
{
    $sql = 'SELECT * FROM videos WHERE 1=1';
    $params = [];
    $category = $_GET['category'] ?? null;
    $q = trim((string) ($_GET['q'] ?? ''));
    if ($category && $category !== 'Todos') {
        $sql .= ' AND category = ?';
        $params[] = $category;
    }
    if ($q !== '') {
        $sql .= " AND (title LIKE ? ESCAPE '\\\\' OR description LIKE ? ESCAPE '\\\\')";
        $like = like_param($q);
        $params[] = $like;
        $params[] = $like;
    }
    $stmt = db()->prepare($sql);
    $stmt->execute($params);
    json_out(['videos' => $stmt->fetchAll(), 'categories' => content()['video_categories']]);
}

function h_video(string $slug): void
{
    $stmt = db()->prepare('SELECT * FROM videos WHERE slug = ?');
    $stmt->execute([$slug]);
    $video = $stmt->fetch();
    if (!$video) {
        fail(404, 'Video no encontrado');
    }
    json_out(['video' => $video]);
}

function h_certifications(): void
{
    $rows = db()->query('SELECT slug, title, category, icon, tldr, questions FROM certifications ORDER BY sort_order')->fetchAll();
    $out = [];
    foreach ($rows as $row) {
        $questions = json_decode($row['questions'] ?: '[]', true) ?: [];
        $out[] = [
            'slug' => $row['slug'],
            'title' => $row['title'],
            'category' => $row['category'],
            'icon' => $row['icon'],
            'tldr' => $row['tldr'],
            'total_questions' => count($questions),
        ];
    }
    $site = content()['site'];
    json_out(['certifications' => $out, 'stats' => $site['stats'], 'ebooks' => $site['ebooks']]);
}

function certification_or_404(string $slug): array
{
    $stmt = db()->prepare('SELECT * FROM certifications WHERE slug = ?');
    $stmt->execute([$slug]);
    $row = $stmt->fetch();
    if (!$row) {
        fail(404, 'Certificación no encontrada');
    }
    $row['questions'] = json_decode($row['questions'] ?: '[]', true) ?: [];
    return $row;
}

function h_certification(string $slug): void
{
    $cert = certification_or_404($slug);
    $nav = db()->query('SELECT slug, title, icon, category FROM certifications ORDER BY sort_order')->fetchAll();
    json_out([
        'slug' => $cert['slug'],
        'title' => $cert['title'],
        'category' => $cert['category'],
        'icon' => $cert['icon'],
        'tldr' => $cert['tldr'],
        'preview_questions' => array_slice($cert['questions'], 0, 4),
        'total_questions' => count($cert['questions']),
        'nav' => $nav,
    ]);
}

function h_unlock(string $slug): void
{
    $cert = certification_or_404($slug);
    $input = body();
    require_name($input);
    $tier = (string) ($input['profile_tier'] ?? '');
    $bonus = content()['bonuses'][$tier] ?? '';
    $lead = save_lead($input, 'certification_unlock', $slug, $bonus);
    dispatch_event('certification_unlock', $lead, [
        'source_url' => $input['source_url'] ?? null,
        'certification_slug' => $slug,
        'assigned_bonus' => $bonus,
    ], true);
    json_out([
        'unlocked' => true,
        'assigned_bonus' => $bonus,
        'profile_tier' => $tier,
        'questions' => $cert['questions'],
        'show_strategy_cta' => $tier === 'gerente_cmo',
    ]);
}

function h_faqs(): void
{
    $rows = db()->query('SELECT * FROM faqs ORDER BY sort_order')->fetchAll();
    $items = array_map('faq_row', $rows);
    $cats = [];
    foreach ($items as $item) {
        if (!in_array($item['category'], $cats, true)) {
            $cats[] = $item['category'];
        }
    }
    json_out(['faqs' => $items, 'categories' => $cats]);
}

function h_contact(): void
{
    $input = body();
    require_name($input);
    $lead = save_lead($input, 'b2b_contact');
    dispatch_event('b2b_contact', $lead, [
        'source_url' => $input['source_url'] ?? null,
    ], true);
    json_out(['ok' => true]);
}

function h_report(): void
{
    $input = body();
    require_name($input);
    $lead = save_lead($input, 'micro_saas_report');
    dispatch_event('micro_saas_report', $lead, [
        'source_url' => $input['source_url'] ?? null,
        'tool_name' => $input['tool_name'] ?? null,
        'tool_inputs_and_results' => $input['tool_inputs_and_results'] ?? null,
    ], true);
    json_out(['ok' => true]);
}

function h_newsletter(): void
{
    $input = body();
    $email = require_email($input);
    $now = now_iso();
    $stmt = db()->prepare('INSERT INTO newsletter (email, name, source_url, created_at) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE name = VALUES(name), source_url = VALUES(source_url), created_at = VALUES(created_at)');
    $stmt->execute([$email, $input['name'] ?? null, $input['source_url'] ?? null, $now]);
    dispatch_event('newsletter', ['name' => $input['name'] ?? '', 'email' => $email], [
        'source_url' => $input['source_url'] ?? null,
    ], false);
    json_out(['ok' => true]);
}

function count_sql(string $sql, array $params = []): int
{
    $stmt = db()->prepare($sql);
    $stmt->execute($params);
    return (int) $stmt->fetchColumn();
}

function h_stats(): void
{
    require_admin();
    $count = 'count_sql';
    $byProfile = [];
    foreach (['estudiante', 'especialista', 'gerente_cmo'] as $profile) {
        $byProfile[$profile] = $count('SELECT COUNT(*) FROM leads WHERE profile_tier = ?', [$profile]);
    }
    $byEvent = [];
    foreach (['b2b_contact', 'certification_unlock', 'micro_saas_report', 'lead_contact'] as $event) {
        $byEvent[$event] = $count('SELECT COUNT(*) FROM leads WHERE event_type = ?', [$event]);
    }
    $tools = [];
    foreach (content()['tools'] as $tool) {
        $tools[$tool['name']] = $count('SELECT COUNT(*) FROM leads WHERE tool_name = ?', [$tool['name']]);
    }
    json_out([
        'total_leads' => $count('SELECT COUNT(*) FROM leads'),
        'by_profile' => $byProfile,
        'by_event' => $byEvent,
        'tool_conversions' => $tools,
        'newsletter' => $count('SELECT COUNT(*) FROM newsletter'),
        'automation' => [
            'total' => $count('SELECT COUNT(*) FROM automation_logs'),
            'delivered' => $count("SELECT COUNT(*) FROM automation_logs WHERE status = 'delivered'"),
            'failed' => $count("SELECT COUNT(*) FROM automation_logs WHERE status = 'failed'"),
        ],
    ]);
}

function h_leads(): void
{
    require_admin();
    $sql = 'SELECT * FROM leads WHERE 1=1';
    $params = [];
    foreach (['profile' => 'profile_tier', 'event_type' => 'event_type', 'tool' => 'tool_name'] as $query => $column) {
        $value = $_GET[$query] ?? null;
        if ($value) {
            $sql .= " AND {$column} = ?";
            $params[] = $value;
        }
    }
    $sql .= ' ORDER BY created_at DESC LIMIT 2000';
    $stmt = db()->prepare($sql);
    $stmt->execute($params);
    json_out(['leads' => array_map('lead_row', $stmt->fetchAll())]);
}

function h_export(): void
{
    require_admin();
    $rows = db()->query('SELECT * FROM leads ORDER BY created_at DESC LIMIT 5000')->fetchAll();
    $cols = ['created_at', 'name', 'email', 'phone', 'company', 'cargo', 'profile_tier', 'inquiry_type', 'event_type', 'certification_slug', 'tool_name', 'assigned_bonus', 'message', 'source_url'];
    $out = fopen('php://temp', 'r+');
    fputcsv($out, $cols);
    foreach ($rows as $row) {
        $line = [];
        foreach ($cols as $col) {
            $line[] = $row[$col] ?? '';
        }
        fputcsv($out, $line);
    }
    rewind($out);
    $csv = stream_get_contents($out);
    fclose($out);
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename=leads.csv');
    echo $csv;
    exit;
}

function h_logs(): void
{
    require_admin();
    $rows = db()->query('SELECT id, event_id, event_type, status, http_code, response, created_at, updated_at FROM automation_logs ORDER BY created_at DESC LIMIT 500')->fetchAll();
    json_out(['logs' => $rows]);
}

function h_retry(string $id): void
{
    require_admin();
    if (!retry_automation($id)) {
        fail(404, 'Log no encontrado');
    }
    $stmt = db()->prepare('SELECT id, event_id, event_type, status, http_code, response, created_at, updated_at FROM automation_logs WHERE id = ?');
    $stmt->execute([$id]);
    json_out(['ok' => true, 'log' => $stmt->fetch()]);
}

function settings_out(array $row): array
{
    return [
        'notify_email' => $row['notify_email'] ?? '',
        'smtp_host' => $row['smtp_host'] ?? '',
        'smtp_port' => (int) ($row['smtp_port'] ?? 465),
        'smtp_user' => $row['smtp_user'] ?? '',
        'smtp_pass' => $row['smtp_pass'] ?? '',
        'smtp_from' => $row['smtp_from'] ?? '',
        'from_name' => $row['from_name'] ?? 'Ronald De la Cruz',
        'encryption' => $row['encryption'] ?? 'ssl',
    ];
}

function h_get_settings(): void
{
    require_admin();
    $row = db()->query("SELECT * FROM settings WHERE id = 'site'")->fetch() ?: [];
    json_out(settings_out($row));
}

function h_put_settings(): void
{
    require_admin();
    $input = body();
    $current = db()->query("SELECT * FROM settings WHERE id = 'site'")->fetch() ?: [];
    $next = settings_out($current);
    foreach (array_keys($next) as $key) {
        if (array_key_exists($key, $input) && $input[$key] !== null) {
            $next[$key] = $input[$key];
        }
    }
    $next['smtp_port'] = (int) $next['smtp_port'];
    if ($next['smtp_port'] < 1 || $next['smtp_port'] > 65535) {
        fail(422, 'Puerto SMTP inválido');
    }
    if ($next['notify_email'] !== '' && !filter_var($next['notify_email'], FILTER_VALIDATE_EMAIL)) {
        fail(422, 'Correo de aviso inválido');
    }
    $stmt = db()->prepare("INSERT INTO settings (id, notify_email, smtp_host, smtp_port, smtp_user, smtp_pass, smtp_from, from_name, encryption, updated_at) VALUES ('site', :notify_email, :smtp_host, :smtp_port, :smtp_user, :smtp_pass, :smtp_from, :from_name, :encryption, :updated_at) ON DUPLICATE KEY UPDATE notify_email = VALUES(notify_email), smtp_host = VALUES(smtp_host), smtp_port = VALUES(smtp_port), smtp_user = VALUES(smtp_user), smtp_pass = VALUES(smtp_pass), smtp_from = VALUES(smtp_from), from_name = VALUES(from_name), encryption = VALUES(encryption), updated_at = VALUES(updated_at)");
    $next['updated_at'] = now_iso();
    $params = [];
    foreach ($next as $key => $value) {
        $params[':' . $key] = $value;
    }
    $stmt->execute($params);
    json_out(['ok' => true]);
}

function h_test_mail(): void
{
    require_admin();
    $lead = [
        'name' => 'Prueba del sitio',
        'email' => 'hola@ronald-delacruz.pe',
        'phone' => '+51 985 195 999',
        'company' => 'Grupo P Latam',
        'profile_tier' => 'gerente_cmo',
        'inquiry_type' => 'b2b_consulting',
    ];
    dispatch_event('test_event', $lead, ['source_url' => '/admin', 'tool_name' => 'Correo de prueba'], false);
    json_out(['ok' => true]);
}

function h_upsert_article(): void
{
    require_admin();
    $input = body();
    $slug = trim((string) ($input['slug'] ?? ''));
    $title = trim((string) ($input['title'] ?? ''));
    if ($slug === '' || $title === '') {
        fail(422, 'Slug y título son obligatorios');
    }
    $stmt = db()->prepare('INSERT INTO articles (slug, title, category, excerpt, tldr, hero_image, date, read_time, tags, content_html, video_url, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE title = VALUES(title), category = VALUES(category), excerpt = VALUES(excerpt), tldr = VALUES(tldr), hero_image = VALUES(hero_image), date = VALUES(date), read_time = VALUES(read_time), tags = VALUES(tags), content_html = VALUES(content_html), video_url = VALUES(video_url), updated_at = VALUES(updated_at)');
    $stmt->execute([
        $slug,
        $title,
        $input['category'] ?? 'Blog',
        $input['excerpt'] ?? '',
        $input['tldr'] ?? '',
        $input['hero_image'] ?? '',
        $input['date'] ?? '',
        $input['read_time'] ?? '6 min',
        json_encode($input['tags'] ?? [], JSON_UNESCAPED_UNICODE),
        $input['content_html'] ?? '',
        $input['video_url'] ?? null,
        now_iso(),
    ]);
    json_out(['ok' => true]);
}

function h_delete_article(string $slug): void
{
    require_admin();
    $stmt = db()->prepare('DELETE FROM articles WHERE slug = ?');
    $stmt->execute([$slug]);
    json_out(['ok' => true]);
}

function h_upsert_video(): void
{
    require_admin();
    $input = body();
    $slug = trim((string) ($input['slug'] ?? ''));
    $title = trim((string) ($input['title'] ?? ''));
    if ($slug === '' || $title === '') {
        fail(422, 'Slug y título son obligatorios');
    }
    $stmt = db()->prepare('INSERT INTO videos (slug, title, category, youtube_id, video_url, thumbnail, description, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE title = VALUES(title), category = VALUES(category), youtube_id = VALUES(youtube_id), video_url = VALUES(video_url), thumbnail = VALUES(thumbnail), description = VALUES(description), updated_at = VALUES(updated_at)');
    $stmt->execute([
        $slug,
        $title,
        $input['category'] ?? 'Publicidad Digital',
        $input['youtube_id'] ?? '',
        $input['video_url'] ?? null,
        $input['thumbnail'] ?? null,
        $input['description'] ?? '',
        now_iso(),
    ]);
    json_out(['ok' => true]);
}

function h_delete_video(string $slug): void
{
    require_admin();
    $stmt = db()->prepare('DELETE FROM videos WHERE slug = ?');
    $stmt->execute([$slug]);
    json_out(['ok' => true]);
}

function h_upsert_faq(): void
{
    require_admin();
    $input = body();
    $question = trim((string) ($input['question'] ?? ''));
    $answer = trim((string) ($input['answer'] ?? ''));
    if ($question === '' || $answer === '') {
        fail(422, 'Pregunta y respuesta son obligatorias');
    }
    $id = trim((string) ($input['id'] ?? ''));
    if ($id === '') {
        $id = 'faq-' . substr(uuid(), 0, 8);
    }
    $stmt = db()->prepare('INSERT INTO faqs (id, category, question, answer, sort_order) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE category = VALUES(category), question = VALUES(question), answer = VALUES(answer), sort_order = VALUES(sort_order)');
    $stmt->execute([$id, $input['category'] ?? 'General', $question, $answer, (int) ($input['order'] ?? 0)]);
    json_out(['ok' => true]);
}

function h_delete_faq(string $id): void
{
    require_admin();
    $stmt = db()->prepare('DELETE FROM faqs WHERE id = ?');
    $stmt->execute([$id]);
    json_out(['ok' => true]);
}

function h_admin_certs(): void
{
    require_admin();
    $rows = db()->query('SELECT * FROM certifications ORDER BY sort_order')->fetchAll();
    $out = [];
    foreach ($rows as $row) {
        $row['questions'] = json_decode($row['questions'] ?: '[]', true) ?: [];
        $out[] = $row;
    }
    json_out(['certifications' => $out]);
}

function h_put_cert(string $slug): void
{
    require_admin();
    $input = body();
    $sets = [];
    $params = [];
    foreach (['title', 'tldr'] as $key) {
        if (array_key_exists($key, $input) && $input[$key] !== null) {
            $sets[] = $key . ' = ?';
            $params[] = $input[$key];
        }
    }
    if (array_key_exists('questions', $input) && $input['questions'] !== null) {
        $sets[] = 'questions = ?';
        $params[] = json_encode($input['questions'], JSON_UNESCAPED_UNICODE);
    }
    if (!$sets) {
        json_out(['ok' => true]);
    }
    $sets[] = 'updated_at = ?';
    $params[] = now_iso();
    $params[] = $slug;
    $stmt = db()->prepare('UPDATE certifications SET ' . implode(', ', $sets) . ' WHERE slug = ?');
    $stmt->execute($params);
    json_out(['ok' => true]);
}

function h_import_wp(): void
{
    require_admin();
    try {
        json_out(import_wordpress());
    } catch (HttpError $e) {
        throw $e;
    } catch (Throwable $e) {
        fail(502, $e->getMessage());
    }
}

function h_sitemap(): void
{
    text_out(build_sitemap(), 'application/xml; charset=utf-8');
}

function h_robots(): void
{
    text_out(build_robots(), 'text/plain; charset=utf-8');
}

function h_llms(bool $full): void
{
    text_out(build_llms($full), 'text/plain; charset=utf-8');
}

function dispatch(): void
{
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    $path = request_path();
    $routes = [
        ['GET', '#^/$#', 'h_root'],
        ['POST', '#^/auth/login$#', 'h_login'],
        ['GET', '#^/auth/me$#', 'h_me'],
        ['GET', '#^/config$#', 'h_config'],
        ['GET', '#^/articles$#', 'h_articles'],
        ['GET', '#^/articles/([^/]+)$#', 'h_article'],
        ['GET', '#^/videos$#', 'h_videos'],
        ['GET', '#^/videos/([^/]+)$#', 'h_video'],
        ['GET', '#^/certifications$#', 'h_certifications'],
        ['GET', '#^/certifications/([^/]+)$#', 'h_certification'],
        ['POST', '#^/certifications/([^/]+)/unlock$#', 'h_unlock'],
        ['GET', '#^/faqs$#', 'h_faqs'],
        ['POST', '#^/contact$#', 'h_contact'],
        ['POST', '#^/micro-saas-report$#', 'h_report'],
        ['POST', '#^/newsletter$#', 'h_newsletter'],
        ['GET', '#^/admin/stats$#', 'h_stats'],
        ['GET', '#^/admin/leads$#', 'h_leads'],
        ['GET', '#^/admin/leads/export$#', 'h_export'],
        ['GET', '#^/admin/automation-logs$#', 'h_logs'],
        ['POST', '#^/admin/automation-logs/([^/]+)/retry$#', 'h_retry'],
        ['GET', '#^/admin/settings$#', 'h_get_settings'],
        ['PUT', '#^/admin/settings$#', 'h_put_settings'],
        ['POST', '#^/admin/test-mail$#', 'h_test_mail'],
        ['POST', '#^/admin/articles$#', 'h_upsert_article'],
        ['DELETE', '#^/admin/articles/([^/]+)$#', 'h_delete_article'],
        ['POST', '#^/admin/videos$#', 'h_upsert_video'],
        ['DELETE', '#^/admin/videos/([^/]+)$#', 'h_delete_video'],
        ['POST', '#^/admin/faqs$#', 'h_upsert_faq'],
        ['DELETE', '#^/admin/faqs/([^/]+)$#', 'h_delete_faq'],
        ['GET', '#^/admin/certifications$#', 'h_admin_certs'],
        ['PUT', '#^/admin/certifications/([^/]+)$#', 'h_put_cert'],
        ['POST', '#^/admin/import-wordpress$#', 'h_import_wp'],
        ['GET', '#^/seo/sitemap\.xml$#', 'h_sitemap'],
        ['GET', '#^/seo/robots\.txt$#', 'h_robots'],
        ['GET', '#^/seo/llms\.txt$#', 'h_llms_short'],
        ['GET', '#^/seo/llms-full\.txt$#', 'h_llms_full'],
        ['GET', '#^/sitemap\.xml$#', 'h_sitemap'],
        ['GET', '#^/robots\.txt$#', 'h_robots'],
        ['GET', '#^/llms\.txt$#', 'h_llms_short'],
        ['GET', '#^/llms-full\.txt$#', 'h_llms_full'],
    ];
    foreach ($routes as [$routeMethod, $pattern, $handler]) {
        if ($routeMethod === $method && preg_match($pattern, $path, $match)) {
            array_shift($match);
            $handler(...$match);
            return;
        }
    }
    fail(404, 'Ruta no encontrada');
}

function h_llms_short(): void
{
    h_llms(false);
}

function h_llms_full(): void
{
    h_llms(true);
}
