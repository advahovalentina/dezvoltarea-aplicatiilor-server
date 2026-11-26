# Лабораторная работа №2. REST API на Express.js

Предмет: Dezvoltarea aplicatiilor server
Студент: Valentina Advahova, группа IAFR2303
GitHub: https://github.com/advahovalentina/dezvoltarea-aplicatiilor-server/tree/main/lab2_valentina_a

## Что сделано

REST API для работы с книгами и авторами на Express.js. Проект разбит по архитектуре MVC: модели хранят данные, контроллеры содержат логику, маршруты связывают URL с контроллерами. Данные хранятся в памяти (массивы), после перезапуска сервера они сбрасываются.

## Запуск

```
cd lab2_valentina_a
npm install
node app.js
```

Сервер работает на http://localhost:3000

## Структура

```
lab2_valentina_a/
├── app.js
├── package.json
├── routes/          bookRoutes.js, authorRoutes.js
├── controllers/     bookController.js, authorController.js
├── models/          bookModel.js, authorModel.js
└── middleware/      logger.js
```

- models: массивы `books` (6 книг) и `authors` (4 автора) и функции работы с ними
- controllers: обработка запроса и формирование ответа
- routes: `express.Router()`, связывает метод и URL с функцией контроллера
- middleware/logger.js: свой middleware для логирования

## Маршруты

| Метод | URL | Назначение |
|-------|-----|-----------|
| GET | /api/books | все книги (фильтры `?genre=` и `?year=`) |
| GET | /api/books/search?title=... | поиск по части названия |
| GET | /api/books/:id | книга по ID |
| POST | /api/books | добавить книгу |
| PATCH | /api/books/:id | изменить книгу |
| DELETE | /api/books/:id | удалить книгу |
| GET | /api/authors | все авторы |
| GET | /api/authors/:id | автор по ID |
| GET | /api/authors/:id/books | книги автора |
| GET | /api/statistics | статистика |

## Коды ответов

| Код | Когда |
|-----|-------|
| 200 | успешный GET, PATCH, DELETE |
| 201 | книга создана |
| 400 | нет обязательного поля, неверный тип, несуществующий автор, некорректный JSON, нет параметра `title` в поиске |
| 404 | книга или автор не найдены, неизвестный маршрут |

Ошибки возвращаются в виде `{ "error": "..." }`. Для неизвестного URL: `{ "error": "Route not found" }`.

## Примеры запросов

```
curl http://localhost:3000/api/books
curl http://localhost:3000/api/books/2
curl "http://localhost:3000/api/books?genre=fantasy&year=1937"
curl "http://localhost:3000/api/books/search?title=node"
curl http://localhost:3000/api/authors/1/books
curl http://localhost:3000/api/statistics

curl -i -X POST http://localhost:3000/api/books \
  -H "Content-Type: application/json" \
  -d '{"title":"Clean Code","authorId":3,"genre":"programming","year":2008}'

curl -X PATCH http://localhost:3000/api/books/1 \
  -H "Content-Type: application/json" \
  -d '{"year":1938}'

curl -X DELETE http://localhost:3000/api/books/1
```

Ошибки:

```
curl -i http://localhost:3000/api/books/999          # 404 Book not found
curl -i http://localhost:3000/api/unknown            # 404 Route not found
curl -i -X POST http://localhost:3000/api/books \
  -H "Content-Type: application/json" -d '{"title":"x"}'   # 400
curl -i -X POST http://localhost:3000/api/books \
  -H "Content-Type: application/json" \
  -d '{"title":"x","authorId":99,"genre":"g","year":2000}' # 400, автора нет
```

## Заметки по реализации

**Параметры.** `req.params` хранит часть пути (`/api/books/:id`, значение приходит строкой, поэтому `Number(req.params.id)`). `req.query` хранит параметры после `?` (фильтры и поиск). `req.body` хранит тело запроса, оно доступно благодаря `app.use(express.json())`.

**Порядок маршрутов.** `/search` объявлен раньше `/:id`. Если поменять местами, Express примет слово `search` за id книги.

**Фильтрация.** Если `genre` и `year` не переданы, возвращаются все книги. Жанр сравнивается без учёта регистра. Если переданы оба, применяются оба условия.

**Поиск.** Название и искомая строка приводятся к нижнему регистру через `toLowerCase()`, затем проверка `includes()`.

**Проверка автора.** При добавлении книги (и при смене `authorId` в PATCH) проверяется, что автор существует. Иначе возвращается 400.

**Статистика.** `/api/statistics` возвращает количество книг, авторов и жанров (через `Set`), самую новую и самую старую книги по полю `year`.

**Middleware.** `logger` подключён через `app.use()` до всех маршрутов и выводит в консоль строку вида:

```
GET | /api/books | 30.09.2026 14:25
```

**Неизвестные маршруты.** Последний `app.use()` без пути срабатывает, если ни один маршрут выше не подошёл, и возвращает 404 с `Route not found`.

