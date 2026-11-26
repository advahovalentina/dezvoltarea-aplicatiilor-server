const { Op } = require('sequelize');
const { sequelize, Course, Teacher } = require('../models');
const { HttpError } = require('../middleware/errorHandler');
const { adminLog } = require('../middleware/logger');

// ID должен быть положительным целым числом, помещающимся в INTEGER PostgreSQL
function parseId(value) {
    if (!/^\d+$/.test(String(value))) return null;
    const id = Number(value);
    return id > 0 && id <= 2147483647 ? id : null;
}

function getAllTeachers() {
    return Teacher.findAll({ order: [['name', 'ASC']] });
}

// Ошибки Sequelize, которые нужно показать пользователю в форме
function getFormErrors(err) {
    if (err.name === 'SequelizeValidationError') {
        return err.errors.map(e => e.message);
    }
    if (err.name === 'SequelizeForeignKeyConstraintError') {
        return ['Выбранный преподаватель не существует'];
    }
    return null;
}

// Middleware: ищет курс (вместе с преподавателем) и кладёт в req.course
async function loadCourse(req, res, next) {
    try {
        const id = parseId(req.params.id);
        if (!id) {
            return next(new HttpError(404, 'Некорректный ID курса'));
        }

        const course = await Course.findByPk(id, {
            include: [{ model: Teacher, as: 'teacher' }]
        });
        if (!course) {
            return next(new HttpError(404, 'Курс не найден'));
        }

        req.course = course;
        next();
    } catch (err) {
        next(err);
    }
}

// GET /courses?search=...&teacherId=...&semester=...
// Все условия применяются одновременно, фильтрация выполняется в SQL-запросе
async function getCourses(req, res, next) {
    try {
        const search = String(req.query.search || '').trim();
        const teacherId = String(req.query.teacherId || '').trim();
        const semester = String(req.query.semester || '').trim();

        const where = {};

        if (search) {
            // экранируем спецсимволы LIKE, чтобы % и _ искались как обычные символы
            const escaped = search.replace(/[\\%_]/g, '\\$&');
            where.title = { [Op.iLike]: `%${escaped}%` };
        }
        if (parseId(teacherId)) {
            where.teacherId = Number(teacherId);
        }
        if (/^\d{1,2}$/.test(semester)) {
            where.semester = Number(semester);
        }

        const [courses, teachers] = await Promise.all([
            Course.findAll({
                where,
                include: [{ model: Teacher, as: 'teacher' }],
                order: [['title', 'ASC']]
            }),
            getAllTeachers()
        ]);

        res.render('courses/index', {
            title: 'Список курсов',
            courses,
            teachers,
            search,
            teacherId,
            semester
        });
    } catch (err) {
        next(err);
    }
}

// GET /courses/new
async function showCreateForm(req, res, next) {
    try {
        res.render('courses/create', {
            title: 'Добавление курса',
            course: { title: '', credits: '', semester: '', description: '', teacherId: '' },
            teachers: await getAllTeachers(),
            errors: []
        });
    } catch (err) {
        next(err);
    }
}

// POST /courses
async function createCourse(req, res, next) {
    try {
        const course = await Course.create(req.validatedCourse);
        adminLog(req, 'CREATE', 'Course', course.id);

        // WebSocket-уведомление всем открытым клиентам
        const teacher = await Teacher.findByPk(course.teacherId);
        const io = req.app.get('io');
        if (io) {
            io.emit('courseCreated', {
                title: course.title,
                teacher: teacher ? teacher.name : '—',
                createdAt: new Date().toISOString()
            });
        }

        res.redirect('/courses');
    } catch (err) {
        const errors = getFormErrors(err);
        if (!errors) return next(err);

        try {
            res.status(400).render('courses/create', {
                title: 'Добавление курса',
                course: req.validatedCourse,
                teachers: await getAllTeachers(),
                errors
            });
        } catch (renderErr) {
            next(renderErr);
        }
    }
}

// GET /courses/:id
function showCourse(req, res) {
    res.render('courses/details', {
        title: req.course.title,
        course: req.course
    });
}

// GET /courses/:id/edit
async function showEditForm(req, res, next) {
    try {
        res.render('courses/edit', {
            title: 'Редактирование курса',
            course: req.course,
            teachers: await getAllTeachers(),
            errors: []
        });
    } catch (err) {
        next(err);
    }
}

// POST /courses/:id/edit
async function updateCourse(req, res, next) {
    try {
        await req.course.update(req.validatedCourse);
        adminLog(req, 'UPDATE', 'Course', req.course.id);
        res.redirect(`/courses/${req.course.id}`);
    } catch (err) {
        const errors = getFormErrors(err);
        if (!errors) return next(err);

        try {
            res.status(400).render('courses/edit', {
                title: 'Редактирование курса',
                course: { id: req.course.id, ...req.validatedCourse },
                teachers: await getAllTeachers(),
                errors
            });
        } catch (renderErr) {
            next(renderErr);
        }
    }
}

// POST /courses/:id/delete
async function deleteCourse(req, res, next) {
    try {
        const id = req.course.id;
        await req.course.destroy();
        adminLog(req, 'DELETE', 'Course', id);
        res.redirect('/courses');
    } catch (err) {
        next(err);
    }
}

// GET /statistics
async function showStatistics(req, res, next) {
    try {
        const [teachersCount, coursesCount, semesterRows, teachers] = await Promise.all([
            Teacher.count(),
            Course.count(),
            Course.findAll({
                attributes: ['semester', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
                group: ['semester'],
                order: [['semester', 'ASC']],
                raw: true
            }),
            Teacher.findAll({
                attributes: ['id', 'name'],
                include: [{ model: Course, as: 'courses', attributes: ['id'] }],
                order: [['name', 'ASC']]
            })
        ]);

        // Курсы по семестрам (показываем все 8 семестров, даже если курсов нет)
        const countBySemester = {};
        semesterRows.forEach(row => {
            countBySemester[row.semester] = Number(row.count);
        });
        const semesters = [];
        for (let s = 1; s <= 8; s++) {
            semesters.push({ semester: s, count: countBySemester[s] || 0 });
        }

        // Курсы по преподавателям
        const teacherStats = teachers
            .map(t => ({ id: t.id, name: t.name, count: t.courses.length }))
            .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

        const maxCount = teacherStats.length ? teacherStats[0].count : 0;
        const topTeachers = maxCount > 0 ? teacherStats.filter(t => t.count === maxCount) : [];

        res.render('statistics', {
            title: 'Статистика',
            teachersCount,
            coursesCount,
            semesters,
            teacherStats,
            topTeachers,
            maxCount
        });
    } catch (err) {
        next(err);
    }
}

module.exports = {
    loadCourse,
    getCourses,
    showCreateForm,
    createCourse,
    showCourse,
    showEditForm,
    updateCourse,
    deleteCourse,
    showStatistics
};
