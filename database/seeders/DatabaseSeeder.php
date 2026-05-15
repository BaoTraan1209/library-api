<?php

namespace Database\Seeders;

use App\Models\Author;
use App\Models\Book;
use App\Models\Category;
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
        User::firstOrCreate(
            ['email' => 'test@example.com'],
            ['name' => 'Test User', 'password' => bcrypt('password')]
        );

        $authors = collect([
            ['name' => 'Martin Fowler', 'bio' => 'Software architecture author focused on enterprise application patterns.'],
            ['name' => 'Robert C. Martin', 'bio' => 'Author and software craftsman known for clean code practices.'],
            ['name' => 'Marijn Haverbeke', 'bio' => 'Creator of Eloquent JavaScript and open web tooling.'],
        ])->map(fn ($author) => Author::firstOrCreate(['name' => $author['name']], $author));

        $categories = collect(['Architecture', 'Programming', 'Web Development'])
            ->map(fn ($name) => Category::firstOrCreate(['name' => $name]));

        $books = [
            [
                'title' => 'Patterns of Enterprise Application Architecture',
                'description' => 'A practical catalog for designing robust data-driven web applications.',
                'published_year' => 2002,
                'author_id' => $authors[0]->id,
                'category_id' => $categories[0]->id,
            ],
            [
                'title' => 'Clean Code',
                'description' => 'Principles and examples for writing maintainable application code.',
                'published_year' => 2008,
                'author_id' => $authors[1]->id,
                'category_id' => $categories[1]->id,
            ],
            [
                'title' => 'Eloquent JavaScript',
                'description' => 'A modern introduction to JavaScript and browser programming.',
                'published_year' => 2018,
                'author_id' => $authors[2]->id,
                'category_id' => $categories[2]->id,
            ],
        ];

        foreach ($books as $book) {
            Book::firstOrCreate(['title' => $book['title']], $book);
        }
    }
}
