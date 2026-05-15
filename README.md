# LibraCore Library - RESTful vs GraphQL API Demo

Midterm project for **Web Programming & Applications - 503073**.

Topic 3: **API Design: RESTful vs GraphQL**

LibraCore is a library web application that demonstrates a dual-API backend. The same library domain data is exposed through RESTful API routes and a GraphQL endpoint. The frontend includes a user-facing library portal and an API comparison lab for presenting over-fetching and under-fetching differences.

## Features

- Browse the library catalog.
- Search books by title, author, category, or year.
- Filter books by category.
- View book details.
- Borrow and return books in the browser demo workflow.
- View current loans and returned book history.
- Demonstrate REST API routes for books, authors, and categories.
- Demonstrate GraphQL compact and nested queries.
- Compare REST and GraphQL payload size, field count, request shape, and response shape.
- Create a new book through REST `POST /api/books`.

## Tech Stack

- Backend: Laravel 12
- API ORM: Laravel Eloquent
- REST API: Laravel API Resource routes and controllers
- GraphQL: Lighthouse (`nuwave/lighthouse`)
- Frontend: Laravel Vite, vanilla JavaScript, CSS
- Database: MySQL by default, SQLite can be used for local testing
- Testing: Laravel PHPUnit test runner

## Project Structure

app/
  Http/Controllers/
    AuthorController.php
    BookController.php
    CategoryController.php
  Models/
    Author.php
    Book.php
    Category.php
database/
  migrations/
  seeders/DatabaseSeeder.php
graphql/
  schema.graphql
resources/
  css/app.css
  js/app.js
  views/app.blade.php
routes/
  api.php
  web.php

## Requirements

- PHP 8.2 or newer
- Composer
- Node.js and npm
- MySQL or SQLite

## Environment Variables

Create `.env` from `.env.example` if it does not exist:

```powershell
copy .env.example .env
```

Recommended MySQL configuration:

```env
APP_NAME=Librarry
APP_ENV=local
APP_KEY=
APP_DEBUG=true
APP_URL=http://127.0.0.1:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=library_api
DB_USERNAME=root
DB_PASSWORD=

SESSION_DRIVER=database
CACHE_STORE=database
QUEUE_CONNECTION=database
```

Optional SQLite configuration:

```env
APP_NAME=Library
APP_ENV=local
APP_KEY=
APP_DEBUG=true
APP_URL=http://127.0.0.1:8000

DB_CONNECTION=sqlite
DB_DATABASE=database/database.sqlite

SESSION_DRIVER=database
CACHE_STORE=database
QUEUE_CONNECTION=database
```

If using SQLite, create the database file first:

```powershell
New-Item -ItemType File -Force database/database.sqlite
```

## Installation

Run all commands from the project root:

```
cd G:\Web\Midterm\library-api
```

Install PHP dependencies:

```
composer install
```

Install Node dependencies:

```
npm install
```

Generate the Laravel app key:

```
php artisan key:generate
```

Run migrations and seed sample data:

```
php artisan migrate --seed
```

Build frontend assets:

```
npm run build
```

Clear compiled views if the browser shows an old UI:

```
php artisan view:clear
```

## Running the Application

Start the Laravel server:

```
php artisan serve
```

Open:

```text
http://127.0.0.1:8000
```

## Demo Workflow

Recommended video demo order:

1. Open `http://127.0.0.1:8000`.
2. Show the library portal hero section.
3. Browse the catalog.
4. Search and filter books.
5. Select a book and show its details.
6. Borrow a book.
7. Show the book under current loans.
8. Return the book.
9. Open the REST vs GraphQL section.
10. Run REST route demos.
11. Run GraphQL query demos.
12. Compare REST and GraphQL payload sizes.
13. Create a book through REST `POST /api/books`.
14. Show source code: routes, controllers, models, GraphQL schema, and frontend.
15. Run `php artisan route:list`.
16. Run `php artisan test`.

## REST vs GraphQL Demonstration Points

- REST is resource-oriented.
- GraphQL is field-oriented.
- REST uses multiple resource endpoints.
- GraphQL uses one endpoint with different query bodies.
- REST responses are usually server-defined.
- GraphQL responses are client-defined.
- Over-fetching happens when a response contains more data than the client needs.
- Under-fetching happens when one response does not contain enough related data, requiring more requests.
- GraphQL reduces over-fetching through field selection.
- GraphQL reduces under-fetching through nested queries.

## Testing

Run the Laravel test suite: ```php artisan test```

List all available routes:```php artisan route:list```

Build frontend assets:```npm run build```


## Notes About Borrowing and Returning

The borrow and return workflow is implemented in the frontend with browser `localStorage` for demonstration speed. It allows the demo video to show a complete user-facing library workflow without adding extra loan tables.

In a production version, loan records should be stored in the database and exposed through REST routes or GraphQL mutations, such as:

- `POST /api/loans`
- `PATCH /api/loans/{id}/return`
- `borrowBook` GraphQL mutation
- `returnBook` GraphQL mutation

## Limitations and Future Work

- Add persistent loan records in the database.
- Add REST endpoints for borrow and return operations.
- Add GraphQL mutations for create, update, delete, borrow, and return operations.
- Add authentication and role-based authorization.
- Add API feature tests for REST endpoints.
- Add GraphQL query and mutation tests.
- Add pagination and server-side filtering for larger book catalogs.

## Useful Files for Presentation

- `routes/api.php`
- `app/Http/Controllers/BookController.php`
- `app/Http/Controllers/AuthorController.php`
- `app/Http/Controllers/CategoryController.php`
- `app/Models/Book.php`
- `app/Models/Author.php`
- `app/Models/Category.php`
- `graphql/schema.graphql`
- `resources/js/app.js`
- `resources/css/app.css`

