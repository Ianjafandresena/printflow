import { IsEnum } from 'class-validator';
import { PrintingJobStatus } from '../printing-status.enum.js';

export class UpdatePrintingJobDto {
  @IsEnum(PrintingJobStatus)
  status!: PrintingJobStatus;
}
