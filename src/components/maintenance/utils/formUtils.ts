
// Helper function to ensure values are never empty strings for SelectItems
export const safeSelectValue = (value: string | undefined | null): string => {
  if (!value || value.trim() === "") return "not_specified";
  return value;
};
