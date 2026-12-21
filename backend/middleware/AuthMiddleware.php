<?php
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../utils/exceptions.php';

use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use Firebase\JWT\ExpiredException;

class AuthMiddleware
{
    public function before($params)
    {
        $header = Flight::request()->getHeader('Authorization');
        if (!$header) {
            $header = $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
        }
        if (!preg_match('/^Bearer\s+(\S+)$/i', $header, $matches)) {
            throw new UnauthorizedException('Missing authentication token.');
        }

        $key = Flight::auth_service()->signing_key();
        try {
            $decoded = JWT::decode($matches[1], new Key($key, 'HS256'));
        } catch (ExpiredException $e) {
            throw new UnauthorizedException('Your session has expired. Please log in again.');
        } catch (Exception $e) {
            throw new UnauthorizedException('Invalid authentication token.');
        }

        if (empty($decoded->user->id) || !isset($decoded->exp)) {
            throw new UnauthorizedException('Invalid authentication token.');
        }

        try {
            $user = Flight::user_service()->get_by_id($decoded->user->id);
        } catch (NotFoundException $e) {
            throw new UnauthorizedException('Account no longer available.');
        }
        Flight::set('user', $user);
    }
}
