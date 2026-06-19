import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { cuentasTable, pedidosTable, detallePedidoTable, mesasTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

router.get("/cuentas", requireAuth, async (_req, res): Promise<void> => {
  const cuentas = await db
    .select()
    .from(cuentasTable)
    .where(eq(cuentasTable.fecha, sql`CURRENT_DATE`))
    .orderBy(cuentasTable.folio);
  res.json(cuentas);
});

router.post("/cuentas", requireAuth, async (req, res): Promise<void> => {
  const { idPedido, metodoPago, divisionComensales } = req.body as {
    idPedido?: number;
    metodoPago?: string;
    divisionComensales?: number;
  };

  if (!idPedido || !metodoPago) {
    res.status(400).json({ error: "Campos requeridos faltantes" });
    return;
  }

  const detalles = await db
    .select()
    .from(detallePedidoTable)
    .where(eq(detallePedidoTable.idPedido, idPedido));

  const subtotal = detalles.reduce(
    (acc, d) => acc + parseFloat(d.precioUnitario) * d.cantidad,
    0,
  );
  const iva = subtotal * 0.16;
  const propinasugerida = subtotal * 0.1;
  const total = subtotal + iva;

  const now = new Date();
  const fecha = now.toISOString().split("T")[0];
  const hora = now.toTimeString().split(" ")[0];

  const [pedido] = await db.select().from(pedidosTable).where(eq(pedidosTable.id, idPedido));

  const [cuenta] = await db
    .insert(cuentasTable)
    .values({
      idPedido,
      fecha: fecha!,
      hora: hora!,
      subtotal: subtotal.toFixed(2),
      iva: iva.toFixed(2),
      propinasugerida: propinasugerida.toFixed(2),
      total: total.toFixed(2),
      metodoPago: metodoPago as "efectivo" | "tarjeta",
      divisionComensales: divisionComensales ?? 1,
    })
    .returning();

  if (pedido) {
    await db
      .update(mesasTable)
      .set({ estado: "libre" })
      .where(eq(mesasTable.id, pedido.idMesa));
  }

  res.status(201).json(cuenta);
});

router.get("/cuentas/:folio", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.folio) ? req.params.folio[0] : req.params.folio;
  const folio = parseInt(raw, 10);
  const [cuenta] = await db.select().from(cuentasTable).where(eq(cuentasTable.folio, folio));

  if (!cuenta) {
    res.status(404).json({ error: "Cuenta no encontrada" });
    return;
  }
  res.json(cuenta);
});

export default router;
