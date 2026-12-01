import type { AuthenticatedUser } from './auth'

export interface Product {
  id: string
  sku: string
  name: string
  category: string | null
  unitCode: ProductUnit
  packageName: string | null
  packageQuantity: number | null
  packagePrice: string | null
  description: string | null
  imageDataUrl: string | null
  unitPrice: string
  isStockTracked: boolean
  averageCost: string | null
  stockQuantity: number
  minimumStock: number
  maximumStock: number | null
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export type ProductUnit = 'PCE' | 'CL' | 'ML' | 'L' | 'G' | 'KG' | 'CM' | 'M'

export const productUnitLabels: Record<ProductUnit, string> = {
  PCE: 'pce',
  CL: 'cl',
  ML: 'ml',
  L: 'l',
  G: 'g',
  KG: 'kg',
  CM: 'cm',
  M: 'm',
}

export interface ProductCategory {
  id: string
  name: string
  createdAt: string
  updatedAt: string
}

export interface UserAccount extends AuthenticatedUser {
  isActive: boolean
  isApproved: boolean
  createdAt: string
}

export interface Supplier {
  id: string
  name: string
  email: string | null
  phone: string | null
  address: string | null
  fiscalNumber: string | null
  paymentTerms: string | null
  usualLeadTimeDays: number | null
  isActive: boolean
  createdAt: string
}

export interface SupplierCatalogItem {
  id: string
  supplierId: string
  productId: string
  unitPrice: string | null
  packageName: string | null
  packageQuantity: number | null
  packagePrice: string | null
  availableQuantity: number | null
  minimumOrderQuantity: number | null
  availabilityStatus: SupplierAvailabilityStatus
  updatedAt: string
  product: Product
}

export type SupplierAvailabilityStatus = 'AVAILABLE' | 'ON_ORDER' | 'OUT_OF_STOCK'

export interface SaleItem {
  id: string
  productId: string
  productName: string
  quantity: number
  baseQuantity: number
  unitLabel: string
  unitPrice: string
  subtotal: string
}

export interface Sale {
  id: string
  reference: string
  employeeId: string
  employee?: AuthenticatedUser
  customerName: string | null
  paymentMethod: 'CASH' | 'MOBILE_MONEY' | 'BANK_TRANSFER' | 'CREDIT'
  status: 'PAID' | 'PENDING' | 'REFUNDED'
  refunds?: Array<{ amount: string; reason: string; refundedAt: string }>
  total: string
  items: SaleItem[]
  createdAt: string
}

export type PrintingJobStatus =
  | 'PENDING'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'REFUNDED'

export interface PrintingJob {
  id: string
  reference: string
  title: string
  description: string | null
  customerName: string | null
  employeeId: string
  employee?: AuthenticatedUser
  rateId: string | null
  rate?: PrintingRate | null
  pageCount: number
  copies: number
  paymentMethod: 'CASH' | 'MOBILE_MONEY' | 'BANK_TRANSFER' | 'CREDIT'
  paymentStatus: 'PAID' | 'PENDING'
  price: string
  status: PrintingJobStatus
  dueDate: string | null
  createdAt: string
}

export interface PrintingRate {
  id: string
  serviceType: string
  paperFormat: string
  colorMode: 'COLOR' | 'BW'
  pricePerPage: string
  isActive: boolean
}

export interface StockMovement {
  id: string
  productId: string
  product: Product
  type: 'SALE' | 'REFUND' | 'RECEIPT' | 'ADJUSTMENT'
  quantityChange: number
  stockBefore: number
  stockAfter: number
  unitCost: string | null
  reference: string | null
  reason: string | null
  createdById: string
  createdBy?: AuthenticatedUser
  createdAt: string
}

export type PurchaseOrderStatus =
  | 'DRAFT'
  | 'PENDING_VALIDATION'
  | 'VALIDATED'
  | 'SENT'
  | 'PARTIALLY_RECEIVED'
  | 'SUBMITTED'
  | 'CONFIRMED'
  | 'RECEIVED'
  | 'CANCELLED'

export interface PurchaseOrderItem {
  id: string
  catalogItemId: string
  productId: string
  product?: Product
  productName: string
  quantity: number
  baseQuantity: number
  unitLabel: string
  unitType: 'BASE' | 'PACK'
  unitPrice: string
  subtotal: string
}

export interface PurchaseOrder {
  id: string
  reference: string
  supplierId: string
  supplier: Supplier
  createdById: string
  createdBy?: AuthenticatedUser
  status: PurchaseOrderStatus
  expectedDeliveryDate: string | null
  total: string
  items: PurchaseOrderItem[]
  createdAt: string
  receipts?: PurchaseReceipt[]
  invoices?: SupplierInvoice[]
}

export interface PurchaseReceipt {
  id: string
  reference: string
  purchaseOrderId: string
  receivedById: string
  status: 'DRAFT' | 'VALIDATED' | 'CANCELLED'
  receivedAt: string
  deliveryNote: string | null
  observations: string | null
  excessAuthorized: boolean
  validatedAt: string | null
  createdAt: string
  items: Array<{
    id: string
    purchaseOrderItemId: string
    productName: string
    acceptedQuantity: number
    rejectedQuantity: number
    observations: string | null
  }>
}

export interface SupplierInvoice {
  id: string
  purchaseOrderId: string
  supplierId: string
  invoiceNumber: string
  total: string
  status: 'TO_VERIFY' | 'VALIDATED' | 'DISPUTED'
  invoiceDate: string | null
  dueDate: string | null
  observations: string | null
  createdAt: string
  payments: SupplierPayment[]
}

export interface SupplierPayment {
  id: string
  amount: string
  paymentMethod: string
  paidAt: string
  reference: string | null
  observations: string | null
}

export interface DashboardSummary {
  periodStart: string
  sales: { count: number; revenue: string | null }
  printing: { count: number; revenue: string | null; openCount: number }
  activeEmployees: number
  revenueByDay: Array<{ date: string; amount: string | null; salesCount: number }>
  topEmployees: Array<{
    id: string
    name: string
    salesCount: number
    salesRevenue: string | null
    printingJobs: number
  }>
  recentOperations: Array<{
    reference: string
    amount: string | null
    status: string
    timestamp: string
    employee: string
    type: string
  }>
}

export interface BusinessStatistics {
  from: string
  to: string
  sales: { count: number; revenue: string | null }
  printing: { count: number; revenue: string | null; openCount: number }
  employees: DashboardSummary['topEmployees']
  revenueByDay: DashboardSummary['revenueByDay']
}

export interface CashSession {
  id: string
  openedById: string
  openedBy?: AuthenticatedUser
  openingBalance: string
  openedAt: string
  closedById: string | null
  closedBy?: AuthenticatedUser | null
  closedAt: string | null
  expectedBalance: string | null
  countedBalance: string | null
  difference: string | null
}

export interface CashMovement {
  id: string
  sessionId: string
  type: 'SALE' | 'PRINTING' | 'REFUND' | 'SUPPLIER_PAYMENT' | 'ADJUSTMENT'
  direction: 'IN' | 'OUT'
  amount: string
  reference: string | null
  reason: string | null
  createdById: string
  createdBy?: AuthenticatedUser
  createdAt: string
}
