import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { pedidosTable, mesasTable, detallePedidoTable } from "@workspace/db";
import { eq, inArray } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

router.get("/pedidos", requireAuth, async (req, res): Promise<void> => {
  const { estado } = req.query as { estado?: string };

  let query = db.select().from(pedidosTable).$dynamic();
  if (estado) {
    query = query.where(eq(pedidosTable.estado, estado as "pendiente" | "en_cocina" | "listo"));
  }

  const pedidos = await query.orderBy(pedidosTable.horaApertura);
  res.json(pedidos);
});

router.post("/pedidos", requireAuth, async (req, res): Promise<void> => {
  const { idMesa, idMesero, notas } = req.body as {
    idMesa?: string;
    idMesero?: number;
    notas?: string;
  };

  if (!idMesa || !idMesero) {
    res.status(400).json({ error: "Campos requeridos faltantes" });
    return;
  }

  const [pedido] = await db
    .insert(pedidosTable)
    .values({ idMesa, idMesero, notas: notas ?? null })
    .returning();

  await db
    .update(mesasTable)
    .set({ estado: "ocupada" })
    .where(eq(mesasTable.id, idMesa));

  res.status(201).json(pedido);
});

router.get("/pedidos/:id", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  const [pedido] = await db.select().from(pedidosTable).where(eq(pedidosTable.id, id));
  if (!pedido) {
    res.status(404).json({ error: "Pedido no encontrado" });
    return;
  }

  const detalles = await db
    .select()
    .from(detallePedidoTable)
    .where(eq(detallePedidoTable.idPedido, id));

  res.json({ ...pedido, detalles });
});

router.patch("/pedidos/:id", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const { estado, notas } = req.body as { estado?: string; notas?: string };

  const updates: Record<string, unknown> = {};
  if (estado !== undefined) updates.estado = estado;
  if (notas !== undefined) updates.notas = notas;

  const [pedido] = await db
    .update(pedidosTable)
    .set(updates)
    .where(eq(pedidosTable.id, id))
    .returning();

  if (!pedido) {
    res.status(404).json({ error: "Pedido no encontrado" });
    return;
  }

  if (estado === "listo") {
    await db
      .update(mesasTable)
      .set({ estado: "en_espera" })
      .where(eq(mesasTable.id, pedido.idMesa));
  }

  res.json(pedido);
});

router.delete("/pedidos/:id", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  await db.delete(pedidosTable).where(eq(pedidosTable.id, id));
  res.sendStatus(204);
});

export default router;
