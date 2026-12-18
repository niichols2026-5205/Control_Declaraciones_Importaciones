import { Schema, model, Document, Types } from 'mongoose';

export interface IArchivoAdjunto {
  nombre: string;
  contenido: string;
}

export interface IDeclaraciones extends Document {
  createdAt?: Date;
  importadoNacional?: string; //I | N
  numeroDeclaracion?: string; //numerico
  datosDeclaracion?: string;
  pdfDeclaracion?: string;
  archivoDeclaracion?: string;
  archivosDeclaracion?: IArchivoAdjunto[];
  factura?: string; //text
  nitProveedor?: string;
  proveedor?: string;
  pais?: string;
  numeroFactura?: string;
  pdfFactura?: string;
  archivoFactura?: string;
  observaciones?: string;
  company?: Types.ObjectId;
  companyName?: string;
  createdBy?: Types.ObjectId;
  createdByName?: string;
  updatedBy?: Types.ObjectId;
  updatedByName?: string;
  qrActivo?: boolean;
  fechaInactivacion?: Date;
  inactivadoPor?: string;
  updatedAt?: Date;
}

const DeclaracionesSchema = new Schema<IDeclaraciones>(
  {
    importadoNacional: { type: String, required: true },
    numeroDeclaracion: { type: String, required: true },
    datosDeclaracion: { type: String, required: true },
    pdfDeclaracion: { type: String, required: false },
    archivoDeclaracion: { type: String, required: false },
    archivosDeclaracion: {
      type: [
        {
          nombre: { type: String, required: true },
          contenido: { type: String, required: true },
        },
      ],
      required: false,
      default: [],
    },
    factura: { type: String, required: true },
    nitProveedor: { type: String, required: true },
    proveedor: { type: String, required: true },
    pais: { type: String, required: false },
    numeroFactura: { type: String, required: false },
    pdfFactura: { type: String, required: false },
    archivoFactura: { type: String, required: false },
    observaciones: { type: String, required: false, default: '' },
    company: { type: Schema.Types.ObjectId, ref: 'Company', required: false },
    companyName: { type: String, required: false },
    createdBy: { type: Schema.Types.ObjectId, ref: 'users', required: false },
    createdByName: { type: String, required: false },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'users', required: false },
    updatedByName: { type: String, required: false },
    qrActivo: { type: Boolean, default: true },
    fechaInactivacion: { type: Date, required: false },
    inactivadoPor: { type: String, required: false },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

export default model<IDeclaraciones>('Declaraciones', DeclaracionesSchema);
