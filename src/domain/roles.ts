export type BakeraRoleId =
  | 'guest'
  | 'consumer'
  | 'home_baker'
  | 'bakery_owner'
  | 'branch_manager'
  | 'cashier'
  | 'sales_staff'
  | 'production_manager'
  | 'baker'
  | 'pastry_chef'
  | 'quality_controller'
  | 'warehouse_staff'
  | 'procurement_manager'
  | 'accountant'
  | 'supplier'
  | 'equipment_vendor'
  | 'distributor'
  | 'wholesale_buyer'
  | 'restaurant_partner'
  | 'coffee_shop_partner'
  | 'hotel_partner'
  | 'event_organizer'
  | 'instructor'
  | 'student'
  | 'delivery_partner'
  | 'franchise_owner'
  | 'enterprise_manager'
  | 'customer_support'
  | 'platform_administrator'
  | 'super_administrator';

export type Permission =
  | 'marketplace:browse'
  | 'orders:create'
  | 'orders:manage'
  | 'pos:operate'
  | 'pos:refund'
  | 'production:view'
  | 'production:schedule'
  | 'recipes:view'
  | 'recipes:edit'
  | 'inventory:view'
  | 'inventory:adjust'
  | 'procurement:manage'
  | 'quality:inspect'
  | 'quality:recall'
  | 'finance:view'
  | 'finance:export'
  | 'crm:manage'
  | 'b2b:quote'
  | 'academy:teach'
  | 'admin:platform'
  | 'admin:audit';

export interface RoleDefinition {
  id: BakeraRoleId;
  index: number;
  labelVi: string;
  labelEn: string;
  workspace: 'public' | 'account' | 'business' | 'admin';
  permissions: Permission[];
}

export const BAKERA_ROLES: RoleDefinition[] = [
  { id: 'guest', index: 1, labelVi: 'Khách vãng lai', labelEn: 'Guest', workspace: 'public', permissions: ['marketplace:browse'] },
  { id: 'consumer', index: 2, labelVi: 'Khách hàng', labelEn: 'Consumer', workspace: 'account', permissions: ['marketplace:browse', 'orders:create'] },
  { id: 'home_baker', index: 3, labelVi: 'Thợ bánh tại gia', labelEn: 'Home Baker', workspace: 'business', permissions: ['marketplace:browse', 'orders:create', 'orders:manage', 'recipes:view', 'recipes:edit', 'inventory:view', 'inventory:adjust'] },
  { id: 'bakery_owner', index: 4, labelVi: 'Chủ tiệm bánh', labelEn: 'Bakery Owner', workspace: 'business', permissions: ['marketplace:browse', 'orders:create', 'orders:manage', 'pos:operate', 'pos:refund', 'production:view', 'production:schedule', 'recipes:view', 'recipes:edit', 'inventory:view', 'inventory:adjust', 'procurement:manage', 'quality:inspect', 'quality:recall', 'finance:view', 'finance:export', 'crm:manage', 'b2b:quote'] },
  { id: 'branch_manager', index: 5, labelVi: 'Quản lý chi nhánh', labelEn: 'Branch Manager', workspace: 'business', permissions: ['marketplace:browse', 'orders:manage', 'pos:operate', 'pos:refund', 'production:view', 'inventory:view', 'inventory:adjust', 'quality:inspect', 'finance:view', 'crm:manage'] },
  { id: 'cashier', index: 6, labelVi: 'Thu ngân POS', labelEn: 'Cashier', workspace: 'business', permissions: ['pos:operate', 'orders:create'] },
  { id: 'sales_staff', index: 7, labelVi: 'Nhân viên bán hàng', labelEn: 'Sales Staff', workspace: 'business', permissions: ['marketplace:browse', 'orders:create', 'orders:manage', 'crm:manage', 'b2b:quote'] },
  { id: 'production_manager', index: 8, labelVi: 'Quản lý sản xuất', labelEn: 'Production Manager', workspace: 'business', permissions: ['production:view', 'production:schedule', 'recipes:view', 'recipes:edit', 'inventory:view', 'quality:inspect'] },
  { id: 'baker', index: 9, labelVi: 'Thợ làm bánh mì', labelEn: 'Baker', workspace: 'business', permissions: ['production:view', 'recipes:view', 'inventory:view'] },
  { id: 'pastry_chef', index: 10, labelVi: 'Bếp trưởng bánh ngọt', labelEn: 'Pastry Chef', workspace: 'business', permissions: ['production:view', 'production:schedule', 'recipes:view', 'recipes:edit', 'quality:inspect'] },
  { id: 'quality_controller', index: 11, labelVi: 'Kiểm soát chất lượng (QC)', labelEn: 'Quality Controller', workspace: 'business', permissions: ['production:view', 'inventory:view', 'quality:inspect', 'quality:recall'] },
  { id: 'warehouse_staff', index: 12, labelVi: 'Nhân viên kho', labelEn: 'Warehouse Staff', workspace: 'business', permissions: ['inventory:view', 'inventory:adjust'] },
  { id: 'procurement_manager', index: 13, labelVi: 'Quản lý thu mua', labelEn: 'Procurement Manager', workspace: 'business', permissions: ['inventory:view', 'procurement:manage', 'b2b:quote'] },
  { id: 'accountant', index: 14, labelVi: 'Kế toán', labelEn: 'Accountant', workspace: 'business', permissions: ['finance:view', 'finance:export', 'orders:manage'] },
  { id: 'supplier', index: 15, labelVi: 'Nhà cung cấp nguyên liệu', labelEn: 'Supplier', workspace: 'business', permissions: ['marketplace:browse', 'b2b:quote', 'orders:manage', 'inventory:view', 'inventory:adjust'] },
  { id: 'equipment_vendor', index: 16, labelVi: 'Nhà cung cấp máy móc', labelEn: 'Equipment Vendor', workspace: 'business', permissions: ['marketplace:browse', 'b2b:quote', 'orders:manage'] },
  { id: 'distributor', index: 17, labelVi: 'Nhà phân phối', labelEn: 'Distributor', workspace: 'business', permissions: ['marketplace:browse', 'b2b:quote', 'orders:manage', 'inventory:view'] },
  { id: 'wholesale_buyer', index: 18, labelVi: 'Khách mua sỉ B2B', labelEn: 'Wholesale Buyer', workspace: 'account', permissions: ['marketplace:browse', 'orders:create', 'b2b:quote'] },
  { id: 'restaurant_partner', index: 19, labelVi: 'Đối tác nhà hàng', labelEn: 'Restaurant Partner', workspace: 'account', permissions: ['marketplace:browse', 'orders:create', 'b2b:quote'] },
  { id: 'coffee_shop_partner', index: 20, labelVi: 'Đối tác quán cà phê', labelEn: 'Coffee Shop Partner', workspace: 'account', permissions: ['marketplace:browse', 'orders:create', 'b2b:quote'] },
  { id: 'hotel_partner', index: 21, labelVi: 'Đối tác khách sạn', labelEn: 'Hotel Partner', workspace: 'account', permissions: ['marketplace:browse', 'orders:create', 'b2b:quote'] },
  { id: 'event_organizer', index: 22, labelVi: 'Đơn vị tổ chức sự kiện', labelEn: 'Event Organizer', workspace: 'account', permissions: ['marketplace:browse', 'orders:create', 'b2b:quote'] },
  { id: 'instructor', index: 23, labelVi: 'Giảng viên Academy', labelEn: 'Instructor', workspace: 'business', permissions: ['marketplace:browse', 'academy:teach', 'recipes:view', 'recipes:edit'] },
  { id: 'student', index: 24, labelVi: 'Học viên', labelEn: 'Student', workspace: 'account', permissions: ['marketplace:browse', 'orders:create'] },
  { id: 'delivery_partner', index: 25, labelVi: 'Đối tác giao hàng', labelEn: 'Delivery Partner', workspace: 'business', permissions: ['orders:manage'] },
  { id: 'franchise_owner', index: 26, labelVi: 'Chủ nhượng quyền', labelEn: 'Franchise Owner', workspace: 'business', permissions: ['orders:manage', 'pos:operate', 'production:view', 'inventory:view', 'finance:view', 'quality:inspect'] },
  { id: 'enterprise_manager', index: 27, labelVi: 'Giám đốc chuỗi / Doanh nghiệp', labelEn: 'Enterprise Manager', workspace: 'business', permissions: ['marketplace:browse', 'orders:manage', 'pos:operate', 'pos:refund', 'production:view', 'production:schedule', 'recipes:view', 'recipes:edit', 'inventory:view', 'inventory:adjust', 'procurement:manage', 'quality:inspect', 'quality:recall', 'finance:view', 'finance:export', 'crm:manage', 'b2b:quote'] },
  { id: 'customer_support', index: 28, labelVi: 'Chăm sóc khách hàng', labelEn: 'Customer Support', workspace: 'admin', permissions: ['orders:manage', 'crm:manage'] },
  { id: 'platform_administrator', index: 29, labelVi: 'Quản trị nền tảng', labelEn: 'Platform Administrator', workspace: 'admin', permissions: ['marketplace:browse', 'orders:manage', 'quality:recall', 'finance:view', 'admin:platform', 'admin:audit'] },
  { id: 'super_administrator', index: 30, labelVi: 'Siêu quản trị viên', labelEn: 'Super Administrator', workspace: 'admin', permissions: ['marketplace:browse', 'orders:create', 'orders:manage', 'pos:operate', 'pos:refund', 'production:view', 'production:schedule', 'recipes:view', 'recipes:edit', 'inventory:view', 'inventory:adjust', 'procurement:manage', 'quality:inspect', 'quality:recall', 'finance:view', 'finance:export', 'crm:manage', 'b2b:quote', 'academy:teach', 'admin:platform', 'admin:audit'] },
];

export const ROLE_MAP: Record<BakeraRoleId, RoleDefinition> = Object.fromEntries(
  BAKERA_ROLES.map((r) => [r.id, r]),
) as Record<BakeraRoleId, RoleDefinition>;

export function hasPermission(roleId: string | undefined, permission: Permission): boolean {
  if (!roleId) return false;
  const def = ROLE_MAP[roleId as BakeraRoleId];
  if (!def) return false;
  return def.permissions.includes(permission);
}
