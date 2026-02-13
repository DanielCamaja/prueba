import { pool } from "../../config/database";

export const createAuditoria = async (
  evento: string,
  payload: any
) => {
  return pool.query(
    `INSERT INTO auditoria (evento, resumen_payload, usuario_sistema)
     VALUES ($1,$2,$3)`,
    [evento, JSON.stringify(payload), "SYSTEM"]
  );
};
