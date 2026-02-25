import { Router } from 'express';
import * as controller from './checklists.controller.js';
import { protect, isAdmin } from '../../middleware/auth.middleware.js';

const router = Router();

router.get('/', protect, isAdmin, controller.getChecklists);

export default router;
