export interface JobQueue {
  send<T extends object>(queue: string, data: T): Promise<void>;
  work<T extends object>(queue: string, handler: (data: T) => Promise<void>): Promise<void>;
  readonly name: string;
}
