export interface TableColumn {
  key: string;       // El nombre del campo en el JSON (ej. 'nombreComercial')
  label: string;     // El título de la columna (ej. 'Cliente')
  type?: 'text' | 'currency' | 'date' | 'badge'; // Para formateo automático
}

export interface TableAction {
  action: string;    // Identificador (ej. 'edit', 'delete')
  icon: string;      // Emoji o clase de ícono
  label?: string;    // Tooltip
}
