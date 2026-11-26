const { HttpError } = require('./errorHandler');

// Аутентификация: "кто ты?" — есть ли пользователь в сессии
function isAuthenticated(req, res, next) {
    if (req.session && req.session.user) return next();
    if (req.accepts(['html', 'json']) === 'json') {
        return next(new HttpError(401, 'Необходимо выполнить вход'));
    }
    return res.redirect('/login');
}

// Авторизация: "что тебе можно?" — роль admin
function isAdmin(req, res, next) {
    if (!req.session || !req.session.user) {
        if (req.accepts(['html', 'json']) === 'json') {
            return next(new HttpError(401, 'Необходимо выполнить вход'));
        }
        return res.redirect('/login');
    }
    if (req.session.user.role !== 'admin') {
        return next(new HttpError(403, 'Недостаточно прав для выполнения действия'));
    }
    return next();
}

module.exports = { isAuthenticated, isAdmin };
