import './bootstrap';

const STORAGE_KEY = 'library-demo-loans-v1';

const state = {
    books: [],
    graphBooks: [],
    authors: [],
    categories: [],
    loans: readLoans(),
    selectedBookId: null,
    search: '',
    category: 'all',
    activeRouteDemo: 'restBooks',
    routeResponses: {},
    routeLoading: '',
    activeScenario: 'catalog',
    activeApi: 'graphql',
    loading: true,
    error: '',
    notice: '',
};

const queries = {
    catalog: `query CatalogCards {
  books {
    id
    title
    published_year
    author { name }
    category { name }
  }
}`,
    detail: `query BookDetail($id: ID!) {
  book(id: $id) {
    id
    title
    description
    published_year
    author { name bio }
    category { name }
  }
}`,
    nested: `query NestedCatalog {
  books {
    title
    author { name }
    category { name }
  }
}`,
};

const routeDemos = {
    restBooks: {
        badge: 'GET',
        title: 'REST books',
        route: '/api/books',
        explanation: 'REST uses a resource endpoint. This calls BookController@index and returns the server-defined book shape.',
        request: 'GET /api/books',
        run: () => requestJson('/api/books'),
    },
    restAuthors: {
        badge: 'GET',
        title: 'REST authors',
        route: '/api/authors',
        explanation: 'A separate REST endpoint returns author resources. This is clear, but a screen may need extra requests for related data.',
        request: 'GET /api/authors',
        run: () => requestJson('/api/authors'),
    },
    restCategories: {
        badge: 'GET',
        title: 'REST categories',
        route: '/api/categories',
        explanation: 'Another resource endpoint returns categories. REST groups operations around resources.',
        request: 'GET /api/categories',
        run: () => requestJson('/api/categories'),
    },
    graphCompact: {
        badge: 'POST',
        title: 'GraphQL compact',
        route: '/graphql',
        explanation: 'GraphQL uses one endpoint. The query asks only for id, title, and year to reduce over-fetching.',
        request: 'POST /graphql\n\nquery { books { id title published_year } }',
        run: () => requestJson('/graphql', {
            method: 'POST',
            body: JSON.stringify({
                query: 'query { books { id title published_year } }',
            }),
        }),
    },
    graphNested: {
        badge: 'POST',
        title: 'GraphQL nested',
        route: '/graphql',
        explanation: 'The same endpoint can return nested author and category data in one query to reduce under-fetching.',
        request: `POST /graphql\n\n${queries.nested}`,
        run: () => requestJson('/graphql', {
            method: 'POST',
            body: JSON.stringify({ query: queries.nested }),
        }),
    },
};

const app = document.querySelector('#app');

function readLoans() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
        return [];
    }
}

function saveLoans() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.loans));
}

function escapeHtml(value = '') {
    return String(value)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;');
}

function bytes(value) {
    return new Blob([JSON.stringify(value)]).size;
}

function countFields(value) {
    if (Array.isArray(value)) {
        return value.reduce((total, item) => total + countFields(item), 0);
    }

    if (value && typeof value === 'object') {
        return Object.values(value).reduce((total, item) => total + 1 + countFields(item), 0);
    }

    return 0;
}

function formatDate(value) {
    return new Intl.DateTimeFormat('en', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
    }).format(new Date(value));
}

function addDays(days) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date.toISOString();
}

async function requestJson(url, options = {}) {
    const response = await fetch(url, {
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            ...options.headers,
        },
        ...options,
    });
    const data = await response.json();

    if (!response.ok || data.errors) {
        const message = data.message || data.errors?.[0]?.message || Object.values(data.errors || {}).flat().join(' ');
        throw new Error(message || 'Request failed');
    }

    return data;
}

async function loadData() {
    state.loading = true;
    state.error = '';
    render();

    try {
        const [books, graphResponse, authors, categories] = await Promise.all([
            requestJson('/api/books'),
            requestJson('/graphql', {
                method: 'POST',
                body: JSON.stringify({ query: queries.catalog }),
            }),
            requestJson('/api/authors'),
            requestJson('/api/categories'),
        ]);

        state.books = books;
        state.graphBooks = graphResponse.data.books;
        state.authors = authors;
        state.categories = categories;
        state.selectedBookId = state.selectedBookId || books[0]?.id || null;
    } catch (error) {
        state.error = error.message;
    } finally {
        state.loading = false;
        render();
    }
}

function selectedBook() {
    return state.books.find((book) => String(book.id) === String(state.selectedBookId)) || state.books[0] || null;
}

function activeLoanFor(bookId) {
    return state.loans.find((loan) => String(loan.bookId) === String(bookId) && loan.status === 'borrowed');
}

function activeLoans() {
    return state.loans.filter((loan) => loan.status === 'borrowed');
}

function returnedLoans() {
    return state.loans.filter((loan) => loan.status === 'returned');
}

function filteredBooks() {
    const keyword = state.search.trim().toLowerCase();

    return state.books.filter((book) => {
        const matchesKeyword = !keyword || [book.title, book.author?.name, book.category?.name, book.published_year]
            .join(' ')
            .toLowerCase()
            .includes(keyword);
        const matchesCategory = state.category === 'all' || String(book.category?.id || book.category_id) === state.category;

        return matchesKeyword && matchesCategory;
    });
}

function borrowBook(bookId) {
    const book = state.books.find((item) => String(item.id) === String(bookId));

    if (!book || activeLoanFor(bookId)) {
        return;
    }

    state.loans = [
        {
            id: `${bookId}-${Date.now()}`,
            bookId: String(bookId),
            borrowedAt: new Date().toISOString(),
            dueAt: addDays(14),
            status: 'borrowed',
        },
        ...state.loans,
    ];
    state.notice = `Borrowed "${book.title}". Due date is ${formatDate(state.loans[0].dueAt)}.`;
    saveLoans();
    render();
}

function returnBook(bookId) {
    const book = state.books.find((item) => String(item.id) === String(bookId));
    state.loans = state.loans.map((loan) => {
        if (String(loan.bookId) === String(bookId) && loan.status === 'borrowed') {
            return {
                ...loan,
                status: 'returned',
                returnedAt: new Date().toISOString(),
            };
        }

        return loan;
    });
    state.notice = `Returned "${book?.title || 'book'}" successfully.`;
    saveLoans();
    render();
}

function setSearch(value) {
    state.search = value;
    render();
}

function setCategory(value) {
    state.category = value;
    render();
}

function selectBook(id) {
    state.selectedBookId = id;
    render();
}

function setScenario(value) {
    state.activeScenario = value;
    render();
}

function setApi(value) {
    state.activeApi = value;
    render();
}

async function runRouteDemo(key) {
    state.activeRouteDemo = key;
    state.routeLoading = key;
    state.error = '';
    render();

    try {
        const data = await routeDemos[key].run();
        state.routeResponses = {
            ...state.routeResponses,
            [key]: data,
        };
    } catch (error) {
        state.error = error.message;
    } finally {
        state.routeLoading = '';
        render();
    }
}

async function addBook(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);

    try {
        const book = await requestJson('/api/books', {
            method: 'POST',
            body: JSON.stringify({
                title: form.get('title'),
                description: form.get('description'),
                published_year: Number(form.get('published_year')),
                author_id: Number(form.get('author_id')),
                category_id: Number(form.get('category_id')),
            }),
        });

        state.notice = `Added "${book.title}" through REST POST /api/books.`;
        state.selectedBookId = book.id;
        event.currentTarget.reset();
        await loadData();
    } catch (error) {
        state.error = error.message;
        render();
    }
}

function restPayload() {
    const book = selectedBook();
    return state.activeScenario === 'detail' ? (book || {}) : state.books;
}

function graphPayload() {
    const book = selectedBook();

    if (state.activeScenario === 'detail' && book) {
        return {
            id: book.id,
            title: book.title,
            description: book.description,
            published_year: book.published_year,
            author: {
                name: book.author?.name,
                bio: book.author?.bio,
            },
            category: {
                name: book.category?.name,
            },
        };
    }

    return state.graphBooks;
}

function activePayload() {
    return state.activeApi === 'rest' ? restPayload() : graphPayload();
}

function activeRequest() {
    const book = selectedBook();

    if (state.activeApi === 'rest') {
        return state.activeScenario === 'detail' ? `GET /api/books/${book?.id || 1}` : 'GET /api/books';
    }

    return state.activeScenario === 'detail'
        ? `POST /graphql\n\n${queries.detail}\n\nvariables: { "id": "${book?.id || 1}" }`
        : `POST /graphql\n\n${queries.catalog}`;
}

function scenarioCopy() {
    if (state.activeScenario === 'detail') {
        return {
            title: 'Book Detail Screen',
            need: 'title, description, year, author bio, category',
        };
    }

    return {
        title: 'Catalog Screen',
        need: 'title, year, author name, category name',
    };
}

function stat(label, value, caption) {
    return `
        <article class="stat-card">
            <span>${label}</span>
            <strong>${value}</strong>
            <small>${caption}</small>
        </article>
    `;
}

function renderHero() {
    return `
        <header class="hero">
            <nav class="top-nav">
                <strong>LibraCore</strong>
                <div>
                    <a href="#catalog">Catalog</a>
                    <a href="#loans">Borrowing</a>
                    <a href="#api-lab">REST vs GraphQL</a>
                </div>
            </nav>
            <section class="hero-grid">
                <div>
                    <p class="eyebrow">Library user portal</p>
                    <h1>Find, borrow, and return books from one library dashboard.</h1>
                    <p class="hero-copy">
                        A complete user-facing library page backed by Laravel REST routes and Lighthouse GraphQL queries for the API design demo.
                    </p>
                    <div class="hero-actions">
                        <a href="#catalog">Browse books</a>
                        <a href="#api-lab">View API demo</a>
                    </div>
                </div>
                <div class="member-card">
                    <span>Current reader</span>
                    <strong>Demo Student</strong>
                    <dl>
                        <div><dt>Borrowed</dt><dd>${activeLoans().length}</dd></div>
                        <div><dt>Returned</dt><dd>${returnedLoans().length}</dd></div>
                        <div><dt>Loan period</dt><dd>14 days</dd></div>
                    </dl>
                </div>
            </section>
        </header>
    `;
}

function renderStats() {
    const authorCount = new Set(state.books.map((book) => book.author?.name)).size;
    const categoryCount = new Set(state.books.map((book) => book.category?.name)).size;

    return `
        <section class="stats-grid library-stats">
            ${stat('Books', state.books.length, 'available in catalog')}
            ${stat('Authors', authorCount, 'linked to books')}
            ${stat('Categories', categoryCount, 'browse sections')}
            ${stat('Active loans', activeLoans().length, 'borrowed by reader')}
        </section>
    `;
}

function renderCatalog() {
    const books = filteredBooks();

    return `
        <section class="library-layout" id="catalog">
            <article class="panel catalog-panel">
                <div class="panel-head">
                    <div>
                        <p class="eyebrow">Catalog</p>
                        <h2>Available books</h2>
                    </div>
                    <div class="catalog-tools">
                        <input class="search-input" id="searchInput" value="${escapeHtml(state.search)}" placeholder="Search title, author, category">
                        <select id="categoryFilter">
                            <option value="all">All categories</option>
                            ${state.categories.map((category) => `
                                <option value="${category.id}" ${state.category === String(category.id) ? 'selected' : ''}>
                                    ${escapeHtml(category.name)}
                                </option>
                            `).join('')}
                        </select>
                    </div>
                </div>
                <div class="book-grid">
                    ${books.length ? books.map(renderBookCard).join('') : '<div class="empty-state">No books match your filters.</div>'}
                </div>
            </article>
            ${renderBookDetail()}
        </section>
    `;
}

function renderBookCard(book) {
    const isSelected = String(book.id) === String(state.selectedBookId);
    const loan = activeLoanFor(book.id);

    return `
        <button class="book-card ${isSelected ? 'active' : ''}" type="button" data-action="select-book" data-id="${book.id}">
            <span class="book-cover">${escapeHtml(book.title).slice(0, 1)}</span>
            <span class="book-meta">
                <strong>${escapeHtml(book.title)}</strong>
                <small>${escapeHtml(book.author?.name)} - ${book.published_year}</small>
                <em>${escapeHtml(book.category?.name)}</em>
            </span>
            <span class="availability ${loan ? 'borrowed' : 'available'}">${loan ? 'Borrowed' : 'Available'}</span>
        </button>
    `;
}

function renderBookDetail() {
    const book = selectedBook();

    if (!book) {
        return '<article class="panel detail-panel"><div class="empty-state">Select a book to view details.</div></article>';
    }

    const loan = activeLoanFor(book.id);

    return `
        <article class="panel detail-panel">
            <p class="eyebrow">Selected book</p>
            <h2>${escapeHtml(book.title)}</h2>
            <p class="detail-copy">${escapeHtml(book.description)}</p>
            <dl class="detail-grid">
                <div><dt>Author</dt><dd>${escapeHtml(book.author?.name)}</dd></div>
                <div><dt>Category</dt><dd>${escapeHtml(book.category?.name)}</dd></div>
                <div><dt>Published</dt><dd>${book.published_year}</dd></div>
                <div><dt>Status</dt><dd>${loan ? `Due ${formatDate(loan.dueAt)}` : 'Ready to borrow'}</dd></div>
            </dl>
            <div class="detail-actions">
                ${loan
                    ? `<button class="secondary-button" type="button" data-action="return-book" data-id="${book.id}">Return book</button>`
                    : `<button class="primary-button" type="button" data-action="borrow-book" data-id="${book.id}">Borrow this book</button>`
                }
                <span>REST detail route: <code>/api/books/${book.id}</code></span>
            </div>
        </article>
    `;
}

function renderLoans() {
    const active = activeLoans();

    return `
        <section class="loan-layout" id="loans">
            <article class="panel">
                <div class="panel-head">
                    <div>
                        <p class="eyebrow">Borrow and return</p>
                        <h2>My current loans</h2>
                    </div>
                    <span class="method-pill">Frontend loan workflow</span>
                </div>
                <div class="loan-list">
                    ${active.length ? active.map(renderLoanRow).join('') : '<div class="empty-state">No active loans. Borrow a book from the catalog.</div>'}
                </div>
            </article>
            <article class="panel">
                <div class="panel-head">
                    <div>
                        <p class="eyebrow">History</p>
                        <h2>Returned books</h2>
                    </div>
                </div>
                <div class="loan-list compact">
                    ${returnedLoans().length ? returnedLoans().slice(0, 5).map(renderLoanRow).join('') : '<div class="empty-state">Returned books will appear here.</div>'}
                </div>
            </article>
        </section>
    `;
}

function renderLoanRow(loan) {
    const book = state.books.find((item) => String(item.id) === String(loan.bookId));

    return `
        <div class="loan-row">
            <div>
                <strong>${escapeHtml(book?.title || 'Unknown book')}</strong>
                <small>${loan.status === 'borrowed' ? `Borrowed ${formatDate(loan.borrowedAt)} - due ${formatDate(loan.dueAt)}` : `Returned ${formatDate(loan.returnedAt)}`}</small>
            </div>
            ${loan.status === 'borrowed'
                ? `<button type="button" data-action="return-book" data-id="${loan.bookId}">Return</button>`
                : '<span class="returned-pill">Done</span>'
            }
        </div>
    `;
}

function renderRouteTester() {
    const activeDemo = routeDemos[state.activeRouteDemo];
    const activeResponse = state.routeResponses[state.activeRouteDemo];

    return `
        <section class="route-demo panel" id="api-lab">
            <div class="panel-head">
                <div>
                    <p class="eyebrow">API Presentation Lab</p>
                    <h2>Live REST routes and GraphQL queries</h2>
                </div>
                <span class="method-pill">Required topic demo</span>
            </div>

            <div class="route-demo-grid">
                <div class="route-buttons">
                    ${Object.entries(routeDemos).map(([key, demo]) => `
                        <button class="route-demo-button ${state.activeRouteDemo === key ? 'active' : ''}" type="button" data-action="route-demo" data-value="${key}">
                            <span class="route-badge">${demo.badge}</span>
                            <strong>${demo.title}</strong>
                            <small>${demo.route}</small>
                        </button>
                    `).join('')}
                </div>

                <article class="route-output">
                    <div class="route-output-head">
                        <div>
                            <p class="eyebrow">${activeDemo.route}</p>
                            <h3>${activeDemo.title}</h3>
                        </div>
                        <strong>${activeResponse ? `${bytes(activeResponse)} B` : 'Not run'}</strong>
                    </div>
                    <p class="route-explanation">${activeDemo.explanation}</p>
                    <pre class="request-pre">${escapeHtml(activeDemo.request)}</pre>
                    <pre>${escapeHtml(
                        state.routeLoading
                            ? 'Calling API route...'
                            : activeResponse
                                ? JSON.stringify(activeResponse, null, 2)
                                : 'Click a route to call the real backend.',
                    )}</pre>
                </article>
            </div>
        </section>
    `;
}

function renderApiComparison() {
    const text = scenarioCopy();
    const rest = restPayload();
    const graph = graphPayload();
    const restBytes = bytes(rest);
    const graphBytes = bytes(graph);
    const saved = restBytes ? Math.max(0, Math.round(((restBytes - graphBytes) / restBytes) * 100)) : 0;

    return `
        <section class="api-lab">
            <div class="lab-head">
                <div>
                    <p class="eyebrow">REST vs GraphQL comparison</p>
                    <h2>${text.title}</h2>
                </div>
                <div class="need-card">
                    <span>Frontend needs</span>
                    <strong>${text.need}</strong>
                </div>
            </div>

            <div class="lab-controls">
                <div class="segmented">
                    <button class="${state.activeScenario === 'catalog' ? 'active' : ''}" type="button" data-action="scenario" data-value="catalog">Catalog</button>
                    <button class="${state.activeScenario === 'detail' ? 'active' : ''}" type="button" data-action="scenario" data-value="detail">Detail</button>
                </div>
                <div class="segmented dark">
                    <button class="${state.activeApi === 'graphql' ? 'active' : ''}" type="button" data-action="api" data-value="graphql">GraphQL</button>
                    <button class="${state.activeApi === 'rest' ? 'active' : ''}" type="button" data-action="api" data-value="rest">REST</button>
                </div>
            </div>

            <div class="metrics-row">
                ${stat('REST payload', `${restBytes} B`, `${countFields(rest)} fields returned`)}
                ${stat('GraphQL payload', `${graphBytes} B`, `${countFields(graph)} fields requested`)}
                ${stat('Efficiency', `${saved}%`, 'smaller selected response')}
            </div>

            <div class="code-grid">
                <article class="code-panel">
                    <p class="eyebrow">${state.activeApi === 'rest' ? 'REST endpoint' : 'GraphQL operation'}</p>
                    <h3>Request</h3>
                    <pre>${escapeHtml(activeRequest())}</pre>
                </article>
                <article class="code-panel">
                    <p class="eyebrow">Response shape</p>
                    <h3>Returned data</h3>
                    <pre>${escapeHtml(JSON.stringify(activePayload(), null, 2))}</pre>
                </article>
            </div>
        </section>
    `;
}

function renderAddBook() {
    return `
        <section class="panel add-panel">
            <div class="panel-head">
                <div>
                    <p class="eyebrow">Admin REST mutation</p>
                    <h2>Add a book through POST /api/books</h2>
                </div>
                <span class="method-pill">REST create</span>
            </div>
            <form id="bookForm" class="book-form">
                <label>
                    <span>Title</span>
                    <input name="title" placeholder="Designing Data-Intensive Applications" required>
                </label>
                <label>
                    <span>Description</span>
                    <textarea name="description" rows="3" placeholder="Short summary for the book detail view" required></textarea>
                </label>
                <div class="form-grid">
                    <label>
                        <span>Year</span>
                        <input name="published_year" type="number" min="1000" max="2100" value="2024" required>
                    </label>
                    <label>
                        <span>Author</span>
                        <select name="author_id" required>
                            ${state.authors.map((author) => `<option value="${author.id}">${escapeHtml(author.name)}</option>`).join('')}
                        </select>
                    </label>
                    <label>
                        <span>Category</span>
                        <select name="category_id" required>
                            ${state.categories.map((category) => `<option value="${category.id}">${escapeHtml(category.name)}</option>`).join('')}
                        </select>
                    </label>
                </div>
                <button class="primary-button" type="submit">Create book</button>
            </form>
        </section>
    `;
}

function renderConcepts() {
    return `
        <section class="concept-grid">
            <article class="concept-card"><span>REST</span><strong>Multiple resource endpoints</strong></article>
            <article class="concept-card"><span>GraphQL</span><strong>One endpoint, selected fields</strong></article>
            <article class="concept-card"><span>Over-fetching</span><strong>REST can return extra fields</strong></article>
            <article class="concept-card"><span>Under-fetching</span><strong>GraphQL nested query helps</strong></article>
        </section>
    `;
}

function bindEvents() {
    document.querySelector('#searchInput')?.addEventListener('input', (event) => setSearch(event.target.value));
    document.querySelector('#categoryFilter')?.addEventListener('change', (event) => setCategory(event.target.value));
    document.querySelector('#bookForm')?.addEventListener('submit', addBook);

    document.querySelectorAll('[data-action="select-book"]').forEach((button) => {
        button.addEventListener('click', () => selectBook(button.dataset.id));
    });
    document.querySelectorAll('[data-action="borrow-book"]').forEach((button) => {
        button.addEventListener('click', () => borrowBook(button.dataset.id));
    });
    document.querySelectorAll('[data-action="return-book"]').forEach((button) => {
        button.addEventListener('click', () => returnBook(button.dataset.id));
    });
    document.querySelectorAll('[data-action="route-demo"]').forEach((button) => {
        button.addEventListener('click', () => runRouteDemo(button.dataset.value));
    });
    document.querySelectorAll('[data-action="scenario"]').forEach((button) => {
        button.addEventListener('click', () => setScenario(button.dataset.value));
    });
    document.querySelectorAll('[data-action="api"]').forEach((button) => {
        button.addEventListener('click', () => setApi(button.dataset.value));
    });
}

function render() {
    app.innerHTML = `
        <main>
            ${renderHero()}
            <div class="page-shell">
                ${state.error ? `<div class="alert">${escapeHtml(state.error)}</div>` : ''}
                ${state.notice ? `<div class="notice global-notice">${escapeHtml(state.notice)}</div>` : ''}
                ${state.loading ? '<section class="panel loading">Loading library data from REST and GraphQL...</section>' : `
                    ${renderStats()}
                    ${renderCatalog()}
                    ${renderLoans()}
                    ${renderRouteTester()}
                    ${renderApiComparison()}
                    ${renderAddBook()}
                    ${renderConcepts()}
                `}
            </div>
        </main>
    `;
    bindEvents();
}

render();
loadData();
