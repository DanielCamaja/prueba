import * as repo from "../cobros/cobro.repository";
import * as clienteRepo from "../clientes/cliente.repository";
import * as auditoria from "../auditoria/auditoria.repository";

export const registrarCobro = async (data: any) => {
  const monto = Number(data.monto);

  if (isNaN(monto) || monto <= 0) {
    throw { status: 400, message: "Monto debe ser mayor a 0" };
  }

  const cliente = await clienteRepo.findById(data.cliente_id);

  if (!cliente) {
    throw { status: 404, message: "Cliente no existe" };
  }

  return repo.createCobro({
    ...data,
    monto
  });
};

export const procesarCobro = async (id: number) => {
  const cobro = await repo.findCobroById(id);

  if (!cobro.rowCount) {
    throw { status: 404, message: "Cobro no existe" };
  }

  if (cobro.rows[0].estado !== "PENDIENTE") {
    return cobro.rows[0];
  }

  const estado =
    Number(cobro.rows[0].monto) <= 1000 ? "PROCESADO" : "FALLIDO";

  const actualizado = await repo.updateCobroEstado(id, estado);

  await auditoria.createAuditoria("COBRO_PROCESADO", actualizado.rows[0]);

  return actualizado.rows[0];
};

export const procesarLote = async (ids: number[]) => {
  let procesados = 0;
  let fallidos = 0;

  for (const id of ids) {
    const result = await procesarCobro(id);

    if (result.estado === "PROCESADO") procesados++;
    if (result.estado === "FALLIDO") fallidos++;
  }

  return {
    total: ids.length,
    procesados,
    fallidos,
  };
};