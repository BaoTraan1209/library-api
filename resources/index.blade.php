<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <title>Library System</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.7/dist/css/bootstrap.min.css" rel="stylesheet">
    <link rel="stylesheet" href="/resources/css/app.css">

</head>
<body>
<div class="container mt-5">
    <h1 class="mb-4">
        Library System
    </h1>
    <div class="row">
        <div class="col-md-4">
            <input
                type="text"
                id="title"
                class="form-control mb-2"
                placeholder="Book title"
            >
            <textarea
                id="description"
                class="form-control mb-2"
                placeholder="Description"
            ></textarea>
            <input
                type="number"
                id="year"
                class="form-control mb-2"
                placeholder="Published Year"
            >
            <input
                type="number"
                id="author_id"
                class="form-control mb-2"
                placeholder="Author ID"
            >
            <input
                type="number"
                id="category_id"
                class="form-control mb-2"
                placeholder="Category ID"
            >
            <button
                class="btn btn-primary"
                onclick="addBook()"
            >
                Add Book
            </button>
        </div>
        <div class="col-md-8">
            <table class="table table-bordered">
                <thead>
                <tr>
                    <th>Title</th>
                    <th>Author</th>
                    <th>Category</th>
                    <th>Action</th>
                </tr>
                </thead>
                <tbody id="bookTable"></tbody>
            </table>
        </div>
    </div>
</div>
<script src="/resources/js/app.js"></script>
</body>
</html>
