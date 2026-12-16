import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Like } from 'typeorm';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Product } from './entities/product.entity';
import { ProductsService } from './products.service';

describe('ProductsService', () => {
  let service: ProductsService;
  const repository = {
    findAndCount: vi.fn(),
    findOneBy: vi.fn(),
    delete: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        ProductsService,
        { provide: getRepositoryToken(Product), useValue: repository },
      ],
    }).compile();
    service = module.get(ProductsService);
  });

  it('skips the earlier pages and counts the pages', async () => {
    repository.findAndCount.mockResolvedValue([[], 11]);

    const { meta } = await service.findAll({ search: '', page: 3, limit: 5 });

    expect(repository.findAndCount).toHaveBeenCalledWith(
      expect.objectContaining({ where: {}, skip: 10, take: 5 }),
    );
    expect(meta).toEqual({ page: 3, limit: 5, total: 11, totalPages: 3 });
  });

  it('searches for a % sign as normal text', async () => {
    repository.findAndCount.mockResolvedValue([[], 0]);

    await service.findAll({ search: '100%', page: 1, limit: 10 });

    expect(repository.findAndCount).toHaveBeenCalledWith(
      expect.objectContaining({ where: { name: Like('%100\\%%') } }),
    );
  });

  it('throws when the product does not exist', async () => {
    repository.findOneBy.mockResolvedValue(null);

    await expect(service.findOne(1)).rejects.toThrow(NotFoundException);
  });

  it('throws when there was nothing to delete', async () => {
    repository.delete.mockResolvedValue({ affected: 0 });

    await expect(service.remove(1)).rejects.toThrow(NotFoundException);
  });
});
