// Реалізація EXPRESS сервера відповідно до завдання, описаного у файлі ASSIGNMENT.md

// Імпортуємо необхідні модулі
import express from 'express';
import {userRouter} from './routes/users.mjs';
import {articleRouter} from './routes/articles.mjs';
import {rootRouter} from './routes/root.mjs';
import { 
    logRequests, 
    sessionMiddleware, 
    cleanupSessions, 
    errorHandler, 
    notFoundHandler 
} from './middleware/index.mjs';

// Створюємо EXPRESS сервер
const PORT = 3000;
const app = express();

//Логування всіх запитів
app.use(logRequests);

//Управління сесіями
app.use(sessionMiddleware);

//Періодичне очищення застарілих сесій (кожні 5 хвилин)
app.use(cleanupSessions(5 * 60 * 1000));

//Парсинг JSON
app.use(express.json());

//Парсинг URL-encoded даних
app.use(express.urlencoded({ extended: true }));

//Підключення маршрутів з мідлварами
app.use('/', rootRouter);
app.use('/users', userRouter);
app.use('/articles', articleRouter);

//Обробка неіснуючих маршрутів (404)
app.use(notFoundHandler);

//Глобальна обробка помилок (500)
app.use(errorHandler);

//Запуск сервера
const server = app.listen(PORT,() => {console.log(`Сервер запущено на порту ${PORT}`);});

//Експорт для тестів
export {server, app};
