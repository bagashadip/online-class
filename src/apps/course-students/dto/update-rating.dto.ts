import { ApiProperty } from "@nestjs/swagger";
import { IsIn, IsNotEmpty } from "class-validator";

export class UpdateRatingDto {
    @ApiProperty()
    @IsNotEmpty({ message: 'rating is required'})
    @IsIn([1, 2, 3, 4, 5], { message: 'Number of rating should be 1 to 5'})
    rating: number;
}