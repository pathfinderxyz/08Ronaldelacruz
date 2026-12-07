<?php

const WP_API = 'https://ronald-delacruz.pe/wp-json/wp/v2';
const UPLOADS_BASE = 'https://ronald-delacruz.pe/wp-content/uploads/';
const THUMB_BASE = 'https://ronald-delacruz.pe/wp-content/uploads/2025/03/';

function wp_video_map(): array
{
    return [
        3376 => ['thumb' => 'ron7.jpg', 'category' => 'Analítica Web', 'mp4' => '2025/07/Meta-Performance-Marketing-Summit-2025-San-Jose-California.mp4'],
        3375 => ['thumb' => 'ron6.jpg', 'category' => 'Email Marketing', 'mp4' => '2025/01/Tips-para-vender-con-publicidad-digital-1-1.mp4'],
        3373 => ['thumb' => 'ron5.jpg', 'category' => 'GOOGLE ANALYTICS', 'mp4' => '2025/07/Tips-para-aumentar-la-visibilidad-de-mi-negocio-online.mp4'],
        3372 => ['thumb' => 'ron4.jpg', 'category' => 'Inteligencia Artificial', 'mp4' => '2025/07/Meta-Performance-Marketing-Summit-2025-San-Jose-California-1.mp4'],
        3211 => ['thumb' => 'ron3.jpg', 'category' => 'Social Media Analytics', 'mp4' => '2025/07/Meta-Performance-Marketing-Summit-2025-San-Jose-California-2.mp4'],
        3210 => ['thumb' => 'ron2.jpg', 'category' => 'Publicidad Digital', 'mp4' => '2025/01/Tips-para-vender-con-publicidad-digital-1.mp4'],
        3167 => ['thumb' => 'ron1.png', 'category' => 'SEO', 'mp4' => '2025/07/Tips-para-aumentar-la-visibilidad-de-mi-negocio-online.mp4'],
    ];
}

function wp_request(string $url): array
{
    if (!function_exists('curl_init')) {
        throw new RuntimeException('El hosting no tiene cURL habilitado.');
    }
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_TIMEOUT => 40,
        CURLOPT_HEADER => true,
        CURLOPT_HTTPHEADER => ['Accept: application/json', 'User-Agent: RDC-Migrator/1.0'],
    ]);
    $raw = curl_exec($ch);
    if ($raw === false) {
        $err = curl_error($ch);
        curl_close($ch);
        throw new RuntimeException('No se pudo leer WordPress: ' . $err);
    }
    $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $headerSize = (int) curl_getinfo($ch, CURLINFO_HEADER_SIZE);
    curl_close($ch);
    $headers = substr($raw, 0, $headerSize);
    $json = json_decode(substr($raw, $headerSize), true);
    $pages = 1;
    if (preg_match('/X-WP-TotalPages:\s*(\d+)/i', $headers, $m)) {
        $pages = (int) $m[1];
    }
    return ['status' => $status, 'pages' => $pages, 'json' => $json];
}

function wp_all(string $endpoint): array
{
    $items = [];
    $page = 1;
    while ($page < 30) {
        $url = WP_API . '/' . $endpoint . '?' . http_build_query([
            'per_page' => 100,
            'page' => $page,
            '_embed' => 1,
        ]);
        $res = wp_request($url);
        if ($res['status'] !== 200 || !is_array($res['json']) || $res['json'] === []) {
            break;
        }
        $items = array_merge($items, $res['json']);
        if ($page >= $res['pages']) {
            break;
        }
        $page += 1;
    }
    return $items;
}

function plain_text(string $html): string
{
    $text = html_entity_decode(strip_tags($html), ENT_QUOTES | ENT_HTML5, 'UTF-8');
    $text = preg_replace('/\s+/u', ' ', $text) ?? $text;
    return trim($text);
}

function sanitize_wp_html(string $html): string
{
    if ($html === '') {
        return '';
    }
    $html = str_replace('ronald-delacruz.designplay.art', 'ronald-delacruz.pe', $html);
    $html = preg_replace('/(?is)lorem ipsum[^<]{0,1200}/', '', $html) ?? $html;
    $dom = new DOMDocument();
    $prev = libxml_use_internal_errors(true);
    $dom->loadHTML('<?xml encoding="utf-8"?><div id="rdc-root">' . $html . '</div>', LIBXML_HTML_NODEFDTD);
    $xp = new DOMXPath($dom);
    $queries = [
        '//svg',
        '//a[contains(concat(" ", normalize-space(@class), " "), " kadence-video-popup-link ")]',
        '//*[contains(concat(" ", normalize-space(@class), " "), " elementor-hidden-desktop ")]',
    ];
    foreach ($queries as $query) {
        $nodes = $xp->query($query);
        if (!$nodes) {
            continue;
        }
        $drop = [];
        foreach ($nodes as $node) {
            $drop[] = $node;
        }
        foreach ($drop as $node) {
            if ($node->parentNode) {
                $node->parentNode->removeChild($node);
            }
        }
    }
    $rootList = $xp->query('//*[@id="rdc-root"]');
    $root = ($rootList && $rootList->length) ? $rootList->item(0) : null;
    $out = '';
    if ($root) {
        foreach ($root->childNodes as $child) {
            $out .= $dom->saveHTML($child);
        }
    }
    libxml_clear_errors();
    libxml_use_internal_errors($prev);
    return $out;
}

function import_wordpress(): array
{
    @set_time_limit(300);
    $now = now_iso();
    $fallbackHero = content()['articles'][0]['hero_image'] ?? '';
    $posts = wp_all('posts');
    $articles = [];
    foreach ($posts as $post) {
        $slug = (string) ($post['slug'] ?? '');
        if ($slug === '' || $slug === 'sample-page') {
            continue;
        }
        $cats = [];
        $tags = [];
        foreach ($post['_embedded']['wp:term'] ?? [] as $group) {
            if (!is_array($group)) {
                continue;
            }
            foreach ($group as $term) {
                if (($term['taxonomy'] ?? '') === 'category') {
                    $cats[] = $term['name'] ?? '';
                } elseif (($term['taxonomy'] ?? '') === 'post_tag') {
                    $tags[] = $term['name'] ?? '';
                }
            }
        }
        $hero = '';
        $media = $post['_embedded']['wp:featuredmedia'][0]['source_url'] ?? '';
        if (is_string($media) && $media !== '') {
            $hero = str_replace('ronald-delacruz.designplay.art', 'ronald-delacruz.pe', $media);
        }
        $html = sanitize_wp_html((string) ($post['content']['rendered'] ?? ''));
        $excerpt = mb_substr(plain_text((string) ($post['excerpt']['rendered'] ?? '')), 0, 280);
        $words = strlen(plain_text($html));
        $articles[] = [
            $slug,
            plain_text((string) ($post['title']['rendered'] ?? '')),
            $cats[0] ?? 'Blog',
            $excerpt,
            mb_substr($excerpt, 0, 240),
            $hero !== '' ? $hero : $fallbackHero,
            substr((string) ($post['date'] ?? $now), 0, 10),
            max(3, intdiv($words, 1100)) . ' min',
            json_encode(array_values(array_filter($tags)), JSON_UNESCAPED_UNICODE),
            $html,
            null,
            $now,
        ];
    }

    $map = wp_video_map();
    $videos = [];
    foreach (wp_all('videos') as $video) {
        $id = (int) ($video['id'] ?? 0);
        if (!isset($map[$id])) {
            continue;
        }
        $meta = $map[$id];
        $title = trim(str_replace('📢', '', plain_text((string) ($video['title']['rendered'] ?? ''))));
        $html = sanitize_wp_html((string) ($video['content']['rendered'] ?? ''));
        $videos[] = [
            (string) ($video['slug'] ?: ('video-' . $id)),
            $title,
            $meta['category'],
            '',
            UPLOADS_BASE . $meta['mp4'],
            THUMB_BASE . $meta['thumb'],
            mb_substr(plain_text((string) ($video['content']['rendered'] ?? '')), 0, 220),
            $html,
            $now,
        ];
    }

    $faqs = [];
    $page = wp_request(WP_API . '/pages/2924');
    $rendered = is_array($page['json']) ? (string) ($page['json']['content']['rendered'] ?? '') : '';
    if ($page['status'] === 200 && $rendered !== '') {
        $dom = new DOMDocument();
        $prev = libxml_use_internal_errors(true);
        $dom->loadHTML('<?xml encoding="utf-8"?>' . $rendered, LIBXML_HTML_NODEFDTD);
        $xp = new DOMXPath($dom);
        $nodes = $xp->query('//details[contains(concat(" ", normalize-space(@class), " "), " e-n-accordion-item ")]');
        if ($nodes) {
            $i = 0;
            foreach ($nodes as $node) {
                $qNode = $xp->query('.//*[contains(concat(" ", normalize-space(@class), " "), " e-n-accordion-item-title-text ")]', $node);
                $question = ($qNode && $qNode->length) ? trim($qNode->item(0)->textContent) : '';
                if ($question === '') {
                    continue;
                }
                $summaries = $xp->query('.//summary', $node);
                if ($summaries) {
                    foreach ($summaries as $summary) {
                        if ($summary->parentNode) {
                            $summary->parentNode->removeChild($summary);
                        }
                    }
                }
                $answer = trim(preg_replace('/\s+/u', ' ', $node->textContent) ?? '');
                if ($answer === '' || stripos($answer, 'lorem ipsum') !== false) {
                    continue;
                }
                $i += 1;
                $faqs[] = ['faq-' . $i, 'Preguntas Frecuentes', $question, $answer, $i - 1];
            }
        }
        libxml_clear_errors();
        libxml_use_internal_errors($prev);
    }

    if (!$articles && !$videos && !$faqs) {
        throw new RuntimeException('WordPress no devolvió contenido. Revisa que ronald-delacruz.pe siga publicando la API REST.');
    }

    $pdo = db();
    $pdo->beginTransaction();
    try {
        if ($articles) {
            $pdo->exec('DELETE FROM articles');
            $stmt = $pdo->prepare('INSERT INTO articles (slug, title, category, excerpt, tldr, hero_image, date, read_time, tags, content_html, video_url, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
            foreach ($articles as $row) {
                $stmt->execute($row);
            }
        }
        if ($videos) {
            $pdo->exec('DELETE FROM videos');
            $stmt = $pdo->prepare('INSERT INTO videos (slug, title, category, youtube_id, video_url, thumbnail, description, content_html, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
            foreach ($videos as $row) {
                $stmt->execute($row);
            }
        }
        if ($faqs) {
            $pdo->exec('DELETE FROM faqs');
            $stmt = $pdo->prepare('INSERT INTO faqs (id, category, question, answer, sort_order) VALUES (?, ?, ?, ?, ?)');
            foreach ($faqs as $row) {
                $stmt->execute($row);
            }
        }
        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }

    return ['posts' => count($articles), 'videos' => count($videos), 'faqs' => count($faqs)];
}
