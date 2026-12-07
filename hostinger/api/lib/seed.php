<?php

function seed_content(PDO $pdo): void
{
    $c = content();
    $now = now_iso();
    $mail = config()['mail'];
    $admin = config()['admin'];
    $password = (string) ($admin['password'] ?? '');
    if ($password === '' || $password === 'CAMBIAR-ESTA-CLAVE' || strlen($password) < 8) {
        throw new RuntimeException('Cambia admin.password en config.php antes de instalar. Mínimo 8 caracteres y distinto de CAMBIAR-ESTA-CLAVE.');
    }
    $secret = (string) (config()['jwt_secret'] ?? '');
    if ($secret === '' || $secret === 'CAMBIA-ESTA-CADENA-LARGA-Y-ALEATORIA' || strlen($secret) < 16) {
        throw new RuntimeException('Cambia jwt_secret en config.php por una cadena aleatoria de al menos 16 caracteres.');
    }

    $email = strtolower(trim((string) $admin['email']));
    $hash = password_hash($password, PASSWORD_DEFAULT);
    $existing = $pdo->prepare('SELECT id FROM users WHERE email = ?');
    $existing->execute([$email]);
    $row = $existing->fetch();
    if ($row) {
        $upd = $pdo->prepare('UPDATE users SET password_hash = ?, name = ?, role = ? WHERE email = ?');
        $upd->execute([$hash, $admin['name'] ?? 'Ronald De la Cruz', 'admin', $email]);
    } else {
        $ins = $pdo->prepare('INSERT INTO users (id, email, password_hash, name, role, created_at) VALUES (?, ?, ?, ?, ?, ?)');
        $ins->execute([uuid(), $email, $hash, $admin['name'] ?? 'Ronald De la Cruz', 'admin', $now]);
    }

    $hasSettings = $pdo->query("SELECT id FROM settings WHERE id = 'site'")->fetch();
    if (!$hasSettings) {
        $stmt = $pdo->prepare('INSERT INTO settings (id, notify_email, smtp_host, smtp_port, smtp_user, smtp_pass, smtp_from, from_name, encryption, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
        $stmt->execute([
            'site',
            $mail['notify_email'] ?? '',
            $mail['smtp_host'] ?? 'smtp.hostinger.com',
            (int) ($mail['smtp_port'] ?? 465),
            $mail['smtp_user'] ?? '',
            $mail['smtp_pass'] ?? '',
            $mail['smtp_from'] ?? '',
            $mail['from_name'] ?? 'Ronald De la Cruz',
            $mail['encryption'] ?? 'ssl',
            $now,
        ]);
    }

    $cert = $pdo->prepare('INSERT INTO certifications (slug, title, category, icon, tldr, questions, sort_order, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE title = VALUES(title), category = VALUES(category), icon = VALUES(icon), tldr = VALUES(tldr), questions = VALUES(questions), sort_order = VALUES(sort_order), updated_at = VALUES(updated_at)');
    foreach ($c['certifications'] as $i => $item) {
        $cert->execute([
            $item['slug'],
            $item['title'],
            $item['category'] ?? null,
            $item['icon'] ?? null,
            $item['tldr'] ?? '',
            json_encode($item['questions'] ?? [], JSON_UNESCAPED_UNICODE),
            $i,
            $now,
        ]);
    }

    if ((int) $pdo->query('SELECT COUNT(*) FROM faqs')->fetchColumn() === 0) {
        $faq = $pdo->prepare('INSERT INTO faqs (id, category, question, answer, sort_order) VALUES (?, ?, ?, ?, ?)');
        foreach ($c['faqs'] as $i => $item) {
            $faq->execute(['faq-' . ($i + 1), $item['category'], $item['question'], $item['answer'], $i]);
        }
    }

    if ((int) $pdo->query('SELECT COUNT(*) FROM videos')->fetchColumn() === 0) {
        $video = $pdo->prepare('INSERT INTO videos (slug, title, category, youtube_id, video_url, thumbnail, description, content_html, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
        foreach ($c['videos'] as $item) {
            $video->execute([
                $item['slug'],
                $item['title'],
                $item['category'],
                $item['youtube_id'] ?? '',
                $item['video_url'] ?? null,
                $item['thumbnail'] ?? null,
                $item['description'] ?? '',
                $item['content_html'] ?? null,
                $now,
            ]);
        }
    }

    if ((int) $pdo->query('SELECT COUNT(*) FROM articles')->fetchColumn() === 0) {
        $article = $pdo->prepare('INSERT INTO articles (slug, title, category, excerpt, tldr, hero_image, date, read_time, tags, content_html, video_url, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
        foreach ($c['articles'] as $item) {
            $article->execute([
                $item['slug'],
                $item['title'],
                $item['category'] ?? 'Blog',
                $item['excerpt'] ?? '',
                $item['tldr'] ?? '',
                $item['hero_image'] ?? '',
                $item['date'] ?? '',
                $item['read_time'] ?? '6 min',
                json_encode($item['tags'] ?? [], JSON_UNESCAPED_UNICODE),
                $item['content_html'] ?? '',
                $item['video_url'] ?? null,
                $now,
            ]);
        }
    }
}
