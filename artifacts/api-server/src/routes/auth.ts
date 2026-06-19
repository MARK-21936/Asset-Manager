import { Router, type IRouter } from "express";
import bcrypt from "bcrypt";
import { db } from "@workspace/db";
import { usuariosTable } from "@workspace/db";
import { eq } from "drizzle-orm";

declare module "express-session" {
  interface SessionData {
    userId: number;
    rol: string;
  }
}

const router: IRouter = Router();

router.post("/auth/login", async (req, res): Promise<void> => {
  const { nombreUsuario, password } = req.body as { nombreUsuario?: string; password?: string };
  if (!nombreUsuario || !password) {
    res.status(400).json({ error: "Nombre de usuario y contraseña requeridos" });
    return;
  }
  const [usuario] = await db
    .select()
    .from(usuariosTable)
    .where(eq(usuariosTable.nombreUsuario, nombreUsuario));

  if (!usuario) {
    res.status(401).json({ error: "Credenciales inválidas" });
    return;
  }

  if (usuario.estadoCuenta !== "activo") {
    res.status(401).json({ error: "Cuenta inactiva o pendiente" });
    return;
  }

  const valid = await bcrypt.compare(password, usuario.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Credenciales inválidas" });
    return;
  }

  req.session.userId = usuario.id;
  req.session.rol = usuario.rol;

  res.json({
    id: usuario.id,
    nombreCompleto: usuario.nombreCompleto,
    nombreUsuario: usuario.nombreUsuario,
    rol: usuario.rol,
    estadoCuenta: usuario.estadoCuenta,
  });
});

router.post("/auth/logout", (req, res): void => {
  req.session.destroy(() => {
    res.json({ message: "Sesión cerrada" });
  });
});

router.get("/auth/me", async (req, res): Promise<void> => {
  if (!req.session.userId) {
    res.status(401).json({ error: "No autenticado" });
    return;
  }
  const [usuario] = await db
    .select()
    .from(usuariosTable)
    .where(eq(usuariosTable.id, req.session.userId));

  if (!usuario) {
    res.status(401).json({ error: "Usuario no encontrado" });
    return;
  }

  res.json({
    id: usuario.id,
    nombreCompleto: usuario.nombreCompleto,
    nombreUsuario: usuario.nombreUsuario,
    rol: usuario.rol,
    estadoCuenta: usuario.estadoCuenta,
  });
});

export default router;
