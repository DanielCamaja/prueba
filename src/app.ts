import express from "express";
import dotenv from "dotenv";
import { loggerMiddleware } from "./middlewares/logger.middleware";
import { errorHandler } from "./middlewares/error.middleware";
import clientesRoutes from "../src/modules/clientes/cliente.routes";
import cobrosRoutes from "../src/modules/cobros/cobro.routes";
import { authMiddleware } from "./middlewares/auth.middleware";

dotenv.config();

const app = express();

app.use(express.json());
app.use(loggerMiddleware);
app.use(authMiddleware);

app.use("/clientes", clientesRoutes);
app.use("/cobros", cobrosRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.use(errorHandler);

export default app;
