<?php

Flight::route('POST /auth/register', function () {
    $data = Flight::request()->data->getData();
    $result = Flight::auth_service()->register($data);
    Flight::set('user', $result['user']);
    Logger::info('REGISTER ' . Logger::request_details(201));
    Flight::json($result, 201);
});

Flight::route('POST /auth/login', function () {
    $data = Flight::request()->data->getData();
    $result = Flight::auth_service()->login($data);
    Flight::set('user', $result['user']);
    Logger::info('LOGIN ' . Logger::request_details(200));
    Flight::json($result);
});

Flight::route('GET /auth/me', function () {
    Flight::json(Flight::get('user'));
})->addMiddleware(new AuthMiddleware());
