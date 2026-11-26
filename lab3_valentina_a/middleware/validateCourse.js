// Проверка данных формы при добавлении и редактировании курса.
// При ошибке форма показывается снова с сообщениями и введёнными данными.
function validateCourse(req, res, next) {
    const body = req.body || {};

    const input = {
        title: String(body.title ?? '').trim(),
        teacher: String(body.teacher ?? '').trim(),
        credits: String(body.credits ?? '').trim(),
        semester: String(body.semester ?? '').trim(),
        description: String(body.description ?? '').trim()
    };

    const errors = [];

    if (!input.title) {
        errors.push('Название дисциплины обязательно');
    }

    if (!input.teacher) {
        errors.push('Преподаватель обязателен');
    }

    const credits = Number(input.credits);
    if (input.credits === '' || !Number.isFinite(credits)) {
        errors.push('Количество кредитов должно быть числом');
    } else if (credits <= 0) {
        errors.push('Количество кредитов должно быть положительным числом');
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

    if (errors.length > 0) {
        // req.course есть только при редактировании (его кладёт loadCourse)
        if (req.course) {
            return res.status(400).render('courses/edit', {
                title: 'Редактирование курса',
                course: { id: req.course.id, ...input },
                errors
            });
        }
        return res.status(400).render('courses/create', {
            title: 'Добавление курса',
            course: input,
            errors
        });
    }

    req.validatedCourse = {
        title: input.title,
        teacher: input.teacher,
        credits,
        semester,
        description: input.description
    };
    next();
}

module.exports = validateCourse;
