export type ConceptoNomina = {
  concepto: string;
  monto: string;
};

/**
 * Al elegir un trabajador, el concepto "Salario" se precarga con su salario
 * base. El administrador puede cambiarlo antes de guardar.
 */
export function aplicarSalarioBase(
  conceptos: ConceptoNomina[],
  salarioBase: number,
): ConceptoNomina[] {
  const indice = conceptos.findIndex(
    (concepto) => concepto.concepto.trim().toLowerCase() === "salario",
  );

  if (indice < 0) {
    return conceptos;
  }

  return conceptos.map((concepto, i) =>
    i === indice
      ? {
          ...concepto,
          monto: salarioBase > 0 ? String(salarioBase) : "",
        }
      : concepto,
  );
}
