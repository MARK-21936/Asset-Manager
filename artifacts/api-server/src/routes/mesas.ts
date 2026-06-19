import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { mesasTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

router.get("/mesas", requireAuth, async (_req, res): Promise<void> => {
  const mesas = await db.select().from(mesasTable).orderBy(mesasTable.id);
  res.json(mesas);
});

router.post("/mesas", requireAuth, async (req, res): Promise<void> => {
  const { id, zona, capacidad, estado } = req.body as {
    id?: string;
    zona?: string;
    capacidad?: number;
    estado?: string;
  };

  if (!id || !zona || !capacidad) {
    res.status(400).json({ error: "Campos requeridos faltantes" });
    return;
  }

  const [mesa] = await db
    .insert(mesasTable)
    .values({
      id,
      zona,
      capacidad,
      estado: (estado ?? "libre") as "libre" | "ocupada" | "en_espera",
    })
    .returning();

  res.status(201).json(mesa);
});

router.get("/mesas/:id", requireAuth, async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const [mesa] = await db.select().from(mesasTable).where(eq(mesasTable.id, id));

  if (!mesa) {
    res.status(404).json({ error: "Mesa no encontrada" });
    return;
  }
  res.json(mesa);
});

router.patch("/mesas/:id", requireAuth, async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const { zona, capacidad, estado, meseroAsignado } = req.body as {
    zona?: string;
    capacidad?: number;
    estado?: string;
    meseroAsignado?: number | null;
  };

  const updates: Record<string, unknown> = {};
  if (zona !== undefined) updates.zona = zona;
  if (capacidad !== undefined) updates.capacidad = capacidad;
  if (estado !== undefined) updates.estado = estado;
  if (meseroAsignado !== undefined) updates.meseroAsignado = meseroAsignado;

  const [mesa] = await db
    .update(mesasTable)
    .set(updates)
    .where(eq(mesasTable.id, id))
    .returning();

  if (!mesa) {
    res.status(404).json({ error: "Mesa no encontrada" });
    return;
  }
  res.json(mesa);
});

router.delete("/mesas/:id", requireAuth, async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  await db.delete(mesasTable).where(eq(mesasTable.id, id));
  res.sendStatus(204);
});

export default router;
