import { pgTable, serial, integer, smallint, numeric, text } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { pedidosTable } from "./pedidos";
import { platillosTable } from "./platillos";

export const detallePedidoTable = pgTable("detalle_pedido", {
  id: serial("id_detalle").primaryKey(),
  idPedido: integer("id_pedido").notNull().references(() => pedidosTable.id, { onDelete: "cascade" }),
  idPlatillo: integer("id_platillo").notNull().references(() => platillosTable.id),
  cantidad: smallint("cantidad").notNull().default(1),
  precioUnitario: numeric("precio_unitario", { precision: 8, scale: 2 }).notNull(),
  notasEspeciales: text("notas_especiales"),
});

export const insertDetallePedidoSchema = createInsertSchema(detallePedidoTable).omit({ id: true });
export type InsertDetallePedido = z.infer<typeof insertDetallePedidoSchema>;
export type DetallePedido = typeof detallePedidoTable.$inferSelect;
