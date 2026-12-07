<?php

require __DIR__ . '/bootstrap.php';

send_cors();

set_exception_handler(function (Throwable $error): void {
    send_cors();
    if ($error instanceof HttpError) {
        json_out(['detail' => $error->getMessage()], $error->getCode() ?: 400);
    }
    error_log('[rdc] ' . $error->getMessage());
    json_out(['detail' => 'Error interno del servidor'], 500);
});

require __DIR__ . '/lib/mailer.php';
require __DIR__ . '/lib/automation.php';
require __DIR__ . '/lib/seo.php';
require __DIR__ . '/lib/wp_import.php';
require __DIR__ . '/lib/handlers.php';

dispatch();
