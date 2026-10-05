import { AccountBalance, GridViewRounded, People, PersonRounded, PointOfSale, ReceiptLong, Redeem, Settings, ShoppingCart, Work } from "@mui/icons-material";
import { PAGE_TITLE, ROUTES } from "../Constants";
import type { NavItem } from "../Types";

export const NavItems: NavItem[] = [
  { icon: <GridViewRounded />, name: PAGE_TITLE.DASHBOARD, path: ROUTES.DASHBOARD },
  { icon: <People />, name: PAGE_TITLE.USER.BASE, path: ROUTES.USERS.BASE },
  { icon: <PersonRounded />, name: PAGE_TITLE.CONTACT.BASE, path: ROUTES.CONTACT.BASE },
  {
    name: PAGE_TITLE.INVENTORY.BASE,
    icon: <Settings />,
    children: [
      { name: PAGE_TITLE.INVENTORY.PRODUCT.BASE, path: ROUTES.PRODUCT.BASE, pro: false },
      { name: PAGE_TITLE.INVENTORY.STOCK.BASE, path: ROUTES.STOCK.BASE, pro: false },
      { name: PAGE_TITLE.INVENTORY.RECIPE.BASE, path: ROUTES.RECIPE.BASE, pro: false },
      { name: PAGE_TITLE.INVENTORY.STOCK_VERIFICATION.BASE, path: ROUTES.STOCK_VERIFICATION.BASE },
      { name: PAGE_TITLE.INVENTORY.BILL_OF_LIVE_PRODUCT.BASE, path: ROUTES.BILL_OF_LIVE_PRODUCT.BASE },
      { name: PAGE_TITLE.INVENTORY.MATERIAL_CONSUMPTION.BASE, path: ROUTES.MATERIAL_CONSUMPTION.BASE },
      { name: PAGE_TITLE.INVENTORY.STOCK_TRANSFER.BASE, path: ROUTES.STOCK_TRANSFER.BASE },
    ],
  },
  {
    name: PAGE_TITLE.BANK_CASH.BASE,
    icon: <AccountBalance />,
    children: [
      { name: PAGE_TITLE.BANK.BASE, path: ROUTES.BANK.BASE },
      { name: PAGE_TITLE.BANK_TRANSACTION.BASE, path: ROUTES.BANK_TRANSACTION.BASE },
      { name: PAGE_TITLE.PAYMENT.BASE, path: ROUTES.PAYMENT.BASE },
      { name: PAGE_TITLE.RECEIPT.BASE, path: ROUTES.RECEIPT.BASE },
      { name: PAGE_TITLE.EXPENSE.BASE, path: ROUTES.EXPENSE.BASE },
      { name: PAGE_TITLE.SALARY.BASE, path: ROUTES.SALARY.BASE },
    ],
  },
  {
    name: PAGE_TITLE.POS.BASE,
    icon: <PointOfSale />,
    children: [
      { name: PAGE_TITLE.POS.NEW, path: ROUTES.POS.NEW },
      { name: PAGE_TITLE.POS.ORDER_LIST, path: ROUTES.POS.ORDER_LIST },
      { name: PAGE_TITLE.POS.KOT, path: ROUTES.POS.KOT },
      { name: PAGE_TITLE.POS.CREDIT_NOTE, path: ROUTES.POS.CREDIT_NOTE },
      { name: PAGE_TITLE.POS.SALES_REGISTER, path: ROUTES.POS.SALES_REGISTER },
      { name: PAGE_TITLE.POS.FESTIVAL_ANALYTICS, path: ROUTES.POS.FESTIVAL_ANALYTICS },
    ],
  },
  {
    name: PAGE_TITLE.CRM.BASE,
    icon: <Redeem />,
    children: [
      { name: PAGE_TITLE.CRM.COUPON.BASE, path: ROUTES.COUPON.BASE },
      { name: PAGE_TITLE.CRM.LOYALTY.BASE, path: ROUTES.LOYALTY.BASE },
      { name: PAGE_TITLE.CRM.DISCOUNT.BASE, path: ROUTES.DISCOUNT.BASE },
    ],
  },
  {
    name: PAGE_TITLE.PURCHASE.BASE,
    icon: <Work />,
    children: [
      { name: PAGE_TITLE.PURCHASE.SUPPLIER_BILL.BASE, path: ROUTES.SUPPLIER_BILL.BASE },
      { name: PAGE_TITLE.PURCHASE.PURCHASE_ORDER.BASE, path: ROUTES.PURCHASE_ORDER.BASE },
      { name: PAGE_TITLE.PURCHASE.PURCHASE_DEBIT_NOTE.BASE, path: ROUTES.PURCHASE_DEBIT_NOTE.BASE },
    ],
  },
  {
    name: PAGE_TITLE.SALES.BASE,
    icon: <ShoppingCart />,
    children: [
      { name: PAGE_TITLE.SALES.ESTIMATE.BASE, path: ROUTES.ESTIMATE.BASE },
      { name: PAGE_TITLE.SALES.SALES_ORDER.BASE, path: ROUTES.SALES_ORDER.BASE },
      { name: PAGE_TITLE.SALES.INVOICE.BASE, path: ROUTES.INVOICE.BASE },
      { name: PAGE_TITLE.SALES.DELIVERY_CHALLAN.BASE, path: ROUTES.DELIVERY_CHALLAN.BASE },
      { name: PAGE_TITLE.SALES.SALES_CREDIT_NOTE.BASE, path: ROUTES.SALES_CREDIT_NOTE.BASE },
    ],
  },
  {
    name: PAGE_TITLE.SETTINGS.BASE,
    icon: <Settings />,
    children: [
      { name: PAGE_TITLE.SETTINGS.GENERAL, path: ROUTES.SETTINGS.GENERAL, pro: false },
      { name: PAGE_TITLE.MESSENGER.BASE, path: ROUTES.MESSENGER.BASE },
      { name: PAGE_TITLE.WHATSAPP.BASE, path: ROUTES.WHATSAPP.BASE },
    ],
  },
  {
    name: PAGE_TITLE.ACCOUNTING.BASE,
    icon: <ReceiptLong />,
    children: [
      { name: PAGE_TITLE.ACCOUNTING.CREDIT_NOTE.BASE, path: ROUTES.ACCOUNTING.CREDIT_NOTE.BASE },
      { name: PAGE_TITLE.ACCOUNTING.DEBIT_NOTE.BASE, path: ROUTES.ACCOUNTING.DEBIT_NOTE.BASE },
    ],
  },
];
