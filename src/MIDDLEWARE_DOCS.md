# Документація по мідлварам Express сервера

## Огляд

Цей проект використовує систему мідлварів для забезпечення логування, аутентифікації, валідації, контролю доступу та управління сесіями.

## Структура мідлварів

### 1. Логування (`middleware/logging.mjs`)
- **logRequests**: Логує всі HTTP запити з timestamp, методом, URL та User-Agent
- **logRootRequests**: Спеціалізоване логування для root маршруту

### 2. Аутентифікація (`middleware/auth.mjs`)
- **basicAuth**: Перевіряє наявність заголовка Authorization
- **checkUserRole**: Перевіряє ролі користувача (user/admin)

### 3. Валідація (`middleware/validation.mjs`)
- **validateUserInput**: Валідує дані користувача (name обов'язкове)
- **validateArticleInput**: Валідує дані статті (title обов'язкове)
- **validateUserId**: Валідує ID користувача в параметрах URL
- **validateArticleId**: Валідує ID статті в параметрах URL

### 4. Контроль доступу (`middleware/access.mjs`)
- **checkArticleAccess**: Контролює доступ до операцій зі статтями
- **checkUserAccess**: Контролює доступ до операцій з користувачами

### 5. Управління сесіями (`middleware/session.mjs`)
- **sessionMiddleware**: Базове управління сесіями з in-memory storage
- **cleanupSessions**: Очищення застарілих сесій

### 6. Обробка помилок (`middleware/errorHandler.mjs`)
- **errorHandler**: Глобальна обробка помилок з логуванням
- **notFoundHandler**: Обробка неіснуючих маршрутів
- **asyncErrorHandler**: Обробник для асинхронних функцій

## Застосування мідлварів по маршрутам

### Root маршрут (`/`)
- ✅ Логування запитів

### User маршрути (`/users`, `/users/:userId`)
- ✅ Базова аутентифікація
- ✅ Перевірка ролі користувача
- ✅ Валідація даних користувача
- ✅ Валідація user ID
- ✅ Контроль доступу

### Article маршрути (`/articles`, `/articles/:articleId`)
- ✅ Базова аутентифікація
- ✅ Перевірка ролі користувача
- ✅ Валідація даних статті
- ✅ Валідація article ID
- ✅ Контроль доступу (тільки admin може модифікувати)

## Як тестувати мідлвари

### Тестування аутентифікації

```bash
# Запит без авторизації (має повертати 401)
curl http://localhost:3000/users

# Запит з авторизацією
curl -H "Authorization: Bearer your-token" http://localhost:3000/users
```

### Тестування ролей

```bash
# Як звичайний користувач
curl -H "Authorization: Bearer token" -H "X-User-Role: user" http://localhost:3000/articles

# Як адміністратор
curl -H "Authorization: Bearer token" -H "X-User-Role: admin" -X POST -H "Content-Type: application/json" -d "{\"title\":\"Test Article\"}" http://localhost:3000/articles
```

### Тестування валідації

```bash
# POST запит з невалідними даними (має повертати 400)
curl -X POST -H "Authorization: Bearer token" -H "Content-Type: application/json" -d "{}" http://localhost:3000/users

# POST запит з валідними даними
curl -X POST -H "Authorization: Bearer token" -H "Content-Type: application/json" -d "{\"name\":\"Sergii\"}" http://localhost:3000/users
```

### Тестування сесій

```bash
# Перший запит створить нову сесію
curl -v http://localhost:3000/

# Наступні запити з тим же X-Session-ID будуть використовувати існуючу сесію
curl -H "X-Session-ID: session-id-from-response" http://localhost:3000/
```

## Архітектура безпеки

1. **Рівень 1**: Логування всіх запитів
2. **Рівень 2**: Управління сесіямиcurl -Headers @{Authorization="Bearer test-token"} http://localhost:3000/users
3. **Рівень 3**: Аутентифікація (перевірка наявності токена)
4. **Рівень 4**: Авторизація (перевірка ролей)
5. **Рівень 5**: Валідація даних
6. **Рівень 6**: Контроль доступу до ресурсів

## Розширення

Для додавання нових мідлварів:

1. Створіть новий файл у папці `middleware/`
2. Експортуйте мідлвар з `middleware/index.mjs`
3. Застосуйте його у відповідних маршрутах або глобально в `server.mjs`


### Логи сервера

Всі мідлвари генерують логи. Щоб побачити що відбувається, дивіться на консоль де запущений сервер:

```
[2025-09-28T14:49:47.123Z] POST /users - User-Agent: Mozilla/5.0 (Windows NT...)
✅ Authentication successful for POST /users
👤 User role checked: user for /users
✅ User data validation passed for POST request
🔐 User access granted for POST operation (role: user)
```

### Поширені помилки

- **401 Unauthorized**: Відсутній або неправильний заголовок Authorization
- **403 Forbidden**: Недостатньо прав (наприклад, user намагається модифікувати статті)
- **400 Bad Request**: Невалідні дані (відсутні обов'язкові поля)
- **404 Not Found**: Неіснуючий ID або маршрут
- **500 Internal Server Error з JSON parse error**: 
  - У CMD: використовуйте `"{\"key\":\"value\"}"` замість `'{"key":"value"}'`
  - У bash/WSL: використовуйте `'{"key":"value"}'`
  - Перевірте правильність екранування лапок відповідно до вашої оболонки

## Примітки

- Всі мідлвари мають логування для відстеження їх роботи
- Система ролей підтримує 'user' та 'admin'
- Валідація використовує існуючі функції з `validation/validation.mjs`
- Сесії зберігаються в пам'яті (для production потрібно використовувати Redis або DB)
- Для Windows користувачів рекомендується використовувати WSL для кращої сумісності з curl командами