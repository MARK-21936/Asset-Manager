import { pgTable, text, smallint, integer, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usuariosTable } from "./usuarios";

export const estadoMesaEnum = pgEnum("estado_mesa", ["libre", "ocupada", "en_espera"]);

export const mesasTable = pgTable("mesas", {
  id: text("id_mesa").primaryKey(),
  zona: text("zona").notNull(),
  estado: estadoMesaEnum("estado").notNull().default("libre"),
  capacidad: smallint("capacidad").notNull(),
  meseroAsignado: integer("mesero_asignado").references(() => usuariosTable.id, { onDelete: "set null" }),
});

export const insertMesaSchema = createInsertSchema(mesasTable);
export type InsertMesa = z.infer<typeof insertMesaSchema>;
export type Mesa = typeof mesasTable.$inferSelect;
