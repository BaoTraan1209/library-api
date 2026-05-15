<?php

use App\Http\Controllers\BookController;
use App\Http\Controllers\AuthorController;
use App\Http\Controllers\CategoryController;

Route::apiResource('books', BookController::class);

Route::apiResource('authors', AuthorController::class);

Route::apiResource('categories', CategoryController::class);
