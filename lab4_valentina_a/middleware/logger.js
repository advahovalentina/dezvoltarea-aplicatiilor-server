function getDateTime() {
    return new Date()
        .toLocaleString('ru-RU', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
        .replace(',', '');
}

// Выводит в консоль: HTTP Method | URL | Date and Time
function logger(req, res, next) {
    console.log(`${req.method} | ${req.originalUrl} | ${getDateTime()}`);
    next();
}

module.exports = logger;
