# Лабораторная работа №4. CRUD-приложение с PostgreSQL и Sequelize

Предмет: Dezvoltarea aplicatiilor server
Студент: Valentina Advahova, группа IAFR2302
GitHub: https://github.com/advahovalentina/dezvoltarea-aplicatiilor-server/tree/main/lab4_valentina_a

## Что сделано

Продолжение приложения «Система управления учебными курсами» из лабы 3. Данные теперь хранятся в PostgreSQL, а не в массивах. Работа с базой идёт через Sequelize. Есть две модели, Teacher и Course, связь один ко многим (у преподавателя много курсов, у курса один преподаватель), CRUD для обеих сущностей, поиск и фильтры, валидация, обработка ошибок и страница статистики.

## Установка и запуск

1. Создать базу данных `node_courses`:

```
createdb node_courses
```

или через psql: `CREATE DATABASE node_courses;`

2. Создать файл `.env` (пример в `.env.example`) и указать свои параметры подключения:

```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=node_courses
DB_USER=postgres
DB_PASSWORD=your_password
PORT=3000
```

Файл `.env` добавлен в `.gitignore` и в репозиторий не попадает. Пароль в коде нигде не записан.

3. Установить пакеты и запустить:

```
cd lab4_valentina_a
npm install
node app.js
```

При успешном подключении в терминале появится `Database connection established`, затем `Server is running at http://localhost:3000`. Таблицы создаются при первом запуске.

4. По желанию заполнить базу тестовыми данными (выполняется один раз, если база пустая):

```
npm run seed
```

Проверить, что таблицы созданы:

```
psql node_courses -c "\dt"
```

Должны быть `Teachers` и `Courses`.

## Структура

```
lab4_valentina_a/
├── app.js
├── seed.js
├── package.json
├── .env, .env.example, .gitignore
├── config/          database.js
├── routes/          courseRoutes.js, teacherRoutes.js
├── controllers/     courseController.js, teacherController.js
├── models/          index.js, Course.js, Teacher.js
├── middleware/      logger.js, validateData.js
├── views/
│   ├── courses/     index, details, create, edit
│   ├── teachers/    index, details, create, edit
│   ├── partials/    header, footer
│   ├── statistics.ejs, 404.ejs, error.ejs
└── public/css/      style.css
```

## Модели

**Teacher**: `id`, `name`, `email` (уникальный), `department`, `academicDegree`, а также `createdAt` и `updatedAt` от Sequelize.

**Course**: `id`, `title`, `credits` (целое от 1), `semester` (от 1 до 8), `description`, `teacherId` (внешний ключ). Имя преподавателя в курсе не хранится, оно берётся из таблицы преподавателей.

Связь настроена в `models/index.js`:

```js
Teacher.hasMany(Course, { foreignKey: 'teacherId', as: 'courses', onDelete: 'RESTRICT' });
Course.belongsTo(Teacher, { foreignKey: 'teacherId', as: 'teacher' });
```

`onDelete: 'RESTRICT'` дополнительно запрещает на уровне базы удалить преподавателя, у которого есть курсы. Курсы вместе с преподавателем получаются через `include`.

## Маршруты

Преподаватели:

| Метод | URL | Назначение |
|-------|-----|-----------|
| GET | /teachers | список с количеством курсов |
| GET | /teachers/new | форма добавления |
| POST | /teachers | сохранение |
| GET | /teachers/:id | информация и список курсов |
| GET | /teachers/:id/edit | форма редактирования |
| POST | /teachers/:id/edit | сохранение изменений |
| POST | /teachers/:id/delete | удаление |

Курсы:

| Метод | URL | Назначение |
|-------|-----|-----------|
| GET | /courses | список, поиск и фильтры |
| GET | /courses/new | форма добавления |
| POST | /courses | сохранение |
| GET | /courses/:id | информация о курсе и преподавателе |
| GET | /courses/:id/edit | форма редактирования |
| POST | /courses/:id/edit | сохранение изменений |
| POST | /courses/:id/delete | удаление |

Остальное: `GET /` (редирект на /courses), `GET /statistics`.

## Как это работает

**Поиск и фильтры.** `GET /courses?search=node&teacherId=2&semester=1`. Все условия собираются в один объект `where` и выполняются в SQL-запросе через Sequelize. Поиск по названию через `Op.iLike` (без учёта регистра), спецсимволы `%` и `_` экранируются.

**Преподаватель в форме курса.** Выбирается из `<select>`, список берётся из таблицы Teachers. Вручную вводить `teacherId` нельзя.

**Удаление преподавателя.** Перед удалением считается количество его курсов (`Course.count`). Если курсы есть, преподаватель не удаляется, а на странице показывается сообщение `Невозможно удалить преподавателя, у которого есть курсы` (статус 409).

**Валидация** (middleware `validateData.js`, плюс правила в самих моделях):

- преподаватель: имя, кафедра и степень заполнены, email заполнен, имеет корректный формат и уникален (при редактировании свой email оставить можно)
- курс: название и описание заполнены, кредиты положительное целое, семестр от 1 до 8, преподаватель выбран и существует в базе

При ошибке данные не сохраняются, форма показывается снова с сообщениями и введёнными значениями.

**Обработка ошибок.** Все асинхронные операции написаны через `async/await` с `try...catch`, ошибки передаются в `next(err)`. Обрабатываются: некорректный ID (404), курс или преподаватель не найдены (404), повторяющийся email, пустые поля, несуществующий `teacherId`, удаление преподавателя с курсами, ошибки Sequelize и потеря соединения с БД (страница error.ejs без stack trace). Если при запуске не удалось подключиться к PostgreSQL, в терминал выводится понятное сообщение с причиной, а не необработанная ошибка.

**sync.** При запуске вызывается `sequelize.sync()` без `force`, поэтому таблицы создаются только если их нет, а данные не удаляются.

**Статистика** (`/statistics`): количество преподавателей и курсов, курсы по семестрам (запрос с `GROUP BY`), курсы по каждому преподавателю и преподаватель с наибольшим количеством курсов.

**Логирование.** Middleware `logger` пишет в консоль `метод | URL | дата и время` для каждого запроса.

## Что проверить

1. `/teachers` и `/courses` показывают данные из базы
2. Добавление преподавателя с повторяющимся email показывает ошибку
3. Добавление курса с пустым полем, семестром 9 и кредитами 0 показывает ошибки и сохраняет введённое
4. `/courses?search=node&teacherId=2&semester=1` применяет все условия сразу
5. Удаление преподавателя с курсами показывает сообщение и не удаляет его
6. Удаление преподавателя без курсов работает
7. `/courses/999` и `/teachers/abc` показывают 404
8. После перезапуска сервера данные остаются на месте
9. `/statistics` показывает данные из базы
