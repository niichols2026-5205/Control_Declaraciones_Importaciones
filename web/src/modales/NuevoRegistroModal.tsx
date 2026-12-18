import React, { useState } from 'react';
import {
  Modal,
  Box,
  Typography,
  TextField,
  Button,
  MenuItem,
  Grid,
} from '@mui/material';
import ArchivosAdjuntosField from '../components/ArchivosAdjuntosField';
import { ArchivoAdjunto } from '../types/types';

interface NuevoRegistroModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
}

const API_URL = `${import.meta.env.VITE_API_URL}/declaraciones`;

const initialFormState = {
  importadoNacional: '',
  numeroDeclaracion: '',
  datosDeclaracion: '',
  pdfDeclaracion: '',
  archivoDeclaracion: '',
  archivosDeclaracion: [] as ArchivoAdjunto[],
  factura: '',
  nitProveedor: '',
  proveedor: '',
  pais: '',
  numeroFactura: '',
  pdfFactura: '',
  archivoFactura: '',
  observaciones: '',
};

const NuevoRegistroModal: React.FC<NuevoRegistroModalProps> = ({
  isOpen,
  onClose,
  onSave,
}) => {
  const [formData, setFormData] = useState(initialFormState);
  const [loading, setLoading] = useState(false);

  // Manejador de cambios en inputs de texto
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Manejador de archivos adjuntos múltiples
  const handleArchivosChange = (nuevosArchivos: ArchivoAdjunto[]) => {
    setFormData(prevData => ({
      ...prevData,
      archivosDeclaracion: nuevosArchivos,
      archivoDeclaracion: nuevosArchivos.map(a => a.nombre).join(', '),
      pdfDeclaracion: nuevosArchivos[0]?.contenido || '',
    }));
  };

  // Función para guardar los datos
  const handleSave = async () => {
    if (
      !formData.importadoNacional ||
      !formData.numeroDeclaracion ||
      !formData.datosDeclaracion ||
      // !formData.archivoDeclaracion ||
      !formData.factura ||
      !formData.nitProveedor ||
      !formData.proveedor ||
      !formData.observaciones
    ) {
      alert('Por favor, completa todos los campos obligatorios.');
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error('Error al guardar el registro');

      const newRegistro = await response.json();
      console.log('Registro guardado con éxito:', newRegistro);

      setFormData(initialFormState);
      onSave(); // avisamos al padre
      onClose(); // cerramos modal
    } catch (error) {
      console.error('Error al guardar:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={isOpen} onClose={onClose}>
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 800,
          maxWidth: '92vw',
          maxHeight: '90vh',
          overflowY: 'auto',
          bgcolor: 'background.paper',
          boxShadow: 24,
          p: { xs: 2.5, sm: 4 },
          borderRadius: 2,
        }}>
        <Typography variant="h6" gutterBottom color="text.primary">
          Nuevo Registro
        </Typography>

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              margin="normal"
              label="Tipo"
              name="importadoNacional"
              value={formData.importadoNacional}
              onChange={handleChange}
              select>
              <MenuItem value="I">Importado</MenuItem>
              <MenuItem value="N">Nacional</MenuItem>
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              margin="normal"
              label="Número de Declaración"
              name="numeroDeclaracion"
              value={formData.numeroDeclaracion}
              onChange={handleChange}
            />
          </Grid>
        </Grid>

        <TextField
          fullWidth
          margin="normal"
          label="Datos de Declaración"
          name="datosDeclaracion"
          value={formData.datosDeclaracion}
          onChange={handleChange}
        />

        <ArchivosAdjuntosField
          archivos={formData.archivosDeclaracion}
          onChange={handleArchivosChange}
          disabled={loading}
          label="Cargar archivos Declaración"
        />
        <TextField
          fullWidth
          margin="normal"
          label="Detalle Factura"
          name="factura"
          value={formData.factura}
          onChange={handleChange}
          multiline
          minRows={3}
          maxRows={6}
        />

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              margin="normal"
              label="Nit Proveedor"
              name="nitProveedor"
              value={formData.nitProveedor}
              onChange={handleChange}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              margin="normal"
              label="Proveedor"
              name="proveedor"
              value={formData.proveedor}
              onChange={handleChange}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              margin="normal"
              label="País"
              name="pais"
              value={formData.pais}
              onChange={handleChange}
            />
          </Grid>
        </Grid>
        <TextField
          fullWidth
          margin="normal"
          label="Observaciones"
          name="observaciones"
          value={formData.observaciones}
          onChange={handleChange}
        />

        <Box mt={2} justifyContent="flex-end" display="flex" gap={2}>
          <Button
            style={{ background: '#6c757d' }}
            variant="contained"
            onClick={onClose}
            disabled={loading}>
            Cancelar
          </Button>
          <Button
            variant="contained"
            color="primary"
            onClick={handleSave}
            disabled={loading}>
            {loading ? 'Guardando...' : 'Guardar'}
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default NuevoRegistroModal;
