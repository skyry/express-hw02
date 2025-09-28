import {Router} from 'express';
import { 
    basicAuth, 
    checkUserRole, 
    validateUserInput, 
    validateUserId, 
    checkUserAccess 
} from '../middleware/index.mjs';

const userRouter = Router();

// Застосування мідлварів аутентифікації для всіх маршрутів користувачів
userRouter.use(basicAuth);
userRouter.use(checkUserRole('user'));

// Маршрути для users
userRouter.get('/', checkUserAccess, (req, res) => {res.status(200).send('Get users route');});

userRouter.post('/', validateUserInput, checkUserAccess, (req, res) => {res.status(201).send('Post users route');});

// Маршрути для users/:userId з валідацією ID
userRouter.get('/:userId', validateUserId, checkUserAccess, (req, res) => {
    const {userId} = req.params;
    res.status(200).send(`Get user by Id route: ${userId}`);
});

userRouter.put('/:userId', validateUserId, validateUserInput, checkUserAccess, (req, res) => {
    const {userId} = req.params;
    res.status(200).send(`Put user by Id route: ${userId}`);
});

userRouter.delete('/:userId', validateUserId, checkUserAccess, (req, res) => {
    const {userId} = req.params;
    res.status(204).send();
});

export {userRouter};