const { HttpError } = require('./errorHandler');

module.exports = (req, res, next) => {
    next(new HttpError(404, 'Страница не найдена'));
};
