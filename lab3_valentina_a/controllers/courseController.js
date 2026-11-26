const courseModel = require('../models/courseModel');

// Страница 404 для несуществующего курса
function renderNotFound(req, res, message) {
    res.status(404).render('404', {
        title: '404 Not Found',
        message,
        url: req.originalUrl
    });
}

// Middleware: ищет курс по :id и кладёт его в req.course, иначе показывает 404
function loadCourse(req, res, next) {
    const course = courseModel.getById(Number(req.params.id));
    if (!course) {
        return renderNotFound(req, res, 'Курс не найден');
    }
    req.course = course;
    next();
}

// GET /courses?search=...&semester=...
function getCourses(req, res) {
    const search = String(req.query.search || '').trim();
    const semester = String(req.query.semester || '').trim();

    let result = courseModel.getAll();

    if (search) {
        const text = search.toLowerCase();
        result = result.filter(c =>
            c.title.toLowerCase().includes(text) ||
            c.teacher.toLowerCase().includes(text)
        );
    }

    if (semester) {
        result = result.filter(c => c.semester === Number(semester));
    }

    res.render('courses/index', {
        title: 'Список курсов',
        courses: result,
        search,
        semester
    });
}

// GET /courses/new
function showCreateForm(req, res) {
    res.render('courses/create', {
        title: 'Добавление курса',
        course: { title: '', teacher: '', credits: '', semester: '', description: '' },
        errors: []
    });
}

// POST /courses
function createCourse(req, res) {
    courseModel.create(req.validatedCourse);
    res.redirect('/courses');
}

// GET /courses/:id
function showCourse(req, res) {
    res.render('courses/details', {
        title: req.course.title,
        course: req.course
    });
}

// GET /courses/:id/edit
function showEditForm(req, res) {
    res.render('courses/edit', {
        title: 'Редактирование курса',
        course: req.course,
        errors: []
    });
}

// POST /courses/:id/edit
function updateCourse(req, res) {
    courseModel.update(req.course.id, req.validatedCourse);
    res.redirect(`/courses/${req.course.id}`);
}

// POST /courses/:id/delete
function deleteCourse(req, res) {
    courseModel.remove(req.course.id);
    res.redirect('/courses');
}

module.exports = {
    loadCourse,
    getCourses,
    showCreateForm,
    createCourse,
    showCourse,
    showEditForm,
    updateCourse,
    deleteCourse
};
