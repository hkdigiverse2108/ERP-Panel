import { Box, Grid } from "@mui/material";
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useReactToPrint } from "react-to-print";
import { Mutations, Queries } from "../../../Api";
import { AdvancedSearch, CalculateGridSummary, CommonActionColumn, CommonBreadcrumbs, CommonCard, CommonDataGrid, CommonDataGridSummaryFooter, CommonDeleteModal, CommonStatsCard } from "../../../Components/Common";
import { CommonObjectPropertyColumn } from "../../../Components/Common/CommonDataGrid/CommonColumns";
import SalesOrderReceipt from "../../../Components/Sales/SalesOrder/SalesOrderReceipt";
import { PAGE_TITLE, ROUTES } from "../../../Constants";
import { BREADCRUMBS, SALES_ORDER_STATUS_OPTIONS } from "../../../Data";
import type { AppGridColDef, SalesOrderBase } from "../../../Types";
import { CreateFilter, GenerateOptions } from "../../../Utils";
import { useDataGrid } from "../../../Utils/Hooks";
import { useAppSelector } from "../../../Store/hooks";
import { CommonDateRangeSelector } from "../../../Attribute";
import { DateConfig } from "../../../Utils/DateConfig";

const SalesOrder = () => {
  const { paginationModel, setPaginationModel, sortModel, setSortModel, filterModel, setFilterModel, rowToDelete, setRowToDelete, isActive, setActive, params, advancedFilter, updateAdvancedFilter } = useDataGrid();
  const navigate = useNavigate();
  const { company } = useAppSelector((state) => state.company);
  const [fyStart, fyEnd] = company?.financialYear ? company.financialYear.split(" - ") : [];
  const [range, setRange] = useState({ start: DateConfig.utc(fyStart) ?? DateConfig.utc().startOf("day"), end: DateConfig.utc(fyEnd) ?? DateConfig.utc().endOf("day") });

  const { data: salesOrder, isLoading: salesOrderLoading, isFetching: salesOrderFetching } = Queries.useGetSalesOrder({ ...params, startDate: range.start.toISOString(), endDate: range.end.toISOString() });
  const { refetch: fetchAll, isFetching: AllFetching, isLoading: AllLoading } = Queries.useGetSalesOrder({}, false);
  const { mutate: deleteSalesOrderMutate } = Mutations.useDeleteSalesOrder();
  const { mutate: editSalesOrder, isPending: isEditLoading } = Mutations.useEditSalesOrder();

  // Filter Data Queries
  const { data: customerData, isLoading: customerDataLoading } = Queries.useGetContactDropdown({ typeFilter: "customer" });

  // Printable Sales Order Slip
  const [printOrderId, setPrintOrderId] = useState<string>("");
  const { data: singleSalesOrder, isFetching: isPrintOrderFetching } = Queries.useGetSingleSalesOrder(printOrderId, Boolean(printOrderId));
  const printRef = useRef<HTMLDivElement>(null);
  const handlePrintSlip = useReactToPrint({
    contentRef: printRef,
    documentTitle: singleSalesOrder?.data?.salesOrderNo ? `SalesOrder-${singleSalesOrder.data.salesOrderNo}` : "Sales-Order-Slip",
    onAfterPrint: () => setPrintOrderId(""),
  });

  useEffect(() => {
    if (printOrderId && singleSalesOrder?.data && !isPrintOrderFetching) {
      const timer = setTimeout(() => {
        handlePrintSlip();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [printOrderId, singleSalesOrder?.data, isPrintOrderFetching]);

  const allSalesOrder = useMemo(
    () =>
      salesOrder?.data?.salesOrder_data?.map((so) => {
        const net = Number(so.transactionSummary?.netAmount || 0);
        const paid = Number(so.paidAmount ?? so.advanceAmount ?? 0);
        const due = Math.max(0, Number((so.balanceAmount ?? net - paid).toFixed(2)));
        return {
          ...so,
          id: so._id,
          paidAmount: paid,
          dueAmount: due,
          paymentStatus: so.paymentStatus || (paid <= 0 ? "unpaid" : due <= 0 ? "paid" : "partial"),
        };
      }) || [],
    [salesOrder],
  );
  const totalRows = salesOrder?.data?.totalData || 0;
  const summaryData = salesOrder?.data?.summary;

  const summary = useMemo(() => {
    return CalculateGridSummary(allSalesOrder, ["transactionSummary.netAmount", "transactionSummary.taxAmount", "paidAmount", "dueAmount"]);
  }, [allSalesOrder]);

  const handleDeleteBtn = () => {
    if (!rowToDelete) return;
    deleteSalesOrderMutate(rowToDelete?._id as string, { onSuccess: () => setRowToDelete(null) });
  };

  const handleAdd = () => navigate(ROUTES.SALES_ORDER.ADD_EDIT);

  const columns: AppGridColDef<SalesOrderBase>[] = [
    { field: "salesOrderNo", headerName: "Sales Order No", flex: 1, minWidth: 150 },
    CommonObjectPropertyColumn<SalesOrderBase>("date", "date", [], { headerName: "Sales Order Date", flex: 1, minWidth: 120, type: "date" }),
    CommonObjectPropertyColumn<SalesOrderBase>("dueDate", "dueDate", [], { headerName: "Due Date", flex: 1, minWidth: 120, type: "date" }),
    CommonObjectPropertyColumn<SalesOrderBase>("customerId", "customerId", ["firstName", "lastName"], { headerName: "Customer Name", flex: 1, minWidth: 150 }),
    CommonObjectPropertyColumn<SalesOrderBase>("transactionSummary.netAmount", "transactionSummary.netAmount", ["netAmount"], { headerName: "Net Amount", flex: 1, minWidth: 110, isSummary: true }),
    { field: "paidAmount", headerName: "Advance / Paid", flex: 1, minWidth: 120, isSummary: true },
    { field: "dueAmount", headerName: "Due Amount", flex: 1, minWidth: 110, isSummary: true },
    CommonObjectPropertyColumn<SalesOrderBase>("paymentStatus", "paymentStatus", [], { headerName: "Payment Status", flex: 1, minWidth: 120, type: "status" }),
    CommonObjectPropertyColumn<SalesOrderBase>("transactionSummary.taxAmount", "transactionSummary.taxAmount", ["taxAmount"], { headerName: "Tax Amount", flex: 1, minWidth: 110, isSummary: true }),
    CommonObjectPropertyColumn<SalesOrderBase>("status", "status", [], { headerName: "Status", flex: 1, minWidth: 160, type: "status" }),
    CommonObjectPropertyColumn<SalesOrderBase>("createdBy", "createdBy", ["fullName", "userType"], { headerName: "Created By", flex: 1, minWidth: 150, type: "createdBy" }),

    CommonActionColumn({
      active: (row) => editSalesOrder({ salesOrderId: row?._id, isActive: !row.isActive }),
      editRoute: ROUTES.SALES_ORDER.ADD_EDIT,
      onPrint: {
        handlePrint: (row) => row?._id && setPrintOrderId(row._id),
      },
      onDelete: (row) => setRowToDelete({ _id: row?._id }),
    }),
  ];

  const CommonDataGridOption = {
    columns,
    rows: allSalesOrder,
    rowCount: totalRows,
    loading: salesOrderLoading || salesOrderFetching || isEditLoading,
    isActive,
    setActive,
    handleAdd,
    paginationModel,
    onPaginationModelChange: setPaginationModel,
    sortModel,
    onSortModelChange: setSortModel,
    filterModel,
    onFilterModelChange: setFilterModel,
    slots: {
      bottomContainer: () => <CommonDataGridSummaryFooter summary={summary} />,
    },
    fileName: PAGE_TITLE.SALES.SALES_ORDER.BASE,
    onExportAll: { onExportAll: fetchAll, isFetching: AllLoading || AllFetching },
  };

  const filter = [CreateFilter("Select Customer", "customerFilter", advancedFilter, updateAdvancedFilter, GenerateOptions(customerData?.data), customerDataLoading, { xs: 12, sm: 6, md: 3 }), CreateFilter("Select Status", "statusFilter", advancedFilter, updateAdvancedFilter, SALES_ORDER_STATUS_OPTIONS, false, { xs: 12, sm: 6, md: 3 })];

  const children = (
    <Grid size={{ xs: 12, sm: 4, xxl: 3 }}>
      <CommonDateRangeSelector value={range} onChange={setRange} active="This Financial Year" />
    </Grid>
  );
  const stats = [
    { label: "All", value: summaryData?.allSalesOrders || 0, color: "primary" },
    { label: "Pending", value: summaryData?.pending || 0, color: "success" },
    { label: "Invoice Created", value: summaryData?.invoiceCreated || 0, color: "error" },
    { label: "Delivery Challan Created", value: summaryData?.deliveryChallanCreated || 0, color: "info" },
    { label: "Cancelled", value: summaryData?.cancelled || 0, color: "error" },
  ];

  return (
    <>
      <CommonBreadcrumbs title={PAGE_TITLE.SALES.SALES_ORDER.BASE} maxItems={1} breadcrumbs={BREADCRUMBS.SALES_ORDER.BASE} />
      <Box sx={{ p: { xs: 2, md: 3 }, display: "grid", gap: 2 }}>
        <CommonStatsCard stats={stats} grid={{ xs: 6, sm: 2, xl: 2.3 }} />
        <AdvancedSearch filter={filter} children={children} />
        <CommonCard hideDivider>
          <CommonDataGrid {...CommonDataGridOption} />
        </CommonCard>
        <CommonDeleteModal open={Boolean(rowToDelete)} itemName={rowToDelete?.title} onClose={() => setRowToDelete(null)} onConfirm={() => handleDeleteBtn()} />
        <div className="print-only hidden">
          {singleSalesOrder?.data && <SalesOrderReceipt ref={printRef} order={singleSalesOrder.data} />}
        </div>
      </Box>
    </>
  );
};

export default SalesOrder;
