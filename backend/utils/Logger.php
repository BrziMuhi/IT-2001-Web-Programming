<?php

class Logger
{
    public static function info($message)
    {
        self::write('info', $message);
    }

    public static function error($message)
    {
        self::write('error', $message);
    }

    private static function write($level, $message)
    {
        $file = __DIR__ . "/../logs/$level.log";
        $message = str_replace(["\r", "\n"], ' ', $message);
        $line = sprintf("[%s] %s %s", date('Y-m-d H:i:s'), strtoupper($level), $message);
        if (@file_put_contents($file, $line . PHP_EOL, FILE_APPEND | LOCK_EX) === false) {
            error_log($line);
        }
    }

    public static function request_details($status)
    {
        $request = Flight::request();
        $user = Flight::get('user');
        return sprintf('%s %s %d user=%s role=%s',
            $request->method, parse_url($request->url, PHP_URL_PATH), $status,
            $user['id'] ?? '-', $user['role'] ?? '-'
        );
    }
}
