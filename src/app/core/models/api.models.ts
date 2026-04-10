export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error: string | null;
  details: ValidationError[] | null;
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface PageResponse<T> {
  content: T[];
  number: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface User {
  id: number;
  email: string;

  // Propiedades mapeadas correctamente:
  nombre?: string;          // A veces viene como nombre
  personaNombre?: string;   // <--- ASÍ VIENE EN /api/usuarios

  apellido?: string;
  personaApellido?: string; // <--- ASÍ VIENE EN /api/usuarios

  rol?: string;             // A veces viene como rol
  rolNombre?: string;       // <--- ASÍ VIENE EN /api/usuarios

  plan?: 'FREE' | 'PRO';
  empresaId: number;
  authorities: string[];
  isActive?: boolean;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  usuario: User;
}

export interface Cliente {
  id: number;
  nombre: string;
  apellido: string;
  nombreComercial: string; // Este es el importante para mostrar
  rfc?: string;
  emailContacto?: string;
  telefonoContacto?: string;
  status: 'ACTIVO' | 'INACTIVO';
}

export interface Categoria {
  id: number;
  nombre: string;
  descripcion?: string;
}

export interface Producto {
  id: number;
  sku: string;
  nombre: string;
  descripcion?: string;
  precioVenta: number;
  precioCompra: number;
  categoriaId: number;
  // Opcionales para visualización si el backend los manda poblados
  categoriaNombre?: string;
}

export interface DetalleVenta {
  productoId: number;
  productoNombre?: string; // A veces llega como productoNombre
  nombreProducto?: string; // O nombreProducto
  productoSku?: string;
  cantidad: number;
  precioUnitario: number;
  subtotalLinea?: number; // O subtotal
  subtotal?: number;
}

// 👇 ACTUALIZA ESTA INTERFAZ PARA QUE COINCIDA CON EL BACKEND
export interface Venta {
  id: number;
  clienteId: number;
  clienteNombre: string;  // Antes: nombreCliente
  fechaVenta: string;     // Antes: fecha
  total: number;
  status: string;         // Antes: estado (COMPLETADA/CANCELADA)
  subtotal: number;
  impuestos: number;
  detalles: DetalleVenta[];
}

// DTO para crear una venta (lo que enviamos al backend)
export interface CrearVentaRequest {
  clienteId: number;
  items: {
    productoId: number;
    cantidad: number;
    almacenId?: number; // Opcional si el backend lo requiere
  }[];
}

export interface CartItem {
  product: {
    id: number;
    nombre: string;
    sku: string;
    precioVenta: number;
  };
  cantidad: number;
  subtotal: number; // precio * cantidad
}

export interface Rol {
  id: number;
  nombre: string;
  descripcion?: string;
  permisos?: string[]; // Lista de códigos: ['CRM_LEER', 'VENTAS_CREAR']
}

export interface Empresa {
  id: number;
  name: string;
  rfc?: string;
  planType: 'FREE' | 'PRO' | 'SYSTEM';
  status: 'ACTIVE' | 'INACTIVE';
  tipoEmpresa?: 'RESTAURANTE' | 'FARMACIA' | 'ALMACEN' | 'GENERICO';
  createdAt: string;
}

export interface Inventario {
  id: number;
  productoId: number;
  productoNombre: string;
  productoSku: string;
  almacenId: number;
  almacenNombre: string;
  cantidad: number;
  updatedAt: number; // Timestamp
}

export interface AuditLog {
  id: number;
  timestamp: string;     // Fecha y hora
  usuarioEmail: string;  // Quién lo hizo
  accion: string;        // CREATE_USER, DELETE_PRODUCTO
  modulo: string;        // SEGURIDAD, ERP, CRM
  resultado: 'SUCCESS' | 'FAILURE';
  detalles: any;         // Objeto JSON con la info técnica
  ip: string;
}

export interface Modulo {
  id: number;
  nombre: string;
  descripcion: string;
  precio?: number; // Opcional, si el backend lo soporta
}

// Catálogo visual para el frontend (Mapeo de códigos a texto legible)
export const PERMISOS_CATALOGO = [
  { module: 'CRM', label: 'Clientes', actions: ['LEER', 'CREAR', 'ACTUALIZAR', 'BORRAR'] },
  { module: 'ERP', label: 'Productos', actions: ['LEER', 'CREAR', 'ACTUALIZAR', 'BORRAR'] },
  { module: 'VENTAS', label: 'Ventas', actions: ['LEER', 'CREAR', 'ACTUALIZAR', 'BORRAR'] },
  { module: 'INVENTARIO', label: 'Inventario', actions: ['LEER', 'CREAR', 'ACTUALIZAR', 'BORRAR'] },
  { module: 'USUARIOS', label: 'Usuarios', actions: ['LEER', 'CREAR', 'ACTUALIZAR', 'BORRAR'] },
  { module: 'REPORTES', label: 'Reportes', actions: ['LEER'] },
  { module: 'CONFIG', label: 'Configuración', actions: ['LEER', 'ACTUALIZAR'] }
];
