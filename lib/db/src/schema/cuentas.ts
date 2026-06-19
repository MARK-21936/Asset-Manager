import { pgTable, serial, integer, date, time, numeric, smallint, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { pedidosTable } from "./pedidos";

export const metodoPagoEnum = pgEnum("metodo_pago", ["efectivo", "tarjeta"]);

export const cuentasTable = pgTable("cuentas", {
  folio: serial("folio").primaryKey(),
  idPedido: integer("id_pedido").notNull().unique().references(() => pedidosTable.id),
  fecha: date("fecha", { mode: "string" }).notNull(),
  hora: time("hora").notNull(),
  subtotal: numeric("subtotal", { precision: 10, scale: 2 }).notNull(),
  iva: numeric("iva", { precision: 10, scale: 2 }).notNull(),
  propinasugerida: numeric("propina_sugerida", { precision: 8, scale: 2 }).notNull(),
  total: numeric("total", { precision: 10, scale: 2 }).notNull(),
  metodoPago: metodoPagoEnum("metodo_pago").notNull(),
  divisionComensales: smallint("division_comensales").notNull().default(1),
});

export const insertCuentaSchema = createInsertSchema(cuentasTable).omit({ folio: true });
export type InsertCuenta = z.infer<typeof insertCuentaSchema>;
export type Cuenta = typeof cuentasTable.$inferSelect;
