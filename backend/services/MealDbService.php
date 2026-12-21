<?php
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../utils/Logger.php';
require_once __DIR__ . '/../utils/exceptions.php';

class MealDbService
{
    public function random_recipe()
    {
        $key = Config::MEALDB_KEY();
        if ($key === '') {
            $this->unavailable('Missing API key');
        }
        Logger::info('TheMealDB GET random.php');
        $url = 'https://www.themealdb.com/api/json/v1/' . rawurlencode($key) . '/random.php';
        $curl = curl_init($url);
        curl_setopt_array($curl, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => 5
        ]);
        $raw = curl_exec($curl);
        $status = curl_getinfo($curl, CURLINFO_HTTP_CODE);
        if ($raw === false || $status !== 200) {
            $this->unavailable("HTTP $status, cURL " . curl_errno($curl));
        }

        $meal = json_decode($raw, true)['meals'][0] ?? null;
        if (empty($meal['strMeal']) || empty($meal['strInstructions'])) {
            $this->unavailable('Missing recipe data');
        }

        $ingredients = [];
        for ($i = 1; $i <= 20; $i++) {
            $ingredient = trim($meal["strIngredient$i"] ?? '');
            if ($ingredient !== '') {
                $measure = $meal["strMeasure$i"] ?? '';
                $ingredients[] = trim("$measure $ingredient");
            }
        }
        return [
            'name' => $meal['strMeal'],
            'cuisine' => $meal['strArea'] ?? '',
            'image' => $meal['strMealThumb'] ?? '',
            'ingredients' => $ingredients,
            'instructions' => $meal['strInstructions'],
            'source' => 'TheMealDB'
        ];
    }

    private function unavailable($reason)
    {
        Logger::error("TheMealDB random recipe failed: $reason");
        throw new ServiceUnavailableException('Recipe suggestions are unavailable right now.');
    }
}
