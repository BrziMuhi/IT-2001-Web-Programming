<?php
require_once __DIR__ . '/../utils/Logger.php';
require_once __DIR__ . '/../utils/exceptions.php';

class ErrorMiddleware
{
    public function handle(Throwable $e)
    {
        if ($e instanceof HttpException) {
            $status = $e->get_status();
            $message = $e->getMessage();
            if (in_array($status, [401, 403], true)) {
                Logger::error(Logger::request_details($status) . " $message");
            }
        } else {
            $status = 500;
            $message = 'Something went wrong on the server. Please try again later.';
            Logger::error(sprintf('%s %s code=%s (%s:%d)',
                Logger::request_details($status), get_class($e), $e->getCode(),
                basename($e->getFile()), $e->getLine()
            ));
        }
        $this->send_json($status, $message);
    }

    public function not_found()
    {
        $request = Flight::request();
        $path = parse_url($request->url, PHP_URL_PATH);
        $this->send_json(404, "Endpoint {$request->method} $path does not exist.");
    }

    private function send_json($status, $message)
    {
        Flight::response()
            ->clearBody()
            ->status($status)
            ->header('Content-Type', 'application/json')
            ->write(json_encode(['status' => $status, 'error' => $message]))
            ->send();
    }
}
