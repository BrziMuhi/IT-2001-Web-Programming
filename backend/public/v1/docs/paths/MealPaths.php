<?php
use OpenApi\Attributes as OA;

class MealPaths
{
    #[OA\Get(
        path: '/meals/random',
        security: [],
        summary: 'Random recipe from TheMealDB for home cooking',
        tags: ['recipes'],
        responses: [
            new OA\Response(response: 200, description: 'Recipe inspiration', content: new OA\JsonContent(properties: [
                new OA\Property(property: 'name', type: 'string'),
                new OA\Property(property: 'cuisine', type: 'string'),
                new OA\Property(property: 'image', type: 'string'),
                new OA\Property(property: 'ingredients', type: 'array', items: new OA\Items(type: 'string')),
                new OA\Property(property: 'instructions', type: 'string'),
                new OA\Property(property: 'source', type: 'string')
            ])),
            new OA\Response(response: 503, description: 'Recipe unavailable', content: new OA\JsonContent(ref: '#/components/schemas/Error'))
        ]
    )]
    public function randomRecipe()
    {
    }
}
