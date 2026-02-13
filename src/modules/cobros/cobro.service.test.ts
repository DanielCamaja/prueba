import { describe, expect, it, jest } from "@jest/globals";
import * as cobroRepo from "./cobro.repository";
import * as clienteRepo from "../clientes/cliente.repository";
import * as auditoriaRepo from "../auditoria/auditoria.repository";
import { procesarCobro, procesarLote, registrarCobro } from "./cobro.service";

jest.mock("./cobro.repository");
jest.mock("../clientes/cliente.repository");
jest.mock("../auditoria/auditoria.repository");

const mockedCobroRepo = cobroRepo as jest.Mocked<typeof cobroRepo>;
const mockedClienteRepo = clienteRepo as jest.Mocked<typeof clienteRepo>;
const mockedAuditoriaRepo = auditoriaRepo as jest.Mocked<typeof auditoriaRepo>;

describe("cobro.service", () => {
  it("debe lanzar 400 si el monto es menor o igual a 0", async () => {
    await expect(
      registrarCobro({
        cliente_id: 1,
        monto: 0,
        moneda: "GTQ",
        referencia_externa: "COBRO-001",
      })
    ).rejects.toMatchObject({
      status: 400,
      message: "Monto debe ser mayor a 0",
    });
  });

  it("debe lanzar 404 si el cliente no existe", async () => {
    mockedClienteRepo.findById.mockResolvedValueOnce(undefined as any);

    await expect(
      registrarCobro({
        cliente_id: 99,
        monto: 100,
        moneda: "GTQ",
        referencia_externa: "COBRO-002",
      })
    ).rejects.toMatchObject({
      status: 404,
      message: "Cliente no existe",
    });
  });

  it("debe crear cobro en estado PENDIENTE cuando los datos son válidos", async () => {
    mockedClienteRepo.findById.mockResolvedValueOnce({ id: 1 } as any);
    mockedCobroRepo.createCobro.mockResolvedValueOnce({
      rowCount: 1,
      rows: [{ id: 10, estado: "PENDIENTE" }],
    } as any);

    const result = await registrarCobro({
      cliente_id: 1,
      monto: 500,
      moneda: "GTQ",
      referencia_externa: "COBRO-003",
    });

    expect(mockedCobroRepo.createCobro).toHaveBeenCalledWith(
      expect.objectContaining({
        cliente_id: 1,
        monto: 500,
        moneda: "GTQ",
      })
    );
    expect(result.rows[0].estado).toBe("PENDIENTE");
  });

  it("debe ser idempotente al procesar cobro ya procesado", async () => {
    mockedCobroRepo.findCobroById.mockResolvedValueOnce({
      rowCount: 1,
      rows: [{ id: 1, estado: "PROCESADO", monto: "700.00" }],
    } as any);

    const result = await procesarCobro(1);

    expect(result.estado).toBe("PROCESADO");
    expect(mockedCobroRepo.updateCobroEstado).not.toHaveBeenCalled();
    expect(mockedAuditoriaRepo.createAuditoria).not.toHaveBeenCalled();
  });

  it("debe marcar PROCESADO cuando monto <= 1000 y auditar evento", async () => {
    mockedCobroRepo.findCobroById.mockResolvedValueOnce({
      rowCount: 1,
      rows: [{ id: 2, estado: "PENDIENTE", monto: "1000.00" }],
    } as any);
    mockedCobroRepo.updateCobroEstado.mockResolvedValueOnce({
      rowCount: 1,
      rows: [{ id: 2, estado: "PROCESADO", monto: "1000.00" }],
    } as any);
    mockedAuditoriaRepo.createAuditoria.mockResolvedValueOnce({} as any);

    const result = await procesarCobro(2);

    expect(mockedCobroRepo.updateCobroEstado).toHaveBeenCalledWith(2, "PROCESADO");
    expect(mockedAuditoriaRepo.createAuditoria).toHaveBeenCalledWith(
      "COBRO_PROCESADO",
      expect.objectContaining({ id: 2, estado: "PROCESADO" })
    );
    expect(result.estado).toBe("PROCESADO");
  });

  it("debe procesar lote y devolver resumen", async () => {
    mockedCobroRepo.findCobroById
      .mockResolvedValueOnce({
        rowCount: 1,
        rows: [{ id: 3, estado: "PENDIENTE", monto: "500.00" }],
      } as any)
      .mockResolvedValueOnce({
        rowCount: 1,
        rows: [{ id: 4, estado: "PENDIENTE", monto: "2000.00" }],
      } as any);
    mockedCobroRepo.updateCobroEstado
      .mockResolvedValueOnce({
        rowCount: 1,
        rows: [{ id: 3, estado: "PROCESADO" }],
      } as any)
      .mockResolvedValueOnce({
        rowCount: 1,
        rows: [{ id: 4, estado: "FALLIDO" }],
      } as any);
    mockedAuditoriaRepo.createAuditoria.mockResolvedValue({} as any);

    const result = await procesarLote([3, 4]);

    expect(result).toEqual({
      total: 2,
      procesados: 1,
      fallidos: 1,
    });
  });
});
