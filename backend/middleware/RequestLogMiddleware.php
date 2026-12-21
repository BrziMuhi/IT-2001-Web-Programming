<?php
require_once __DIR__ . '/../utils/Logger.php';

class RequestLogMiddleware
{
    public function before()
    {
        $start = microtime(true);
        register_shutdown_function(function () use ($start) {
            $duration = round((microtime(true) - $start) * 1000);
            Logger::info(Logger::request_details(http_response_code()) . " {$duration}ms");
        });
    }
}
