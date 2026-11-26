const fs = require('fs');
const path = require('path');
const morgan = require('morgan');

const logDir = path.join(__dirname, '..', 'logs');
fs.mkdirSync(logDir, { recursive: true });
const stream = fs.createWriteStream(path.join(logDir, 'requests.log'), { flags: 'a' });

const pad = (n) => String(n).padStart(2, '0');

// 18.11.2026 14:35
function formatDate(d = new Date()) {
    return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

morgan.token('datetime', () => formatDate());

// вывод в терминал
const consoleLogger = morgan('dev');

// запись в logs/requests.log: POST /login | 200 | 15 ms | 18.11.2026 14:35
const fileLogger = morgan(':method :url | :status | :response-time[0] ms | :datetime', { stream });

// журнал действий администратора
// adminLog(req, 'DELETE', 'Course', 5)
// -> ADMIN ACTION | admin@example.com | DELETE COURSE | Course ID: 5 | 18.11.2026 14:35
function adminLog(req, action, entity, id) {
    const email = req.session && req.session.user ? req.session.user.email : 'unknown';
    console.log(
        `ADMIN ACTION | ${email} | ${action} ${entity.toUpperCase()} | ${entity} ID: ${id} | ${formatDate()}`
    );
}

module.exports = { consoleLogger, fileLogger, adminLog, formatDate };
