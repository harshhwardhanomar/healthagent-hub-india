export type OcrProgress = {
  status?: string;
  progress?: number;
};

async function imageFromPdf(file: File) {
  const pdfjs = await import("pdfjs-dist");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const pdf = await pdfjs.getDocument({ data: bytes, disableWorker: true } as never).promise;
  const page = await pdf.getPage(1);
  const viewport = page.getViewport({ scale: 2 });
  const canvas = document.createElement("canvas");
  canvas.width = viewport.width;
  canvas.height = viewport.height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not prepare PDF canvas.");
  await page.render({ canvas, canvasContext: context, viewport }).promise;
  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Could not render PDF page."))),
      "image/png"
    );
  });
}

export async function ocrFileToText(
  file: File,
  onProgress?: (progress: OcrProgress) => void
) {
  const source = file.type === "application/pdf" ? await imageFromPdf(file) : file;
  const { recognize } = await import("tesseract.js");
  const result = await recognize(source, "eng", {
    logger: (message) => onProgress?.({ status: message.status, progress: message.progress }),
  });
  return result.data.text ?? "";
}
