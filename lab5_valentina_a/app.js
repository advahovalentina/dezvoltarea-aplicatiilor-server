require('dotenv').config();
const path = require('path');
const http = require('http');
const express = require('express');
const session = require('express-session');
const { Server } = require('socket.io');

const { sequelize } = require('./models');
const { consoleLogger, fileLogger } = require('./middleware/logger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const courseRoutes = require('./routes/courseRoutes');
const teacherRoutes = require('./routes/teacherRoutes');
const { isAuthenticated } = require('./middleware/auth');
const { showStatistics } = require('./controllers/courseController');

if (!process.env.SESSION_SECRET) {
    console.error('Ошибка: не задан SESSION_SECRET в .env');
    process.exit(1);
}

const app = express();
const server = http.createServer(app);
const io = new Server(server);
app.set('io', io);

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// логирование
app.use(consoleLogger);
app.use(fileLogger);

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60, // 1 час
        httpOnly: true,
        sameSite: 'lax'
    }
}));

// данные для всех шаблонов
app.use((req, res, next) => {
    res.locals.currentUser = req.session.user || null;
    res.locals.flash = req.session.flash || null;
    if (req.session.flash) delete req.session.flash;
    res.locals.errors = [];
    res.locals.old = {};
    res.locals.error = null;
    res.locals.title = 'Учебные курсы';
    next();
});

app.get('/', (req, res) => res.redirect('/courses'));
app.use('/', authRoutes);
app.use('/courses', courseRoutes);
app.use('/teachers', teacherRoutes);
app.get('/statistics', isAuthenticated, showStatistics); // user и admin

app.use(notFound);      // 404 — после всех маршрутов
app.use(errorHandler);  // обработчик ошибок — последним

io.on('connection', (socket) => {
    console.log(`Socket подключен: ${socket.id}`);
});

const PORT = process.env.PORT || 3000;

sequelize.authenticate()
    .then(() => sequelize.sync())
    .then(() => {
        server.listen(PORT, () => console.log(`Сервер запущен: http://localhost:${PORT}`));
    })
    .catch((err) => {
        console.error('Не удалось подключиться к базе данных:', err.message);
        process.exit(1);
    });
