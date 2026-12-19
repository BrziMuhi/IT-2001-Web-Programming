<?php

Flight::route('GET /reservations', function () {
    $date = Flight::request()->query['date'] ?? null;
    Flight::json(Flight::reservation_service()->get_for_user(Flight::get('user'), $date));
});

Flight::route('GET /reservations/@id:[0-9]+', function ($id) {
    Flight::json(Flight::reservation_service()->get_by_id_for($id, Flight::get('user')));
});

Flight::route('POST /reservations', function () {
    $data = Flight::request()->data->getData();
    Flight::json(Flight::reservation_service()->add($data, Flight::get('user')), 201);
});

Flight::route('PUT /reservations/@id:[0-9]+', function ($id) {
    $data = Flight::request()->data->getData();
    Flight::json(Flight::reservation_service()->update($data, $id));
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('PUT /reservations/@id:[0-9]+/cancel', function ($id) {
    Flight::json(Flight::reservation_service()->cancel($id, Flight::get('user')));
});

Flight::route('DELETE /reservations/@id:[0-9]+', function ($id) {
    Flight::reservation_service()->delete($id);
    Flight::json(['message' => 'Reservation deleted.']);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('GET /users/@id:[0-9]+/reservations', function ($id) {
    Flight::json(Flight::reservation_service()->get_for_user(Flight::get('user'), null, $id));
});
