import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { menus } from './menus.data.js';
import type { CreateMenuDto, UpdateMenuDto } from './schemas/menu.schema.js';

export type MenuItem = {
  id: number;
  name: string;
  shop: string;
  category: string;
  price: number;
  spicyLevel: number;
};

@Injectable()
export class MenusService {
  private menus: MenuItem[] = menus;

  findAll(shop?: string, maxPrice?: number, category?: string, page = 1, limit = 10) {
    const filtered = this.menus.filter((item) => {
      const matchShop = shop ? item.shop === shop : true;
      const matchCategory = category ? item.category === category : true;
      const matchMaxPrice = maxPrice !== undefined ? item.price <= maxPrice : true;
      return matchShop && matchCategory && matchMaxPrice;
    });

    const start = (page - 1) * limit;
    return {
      data: filtered.slice(start, start + limit),
      total: filtered.length,
      page,
      limit,
    };
  }

  search(q: string): MenuItem[] {
    const keyword = q.trim().toLowerCase();
    return this.menus.filter(
      (item) =>
        item.name.toLowerCase().includes(keyword) ||
        item.shop.toLowerCase().includes(keyword),
    );
  }

  findOne(id: number): MenuItem {
    const found = this.menus.find((item) => item.id === id);
    if (!found) {
      throw new NotFoundException(`Menu with id ${id} not found`);
    }
    return found;
  }

  create(dto: CreateMenuDto): MenuItem {
    const nextId =
      this.menus.length > 0 ? Math.max(...this.menus.map((m) => m.id)) + 1 : 1;

    const created: MenuItem = {
      id: nextId,
      name: dto.name.trim(),
      shop: dto.shop.trim(),
      category: dto.category,
      price: dto.price,
      spicyLevel: dto.spicyLevel,
    };

    this.menus.push(created);
    return created;
  }

  update(id: number, dto: UpdateMenuDto): MenuItem {
    const index = this.menus.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new NotFoundException(`Menu with id ${id} not found`);
    }

    const current = this.menus[index];
    const nextCategory = dto.category ?? current.category;
    const nextSpicyLevel = dto.spicyLevel ?? current.spicyLevel;

    if (
      (nextCategory === 'drink' || nextCategory === 'dessert') &&
      nextSpicyLevel !== 0
    ) {
      throw new BadRequestException(
        "หาก category เป็น 'drink' หรือ 'dessert' ค่า spicyLevel ต้องเป็น 0 เท่านั้น",
      );
    }

    const updated: MenuItem = {
      ...current,
      name: dto.name !== undefined ? dto.name.trim() : current.name,
      shop: dto.shop !== undefined ? dto.shop.trim() : current.shop,
      category: nextCategory,
      price: dto.price ?? current.price,
      spicyLevel: nextSpicyLevel,
    };

    this.menus[index] = updated;
    return updated;
  }

  remove(id: number): void {
    const index = this.menus.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new NotFoundException(`Menu with id ${id} not found`);
    }
    this.menus.splice(index, 1);
  }
}