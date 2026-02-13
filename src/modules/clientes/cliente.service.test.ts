import { describe, expect, it, jest } from "@jest/globals";
import * as repo from "./cliente.repository";
import { crearCliente } from "./cliente.service";

jest.mock("./cliente.repository");

const mockedRepo = repo as jest.Mocked<typeof repo>;

describe("cliente.service", () => {
  it("debe lanzar 400 cuando el DPI ya existe", async () => {
    mockedRepo.findByDpi.mockResolvedValueOnce({ rowCount: 1, rows: [{}] } as any);

    await expect(
      crearCliente({ nombre: "Ana", dpi: "1234567890101" })
    ).rejects.toMatchObject({
      status: 400,
      message: "DPI ya existe",
    });
  });

  it("debe crear cliente cuando el DPI no existe", async () => {
    mockedRepo.findByDpi.mockResolvedValueOnce({ rowCount: 0, rows: [] } as any);
    mockedRepo.createCliente.mockResolvedValueOnce({
      rowCount: 1,
      rows: [{ id: 1, nombre: "Ana", dpi: "1234567890101" }],
    } as any);

    const result = await crearCliente({ nombre: "Ana", dpi: "1234567890101" });

    expect(mockedRepo.createCliente).toHaveBeenCalledWith({
      nombre: "Ana",
      dpi: "1234567890101",
    });
    expect(result.rows[0].id).toBe(1);
  });
});
