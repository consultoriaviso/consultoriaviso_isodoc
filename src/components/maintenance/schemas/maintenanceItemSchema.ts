
import * as z from "zod";

// Schema for both equipment and common fields
const baseItemSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  location: z.string().optional(),
  department: z.string().optional(),
  status: z.enum(["Active", "UnderMaintenance", "Obsolete"]),
  responsibleUserIds: z.array(z.string()).optional(),
  periodicity: z.object({
    value: z.number().min(1, "Valor é obrigatório"),
    unit: z.enum(["Days", "Months", "Years"])
  }).optional(),
  preventiveDescription: z.string().optional(),
  // Multi-standard fields
  equipment_type: z.string().optional(),
  legal_requirement_ref: z.string().optional(),
});

// Schema for equipment-specific fields
const equipmentSchema = baseItemSchema.extend({
  type: z.literal("Equipment"),
  serialNumber: z.string().optional(),
  brand: z.string().optional(),
  model: z.string().optional(),
  manufactureYear: z.number().optional(),
  equipment_type: z.string().min(1, "Tipo de equipamento é obrigatório"),
});

// Schema for space-specific fields
const spaceSchema = baseItemSchema.extend({
  type: z.literal("Space"),
  area: z.number().optional(),
  floor: z.string().optional(),
  constructionYear: z.number().optional(),
  constructionType: z.string().optional(),
  materials: z.array(z.string()).optional(),
});

// Combined schema for both types
export const maintenanceItemSchema = z.discriminatedUnion("type", [
  equipmentSchema,
  spaceSchema
]);

export type MaintenanceItemFormData = z.infer<typeof maintenanceItemSchema>;
