export const getTenantId = (): string | null => {
  const t = sessionStorage.getItem('tenantId');
  return t ? t : null;
};

export const isTenantContext = (): boolean => {
  return !!getTenantId();
};
