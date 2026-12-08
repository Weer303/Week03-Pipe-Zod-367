import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { equipments } from './equipments.data.js';
import type { CreateEquipmentDto, UpdateEquipmentDto } from './schemas/equipment.schema.js';

export type Equipment = {
  id: number;
  name: string;
  type: string;
  status: string;
  pricePerDay: number;
  year: number;
};

@Injectable()
export class EquipmentsService {
  private equipments: Equipment[] = equipments;

  findAll(type?: string, status?: string, page = 1, limit = 10) {
    const filtered = this.equipments.filter((item) => {
      const matchType = type ? item.type === type : true;
      const matchStatus = status ? item.status === status : true;
      return matchType && matchStatus;
    });

    const start = (page - 1) * limit;
    return {
      data: filtered.slice(start, start + limit),
      total: filtered.length,
      page,
      limit,
    };
  }

  search(q: string): Equipment[] {
    const keyword = q.trim().toLowerCase();
    return this.equipments.filter((item) => item.name.toLowerCase().includes(keyword));
  }

  findOne(id: number): Equipment {
    const found = this.equipments.find((item) => item.id === id);
    if (!found) {
      throw new NotFoundException(`Equipment with id ${id} not found`);
    }
    return found;
  }

  create(dto: CreateEquipmentDto): Equipment {
    const nextId =
      this.equipments.length > 0 ? Math.max(...this.equipments.map((e) => e.id)) + 1 : 1;

    const created: Equipment = {
      id: nextId,
      name: dto.name.trim(),
      type: dto.type,
      status: dto.status,
      pricePerDay: dto.pricePerDay,
      year: dto.year,
    };

    this.equipments.push(created);
    return created;
  }

  update(id: number, dto: UpdateEquipmentDto): Equipment {
    const index = this.equipments.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new NotFoundException(`Equipment with id ${id} not found`);
    }

    const current = this.equipments[index];
    const nextStatus = dto.status ?? current.status;
    const nextPricePerDay = dto.pricePerDay ?? current.pricePerDay;

    if (nextStatus === 'repair' && nextPricePerDay !== 0) {
      throw new BadRequestException("หาก status เป็น 'repair' ค่า pricePerDay ต้องเป็น 0 เท่านั้น");
    }

    const updated: Equipment = {
      ...current,
      name: dto.name !== undefined ? dto.name.trim() : current.name,
      type: dto.type ?? current.type,
      status: nextStatus,
      pricePerDay: nextPricePerDay,
      year: dto.year ?? current.year,
    };

    this.equipments[index] = updated;
    return updated;
  }

  remove(id: number): void {
    const index = this.equipments.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new NotFoundException(`Equipment with id ${id} not found`);
    }
    this.equipments.splice(index, 1);
  }
}