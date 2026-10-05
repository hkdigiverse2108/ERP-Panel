import { forwardRef } from "react";
import { useAppSelector } from "../../../Store/hooks";
import type { PosOrderBase } from "../../../Types";
import { FormatDateTime } from "../../../Utils";

const KotReceipt = forwardRef<HTMLDivElement, { bill: PosOrderBase }>(({ bill }, ref) => {
  const { company } = useAppSelector((state) => state.company);
  if (!bill) return null;

  const totalItemsCount = bill?.items?.reduce((acc, item) => acc + (Number(item?.qty) || 0), 0) || 0;

  return (
    <div ref={ref} id="kot-receipt-print" className="mx-auto w-[80mm] max-w-[80mm] bg-white text-black p-2 font-mono text-[12px] leading-tight">
      <style>{`
        @page {
          size: 80mm auto;
          margin: 0;
        }
        @media print {
          body {
            margin: 0 !important;
            padding: 0 !important;
          }
          #kot-receipt-print {
            width: 80mm !important;
            max-width: 80mm !important;
            padding: 6px !important;
            margin: 0 auto !important;
          }
        }
      `}</style>

      {/* Header */}
      <div className="text-center pb-2 border-b border-dashed border-black">
        <h2 className="text-sm font-bold uppercase">{company?.name || "Kitchen"}</h2>
        <div className="text-base font-black uppercase mt-1 tracking-wider">K.O.T. (KITCHEN ORDER)</div>
      </div>

      {/* Token Banner */}
      <div className="my-2 py-1.5 px-2 border-2 border-black text-center bg-gray-50">
        <div className="text-[10px] font-bold uppercase tracking-wider">Token Number</div>
        <div className="text-3xl font-black">#{bill.tokenNumber || "-"}</div>
      </div>

      {/* Metadata */}
      <div className="flex flex-col gap-1 text-[11px] pb-2 border-b border-dashed border-black">
        <div className="flex justify-between">
          <span className="font-bold">Order No:</span>
          <span>{bill.orderNo}</span>
        </div>
        <div className="flex justify-between">
          <span className="font-bold">Time:</span>
          <span>{FormatDateTime(bill.createdAt)}</span>
        </div>
        <div className="flex justify-between">
          <span className="font-bold">Type:</span>
          <span className="font-bold uppercase">{bill.orderType?.replace("_", " ") || "Walk-In"}</span>
        </div>
        {bill.tableNumber && (
          <div className="flex justify-between">
            <span className="font-bold">Table No:</span>
            <span className="font-bold">{bill.tableNumber}</span>
          </div>
        )}
      </div>

      {/* Items List */}
      <div className="py-2 border-b border-dashed border-black">
        <div className="flex justify-between font-bold border-b border-dashed border-black pb-1 mb-1 text-[11px]">
          <span>ITEM NAME</span>
          <span>QTY</span>
        </div>

        {bill?.items?.map((item, idx) => (
          <div key={idx} className="flex justify-between py-1 border-b border-dotted border-gray-300">
            <div className="pr-2">
              <span className="font-bold text-sm">{item.productId?.name}</span>
              {item.productId?.variant && <div className="text-[10px] italic">({item.productId.variant})</div>}
              {item.notes && <div className="text-[10px] font-bold text-red-700">Note: {item.notes}</div>}
            </div>
            <div className="font-black text-base pl-2 whitespace-nowrap">x {item.qty}</div>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="flex justify-between font-bold py-1.5 text-xs">
        <span>TOTAL QUANTITY:</span>
        <span>{totalItemsCount}</span>
      </div>

      {bill.cookingNotes && (
        <div className="mt-2 p-1.5 border border-dashed border-black text-[10px]">
          <span className="font-bold">KITCHEN INSTRUCTIONS:</span>
          <p className="mt-0.5">{bill.cookingNotes}</p>
        </div>
      )}

      <div className="text-center pt-2 text-[10px] italic">
        --- End of KOT ---
      </div>
    </div>
  );
});

export default KotReceipt;
