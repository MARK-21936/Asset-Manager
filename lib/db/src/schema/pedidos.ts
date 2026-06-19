import { pgTable, text, serial, integer, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { mesasTable } from "./mesas";
import { usuariosTable } from "./usuarios";

export const estadoPedidoEnum = pgEnum("estado_pedido", ["pendiente", "en_cocina", "listo"]);

export const pedidosTable = pgTable("pedidos", {
  id: serial("id_pedido").primaryKey(),
  idMesa: text("id_mesa").notNull().references(() => mesasTable.id),
  idMesero: integer("id_mesero").notNull().references(() => usuariosTable.id),
  horaApertura: timestamp("hora_apertura", { withTimezone: true }).notNull().defaultNow(),
  estado: estadoPedidoEnum("estado").notNull().default("pendiente"),
  notas: text("notas"),
});

export const insertPedidoSchema = createInsertSchema(pedidosTable).omit({ id: true, horaApertura: true });
export type InsertPedido = z.infer<typeof insertPedidoSchema>;
export type Pedido = typeof pedidosTable.$inferSelect;
