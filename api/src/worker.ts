import { logger } from './config';
import { pgBossQueue } from './infrastructure/queue';
import { OutfitRenderJob, OutfitRenderJobData, PrendaProcesarJob, ProcesarPrendaJobData } from './presentation/jobs';

async function main() {
  await pgBossQueue.work<ProcesarPrendaJobData>('prenda.procesar', PrendaProcesarJob.handler);
  await pgBossQueue.work<OutfitRenderJobData>('outfit.render', OutfitRenderJob.handler);

  logger.info('Worker de Vean escuchando las colas prenda.procesar y outfit.render');
}

main().catch((err) => {
  logger.error({ err }, 'Error fatal en el worker');
  process.exit(1);
});
