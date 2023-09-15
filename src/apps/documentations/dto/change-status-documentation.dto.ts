import { ApiProperty } from "@nestjs/swagger";
import { IsIn, IsNotEmpty } from "class-validator";

export class ChangeStatusDocumentationDto {
    @ApiProperty()
    @IsNotEmpty({ message: 'status is required' })
    @IsIn(['pending', 'rejected', 'approved'], { message: 'status must be "reject", "pending" or "approved"' })
    status: string;
}
