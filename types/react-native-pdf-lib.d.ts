declare module 'react-native-pdf-lib' {
  export class PDFDocument {
    static create(path: string): PDFDocument;
    addPages(...pages: any[]): PDFDocument;
    write(): Promise<string>;
  }

  export class PDFPage {
    static create(): PDFPage;
    setMediaBox(width: number, height: number): PDFPage;
    drawText(text: string, options?: { x?: number; y?: number; fontSize?: number }): PDFPage;
  }
}
