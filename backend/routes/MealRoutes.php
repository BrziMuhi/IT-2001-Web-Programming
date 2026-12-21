<?php

Flight::route('GET /meals/random', function () {
    Flight::json(Flight::meal_service()->random_recipe());
});
