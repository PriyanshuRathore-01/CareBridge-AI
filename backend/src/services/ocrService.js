const pdf = require("pdf-parse");
const { createWorker } = require("tesseract.js");

const allowedTypes = ["application/pdf", "image/png", "image/jpeg", "image/jpg"];

async function extractTextFromFile(file) {
  if (!file) throw new Error("No file uploaded");
  if (!allowedTypes.includes(file.mimetype)) throw new Error("Only PDF, JPG, JPEG, and PNG reports are allowed");

  if (!file.buffer) throw new Error("Uploaded report data is unavailable. Please upload the file again.");
  if (file.mimetype === "application/pdf") {
    const result = await pdf(file.buffer);
    return (result.text || "").trim();
  }

  const worker = await createWorker("eng");
  try {
    const result = await worker.recognize(file.buffer);
    return (result.data.text || "").trim();
  } finally {
    await worker.terminate();
  }
}

module.exports = { extractTextFromFile };
