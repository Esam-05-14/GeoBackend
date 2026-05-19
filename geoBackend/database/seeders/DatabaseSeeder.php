<?php

namespace Database\Seeders;

use App\Models\Collection;
use App\Models\SavedFact;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use PhpParser\ErrorHandler\Collecting;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // User::factory(10)->create();

        User::factory()->create([
            'name' => 'Admin User',
            'email' => 'admin@example.com',
            'password' => Hash::make('password'),
            'role' => 'admin',
        ]);

        // 2. Create a standard Test User (Use this to log in from React!)
        $testUser = User::factory()->create([
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => Hash::make('password'),
            'role' => 'user',
        ]);

        // 3. Create 3 Collections for the Test User
        $collections = Collection::factory(3)->create([
            'user_id' => $testUser->id
        ]);

        // 4. Add 5 Saved Facts to EACH of those collections
        foreach ($collections as $collection) {
            for ($i = 0; $i < 5; $i++) {
                SavedFact::factory()->create([
                    'collection_id' => $collection->id,
                    'user_id' => $testUser->id,
                    'display_order' => $i, // This satisfies your drag-and-drop ordering requirement
                ]);
            }
        }

        // 5. (Optional) Create some completely random users with their own data
        User::factory(5)->create()->each(function ($user) {
            $randomCollection = Collection::factory()->create(['user_id' => $user->id]);
            SavedFact::factory(3)->create([
                'collection_id' => $randomCollection->id,
                'user_id' => $user->id,
                'display_order' => 1,
            ]);
        });
    }
}
