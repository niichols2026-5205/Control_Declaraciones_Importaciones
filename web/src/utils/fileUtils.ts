import { ArchivoAdjunto, Declaracion } from '../types/types';

/**
 * Obtiene la lista normalizada de archivos adjuntos de una declaración,
 * manteniendo retrocompatibilidad con registros legados de un solo archivo.
 */
export const getArchivosDeclaracion = (
  registro?: Partial<Declaracion> | null,
): ArchivoAdjunto[] => {
  if (!registro) return [];

  if (
    Array.isArray(registro.archivosDeclaracion) &&
    registro.archivosDeclaracion.length > 0
  ) {
    return registro.archivosDeclaracion.filter(
      a => Boolean(a && a.contenido),
    );
  }

  if (registro.pdfDeclaracion) {
    return [
      {
        nombre: registro.archivoDeclaracion || 'Documento adjunto',
        contenido: registro.pdfDeclaracion,
      },
    ];
  }

  return [];
};

/**
 * Abre un archivo codificado en Base64 (Data URL) en una nueva pestaña del navegador.
 */
export const openBase64File = (fileData?: string) => {
  if (!fileData || !fileData.startsWith('data:')) {
    console.error('El archivo no es válido o no está en Base64.');
    return;
  }

  const parts = fileData.split(',');
  const mimePart = parts[0]?.split(';')[0]?.split(':')[1] || 'application/octet-stream';
  const byteCharacters = atob(parts[1] || '');
  const byteNumbers = new Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);
  const blob = new Blob([byteArray], { type: mimePart });
  const fileURL = URL.createObjectURL(blob);
  window.open(fileURL, '_blank');
};

/**
 * Convierte un FileList en un arreglo de ArchivoAdjunto (nombre + contenido Base64).
 */
export const readFilesAsAdjuntos = (
  fileList: FileList,
): Promise<ArchivoAdjunto[]> => {
  const files = Array.from(fileList);
  return Promise.all(
    files.map(
      file =>
        new Promise<ArchivoAdjunto>((resolve, reject) => {
          const reader = new FileReader();
          reader.readAsDataURL(file);
          reader.onload = () =>
            resolve({
              nombre: file.name,
              contenido: reader.result as string,
            });
          reader.onerror = () => reject(reader.error);
        }),
    ),
  );
};
