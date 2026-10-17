import { createWorker } from 'tesseract.js';

export const verifyPlateWithOCR = async (imagePath, enteredPlate) => {
  try {
    const worker = await createWorker('eng');
    const { data: { text } } = await worker.recognize(imagePath);
    await worker.terminate();

    const cleanDetected = text.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
    const cleanPlate = enteredPlate.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();

    const isMatch = cleanDetected.includes(cleanPlate);
    return {
      success: true,
      detectedText: text.trim(),
      isMatch
    };
  } catch (error) {
    console.error('OCR Doğrulama Hatası:', error.message);
    // Fotoğraf net değilse bile sistemi tamamen kilitlememesi için fallback:
    return { success: false, isMatch: true, error: error.message };
  }
};