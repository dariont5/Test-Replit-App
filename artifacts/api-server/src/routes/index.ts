import { Router, type IRouter } from "express";
import healthRouter from "./health";
import samplesRouter from "./samples";
import coasRouter from "./coas";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(samplesRouter);
router.use(coasRouter);
router.use(dashboardRouter);

export default router;
