export const KEYS = {
  AUTH: {
    SIGNIN: "admin-signin",
    CHANGE_PASSWORD: "change-password",
    FORGOT_PASSWORD: "forgot-password",
    VERIFY_OTP: "verify-otp",
    RESEND_OTP: "resend-otp",
    UPDATE_PASSWORD: "update-password",
  },

  DASHBOARD: {
    BASE: "dashboard",
    SALES_AND_PURCHASE_GRAPH: "dashboard-sales-and-purchase-graph",
    TRANSACTION_GRAPH: "dashboard-transaction-graph",
    BEST_SELLING_PRODUCTS: "dashboard-best-selling-products",
    LEAST_SELLING_PRODUCTS: "dashboard-least-selling-products",
    TOP_EXPENSES: "dashboard-top-expenses",
    TOP_COUPONS: "dashboard-top-coupons",
    RECEIVABLE: "dashboard-receivable",
    PAYABLE: "dashboard-payable",
    TOP_CUSTOMERS: "dashboard-top-customers",
    CATEGORY_WISE_CUSTOMERS_COUNT: "dashboard-category-wise-customers-count",
    CATEGORY_SALES: "dashboard-category-sales",
    LOGIN_LOG: "dashboard-login-log",
    TRANSACTION: "dashboard-transactions",
  },

  UPLOAD: {
    ALL_IMAGE: "upload-image",
    ALL_PDF: "upload-pdf",
    ADD: "upload",
    DELETE: "upload-delete",
  },

  USER: {
    BASE: "user",
    EDIT: "user-edit",
    DROPDOWN: "user-dropdown",
  },

  COMPANY: {
    BASE: "company",
    EDIT: "company-edit",
  },

  USERS: {
    BASE: "user",
    ADD: "user-add",
    EDIT: "user-edit",
    DELETE: "user-delete",
  },

  CONTACT: {
    BASE: "contact",
    ADD: "contact-add",
    EDIT: "contact-edit",
    DELETE: "contact-delete",
    BULK_ADD: "contact-bulk-add",
  },

  BRANCH: {
    BASE: "branch",
    ADD: "branch-add",
    EDIT: "branch-edit",
    DELETE: "branch-delete",
  },

  BRAND: {
    BASE: "brand",
    ADD: "brand-add",
    EDIT: "brand-edit",
    DELETE: "brand-delete",
  },

  CATEGORY: {
    BASE: "category",
    ADD: "category-add",
    EDIT: "category-edit",
    DELETE: "category-delete",
  },

  TAX: {
    BASE: "tax",
    ADD: "tax-add",
    EDIT: "tax-edit",
    DELETE: "tax-delete",
  },
  UOM: {
    BASE: "/uom",
    ALL: "/uom/all",
  },
  ROLES: {
    BASE: "role",
    ADD: "role-add",
    EDIT: "role-edit",
    DELETE: "role-delete",
  },
  PREFIX: {
    BASE: "prefix",
    ADD: "prefix-add",
    EDIT: "prefix-edit",
    DELETE: "prefix-delete",
  },
  PAYMENT_TERM: {
    BASE: "payment-term",
    ADD: "payment-term-add",
    EDIT: "payment-term-edit",
    DELETE: "payment-term-delete",
  },
  CONSUMPTION_TYPE: {
    BASE: "consumption-type",
    ADD: "consumption-type-add",
    EDIT: "consumption-type-edit",
    DELETE: "consumption-type-delete",
  },

  ANNOUNCEMENT: {
    BASE: "announcement",
  },

  PRODUCT: {
    BASE: "product",
    ADD: "product-add",
    EDIT: "product-edit",
    DELETE: "product-delete",
    DETECT: "product-detect",
    BULK_ADD: "product-bulk-add",
  },
  STOCK: {
    BASE: "stock",
    ADD: "stock-add",
    BULK_ADJUSTMENT: "stock-bulk-adjustment",
  },
  STOCK_VERIFICATION: {
    BASE: "stock-verification",
    ADD: "stock-verification-add",
    EDIT: "stock-verification-edit",
    DELETE: "stock-verification-delete",
  },
  MATERIAL_CONSUMPTION: {
    BASE: "material-consumption",
    ADD: "material-consumption-add",
    EDIT: "material-consumption-edit",
    DELETE: "material-consumption-delete",
  },

  CALL_REQUEST: {
    ADD: "call-request",
  },
  BANK: {
    BASE: "bank",
    ADD: "bank-add",
    EDIT: "bank-edit",
    DELETE: "bank-delete",
  },
  PAYMENT: {
    BASE: ["payment"],
    ADD: ["payment", "add"],
    EDIT: ["payment", "edit"],
    DELETE: ["payment", "delete"],
  },
  RECIPE: {
    BASE: "recipe",
    ADD: "recipe-add",
    EDIT: "recipe-edit",
    DELETE: "recipe-delete",
  },
  LOCATION: {
    BASE: "location",
    ADD: "location-add",
    EDIT: "location-edit",
    DELETE: "location-delete",
  },

  BILL_OF_LIVE_PRODUCT: {
    BASE: "bill-of-live-product",
    ADD: "bill-of-live-product-add",
    EDIT: "bill-of-live-product-edit",
    DELETE: "bill-of-live-product-delete",
  },

  PERMISSION: {
    BASE: "permission",
    EDIT: "permission-edit",
    DETAILS: "permission-details",
  },
  SUPPLIER_BILL: {
    BASE: "supplier-bill",
    ADD: "supplier-bill-add",
    EDIT: "supplier-bill-edit",
    DELETE: "supplier-bill-delete",
    DROPDOWN: "supplier-bill-dropdown",
  },
  POS: {
    BASE: "pos",
    HOLD_ORDER: "pos-order-hold",
    CUSTOMER_DETAIL: "pos-order-customer-detail",
    ADD: "pos-add",
    EDIT: "pos-edit",
    DELETE: "pos-delete",
  },
  POS_ORDER: {
    BASE: "pos-order",
    DROPDOWN: "pos-order-dropdown",
    BY_ID: "pos-order-by-id",
    ADD: "pos-order-add",
    EDIT: "pos-order-edit",
    DELETE: "pos-order-delete",
    KOT_ORDERS: "pos-order-kot-orders",
    FESTIVAL_TAGS: "pos-order-festival-tags",
    FESTIVAL_EVENTS: "pos-order-festival-events",
    FESTIVAL_ANALYTICS: "pos-order-festival-analytics",
  },
  POS_PAYMENT: {
    BASE: "pos-payment",
    ADD: "pos-payment-add",
    EDIT: "pos-payment-edit",
    DELETE: "pos-payment-delete",
    PENDING_PAYMENT_DROPDOWN: "pos-payment-pending-dropdown",
    PENDING_CREDIT_DROPDOWN: "pos-credit-pending-dropdown",
  },
  POS_CASH_REGISTER: {
    BASE: "pos-cash-register",
    DETAILS: "pos-cash-register-details",
    ADD: "pos-cash-register-add",
    EDIT: "pos-cash-register-edit",
    DELETE: "pos-cash-register-delete",
  },
  ADDITIONAL_CHARGES: {
    BASE: "additional-charge",
    ADD: "additional-charge-add",
    EDIT: "additional-charge-edit",
    DELETE: "additional-charge-delete",
  },
  TERMS_CONDITION: {
    BASE: "terms-condition",
    ADD: "terms-condition-add",
    EDIT: "terms-condition-edit",
    DELETE: "terms-condition-delete",
  },
  PURCHASE_ORDER: {
    BASE: "purchase-order",
    ADD: "purchase-order-add",
    EDIT: "purchase-order-edit",
    DELETE: "purchase-order-delete",
  },
  COUPON: {
    BASE: "coupon",
    ADD: "coupon-add",
    VERIFY: "coupon-verify",
    EDIT: "coupon-edit",
    DELETE: "coupon-delete",
  },
  LOYALTY: {
    BASE: "loyalty",
    ADD: "loyalty-add",
    EDIT: "loyalty-edit",
    REDEEM: "loyalty-redeem",
    DELETE: "loyalty-delete",
    POINTS: "loyalty-points",
    POINTS_ADD: "loyalty-points-add",
  },
  DISCOUNT: {
    BASE: "discount",
    DROPDOWN: "discount-dropdown",
    ADD: "discount-add",
    EDIT: "discount-edit",
    DELETE: "discount-delete",
    VERIFY: "discount-verify",
  },
  CASH_CONTROL: {
    BASE: "cash-control",
    ADD: "cash-control-add",
    EDIT: "cash-control-edit",
    DELETE: "cash-control-delete",
  },
  ADMIN_SETTING: {
    ALL: "settings-all",
    UPDATE: "settings-update",
  },
  POS_CREDIT_NOTE: {
    BASE: "pos-credit-note",
    ADD: "pos-credit-note-add",
    DROPDOWN: "pos-credit-note-dropdown",
    EDIT: "pos-credit-note-edit",
    DELETE: "pos-credit-note-delete",
    REFUND: "pos-credit-note-refund",
    REDEEM: "pos-credit-note-redeem",
  },
  CREDIT_NOTE: {
    BASE: "credit-note",
    ADD: "credit-note-add",
    EDIT: "credit-note-edit",
    DELETE: "credit-note-delete",
  },
  DEBIT_NOTE: {
    BASE: "debit-note",
    ADD: "debit-note-add",
    EDIT: "debit-note-edit",
    DELETE: "debit-note-delete",
  },
  RETURN_POS_ORDER: {
    BASE: "return-pos-order",
    ADD: "return-pos-order-add",
    EDIT: "return-pos-order-edit",
    DELETE: "return-pos-order-delete",
  },
  PURCHASE_DEBIT_NOTE: {
    BASE: "purchase-debit-note",
    ADD: "purchase-debit-note-add",
    EDIT: "purchase-debit-note-edit",
    DELETE: "purchase-debit-note-delete",
    DROPDOWN: "purchase-debit-note-dropdown",
  },
  EXPENSE: {
    BASE: "expense",
    ADD: "expense-add",
    EDIT: "expense-edit",
    DELETE: "expense-delete",
  },

  //*************** Estimate **************** */
  ESTIMATE: {
    BASE: "estimate",
    ADD: "estimate-add",
    EDIT: "estimate-edit",
    DELETE: "estimate-delete",
    DROPDOWN: "estimate-dropdown",
  },

  //*************** Sales Order **************** */
  SALES_ORDER: {
    BASE: "sales-order",
    ADD: "sales-order-add",
    EDIT: "sales-order-edit",
    DELETE: "sales-order-delete",
    DROPDOWN: "sales-order-dropdown",
  },

  //*************** Invoice **************** */
  INVOICE: {
    BASE: "invoice",
    ADD: "invoice-add",
    EDIT: "invoice-edit",
    DELETE: "invoice-delete",
    DROPDOWN: "invoice-dropdown",
  },
  //*************** Delivery Challan **************** */
  DELIVERY_CHALLAN: {
    BASE: "delivery-challan",
    ADD: "delivery-challan-add",
    EDIT: "delivery-challan-edit",
    DELETE: "delivery-challan-delete",
    DROPDOWN: "delivery-challan-dropdown",
  },
  SALES_CREDIT_NOTE: {
    BASE: "sales-credit-note",
    ADD: "sales-credit-note-add",
    EDIT: "sales-credit-note-edit",
    DELETE: "sales-credit-note-delete",
    DROPDOWN: "sales-credit-note-dropdown",
  },
  SALARY: {
    BASE: "salary",
    ADD: "salary-add",
    EDIT: "salary-edit",
    DELETE: "salary-delete",
  },
  BANK_TRANSACTION: {
    BASE: "bank-transaction",
    ADD: "bank-transaction-add",
    EDIT: "bank-transaction-edit",
    DELETE: "bank-transaction-delete",
  },
  STOCK_TRANSFER: {
    BASE: "stock-transfer",
    ALL: "stock-transfer-all",
    REQUEST: "stock-transfer-request",
    EDIT: "stock-transfer-edit",
    DELETE: "stock-transfer-delete",
    APPROVE: "stock-transfer-approve",
    REJECT: "stock-transfer-reject",
    CONFIRM_RECEIPT: "stock-transfer-confirm-receipt",
    DISPATCH: "stock-transfer-dispatch",
  },
  NOTIFICATION: {
    BASE: "notification",
    ALL: "notification-all",
    READ: "notification-read",
    READ_ALL: "notification-read-all",
    DELETE: "notification-delete",
  },
  REPORT_FORMAT: {
    BASE: "report-format",
    ADD: "report-format-add",
    EDIT: "report-format-edit",
    DELETE: "report-format-delete",
  },
  MESSENGER: {
    CONFIG: "messenger-config",
    TEMPLATE: "messenger-template",
    LOG: "messenger-log",
  },
  META_WHATSAPP: {
    BASE: "meta-whatsapp",
    ACCOUNT: "meta-whatsapp-account",
    TEMPLATE: "meta-whatsapp-template",
    LOGS: "meta-whatsapp-logs",
    TEMPLATE_DELETE: "meta-whatsapp-template-delete",
    SEND_POS_BILL: "meta-whatsapp-send-pos-bill",
    SEND_CONTACTS: "meta-whatsapp-send-contacts",
  },
};
