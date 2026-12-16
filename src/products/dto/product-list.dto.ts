import { Product } from '../entities/product.entity';

export class PageMetaDto {
  page!: number;
  limit!: number;
  /** How many products match, on all pages together. */
  total!: number;
  totalPages!: number;
}

/** What GET /products returns. */
export class ProductListDto {
  data!: Product[];
  meta!: PageMetaDto;
}
