# Express.js Server з Middleware

Повнофункціональний Express.js сервер з реалізованою системою мідлварів для логування, аутентифікації, валідації, контролю доступу та управління сесіями.

## Зміст

- [Огляд](#огляд)
- [Встановлення](#встановлення)
- [Запуск](#запуск)
- [Архітектура](#архітектура)
- [API Маршрути](#api-маршрути)
- [Middleware Система](#middleware-система)
- [Тестування](#тестування)
  - [Автоматичні тести](#автоматичні-тести)
  - [Ручне тестування API](#ручне-тестування-api)
- [Приклади використання](#приклади-використання)
- [Структура проекту](#структура-проекту)
- [Коди відповідей](#коди-відповідей)
- [Розробка](#примітки)


## Огляд

Цей проект представляє Express.js сервер з багаторівневою системою безпеки та обробки запитів:

- **Аутентифікація та авторизація** з підтримкою ролей (user/admin)
- **Валідація даних** для всіх API ендпоінтів
- **Логування запитів** з детальною інформацією
- **Управління сесіями** з автоматичним очищенням
- **Обробка помилок** з централізованим логуванням
- **MVC архітектура** з розділенням на роутери та мідлвари

## Встановлення

### Вимоги

- Node.js (версія 16+)
- npm або yarn

### Кроки встановлення

1. **Клонуйте репозиторій:**
   ```bash
   git clone <repository-url>
   cd express-hw02
   ```

2. **Встановіть залежності:**
   ```bash
   npm install
   # або
   yarn install
   ```

3. **Встановіть yarn глобально (опціонально):**
   ```bash
   npm i -g yarn
   ```

## Запуск

### Режим розробки (з auto-restart)
```bash
npm run dev
# або
yarn dev
```

### Продакшн режим
```bash
npm start
# або
yarn start
```

Сервер буде доступний за адресою: `http://localhost:3000`

## Архітектура

### MVC Патерн
- **Models**: Функції валідації в `src/validation/`
- **Views**: HTTP відповіді (JSON/Text)
- **Controllers**: Роутери в `src/routes/`
- **Middleware**: Додатковий шар обробки в `src/middleware/`

### Безпека (Security Layers)
1. **Рівень 1**: Логування всіх запитів
2. **Рівень 2**: Управління сесіями
3. **Рівень 3**: Аутентифікація (перевірка токена)
4. **Рівень 4**: Авторизація (перевірка ролей)
5. **Рівень 5**: Валідація даних
6. **Рівень 6**: Контроль доступу до ресурсів

## API Маршрути

### Root маршрут

| Метод | Шлях | Опис | Middleware |
|-------|------|------|-----------|
| GET   | `/`  | Головна сторінка | Логування |

**Приклад відповіді:**
```
Get root route
```

### User маршрути

| Метод | Шлях | Опис | Middleware |
|-------|------|------|-----------|
| GET   | `/users` | Список користувачів | Auth, Role, Access |
| POST  | `/users` | Створення користувача | Auth, Role, Validation, Access |
| GET   | `/users/:userId` | Користувач за ID | Auth, Role, ID Validation, Access |
| PUT   | `/users/:userId` | Оновлення користувача | Auth, Role, Validation, ID Validation, Access |
| DELETE| `/users/:userId` | Видалення користувача | Auth, Role, ID Validation, Access |

**Обов'язкові поля для створення/оновлення:**
- `name` (string): Ім'я користувача (не може бути пустим)

### Article маршрути

| Метод | Шлях | Опис | Middleware | Права доступу |
|-------|------|------|-----------|---------------|
| GET   | `/articles` | Список статей | Auth, Role | Всі користувачі |
| POST  | `/articles` | Створення статті | Auth, Role, Validation, Access | Тільки Admin |
| GET   | `/articles/:articleId` | Стаття за ID | Auth, Role, ID Validation | Всі користувачі |
| PUT   | `/articles/:articleId` | Оновлення статті | Auth, Role, Validation, ID Validation, Access | Тільки Admin |
| DELETE| `/articles/:articleId` | Видалення статті | Auth, Role, ID Validation, Access | Тільки Admin |

**Обов'язкові поля для створення/оновлення:**
- `title` (string): Заголовок статті (не може бути пустим)

## Middleware Система

### 1. Логування (`middleware/logging.mjs`)
- **logRequests**: Логує всі HTTP запити
- **logRootRequests**: Спеціальне логування для root маршруту

### 2. Аутентифікація (`middleware/auth.mjs`)
- **basicAuth**: Перевіряє Authorization header
- **checkUserRole**: Перевіряє ролі користувача

### 3. Валідація (`middleware/validation.mjs`)
- **validateUserInput**: Валідує дані користувача
- **validateArticleInput**: Валідує дані статті
- **validateUserId/ArticleId**: Валідує ID параметри

### 4. Контроль доступу (`middleware/access.mjs`)
- **checkUserAccess**: Контролює доступ до користувачів
- **checkArticleAccess**: Контролює доступ до статей

### 5. Управління сесіями (`middleware/session.mjs`)
- **sessionMiddleware**: Створення/відновлення сесій
- **cleanupSessions**: Автоматичне очищення застарілих сесій

### 6. Обробка помилок (`middleware/errorHandler.mjs`)
- **errorHandler**: Централізована обробка помилок
- **notFoundHandler**: Обробка неіснуючих маршрутів

## Тестування

### Автоматичні тести

Проект включає повний набір автоматичних інтеграційних тестів, які покривають всі функції сервера та middleware.

#### Запуск тестів

```bash
# Стандартний запуск
npm test

# У режимі спостереження (перезапуск при змінах)
npm run test:watch
```

#### Що тестується

✅ **Аутентифікація та авторизація**
- Запити без токена (має повертати 401)
- Неправильний формат токена (має повертати 401)
- Валідні Bearer токени (має повертати 200)
- Різні ролі користувачів (user/admin)

✅ **Всі API маршрути**
- Root: `GET /` з створенням сесій
- Users: `GET, POST, PUT, DELETE /users` з повною валідацією
- Articles: `GET, POST, PUT, DELETE /articles` з контролем доступу

✅ **Валідація даних**
- Обов'язкові поля (`name` для users, `title` для articles)
- Порожні та неправильні дані
- Валідні дані різними мовами (українська, англійська)

✅ **Контроль доступу**
- Тільки admin може створювати/редагувати/видаляти статті
- Users можуть редагувати тільки свої дані
- Правильне розмежування прав доступу

✅ **Middleware функціональність**
- Логування всіх запитів
- Створення та управління сесіями
- Обробка помилок (404, 500)
- ID валідація в URL параметрах

✅ **Повні workflow сценарії**
- Повний CRUD цикл для користувачів
- Адміністраторський workflow для статей

#### Результати тестів

Усі тести автоматично виконують HTTP запити до сервера та перевіряють:
- Правильність статус кодів
- Відповідність тексту відповідей
- Наявність необхідних заголовків (наприклад, `X-Session-ID`)
- Правильну роботу всіх middleware

**Приклад результату:**
```
✓ 36 тестів пройшли успішно
✓ Покривають всі команди з README
✓ Тестують реальні HTTP запити  
✓ Перевіряють всі middleware
```

### Ручне тестування API

Для ручної перевірки функціональності можна використовувати curl команди:

#### 1. Тестування аутентифікації

**Без авторизації (401):**
```bash
curl http://localhost:3000/users
```

**З авторизацією:**
```bash
curl -H "Authorization: Bearer your-token" http://localhost:3000/users
```

#### 2. Тестування ролей

**Звичайний користувач:**
```bash
curl -H "Authorization: Bearer token" -H "X-User-Role: user" http://localhost:3000/articles
```

**Адміністратор:**
```bash
curl -H "Authorization: Bearer token" -H "X-User-Role: admin" -X POST -H "Content-Type: application/json" -d "{\"title\":\"Test Article\"}" http://localhost:3000/articles
```

#### 3. Тестування валідації

**Невалідні дані (400):**
```bash
curl -X POST -H "Authorization: Bearer token" -H "Content-Type: application/json" -d "{}" http://localhost:3000/users
```

**Валідні дані:**
```bash
curl -X POST -H "Authorization: Bearer token" -H "Content-Type: application/json" -d "{\"name\":\"John Doe\"}" http://localhost:3000/users
```

#### 4. Тестування сесій

**Створення сесії:**
```bash
curl -v http://localhost:3000/
```

**Використання існуючої сесії:**
```bash
curl -H "X-Session-ID: session-id-from-response" http://localhost:3000/
```

### Заголовки для тестування

| Заголовок | Опис | Приклад |
|-----------|------|---------|
| `Authorization` | Токен аутентифікації | `Bearer your-token` |
| `X-User-Role` | Роль користувача | `user` або `admin` |
| `X-User-ID` | ID поточного користувача | `123` |
| `X-Session-ID` | ID сесії | Отримується автоматично |

## Приклади використання

### Повний цикл роботи з користувачем

```bash
# 1. Отримання списку користувачів
curl -H "Authorization: Bearer token" http://localhost:3000/users

# 2. Створення нового користувача
curl -X POST -H "Authorization: Bearer token" -H "Content-Type: application/json" -d "{\"name\":\"Sergii\"}" http://localhost:3000/users

# 3. Отримання користувача за ID
curl -H "Authorization: Bearer token" http://localhost:3000/users/123

# 4. Оновлення користувача
curl -X PUT -H "Authorization: Bearer token" -H "X-User-ID: 123" -H "Content-Type: application/json" -d "{\"name\":\"Sergii K\"}" http://localhost:3000/users/123

# 5. Видалення користувача
curl -X DELETE -H "Authorization: Bearer token" -H "X-User-ID: 123" http://localhost:3000/users/123
```

### Робота зі статтями

```bash
# 1. Перегляд статей (доступно всім)
curl -H "Authorization: Bearer token" http://localhost:3000/articles

# 2. Створення статті (тільки admin)
curl -X POST -H "Authorization: Bearer token" -H "X-User-Role: admin" -H "Content-Type: application/json" -d "{\"title\":\"My Article\"}" http://localhost:3000/articles

# 3. Оновлення статті (тільки admin)
curl -X PUT -H "Authorization: Bearer token" -H "X-User-Role: admin" -H "Content-Type: application/json" -d "{\"title\":\"Updated Article\"}" http://localhost:3000/articles/456
```

## Структура проекту

```
express-hw02/
├── src/
│   ├── middleware/          # Мідлвари
│   │   ├── index.mjs       # Централізований експорт
│   │   ├── auth.mjs        # Аутентифікація
│   │   ├── validation.mjs  # Валідація даних
│   │   ├── access.mjs      # Контроль доступу
│   │   ├── logging.mjs     # Логування
│   │   ├── session.mjs     # Управління сесіями
│   │   └── errorHandler.mjs # Обробка помилок
│   ├── routes/             # Маршрути
│   │   ├── root.mjs        # Root маршрути
│   │   ├── users.mjs       # User маршрути
│   │   └── articles.mjs    # Article маршрути
│   ├── validation/         # Функції валідації
│   │   └── validation.mjs
│   ├── middleware.test.js  # Автоматичні інтеграційні тести (36 тестів)
│   ├── server.mjs          # Головний сервер
│   ├── ASSIGNMENT.md       # Технічне завдання
│   └── MIDDLEWARE_DOCS.md  # Документація мідлварів
├── package.json            # Залежності та скрипти
├── vitest.config.js        # Конфігурація тестів
├── vitest.setup.js         # Налаштування тестів
└── README.md              # Ця документація
```

## Коди відповідей

| Код | Опис | Причина |
|-----|------|---------|
| 200 | OK | Успішний GET/PUT запит |
| 201 | Created | Успішне створення ресурсу |
| 204 | No Content | Успішне видалення |
| 400 | Bad Request | Невалідні дані |
| 401 | Unauthorized | Відсутня авторизація |
| 403 | Forbidden | Недостатньо прав |
| 404 | Not Found | Ресурс не знайдено |
| 500 | Internal Server Error | Помилка сервера |

## Розробка

### Додавання нових мідлварів

1. Створіть файл у `src/middleware/`
2. Експортуйте мідлвар у `src/middleware/index.mjs`
3. Застосуйте у потрібних маршрутах

### Додавання нових маршрутів

1. Створіть файл у `src/routes/`
2. Імпортуйте потрібні мідлвари
3. Додайте маршрут у `src/server.mjs`

## Примітки

- **Тестування**: 36 автоматичних тестів покривають всі функції API та middleware
- **Сесії**: Зберігаються в пам'яті (для production використовуйте Redis)  
- **Ролі**: Система підтримує 'user' та 'admin' з різними правами доступу
- **Логування**: Всі мідлвари мають детальне логування для відстеження
- **Валідація**: Використовує власні функції валідації з підтримкою різних мов
- **Безпека**: Багаторівнева система захисту від неавторизованого доступу
