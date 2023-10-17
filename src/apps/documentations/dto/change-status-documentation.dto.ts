import { ApiProperty } from "@nestjs/swagger";
import { IsIn, IsNotEmpty } from "class-validator";

export class ChangeStatusDocumentationDto {
    @ApiProperty()
    @IsNotEmpty({ message: 'status is required' })
    @IsIn(['pending', 'rejected', 'verified'], { message: 'status must be "reject", "pending" or "verified"' })
    status: string;
}
