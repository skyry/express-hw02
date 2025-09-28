// Мідлвар для перевірки прав доступу до користувачів

export function checkUserAccess(req, res, next) {
    const { method, params } = req;
    const userRole = req.userRole || 'user';
    const currentUserId = req.headers['x-user-id']; // Симуляція поточного користувача
    
    // Адміністратори мають повний доступ
    if (userRole === 'admin') {console.log(`Admin access granted for ${method} operation`);return next();}
    
    // Звичайні користувачі можуть тільки переглядати список користувачів
    if (method === 'GET' && !params.userId) {console.log(`User list access granted for role: ${userRole}`);return next();}
    
    // Користувачі можуть редагувати тільки свої дані
    if (params.userId && (method === 'PUT' || method === 'DELETE')) {
        if (currentUserId !== params.userId) {
            return res.status(403).send('Access denied. You can only modify your own data.');
        }
    }
    
    console.log(`User access granted for ${method} operation`);
    next();
}

// Мідлвар для перевірки прав доступу до статей

export function checkArticleAccess(req, res, next) {
    const { method } = req;
    const userRole = req.userRole || 'user';
    
    // Перевірка прав доступу для різних операцій
    if (method === 'POST' || method === 'PUT' || method === 'DELETE') {
        // Тільки адміністратори можуть створювати, редагувати та видаляти статті
        if (userRole !== 'admin') {
            return res.status(403).send('Access denied. Only administrators can modify articles.');
        }
    }
    
    console.log(`Article access granted for ${method} operation (role: ${userRole})`);
    next();
}