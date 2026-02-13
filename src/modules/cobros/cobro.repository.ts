import { pool } from "../../config/database";

export const createCobro = async (data: any) => {
  return pool.query(
    `INSERT INTO cobros (cliente_id, monto, moneda, estado, referencia_externa)
     VALUES ($1,$2,$3,'PENDIENTE',$4)
     RETURNING *`,
    [data.cliente_id, data.monto, data.moneda, data.referencia_externa]
  );
};

export const findCobroById = async (id: number) => {
  return pool.query("SELECT * FROM cobros WHERE id=$1", [id]);
};

export const updateCobroEstado = async (
  id: number,
  estado: string
) => {
  return pool.query(
    `UPDATE cobros
     SET estado=$1, fecha_proceso=NOW()
     WHERE id=$2
     RETURNING *`,
    [estado, id]
  );
};

export const findCobrosByCliente = async (
  clienteId: number,
  estado?: string,
  desde?: string,
  hasta?: string
) => {
  let query = "SELECT * FROM cobros WHERE cliente_id=$1";
  const params: any[] = [clienteId];

  if (estado) {
    params.push(estado);
    query += ` AND estado=$${params.length}`;
  }

  if (desde) {
    params.push(desde);
    query += ` AND fecha_creacion >= $${params.length}`;
  }

  if (hasta) {
    params.push(hasta);
    query += ` AND fecha_creacion <= $${params.length}`;
  }

  return pool.query(query, params);
};