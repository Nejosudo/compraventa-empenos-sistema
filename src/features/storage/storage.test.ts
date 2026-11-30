// @vitest-environment node

import { describe, expect, it } from "vitest";
import {
  buildDocumentPath,
  extensionForMime,
  isAllowedMime,
  pathBelongsToLocal,
  safeFileName,
} from "@/lib/storage/paths";
import { formatBytes } from "@/lib/format";

const LOCAL = "aaaaaaaa-0000-0000-0000-000000000001";

describe("storage paths", () => {
  it("construye una ruta con local, entidad y extensión", () => {
    const path = buildDocumentPath({
      localId: LOCAL,
      entidadId: LOCAL,
      mime: "application/pdf",
    });

    expect(path.startsWith(`${LOCAL}/documentos/${LOCAL}/`)).toBe(true);
    expect(path.endsWith(".pdf")).toBe(true);
  });

  it("rechaza MIME sin extensión conocida", () => {
    expect(extensionForMime("application/x-msdownload")).toBeNull();
    expect(() =>
      buildDocumentPath({
        localId: LOCAL,
        entidadId: LOCAL,
        mime: "application/x-msdownload",
      }),
    ).toThrow();
  });

  it("valida MIME por bucket", () => {
    expect(isAllowedMime("sensible", "application/pdf")).toBe(true);
    expect(isAllowedMime("sensible", "image/webp")).toBe(true);
    expect(
      isAllowedMime(
        "sensible",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ),
    ).toBe(true);
    expect(isAllowedMime("contratos", "image/webp")).toBe(false);
  });

  it("construye una ruta DOCX", () => {
    const path = buildDocumentPath({
      localId: LOCAL,
      entidadId: LOCAL,
      mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });

    expect(path.endsWith(".docx")).toBe(true);
  });

  it("detecta rutas de otro local o con traversal", () => {
    expect(pathBelongsToLocal(`${LOCAL}/sensible/local/a.pdf`, LOCAL)).toBe(
      true,
    );
    expect(
      pathBelongsToLocal(
        "bbbbbbbb-0000-0000-0000-000000000001/sensible/local/a.pdf",
        LOCAL,
      ),
    ).toBe(false);
    expect(pathBelongsToLocal(`${LOCAL}/../a.pdf`, LOCAL)).toBe(false);
  });

  it("sanea nombres de archivo", () => {
    expect(safeFileName("../../RUT cliente.pdf")).toBe("RUT cliente.pdf");
    expect(safeFileName("a<b>c.pdf")).toBe("a_b_c.pdf");
  });
});

describe("formatBytes", () => {
  it("formatea bytes, KB y MB", () => {
    expect(formatBytes(500)).toBe("500 B");
    expect(formatBytes(2048)).toBe("2.0 KB");
    expect(formatBytes(2 * 1024 * 1024)).toBe("2.0 MB");
  });
});
