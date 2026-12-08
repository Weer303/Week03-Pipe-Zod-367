import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { bookings } from './bookings.data.js';
import type { CreateBookingDto, UpdateBookingDto } from './schemas/booking.schema.js';

export type Booking = {
  id: number;
  room: string;
  bookedBy: string;
  date: string;
  startHour: number;
  hours: number;
};

@Injectable()
export class BookingsService {
  private bookings: Booking[] = bookings;

  findAll(room?: string, date?: string, startHour?: string, page = 1, limit = 10) {
    let parsedStartHour: number | undefined;
    if (startHour !== undefined) {
      if (!/^-?\d+$/.test(startHour.trim())) {
        throw new BadRequestException('startHour must be an integer between 8 and 18');
      }
      parsedStartHour = Number(startHour.trim());
      if (
        !Number.isInteger(parsedStartHour) ||
        parsedStartHour < 8 ||
        parsedStartHour > 18
      ) {
        throw new BadRequestException('startHour must be an integer between 8 and 18');
      }
    }

    const filtered = this.bookings.filter((item) => {
      const matchRoom = room ? item.room === room : true;
      const matchDate = date ? item.date === date : true;
      const matchStartHour =
        parsedStartHour !== undefined ? item.startHour === parsedStartHour : true;
      return matchRoom && matchDate && matchStartHour;
    });

    const start = (page - 1) * limit;
    return {
      data: filtered.slice(start, start + limit),
      total: filtered.length,
      page,
      limit,
    };
  }

  search(q: string): Booking[] {
    const keyword = q.trim().toLowerCase();
    return this.bookings.filter((item) =>
      item.bookedBy.toLowerCase().includes(keyword),
    );
  }

  findOne(id: number): Booking {
    const found = this.bookings.find((item) => item.id === id);
    if (!found) {
      throw new NotFoundException(`Booking with id ${id} not found`);
    }
    return found;
  }

  create(dto: CreateBookingDto): Booking {
    const nextId =
      this.bookings.length > 0 ? Math.max(...this.bookings.map((b) => b.id)) + 1 : 1;

    const created: Booking = {
      id: nextId,
      room: dto.room,
      bookedBy: dto.bookedBy.trim(),
      date: dto.date,
      startHour: dto.startHour,
      hours: dto.hours,
    };

    this.bookings.push(created);
    return created;
  }

  update(id: number, dto: UpdateBookingDto): Booking {
    const index = this.bookings.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new NotFoundException(`Booking with id ${id} not found`);
    }

    const current = this.bookings[index];
    const nextStartHour = dto.startHour ?? current.startHour;
    const nextHours = dto.hours ?? current.hours;

    if (nextStartHour + nextHours > 20) {
      throw new BadRequestException(
        'เวลาสิ้นสุดการจอง (startHour + hours) ต้องไม่เกิน 20 นาฬิกา',
      );
    }

    const updated: Booking = {
      ...current,
      room: dto.room ?? current.room,
      bookedBy: dto.bookedBy !== undefined ? dto.bookedBy.trim() : current.bookedBy,
      date: dto.date ?? current.date,
      startHour: nextStartHour,
      hours: nextHours,
    };

    this.bookings[index] = updated;
    return updated;
  }

  remove(id: number): void {
    const index = this.bookings.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new NotFoundException(`Booking with id ${id} not found`);
    }
    this.bookings.splice(index, 1);
  }
}