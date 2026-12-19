<?php
require_once __DIR__ . '/UserService.php';

use Firebase\JWT\JWT;

class AuthService
{
    private $user_service;
    private $user_dao;

    public function __construct()
    {
        $this->user_service = new UserService();
        $this->user_dao = new UserDao();
    }

    public function signing_key()
    {
        $key = Config::JWT_SECRET();
        if (strlen($key) < 32 || $key === 'change-me-to-a-long-random-string') {
            throw new RuntimeException('Configure a private JWT secret before using authentication.');
        }
        return $key;
    }

    public function register($data)
    {
        $this->signing_key();
        $this->check_fields($data, ['first_name', 'last_name', 'email', 'password']);
        if (isset($data['password_confirm']) && $data['password_confirm'] !== $data['password']) {
            throw new ValidationException('Passwords do not match.');
        }

        $data['role'] = Roles::USER;
        $user = $this->user_service->add($data);
        return ['user' => $user, 'token' => $this->create_token($user)];
    }

    public function login($data)
    {
        $this->check_fields($data, ['email', 'password']);
        $email = strtolower(trim($data['email']));
        $user = $this->user_dao->get_by_email_with_password($email);

        if (!$user || !password_verify($data['password'], $user['password_hash'])) {
            throw new UnauthorizedException('Invalid email or password.');
        }

        unset($user['password_hash']);
        return ['user' => $user, 'token' => $this->create_token($user)];
    }

    private function check_fields($data, $required)
    {
        foreach ($data as $value) {
            if ($value !== null && !is_string($value)) {
                throw new ValidationException('Please provide text values.');
            }
        }
        Validator::required($data, $required);
    }

    private function create_token($user)
    {
        $payload = [
            'user' => ['id' => $user['id'], 'role' => $user['role']],
            'iat' => time(),
            'exp' => time() + (int) Config::JWT_EXPIRATION()
        ];
        return JWT::encode($payload, $this->signing_key(), 'HS256');
    }
}
