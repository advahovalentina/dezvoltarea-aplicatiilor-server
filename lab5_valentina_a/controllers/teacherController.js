const { Teacher, Course } = require('../models');
const { HttpError } = require('../middleware/errorHandler');
const { adminLog } = require('../middleware/logger');

// ID должен быть положительным целым числом, помещающимся в INTEGER PostgreSQL
function parseId(value) {
    if (!/^\d+$/.test(String(value))) return null;
    const id = Number(value);
    return id > 0 && id <= 2147483647 ? id : null;
}

// Ошибки Sequelize, которые нужно показать пользователю в форме
function getFormErrors(err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
        return ['Преподаватель с таким email уже существует'];
    }
    if (err.name === 'SequelizeValidationError') {
        return err.errors.map(e => e.message);
    }
    return null;
}

// Middleware: ищет преподавателя (вместе с его курсами) и кладёт в req.teacher
async function loadTeacher(req, res, next) {
    try {
        const id = parseId(req.params.id);
        if (!id) {
            return next(new HttpError(404, 'Некорректный ID преподавателя'));
        }

        const teacher = await Teacher.findByPk(id, {
            include: [{ model: Course, as: 'courses' }],
            order: [[{ model: Course, as: 'courses' }, 'title', 'ASC']]
        });
        if (!teacher) {
            return next(new HttpError(404, 'Преподаватель не найден'));
        }

        req.teacher = teacher;
        next();
    } catch (err) {
        next(err);
    }
}

// GET /teachers
async function getTeachers(req, res, next) {
    try {
        const teachers = await Teacher.findAll({
            include: [{ model: Course, as: 'courses', attributes: ['id'] }],
            order: [['name', 'ASC']]
        });

        res.render('teachers/index', {
            title: 'Преподаватели',
            teachers
        });
    } catch (err) {
        next(err);
    }
}

// GET /teachers/new
function showCreateForm(req, res) {
    res.render('teachers/create', {
        title: 'Добавление преподавателя',
        teacher: { name: '', email: '', department: '', academicDegree: '' },
        errors: []
    });
}

// POST /teachers
async function createTeacher(req, res, next) {
    try {
        const teacher = await Teacher.create(req.validatedTeacher);
        adminLog(req, 'CREATE', 'Teacher', teacher.id);
        res.redirect('/teachers');
    } catch (err) {
        const errors = getFormErrors(err);
        if (errors) {
            return res.status(400).render('teachers/create', {
                title: 'Добавление преподавателя',
                teacher: req.validatedTeacher,
                errors
            });
        }
        next(err);
    }
}

// GET /teachers/:id
function showTeacher(req, res) {
    res.render('teachers/details', {
        title: req.teacher.name,
        teacher: req.teacher
    });
}

// GET /teachers/:id/edit
function showEditForm(req, res) {
    res.render('teachers/edit', {
        title: 'Редактирование преподавателя',
        teacher: req.teacher,
        errors: []
    });
}

// POST /teachers/:id/edit
async function updateTeacher(req, res, next) {
    try {
        await req.teacher.update(req.validatedTeacher);
        adminLog(req, 'UPDATE', 'Teacher', req.teacher.id);
        res.redirect(`/teachers/${req.teacher.id}`);
    } catch (err) {
        const errors = getFormErrors(err);
        if (errors) {
            return res.status(400).render('teachers/edit', {
                title: 'Редактирование преподавателя',
                teacher: { id: req.teacher.id, ...req.validatedTeacher },
                errors
            });
        }
        next(err);
    }
}

// POST /teachers/:id/delete
async function deleteTeacher(req, res, next) {
    const blockedMessage = 'Невозможно удалить преподавателя, у которого есть курсы';

    try {
        const coursesCount = await Course.count({ where: { teacherId: req.teacher.id } });

        if (coursesCount > 0) {
            return res.status(409).render('teachers/details', {
                title: req.teacher.name,
                teacher: req.teacher,
                error: blockedMessage
            });
        }

        const id = req.teacher.id;
        await req.teacher.destroy();
        adminLog(req, 'DELETE', 'Teacher', id);
        res.redirect('/teachers');
    } catch (err) {
        if (err.name === 'SequelizeForeignKeyConstraintError') {
            return res.status(409).render('teachers/details', {
                title: req.teacher.name,
                teacher: req.teacher,
                error: blockedMessage
            });
        }
        next(err);
    }
}

module.exports = {
    loadTeacher,
    getTeachers,
    showCreateForm,
    createTeacher,
    showTeacher,
    showEditForm,
    updateTeacher,
    deleteTeacher
};
