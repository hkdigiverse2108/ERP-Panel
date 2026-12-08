import { useEffect, useState } from "react";
import { Mutations, Queries } from "../../../../../Api";
import { CommonButton, CommonDatePicker, CommonRadio, CommonSelect, CommonTextField } from "../../../../../Attribute";
import { POS_PAYMENT_METHOD, SEND_REMINDER } from "../../../../../Data";
import { useAppDispatch, useAppSelector } from "../../../../../Store/hooks";
import { setPayLaterModal } from "../../../../../Store/Slices/ModalSlice";
import { clearPosProduct, setMultiplePay, setSelectedOrderId } from "../../../../../Store/Slices/PosSlice";
import { GenerateOptions, RemoveEmptyFields, SanitizePayload } from "../../../../../Utils";
import { CommonModal } from "../../../../Common";
import type { PosProductOrderDataResponse } from "../../../../../Types";

const calculateDueDate = (day: number): Date => {
  const date = new Date();
  date.setDate(date.getDate() + day);
  return date;
};

const PayLater = () => {
  const dispatch = useAppDispatch();

  const { mutate: addPayLater, isPending: isAddPayLaterPending } = Mutations.useAddPosOrder();
  const { mutate: editPosOrder, isPending: editPosOrderLoading } = Mutations.useEditPosOrder();
  const { data: paymentTermsData } = Queries.useGetPaymentTermsDropdown();

  const { isPayLaterModal } = useAppSelector((state) => state.modal);
  const { PosProduct } = useAppSelector((state) => state.pos);
  const multiplePayments = isPayLaterModal?.data;
  const multiPaidAmount = multiplePayments?.reduce((total, pay) => total + (pay.amount ? Number(pay.amount) : 0), 0) || 0;

  const [tokenAmount, setTokenAmount] = useState<number>(0);
  const [paymentTerms, setPaymentTerms] = useState<string[]>([]);
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [sendReminder, setSendReminder] = useState<string>("yes");

  const effectiveToken = multiplePayments?.length ? multiPaidAmount : tokenAmount;
  const balanceAmount = Math.max(0, (PosProduct.totalAmount || 0) - effectiveToken);

  useEffect(() => {
    if (paymentTermsData?.data?.length) {
      const first = paymentTermsData.data[0];
      setPaymentTerms([first._id]);
      if (first?.day) {
        setDueDate(calculateDueDate(first.day));
      }
    }
  }, [paymentTermsData]);

  const handlePaymentTermsChange = (v: string[]) => {
    const id = v?.[0] || "";
    setPaymentTerms([id]);

    const selected = paymentTermsData?.data?.find((item: any) => item._id === id);

    if (selected?.day) {
      setDueDate(calculateDueDate(selected.day));
    }
  };

  const handleClose = () => {
    setTokenAmount(0);
    dispatch(setPayLaterModal({ open: false, data: [] }));
  };

  const handleProceedToPrint = () => {
    if (!PosProduct) return;
    const { posOrderId, ...rest } = PosProduct;

    const payments = multiplePayments?.length
      ? multiplePayments
      : tokenAmount > 0
      ? [{ method: "cash", amount: tokenAmount }]
      : [];

    const isMultiOrToken = payments.length > 0;

    const payload = {
      ...rest,
      items: rest.items.map((item) => ({
        productId: item?._id,
        qty: item?.posQty,
        mrp: item?.mrp,
        discountAmount: item?.discount,
        additionalDiscountAmount: item?.additionalDiscount,
        unitCost: item?.unitCost,
        netAmount: item?.netAmount,
        ...(item.variantId && { variantId: item.variantId }),
      })),
      paymentMethod: isMultiOrToken ? POS_PAYMENT_METHOD.MULTI_PAY : POS_PAYMENT_METHOD.PAY_LATER,
      ...(payments.length && { multiplePayments: payments }),
      payLater: {
        dueDate: dueDate?.toISOString(),
        sendReminder: sendReminder === "yes",
        paymentTermsId: paymentTerms[0],
      },
    };
    const onSuccess = (res: PosProductOrderDataResponse) => {
      dispatch(clearPosProduct());
      handleClose();
      dispatch(setSelectedOrderId(res?.data?._id));
      if (multiplePayments?.length) dispatch(setMultiplePay());
    };
    const onError = () => {
      handleClose();
    };
    const changedFields = SanitizePayload(payload);
    if (posOrderId) editPosOrder({ ...changedFields, posOrderId }, { onSuccess, onError });
    else addPayLater(RemoveEmptyFields(payload), { onSuccess, onError });
  };

  return (
    <CommonModal title="Pay Later / Advance Order" isOpen={isPayLaterModal.open} onClose={handleClose} className="max-w-[420px]">
      <div className="space-y-4 pe-1 sm:pe-3">
        {/* Summary Card */}
        <div className="flex flex-col gap-1.5 p-3 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-600 dark:text-gray-400">Total Order Amount:</span>
            <span className="font-semibold text-gray-900 dark:text-gray-100">₹{Number(PosProduct?.totalAmount || 0).toFixed(2)}</span>
          </div>
          {effectiveToken > 0 && (
            <div className="flex justify-between items-center text-sm text-green-600 dark:text-green-400">
              <span>Token / Advance Paid:</span>
              <span className="font-semibold">₹{Number(effectiveToken).toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between items-center text-sm text-red-600 dark:text-red-400 border-t pt-1.5 border-gray-200 dark:border-gray-700 font-bold">
            <span>Remaining Due:</span>
            <span className="text-base">₹{Number(balanceAmount).toFixed(2)}</span>
          </div>
        </div>

        {/* Advance Token input when not coming from MultiplePay */}
        {!multiplePayments?.length && (
          <div>
            <CommonTextField
              type="number"
              label="Advance / Token Received (Optional)"
              placeholder="0"
              value={tokenAmount > 0 ? tokenAmount.toString() : ""}
              onChange={(e) => {
                const val = Math.min(Number(e) || 0, PosProduct.totalAmount || 0);
                setTokenAmount(val);
              }}
              isCurrency
              currencyDisabled
            />
          </div>
        )}

        {/* Payment Terms */}
        <div>
          <CommonSelect label="Payment Terms" options={GenerateOptions(paymentTermsData?.data)} value={paymentTerms} limitTags={1} onChange={handlePaymentTermsChange} />
        </div>

        {/* Due Date (Editable so cashier can set the delivery date) */}
        <div>
          <CommonDatePicker name="dueDate" label="Delivery / Due Date" value={dueDate} onChange={(v) => v && setDueDate(v)} />
        </div>

        {/* Send Reminder */}
        <div>
          <CommonRadio label="Send Reminder" value={sendReminder} onChange={setSendReminder} options={SEND_REMINDER} />
        </div>
        <CommonButton fullWidth title="Proceed to Print" variant="contained" size="small" loading={isAddPayLaterPending || editPosOrderLoading} onClick={handleProceedToPrint} />
      </div>
    </CommonModal>
  );
};

export default PayLater;
