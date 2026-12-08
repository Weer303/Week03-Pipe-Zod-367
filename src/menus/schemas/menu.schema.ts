import { z } from 'zod';

export const MenuCategorySchema = z.enum(['rice', 'noodle', 'drink', 'dessert']);

export const CreateMenuSchema = z
  .object({
    name: z.string().trim().min(1, 'ต้องระบุชื่อเมนู').max(120),
    shop: z.string().trim().min(1, 'ต้องระบุชื่อร้าน').max(60),
    category: MenuCategorySchema,
    price: z.number().int().min(10).max(500),
    spicyLevel: z.number().int().min(0).max(5),
  })
  .refine(
    (data) =>
      data.category === 'drink' || data.category === 'dessert'
        ? data.spicyLevel === 0
        : true,
    {
      message: "หาก category เป็น 'drink' หรือ 'dessert' ค่า spicyLevel ต้องเป็น 0 เท่านั้น",
      path: ['spicyLevel'],
    },
  );

export const UpdateMenuSchema = z
  .object({
    name: z.string().trim().min(1, 'ต้องระบุชื่อเมนู').max(120).optional(),
    shop: z.string().trim().min(1, 'ต้องระบุชื่อร้าน').max(60).optional(),
    category: MenuCategorySchema.optional(),
    price: z.number().int().min(10).max(500).optional(),
    spicyLevel: z.number().int().min(0).max(5).optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'ต้องระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 เขตข้อมูล',
  })
  .refine(
    (data) => {
      if (
        (data.category === 'drink' || data.category === 'dessert') &&
        data.spicyLevel !== undefined
      ) {
        return data.spicyLevel === 0;
      }
      return true;
    },
    {
      message: "หาก category เป็น 'drink' หรือ 'dessert' ค่า spicyLevel ต้องเป็น 0 เท่านั้น",
      path: ['spicyLevel'],
    },
  );

export const QueryMenusSchema = z.object({
  category: MenuCategorySchema.optional(),
  shop: z.string().trim().optional(),
  maxPrice: z.coerce.number().int().min(0).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const SearchMenusSchema = z.object({
  q: z
    .string({ error: 'ต้องระบุคำค้น q ใน Query String' })
    .trim()
    .min(1, 'ต้องระบุคำค้น q ใน Query String'),
});

export type CreateMenuDto = z.infer<typeof CreateMenuSchema>;
export type UpdateMenuDto = z.infer<typeof UpdateMenuSchema>;
export type QueryMenusDto = z.infer<typeof QueryMenusSchema>;
export type SearchMenusDto = z.infer<typeof SearchMenusSchema>;