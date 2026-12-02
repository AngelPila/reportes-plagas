/**
 * Empresa con la que se está trabajando. La fija SessionProvider al entrar;
 * los servicios de reportes, productos y datos de la empresa la usan para
 * leer y escribir siempre dentro de companies/{id}.
 */
let currentCompanyId: string | null = null;

export const setCurrentCompanyId = (id: string | null) => {
  currentCompanyId = id;
};

export const getCurrentCompanyId = () => currentCompanyId;

export const requireCompanyId = (): string => {
  if (!currentCompanyId) throw new Error('Todavía no perteneces a una empresa.');
  return currentCompanyId;
};
