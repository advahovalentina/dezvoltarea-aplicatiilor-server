// Заполняет пустую базу тестовыми данными: npm run seed
require('dotenv').config();
const { sequelize, Teacher, Course } = require('./models');

async function seed() {
    try {
        await sequelize.authenticate();
        await sequelize.sync();

        if ((await Teacher.count()) > 0) {
            console.log('В базе уже есть данные, заполнение пропущено');
            return;
        }

        const ivanov = await Teacher.create({
            name: 'Ivan Ivanov', email: 'ivanov@example.com',
            department: 'Informatics', academicDegree: 'Doctor'
        });
        const popescu = await Teacher.create({
            name: 'Maria Popescu', email: 'popescu@example.com',
            department: 'Informatics', academicDegree: 'Candidate of Sciences'
        });
        const rusu = await Teacher.create({
            name: 'Elena Rusu', email: 'rusu@example.com',
            department: 'Mathematics', academicDegree: 'Doctor'
        });
        await Teacher.create({
            name: 'Andrei Munteanu', email: 'munteanu@example.com',
            department: 'Computer Networks', academicDegree: 'PhD'
        });

        await Course.bulkCreate([
            { title: 'Server-side Programming', credits: 5, semester: 1, teacherId: ivanov.id,
              description: 'Development of server-side applications using Node.js' },
            { title: 'Web Technologies', credits: 4, semester: 2, teacherId: ivanov.id,
              description: 'HTML, CSS and JavaScript for building web pages' },
            { title: 'Databases', credits: 6, semester: 2, teacherId: popescu.id,
              description: 'Relational databases, SQL and database design' },
            { title: 'Node.js Development', credits: 5, semester: 3, teacherId: popescu.id,
              description: 'Building REST APIs and web applications with Node.js and Express' },
            { title: 'Algorithms and Data Structures', credits: 6, semester: 1, teacherId: rusu.id,
              description: 'Basic algorithms, complexity and data structures' }
        ]);

        console.log('Тестовые данные добавлены');
    } catch (err) {
        console.error('Ошибка при заполнении базы:', err.message);
    } finally {
        await sequelize.close();
    }
}

seed();
