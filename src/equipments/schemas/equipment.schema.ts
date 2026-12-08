import { z } from 'zod';

export const EquipmentCategorySchema = z.enum(['camera', 'laptop', 'sensor', 'projector']);
export const EquipmentStatusSchema = z.enum(['available', 'borrowed', 'repair']);

export const CreateEquipmentSchema = z
  .object({
    name: z.string().trim().min(1, 'ต้องระบุชื่ออุปกรณ์').max(120),
    type: EquipmentCategorySchema,
    status: EquipmentStatusSchema,
    pricePerDay: z.number().int().min(0).max(5000),
    year: z.number().int().min(2550).max(2569),
  })
  .refine(
    (data) => (data.status === 'repair' ? data.pricePerDay === 0 : true),
    {
      message: "หาก status เป็น 'repair' ค่า pricePerDay ต้องเป็น 0 เท่านั้น",
      path: ['pricePerDay'],
    },
  );

export const UpdateEquipmentSchema = z
  .object({
    name: z.string().trim().min(1, 'ต้องระบุชื่ออุปกรณ์').max(120).optional(),
    type: EquipmentCategorySchema.optional(),
    status: EquipmentStatusSchema.optional(),
    pricePerDay: z.number().int().min(0).max(5000).optional(),
    year: z.number().int().min(2550).max(2569).optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'ต้องระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 เขตข้อมูล',
  })
  .refine(
    (data) => (data.status === 'repair' && data.pricePerDay !== undefined ? data.pricePerDay === 0 : true),
    {
      message: "หาก status เป็น 'repair' ค่า pricePerDay ต้องเป็น 0 เท่านั้น",
      path: ['pricePerDay'],
    },
  );

export const QueryEquipmentsSchema = z.object({
  category: EquipmentCategorySchema.optional(),
  type: EquipmentCategorySchema.optional(),
  status: EquipmentStatusSchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const SearchEquipmentsSchema = z.object({
  q: z
    .string({ error: 'ต้องระบุคำค้น q ใน Query String' })
    .trim()
    .min(1, 'ต้องระบุคำค้น q ใน Query String'),
});

export type CreateEquipmentDto = z.infer<typeof CreateEquipmentSchema>;
export type UpdateEquipmentDto = z.infer<typeof UpdateEquipmentSchema>;
export type QueryEquipmentsDto = z.infer<typeof QueryEquipmentsSchema>;
export type SearchEquipmentsDto = z.infer<typeof SearchEquipmentsSchema>;