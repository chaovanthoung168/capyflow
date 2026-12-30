/**
 * Converts the already-rendered invitation canvas (with a white backdrop) into
 * a single-page PDF sized to the template's pixel dimensions.
 */
export async function canvasToPdfBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  const { jsPDF } = await import("jspdf");
  const width = canvas.width;
  const height = canvas.height;

  const doc = new jsPDF({
    orientation: width >= height ? "landscape" : "portrait",
    unit: "px",
    format: [width, height],
    compress: true,
    hotfixes: ["px_scaling"],
  });

  const imageData = canvas.toDataURL("image/jpeg", 0.92);
  doc.addImage(imageData, "JPEG", 0, 0, width, height, undefined, "FAST");

  return doc.output("blob");
}
