import { Divider } from "@mui/material";
import React, { forwardRef } from "react";
import { useAppSelector } from "../../../Store/hooks";
import type { PosOrderBase } from "../../../Types";
import { FormatDate, FormatDateTime, FormatPayment } from "../../../Utils";
import { POS_ORDER_STATUS, REDEEM_CREDIT_TYPE_ENUM, RETURN_POS_ORDER_TYPE } from "../../../Data";

const BillReceipt = forwardRef<HTMLDivElement, { bill: PosOrderBase }>(({ bill }, ref) => {
  const { company } = useAppSelector((state) => state.company);
  if (!bill) return null;

  // const totalQty = bill?.items?.reduce((acc, item) => acc + (item?.qty || 0), 0) || 0;

  // const totalDiscount = bill?.items?.reduce((acc, item) => acc + ((item?.discountAmount || 0) + (item?.additionalDiscountAmount || 0)), 0) || 0;

  const getTaxPercent = (item: PosOrderBase["items"][number]) => {
    return item?.productId?.salesTaxId?.percentage || 0;
  };

  const getCompanyAddress = () => {
    const addr = company?.address;
    if (!addr) return null;

    const parts = [addr.address, addr.city?.name, addr.state?.name, addr.country?.name].filter(Boolean);

    let addressStr = parts.join(", ");
    if (addr.pinCode) {
      addressStr += ` - ${addr.pinCode}`;
    }

    return addressStr;
  };

  return (
    <div ref={ref} id="last-bill-print" className="mx-auto w-[80mm] max-w-[80mm] bg-white text-black p-2 font-mono text-[11px] leading-tight font-medium">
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
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          #last-bill-print {
            width: 80mm !important;
            max-width: 80mm !important;
            padding: 4px !important;
            margin: 0 auto !important;
            color: #000000 !important;
            font-weight: 600 !important;
            -webkit-font-smoothing: antialiased !important;
            text-rendering: geometricPrecision !important;
          }
          #last-bill-print * {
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

          {company?.phoneNo && (
            <div>
              Ph: {company.phoneNo.countryCode}-{company.phoneNo.phoneNo}
            </div>
          )}
        </div>

        <h3 className="mt-2 font-bold text-xs">{[RETURN_POS_ORDER_TYPE.REFUND, RETURN_POS_ORDER_TYPE.SALES_RETURN, POS_ORDER_STATUS.RETURNED, POS_ORDER_STATUS.PARTIALLY_RETURNED].includes(bill?.status) ? "Return Invoice" : [POS_ORDER_STATUS.HOLD].includes(bill?.status) ? "Hold BIll" : "Tax Invoice"}</h3>
      </div>

      {/* Order Token Highlight */}
      {bill?.tokenNumber ? (
        <div className="my-1.5 py-1 px-2 border-2 border-dashed border-black text-center">
          <div className="text-[9px] font-bold uppercase tracking-wider">Order Token No.</div>
          <div className="text-xl font-black">#{bill.tokenNumber}</div>
        </div>
      ) : null}

      {/* Customer Meta */}
      <div className="flex flex-col gap-0.5 mb-2 text-[10px]">
        <div className="flex gap-2">
          <span className="font-bold">Name:</span>
          <span>{bill?.customerId?.firstName ? `${bill.customerId.firstName} ${bill.customerId.lastName || ""}` : "Walk in Customer"}</span>
        </div>

        <div className="flex gap-2">
          <span className="font-bold">Mob No.:</span>
          <span>
            {bill?.customerId?.phoneNo?.countryCode}-{bill?.customerId?.phoneNo?.phoneNo || "-"}
          </span>
        </div>

        <div className="flex gap-2">
          <span className="font-bold">Date:</span>
          <span>{FormatDate(bill.createdAt)}</span>
        </div>

        <div className="flex gap-2">
          <span className="font-bold">Invoice No.:</span>
          <span>{bill.orderNo}</span>
        </div>
      </div>

      {/* Product Table */}
      <table className="w-full text-[10px] border-t border-dashed border-black mb-2">
        <thead>
          <tr className="border-b border-dashed border-black">
            <th className="text-left py-0.5 w-[5%]">#</th>
            <th className="text-left py-0.5 w-[35%]">Item</th>
            <th className="text-center py-0.5 w-[12%]">Qty</th>
            <th className="text-center py-0.5 w-[15%]">MRP</th>
            <th className="text-center py-0.5 w-[13%]">GST</th>
            <th className="text-right py-0.5 w-[20%]">Net Amt.</th>
          </tr>
        </thead>

        <tbody>
          {bill?.items?.map((item, index) => {
            const taxPercent = getTaxPercent(item);
            const discAmt = (item.discountAmount || 0) + (item.additionalDiscountAmount || 0);

            // const totalDiscAmt = (item.qty || 0) * (item.discountAmount || 0);
            const net = ((item.mrp || 0) - discAmt) * (item.qty || 0);
            const taxAmount = item.productId?.isSalesTaxIncluding ? 0 : (net * taxPercent) / 100;
            return (
              <React.Fragment key={index}>
                <tr className="align-top">
                  <td className="py-0.5">{index + 1}</td>

                  <td className="py-0.5">
                    <div className="font-bold">{item.productId?.name}</div>

                    {item.productId?.variant && <div className="text-[9px]">{item.productId.variant}</div>}
                  </td>

                  <td className="text-center py-0.5">{Number(item.qty || 0)}</td>

                  <td className="text-center py-0.5">{Number(item.mrp || 0)}</td>
                  <td className="text-center py-0.5">{Number(taxAmount.toFixed(2))}</td>

                  <td className="text-right py-0.5">{Number(item.netAmount || 0)}</td>
                </tr>

                <tr>
                  <td colSpan={6} className="pl-2 text-[9px] italic font-semibold pb-0.5">
                    GST {taxPercent}%{/* {taxAmount > 0 ? Number(taxAmount.toFixed(2)) : ""}  */}
                    {discAmt > 0 && `||  Discount: ${Number(discAmt.toFixed(2))}`}
                  </td>
                </tr>
              </React.Fragment>
            );
          })}
        </tbody>
      </table>

      {/* Totals */}
      <div className="border-t border-dashed border-black pt-1 mb-2 text-[10px]">
        {bill.additionalCharges?.length > 0 && (
          <div className="flex justify-end">
            <span className="text-right mr-2 capitalize">Additional Charge</span>:<span className="w-16 text-right">{Number(bill.additionalCharges?.reduce((acc, charge) => acc + (charge.totalAmount || 0), 0)?.toFixed(2) || 0)}</span>
          </div>
        )}

        {bill.totalDiscount > 0 && (
          <div className="flex justify-end">
            <span className="text-right mr-2 capitalize">Discount</span>:<span className="w-16 text-right">{Number(bill.totalDiscount?.toFixed(2) || 0)}</span>
          </div>
        )}

        {bill.redeemCreditAmount > 0 && (
          <div className="flex justify-end">
            <span className="text-right mr-2 capitalize">{bill.redeemCreditType === REDEEM_CREDIT_TYPE_ENUM?.CREDIT_NOTE ? "Credit Discount" : "Advance Payment"}</span>:<span className="w-16 text-right">{Number(bill.redeemCreditAmount?.toFixed(2) || 0)}</span>
          </div>
        )}

        {bill.flatDiscountAmount > 0 && (
          <div className="flex justify-end">
            <span className="text-right mr-2 capitalize">Flat Discount</span>:<span className="w-16 text-right">{Number(bill.flatDiscountAmount?.toFixed(2) || 0)}</span>
          </div>
        )}
        {bill.roundOff > 0 && (
          <div className="flex justify-end">
            <span className="text-right mr-2 capitalize">Round Off</span>:<span className="w-16 text-right">{Number(bill.roundOff?.toFixed(2) || 0)}</span>
          </div>
        )}

        {bill.multiplePayments?.map((payment, index) => (
          <div className="flex justify-end" key={index}>
            <span className="text-right mr-2 capitalize">{FormatPayment(payment.method)}</span>:<span className="w-16 text-right">{Number(payment.amount?.toFixed(2) || 0)}</span>
          </div>
        ))}

        <div className="flex justify-end font-bold text-sm mt-0.5">
          <span className="text-right mr-2 capitalize">Total</span>:<span className="w-16 text-right">{Number(bill.totalAmount?.toFixed(0) || 0)}</span>
        </div>

        {bill.paidAmount > 0 && (
          <div className="flex justify-end font-semibold mt-0.5">
            <span className="text-right mr-2 capitalize">Paid Amount</span>:<span className="w-16 text-right">{Number(bill.paidAmount?.toFixed(2) || 0)}</span>
          </div>
        )}

        {bill.dueAmount > 0 && (
          <div className="flex justify-end text-red-600 font-semibold mt-0.5">
            <span className="text-right mr-2 capitalize">Due Amount</span>:<span className="w-16 text-right">{Number(bill.dueAmount?.toFixed(2) || 0)}</span>
          </div>
        )}
      </div>

      {/* Summary */}
      {/* <div className="border-y border-dashed border-black py-2 text-center font-bold mb-4">
        <div>PIECES PURCHASED: {Number(totalQty.toFixed(2))}</div>
        <div>DISCOUNT ITEMS: {Number(totalDiscount.toFixed(2))}</div>
      </div> */}
      <Divider className="my-1! border-dashed! border-black!" />
      {/* Footer */}
      <div className="text-center font-bold mb-2 text-[10px]">Thank You For Shopping At {bill?.companyId?.name}</div>

      <div className="flex justify-between text-[9px] font-bold">
        <span>Printed On: {FormatDateTime(new Date())}</span>
      </div>
    </div>
  );
});

export default BillReceipt;
