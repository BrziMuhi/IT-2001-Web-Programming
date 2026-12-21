<?php

use OpenApi\Attributes as OA;

class AuthPaths
{
    #[OA\Post(
        path: '/auth/register',
        tags: ['auth'],
        summary: 'Create a customer account and receive a JWT',
        description: 'The role is always user. If supplied, password_confirm must match password.',
        security: [],
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(
            required: ['first_name', 'last_name', 'email', 'password'],
            properties: [
                new OA\Property(property: 'first_name', type: 'string', minLength: 2, maxLength: 50, example: 'Ema'),
                new OA\Property(property: 'last_name', type: 'string', minLength: 2, maxLength: 50, example: 'Hodzic'),
                new OA\Property(property: 'email', type: 'string', format: 'email', example: 'ema@example.com'),
                new OA\Property(property: 'phone', type: 'string', nullable: true, example: '+387 61 123 456'),
                new OA\Property(property: 'password', type: 'string', format: 'password', minLength: 8, description: 'Include a letter and a digit.', example: 'Example123'),
                new OA\Property(property: 'password_confirm', type: 'string', format: 'password', example: 'Example123')
            ]
        )),
        responses: [
            new OA\Response(response: 201, description: 'Account created', content: new OA\JsonContent(ref: '#/components/schemas/AuthResponse')),
            new OA\Response(response: 400, description: 'Invalid registration data or duplicate email', content: new OA\JsonContent(ref: '#/components/schemas/Error'))
        ]
    )]
    public function register()
    {
    }

    #[OA\Post(
        path: '/auth/login',
        tags: ['auth'],
        summary: 'Log in and receive a JWT',
        security: [],
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(
            required: ['email', 'password'],
            properties: [
                new OA\Property(property: 'email', type: 'string', format: 'email', example: 'ema@example.com'),
                new OA\Property(property: 'password', type: 'string', format: 'password', example: 'Example123')
            ]
        )),
        responses: [
            new OA\Response(response: 200, description: 'Login successful', content: new OA\JsonContent(ref: '#/components/schemas/AuthResponse')),
            new OA\Response(response: 400, description: 'Missing or invalid fields', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 401, description: 'Incorrect email or password', content: new OA\JsonContent(ref: '#/components/schemas/Error'))
        ]
    )]
    public function login()
    {
    }

    #[OA\Get(
        path: '/auth/me',
        tags: ['auth'],
        summary: 'Get the signed-in account and current role',
        responses: [
            new OA\Response(response: 200, description: 'Current account', content: new OA\JsonContent(ref: '#/components/schemas/User')),
            new OA\Response(response: 401, ref: '#/components/responses/Unauthorized')
        ]
    )]
    public function me()
    {
    }
}
