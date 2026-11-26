const books = [
    { id: 1, title: 'The Hobbit', authorId: 1, genre: 'fantasy', year: 1937 },
    { id: 2, title: 'The Lord of the Rings', authorId: 1, genre: 'fantasy', year: 1954 },
    { id: 3, title: '1984', authorId: 2, genre: 'dystopia', year: 1949 },
    { id: 4, title: 'Animal Farm', authorId: 2, genre: 'satire', year: 1945 },
    { id: 5, title: 'Clean Architecture', authorId: 3, genre: 'programming', year: 2017 },
    { id: 6, title: 'Node.js Design Patterns', authorId: 4, genre: 'programming', year: 2014 }
];

function getAll() {
    return books;
}

function getById(id) {
    return books.find(b => b.id === id);
}

function getByAuthorId(authorId) {
    return books.filter(b => b.authorId === authorId);
}

function create(data) {
    const nextId = books.length ? Math.max(...books.map(b => b.id)) + 1 : 1;
    const book = {
        id: nextId,
        title: data.title,
        authorId: data.authorId,
        genre: data.genre,
        year: data.year
    };
    books.push(book);
    return book;
}

function update(id, data) {
    const book = getById(id);
    if (!book) return null;
    Object.assign(book, data);
    return book;
}

function remove(id) {
    const index = books.findIndex(b => b.id === id);
    if (index === -1) return null;
    return books.splice(index, 1)[0];
}

module.exports = { getAll, getById, getByAuthorId, create, update, remove };
