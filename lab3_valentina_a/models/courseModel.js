const courses = [
    {
        id: 1,
        title: 'Server-side Programming',
        teacher: 'Ivan Ivanov',
        credits: 5,
        semester: 1,
        description: 'Development of server-side applications using Node.js'
    },
    {
        id: 2,
        title: 'Databases',
        teacher: 'Maria Popescu',
        credits: 6,
        semester: 2,
        description: 'Relational databases, SQL and database design'
    },
    {
        id: 3,
        title: 'Web Technologies',
        teacher: 'Ivan Ivanov',
        credits: 4,
        semester: 2,
        description: 'HTML, CSS and JavaScript for building web pages'
    },
    {
        id: 4,
        title: 'Algorithms and Data Structures',
        teacher: 'Elena Rusu',
        credits: 6,
        semester: 1,
        description: 'Basic algorithms, complexity and data structures'
    },
    {
        id: 5,
        title: 'Node.js Development',
        teacher: 'Andrei Munteanu',
        credits: 5,
        semester: 3,
        description: 'Building REST APIs and web applications with Node.js and Express'
    },
    {
        id: 6,
        title: 'Computer Networks',
        teacher: 'Dmitri Sidorov',
        credits: 4,
        semester: 3,
        description: 'Network protocols, TCP/IP model and HTTP'
    }
];

function getAll() {
    return courses;
}

function getById(id) {
    return courses.find(c => c.id === id);
}

function create(data) {
    // ID создаётся автоматически
    const nextId = courses.length ? Math.max(...courses.map(c => c.id)) + 1 : 1;
    const course = {
        id: nextId,
        title: data.title,
        teacher: data.teacher,
        credits: data.credits,
        semester: data.semester,
        description: data.description
    };
    courses.push(course);
    return course;
}

function update(id, data) {
    const course = getById(id);
    if (!course) return null;
    Object.assign(course, data);
    return course;
}

function remove(id) {
    const index = courses.findIndex(c => c.id === id);
    if (index === -1) return null;
    return courses.splice(index, 1)[0];
}

module.exports = { getAll, getById, create, update, remove };
