import { Router } from 'express';
import * as controller from './cobro.controller';

const router = Router();

router.post("/lotes/procesar", controller.procesarLote);
router.post("/:id/procesar", controller.procesar);
router.post("/", controller.registrar);

export default router;
