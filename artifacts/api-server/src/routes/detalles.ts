import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { detallePedidoTable, platillosTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

router.get("/pedidos/:id/detalles", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const idPedido = parseInt(raw, 10);
  const detalles = await db
    .select()
    .from(detallePedidoTable)
    .where(eq(detallePedidoTable.idPedido, idPedido));
  res.json(detalles);
});

router.post("/pedidos/:id/detalles", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const idPedido = parseInt(raw, 10);
  const { idPlatillo, cantidad, notasEspeciales } = req.body as {
    idPlatillo?: number;
    cantidad?: number;
    notasEspeciales?: string;
  };

  if (!idPlatillo || !cantidad) {
    res.status(400).json({ error: "Campos requeridos faltantes" });
    return;
  }

  const [platillo] = await db
    .select()
    .from(platillosTable)
    .where(eq(platillosTable.id, idPlatillo));

  if (!platillo) {
    res.status(404).json({ error: "Platillo no encontrado" });
    return;
  }

  const [detalle] = await db
    .insert(detallePedidoTable)
    .values({
      idPedido,
      idPlatillo,
      cantidad,
      precioUnitario: platillo.precio,
      notasEspeciales: notasEspeciales ?? null,
    })
    .returning();

  res.status(201).json(detalle);
});

router.delete("/pedidos/:id/detalles/:detalleId", requireAuth, async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const rawDetalleId = Array.isArray(req.params.detalleId) ? req.params.detalleId[0] : req.params.detalleId;
  const idPedido = parseInt(rawId, 10);
  const idDetalle = parseInt(rawDetalleId, 10);

  await db
    .delete(detallePedidoTable)
    .where(and(eq(detallePedidoTable.id, idDetalle), eq(detallePedidoTable.idPedido, idPedido)));

  res.sendStatus(204);
});

export default router;
