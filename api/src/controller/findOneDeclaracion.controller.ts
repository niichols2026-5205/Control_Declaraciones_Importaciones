import { Request, Response } from 'express';
import { DeclaracionesService } from '../services/declaraciones.services';
import Company from '../models/company.models';

const findOneDeclaracion = async (
  req: Request,
  response: Response,
): Promise<any> => {
  try {
    const { id } = req.params;
    const res = await DeclaracionesService.findOneDeclaracion(id);
    if (!res) {
      return response
        .status(404)
        .json({ message: 'Declaración no encontrada' });
    }

    const data: any = res.toObject ? res.toObject() : { ...res };

    // Enriquecer con los datos de la empresa (nombre y link)
    if (data.company) {
      const comp = await Company.findById(data.company).select('name link').lean();
      if (comp) {
        data.companyName = data.companyName || comp.name;
        data.companyLink = comp.link || '';
      }
    } else if (data.companyName) {
      const comp = await Company.findOne({ name: data.companyName }).select('link').lean();
      if (comp) {
        data.companyLink = comp.link || '';
      }
    }

    // Si el QR está inactivo, no exponemos los documentos confidenciales en la consulta pública
    if (res.qrActivo === false) {
      delete data.pdfDeclaracion;
      delete data.pdfFactura;
      delete data.archivoDeclaracion;
      delete data.archivoFactura;
      delete data.archivosDeclaracion;
      return response.status(200).json(data);
    }

    return response.status(200).json(data);
  } catch (error) {
    console.log(error);
    return response.status(400).json({
      name: error.name,
      message: error.message,
      code: error.code,
    });
  }
};

export default findOneDeclaracion;
