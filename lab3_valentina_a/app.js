const express = require('express');
const path = require('path');
const logger = require('./middleware/logger');
const courseRoutes = require('./routes/courseRoutes');

const app = express();
const PORT = 3000;

// Данные, доступные во всех шаблонах (используются в header и footer)
app.locals.appName = 'Система управления учебными курсами';
app.locals.student = {
    name: 'Valentina A',
    group: 'ВАША_ГРУППА'
};

// Настройка EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Статические файлы (CSS)
app.use(express.static(path.join(__dirname, 'public')));

// Логирование запросов (подключено до маршрутов)
app.use(logger);

// Обработка данных HTML-форм
app.use(express.urlencoded({ extended: true }));

// Маршруты
app.get('/', (req, res) => {
    res.redirect('/courses');
});
app.use('/courses', courseRoutes);

// Несуществующий маршрут
app.use((req, res) => {
    res.status(404).render('404', {
        title: '404 Not Found',
        message: 'Страница не найдена',
        url: req.originalUrl
    });
});

// Внутренняя ошибка (stack trace пользователю не показывается)
app.use((err, req, res, next) => {
    console.error(err);
    if (res.headersSent) {
        return next(err);
    }
    res.status(500).render('error', {
        title: 'Ошибка сервера',
        message: 'Произошла внутренняя ошибка приложения. Попробуйте позже.'
    });
});

app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});
