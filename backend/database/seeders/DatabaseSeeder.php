<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // User::factory(10)->create();

        $admin = \App\Models\User::create([
            'name'     => 'Admin',
            'email'    => 'admin@blog.test',
            'password' => 'password',
            'role'     => 'ADMIN',
        ]);

        $author = \App\Models\User::create([
            'name'     => 'Author',
            'email'    => 'author@blog.test',
            'password' => 'password',
            'role'     => 'AUTHOR',
        ]);

        $categories = \App\Models\Category::factory(5)->create();

        \App\Models\Post::factory(15)
            ->recycle([$admin, $author])
            ->create()
            ->each(function ($post) use ($categories) {
                $post->categories()->attach(
                    $categories->random(rand(1, 3))->pluck('id')->toArray()
                );
            });
    }
}
