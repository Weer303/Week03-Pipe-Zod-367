import { z } from 'zod';

export const BookingRoomSchema = z.enum(['R301', 'R302', 'R401', 'R402']);

function isRealCalendarDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

const DateYYYYMMDDSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'date must be in YYYY-MM-DD format')
  .refine(isRealCalendarDate, 'ต้องเป็นวันที่ที่มีอยู่จริงตามปฏิทิน');

export const CreateBookingSchema = z
  .object({
    room: BookingRoomSchema,
    bookedBy: z.string().trim().min(1, 'ต้องระบุผู้จอง').max(80),
    date: DateYYYYMMDDSchema,
    startHour: z.number().int().min(8).max(18),
    hours: z.number().int().min(1).max(4),
  })
  .refine((data) => data.startHour + data.hours <= 20, {
    message: 'เวลาสิ้นสุดการจอง (startHour + hours) ต้องไม่เกิน 20 นาฬิกา',
    path: ['hours'],
  });

export const UpdateBookingSchema = z
  .object({
    room: BookingRoomSchema.optional(),
    bookedBy: z.string().trim().min(1, 'ต้องระบุผู้จอง').max(80).optional(),
    date: DateYYYYMMDDSchema.optional(),
    startHour: z.number().int().min(8).max(18).optional(),
    hours: z.number().int().min(1).max(4).optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'ต้องระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 เขตข้อมูล',
  })
  .refine(
    (data) => {
      if (data.startHour !== undefined && data.hours !== undefined) {
        return data.startHour + data.hours <= 20;
      }
      return true;
    },
    {
      message: 'เวลาสิ้นสุดการจอง (startHour + hours) ต้องไม่เกิน 20 นาฬิกา',
      path: ['hours'],
    },
  );

export const QueryBookingsSchema = z.object({
  room: BookingRoomSchema.optional(),
  date: DateYYYYMMDDSchema.optional(),
  startHour: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const SearchBookingsSchema = z.object({
  q: z
    .string({ error: 'ต้องระบุคำค้น q ใน Query String' })
    .trim()
    .min(1, 'ต้องระบุคำค้น q ใน Query String'),
});

export type CreateBookingDto = z.infer<typeof CreateBookingSchema>;
export type UpdateBookingDto = z.infer<typeof UpdateBookingSchema>;
export type QueryBookingsDto = z.infer<typeof QueryBookingsSchema>;
export type SearchBookingsDto = z.infer<typeof SearchBookingsSchema>;