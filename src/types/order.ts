import type { ActualVariant, Product } from './product';

export enum OrderStatus {
  ALL = 'all_statuses',
  PLACED = 'placed',
  PROCESSING = 'processed',
  TRANSIT = 'in_transit',
  ARRIVED_IN_FACILITY = 'arrived_in_facility',
  OUT_FOR_DELIVERY = 'out_for_delivery',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
}

export interface OrderItem {
  '@id': string;
  '@type': string;
  id: number;
  quantity: number;
  unitPrice: number;
  createdAt: string;
  product: Product;
  variant?: ActualVariant | null;
  /** Size picked at checkout; null when the product isn't sold by size. */
  size?: string | null;
}

export interface DriverDetails {
  firstName?: string;
  lastName?: string;
  fullName?: string;
  phone?: string;
  phoneNumber?: string;
  vehicle?: string;
  licensePlate?: string;
  photo?: string;
}

/** The courier run carrying the order, once one is assigned. */
export interface AssignDelivery {
  isStarted: boolean;
  driver?: DriverDetails;
  /** Code the courier checks on hand-over. */
  deliveryPin?: string | null;
  estimatedArrivalTime?: string | null;
}

export interface Order {
  '@id': string;
  '@type': string;
  id: number;
  orderPrice: number;
  fullName: string;
  street: string;
  city: string;
  state: string;
  createdAt: string;
  updatedAt: string;
  status: OrderStatus;
  uid: string;
  estimatedDeliveryAt: string;
  country: string;
  products: OrderItem[];
  assignDelivery?: AssignDelivery;
}
