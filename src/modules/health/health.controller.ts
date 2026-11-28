import { Controller, Get } from '@nestjs/common';
import { HealthCheck, HealthCheckService } from '@nestjs/terminus';
import { ApiTags } from '@nestjs/swagger';

@Controller('health')
@ApiTags('Health')
export class HealthController {
  constructor(private readonly health: HealthCheckService) {}

  @Get()
  live() {
    return { status: 'ok' };
  }

  /** Readiness: add your own checks here (database, cache, queues). */
  @Get('ready')
  @HealthCheck()
  ready() {
    return this.health.check([]);
  }
}
