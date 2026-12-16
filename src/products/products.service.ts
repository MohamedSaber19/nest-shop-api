import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Like, Repository } from 'typeorm';
import { CreateProductDto } from './dto/create-product.dto';
import { ProductListDto } from './dto/product-list.dto';
import { ProductQueryDto } from './dto/product-query.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product } from './entities/product.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  async findAll({
    search,
    page,
    limit,
  }: ProductQueryDto): Promise<ProductListDto> {
    const [data, total] = await this.productRepository.findAndCount({
      where: search ? { name: Like(`%${escapeLike(search)}%`) } : {},
      order: { id: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return {
      data,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: number): Promise<Product> {
    const product = await this.productRepository.findOneBy({ id });
    if (!product) {
      throw productNotFound(id);
    }
    return product;
  }

  create(dto: CreateProductDto): Promise<Product> {
    return this.productRepository.save(this.productRepository.create(dto));
  }

  async update(id: number, dto: UpdateProductDto): Promise<Product> {
    const product = await this.findOne(id);
    return this.productRepository.save(
      this.productRepository.merge(product, dto),
    );
  }

  async remove(id: number): Promise<void> {
    const { affected } = await this.productRepository.delete(id);
    if (!affected) {
      throw productNotFound(id);
    }
  }
}

function productNotFound(id: number): NotFoundException {
  return new NotFoundException(`Product ${id} not found`);
}

/** Makes % and _ match themselves instead of acting as LIKE wildcards. */
function escapeLike(text: string): string {
  return text.replace(/[\\%_]/g, '\\$&');
}
