<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Author;

class AuthorController extends Controller
{
    public function index()
    {
        return Author::withCount('books')->orderBy('name')->get();
    }

    public function show(string $id)
    {
        return Author::with('books.category')->findOrFail($id);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'bio' => ['nullable', 'string'],
        ]);

        return response()->json(Author::create($data), 201);
    }

    public function update(Request $request, string $id)
    {
        $author = Author::findOrFail($id);
        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'bio' => ['nullable', 'string'],
        ]);

        $author->update($data);

        return response()->json($author);
    }

    public function destroy(string $id)
    {
        Author::findOrFail($id)->delete();

        return response()->json(['message' => 'Author deleted']);
    }
}
