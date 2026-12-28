import { Controller, Get, Logger, ServiceUnavailableException } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator';
import { PrismaService } from '../../prisma/prisma.service';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  private readonly logger = new Logger(HealthController.name);

  constructor(private prisma: PrismaService) {}

  /** Baza ishlasa 200, ishlamasa 503 — monitoring jarayon tirikligini emas, xizmat ishlashini bilsin. */
  @Public()
  @Get()
  async check() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch (err) {
      // Sabab log'da: xato matnida baza manzili bo'lishi mumkin, tashqariga chiqarmaymiz.
      this.logger.error(`Baza javob bermadi: ${(err as Error).message}`);
      throw new ServiceUnavailableException({ message: 'Baza javob bermayapti', error: 'DB_DOWN' });
    }
    return { status: 'ok', db: 'ok', timestamp: new Date().toISOString() };
  }
}
