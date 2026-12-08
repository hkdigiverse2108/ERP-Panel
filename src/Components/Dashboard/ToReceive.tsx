import { useMemo, useState } from "react";
import { Queries } from "../../Api/Queries";
import type { AppGridColDef, ReceivableBase } from "../../Types";
import { FormatDateTime } from "../../Utils";
import { useDataGrid } from "../../Utils/Hooks";
import { CommonCard, CommonDataGrid } from "../Common";
import { CommonButton } from "../../Attribute";
import { useAppSelector } from "../../Store/hooks";
import { OutstandingReportModal } from "./OutstandingReportModal";
import AssessmentIcon from "@mui/icons-material/Assessment";

const ToReceive = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const { branchFilter } = useAppSelector((state) => state.dashboard);
  const queryParams = useMemo(() => ({ branchFilter: branchFilter[0] }), [branchFilter]);
  const { data, isLoading, isFetching } = Queries.useGetDashboardReceivable(queryParams);

  const allRowData = useMemo(
    () =>
      data?.data
        ?.filter((item) => (item.pendingAmount || 0) > 0)
        ?.map((item) => ({ ...item, id: item?._id })) || [],
    [data],
  );
  const totalRows = allRowData.length;

  const { sortModel, setSortModel, filterModel, setFilterModel } = useDataGrid();

  const columns: AppGridColDef<ReceivableBase>[] = [
    { field: "customerName", headerName: "Customer Name", width: 170 },
    { field: "customerPhone", headerName: "Phone No.", width: 120, renderCell: (params) => params.row.customerPhone || "-" },
    { field: "invoiceNo", headerName: "Invoice / Order No", width: 140 },
    { field: "date", headerName: "Date", width: 120, renderCell: (params) => FormatDateTime(params.row.date) },
    {
      field: "pendingAmount",
      headerName: "Due Amount",
      flex: 1,
      minWidth: 120,
      renderCell: (params) => <span className="font-bold text-red-600">₹{Number(params.row.pendingAmount || 0).toLocaleString("en-IN")}</span>,
    },
  ];

  const CommonDataGridOption = {
    columns,
    BoxClass: "h-100 p-3 rounded-md overflow-hidden",
    rows: allRowData,
    rowCount: totalRows,
    loading: isLoading || isFetching,
    sortModel,
    onSortModelChange: setSortModel,
    filterModel,
    onFilterModelChange: setFilterModel,
    pagination: false,
    isToolbar: true,
    isExport: true,
    fileName: "To Receive - Outstanding Report",
  };

  const topContent = (
    <CommonButton
      title="Outstanding Report (PDF)"
      variant="contained"
      size="small"
      startIcon={<AssessmentIcon />}
      onClick={() => setModalOpen(true)}
    />
  );

  return (
    <>
      <CommonCard title="To Receive (આઉટસ્ટેન્ડિંગ / બાકી લેણું)" grid={{ xs: 12, md: 6 }} topContent={topContent}>
        <CommonDataGrid {...CommonDataGridOption} />
      </CommonCard>
      {modalOpen && <OutstandingReportModal open={modalOpen} onClose={() => setModalOpen(false)} />}
    </>
  );
};

export default ToReceive;
