import { pool } from "../../config/database";

export const createCliente = async (data: any) => {
  const query = `
    INSERT INTO clientes (nombre, dpi, email, telefono)
    VALUES ($1,$2,$3,$4)
    RETURNING *;
  `;

  const values = [data.nombre, data.dpi, data.email, data.telefono];

  return pool.query(query, values);
};

export const findByDpi = async (dpi: string) => {
  return pool.query("SELECT * FROM clientes WHERE dpi = $1", [dpi]);
};

export const findById = async (id: number) => {
  const result = await pool.query(
    "SELECT * FROM clientes WHERE id = $1",
    [id]
  );
  return result.rows[0];
};