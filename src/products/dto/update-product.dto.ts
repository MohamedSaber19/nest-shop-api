import { PartialType } from '@nestjs/swagger';
import { CreateProductDto } from './create-product.dto';

/**
 * The same fields and rules as CreateProductDto, but every field can be left
 * out. `skipNullProperties: false` still rejects an explicit null.
 */
export class UpdateProductDto extends PartialType(CreateProductDto, {
  skipNullProperties: false,
}) {}
