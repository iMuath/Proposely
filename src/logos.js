export const MAX_LOGO_FILE_BYTES = 5 * 1024 * 1024;
export const MAX_LOGO_WIDTH = 800;
export const MAX_LOGO_HEIGHT = 400;

const SUPPORTED_LOGO_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);

export function validateLogoFile(file) {
  if (!file || !SUPPORTED_LOGO_TYPES.has(file.type)) {
    throw new Error("unsupported-format");
  }
  if (file.size > MAX_LOGO_FILE_BYTES) {
    throw new Error("file-too-large");
  }
  return true;
}

export function logoFileToPngDataUrl(file) {
  validateLogoFile(file);

  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    const cleanup = () => URL.revokeObjectURL(objectUrl);

    image.onload = () => {
      try {
        const naturalWidth = image.naturalWidth;
        const naturalHeight = image.naturalHeight;
        if (!naturalWidth || !naturalHeight) throw new Error("invalid-image");

        const scale = Math.min(1, MAX_LOGO_WIDTH / naturalWidth, MAX_LOGO_HEIGHT / naturalHeight);
        const width = Math.max(1, Math.round(naturalWidth * scale));
        const height = Math.max(1, Math.round(naturalHeight * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext("2d");
        if (!context) throw new Error("image-processing-failed");

        context.drawImage(image, 0, 0, width, height);
        const dataUrl = canvas.toDataURL("image/png");
        if (!dataUrl.startsWith("data:image/png;base64,")) throw new Error("image-processing-failed");
        cleanup();
        resolve(dataUrl);
      } catch (error) {
        cleanup();
        reject(error);
      }
    };

    image.onerror = () => {
      cleanup();
      reject(new Error("invalid-image"));
    };
    image.src = objectUrl;
  });
}
