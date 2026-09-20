export interface BackgroundRemover {
  remove(input: Buffer, opts?: { hint?: 'apparel' }): Promise<Buffer>; // PNG con alfa
  readonly name: string;
  readonly costPerImageUsd: number;
}
