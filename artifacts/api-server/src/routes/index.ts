import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usuariosRouter from "./usuarios";
import mesasRouter from "./mesas";
import platillosRouter from "./platillos";
import pedidosRouter from "./pedidos";
import detallesRouter from "./detalles";
import cuentasRouter from "./cuentas";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usuariosRouter);
router.use(mesasRouter);
router.use(platillosRouter);
router.use(pedidosRouter);
router.use(detallesRouter);
router.use(cuentasRouter);
router.use(dashboardRouter);

export default router;
