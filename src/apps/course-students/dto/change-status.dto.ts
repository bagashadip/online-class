import { ApiProperty } from "@nestjs/swagger";
import { IsIn, IsNotEmpty } from "class-validator";

export class ChangeStatusDto {
    @ApiProperty()
    @IsNotEmpty({ message: 'status is required'})
    @IsIn(['pending', 'rejected', 'verified'])
    status: string;
}