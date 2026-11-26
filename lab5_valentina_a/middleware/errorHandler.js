// Класс HTTP-ошибки: сообщение такой ошибки безопасно показывать пользователю
class HttpError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
        this.expose = true;
    }
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
    if (res.headersSent) return next(err);

    let status = err.status || err.statusCode || 500;
    let message = err.expose ? err.message : null;

    switch (err.name) {
        case 'SequelizeUniqueConstraintError':
            status = 409;
            message = 'Запись с такими данными уже существует';
            break;
        case 'SequelizeValidationError':
            status = 400;
            message = 'Переданы некорректные данные';
            break;
        case 'SequelizeForeignKeyConstraintError':
            status = 409;
            message = 'Операция невозможна: запись связана с другими данными';
            break;
        default:
            break;
    }

    if (status >= 500) {
        // подробности (stack) — только в серверный терминал, не пользователю
        console.error(err);
        status = 500;
        message = 'Внутренняя ошибка сервера';
    }

    if (!message) {
        message = {
            400: 'Некорректный запрос',
            401: 'Необходимо выполнить вход',
            403: 'Доступ запрещён',
            404: 'Страница не найдена',
            409: 'Конфликт данных'
        }[status] || 'Ошибка';
    }

    res.status(status);

    if (req.accepts(['html', 'json']) === 'json') {
        return res.json({ error: message, status });
    }

    if (status === 403) return res.render('403', { message });
    if (status === 404) return res.render('404', { message, url: req.originalUrl });
    return res.render('error', { status, message });
}

module.exports = errorHandler;
module.exports.HttpError = HttpError;
