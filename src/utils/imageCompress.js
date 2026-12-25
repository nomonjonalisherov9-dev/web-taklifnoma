export async function compressImage(file, maxWidth = 1400, quality = 0.78) {
  if (!file || !file.type.startsWith('image/')) {
    throw new Error('INVALID_IMAGE_FILE');
  }

  const imageBitmap = await new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('IMAGE_LOAD_ERROR'));
    };
    img.src = url;
  });

  const ratio = imageBitmap.width > maxWidth ? maxWidth / imageBitmap.width : 1;
  const width = Math.round(imageBitmap.width * ratio);
  const height = Math.round(imageBitmap.height * ratio);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FAF7F2';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(imageBitmap, 0, 0, width, height);

  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) resolve(result);
        else reject(new Error('COMPRESS_ERROR'));
      },
      'image/jpeg',
      quality
    );
  });

  return blob;
}
