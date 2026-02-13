import * as repo from "../clientes/cliente.repository"

export const crearCliente = async (data: any) => {
  const exists = await repo.findByDpi(data.dpi);

  if (exists.rowCount) {
    throw { status: 400, message: "DPI ya existe" };
  }

  return repo.createCliente(data);
};