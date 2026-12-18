export interface ArchivoAdjunto {
  nombre: string;
  contenido: string;
}

export interface Declaracion {
  _id: string;
  importadoNacional: string;
  numeroDeclaracion: string;
  datosDeclaracion: string;
  pdfDeclaracion?: string;
  archivoDeclaracion?: string;
  archivosDeclaracion?: ArchivoAdjunto[];
  factura: string;
  nitProveedor: string;
  proveedor: string;
  pais?: string;
  numeroFactura?: string;
  pdfFactura?: string;
  archivoFactura?: string;
  observaciones: string;
  company?: string;
  companyName?: string;
  companyLink?: string;
  createdBy?: string;
  createdByName?: string;
  updatedBy?: string;
  updatedByName?: string;
  qrActivo?: boolean;
  fechaInactivacion?: string;
  inactivadoPor?: string;
  createdAt: string;
  updatedAt: string;
  acciones?: string;
}

export interface Company {
  _id: string;
  name: string;
  activo: boolean;
}
