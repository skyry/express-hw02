import {Router} from 'express';
import { 
    basicAuth, 
    checkUserRole, 
    validateArticleInput, 
    validateArticleId, 
    checkArticleAccess 
} from '../middleware/index.mjs';

const articleRouter = Router();

// Застосування мідлварів аутентифікації для всіх маршрутів статей
articleRouter.use(basicAuth);
articleRouter.use(checkUserRole('user'));

// Маршрути для articles
articleRouter.get('/', (req, res) => {res.status(200).send('Get articles route');});

articleRouter.post('/', validateArticleInput, checkArticleAccess, (req, res) => {res.status(201).send('Post articles route');});

// Маршрути для articles/:articleId з валідацією ID та перевіркою доступу
articleRouter.get('/:articleId', validateArticleId, (req, res) => {
    const {articleId} = req.params;
    res.status(200).send(`Get article by Id route: ${articleId}`);
});

articleRouter.put('/:articleId', validateArticleId, validateArticleInput, checkArticleAccess, (req, res) => {
    const {articleId} = req.params;
    res.status(200).send(`Put article by Id route: ${articleId}`);
});

articleRouter.delete('/:articleId', validateArticleId, checkArticleAccess, (req, res) => {
    const {articleId} = req.params;
    res.status(204).send();
});

export {articleRouter};