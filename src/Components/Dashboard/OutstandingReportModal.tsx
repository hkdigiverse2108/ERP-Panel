import DownloadIcon from "@mui/icons-material/Download";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import { Box, Chip, Grid, Paper, Typography } from "@mui/material";
import { useMemo, useState } from "react";
import { Queries } from "../../Api/Queries";
import { CommonButton, CommonDateRangeSelector } from "../../Attribute";
import { useAppSelector } from "../../Store/hooks";
import type { AppGridColDef, ReceivableBase } from "../../Types";
import { DateConfig, FormatDateTime } from "../../Utils";
import { useDataGrid } from "../../Utils/Hooks";
import { CommonCard, CommonDataGrid, CommonModal } from "../Common";
import { ExportDataGridToPDF } from "../Common/CommonDataGrid/ExportDataGridToPDF";
import { ExportDataGridToExcel } from "../Common/CommonDataGrid/ExportDataGridToExcel";

interface OutstandingReportModalProps {
  open: boolean;
  onClose: () => void;
}

export const OutstandingReportModal = ({ open, onClose }: OutstandingReportModalProps) => {
  const { branchFilter } = useAppSelector((state) => state.dashboard);
  const { user } = useAppSelector((state) => state.auth);
  const { company } = useAppSelector((state) => state.company);

  // Range state: default to all till end of today
  const [range, setRange] = useState({
    start: DateConfig.utc().startOf("month"),
    end: DateConfig.utc().endOf("day"),
  });
  const [isAllTime, setIsAllTime] = useState(false);

  const queryParams = useMemo(
    () => ({
      ...(!isAllTime && {
        startDate: range.start.toISOString(),
        endDate: range.end.toISOString(),
      }),
      branchFilter: branchFilter[0],
    }),
    [range, branchFilter, isAllTime],
  );

  const { data, isLoading, isFetching } = Queries.useGetDashboardReceivable(queryParams, open);

  const allRows: (ReceivableBase & { id: string })[] = useMemo(() => {
    if (!data?.data) return [];
    return data.data
      .filter((item) => (item.pendingAmount || 0) > 0)
      .map((item, idx) => ({
        ...item,
        id: item._id || `${item.invoiceNo}-${idx}`,
      }));
  }, [data]);

  const totalOutstanding = useMemo(() => {
    return allRows.reduce((sum, item) => sum + (Number(item.pendingAmount) || 0), 0);
  }, [allRows]);

  const uniqueCustomersCount = useMemo(() => {
    const names = new Set(allRows.map((r) => r.customerName));
    return names.size;
  }, [allRows]);

  const { sortModel, setSortModel, filterModel, setFilterModel } = useDataGrid();

  const columns: AppGridColDef<ReceivableBase>[] = [
    {
      field: "srNo",
      headerName: "Sr No.",
      width: 70,
      renderCell: (params) => {
        const index = allRows.findIndex((r) => r.id === params.row._id);
        return index >= 0 ? index + 1 : 1;
      },
    },
    {
      field: "customerName",
      headerName: "Customer Name",
      flex: 1,
      minWidth: 160,
      renderCell: (params) => <span className="font-medium text-gray-900 dark:text-gray-100">{params.row.customerName}</span>,
    },
    {
      field: "customerPhone",
      headerName: "Phone No.",
      width: 130,
      renderCell: (params) => params.row.customerPhone || "-",
    },
    {
      field: "invoiceNo",
      headerName: "Bill / Order No.",
      width: 140,
    },
    {
      field: "date",
      headerName: "Date",
      width: 120,
      renderCell: (params) => FormatDateTime(params.row.date),
      exportFormatter: (val: any) => (val ? new Date(val).toLocaleDateString() : "-"),
    },
    {
      field: "totalAmount",
      headerName: "Total (₹)",
      width: 120,
      isSummary: true,
      renderCell: (params) => `₹${Number(params.row.totalAmount || 0).toLocaleString("en-IN")}`,
    },
    {
      field: "paidAmount",
      headerName: "Paid / Token (₹)",
      width: 130,
      isSummary: true,
      renderCell: (params) => (
        <span className="text-green-600 dark:text-green-400 font-medium">
          ₹{Number(params.row.paidAmount || 0).toLocaleString("en-IN")}
        </span>
      ),
    },
    {
      field: "pendingAmount",
      headerName: "Outstanding Due (₹)",
      width: 160,
      isSummary: true,
      renderCell: (params) => (
        <span className="font-bold text-red-600 dark:text-red-400 text-sm">
          ₹{Number(params.row.pendingAmount || 0).toLocaleString("en-IN")}
        </span>
      ),
    },
    {
      field: "type",
      headerName: "Type",
      width: 110,
      renderCell: (params) => (
        <Chip
          label={params.row.type}
          size="small"
          color={params.row.type === "POS Order" ? "primary" : "secondary"}
          variant="outlined"
        />
      ),
    },
  ];

  const handleDownloadPDF = () => {
    const fileName = `Outstanding-Report-${company?.name || "Company"}-${new Date().toISOString().split("T")[0]}`;
    ExportDataGridToPDF({
      columns,
      rows: allRows,
      fileName: `${fileName}.pdf`,
      title: `Customer Outstanding (Udhar) Report - Total: ₹${totalOutstanding.toLocaleString("en-IN")}`,
      user,
      email: company?.email,
    });
  };

  const handleDownloadExcel = () => {
    const fileName = `Outstanding-Report-${company?.name || "Company"}-${new Date().toISOString().split("T")[0]}`;
    ExportDataGridToExcel({
      columns,
      rows: allRows,
      fileName,
      title: "Customer Outstanding Report",
      companyName: company?.name || "Company",
    });
  };

  const CommonDataGridOption = {
    columns,
    BoxClass: "h-[450px] p-2 rounded-md overflow-hidden",
    rows: allRows,
    rowCount: allRows.length,
    loading: isLoading || isFetching,
    sortModel,
    onSortModelChange: setSortModel,
    filterModel,
    onFilterModelChange: setFilterModel,
    pagination: false,
    isToolbar: true,
    isExport: true,
    fileName: "Customer Outstanding Report",
  };

  return (
    <CommonModal
      title="Customer Outstanding / Receivables (આઉટસ્ટેન્ડિંગ રિપોર્ટ)"
      isOpen={open}
      onClose={onClose}
      className="max-w-[1200px]"
    >
      <Box className="space-y-4">
        {/* Top Filter and Actions Bar */}
        <Grid container spacing={2} alignItems="center" justifyContent="space-between">
          <Grid size={{ xs: 12, md: 7 }} className="flex flex-wrap items-center gap-2">
            <CommonButton
              title={isAllTime ? "Show Date Range" : "All Outstanding (Till Date)"}
              variant={isAllTime ? "contained" : "outlined"}
              size="small"
              onClick={() => setIsAllTime((prev) => !prev)}
            />
            {!isAllTime && (
              <Box className="w-[300px]">
                <CommonDateRangeSelector value={range} onChange={setRange} />
              </Box>
            )}
          </Grid>

          <Grid size={{ xs: 12, md: 5 }} className="flex justify-end gap-2">
            <CommonButton
              title="Download PDF"
              variant="contained"
              color="error"
              size="small"
              startIcon={<PictureAsPdfIcon />}
              onClick={handleDownloadPDF}
            />
            <CommonButton
              title="Export Excel"
              variant="outlined"
              size="small"
              startIcon={<DownloadIcon />}
              onClick={handleDownloadExcel}
            />
          </Grid>
        </Grid>

        {/* Summary Metric Cards */}
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Paper
              elevation={0}
              className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 flex flex-col justify-center items-center text-center"
            >
              <Typography variant="body2" color="error" className="font-medium">
                Total Outstanding Amount (કુલ બાકી રકમ)
              </Typography>
              <Typography variant="h5" color="error" className="font-bold mt-1">
                ₹{totalOutstanding.toLocaleString("en-IN")}
              </Typography>
            </Paper>
          </Grid>

          <Grid size={{ xs: 6, sm: 3, md: 4 }}>
            <Paper
              elevation={0}
              className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 flex flex-col justify-center items-center text-center"
            >
              <Typography variant="body2" className="text-amber-700 dark:text-amber-400 font-medium">
                Customers With Dues (બાકી ગ્રાહકો)
              </Typography>
              <Typography variant="h5" className="text-amber-700 dark:text-amber-400 font-bold mt-1">
                {uniqueCustomersCount}
              </Typography>
            </Paper>
          </Grid>

          <Grid size={{ xs: 6, sm: 3, md: 4 }}>
            <Paper
              elevation={0}
              className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 flex flex-col justify-center items-center text-center"
            >
              <Typography variant="body2" className="text-blue-700 dark:text-blue-400 font-medium">
                Total Unpaid Bills (કુલ બાકી બિલ)
              </Typography>
              <Typography variant="h5" className="text-blue-700 dark:text-blue-400 font-bold mt-1">
                {allRows.length}
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        {/* Table */}
        <CommonCard hideDivider>
          <CommonDataGrid {...CommonDataGridOption} />
        </CommonCard>
      </Box>
    </CommonModal>
  );
};
