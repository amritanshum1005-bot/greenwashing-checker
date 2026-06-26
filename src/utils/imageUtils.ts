export const resizeImage = (file: File, maxWidth: number, maxHeight: number): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;

      if (width > maxWidth || height > maxHeight) {
        if (width > height) {
          height *= maxWidth / width;
          width = maxWidth;
        } else {
          width *= maxHeight / height;
          height = maxHeight;
        }
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0, width, height);
      
      const mimeType = (file.type && file.type.startsWith('image/')) ? file.type : 'image/jpeg';
      
      canvas.toBlob((blob) => {
        if (blob) {
            resolve(blob);
        } else {
            // If failed, try to fallback to jpeg
            if (mimeType !== 'image/jpeg') {
                canvas.toBlob((blob) => {
                    if (blob) resolve(blob);
                    else reject(new Error('Canvas to Blob failed with type ' + mimeType));
                }, 'image/jpeg', 0.8);
            } else {
                reject(new Error('Canvas to Blob failed'));
            }
        }
      }, mimeType, 0.8);
    };
    img.onerror = reject;
  });
};
