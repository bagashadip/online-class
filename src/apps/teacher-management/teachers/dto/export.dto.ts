import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  DataTableParams,
  DataTableOrderType,
  DataTableFilterParams,
  DataTableFilterDateBetween,
} from '../../../../utils/datatable/datatable.service';

export class ExportDto implements DataTableParams {
  @ApiPropertyOptional()
  order?: string = null;

  @ApiPropertyOptional()
  orderType?: DataTableOrderType = null;

  @ApiPropertyOptional()
  search?: string = null;

  @ApiPropertyOptional()
  filter?: DataTableFilterParams;

  @ApiPropertyOptional()
  filterDateBetween?: DataTableFilterDateBetween;
}
