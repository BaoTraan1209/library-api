<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Book;
class BookController extends Controller
{
    public function index()
    {
        return Book::with('author', 'category')->latest()->get();
    }

    public function show(string $id)
    {
        return Book::with('author', 'category')->findOrFail($id);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string'],
            'published_year' => ['required', 'integer', 'min:1000', 'max:2100'],
            'author_id' => ['required', 'exists:authors,id'],
            'category_id' => ['required', 'exists:categories,id'],
        ]);

        $book = Book::create($data)->load('author', 'category');

        return response()->json($book, 201);
    }

    public function update(Request $request, string $id)
    {
        $book = Book::findOrFail($id);
        $data = $request->validate([
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['sometimes', 'required', 'string'],
            'published_year' => ['sometimes', 'required', 'integer', 'min:1000', 'max:2100'],
            'author_id' => ['sometimes', 'required', 'exists:authors,id'],
            'category_id' => ['sometimes', 'required', 'exists:categories,id'],
        ]);

        $book->update($data);

        return response()->json($book->load('author', 'category'));
    }

    public function destroy(string $id)
    {
        Book::destroy($id);
        return response()->json(['message' => 'Book deleted']);
    }
}
