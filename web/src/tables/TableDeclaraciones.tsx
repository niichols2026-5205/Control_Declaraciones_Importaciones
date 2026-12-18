import { Fragment, useEffect, useState } from 'react';
import {
  Box,
  Button,
  TextField,
  Tooltip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  IconButton,
  Chip,
  InputAdornment,
  Typography,
  Checkbox,
  Card,
  Divider,
  useTheme,
  useMediaQuery,
  ToggleButton,
  ToggleButtonGroup,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Snackbar,
  Alert,
} from '@mui/material';

//  Icons
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import EditIcon from '@mui/icons-material/Edit';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import DescriptionIcon from '@mui/icons-material/Description';
import ImageIcon from '@mui/icons-material/Image';
import GridOnIcon from '@mui/icons-material/GridOn';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import DownloadIcon from '@mui/icons-material/Download';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import FilterAltOffIcon from '@mui/icons-material/FilterAltOff';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import QrCode2Icon from '@mui/icons-material/QrCode2';
import GridViewIcon from '@mui/icons-material/GridView';
import TableRowsIcon from '@mui/icons-material/TableRows';
import LockIcon from '@mui/icons-material/Lock';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ApartmentIcon from '@mui/icons-material/Apartment';

//  Modales
import EditarRegistroModal from '../modales/EditarRegistroModal';
import NuevoRegistroModal from '../modales/NuevoRegistroModal';
import ImportarExcelModal from '../modales/ImportarExcelModal';
import DescargarQRModal from '../modales/DescargarQRModal';
import CompaniaAdminsModal from '../modales/CompaniaAdminsModal';

// Importacion de la interfaz
import { Declaracion } from '../types/types';
import { getArchivosDeclaracion, openBase64File } from '../utils/fileUtils';

//  Librerias para exportar a excel
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { useNavigate } from 'react-router-dom';

const columns = [
  { id: 'createdAt', label: 'Fecha/Hora', minWidth: 185 },
  { id: 'qrActivo', label: 'Estado QR', minWidth: 120 },
  { id: 'importadoNacional', label: 'Tipo', minWidth: 110 },
  { id: 'numeroDeclaracion', label: 'No. Declaración', minWidth: 150 },
  { id: 'datosDeclaracion', label: 'Datos Declaración', minWidth: 200 },
  { id: 'pdfDeclaracion', label: 'PDF Decla.', minWidth: 95 },
  { id: 'archivoDeclaracion', label: 'Nombre Arch. Decla.', minWidth: 160 },
  { id: 'factura', label: 'Detalle Factura', minWidth: 200 },
  { id: 'nitProveedor', label: 'NIT Proveedor', minWidth: 130 },
  { id: 'proveedor', label: 'Proveedor', minWidth: 160 },
  { id: 'pais', label: 'País', minWidth: 130 },
  { id: 'observaciones', label: 'Observaciones', minWidth: 170 },
  { id: 'acciones', label: 'Acciones', minWidth: 210 },
];

const API_URL = `${import.meta.env.VITE_API_URL}/declaraciones`;

export default function TableDeclaraciones() {
  const navigate = useNavigate();
  const [page, setPage] = useState<number>(0);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const [registroSeleccionado, setRegistroSeleccionado] =
    useState<Declaracion | null>(null);
  const [rows, setRows] = useState<Declaracion[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [filters, setFilters] = useState<{ [key: string]: string }>({});
  const [editarModalOpen, setEditarModalOpen] = useState<boolean>(false);
  const [importModalOpen, setImportModalOpen] = useState<boolean>(false);
  const [companiaModalOpen, setCompaniaModalOpen] = useState<boolean>(false);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('table');
  const [globalSearch, setGlobalSearch] = useState<string>('');

  useEffect(() => {
    if (isMobile) {
      setViewMode('cards');
    } else {
      setViewMode('table');
    }
  }, [isMobile]);

  // Estados para selección múltiple y descarga de Códigos QR
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [qrModalOpen, setQrModalOpen] = useState<boolean>(false);
  const [qrModalDeclaraciones, setQrModalDeclaraciones] = useState<Declaracion[]>([]);
  const [qrModalSingle, setQrModalSingle] = useState<Declaracion | null>(null);

  // Estados para diálogos modernos y notificaciones Toast
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    title: string;
    description: string;
    confirmText: string;
    confirmColor?: 'primary' | 'error' | 'success' | 'warning' | 'info';
    icon?: React.ReactNode;
    onConfirm: () => Promise<void> | void;
  }>({
    open: false,
    title: '',
    description: '',
    confirmText: 'Confirmar',
    confirmColor: 'primary',
    icon: null,
    onConfirm: () => {},
  });

  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info' | 'warning';
  }>({
    open: false,
    message: '',
    severity: 'success',
  });

  const showNotification = (
    message: string,
    severity: 'success' | 'error' | 'info' | 'warning' = 'success',
  ) => {
    setSnackbar({ open: true, message, severity });
  };

  const formatDate = (isoDate: string) => {
    if (!isoDate) return '-';
    try {
      return new Date(isoDate).toLocaleString('es-CO', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        timeZone: 'America/Bogota',
        hour12: true,
      });
    } catch {
      return String(isoDate);
    }
  };

  const fetchDeclaraciones = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(API_URL, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await response.json();
      if (Array.isArray(data)) {
        setRows(data);
      } else {
        setRows([]);
      }
    } catch (error) {
      console.error('Error al obtener las declaraciones:', error);
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeclaraciones();
  }, []);

  const handleFilterChange = (columnId: string, value: string) => {
    setFilters(prevFilters => ({
      ...prevFilters,
      [columnId]: value.toLowerCase(),
    }));
    setPage(0);
  };

  const handleClearSingleFilter = (columnId: string) => {
    setFilters(prev => {
      const updated = { ...prev };
      delete updated[columnId];
      return updated;
    });
    setPage(0);
  };

  const handleClearAllFilters = () => {
    setFilters({});
    setPage(0);
  };

  const hasActiveFilters = Object.values(filters).some(val => Boolean(val && val.trim() !== ''));

  const handleDelete = (registro: Declaracion) => {
    setConfirmDialog({
      open: true,
      title: '¿Eliminar declaración?',
      description: `¿Estás seguro de que deseas eliminar la declaración "${registro.numeroDeclaracion}"? Esta acción no se puede deshacer.`,
      confirmText: 'Eliminar',
      confirmColor: 'error',
      icon: <DeleteIcon sx={{ fontSize: 26, color: '#dc2626' }} />,
      onConfirm: async () => {
        try {
          const token = localStorage.getItem('token');
          const response = await fetch(`${API_URL}/${registro._id}`, {
            method: 'DELETE',
            headers: token ? { Authorization: `Bearer ${token}` } : {},
          });

          if (!response.ok) {
            throw new Error('Error al eliminar la declaración');
          }

          setRows(prevRows => prevRows.filter(row => row._id !== registro._id));
          showNotification('Declaración eliminada exitosamente', 'success');
        } catch (error) {
          console.error('Error al eliminar el registro:', error);
          showNotification('Hubo un error al eliminar el registro', 'error');
        }
      },
    });
  };

  const handleToggleQrStatus = (idsToToggle: string[], nuevoEstado: boolean) => {
    if (!idsToToggle || idsToToggle.length === 0) return;

    const count = idsToToggle.length;
    const isSingle = count === 1;

    const title = nuevoEstado
      ? isSingle
        ? '¿Reactivar código QR?'
        : `¿Reactivar ${count} códigos QR?`
      : isSingle
      ? '¿Inactivar código QR?'
      : `¿Inactivar ${count} códigos QR?`;

    const description = nuevoEstado
      ? isSingle
        ? 'El código QR volverá a estar disponible para consulta pública al ser escaneado.'
        : `Los ${count} códigos QR seleccionados volverán a estar disponibles para consulta pública.`
      : isSingle
      ? 'Al inactivar este código QR, cualquier persona que lo escanee verá el aviso de código finalizado y no podrá consultar los detalles de la mercancía.'
      : `Al inactivar estos ${count} códigos QR, la consulta pública por escaneo físico quedará bloqueada para todos ellos.`;

    const confirmText = nuevoEstado ? 'Reactivar' : 'Inactivar';
    const confirmColor = nuevoEstado ? 'success' : 'error';
    const icon = nuevoEstado ? (
      <LockOpenIcon sx={{ fontSize: 28, color: '#16a34a' }} />
    ) : (
      <LockIcon sx={{ fontSize: 28, color: '#dc2626' }} />
    );

    setConfirmDialog({
      open: true,
      title,
      description,
      confirmText,
      confirmColor,
      icon,
      onConfirm: async () => {
        try {
          const token = localStorage.getItem('token');
          const response = await fetch(`${API_URL}/toggle-qr`, {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify({ ids: idsToToggle, qrActivo: nuevoEstado }),
          });

          if (!response.ok) {
            throw new Error('Error al actualizar el estado del QR');
          }

          setRows(prevRows =>
            prevRows.map(row =>
              idsToToggle.includes(row._id)
                ? {
                    ...row,
                    qrActivo: nuevoEstado,
                    fechaInactivacion: nuevoEstado ? undefined : new Date().toISOString(),
                  }
                : row,
            ),
          );

          // Remover de seleccionados
          setSelectedIds(prev => prev.filter(id => !idsToToggle.includes(id)));

          showNotification(
            nuevoEstado
              ? isSingle
                ? 'Código QR reactivado exitosamente'
                : `${count} códigos QR reactivados exitosamente`
              : isSingle
              ? 'Código QR inactivado exitosamente'
              : `${count} códigos QR inactivados exitosamente`,
            'success',
          );
        } catch (error) {
          console.error('Error al cambiar el estado del QR:', error);
          showNotification('Hubo un error al cambiar el estado del código QR', 'error');
        }
      },
    });
  };

  const handleSaveRegistroEditado = async () => {
    await fetchDeclaraciones();
  };

  const handleSaveRegistroNuevo = async () => {
    await fetchDeclaraciones();
  };

  const getFileIcon = (fileData?: string, fileName?: string) => {
    if (!fileData) {
      return <Typography variant="caption" color="textSecondary">-</Typography>;
    }

    const handleOpenFile = () => {
      openBase64File(fileData);
    };

    let icon = <InsertDriveFileIcon sx={{ fontSize: 18 }} />;
    let bgColor = '#f1f5f9';
    let iconColor = '#64748b';

    if (fileData.startsWith('data:application/pdf')) {
      icon = <PictureAsPdfIcon sx={{ fontSize: 18 }} />;
      bgColor = '#fef2f2';
      iconColor = '#ef4444';
    } else if (fileData.startsWith('data:image')) {
      icon = <ImageIcon sx={{ fontSize: 18 }} />;
      bgColor = '#f0fdf4';
      iconColor = '#10b981';
    } else if (fileData.startsWith('data:text/csv')) {
      icon = <GridOnIcon sx={{ fontSize: 18 }} />;
      bgColor = '#ecfdf5';
      iconColor = '#059669';
    } else if (fileData.startsWith('data:application/msword')) {
      icon = <DescriptionIcon sx={{ fontSize: 18 }} />;
      bgColor = '#eff6ff';
      iconColor = '#2563eb';
    }

    return (
      <Tooltip title={fileName ? `Abrir ${fileName}` : 'Abrir archivo adjunto'}>
        <IconButton
          onClick={handleOpenFile}
          aria-label={fileName ? `Abrir ${fileName}` : 'Abrir archivo'}
          size="small"
          sx={{
            backgroundColor: bgColor,
            color: iconColor,
            borderRadius: '8px',
            padding: '6px',
            transition: 'all 0.2s',
            '&:hover': {
              transform: 'scale(1.1)',
              backgroundColor: bgColor,
              filter: 'brightness(0.95)',
            },
          }}>
          {icon}
        </IconButton>
      </Tooltip>
    );
  };

  const renderArchivosIcons = (row: Declaracion) => {
    const archivos = getArchivosDeclaracion(row);
    if (archivos.length === 0) {
      return <Typography variant="caption" color="textSecondary">-</Typography>;
    }
    return (
      <Box display="flex" alignItems="center" justifyContent="center" flexWrap="wrap" gap={0.5}>
        {archivos.map((archivo, idx) => (
          <Fragment key={`${row._id}-arch-${idx}`}>
            {getFileIcon(archivo.contenido, archivo.nombre)}
          </Fragment>
        ))}
      </Box>
    );
  };

  const exportToExcel = (data: Declaracion[], fileName: string) => {
    if (!data || data.length === 0) {
      showNotification('No hay datos para exportar', 'warning');
      return;
    }

    const columnMap = columns.reduce((acc, col) => {
      acc[col.id] = col.label;
      return acc;
    }, {} as Record<string, string>);

    const filteredData = data.map(
      ({ _id, pdfDeclaracion, pdfFactura, archivosDeclaracion, updatedAt, acciones, ...rest }) => {
        const newRow: Record<string, any> = {};
        Object.keys(rest).forEach(key => {
          let val = rest[key as keyof typeof rest];
          if (key === 'qrActivo') {
            val = val !== false ? 'Activo' : 'Inactivo';
          }
          newRow[columnMap[key] || key] = val;
        });
        return newRow;
      },
    );

    const worksheet = XLSX.utils.json_to_sheet(filteredData, {
      header: Object.values(columnMap),
    });

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Datos');

    const excelBuffer = XLSX.write(workbook, {
      bookType: 'xlsx',
      type: 'array',
    });
    const excelBlob = new Blob([excelBuffer], {
      type: 'application/octet-stream',
    });

    saveAs(excelBlob, `${fileName}.xlsx`);
  };

  const filteredRows = rows.filter(row => {
    // Filtro global rápido
    if (globalSearch.trim()) {
      const q = globalSearch.toLowerCase().trim();
      const matchGlobal =
        (row.numeroDeclaracion && row.numeroDeclaracion.toLowerCase().includes(q)) ||
        (row.proveedor && row.proveedor.toLowerCase().includes(q)) ||
        (row.factura && row.factura.toLowerCase().includes(q)) ||
        (row.nitProveedor && row.nitProveedor.toLowerCase().includes(q)) ||
        (row.datosDeclaracion && row.datosDeclaracion.toLowerCase().includes(q)) ||
        (row.pais && row.pais.toLowerCase().includes(q)) ||
        (row.observaciones && row.observaciones.toLowerCase().includes(q)) ||
        (row.createdByName && row.createdByName.toLowerCase().includes(q)) ||
        (row.updatedByName && row.updatedByName.toLowerCase().includes(q)) ||
        ((row.qrActivo !== false ? 'activo' : 'inactivo').includes(q)) ||
        (row.importadoNacional && (
          (row.importadoNacional === 'I' && 'importacion'.includes(q)) ||
          (row.importadoNacional === 'N' && 'nacional'.includes(q))
        ));
      if (!matchGlobal) return false;
    }

    return Object.entries(filters).every(([columnId, filterValue]) => {
      if (!filterValue) return true;

      if (columnId === 'createdAt') {
        if (!row.createdAt) return false;
        // filterValue proviene del input type="date" en formato "YYYY-MM-DD"
        const isoPrefix = row.createdAt.slice(0, 10);
        const d = new Date(row.createdAt);
        const localYear = d.getFullYear();
        const localMonth = String(d.getMonth() + 1).padStart(2, '0');
        const localDay = String(d.getDate()).padStart(2, '0');
        const localDateString = `${localYear}-${localMonth}-${localDay}`;
        const formatted = formatDate(row.createdAt).toLowerCase();

        return (
          isoPrefix === filterValue ||
          localDateString === filterValue ||
          formatted.includes(filterValue)
        );
      }

      if (columnId === 'qrActivo') {
        const estadoStr = row.qrActivo !== false ? 'activo' : 'inactivo';
        return estadoStr.includes(filterValue);
      }

      return (row as any)[columnId]?.toString().toLowerCase().includes(filterValue);
    });
  });

  const handleOpenEditarModal = (registro: Declaracion) => {
    setRegistroSeleccionado(registro);
    setEditarModalOpen(true);
  };

  const handleCloseEditarModal = () => {
    setEditarModalOpen(false);
    setRegistroSeleccionado(null);
  };

  // Manejadores de selección múltiple
  const handleSelectAllToggle = () => {
    if (selectedIds.length === filteredRows.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredRows.map(r => r._id));
    }
  };

  const handleSelectRowToggle = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id],
    );
  };

  const handleOpenBulkQRSelected = () => {
    const selectedRows = rows.filter(r => selectedIds.includes(r._id));
    setQrModalDeclaraciones(selectedRows);
    setQrModalSingle(null);
    setQrModalOpen(true);
  };

  const handleOpenBulkQRAllFiltered = () => {
    setQrModalDeclaraciones(filteredRows);
    setQrModalSingle(null);
    setQrModalOpen(true);
  };

  const handleOpenSingleQR = (registro: Declaracion) => {
    setQrModalDeclaraciones([registro]);
    setQrModalSingle(registro);
    setQrModalOpen(true);
  };

  return (
    <Paper
      elevation={0}
      sx={{
        width: '100%',
        borderRadius: '16px',
        border: '1px solid #e2e8f0',
        overflow: 'hidden',
        boxShadow: '0 4px 20px -2px rgba(0, 0, 0, 0.05)',
        backgroundColor: '#ffffff',
      }}>
      {/* Barra superior moderna de acciones */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
          padding: '16px 20px',
          borderBottom: '1px solid #f1f5f9',
          backgroundColor: '#fafbfc',
        }}>
        {/* Título y contadores */}
        <Box display="flex" alignItems="center" gap={1.5} flexWrap="wrap">
          <ReceiptLongIcon sx={{ color: '#0284c7', fontSize: 28 }} />
          <Typography variant="h6" fontWeight="700" color="#1e293b" fontSize="1.1rem">
            Declaraciones de Importación y Facturas
          </Typography>
          <Chip
            label={
              loading
                ? 'Cargando...'
                : `${filteredRows.length} ${
                    filteredRows.length === 1 ? 'registro' : 'registros'
                  }`
            }
            size="small"
            sx={{
              backgroundColor: loading ? '#f1f5f9' : '#e0f2fe',
              color: loading ? '#64748b' : '#0369a1',
              fontWeight: 600,
              fontSize: '0.78rem',
            }}
          />
          {selectedIds.length > 0 && (
            <Chip
              label={`${selectedIds.length} seleccionada${
                selectedIds.length === 1 ? '' : 's'
              }`}
              color="primary"
              size="small"
              onDelete={() => setSelectedIds([])}
              sx={{
                fontWeight: 700,
                fontSize: '0.78rem',
                backgroundColor: '#0284c7',
                color: '#ffffff',
              }}
            />
          )}
          {hasActiveFilters && (
            <Button
              size="small"
              variant="outlined"
              color="warning"
              startIcon={<FilterAltOffIcon fontSize="small" />}
              onClick={handleClearAllFilters}
              sx={{
                textTransform: 'none',
                borderRadius: '8px',
                fontSize: '0.8rem',
                padding: '3px 10px',
              }}>
              Limpiar filtros
            </Button>
          )}
        </Box>

        {/* Botones de acción organizados de forma responsiva */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, auto)' },
            gap: { xs: 1, sm: 1.5 },
            width: { xs: '100%', sm: 'auto' },
          }}>
          {/* Botón de descarga masiva de QRs */}
          {selectedIds.length > 0 ? (
            <Tooltip title="Descargar etiquetas PDF o archivo ZIP de las declaraciones seleccionadas">
              <Button
                variant="contained"
                onClick={handleOpenBulkQRSelected}
                startIcon={<QrCode2Icon />}
                sx={{
                  textTransform: 'none',
                  fontWeight: 700,
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
                  boxShadow: '0 3px 10px rgba(2, 132, 199, 0.3)',
                  padding: { xs: '7px 10px', sm: '7px 18px' },
                  fontSize: { xs: '0.78rem', sm: '0.875rem' },
                  width: '100%',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #0369a1 0%, #075985 100%)',
                    boxShadow: '0 4px 14px rgba(2, 132, 199, 0.4)',
                  },
                }}>
                Descargar QRs ({selectedIds.length})
              </Button>
            </Tooltip>
          ) : (
            <Tooltip title="Descargar etiquetas PDF o archivo ZIP con códigos QR de las declaraciones filtradas">
              <Button
                variant="outlined"
                color="primary"
                onClick={handleOpenBulkQRAllFiltered}
                startIcon={<QrCode2Icon />}
                sx={{
                  textTransform: 'none',
                  fontWeight: 600,
                  borderRadius: '10px',
                  borderColor: '#0284c7',
                  color: '#0284c7',
                  padding: { xs: '7px 10px', sm: '7px 16px' },
                  fontSize: { xs: '0.78rem', sm: '0.875rem' },
                  width: '100%',
                  transition: 'all 0.2s',
                  '&:hover': {
                    backgroundColor: '#f0f9ff',
                    borderColor: '#0369a1',
                  },
                }}>
                Descargar QRs
              </Button>
            </Tooltip>
          )}

          <Tooltip title="Cargar declaraciones masivamente desde un archivo Excel">
            <Button
              variant="outlined"
              color="primary"
              onClick={() => setImportModalOpen(true)}
              startIcon={<UploadFileIcon />}
              sx={{
                textTransform: 'none',
                fontWeight: 600,
                borderRadius: '10px',
                borderColor: '#0284c7',
                color: '#0284c7',
                padding: { xs: '7px 10px', sm: '7px 16px' },
                fontSize: { xs: '0.78rem', sm: '0.875rem' },
                width: '100%',
                transition: 'all 0.2s',
                '&:hover': {
                  backgroundColor: '#f0f9ff',
                  borderColor: '#0369a1',
                },
              }}>
              Importar Excel
            </Button>
          </Tooltip>

          <Tooltip title="Descargar reporte en formato Excel">
            <Button
              variant="outlined"
              color="success"
              onClick={() => exportToExcel(filteredRows, 'Declaraciones_Conexion_DK')}
              startIcon={<DownloadIcon />}
              sx={{
                textTransform: 'none',
                fontWeight: 600,
                borderRadius: '10px',
                borderColor: '#10b981',
                color: '#059669',
                padding: { xs: '7px 10px', sm: '7px 16px' },
                fontSize: { xs: '0.78rem', sm: '0.875rem' },
                width: '100%',
                transition: 'all 0.2s',
                '&:hover': {
                  backgroundColor: '#ecfdf5',
                  borderColor: '#059669',
                },
              }}>
              Exportar Excel
            </Button>
          </Tooltip>

          {/* Botón ver Directorio de Compañías y Administradores (Especial Distribuidores) */}
          {localStorage.getItem('companyName') === 'Distribuidores' && (
            <Tooltip title="Ver tabla de Compañías y Usuarios Administradores del Sistema">
              <Button
                variant="outlined"
                onClick={() => setCompaniaModalOpen(true)}
                startIcon={<ApartmentIcon />}
                sx={{
                  textTransform: 'none',
                  fontWeight: 600,
                  borderRadius: '10px',
                  borderColor: '#059669',
                  color: '#047857',
                  backgroundColor: '#ecfdf5',
                  padding: { xs: '7px 10px', sm: '7px 16px' },
                  fontSize: { xs: '0.78rem', sm: '0.875rem' },
                  width: '100%',
                  transition: 'all 0.2s',
                  '&:hover': {
                    backgroundColor: '#d1fae5',
                    borderColor: '#047857',
                  },
                }}>
                Compañías y Admins
              </Button>
            </Tooltip>
          )}

          <Tooltip title="Crear nueva declaración">
            <Button
              variant="contained"
              onClick={() => setModalIsOpen(true)}
              startIcon={<AddIcon />}
              sx={{
                textTransform: 'none',
                fontWeight: 600,
                borderRadius: '10px',
                padding: { xs: '7px 10px', sm: '7px 18px' },
                fontSize: { xs: '0.78rem', sm: '0.875rem' },
                width: '100%',
                background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
                boxShadow: '0 3px 10px rgba(2, 132, 199, 0.3)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #0369a1 0%, #075985 100%)',
                  boxShadow: '0 4px 14px rgba(2, 132, 199, 0.4)',
                },
              }}>
              Nuevo Registro
            </Button>
          </Tooltip>
        </Box>

        {/* Barra de Acciones Masivas cuando hay selección */}
        {selectedIds.length > 0 && (
          <Box
            sx={{
              width: '100%',
              p: 1.25,
              backgroundColor: '#f8fafc',
              borderRadius: '12px',
              border: '1.5px solid #bae6fd',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 1.25,
              boxShadow: '0 2px 8px rgba(2, 132, 199, 0.08)',
            }}>
            <Box display="flex" alignItems="center" gap={1} flexWrap="wrap">
              <Chip
                label={`${selectedIds.length} seleccionada${selectedIds.length === 1 ? '' : 's'}`}
                color="primary"
                size="small"
                onDelete={() => setSelectedIds([])}
                sx={{ fontWeight: 700, backgroundColor: '#0284c7' }}
              />
              <Typography variant="body2" color="#475569" fontWeight="600" sx={{ fontSize: '0.84rem' }}>
                Acciones en lote para entrega / transporte:
              </Typography>
            </Box>

            <Box display="flex" gap={1} flexWrap="wrap">
              <Button
                variant="outlined"
                color="error"
                size="small"
                startIcon={<LockIcon />}
                onClick={() => handleToggleQrStatus(selectedIds, false)}
                sx={{
                  textTransform: 'none',
                  fontWeight: 700,
                  borderRadius: '8px',
                  backgroundColor: '#fef2f2',
                  borderColor: '#fca5a5',
                  color: '#dc2626',
                  fontSize: '0.8rem',
                  '&:hover': { backgroundColor: '#fee2e2', borderColor: '#f87171' },
                }}>
                🔒 Inactivar QRs ({selectedIds.length})
              </Button>

              <Button
                variant="outlined"
                color="success"
                size="small"
                startIcon={<LockOpenIcon />}
                onClick={() => handleToggleQrStatus(selectedIds, true)}
                sx={{
                  textTransform: 'none',
                  fontWeight: 700,
                  borderRadius: '8px',
                  backgroundColor: '#f0fdf4',
                  borderColor: '#86efac',
                  color: '#16a34a',
                  fontSize: '0.8rem',
                  '&:hover': { backgroundColor: '#dcfce7', borderColor: '#4ade80' },
                }}>
                🔓 Reactivar QRs ({selectedIds.length})
              </Button>
            </Box>
          </Box>
        )}

        {/* Buscador global y Selector de vista para móviles */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1.5,
            width: '100%',
            mt: 0.5,
            flexWrap: 'wrap',
          }}>
          <TextField
            placeholder="Buscar por declaración, proveedor, factura..."
            size="small"
            value={globalSearch}
            onChange={e => {
              setGlobalSearch(e.target.value);
              setPage(0);
            }}
            sx={{
              flex: 1,
              minWidth: { xs: '100%', sm: '260px' },
              backgroundColor: '#ffffff',
              '& .MuiOutlinedInput-root': { borderRadius: '10px' },
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: '#94a3b8', fontSize: 20 }} />
                </InputAdornment>
              ),
              endAdornment: globalSearch ? (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={() => setGlobalSearch('')}>
                    <ClearIcon sx={{ fontSize: 16 }} />
                  </IconButton>
                </InputAdornment>
              ) : null,
            }}
          />

          {isMobile && (
            <Box display="flex" justifyContent="flex-end" width={{ xs: '100%', sm: 'auto' }}>
              <ToggleButtonGroup
                value={viewMode}
                exclusive
                onChange={(_, next) => next && setViewMode(next)}
                size="small"
                sx={{ backgroundColor: '#ffffff', borderRadius: '10px' }}>
                <ToggleButton
                  value="cards"
                  sx={{
                    textTransform: 'none',
                    px: 1.5,
                    py: 0.5,
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    '&.Mui-selected': { backgroundColor: '#e0f2fe', color: '#0284c7' },
                  }}>
                  <GridViewIcon sx={{ fontSize: 16, mr: 0.5 }} /> Tarjetas
                </ToggleButton>
                <ToggleButton
                  value="table"
                  sx={{
                    textTransform: 'none',
                    px: 1.5,
                    py: 0.5,
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    '&.Mui-selected': { backgroundColor: '#e0f2fe', color: '#0284c7' },
                  }}>
                  <TableRowsIcon sx={{ fontSize: 16, mr: 0.5 }} /> Tabla
                </ToggleButton>
              </ToggleButtonGroup>
            </Box>
          )}
        </Box>
      </Box>

      {/* Vista de Tarjetas para Dispositivos Móviles */}
      {viewMode === 'cards' ? (
        <Box sx={{ p: { xs: 1.5, sm: 2 }, backgroundColor: '#f8fafc' }}>
          {loading ? (
            <Box
              display="flex"
              flexDirection="column"
              alignItems="center"
              justifyContent="center"
              py={8}
              gap={1.5}>
              <CircularProgress size={38} sx={{ color: '#0284c7' }} />
              <Typography variant="body2" color="#64748b" fontWeight="600">
                Cargando declaraciones...
              </Typography>
            </Box>
          ) : filteredRows.length === 0 ? (
            <Box textAlign="center" py={6}>
              <FilterAltOffIcon sx={{ fontSize: 44, color: '#94a3b8' }} />
              <Typography variant="body1" color="#475569" fontWeight="600" mt={1}>
                No se encontraron registros
              </Typography>
              <Typography variant="body2" color="#94a3b8" maxWidth={360} mx="auto" mt={0.5}>
                {hasActiveFilters || globalSearch
                  ? 'No hay declaraciones que coincidan con la búsqueda o filtros aplicados.'
                  : 'Aún no hay declaraciones registradas en el sistema.'}
              </Typography>
              {(hasActiveFilters || globalSearch) && (
                <Button
                  variant="text"
                  color="primary"
                  onClick={() => {
                    handleClearAllFilters();
                    setGlobalSearch('');
                  }}
                  sx={{ textTransform: 'none', fontWeight: 600, mt: 1 }}>
                  Restablecer filtros
                </Button>
              )}
            </Box>
          ) : (
            filteredRows
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((row, idx) => {
                const isSelected = selectedIds.includes(row._id);
                const isImport =
                  row.importadoNacional === 'I' ||
                  row.importadoNacional?.toLowerCase().includes('imp');

                return (
                  <Card
                    key={row._id || idx}
                    elevation={0}
                    sx={{
                      borderRadius: '14px',
                      border: isSelected ? '2px solid #0284c7' : '1px solid #e2e8f0',
                      backgroundColor: isSelected ? '#f0f9ff' : '#ffffff',
                      mb: 1.5,
                      overflow: 'hidden',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                    }}>
                    <Box sx={{ p: 1.75 }}>
                      {/* Cabecera de la Tarjeta */}
                      <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                        <Box display="flex" alignItems="center" gap={1}>
                          <Checkbox
                            size="small"
                            checked={isSelected}
                            onChange={() => handleSelectRowToggle(row._id)}
                            sx={{ p: 0.25, color: '#94a3b8', '&.Mui-checked': { color: '#0284c7' } }}
                          />
                          <Typography
                            variant="subtitle1"
                            fontWeight="700"
                            sx={{ color: '#0f172a', fontSize: '0.98rem' }}>
                            #{row.numeroDeclaracion || 'Sin número'}
                          </Typography>
                        </Box>
                        <Box display="flex" gap={0.5} alignItems="center">
                          <Chip
                            icon={
                              row.qrActivo !== false ? (
                                <CheckCircleOutlineIcon sx={{ fontSize: '12px !important' }} />
                              ) : (
                                <LockIcon sx={{ fontSize: '12px !important' }} />
                              )
                            }
                            label={row.qrActivo !== false ? 'Activo' : 'Inactivo'}
                            size="small"
                            sx={{
                              fontSize: '0.7rem',
                              fontWeight: 700,
                              borderRadius: '6px',
                              height: '22px',
                              backgroundColor: row.qrActivo !== false ? '#dcfce7' : '#fee2e2',
                              color: row.qrActivo !== false ? '#15803d' : '#b91c1c',
                              border: row.qrActivo !== false ? '1px solid #bbf7d0' : '1px solid #fecaca',
                            }}
                          />
                          <Chip
                            label={isImport ? 'Importación' : 'Nacional'}
                            size="small"
                            sx={{
                              fontSize: '0.72rem',
                              fontWeight: 700,
                              borderRadius: '6px',
                              height: '22px',
                              backgroundColor: isImport ? '#e0f2fe' : '#dcfce7',
                              color: isImport ? '#0369a1' : '#15803d',
                            }}
                          />
                        </Box>
                      </Box>

                      {/* Cuerpo de datos */}
                      <Box display="flex" flexDirection="column" gap={0.8} my={1.25}>
                        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                          <Typography variant="caption" color="textSecondary">
                            Proveedor:
                          </Typography>
                          <Typography
                            variant="body2"
                            fontWeight="600"
                            color="#1e293b"
                            textAlign="right"
                            sx={{ maxWidth: '65%' }}>
                            {row.proveedor || '-'} {row.pais ? `(${row.pais})` : ''}
                          </Typography>
                        </Box>

                        {row.factura && (
                          <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                            <Typography variant="caption" color="textSecondary">
                              Factura:
                            </Typography>
                            <Typography
                              variant="body2"
                              color="#334155"
                              textAlign="right"
                              sx={{ maxWidth: '65%', wordBreak: 'break-word', fontSize: '0.82rem' }}>
                              {row.factura}
                            </Typography>
                          </Box>
                        )}

                        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                          <Typography variant="caption" color="textSecondary">
                            Fecha / Creación:
                          </Typography>
                          <Box textAlign="right">
                            <Typography variant="body2" color="#334155" fontSize="0.82rem">
                              {formatDate(row.createdAt)}
                            </Typography>
                            {row.createdByName && (
                              <Typography
                                variant="caption"
                                sx={{ color: '#64748b', fontSize: '0.72rem', display: 'block' }}>
                                Por: {row.createdByName}
                              </Typography>
                            )}
                            {row.updatedAt && row.updatedAt !== row.createdAt && (
                              <Typography
                                variant="caption"
                                sx={{ color: '#0284c7', fontSize: '0.72rem', fontWeight: 600 }}>
                                ✎ Modificado {row.updatedByName ? `(${row.updatedByName})` : ''}
                              </Typography>
                            )}
                          </Box>
                        </Box>

                        {getArchivosDeclaracion(row).length > 0 && (
                          <Box display="flex" justifyContent="space-between" alignItems="center" mt={0.5}>
                            <Typography variant="caption" color="textSecondary">
                              Documento(s) Adjunto(s):
                            </Typography>
                            {renderArchivosIcons(row)}
                          </Box>
                        )}
                      </Box>

                      <Divider sx={{ my: 1.25 }} />

                      {/* Botones de acción táctiles en fila */}
                      <Box display="grid" gridTemplateColumns="repeat(5, 1fr)" gap={0.75}>
                        <Button
                          size="small"
                          onClick={() => navigate(`/home/detalle/${row._id}`)}
                          sx={{
                            backgroundColor: '#f0f9ff',
                            color: '#0284c7',
                            borderRadius: '8px',
                            py: 0.75,
                            textTransform: 'none',
                            fontSize: '0.72rem',
                            fontWeight: 600,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '2px',
                            border: '1px solid #bae6fd',
                          }}>
                          <VisibilityIcon sx={{ fontSize: 18 }} />
                          Ver
                        </Button>

                        <Button
                          size="small"
                          onClick={() => handleOpenSingleQR(row)}
                          sx={{
                            backgroundColor: '#f0fdf4',
                            color: '#059669',
                            borderRadius: '8px',
                            py: 0.75,
                            textTransform: 'none',
                            fontSize: '0.72rem',
                            fontWeight: 600,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '2px',
                            border: '1px solid #bbf7d0',
                          }}>
                          <QrCode2Icon sx={{ fontSize: 18 }} />
                          QR
                        </Button>

                        <Button
                          size="small"
                          onClick={() => handleToggleQrStatus([row._id], row.qrActivo === false)}
                          sx={{
                            backgroundColor: row.qrActivo !== false ? '#fef2f2' : '#f0fdf4',
                            color: row.qrActivo !== false ? '#dc2626' : '#16a34a',
                            borderRadius: '8px',
                            py: 0.75,
                            textTransform: 'none',
                            fontSize: '0.72rem',
                            fontWeight: 600,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '2px',
                            border: row.qrActivo !== false ? '1px solid #fecaca' : '1px solid #bbf7d0',
                          }}>
                          {row.qrActivo !== false ? (
                            <LockIcon sx={{ fontSize: 18 }} />
                          ) : (
                            <LockOpenIcon sx={{ fontSize: 18 }} />
                          )}
                          {row.qrActivo !== false ? 'Inactivar' : 'Activar'}
                        </Button>

                        <Button
                          size="small"
                          onClick={() => handleOpenEditarModal(row)}
                          sx={{
                            backgroundColor: '#fefce8',
                            color: '#ca8a04',
                            borderRadius: '8px',
                            py: 0.75,
                            textTransform: 'none',
                            fontSize: '0.72rem',
                            fontWeight: 600,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '2px',
                            border: '1px solid #fef08a',
                          }}>
                          <EditIcon sx={{ fontSize: 18 }} />
                          Editar
                        </Button>

                        <Button
                          size="small"
                          onClick={() => handleDelete(row)}
                          sx={{
                            backgroundColor: '#fef2f2',
                            color: '#dc2626',
                            borderRadius: '8px',
                            py: 0.75,
                            textTransform: 'none',
                            fontSize: '0.72rem',
                            fontWeight: 600,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '2px',
                            border: '1px solid #fecaca',
                          }}>
                          <DeleteIcon sx={{ fontSize: 18 }} />
                          Borrar
                        </Button>
                      </Box>
                    </Box>
                  </Card>
                );
              })
          )}
        </Box>
      ) : (
        /* Contenedor de la tabla tradicional */
        <Box sx={{ width: '100%', overflowX: 'auto' }}>
          <TableContainer sx={{ maxHeight: 620 }}>
            <Table stickyHeader aria-label="tabla declaraciones">
            <TableHead>
              <TableRow>
                {/* Columna de Checkbox para selección múltiple */}
                <TableCell
                  padding="checkbox"
                  sx={{
                    width: 50,
                    background: 'linear-gradient(180deg, #1e293b 0%, #0f172a 100%)',
                    borderBottom: '2px solid #334155',
                    textAlign: 'center',
                    padding: '0 10px',
                  }}>
                  <Tooltip
                    title={
                      selectedIds.length === filteredRows.length && filteredRows.length > 0
                        ? 'Deseleccionar todos'
                        : 'Seleccionar todos los registros filtrados'
                    }>
                    <Checkbox
                      size="small"
                      indeterminate={
                        selectedIds.length > 0 && selectedIds.length < filteredRows.length
                      }
                      checked={
                        filteredRows.length > 0 && selectedIds.length === filteredRows.length
                      }
                      onChange={handleSelectAllToggle}
                      sx={{
                        color: 'rgba(255, 255, 255, 0.65)',
                        '&.Mui-checked': { color: '#38bdf8' },
                        '&.MuiCheckbox-indeterminate': { color: '#38bdf8' },
                      }}
                    />
                  </Tooltip>
                </TableCell>

                {columns.map(column => {
                  const isAcciones = column.id === 'acciones';
                  const currentFilterVal = filters[column.id] || '';

                  return (
                    <TableCell
                      key={column.id}
                      style={{
                        minWidth: column.minWidth,
                        background: 'linear-gradient(180deg, #1e293b 0%, #0f172a 100%)',
                        color: '#f8fafc',
                        padding: '12px 14px',
                        borderBottom: '2px solid #334155',
                        ...(isAcciones && {
                          position: isMobile ? 'static' : 'sticky',
                          right: 0,
                          zIndex: 3,
                          textAlign: 'center',
                          boxShadow: isMobile ? 'none' : '-4px 0 8px rgba(0,0,0,0.15)',
                        }),
                      }}>
                      {/* Label de la columna */}
                      <Typography
                        variant="caption"
                        sx={{
                          display: 'block',
                          fontWeight: 700,
                          letterSpacing: '0.04em',
                          textTransform: 'uppercase',
                          color: '#e2e8f0',
                          fontSize: '0.74rem',
                          marginBottom: isAcciones ? '0px' : '8px',
                        }}>
                        {column.label}
                      </Typography>

                      {/* Input de filtro visualmente estilizado */}
                      {!isAcciones && (
                        column.id === 'createdAt' ? (
                          <TextField
                            type="date"
                            variant="outlined"
                            size="small"
                            value={currentFilterVal}
                            onChange={e => handleFilterChange(column.id, e.target.value)}
                            fullWidth
                            InputProps={{
                              endAdornment: currentFilterVal ? (
                                <InputAdornment position="end">
                                  <IconButton
                                    size="small"
                                    onClick={() => handleClearSingleFilter(column.id)}
                                    sx={{ padding: '2px', color: 'rgba(255, 255, 255, 0.8)' }}>
                                    <ClearIcon sx={{ fontSize: 14 }} />
                                  </IconButton>
                                </InputAdornment>
                              ) : null,
                              sx: {
                                height: '30px',
                                fontSize: '0.75rem',
                                color: '#ffffff',
                                backgroundColor: 'rgba(255, 255, 255, 0.12)',
                                borderRadius: '7px',
                                '& fieldset': { border: 'none' },
                                '&:hover': {
                                  backgroundColor: 'rgba(255, 255, 255, 0.18)',
                                },
                                '&.Mui-focused': {
                                  backgroundColor: 'rgba(255, 255, 255, 0.24)',
                                  boxShadow: '0 0 0 1.5px rgba(56, 189, 248, 0.6)',
                                },
                                input: {
                                  padding: '4px 6px',
                                  color: '#ffffff',
                                  cursor: 'pointer',
                                  '&::-webkit-calendar-picker-indicator': {
                                    filter: 'invert(1)',
                                    cursor: 'pointer',
                                    opacity: 0.85,
                                  },
                                },
                              },
                            }}
                          />
                        ) : (
                          <TextField
                            variant="outlined"
                            size="small"
                            placeholder="Filtrar..."
                            value={currentFilterVal}
                            onChange={e => handleFilterChange(column.id, e.target.value)}
                            fullWidth
                            InputProps={{
                              startAdornment: (
                                <InputAdornment position="start">
                                  <SearchIcon sx={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: 16 }} />
                                </InputAdornment>
                              ),
                              endAdornment: currentFilterVal ? (
                                <InputAdornment position="end">
                                  <IconButton
                                    size="small"
                                    onClick={() => handleClearSingleFilter(column.id)}
                                    sx={{ padding: '2px', color: 'rgba(255, 255, 255, 0.7)' }}>
                                    <ClearIcon sx={{ fontSize: 14 }} />
                                  </IconButton>
                                </InputAdornment>
                              ) : null,
                              sx: {
                                height: '30px',
                                fontSize: '0.75rem',
                                color: '#ffffff',
                                backgroundColor: 'rgba(255, 255, 255, 0.12)',
                                borderRadius: '7px',
                                '& fieldset': { border: 'none' },
                                '&:hover': {
                                  backgroundColor: 'rgba(255, 255, 255, 0.18)',
                                },
                                '&.Mui-focused': {
                                  backgroundColor: 'rgba(255, 255, 255, 0.24)',
                                  boxShadow: '0 0 0 1.5px rgba(56, 189, 248, 0.6)',
                                },
                                input: {
                                  padding: '4px 0px',
                                  color: '#ffffff',
                                  '&::placeholder': {
                                    color: 'rgba(255, 255, 255, 0.55)',
                                    opacity: 1,
                                  },
                                },
                              },
                            }}
                          />
                        )
                      )}
                    </TableCell>
                  );
                })}
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={columns.length + 1} align="center" sx={{ py: 8 }}>
                    <Box
                      display="flex"
                      flexDirection="column"
                      alignItems="center"
                      justifyContent="center"
                      gap={1.5}>
                      <CircularProgress size={42} sx={{ color: '#0284c7' }} />
                      <Typography variant="body1" color="#64748b" fontWeight="600">
                        Cargando declaraciones...
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              ) : filteredRows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={columns.length + 1} align="center" sx={{ py: 8 }}>
                    <Box display="flex" flexDirection="column" alignItems="center" gap={1.5}>
                      <FilterAltOffIcon sx={{ fontSize: 48, color: '#94a3b8' }} />
                      <Typography variant="h6" color="#475569" fontWeight="600">
                        No se encontraron registros
                      </Typography>
                      <Typography variant="body2" color="#94a3b8" maxWidth={400}>
                        {hasActiveFilters || globalSearch
                          ? 'No hay declaraciones que coincidan con los filtros aplicados.'
                          : 'Aún no hay declaraciones registradas en el sistema.'}
                      </Typography>
                      {(hasActiveFilters || globalSearch) && (
                        <Button
                          variant="text"
                          color="primary"
                          onClick={() => {
                            handleClearAllFilters();
                            setGlobalSearch('');
                          }}
                          sx={{ textTransform: 'none', fontWeight: 600, mt: 1 }}>
                          Restablecer todos los filtros
                        </Button>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              ) : (
                filteredRows
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((row, rowIndex) => {
                    const isEven = rowIndex % 2 === 0;
                    const isSelected = selectedIds.includes(row._id);

                    return (
                      <TableRow
                        hover
                        key={row._id || rowIndex}
                        sx={{
                          backgroundColor: isSelected
                            ? '#f0f9ff'
                            : isEven
                            ? '#ffffff'
                            : '#f8fafc',
                          transition: 'background-color 0.15s ease',
                          '&:hover': {
                            backgroundColor: isSelected
                              ? '#e0f2fe !important'
                              : '#f1f5f9 !important',
                          },
                        }}>
                        {/* Checkbox de fila */}
                        <TableCell
                          padding="checkbox"
                          sx={{
                            borderBottom: '1px solid #f1f5f9',
                            textAlign: 'center',
                            padding: '0 10px',
                            backgroundColor: isSelected
                              ? '#f0f9ff'
                              : isEven
                              ? '#ffffff'
                              : '#f8fafc',
                          }}>
                          <Checkbox
                            size="small"
                            checked={isSelected}
                            onChange={() => handleSelectRowToggle(row._id)}
                            sx={{
                              color: '#94a3b8',
                              '&.Mui-checked': { color: '#0284c7' },
                            }}
                          />
                        </TableCell>

                        {columns.map(column => {
                          if (column.id === 'acciones') {
                            return (
                              <TableCell
                                key={column.id}
                                align="center"
                                sx={{
                                  position: isMobile ? 'static' : 'sticky',
                                  right: 0,
                                  zIndex: 1,
                                  backgroundColor: isSelected
                                    ? '#f0f9ff'
                                    : isEven
                                    ? '#ffffff'
                                    : '#f8fafc',
                                  borderLeft: isMobile ? 'none' : '1px solid #e2e8f0',
                                  boxShadow: isMobile ? 'none' : '-4px 0 8px rgba(0,0,0,0.03)',
                                  padding: '8px 10px',
                                }}>
                                <Box display="flex" justifyContent="center" gap={0.5}>
                                  <Tooltip title="Consultar detalle completo">
                                    <IconButton
                                      size="small"
                                      onClick={() => navigate(`/home/detalle/${row._id}`)}
                                      sx={{
                                        color: '#0284c7',
                                        backgroundColor: '#e0f2fe',
                                        '&:hover': { backgroundColor: '#bae6fd' },
                                      }}>
                                      <VisibilityIcon fontSize="small" />
                                    </IconButton>
                                  </Tooltip>

                                  <Tooltip title="Ver y descargar código QR">
                                    <IconButton
                                      size="small"
                                      onClick={() => handleOpenSingleQR(row)}
                                      sx={{
                                        color: '#0369a1',
                                        backgroundColor: '#e0f2fe',
                                        '&:hover': { backgroundColor: '#bae6fd' },
                                      }}>
                                      <QrCode2Icon fontSize="small" />
                                    </IconButton>
                                  </Tooltip>

                                  <Tooltip
                                    title={
                                      row.qrActivo !== false
                                        ? 'Inactivar QR (Marcar entrega)'
                                        : 'Reactivar QR'
                                    }>
                                    <IconButton
                                      size="small"
                                      onClick={() =>
                                        handleToggleQrStatus([row._id], row.qrActivo === false)
                                      }
                                      sx={{
                                        color: row.qrActivo !== false ? '#dc2626' : '#16a34a',
                                        backgroundColor:
                                          row.qrActivo !== false ? '#fef2f2' : '#f0fdf4',
                                        '&:hover': {
                                          backgroundColor:
                                            row.qrActivo !== false ? '#fee2e2' : '#dcfce7',
                                        },
                                      }}>
                                      {row.qrActivo !== false ? (
                                        <LockIcon fontSize="small" />
                                      ) : (
                                        <LockOpenIcon fontSize="small" />
                                      )}
                                    </IconButton>
                                  </Tooltip>

                                  <Tooltip title="Editar declaración">
                                    <IconButton
                                      size="small"
                                      onClick={() => handleOpenEditarModal(row)}
                                      sx={{
                                        color: '#ca8a04',
                                        backgroundColor: '#fefce8',
                                        '&:hover': { backgroundColor: '#fef9c3' },
                                      }}>
                                      <EditIcon fontSize="small" />
                                    </IconButton>
                                  </Tooltip>

                                  <Tooltip title="Eliminar registro">
                                    <IconButton
                                      size="small"
                                      onClick={() => handleDelete(row)}
                                      sx={{
                                        color: '#dc2626',
                                        backgroundColor: '#fef2f2',
                                        '&:hover': { backgroundColor: '#fee2e2' },
                                      }}>
                                      <DeleteIcon fontSize="small" />
                                    </IconButton>
                                  </Tooltip>
                                </Box>
                              </TableCell>
                            );
                          }

                          const value = (row as any)[column.id];

                          if (column.id === 'qrActivo') {
                            const isActivo = row.qrActivo !== false;
                            return (
                              <TableCell key={column.id} align="center">
                                <Chip
                                  icon={
                                    isActivo ? (
                                      <CheckCircleOutlineIcon sx={{ fontSize: '13px !important' }} />
                                    ) : (
                                      <LockIcon sx={{ fontSize: '13px !important' }} />
                                    )
                                  }
                                  label={isActivo ? 'Activo' : 'Inactivo'}
                                  size="small"
                                  sx={{
                                    fontSize: '0.72rem',
                                    fontWeight: 700,
                                    borderRadius: '6px',
                                    height: '22px',
                                    backgroundColor: isActivo ? '#dcfce7' : '#fee2e2',
                                    color: isActivo ? '#15803d' : '#b91c1c',
                                    border: isActivo ? '1px solid #bbf7d0' : '1px solid #fecaca',
                                  }}
                                />
                              </TableCell>
                            );
                          }

                          if (column.id === 'importadoNacional') {
                            const isImport = value === 'I' || value?.toString().toLowerCase().includes('imp');
                            return (
                              <TableCell key={column.id}>
                                <Chip
                                  label={isImport ? 'Importación' : 'Nacional'}
                                  size="small"
                                  sx={{
                                    fontSize: '0.72rem',
                                    fontWeight: 700,
                                    borderRadius: '6px',
                                    height: '22px',
                                    backgroundColor: isImport ? '#e0f2fe' : '#dcfce7',
                                    color: isImport ? '#0369a1' : '#15803d',
                                    border: isImport ? '1px solid #bae6fd' : '1px solid #bbf7d0',
                                  }}
                                />
                              </TableCell>
                            );
                          }

                          if (column.id === 'pdfDeclaracion') {
                            return (
                              <TableCell key={column.id} align="center">
                                {renderArchivosIcons(row)}
                              </TableCell>
                            );
                          }

                          return (
                            <TableCell
                              key={column.id}
                              sx={{
                                fontSize: '0.84rem',
                                color: '#334155',
                                padding: '12px 14px',
                                borderBottom: '1px solid #f1f5f9',
                              }}>
                              {column.id === 'createdAt' ? (
                                <Box>
                                  <Typography variant="body2" sx={{ fontSize: '0.84rem', color: '#334155' }}>
                                    {formatDate(value)}
                                  </Typography>
                                  {row.createdByName && (
                                    <Typography
                                      variant="caption"
                                      sx={{ color: '#64748b', fontSize: '0.72rem', display: 'block' }}>
                                      Por: {row.createdByName}
                                    </Typography>
                                  )}
                                  {row.updatedAt && row.updatedAt !== row.createdAt && (
                                    <Tooltip
                                      title={`Última modificación: ${formatDate(row.updatedAt)}${
                                        row.updatedByName ? ` por ${row.updatedByName}` : ''
                                      }`}>
                                      <Typography
                                        component="span"
                                        variant="caption"
                                        sx={{
                                          color: '#0284c7',
                                          fontSize: '0.72rem',
                                          fontWeight: 600,
                                          cursor: 'help',
                                          display: 'inline-block',
                                        }}>
                                        ✎ Modificado {row.updatedByName ? `(${row.updatedByName})` : ''}
                                      </Typography>
                                    </Tooltip>
                                  )}
                                </Box>
                              ) : column.id === 'numeroDeclaracion'
                                ? (
                                  <Typography
                                    component="span"
                                    sx={{ fontWeight: 600, color: '#0f172a', fontSize: '0.84rem' }}>
                                    {value || '-'}
                                  </Typography>
                                )
                                : column.id === 'factura' && typeof value === 'string'
                                ? `${value.substring(0, 40)}${value.length > 40 ? '...' : ''}`
                                : column.id === 'datosDeclaracion' && typeof value === 'string'
                                ? `${value.substring(0, 50)}${value.length > 50 ? '...' : ''}`
                                : value || '-'}
                            </TableCell>
                          );
                        })}
                      </TableRow>
                    );
                  })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
      )}

      {/* Paginación */}
      <TablePagination
        rowsPerPageOptions={[10, 25, 50, 100]}
        component="div"
        count={filteredRows.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={(_, newPage) => setPage(newPage)}
        onRowsPerPageChange={event => {
          setRowsPerPage(+event.target.value);
          setPage(0);
        }}
        labelRowsPerPage="Filas por página:"
        labelDisplayedRows={({ from, to, count }) =>
          `${from}-${to} de ${count !== -1 ? count : `más de ${to}`}`
        }
        sx={{
          borderTop: '1px solid #f1f5f9',
          color: '#64748b',
          fontSize: '0.84rem',
        }}
      />

      {/* Modales */}
      <EditarRegistroModal
        open={editarModalOpen}
        onClose={handleCloseEditarModal}
        registro={registroSeleccionado}
        onSave={handleSaveRegistroEditado}
      />
      <NuevoRegistroModal
        isOpen={modalIsOpen}
        onClose={() => setModalIsOpen(false)}
        onSave={handleSaveRegistroNuevo}
      />
      <ImportarExcelModal
        isOpen={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        onSave={fetchDeclaraciones}
      />
      <DescargarQRModal
        open={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        declaraciones={qrModalDeclaraciones}
        registroUnico={qrModalSingle}
      />
      <CompaniaAdminsModal
        open={companiaModalOpen}
        onClose={() => setCompaniaModalOpen(false)}
      />

      {/* Diálogo Moderno de Confirmación */}
      <Dialog
        open={confirmDialog.open}
        onClose={() => setConfirmDialog(prev => ({ ...prev, open: false }))}
        PaperProps={{
          sx: {
            borderRadius: '20px',
            padding: '16px 20px',
            maxWidth: '440px',
            width: '100%',
            boxShadow: '0 20px 40px -15px rgba(0, 0, 0, 0.2)',
          },
        }}
      >
        <DialogTitle sx={{ pb: 1, display: 'flex', alignItems: 'center', gap: 1.5, p: 1 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 48,
              height: 48,
              borderRadius: '50%',
              backgroundColor:
                confirmDialog.confirmColor === 'error'
                  ? '#fee2e2'
                  : confirmDialog.confirmColor === 'success'
                  ? '#dcfce7'
                  : '#e0f2fe',
            }}
          >
            {confirmDialog.icon}
          </Box>
          <Typography variant="h6" sx={{ fontWeight: 700, color: '#0f172a', fontSize: '1.15rem' }}>
            {confirmDialog.title}
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ px: 1, py: 1.5 }}>
          <Typography sx={{ color: '#475569', fontSize: '0.95rem', lineHeight: 1.6 }}>
            {confirmDialog.description}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 1, pt: 2, display: 'flex', justifyContent: 'flex-end', gap: 1.5 }}>
          <Button
            onClick={() => setConfirmDialog(prev => ({ ...prev, open: false }))}
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              color: '#64748b',
              borderRadius: '10px',
              px: 2.5,
              '&:hover': { backgroundColor: '#f1f5f9' },
            }}
          >
            Cancelar
          </Button>
          <Button
            variant="contained"
            color={confirmDialog.confirmColor || 'primary'}
            onClick={async () => {
              const run = confirmDialog.onConfirm;
              setConfirmDialog(prev => ({ ...prev, open: false }));
              await run();
            }}
            sx={{
              textTransform: 'none',
              fontWeight: 700,
              borderRadius: '10px',
              px: 3,
              boxShadow: 'none',
              '&:hover': { boxShadow: '0 4px 12px rgba(0,0,0,0.15)' },
            }}
          >
            {confirmDialog.confirmText}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar / Toast de Notificaciones */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
          severity={snackbar.severity}
          variant="filled"
          sx={{
            width: '100%',
            borderRadius: '12px',
            fontWeight: 600,
            boxShadow: '0 10px 25px -5px rgba(0,0,0,0.2)',
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Paper>
  );
}

