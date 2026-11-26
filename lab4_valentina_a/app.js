require('dotenv').config();
const express = require('express');
const path = require('path');
const { sequelize } = require('./models');
const logger = require('./middleware/logger');
const courseRoutes = require('./routes/courseRoutes');
const teacherRoutes = require('./routes/teacherRoutes');
const courseController = require('./controllers/courseController');

const app = express();
const PORT = process.env.PORT || 3000;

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
app.use('/teachers', teacherRoutes);
app.get('/statistics', courseController.showStatistics);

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

    let message = 'Произошла внутренняя ошибка приложения. Попробуйте позже.';
    if (/Connection|HostNotFound|HostNotReachable|AccessDenied/.test(err.name || '')) {
        message = 'Не удалось выполнить запрос к базе данных. Проверьте подключение к PostgreSQL.';
    }

    res.status(500).render('error', {
        title: 'Ошибка сервера',
        message
    });
});

// Необработанные ошибки не должны завершать приложение
process.on('unhandledRejection', err => {
    console.error('Unhandled rejection:', err);
});

async function start() {
    try {
        await sequelize.authenticate();
        console.log('Database connection established');
    } catch (err) {
        const reason = (err.parent && (err.parent.code || err.parent.message)) || err.message;
        console.error('Не удалось подключиться к базе данных PostgreSQL.');
        console.error('Проверьте, что PostgreSQL запущен, база данных создана и параметры в .env указаны верно.');
        console.error(`Причина: ${reason}`);
        process.exit(1);
    }

    try {
        // Создаёт таблицы, если их ещё нет (существующие данные не удаляет)
        await sequelize.sync();
    } catch (err) {
        console.error('Не удалось создать таблицы в базе данных.');
        console.error(`Причина: ${err.message}`);
        process.exit(1);
    }

    app.listen(PORT, () => {
        console.log(`Server is running at http://localhost:${PORT}`);
    });
}

start();
