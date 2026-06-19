import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { cuentasTable, pedidosTable, mesasTable, usuariosTable, detallePedidoTable } from "@workspace/db";
import { eq, sql, inArray, count } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

router.get("/dashboard/resumen", requireAuth, async (_req, res): Promise<void> => {
  const [ventasHoyResult] = await db
    .select({ total: sql<string>`COALESCE(SUM(total), 0)` })
    .from(cuentasTable)
    .where(eq(cuentasTable.fecha, sql`CURRENT_DATE`));

  const [pedidosHoyResult] = await db
    .select({ total: count() })
    .from(pedidosTable)
    .where(sql`DATE(hora_apertura) = CURRENT_DATE`);

  const mesas = await db.select().from(mesasTable);
  const mesasOcupadas = mesas.filter((m) => m.estado !== "libre").length;
  const mesasTotales = mesas.length;

  const cuentasHoy = await db
    .select({ total: cuentasTable.total })
    .from(cuentasTable)
    .where(eq(cuentasTable.fecha, sql`CURRENT_DATE`));

  const pedidosHoyCount = pedidosHoyResult?.total ?? 0;
  const ticketPromedio =
    cuentasHoy.length > 0
      ? cuentasHoy.reduce((acc, c) => acc + parseFloat(c.total), 0) / cuentasHoy.length
      : 0;

  res.json({
    ventasHoy: parseFloat(ventasHoyResult?.total ?? "0"),
    pedidosHoy: pedidosHoyCount,
    mesasOcupadas,
    mesasTotales,
    ticketPromedio,
  });
});

router.get("/dashboard/pedidos-activos", requireAuth, async (_req, res): Promise<void> => {
  const pedidos = await db
    .select({
      id: pedidosTable.id,
      idMesa: pedidosTable.idMesa,
      idMesero: pedidosTable.idMesero,
      estado: pedidosTable.estado,
      horaApertura: pedidosTable.horaApertura,
    })
    .from(pedidosTable)
    .where(inArray(pedidosTable.estado, ["pendiente", "en_cocina"]));

  const result = await Promise.all(
    pedidos.map(async (p) => {
      const [usuario] = await db
        .select({ nombreCompleto: usuariosTable.nombreCompleto })
        .from(usuariosTable)
        .where(eq(usuariosTable.id, p.idMesero));

      const [countResult] = await db
        .select({ total: count() })
        .from(detallePedidoTable)
        .where(eq(detallePedidoTable.idPedido, p.id));

      return {
        id: p.id,
        idMesa: p.idMesa,
        nombreMesero: usuario?.nombreCompleto ?? "Desconocido",
        estado: p.estado,
        horaApertura: p.horaApertura,
        numPlatillos: countResult?.total ?? 0,
      };
    }),
  );

  res.json(result);
});

export default router;
