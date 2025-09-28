import {Router} from 'express';
import { logRootRequests } from '../middleware/index.mjs';

const rootRouter = Router();

// Застосування мідлвару логування для root маршруту
rootRouter.use(logRootRequests);

// Маршрут для root
rootRouter.get('/', (req, res) => {res.status(200).send('Get root route');});

export {rootRouter};