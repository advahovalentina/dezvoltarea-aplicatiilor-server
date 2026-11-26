const http = require('http');

const PORT = 3000;

// Данные студента
const student = {
    name: 'Valentina A',
    group: 'ВАША_ГРУППА',
    speciality: 'Applied Informatics'
};

// Данные для /api/courses
const courses = [
    { title: 'Web Development', teacher: 'Petrov P.P.', credits: 5 },
    { title: 'Databases', teacher: 'Sidorova A.A.', credits: 4 },
    { title: 'Algorithms', teacher: 'Smirnov S.S.', credits: 6 }
];

// Текущая дата и время в формате ДД.ММ.ГГГГ ЧЧ:ММ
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

const server = http.createServer((req, res) => {

    // Логирование каждого запроса: HTTP Method | URL | Date and Time
    console.log(`${req.method} ${req.url} | ${getDateTime()}`);

    if (req.method === 'GET' && req.url === '/') {
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.end('Hello from Node.js server!');
    }
    else if (req.method === 'GET' && req.url === '/about') {
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.end('About: simple HTTP server built with Node.js (lab work #1)');
    }
    else if (req.method === 'GET' && req.url === '/student') {
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.end(`Student: ${student.name}, group: ${student.group}`);
    }
    else if (req.method === 'GET' && req.url === '/api/student') {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify(student));
    }
    else if (req.method === 'GET' && req.url === '/time') {
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.end(`Current date and time: ${getDateTime()}`);
    }
    else if (req.method === 'GET' && req.url === '/api/courses') {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify(courses));
    }
    // Собственный маршрут
    else if (req.method === 'GET' && req.url === '/api/motto') {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ motto: 'Learn, build, repeat!' }));
    }
    else {
        // Настоящий HTTP-статус 404
        res.statusCode = 404;
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.end('404 - Page not found');
    }
});

server.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});
