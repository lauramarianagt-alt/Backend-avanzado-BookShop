import { Router } from 'express';

import { LoginUserController } from '../controllers/LoginUserController';
import { RegisterUserController } from '../controllers/RegisterUserController';

const userRoutes = Router();

const registerUserController = new RegisterUserController();
const loginUserController = new LoginUserController();

userRoutes.post('/authentication/signup', (req, res) => {
  return registerUserController.handle(req, res);
});

userRoutes.post('/authentication/signin', (req, res) => {
  return loginUserController.handle(req, res);
});

export { userRoutes };
