<?php

namespace Database\Factories;

use App\Models\Post;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Post>
 */
class PostFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $title  = rtrim(fake()->unique()->sentence(6), '.');
        $status = fake()->randomElement(['DRAFT', 'PUBLISHED']);

        return [
            'user_id'      => \App\Models\User::factory(),
            'title'        => $title,
            'slug'         => \Illuminate\Support\Str::slug($title),
            'excerpt'      => fake()->sentence(15),
            'content'      => fake()->paragraphs(4, true),
            'cover_image'  => 'https://picsum.photos/seed/'.\Illuminate\Support\Str::random(8).'/800/400',
            'status'       => $status,
            'published_at' => $status === 'PUBLISHED' ? fake()->dateTimeBetween('-30 days', 'now') : null,
        ];
    }
}
