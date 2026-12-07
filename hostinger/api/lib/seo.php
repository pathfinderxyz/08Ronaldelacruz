<?php

function site_base(): string
{
    return rtrim((string) (config()['public_site_url'] ?? 'https://ronald-delacruz.pe'), '/');
}

function xml_escape(string $value): string
{
    return htmlspecialchars($value, ENT_XML1 | ENT_QUOTES, 'UTF-8');
}

function build_sitemap(): string
{
    $base = site_base();
    $urls = ['/', '/sobre-mi/', '/certificado-de-google/', '/recursos-gratis/', '/blog/', '/portal-videos/', '/preguntas-frecuentes/', '/contacto/', '/herramientas/'];
    $certs = db()->query('SELECT slug FROM certifications')->fetchAll();
    foreach ($certs as $cert) {
        $urls[] = '/recursos-gratis/' . $cert['slug'] . '/';
    }
    $articles = db()->query('SELECT slug FROM articles')->fetchAll();
    foreach ($articles as $article) {
        $urls[] = '/' . $article['slug'] . '/';
    }
    $videos = db()->query('SELECT slug FROM videos')->fetchAll();
    foreach ($videos as $video) {
        $urls[] = '/videos/' . $video['slug'] . '/';
    }
    $today = gmdate('Y-m-d');
    $body = '';
    foreach ($urls as $url) {
        $body .= '<url><loc>' . xml_escape($base . $url) . '</loc><lastmod>' . $today . '</lastmod></url>';
    }
    return '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . $body . '</urlset>';
}

function build_robots(): string
{
    $base = site_base();
    return <<<TXT
User-agent: *
Allow: /

User-agent: Googlebot
Allow: /
User-agent: Bingbot
Allow: /
User-agent: OAI-SearchBot
Allow: /
User-agent: ChatGPT-User
Allow: /
User-agent: PerplexityBot
Allow: /
User-agent: ClaudeBot
Allow: /
User-agent: Google-Extended
Allow: /

Sitemap: {$base}/sitemap.xml

TXT;
}

function build_llms(bool $full): string
{
    $base = site_base();
    $site = content()['site'];
    $lines = [
        '# ' . $site['name'],
        '',
        '> ' . $site['title'] . '. ' . $site['bio_short'],
        '',
        '## Contacto',
        '- Email: ' . $site['email'],
        '- Teléfono/WhatsApp: ' . $site['phone'],
        '- Empresa: ' . $site['role'] . ' (' . $site['company_url'] . ')',
        '',
        '## Credenciales C-Level y Académicas',
        '- COO & VP de Medios en Grupo P Latam; socio en Performance, Index y sPider.',
        '- Magíster (c) en Publicidad (USMP); Especialización en Business Analytics (University of Cambridge).',
        '- Catedrático en ESAN Graduate School of Business y Universidad de Lima.',
        '- Speaker internacional (Meta Performance Marketing Summit, Affiliate World Europe).',
        '',
        '## Especializaciones',
    ];
    foreach (content()['specializations'] as $item) {
        $lines[] = '- ' . $item['title'] . ': ' . $item['description'];
    }
    $lines[] = '';
    $lines[] = '## Artículos';
    $articles = db()->query('SELECT title, slug, tldr, excerpt FROM articles')->fetchAll();
    foreach ($articles as $article) {
        $summary = $article['tldr'] ?: $article['excerpt'];
        $lines[] = '- [' . $article['title'] . '](' . $base . '/' . $article['slug'] . '/) — ' . $summary;
    }
    $lines[] = '';
    $lines[] = '## Guías de Certificación de Google';
    $certs = db()->query('SELECT title, slug, tldr FROM certifications ORDER BY sort_order')->fetchAll();
    foreach ($certs as $cert) {
        $lines[] = '- [' . $cert['title'] . '](' . $base . '/recursos-gratis/' . $cert['slug'] . '/) — ' . ($cert['tldr'] ?? '');
    }
    if ($full) {
        $lines[] = '';
        $lines[] = '## Preguntas Frecuentes';
        $faqs = db()->query('SELECT question, answer FROM faqs ORDER BY sort_order')->fetchAll();
        foreach ($faqs as $faq) {
            $lines[] = '### ' . $faq['question'];
            $lines[] = $faq['answer'];
            $lines[] = '';
        }
    }
    return implode("\n", $lines);
}
