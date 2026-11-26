const bookModel = require('../models/bookModel');
const authorModel = require('../models/authorModel');

// GET /api/books?genre=...&year=...
function getAllBooks(req, res) {
    const { genre, year } = req.query;
    let result = bookModel.getAll();

    if (genre) {
        result = result.filter(b => b.genre.toLowerCase() === String(genre).toLowerCase());
    }
    if (year) {
        result = result.filter(b => b.year === Number(year));
    }

    res.json(result);
}

// GET /api/books/search?title=...
function searchBooks(req, res) {
    const { title } = req.query;

    if (!title) {
        return res.status(400).json({ error: 'Query parameter "title" is required' });
    }

    const text = String(title).toLowerCase();
    const result = bookModel.getAll().filter(b => b.title.toLowerCase().includes(text));
    res.json(result);
}

// GET /api/books/:id
function getBookById(req, res) {
    const id = Number(req.params.id);
    const book = bookModel.getById(id);

    if (!book) {
        return res.status(404).json({ error: 'Book not found' });
    }
    res.json(book);
}

// POST /api/books
function createBook(req, res) {
    const { title, authorId, genre, year } = req.body || {};

    if (!title || !genre || authorId === undefined || year === undefined) {
        return res.status(400).json({
            error: 'Fields title, authorId, genre and year are required'
        });
    }

    if (typeof title !== 'string' || typeof genre !== 'string' ||
        !Number.isInteger(authorId) || !Number.isInteger(year)) {
        return res.status(400).json({
            error: 'title and genre must be strings, authorId and year must be integers'
        });
    }

    // Задание 8.3: нельзя добавить книгу с несуществующим автором
    if (!authorModel.getById(authorId)) {
        return res.status(400).json({ error: 'Author does not exist' });
    }

    const book = bookModel.create({ title, authorId, genre, year });
    res.status(201).json(book);
}

// PATCH /api/books/:id
function updateBook(req, res) {
    const id = Number(req.params.id);
    const book = bookModel.getById(id);

    if (!book) {
        return res.status(404).json({ error: 'Book not found' });
    }

    const body = req.body || {};
    const changes = {};

    if (body.title !== undefined) {
        if (typeof body.title !== 'string' || !body.title) {
            return res.status(400).json({ error: 'title must be a non-empty string' });
        }
        changes.title = body.title;
    }
    if (body.genre !== undefined) {
        if (typeof body.genre !== 'string' || !body.genre) {
            return res.status(400).json({ error: 'genre must be a non-empty string' });
        }
        changes.genre = body.genre;
    }
    if (body.year !== undefined) {
        if (!Number.isInteger(body.year)) {
            return res.status(400).json({ error: 'year must be an integer' });
        }
        changes.year = body.year;
    }
    if (body.authorId !== undefined) {
        if (!Number.isInteger(body.authorId) || !authorModel.getById(body.authorId)) {
            return res.status(400).json({ error: 'Author does not exist' });
        }
        changes.authorId = body.authorId;
    }

    if (Object.keys(changes).length === 0) {
        return res.status(400).json({ error: 'No valid fields to update' });
    }

    res.json(bookModel.update(id, changes));
}

// DELETE /api/books/:id
function deleteBook(req, res) {
    const id = Number(req.params.id);
    const deleted = bookModel.remove(id);

    if (!deleted) {
        return res.status(404).json({ error: 'Book not found' });
    }
    res.json({ message: 'Book deleted', book: deleted });
}

// GET /api/statistics
function getStatistics(req, res) {
    const books = bookModel.getAll();
    const genres = new Set(books.map(b => b.genre));

    let newest = null;
    let oldest = null;
    for (const book of books) {
        if (!newest || book.year > newest.year) newest = book;
        if (!oldest || book.year < oldest.year) oldest = book;
    }

    res.json({
        booksCount: books.length,
        authorsCount: authorModel.getAll().length,
        genresCount: genres.size,
        newestBook: newest,
        oldestBook: oldest
    });
}

module.exports = {
    getAllBooks,
    searchBooks,
    getBookById,
    createBook,
    updateBook,
    deleteBook,
    getStatistics
};
