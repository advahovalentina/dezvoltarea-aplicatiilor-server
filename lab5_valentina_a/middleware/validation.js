const { body, validationResult, matchedData } = require('express-validator');
const { Op } = require('sequelize');
const { Teacher } = require('../models');

const MAX = 255;
const MAX_INT = 2147483647;

// ---------- Регистрация / вход ----------
const registerRules = [
    body('name').trim().notEmpty().withMessage('Введите имя')
        .bail().isLength({ min: 2, max: 100 }).withMessage('Имя должно содержать минимум 2 символа'),
    body('email').trim().toLowerCase().notEmpty().withMessage('Введите email')
        .bail().isEmail().withMessage('Некорректный формат email'),
    body('password').notEmpty().withMessage('Введите пароль')
        .bail().isLength({ min: 6 }).withMessage('Пароль должен содержать минимум 6 символов'),
    body('confirmPassword').notEmpty().withMessage('Подтвердите пароль')
        .bail().custom((value, { req }) => value === req.body.password)
        .withMessage('Пароль и подтверждение не совпадают')
];

const loginRules = [
    body('email').trim().toLowerCase().notEmpty().withMessage('Введите email')
        .bail().isEmail().withMessage('Некорректный формат email'),
    body('password').notEmpty().withMessage('Введите пароль')
];

// ---------- Преподаватель ----------
const teacherRules = [
    body('name').trim()
        .notEmpty().withMessage('Имя обязательно')
        .bail().isLength({ max: MAX }).withMessage('Имя не должно быть длиннее 255 символов'),
    body('email').trim().toLowerCase()
        .notEmpty().withMessage('Email обязателен')
        .bail().isEmail().withMessage('Email имеет некорректный формат')
        .bail().isLength({ max: MAX }).withMessage('Email имеет некорректный формат')
        .bail().custom(async (email, { req }) => {
            // при редактировании свой email можно оставить (req.teacher кладёт loadTeacher)
            const where = { email };
            if (req.teacher) where.id = { [Op.ne]: req.teacher.id };
            if (await Teacher.findOne({ where })) {
                throw new Error('Преподаватель с таким email уже существует');
            }
        }),
    body('department').trim()
        .notEmpty().withMessage('Кафедра обязательна')
        .bail().isLength({ max: MAX }).withMessage('Название кафедры не должно быть длиннее 255 символов'),
    body('academicDegree').trim()
        .notEmpty().withMessage('Учёная степень обязательна')
        .bail().isLength({ max: MAX }).withMessage('Учёная степень не должна быть длиннее 255 символов')
];

function handleTeacherValidation(req, res, next) {
    const result = validationResult(req);
    const input = matchedData(req, { locations: ['body'], includeOptionals: true });

    if (!result.isEmpty()) {
        const errors = result.array({ onlyFirstError: true }).map((e) => e.msg);
        // req.teacher есть только при редактировании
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
}

// ---------- Курс ----------
const courseRules = [
    body('title').trim()
        .notEmpty().withMessage('Название дисциплины обязательно')
        .bail().isLength({ max: MAX }).withMessage('Название дисциплины не должно быть длиннее 255 символов'),
    body('credits').trim()
        .notEmpty().withMessage('Количество кредитов должно быть числом')
        .bail().isInt({ min: 1 }).withMessage('Количество кредитов должно быть положительным целым числом')
        .bail().isInt({ max: 100 }).withMessage('Количество кредитов не должно превышать 100')
        .bail().toInt(),
    body('semester').trim()
        .notEmpty().withMessage('Семестр должен быть целым числом')
        .bail().isInt().withMessage('Семестр должен быть целым числом')
        .bail().isInt({ min: 1, max: 8 }).withMessage('Семестр должен находиться в диапазоне от 1 до 8')
        .bail().toInt(),
    body('description').trim()
        .notEmpty().withMessage('Описание дисциплины обязательно'),
    body('teacherId').trim()
        .notEmpty().withMessage('Выберите преподавателя')
        .bail().isInt({ min: 1, max: MAX_INT }).withMessage('Выбранный преподаватель не существует')
        .bail().custom(async (value) => {
            if (!(await Teacher.findByPk(Number(value)))) {
                throw new Error('Выбранный преподаватель не существует');
            }
        })
        .bail().toInt()
];

async function handleCourseValidation(req, res, next) {
    try {
        const result = validationResult(req);
        const input = matchedData(req, { locations: ['body'], includeOptionals: true });

        if (!result.isEmpty()) {
            const errors = result.array({ onlyFirstError: true }).map((e) => e.msg);
            const teachers = await Teacher.findAll({ order: [['name', 'ASC']] });

            // req.course есть только при редактировании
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

        req.validatedCourse = input;
        next();
    } catch (err) {
        next(err);
    }
}

module.exports = {
    registerRules, loginRules,
    teacherRules, handleTeacherValidation,
    courseRules, handleCourseValidation
};
