import React, { useRef } from 'react';
import {
  Box,
  Button,
  IconButton,
  Paper,
  Tooltip,
  Typography,
} from '@mui/material';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import ImageIcon from '@mui/icons-material/Image';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { ArchivoAdjunto } from '../types/types';
import { openBase64File, readFilesAsAdjuntos } from '../utils/fileUtils';

interface ArchivosAdjuntosFieldProps {
  archivos: ArchivoAdjunto[];
  onChange: (nuevosArchivos: ArchivoAdjunto[]) => void;
  disabled?: boolean;
  label?: string;
}

const getIconForContent = (contenido: string) => {
  if (contenido.startsWith('data:application/pdf')) {
    return <PictureAsPdfIcon sx={{ fontSize: 20, color: '#ef4444' }} />;
  }
  if (contenido.startsWith('data:image')) {
    return <ImageIcon sx={{ fontSize: 20, color: '#10b981' }} />;
  }
  return <InsertDriveFileIcon sx={{ fontSize: 20, color: '#64748b' }} />;
};

const ArchivosAdjuntosField: React.FC<ArchivosAdjuntosFieldProps> = ({
  archivos,
  onChange,
  disabled = false,
  label = 'Archivos de Declaración',
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleFilesSelected = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    if (!e.target.files || e.target.files.length === 0) return;
    try {
      const nuevos = await readFilesAsAdjuntos(e.target.files);
      onChange([...archivos, ...nuevos]);
    } catch (error) {
      console.error('Error al leer archivos:', error);
    } finally {
      e.target.value = '';
    }
  };

  const handleRemove = (index: number) => {
    onChange(archivos.filter((_, i) => i !== index));
  };

  return (
    <Box sx={{ mt: 2, mb: 1 }}>
      <Box
        display="flex"
        alignItems="center"
        justifyContent="space-between"
        flexWrap="wrap"
        gap={1}
        mb={1}>
        <Typography variant="body1" fontWeight={600} color="text.primary">
          {label} ({archivos.length})
        </Typography>

        <input
          ref={inputRef}
          type="file"
          multiple
          hidden
          onChange={handleFilesSelected}
          disabled={disabled}
        />

        <Button
          variant="outlined"
          size="small"
          startIcon={<AttachFileIcon />}
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          sx={{
            textTransform: 'none',
            fontWeight: 600,
            borderRadius: '8px',
          }}>
          Agregar archivo(s)
        </Button>
      </Box>

      {archivos.length === 0 ? (
        <Typography
          variant="body2"
          sx={{
            color: '#64748b',
            fontStyle: 'italic',
            py: 1,
            px: 1.5,
            borderRadius: '8px',
            border: '1px dashed #cbd5e1',
            backgroundColor: '#f8fafc',
          }}>
          No hay archivos adjuntos. Haz clic en "Agregar archivo(s)" para cargar uno o varios documentos.
        </Typography>
      ) : (
        <Box display="flex" flexDirection="column" gap={1}>
          {archivos.map((archivo, idx) => (
            <Paper
              key={`${archivo.nombre}-${idx}`}
              variant="outlined"
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                px: 1.5,
                py: 0.75,
                borderRadius: '8px',
                backgroundColor: '#f8fafc',
                borderColor: '#e2e8f0',
              }}>
              <Box
                display="flex"
                alignItems="center"
                gap={1}
                sx={{ minWidth: 0, flex: 1 }}>
                {getIconForContent(archivo.contenido)}
                <Typography
                  variant="body2"
                  noWrap
                  title={archivo.nombre}
                  sx={{ fontWeight: 500, color: '#1e293b' }}>
                  {archivo.nombre}
                </Typography>
              </Box>

              <Box display="flex" alignItems="center" gap={0.5} ml={1}>
                <Tooltip title="Ver archivo">
                  <IconButton
                    size="small"
                    onClick={() => openBase64File(archivo.contenido)}
                    sx={{ color: '#0284c7' }}>
                    <VisibilityIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Eliminar archivo">
                  <span>
                    <IconButton
                      size="small"
                      disabled={disabled}
                      onClick={() => handleRemove(idx)}
                      sx={{ color: '#dc2626' }}>
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                  </span>
                </Tooltip>
              </Box>
            </Paper>
          ))}
        </Box>
      )}
    </Box>
  );
};

export default ArchivosAdjuntosField;
