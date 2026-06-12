import { Router, type IRouter } from "express";
import healthRouter from "./health";
import programsRouter from "./programs";
import batchesRouter from "./batches";
import registrationsRouter from "./registrations";
import adminRouter from "./admin";
import settingsRouter from "./settings";

const router: IRouter = Router();

router.use(healthRouter);
router.use(programsRouter);
router.use(batchesRouter);
router.use(registrationsRouter);
router.use(adminRouter);
router.use(settingsRouter);

export default router;
