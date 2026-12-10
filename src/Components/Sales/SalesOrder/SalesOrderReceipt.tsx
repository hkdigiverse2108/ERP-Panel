import { Divider } from "@mui/material";
import { forwardRef } from "react";
import { useAppSelector } from "../../../Store/hooks";
import type { SalesOrderBase } from "../../../Types";
import { FormatDate, FormatPayment } from "../../../Utils";

const SalesOrderReceipt = forwardRef<HTMLDivElement, { order: SalesOrderBase }>(({ order }, ref) => {
  const { company } = useAppSelector((state) => state.company);
  if (!order) return null;

  const getCompanyAddress = () => {
    const addr = company?.address;
    if (!addr) return null;
    const parts = [addr.address, addr.city?.name, addr.state?.name, addr.country?.name].filter(Boolean);
    let addressStr = parts.join(", ");
    if (addr.pinCode) addressStr += ` - ${addr.pinCode}`;
    return addressStr;
  };

  const customerName =
    order?.customerId?.companyName ||
    [order?.customerId?.firstName, order?.customerId?.lastName].filter(Boolean).join(" ") ||
    "Walk in Customer";

  const customerPhone = order?.customerId?.phoneNo?.phoneNo
    ? `${order.customerId.phoneNo.countryCode || ""}-${order.customerId.phoneNo.phoneNo}`
    : "-";

  const netAmount = Number(order?.transactionSummary?.netAmount || 0);
  const advancePaid = Number(order?.paidAmount ?? order?.advanceAmount ?? 0);
  const balanceAmount = Math.max(0, Number(order?.balanceAmount ?? netAmount - advancePaid));

  return (
    <div ref={ref} id="sales-order-slip-print" className="mx-auto w-[80mm] max-w-[80mm] bg-white text-black p-2 font-mono text-[11px] leading-tight font-medium">
      <style>{`
        @page {
          size: 80mm auto;
          margin: 0;
        }
        @media print {
          * {
            color: #000000 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          body {
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            color: #000000 !important;
          }
          #sales-order-slip-print {
            width: 80mm !important;
            max-width: 80mm !important;
            padding: 4px !important;
            margin: 0 auto !important;
            color: #000000 !important;
            font-weight: 600 !important;
          }
          #sales-order-slip-print * {
            color: #000000 !important;
            border-color: #000000 !important;
          }
        }
      `}</style>

      {/* Header */}
      <div className="text-center mb-3">
        <h2 className="text-lg font-bold capitalize">{company?.name}</h2>
        <div className="text-[10px] mt-1">
          {getCompanyAddress() && <div>{getCompanyAddress()}</div>}
          {company?.phoneNo?.phoneNo && (
            <div>
              Ph: {company.phoneNo.countryCode}-{company.phoneNo.phoneNo}
            </div>
          )}
          {company?.gstIn && <div>GSTIN: {company.gstIn}</div>}
        </div>
        <h3 className="mt-2 font-bold text-xs uppercase border-y border-dashed border-black py-1">Sales Order Slip</h3>
      </div>

      {/* Order & Customer Meta */}
      <div className="flex flex-col gap-0.5 mb-2 text-[10px]">
        <div className="flex justify-between">
          <span className="font-bold">Order No.:</span>
          <span>{order.salesOrderNo}</span>
        </div>
        <div className="flex justify-between">
          <span className="font-bold">Order Date:</span>
          <span>{FormatDate(order.date)}</span>
        </div>
        {order.dueDate && (
          <div className="flex justify-between">
            <span className="font-bold">Due Date:</span>
            <span>{FormatDate(order.dueDate)}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span className="font-bold">Customer:</span>
          <span>{customerName}</span>
        </div>
        <div className="flex justify-between">
          <span className="font-bold">Mob No.:</span>
          <span>{customerPhone}</span>
        </div>
      </div>

      <Divider sx={{ borderStyle: "dashed", borderColor: "black", my: 1 }} />

      {/* Items Table */}
      <table className="w-full text-[10px] border-collapse">
        <thead>
          <tr className="border-b border-dashed border-black">
            <th className="text-left py-1">Item</th>
            <th className="text-center py-1">Qty</th>
            <th className="text-right py-1">Rate</th>
            <th className="text-right py-1">Total</th>
          </tr>
        </thead>
        <tbody>
          {order?.items?.map((item: any, idx: number) => {
            const name = item?.productId?.name || "Item";
            const qty = Number(item?.qty || 0);
            const price = Number(item?.price || 0);
            const total = Number(item?.totalAmount || qty * price);
            return (
              <tr key={idx} className="border-b border-dotted border-gray-400">
                <td className="py-1 pr-1">{name}</td>
                <td className="text-center py-1">{qty}</td>
                <td className="text-right py-1">{price.toFixed(2)}</td>
                <td className="text-right py-1">{total.toFixed(2)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <Divider sx={{ borderStyle: "dashed", borderColor: "black", my: 1 }} />

      {/* Summary */}
      <div className="flex flex-col gap-0.5 text-[10px]">
        <div className="flex justify-between">
          <span>Gross Amount:</span>
          <span>₹{Number(order?.transactionSummary?.grossAmount || 0).toFixed(2)}</span>
        </div>
        {Number(order?.transactionSummary?.discountAmount || 0) > 0 && (
          <div className="flex justify-between">
            <span>Discount:</span>
            <span>-₹{Number(order?.transactionSummary?.discountAmount || 0).toFixed(2)}</span>
          </div>
        )}
        {Number(order?.transactionSummary?.taxAmount || 0) > 0 && (
          <div className="flex justify-between">
            <span>Tax:</span>
            <span>₹{Number(order?.transactionSummary?.taxAmount || 0).toFixed(2)}</span>
          </div>
        )}
        {Number(order?.transactionSummary?.roundOff || 0) !== 0 && (
          <div className="flex justify-between">
            <span>Round Off:</span>
            <span>₹{Number(order?.transactionSummary?.roundOff || 0).toFixed(2)}</span>
          </div>
        )}
        <div className="flex justify-between font-bold text-xs border-t border-dashed border-black pt-1 mt-1">
          <span>Net Total:</span>
          <span>₹{netAmount.toFixed(2)}</span>
        </div>
      </div>

      <Divider sx={{ borderStyle: "dashed", borderColor: "black", my: 1 }} />

      {/* Advance / Payment Details */}
      <div className="flex flex-col gap-0.5 text-[10px]">
        <div className="flex justify-between">
          <span className="font-bold">Advance / Paid{advancePaid > 0 && order?.paymentMode ? ` (${FormatPayment(order.paymentMode)})` : ""}:</span>
          <span className="font-bold">₹{advancePaid.toFixed(2)}</span>
        </div>
        <div className="flex justify-between font-bold text-xs">
          <span>Balance Due:</span>
          <span>₹{balanceAmount.toFixed(2)}</span>
        </div>
        <div className="flex justify-between">
          <span>Payment Status:</span>
          <span className="uppercase font-bold">{order?.paymentStatus || (advancePaid <= 0 ? "UNPAID" : balanceAmount <= 0 ? "PAID" : "PARTIAL")}</span>
        </div>
      </div>

      {order?.notes && (
        <>
          <Divider sx={{ borderStyle: "dashed", borderColor: "black", my: 1 }} />
          <div className="text-[9px]">
            <span className="font-bold">Notes: </span>
            {order.notes}
          </div>
        </>
      )}

      <div className="text-center mt-3 text-[10px] border-t border-dashed border-black pt-2">
        Thank you for your order!
      </div>
    </div>
  );
});

export default SalesOrderReceipt;
