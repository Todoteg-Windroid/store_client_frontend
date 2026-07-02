// Mapeo enum name → descripción en español que retorna el backend (@JsonValue)
export const STATUS_MAP = {
    PENDING: 'Pendiente',
    PROCESSING: 'En Preparacion',
    SHIPPED: 'Enviado',
    DELIVERED: 'Entregado',
    CANCELLED: 'Cancelado',
};

// Backend retorna descripción en español (via @JsonValue); lookup por descripción
const COLOR_BY_DESCRIPTION = {
    'Pendiente':      'bg-yellow-100 text-yellow-800',
    'En Preparacion': 'bg-blue-100 text-blue-800',
    'Enviado':        'bg-primary-50 text-primary',
    'Entregado':      'bg-green-100 text-green-800',
    'Cancelado':      'bg-red-100 text-red-800',
};

export const getStatusColor = (status) =>
    COLOR_BY_DESCRIPTION[status] || 'bg-gray-100 text-gray-800';
