import type {
  LoyaltyTransactionType,
  PaymentMethod,
  PaymentStatus,
  PromotionType,
  PurchaseApprovalStatus,
  SaleStatus,
} from "./enums";

export * from "./enums";

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface PaginationParams {
  page?: number;
  pageSize?: number;
  search?: string;
}

// ---------- Auth ----------
export interface UserDto {
  id: string;
  fullName: string;
  email: string;
  roles: string[];
  isActive: boolean;
}

export interface AuthResponse {
  token: string;
  expiresAt: string;
  user: UserDto;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface UpdateCredentialsRequest {
  currentPassword: string;
  newUsername?: string;
  newPassword?: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  role: string;
}

export interface UpdateUserRequest {
  fullName: string;
  email: string;
  password?: string;
  role: string;
}

// ---------- Category ----------
export interface CategoryDto {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  productCount: number;
  /** Phase 3 extension point: manual store-level category hotkey override */
  hotKey?: string | null;
}

export interface CreateCategoryRequest {
  name: string;
  description?: string | null;
  hotKey?: string | null;
}

export interface UpdateCategoryRequest {
  name: string;
  description?: string | null;
  isActive: boolean;
  hotKey?: string | null;
}

// ---------- Product ----------
export interface PriceTierDto {
  id: string;
  quantity: number;
  retailPrice: number;
  wholesalePrice: number | null;
  specialPrice: number | null;
}

export interface PriceTierRequest {
  quantity: number;
  retailPrice: number;
  wholesalePrice?: number | null;
  specialPrice?: number | null;
}

export interface ProductDto {
  id: string;
  sku: string;
  barcode: string | null;
  name: string;
  nameSi?: string | null;
  brand?: string | null;
  description: string | null;
  categoryId: string;
  categoryName: string;
  costPrice: number;
  retailPrice: number;
  mrp?: number | null;
  wholesalePrice: number | null;
  specialPrice: number | null;
  taxRate: number;
  unit: string;
  allowDecimalQuantity: boolean;
  stockQuantity: number;
  reorderLevel: number;
  imageUrl: string | null;
  isActive: boolean;
  isLowStock: boolean;
  priceTiers: PriceTierDto[];
  activePromotion: PromotionSummaryDto | null;
  supplierId?: string | null;
  supplierName?: string | null;
}

export interface CreateProductRequest {
  sku: string;
  barcode?: string | null;
  name: string;
  nameSi?: string | null;
  brand?: string | null;
  description?: string | null;
  categoryId: string;
  supplierId?: string | null;
  costPrice: number;
  retailPrice: number;
  mrp?: number | null;
  wholesalePrice?: number | null;
  specialPrice?: number | null;
  taxRate: number;
  unit: string;
  allowDecimalQuantity: boolean;
  initialStock: number;
  reorderLevel: number;
  imageUrl?: string | null;
  priceTiers?: PriceTierRequest[];
}

export interface UpdateProductRequest {
  sku: string;
  barcode?: string | null;
  name: string;
  nameSi?: string | null;
  brand?: string | null;
  description?: string | null;
  categoryId: string;
  supplierId?: string | null;
  costPrice: number;
  retailPrice: number;
  mrp?: number | null;
  wholesalePrice?: number | null;
  specialPrice?: number | null;
  taxRate: number;
  unit: string;
  allowDecimalQuantity: boolean;
  reorderLevel: number;
  imageUrl?: string | null;
  isActive: boolean;
  priceTiers?: PriceTierRequest[];
}

export interface ProductQueryParams extends PaginationParams {
  categoryId?: string;
  supplierId?: string;
  isActive?: boolean;
  lowStockOnly?: boolean;
}

export interface AdjustStockRequest {
  quantityChange: number;
  notes?: string | null;
}

// ---------- Customer ----------
export interface CustomerDto {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  loyaltyPoints: number;
  totalPurchases: number;
  loyaltyPointsRedeemed: number;
  loyaltyPointsEarned: number;
  loyaltyPointsExpired: number;
  milestoneTier: number;
  milestoneGiftsClaimed: number;
  isEligibleForGift: boolean;
  canRedeemPoints: boolean;
  nextMilestoneAmount: number;
  amountToNextMilestone: number;
  creditBalance: number;
  isActive: boolean;
}

export interface LoyaltyTransactionDto {
  id: string;
  type: LoyaltyTransactionType;
  points: number;
  pointsRemaining: number;
  expiresAt: string | null;
  isExpired: boolean;
  createdAt: string;
  saleId: string | null;
  saleNumber: string | null;
  notes: string | null;
}

export interface CreateCustomerRequest {
  name: string;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
}

export interface UpdateCustomerRequest extends CreateCustomerRequest {
  isActive: boolean;
}

// ---------- Supplier ----------
export interface SupplierDto {
  id: string;
  name: string;
  contactPerson: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  isActive: boolean;
}

export interface CreateSupplierRequest {
  name: string;
  contactPerson?: string | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
}

export interface UpdateSupplierRequest extends CreateSupplierRequest {
  isActive: boolean;
}

// ---------- Sales ----------
export interface CreateSaleItemRequest {
  productId: string;
  quantity: number;
  discountAmount?: number;
  /** null = auto-resolve from the product's price tiers; a value = explicit override chosen at checkout. */
  unitPrice?: number | null;
}

export interface CreateSalePaymentRequest {
  method: PaymentMethod;
  amount: number;
  referenceNumber?: string | null;
}

export interface CreateSaleRequest {
  customerId?: string | null;
  items: CreateSaleItemRequest[];
  payments: CreateSalePaymentRequest[];
  discountAmount?: number;
  loyaltyPointsRedeemed?: number;
  notes?: string | null;
  terminalId?: string | null;
}

export interface SaleItemDto {
  id: string;
  productId: string;
  productName: string;
  productNameSi?: string | null;
  quantity: number;
  unitPrice: number;
  discountAmount: number;
  taxAmount: number;
  lineTotal: number;
  promotionId: string | null;
  promotionName: string | null;
  promotionDiscountAmount: number;
  freeQuantity?: number;
  returnedQuantity?: number;
}

export interface ReturnSaleItemRequest {
  saleItemId: string;
  quantity: number;
  reason?: string;
}

export interface ReturnSaleRequest {
  items: ReturnSaleItemRequest[];
  refundPaymentMethod: PaymentMethod;
  reason?: string;
}

export interface SalePaymentDto {
  id: string;
  method: PaymentMethod;
  amount: number;
  referenceNumber: string | null;
  paymentDate: string;
}

export interface SaleDto {
  id: string;
  saleNumber: string;
  customerId: string | null;
  customerName: string | null;
  cashierId: string;
  cashierName: string;
  terminalId: string | null;
  terminalName: string | null;
  saleDate: string;
  subTotal: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  amountPaid: number;
  changeDue: number;
  loyaltyPointsRedeemed: number;
  loyaltyPointsEarned: number;
  status: SaleStatus;
  paymentStatus: PaymentStatus;
  notes: string | null;
  items: SaleItemDto[];
  payments: SalePaymentDto[];
  refundedAmount?: number;
}

export interface SaleListItemDto {
  id: string;
  saleNumber: string;
  customerName: string | null;
  cashierName: string;
  terminalId: string | null;
  terminalName: string | null;
  saleDate: string;
  totalAmount: number;
  status: SaleStatus;
  paymentStatus: PaymentStatus;
  refundedAmount?: number;
  sourceDb?: "dark" | "light";
}

export interface SaleQueryParams {
  page?: number;
  pageSize?: number;
  dateFrom?: string;
  dateTo?: string;
  customerId?: string;
  cashierId?: string;
  terminalId?: string;
  status?: SaleStatus;
  search?: string;
  sourceDb?: string;
}

// ---------- Purchases (invoices) ----------
export interface CreatePurchaseItemRequest {
  productId: string;
  quantityOrdered: number;
  freeQuantity: number;
  unitCost: number;
}

export interface CreatePurchaseRequest {
  supplierId: string;
  items: CreatePurchaseItemRequest[];
  expectedDeliveryDate?: string | null;
  notes?: string | null;
}

export interface PurchaseItemDto {
  id: string;
  productId: string;
  productName: string;
  quantityOrdered: number;
  freeQuantity: number;
  unitCost: number;
  lineTotal: number;
}

export interface PurchaseDto {
  id: string;
  purchaseNumber: string;
  supplierId: string;
  supplierName: string;
  purchaseDate: string;
  expectedDeliveryDate: string | null;
  subTotal: number;
  taxAmount: number;
  totalAmount: number;
  notes: string | null;
  createdByName: string;
  approvalStatus: PurchaseApprovalStatus;
  approvedByName: string | null;
  approvedAt: string | null;
  isAddedToStock: boolean;
  stockAddedByName: string | null;
  stockAddedAt: string | null;
  isPaid: boolean;
  paidByName: string | null;
  paidAt: string | null;
  isCancelled: boolean;
  items: PurchaseItemDto[];
}

export interface PurchaseQueryParams {
  page?: number;
  pageSize?: number;
  supplierId?: string;
  approvalStatus?: PurchaseApprovalStatus;
  isPaid?: boolean;
  isAddedToStock?: boolean;
}

// ---------- Reports ----------
export interface SalesSummaryDto {
  dateFrom?: string | null;
  dateTo?: string | null;
  totalSales: number;
  grossRevenue: number;
  totalDiscount: number;
  totalTax: number;
  netRevenue: number;
  averageSaleValue: number;
  darkSalesCount?: number | null;
  darkRevenue?: number | null;
  lightSalesCount?: number | null;
  lightRevenue?: number | null;
}

export interface DailySalesDto {
  date: string;
  salesCount: number;
  totalAmount: number;
}

export interface TopProductDto {
  productId: string;
  productName: string;
  quantitySold: number;
  revenue: number;
}

export interface LowStockReportItemDto {
  productId: string;
  sku: string;
  productName: string;
  stockQuantity: number;
  reorderLevel: number;
}

export interface InventoryValuationDto {
  totalProducts: number;
  totalUnits: number;
  totalCostValue: number;
  totalRetailValue: number;
}

export interface PaymentMethodBreakdownDto {
  method: string;
  amount: number;
  count: number;
}

export interface CashierSalesDto {
  cashierId: string;
  cashierName: string;
  cashierEmail: string | null;
  counterName: string | null;
  counterNumber: number | null;
  totalSales: number;
  totalRevenue: number;
  averageSaleValue: number;
  totalDiscount: number;
  totalTax: number;
  firstSaleTime: string | null;
  lastSaleTime: string | null;
}

export interface CounterSalesDto {
  terminalId: string | null;
  counterNumber: number | null;
  counterName: string;
  terminalCode: string | null;
  totalSales: number;
  totalRevenue: number;
  averageSaleValue: number;
  activeCashiers: string[];
}

export interface ApiErrorResponse {
  status: number;
  title: string;
  errors?: Record<string, string[]> | null;
}

// ---------- Promotions ----------
export interface PromotionSummaryDto {
  id: string;
  name: string;
  description?: string | null;
  type: PromotionType;
  buyQuantity: number | null;
  freeQuantity: number | null;
  minQuantity: number | null;
  discountPercent: number | null;
  bundleQuantity: number | null;
  bundlePrice: number | null;
}

export interface PromotionDto extends PromotionSummaryDto {
  description: string | null;
  productId: string;
  productName: string;
  isActive: boolean;
  startDate: string | null;
  endDate: string | null;
}

export interface CreatePromotionRequest {
  name: string;
  description?: string | null;
  productId: string;
  type: PromotionType;
  buyQuantity?: number | null;
  freeQuantity?: number | null;
  minQuantity?: number | null;
  discountPercent?: number | null;
  bundleQuantity?: number | null;
  bundlePrice?: number | null;
  startDate?: string | null;
  endDate?: string | null;
}

export interface UpdatePromotionRequest {
  name: string;
  description?: string | null;
  type: PromotionType;
  buyQuantity?: number | null;
  freeQuantity?: number | null;
  minQuantity?: number | null;
  discountPercent?: number | null;
  bundleQuantity?: number | null;
  bundlePrice?: number | null;
  isActive: boolean;
  startDate?: string | null;
  endDate?: string | null;
}

// ---------- Store Settings & Cashier Terminals ----------
export interface StoreSettingsDto {
  id: string;
  loyaltyPointsEnabled: boolean;
  loyaltyEarningRate: number;
  loyaltyMilestoneThreshold: number;
  loyaltyPointValue: number;
  loyaltyPointsExpiryMonths: number;
  loyaltyMilestoneGiftDescription: string;
  storeName: string;
  storeAddress: string | null;
  storePhone: string | null;
  receiptHeader: string;
  receiptFooter: string;
  defaultPaperWidth: string;
  hotkeyBindingsJson?: string | null;
  cashierSalesShiftThreshold?: number;
  cashierSalesShiftEnabled?: boolean;
}

export interface UpdateStoreSettingsRequest {
  loyaltyPointsEnabled: boolean;
  loyaltyEarningRate: number;
  loyaltyMilestoneThreshold: number;
  loyaltyPointValue: number;
  loyaltyPointsExpiryMonths: number;
  loyaltyMilestoneGiftDescription: string;
  storeName: string;
  storeAddress: string | null;
  storePhone: string | null;
  receiptHeader: string;
  receiptFooter: string;
  defaultPaperWidth: string;
  hotkeyBindingsJson?: string | null;
  cashierSalesShiftThreshold?: number;
  cashierSalesShiftEnabled?: boolean;
}

export interface TerminalDto {
  id: string;
  counterNumber: number;
  terminalCode: string;
  name: string;
  description: string | null;
  isActive: boolean;
  printerType: string;
  printerAddress: string | null;
  paperWidth: string | null; // null inherits defaultPaperWidth
  autoPrintReceipt: boolean;
  autoCutPaper: boolean;
  cashDrawerKick: boolean;
  barcodeScannerType: string;
  barcodeDelimiter: string;
  barcodeMinLength: number;
  barcodeBeepOnScan: boolean;
  createdAt: string;
  updatedAt: string | null;
}

export interface CreateTerminalRequest {
  counterNumber?: number;
  terminalCode?: string;
  name: string;
  description?: string | null;
  printerType?: string;
  printerAddress?: string | null;
  paperWidth?: string | null;
  autoPrintReceipt?: boolean;
  autoCutPaper?: boolean;
  cashDrawerKick?: boolean;
  barcodeScannerType?: string;
  barcodeDelimiter?: string;
  barcodeMinLength?: number;
  barcodeBeepOnScan?: boolean;
}

export interface UpdateTerminalRequest {
  name: string;
  description?: string | null;
  isActive: boolean;
  printerType: string;
  printerAddress?: string | null;
  paperWidth?: string | null;
  autoPrintReceipt: boolean;
  autoCutPaper: boolean;
  cashDrawerKick: boolean;
  barcodeScannerType: string;
  barcodeDelimiter: string;
  barcodeMinLength: number;
  barcodeBeepOnScan: boolean;
}

export interface SetTerminalCountRequest {
  targetCount: number;
}

export interface AuthorizeSwitchRequest {
  usernameOrEmail: string;
  password: string;
}

// ---------- Register Sessions & Counter Summary ----------
export interface RegisterSessionDto {
  id: string;
  terminalId: string;
  terminalName?: string | null;
  counterNumber?: number | null;
  terminalCode?: string | null;
  cashierId: string;
  cashierName: string;
  openedAt: string;
  closedAt?: string | null;
  status: "Open" | "Closed";
  notes?: string | null;
}

export interface OpenRegisterRequest {
  terminalId: string;
  notes?: string | null;
}

export interface CloseRegisterRequest {
  terminalId: string;
  notes?: string | null;
}

export interface PaymentMethodSummaryDto {
  methodName: string;
  methodValue: number;
  totalAmount: number;
  transactionCount: number;
}

export interface CounterDailySummaryDto {
  terminalId?: string | null;
  counterNumber?: number | null;
  counterName: string;
  terminalCode?: string | null;
  cashierName: string;
  openedAt: string;
  closedAt: string;
  totalSalesCount: number;
  subTotal: number;
  totalDiscount: number;
  totalTax: number;
  totalRevenue: number;
  paymentMethods: PaymentMethodSummaryDto[];
  promotions?: string[] | null;
}

export * from "./cheques";

