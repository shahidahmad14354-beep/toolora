declare module 'pdf-lib-encrypt' {
  import type { PDFDocument } from 'pdf-lib';

  export interface LockOptions {
    algo?: 'rc4' | 'aes128' | 'aes256';
    ownerPassword?: string;
    userPassword?: string;
  }

  export function configure(pdfDocClass: typeof PDFDocument): void;

  export function lock(
    pdfBytes: Uint8Array | ArrayBuffer,
    password: string,
    options?: LockOptions
  ): Promise<Uint8Array>;
}