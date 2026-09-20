import { PgBoss } from 'pg-boss';
import { JobQueue } from '../../domain/services/job-queue';
import { envs } from '../../config/envs';
import { logger } from '../../config/logger';

export class PgBossQueue implements JobQueue {
  readonly name = 'pg-boss';
  private boss: PgBoss | null = null;
  private starting: Promise<PgBoss> | null = null;

  private async getBoss(): Promise<PgBoss> {
    if (this.boss) return this.boss;
    if (!this.starting) {
      this.starting = (async () => {
        const boss = new PgBoss(envs.DATABASE_URL);
        boss.on('error', (err) => logger.error({ err }, 'pg-boss error'));
        await boss.start();
        this.boss = boss;
        return boss;
      })();
    }
    return this.starting;
  }

  async send<T extends object>(queue: string, data: T): Promise<void> {
    const boss = await this.getBoss();
    await boss.createQueue(queue).catch(() => undefined);
    await boss.send(queue, data);
  }

  async work<T extends object>(queue: string, handler: (data: T) => Promise<void>): Promise<void> {
    const boss = await this.getBoss();
    await boss.createQueue(queue).catch(() => undefined);
    await boss.work<T>(queue, async (jobs) => {
      for (const job of jobs) {
        await handler(job.data);
      }
    });
  }
}

export const pgBossQueue = new PgBossQueue();
