import { BackgroundRemover } from '../../domain/services/background-remover';
import { envs } from '../../config/envs';

export class HttpRembgRemover implements BackgroundRemover {
  readonly name = 'rembg';
  readonly costPerImageUsd = 0;

  async remove(input: Buffer): Promise<Buffer> {
    const form = new FormData();
    form.append('file', new Blob([new Uint8Array(input)], { type: 'image/jpeg' }), 'original.jpg');

    const response = await fetch(`${envs.VISION_SERVICE_URL}/remove`, {
      method: 'POST',
      body: form,
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      throw new Error(`El servicio de vision respondio ${response.status}: ${detail}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    return Buffer.from(arrayBuffer);
  }
}
