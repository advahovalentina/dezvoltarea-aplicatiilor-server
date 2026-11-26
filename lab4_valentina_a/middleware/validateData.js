const { Op } = require('sequelize');
const { Teacher } = require('../models');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_LENGTH = 255;

function toStr(value) {
    return String(value ?? '').trim();
}

// Проверка данных преподавателя (добавление и редактирование)
async function validateTeacher(req, res, next) {
    try {
        const body = req.body || {};
        const input = {
            name: toStr(body.name),
            email: toStr(body.email).toLowerCase(),
            department: toStr(body.department),
            academicDegree: toStr(body.academicDegree)
        };
        const errors = [];

        if (!input.name) {
            errors.push('Имя обязательно');
        } else if (input.name.length > MAX_LENGTH) {
            errors.push('Имя не должно быть длиннее 255 символов');
        }

        if (!input.email) {
            errors.push('Email обязателен');
        } else if (!EMAIL_REGEX.test(input.email) || input.email.length > MAX_LENGTH) {
            errors.push('Email имеет некорректный формат');
        } else {
            // Email должен быть уникальным (при редактировании свой email можно оставить)
            const where = { email: input.email };
            if (req.teacher) {
                where.id = { [Op.ne]: req.teacher.id };
            }
            const existing = await Teacher.findOne({ where });
            if (existing) {
                errors.push('Преподаватель с таким email уже существует');
            }
        }

        if (!input.department) {
            errors.push('Кафедра обязательна');
        } else if (input.department.length > MAX_LENGTH) {
            errors.push('Название кафедры не должно быть длиннее 255 символов');
        }

        if (!input.academicDegree) {
            errors.push('Учёная степень обязательна');
        } else if (input.academicDegree.length > MAX_LENGTH) {
            errors.push('Учёная степень не должна быть длиннее 255 символов');
        }

        if (errors.length > 0) {
            // req.teacher есть только при редактировании (его кладёт loadTeacher)
            if (req.teacher) {
                return res.status(400).render('teachers/edit', {
                    title: 'Редактирование преподавателя',
                    teacher: { id: req.teacher.id, ...input },
                    errors
                });
            }
            return res.status(400).render('teachers/create', {
                title: 'Добавление преподавателя',
                teacher: input,
                errors
            });
        }

        req.validatedTeacher = input;
        next();
    } catch (err) {
        next(err);
    }
}

// Проверка данных курса (добавление и редактирование)
async function validateCourse(req, res, next) {
    try {
        const body = req.body || {};
        const input = {
            title: toStr(body.title),
            credits: toStr(body.credits),
            semester: toStr(body.semester),
            description: toStr(body.description),
            teacherId: toStr(body.teacherId)
        };
        const errors = [];

        if (!input.title) {
            errors.push('Название дисциплины обязательно');
        } else if (input.title.length > MAX_LENGTH) {
            errors.push('Название дисциплины не должно быть длиннее 255 символов');
        }

        const credits = Number(input.credits);
        if (input.credits === '' || !Number.isFinite(credits)) {
            errors.push('Количество кредитов должно быть числом');
        } else if (!Number.isInteger(credits) || credits <= 0) {
            errors.push('Количество кредитов должно быть положительным целым числом');
        } else if (credits > 100) {
            errors.push('Количество кредитов не должно превышать 100');
        }

        const semester = Number(input.semester);
        if (input.semester === '' || !Number.isInteger(semester)) {
            errors.push('Семестр должен быть целым числом');
        } else if (semester < 1 || semester > 8) {
            errors.push('Семестр должен находиться в диапазоне от 1 до 8');
        }

        if (!input.description) {
            errors.push('Описание дисциплины обязательно');
        }

        // Преподаватель должен быть выбран и существовать в базе
        let teacherId = null;
        if (!input.teacherId) {
            errors.push('Выберите преподавателя');
        } else if (!/^\d+$/.test(input.teacherId) || Number(input.teacherId) > 2147483647) {
            errors.push('Выбранный преподаватель не существует');
        } else {
            teacherId = Number(input.teacherId);
            const teacher = await Teacher.findByPk(teacherId);
            if (!teacher) {
                errors.push('Выбранный преподаватель не существует');
            }
        }

        if (errors.length > 0) {
            const teachers = await Teacher.findAll({ order: [['name', 'ASC']] });

            // req.course есть только при редактировании (его кладёт loadCourse)
            if (req.course) {
                return res.status(400).render('courses/edit', {
                    title: 'Редактирование курса',
                    course: { id: req.course.id, ...input },
                    teachers,
                    errors
                });
            }
            return res.status(400).render('courses/create', {
                title: 'Добавление курса',
                course: input,
                teachers,
                errors
            });
        }

        req.validatedCourse = {
            title: input.title,
            credits,
            semester,
            description: input.description,
            teacherId
        };
        next();
    } catch (err) {
        next(err);
    }
}

module.exports = { validateTeacher, validateCourse };
