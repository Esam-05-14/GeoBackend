<?php

namespace Database\Factories;

use App\Models\SavedFact;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<SavedFact>
 */
class SavedFactFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'city_name' => $this->faker->city(),
        'latitude' => $this->faker->latitude(-60, 70),
        'longitude' => $this->faker->longitude(-180, 180),
        'fact_title' => 'Landmark: ' . ucfirst($this->faker->words(2, true)),
        'fact_snippet' => $this->faker->paragraph(2),
        ];
    }
}
