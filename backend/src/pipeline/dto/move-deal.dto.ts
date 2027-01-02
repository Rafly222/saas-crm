import { IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class MoveDealDto {
  @IsString()
  @IsNotEmpty()
  stageId: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  position?: number;
}
