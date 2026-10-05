import React, { useMemo, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Select,
  Tab,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  TrendingUp,
  TrendingDown,
  ShoppingBag,
  Receipt,
  AttachMoney,
  CalendarMonth,
  Add,
  Search,
  WhatsApp,
  Inventory2,
  Celebration,
  Refresh,
  FilterAlt,
  EventNote,
  AutoAwesome,
  Edit,
} from "@mui/icons-material";
import { Queries, Mutations } from "../../../Api";
import { CommonBreadcrumbs } from "../../../Components/Common";
import { FormatDate } from "../../../Utils";
import type {
  FestivalAnalyticsData,
  FestivalTagItem,
} from "../../../Types";

const formatCurrency = (val: number = 0) => `₹${Number(val || 0).toLocaleString("en-IN")}`;

const QUICK_FESTIVALS = [
  { tag: "NAVRATRI", label: "Navratri", icon: "💃" },
  { tag: "DIWALI", label: "Diwali & New Year", icon: "🪔" },
  { tag: "RAKSHABANDHAN", label: "Raksha Bandhan", icon: "🧵" },
  { tag: "UTTARAYAN", label: "Uttarayan", icon: "🪁" },
  { tag: "HOLI", label: "Holi & Dhuleti", icon: "🎨" },
  { tag: "GANESH_CHATURTHI", label: "Ganesh Utsav", icon: "🐘" },
  { tag: "EID", label: "Eid-ul-Fitr", icon: "🌙" },
  { tag: "CHRISTMAS", label: "Christmas / Year-End", icon: "🎄" },
];

const FestivalAnalytics: React.FC = () => {
  const currentCalendarYear = useMemo(() => new Date().getFullYear(), []);
  const [selectedTag, setSelectedTag] = useState<string>("NAVRATRI");
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [compareYear, setCompareYear] = useState<number>(new Date().getFullYear() - 1);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [activeTab, setActiveTab] = useState<number>(0);

  // Dynamic 1 year ahead down to 5 years past (e.g. 2027, 2026, 2025, 2024, 2023, 2022)
  const dynamicAnalysisYears = useMemo(() => {
    const years: number[] = [];
    for (let y = currentCalendarYear + 1; y >= currentCalendarYear - 5; y--) {
      years.push(y);
    }
    return years;
  }, [currentCalendarYear]);

  // Dynamic comparison years (all years strictly prior to selectedYear)
  const dynamicCompareYears = useMemo(() => {
    const years: number[] = [];
    for (let y = selectedYear - 1; y >= currentCalendarYear - 6; y--) {
      years.push(y);
    }
    return years;
  }, [selectedYear, currentCalendarYear]);

  const handleYearChange = (newYear: number) => {
    setSelectedYear(newYear);
    if (compareYear >= newYear) {
      setCompareYear(newYear - 1);
    }
  };

  // Custom Event Dialog state
  const [openModal, setOpenModal] = useState<boolean>(false);
  const [customForm, setCustomForm] = useState({
    name: "",
    tag: "",
    year: new Date().getFullYear(),
    startDate: "",
    endDate: "",
    description: "",
  });

  // Queries
  const { data: tagsResponse, refetch: refetchTags } = Queries.useGetFestivalTags();
  const festivalTags: FestivalTagItem[] = tagsResponse?.data || [];

  const analyticsParams = useMemo(
    () => ({
      tag: selectedTag,
      year: selectedYear,
      compareYear: compareYear,
    }),
    [selectedTag, selectedYear, compareYear]
  );

  const {
    data: analyticsResponse,
    isLoading,
    refetch: refetchAnalytics,
  } = Queries.useGetFestivalAnalytics(analyticsParams);

  const createEventMutation = Mutations.useCreateFestivalEvent();
  const deleteEventMutation = Mutations.useDeleteFestivalEvent();

  // Store Custom Festival Dates Dialog state
  const [openEditDatesModal, setOpenEditDatesModal] = useState<boolean>(false);
  const [editDatesForm, setEditDatesForm] = useState({
    name: "",
    startDate: "",
    endDate: "",
    description: "",
  });

  const toInputDate = (dateVal?: string | Date) => {
    if (!dateVal) return "";
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return "";
    return d.toISOString().split("T")[0];
  };

  const analytics: FestivalAnalyticsData | null = analyticsResponse?.data || null;

  // Filter products by search and category
  const filteredProducts = useMemo(() => {
    if (!analytics?.products) return [];
    return analytics.products.filter((p) => {
      const matchSearch =
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.sku.toLowerCase().includes(searchTerm.toLowerCase());
      const matchCategory =
        selectedCategory === "ALL" || p.category === selectedCategory;
      return matchSearch && matchCategory;
    });
  }, [analytics, searchTerm, selectedCategory]);

  // Categories list
  const categories = useMemo(() => {
    if (!analytics?.products) return ["ALL"];
    const set = new Set<string>();
    analytics.products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ["ALL", ...Array.from(set)];
  }, [analytics]);

  // High demand products for stock recommendations
  const recommendedPurchases = useMemo(() => {
    if (!analytics?.products) return [];
    return analytics.products
      .filter(
        (p) =>
          p.stockRecommendation === "HIGH_DEMAND_INCREASE" ||
          p.stockRecommendation === "HIGH_DEMAND_PREPARE"
      )
      .slice(0, 4);
  }, [analytics]);

  const handleCreateEvent = async () => {
    if (!customForm.name || !customForm.tag || !customForm.startDate || !customForm.endDate) {
      alert("Please fill all required fields");
      return;
    }
    try {
      await createEventMutation.mutateAsync({
        ...customForm,
        tag: customForm.tag.toUpperCase().replace(/\s+/g, "_"),
      });
      setOpenModal(false);
      setSelectedTag(customForm.tag.toUpperCase().replace(/\s+/g, "_"));
      setSelectedYear(customForm.year);
      refetchTags();
      refetchAnalytics();
      setCustomForm({
        name: "",
        tag: "",
        year: new Date().getFullYear(),
        startDate: "",
        endDate: "",
        description: "",
      });
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to create event");
    }
  };

  const handleOpenEditDates = () => {
    setEditDatesForm({
      name: analytics?.selectedEventName || "",
      startDate: toInputDate(analytics?.currentPeriod?.startDate),
      endDate: toInputDate(analytics?.currentPeriod?.endDate),
      description: "",
    });
    setOpenEditDatesModal(true);
  };

  const handleSaveCustomDates = async () => {
    if (!editDatesForm.startDate || !editDatesForm.endDate) {
      alert("Please select both start date and end date");
      return;
    }
    try {
      await createEventMutation.mutateAsync({
        name: editDatesForm.name || analytics?.selectedEventName || selectedTag,
        tag: selectedTag,
        year: selectedYear,
        startDate: editDatesForm.startDate,
        endDate: editDatesForm.endDate,
        description: editDatesForm.description || "Custom branch festival dates",
      });
      setOpenEditDatesModal(false);
      refetchTags();
      refetchAnalytics();
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to save festival dates");
    }
  };

  const handleResetDates = async () => {
    if (!window.confirm("Are you sure you want to reset this festival to standard calendar dates?")) return;
    try {
      const targetId = analytics?.currentEventId || selectedTag;
      await deleteEventMutation.mutateAsync(targetId);
      setOpenEditDatesModal(false);
      refetchTags();
      refetchAnalytics();
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to reset festival dates");
    }
  };

  const currentStats = analytics?.currentPeriod;
  const compareStats = analytics?.comparePeriod;
  const growth = analytics?.growth;

  const getRecommendationBadge = (rec: string) => {
    switch (rec) {
      case "HIGH_DEMAND_INCREASE":
        return <Chip size="small" color="success" icon={<TrendingUp />} label="High Demand (+25% Stock)" />;
      case "HIGH_DEMAND_PREPARE":
        return <Chip size="small" color="primary" icon={<Inventory2 />} label="Top Seller (Pre-Order Stock)" />;
      case "LOW_DEMAND_CAUTION":
        return <Chip size="small" color="warning" icon={<TrendingDown />} label="Low Demand (Caution)" />;
      default:
        return <Chip size="small" variant="outlined" label="Steady Demand" />;
    }
  };

  // Determine if the current festival is upcoming or active
  const isUpcomingFestival = useMemo(() => {
    if (!analytics?.currentPeriod?.startDate) return false;
    return new Date(analytics.currentPeriod.startDate) > new Date();
  }, [analytics]);

  const isActiveFestival = useMemo(() => {
    if (!analytics?.currentPeriod?.startDate || !analytics?.currentPeriod?.endDate) return false;
    const now = new Date();
    return new Date(analytics.currentPeriod.startDate) <= now && new Date(analytics.currentPeriod.endDate) >= now;
  }, [analytics]);

  return (
    <Box className="w-full max-w-[2560px] mx-auto p-3 sm:p-4 md:p-6 lg:p-8 bg-slate-50/70 min-h-screen">
      <CommonBreadcrumbs
        title="Festival & Event Sales Analytics"
        breadcrumbs={[{ label: "POS" }, { label: "Festival Analytics" }]}
      />

      {/* Hero Header Banner */}
      <Box className="mt-3 sm:mt-4 mb-4 sm:mb-6 p-4 sm:p-6 md:p-8 rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white shadow-xl border border-indigo-900/40 relative overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-60 h-60 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

        <Box className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-500 flex items-center justify-center shadow-lg shadow-orange-500/20">
                <Celebration className="text-white text-xl sm:text-2xl" />
              </div>
              <div>
                <Typography variant="h5" className="text-lg sm:text-2xl md:text-3xl font-extrabold tracking-tight text-white">
                  Festival & Event Sales Analytics
                </Typography>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-300 flex items-center gap-1">
                    <AutoAwesome style={{ fontSize: 13 }} /> Automatic 100% Dynamic Engine
                  </span>
                </div>
              </div>
            </div>
            <Typography variant="body2" className="text-slate-300 text-xs sm:text-sm mt-2 leading-relaxed">
              Automated multi-year festival date resolution with smart Year-on-Year (YoY) comparison. Analyze historical festival demand to accurately forecast inventory purchase orders and prevent stockouts.
            </Typography>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap w-full sm:w-auto">
            <Button
              variant="contained"
              className="flex-1 sm:flex-initial bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-md px-4 py-2 rounded-xl text-xs sm:text-sm normal-case border border-indigo-400/30 transition-all"
              startIcon={<Add />}
              onClick={() => setOpenModal(true)}
            >
              Add Custom Event
            </Button>
            <Tooltip title="Refresh Analytics">
              <IconButton
                onClick={() => refetchAnalytics()}
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl p-2 transition-all"
              >
                <Refresh fontSize="small" />
              </IconButton>
            </Tooltip>
          </div>
        </Box>
      </Box>

      {/* Festival Quick-Pick Chips Bar */}
      <Box className="bg-white p-3.5 sm:p-5 rounded-2xl shadow-sm border border-slate-200/80 mb-4 sm:mb-6">
        <div className="flex items-center justify-between gap-2 mb-3">
          <Typography variant="subtitle2" className="font-bold text-slate-800 text-xs sm:text-sm flex items-center gap-1.5">
            <CalendarMonth className="text-orange-500 text-sm sm:text-base" /> Select Festival / Event:
          </Typography>
          <span className="text-[11px] text-slate-400 hidden sm:inline">
            Scroll or tap to choose
          </span>
        </div>

        {/* Responsive Horizontal Snap Scroll for Mobile & Wrap for Desktop */}
        <Box className="flex items-center gap-2 overflow-x-auto pb-1.5 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent snap-x">
          {QUICK_FESTIVALS.map((f) => {
            const isSelected = selectedTag === f.tag;
            return (
              <Button
                key={f.tag}
                variant={isSelected ? "contained" : "outlined"}
                onClick={() => setSelectedTag(f.tag)}
                className={`snap-start whitespace-nowrap text-xs sm:text-sm px-3.5 py-1.5 rounded-full transition-all flex items-center gap-1.5 shrink-0 ${
                  isSelected
                    ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md shadow-orange-500/25 border-transparent font-bold"
                    : "border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100 hover:border-slate-300 font-medium"
                }`}
                startIcon={<span className="text-sm">{f.icon}</span>}
              >
                {f.label}
              </Button>
            );
          })}

          {/* Custom tags from DB */}
          {festivalTags
            .filter((t) => t.isCustom)
            .map((t) => {
              const isSelected = selectedTag === t.tag;
              return (
                <Button
                  key={t.tag}
                  variant={isSelected ? "contained" : "outlined"}
                  onClick={() => setSelectedTag(t.tag)}
                  className={`snap-start whitespace-nowrap text-xs sm:text-sm px-3.5 py-1.5 rounded-full transition-all flex items-center gap-1.5 shrink-0 ${
                    isSelected
                      ? "bg-purple-600 text-white shadow-md shadow-purple-600/25 border-transparent font-bold"
                      : "border-purple-200 bg-purple-50/50 text-purple-700 hover:bg-purple-100 font-medium"
                  }`}
                  startIcon={<span className="text-sm">🎉</span>}
                >
                  {t.label} (Custom)
                </Button>
              );
            })}
        </Box>

        {/* Dynamic Year Comparison Toolbar */}
        <Box className="mt-3.5 pt-3.5 border-t border-slate-100 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 sm:gap-4">
          <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 sm:gap-4 w-full lg:w-auto">
            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
              <Typography variant="body2" className="text-slate-600 font-medium text-xs sm:text-sm whitespace-nowrap">
                Analysis Year:
              </Typography>
              <Select
                size="small"
                value={selectedYear}
                onChange={(e) => handleYearChange(Number(e.target.value))}
                className="bg-slate-50/90 rounded-xl min-w-[130px] sm:min-w-[150px] text-xs sm:text-sm"
              >
                {dynamicAnalysisYears.map((yr) => (
                  <MenuItem key={yr} value={yr} className="text-xs sm:text-sm">
                    {yr} {yr === currentCalendarYear ? "• Current" : yr > currentCalendarYear ? "• Next (Forecast)" : ""}
                  </MenuItem>
                ))}
              </Select>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
              <Typography variant="body2" className="text-slate-600 font-medium text-xs sm:text-sm whitespace-nowrap">
                Compare With:
              </Typography>
              <Select
                size="small"
                value={compareYear}
                onChange={(e) => setCompareYear(Number(e.target.value))}
                className="bg-slate-50/90 rounded-xl min-w-[130px] sm:min-w-[150px] text-xs sm:text-sm"
              >
                {dynamicCompareYears.map((yr) => (
                  <MenuItem key={yr} value={yr} className="text-xs sm:text-sm">
                    {yr} {yr === selectedYear - 1 ? "• 1 Yr Prior" : ""}
                  </MenuItem>
                ))}
              </Select>
            </div>
          </div>

          {/* Automatic Resolved Date Indicator & Live Status */}
          {analytics && (
            <div className="flex items-center gap-2 text-xs flex-wrap w-full lg:w-auto">
              <div className="bg-orange-50 border border-orange-200/80 text-orange-900 px-3 py-1.5 rounded-xl flex items-center gap-1.5 shadow-2xs">
                <span className="font-bold text-orange-950">{analytics.selectedEventName}:</span>
                <span className="font-medium text-orange-800">
                  {FormatDate(analytics.currentPeriod.startDate)} - {FormatDate(analytics.currentPeriod.endDate)}
                </span>
              </div>
              <span className="text-slate-400 font-bold text-xs">vs</span>
              <div className="bg-slate-100 border border-slate-200 text-slate-700 px-3 py-1.5 rounded-xl flex items-center gap-1.5 shadow-2xs">
                <span className="font-bold text-slate-800">{analytics.compareEventName}:</span>
                <span className="font-medium">
                  {analytics.comparePeriod?.startDate
                    ? `${FormatDate(analytics.comparePeriod.startDate)} - ${FormatDate(analytics.comparePeriod.endDate)}`
                    : "No Data"}
                </span>
              </div>
              {analytics.isCustomDates && (
                <Chip
                  size="small"
                  color="warning"
                  variant="filled"
                  label="🏬 Store Custom Dates"
                  className="font-bold text-xs"
                />
              )}
              <Button
                size="small"
                variant="outlined"
                onClick={handleOpenEditDates}
                className="text-xs px-2.5 py-1 rounded-xl border-slate-300 text-slate-700 hover:bg-slate-100 normal-case font-semibold"
                startIcon={<Edit className="text-xs text-orange-600" />}
              >
                {analytics.isCustomDates ? "Edit Store Dates" : "Customize Dates"}
              </Button>
              {analytics.isCustomDates && (
                <Tooltip title="Reset to standard default calendar dates for your branch">
                  <Button
                    size="small"
                    color="error"
                    variant="text"
                    onClick={handleResetDates}
                    className="text-xs px-2 py-1 normal-case text-rose-600 hover:bg-rose-50 rounded-xl font-bold"
                  >
                    Reset
                  </Button>
                </Tooltip>
              )}
              {isActiveFestival && (
                <Chip
                  size="small"
                  color="error"
                  variant="outlined"
                  label="🔴 Live Active Festival"
                  className="font-bold text-xs"
                />
              )}
              {isUpcomingFestival && (
                <Chip
                  size="small"
                  color="info"
                  variant="outlined"
                  label="🔮 Upcoming (Stock Forecast Mode)"
                  className="font-bold text-xs"
                />
              )}
            </div>
          )}
        </Box>
      </Box>

      {/* KPI Metric Cards */}
      <Grid container spacing={{ xs: 1.5, sm: 2, md: 3 }} className="mb-4 sm:mb-6">
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <Card className="rounded-2xl shadow-xs border border-slate-200/80 bg-white hover:shadow-md transition-all">
            <CardContent className="p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <Typography variant="caption" className="text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  Festival Sales (Revenue)
                </Typography>
                <div className="w-10 h-10 rounded-xl bg-orange-100/80 text-orange-600 flex items-center justify-center shadow-xs">
                  <AttachMoney />
                </div>
              </div>
              <Typography variant="h5" className="font-extrabold text-slate-900 mt-2 text-xl sm:text-2xl lg:text-3xl">
                {formatCurrency(currentStats?.totalSales || 0)}
              </Typography>
              <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                {(growth?.salesGrowth || 0) >= 0 ? (
                  <Chip
                    size="small"
                    color="success"
                    icon={<TrendingUp />}
                    label={`+${growth?.salesGrowth || 0}% YoY`}
                    className="h-5 text-[11px] font-bold"
                  />
                ) : (
                  <Chip
                    size="small"
                    color="error"
                    icon={<TrendingDown />}
                    label={`${growth?.salesGrowth || 0}% YoY`}
                    className="h-5 text-[11px] font-bold"
                  />
                )}
                <Typography variant="caption" className="text-slate-500 text-xs">
                  vs {formatCurrency(compareStats?.totalSales || 0)}
                </Typography>
              </div>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <Card className="rounded-2xl shadow-xs border border-slate-200/80 bg-white hover:shadow-md transition-all">
            <CardContent className="p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <Typography variant="caption" className="text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  Orders Count
                </Typography>
                <div className="w-10 h-10 rounded-xl bg-blue-100/80 text-blue-600 flex items-center justify-center shadow-xs">
                  <Receipt />
                </div>
              </div>
              <Typography variant="h5" className="font-extrabold text-slate-900 mt-2 text-xl sm:text-2xl lg:text-3xl">
                {currentStats?.totalOrders || 0}
              </Typography>
              <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                {(growth?.ordersGrowth || 0) >= 0 ? (
                  <Chip
                    size="small"
                    color="success"
                    label={`+${growth?.ordersGrowth || 0}%`}
                    className="h-5 text-[11px] font-bold"
                  />
                ) : (
                  <Chip
                    size="small"
                    color="error"
                    label={`${growth?.ordersGrowth || 0}%`}
                    className="h-5 text-[11px] font-bold"
                  />
                )}
                <Typography variant="caption" className="text-slate-500 text-xs">
                  Last year: {compareStats?.totalOrders || 0} orders
                </Typography>
              </div>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <Card className="rounded-2xl shadow-xs border border-slate-200/80 bg-white hover:shadow-md transition-all">
            <CardContent className="p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <Typography variant="caption" className="text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  Items / Units Sold
                </Typography>
                <div className="w-10 h-10 rounded-xl bg-emerald-100/80 text-emerald-600 flex items-center justify-center shadow-xs">
                  <ShoppingBag />
                </div>
              </div>
              <Typography variant="h5" className="font-extrabold text-slate-900 mt-2 text-xl sm:text-2xl lg:text-3xl">
                {currentStats?.totalItemsSold || 0}
              </Typography>
              <Typography variant="caption" className="text-slate-500 mt-2 block text-xs">
                Last year: {compareStats?.totalItemsSold || 0} items
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <Card className="rounded-2xl shadow-xs border border-slate-200/80 bg-white hover:shadow-md transition-all">
            <CardContent className="p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <Typography variant="caption" className="text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  Avg. Ticket Size (AOV)
                </Typography>
                <div className="w-10 h-10 rounded-xl bg-purple-100/80 text-purple-600 flex items-center justify-center shadow-xs">
                  <TrendingUp />
                </div>
              </div>
              <Typography variant="h5" className="font-extrabold text-slate-900 mt-2 text-xl sm:text-2xl lg:text-3xl">
                {formatCurrency(currentStats?.averageOrderValue || 0)}
              </Typography>
              <Typography variant="caption" className="text-slate-500 mt-2 block text-xs">
                Last year: {formatCurrency(compareStats?.averageOrderValue || 0)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Smart Inventory Purchase Recommendations Banner */}
      {recommendedPurchases.length > 0 && (
        <Box className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/90 rounded-2xl p-4 sm:p-5 mb-4 sm:mb-6 shadow-xs">
          <div className="flex items-center gap-2 text-amber-950 font-bold mb-3 text-xs sm:text-sm">
            <Inventory2 className="text-amber-700" />
            <span>Recommended Inventory Purchase Orders (Advance Festival Stocking):</span>
          </div>
          <Grid container spacing={2}>
            {recommendedPurchases.map((rec) => (
              <Grid size={{ xs: 12, sm: 6, lg: 3 }} key={rec._id}>
                <div className="bg-white p-3.5 rounded-xl border border-amber-200/80 shadow-xs hover:border-amber-300 transition-all">
                  <div className="font-bold text-slate-900 text-xs sm:text-sm truncate">{rec.name}</div>
                  <div className="text-[11px] text-slate-500">{rec.category}</div>
                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-600">
                      Sold last fest: <strong>{rec.prevQty} pcs</strong>
                    </span>
                    <span className="text-xs font-bold text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded-lg">
                      Order: {rec.suggestedOrderQty} pcs
                    </span>
                  </div>
                </div>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* Main Tabs (Product Sales & YoY | Daily Trend | Customer Outreach) */}
      <Box className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
        <Box className="border-b border-slate-200 px-3 sm:px-4 pt-2 bg-slate-50/50">
          <Tabs
            value={activeTab}
            onChange={(_, val) => setActiveTab(val)}
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
          >
            <Tab label="Product Sales & YoY Comparison" className="normal-case font-bold text-xs sm:text-sm" />
            <Tab label="Daily Sales Trend (Festival Days)" className="normal-case font-bold text-xs sm:text-sm" />
            <Tab label="Top Festive Customers (Marketing Broadcast)" className="normal-case font-bold text-xs sm:text-sm" />
          </Tabs>
        </Box>

        {/* Tab 0: Product Comparison */}
        {activeTab === 0 && (
          <Box className="p-3 sm:p-5">
            {/* Filter and Search Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-4">
              <TextField
                size="small"
                placeholder="Search product or SKU..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search className="text-slate-400 text-sm" />
                    </InputAdornment>
                  ),
                }}
                className="w-full sm:w-72 bg-slate-50/80 rounded-xl"
              />

              <div className="flex items-center gap-2 self-end sm:self-auto w-full sm:w-auto">
                <FilterAlt className="text-slate-400 text-sm" />
                <Typography variant="body2" className="text-slate-600 text-xs whitespace-nowrap">
                  Category:
                </Typography>
                <Select
                  size="small"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full sm:min-w-[160px] text-xs bg-slate-50/80 rounded-xl"
                >
                  {categories.map((c) => (
                    <MenuItem key={c} value={c} className="text-xs">
                      {c}
                    </MenuItem>
                  ))}
                </Select>
              </div>
            </div>

            {/* Table with responsive horizontal overflow */}
            <div className="overflow-x-auto rounded-xl border border-slate-200/80">
              <table className="w-full text-left border-collapse text-xs sm:text-sm min-w-[760px]">
                <thead>
                  <tr className="bg-slate-100/80 text-slate-700 text-[11px] sm:text-xs uppercase font-bold tracking-wider">
                    <th className="p-3 sm:p-3.5">Product Name & Category</th>
                    <th className="p-3 sm:p-3.5 text-right">Unit Price</th>
                    <th className="p-3 sm:p-3.5 text-center">
                      Qty Sold ({selectedYear})
                    </th>
                    <th className="p-3 sm:p-3.5 text-center">
                      Qty Sold ({compareYear})
                    </th>
                    <th className="p-3 sm:p-3.5 text-right">
                      Sales Revenue ({selectedYear})
                    </th>
                    <th className="p-3 sm:p-3.5 text-center">YoY Demand</th>
                    <th className="p-3 sm:p-3.5">Stock Recommendation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredProducts.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-12 text-slate-400 text-xs sm:text-sm">
                        {isLoading ? (
                          <div className="flex items-center justify-center gap-2">
                            <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                            <span>Loading festival analytics...</span>
                          </div>
                        ) : (
                          "No festival sales data found for the selected period."
                        )}
                      </td>
                    </tr>
                  ) : (
                    filteredProducts.map((p) => (
                      <tr key={p._id} className="hover:bg-slate-50/90 transition-colors">
                        <td className="p-3 sm:p-3.5">
                          <div className="font-bold text-slate-900">{p.name}</div>
                          <div className="text-[11px] text-slate-500">
                            {p.category} • SKU: {p.sku}
                          </div>
                        </td>
                        <td className="p-3 sm:p-3.5 text-right font-medium text-slate-700">
                          {formatCurrency(p.unitPrice)}
                        </td>
                        <td className="p-3 sm:p-3.5 text-center font-bold text-slate-900">
                          {p.currentQty}
                        </td>
                        <td className="p-3 sm:p-3.5 text-center text-slate-500 font-medium">
                          {p.prevQty}
                        </td>
                        <td className="p-3 sm:p-3.5 text-right font-bold text-emerald-600">
                          {formatCurrency(p.currentRevenue)}
                        </td>
                        <td className="p-3 sm:p-3.5 text-center">
                          {p.qtyGrowth >= 0 ? (
                            <span className="inline-flex items-center text-emerald-600 font-bold text-xs">
                              <TrendingUp className="text-sm mr-0.5" /> +{p.qtyGrowth}%
                            </span>
                          ) : (
                            <span className="inline-flex items-center text-rose-600 font-bold text-xs">
                              <TrendingDown className="text-sm mr-0.5" /> {p.qtyGrowth}%
                            </span>
                          )}
                        </td>
                        <td className="p-3 sm:p-3.5">
                          <div className="flex flex-col gap-1">
                            <div>{getRecommendationBadge(p.stockRecommendation)}</div>
                            <span className="text-[11px] text-slate-500 leading-tight">
                              {p.recommendationReason}
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Box>
        )}

        {/* Tab 1: Daily Trend */}
        {activeTab === 1 && (
          <Box className="p-3 sm:p-5">
            <Typography variant="subtitle2" className="text-slate-800 font-bold mb-3 text-xs sm:text-sm">
              Daily Sales Volume during Festival Days:
            </Typography>
            {analytics?.dailyTrend?.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-xs sm:text-sm">
                No daily sales logs for this festival.
              </div>
            ) : (
              <div className="space-y-3">
                {analytics?.dailyTrend?.map((d, index) => {
                  const maxSales = Math.max(...(analytics.dailyTrend.map((item) => item.sales) || [1]));
                  const pct = Math.round((d.sales / (maxSales || 1)) * 100);
                  return (
                    <div key={d.date} className="p-3 sm:p-4 bg-slate-50/80 rounded-xl border border-slate-200/80">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2 text-xs sm:text-sm">
                        <span className="font-bold text-slate-900">
                          Day {index + 1} ({FormatDate(d.date)})
                        </span>
                        <div className="flex items-center gap-3">
                          <span className="text-slate-600 text-xs">{d.orders} orders</span>
                          <span className="font-bold text-emerald-700">{formatCurrency(d.sales)}</span>
                        </div>
                      </div>
                      <div className="w-full bg-slate-200/80 h-2.5 rounded-full overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-orange-500 to-amber-500 h-full rounded-full transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Box>
        )}

        {/* Tab 2: Customer Outreach */}
        {activeTab === 2 && (
          <Box className="p-3 sm:p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <Typography variant="subtitle2" className="text-slate-900 font-bold text-xs sm:text-sm">
                  Top Festival Shoppers & WhatsApp Campaign List
                </Typography>
                <Typography variant="caption" className="text-slate-500 text-xs">
                  Send personalized festive discount coupons and greetings directly on WhatsApp to high-value shoppers!
                </Typography>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200/80">
              <table className="w-full text-left border-collapse text-xs sm:text-sm min-w-[650px]">
                <thead>
                  <tr className="bg-slate-100/80 text-slate-700 text-[11px] sm:text-xs uppercase font-bold tracking-wider">
                    <th className="p-3 sm:p-3.5">Customer Name</th>
                    <th className="p-3 sm:p-3.5">Phone</th>
                    <th className="p-3 sm:p-3.5 text-center">Festival Orders</th>
                    <th className="p-3 sm:p-3.5 text-right">Total Spent</th>
                    <th className="p-3 sm:p-3.5 text-center">Quick Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {analytics?.topCustomers?.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-10 text-slate-400 text-xs sm:text-sm">
                        No customer purchase records found during this festival.
                      </td>
                    </tr>
                  ) : (
                    analytics?.topCustomers?.map((c) => {
                      const cleanPhone = c.whatsapp.replace(/[^0-9]/g, "");
                      const festivalName = analytics?.selectedEventName || "Festival";
                      const msg = encodeURIComponent(
                        `Hello ${c.name}! Wishing you a joyous ${festivalName}! We have exclusive festive offers waiting for you at our store. Visit us soon!`
                      );
                      const waUrl = `https://wa.me/${cleanPhone}?text=${msg}`;

                      return (
                        <tr key={c._id} className="hover:bg-slate-50 transition-colors">
                          <td className="p-3 sm:p-3.5 font-bold text-slate-900">{c.name}</td>
                          <td className="p-3 sm:p-3.5 text-slate-600">{c.phone}</td>
                          <td className="p-3 sm:p-3.5 text-center font-bold text-slate-700">{c.ordersCount}</td>
                          <td className="p-3 sm:p-3.5 text-right font-bold text-emerald-600">
                            {formatCurrency(c.totalSpent)}
                          </td>
                          <td className="p-3 sm:p-3.5 text-center">
                            {cleanPhone ? (
                              <Button
                                size="small"
                                variant="contained"
                                color="success"
                                startIcon={<WhatsApp />}
                                href={waUrl}
                                target="_blank"
                                className="normal-case text-xs rounded-full py-1 px-3 shadow-none hover:shadow"
                              >
                                Send Festive Wish
                              </Button>
                            ) : (
                              <span className="text-xs text-slate-400">No phone</span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </Box>
        )}
      </Box>

      {/* Add Custom Event Modal - Completely Fixed Layout & Responsive */}
      <Dialog
        open={openModal}
        onClose={() => setOpenModal(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "20px",
            p: { xs: 1, sm: 2 },
          },
        }}
      >
        <DialogTitle className="font-bold text-slate-900 flex items-center gap-2 pb-1">
          <div className="w-8 h-8 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center">
            <EventNote fontSize="small" />
          </div>
          <span>Add Custom Festival / Promotional Event</span>
        </DialogTitle>
        <DialogContent className="pt-3">
          <div className="flex flex-col gap-4">
            <div>
              <TextField
                fullWidth
                label="Event / Festival Name *"
                placeholder={`e.g. Summer Mega Sale ${currentCalendarYear}`}
                value={customForm.name}
                onChange={(e) => setCustomForm({ ...customForm, name: e.target.value })}
                size="small"
              />
            </div>

            <div>
              <TextField
                fullWidth
                label="Unique Tag *"
                placeholder="e.g. SUMMER_SALE"
                value={customForm.tag}
                onChange={(e) => setCustomForm({ ...customForm, tag: e.target.value })}
                size="small"
              />
              <p className="text-[11px] text-slate-500 mt-1 pl-1">
                Uppercase identifier used for grouping Year-on-Year history (e.g. SUMMER_SALE)
              </p>
            </div>

            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Start Date *"
                  type="date"
                  InputLabelProps={{ shrink: true }}
                  value={customForm.startDate}
                  onChange={(e) => setCustomForm({ ...customForm, startDate: e.target.value })}
                  size="small"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="End Date *"
                  type="date"
                  InputLabelProps={{ shrink: true }}
                  value={customForm.endDate}
                  onChange={(e) => setCustomForm({ ...customForm, endDate: e.target.value })}
                  size="small"
                />
              </Grid>
            </Grid>

            <div>
              <TextField
                fullWidth
                label="Description / Notes"
                placeholder="Optional promotional details or customer targets..."
                value={customForm.description}
                onChange={(e) => setCustomForm({ ...customForm, description: e.target.value })}
                multiline
                rows={2}
                size="small"
              />
            </div>
          </div>
        </DialogContent>
        <DialogActions className="p-4 pt-2 gap-2">
          <Button
            onClick={() => setOpenModal(false)}
            color="inherit"
            className="normal-case text-slate-600 rounded-xl"
          >
            Cancel
          </Button>
          <Button
            onClick={handleCreateEvent}
            variant="contained"
            className="bg-indigo-600 hover:bg-indigo-500 normal-case rounded-xl font-bold px-5 shadow-md"
          >
            Save Festival Event
          </Button>
        </DialogActions>
      </Dialog>

      {/* Customize Store Festival Dates Dialog */}
      <Dialog
        open={openEditDatesModal}
        onClose={() => setOpenEditDatesModal(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ className: "rounded-2xl p-2" }}
      >
        <DialogTitle className="font-bold text-slate-800 text-base flex items-center gap-2 border-b border-slate-100 pb-3">
          <CalendarMonth className="text-orange-500" /> Customize Festival Dates
        </DialogTitle>
        <DialogContent className="pt-4">
          <div className="space-y-4 pt-1">
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-900 leading-relaxed">
              <span className="font-bold">💡 Custom Branch Festival Period:</span>
              <p className="mt-1">
                You can define your own start and end dates for <b>{analytics?.selectedEventName || selectedTag} ({selectedYear})</b>.
                Year-on-Year (YoY) comparison will automatically align against the exact same date window shifted by -1 year ({selectedYear - 1}).
              </p>
            </div>

            <div>
              <TextField
                fullWidth
                label="Festival Name"
                value={editDatesForm.name}
                onChange={(e) => setEditDatesForm({ ...editDatesForm, name: e.target.value })}
                size="small"
              />
            </div>

            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Start Date *"
                  type="date"
                  InputLabelProps={{ shrink: true }}
                  value={editDatesForm.startDate}
                  onChange={(e) => setEditDatesForm({ ...editDatesForm, startDate: e.target.value })}
                  size="small"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="End Date *"
                  type="date"
                  InputLabelProps={{ shrink: true }}
                  value={editDatesForm.endDate}
                  onChange={(e) => setEditDatesForm({ ...editDatesForm, endDate: e.target.value })}
                  size="small"
                />
              </Grid>
            </Grid>

            <div>
              <TextField
                fullWidth
                label="Branch Notes (Optional)"
                placeholder="e.g. Navratri special 10-day store promotion"
                value={editDatesForm.description}
                onChange={(e) => setEditDatesForm({ ...editDatesForm, description: e.target.value })}
                multiline
                rows={2}
                size="small"
              />
            </div>
          </div>
        </DialogContent>
        <DialogActions className="p-4 pt-2 gap-2 flex justify-between">
          <div>
            {analytics?.isCustomDates && (
              <Button
                onClick={handleResetDates}
                color="error"
                variant="outlined"
                className="normal-case rounded-xl text-xs font-bold"
              >
                Reset to Standard
              </Button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              onClick={() => setOpenEditDatesModal(false)}
              color="inherit"
              className="normal-case text-slate-600 rounded-xl text-xs"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveCustomDates}
              variant="contained"
              className="bg-orange-500 hover:bg-orange-600 text-white normal-case rounded-xl font-bold px-4 shadow-md text-xs"
            >
              Save Store Dates
            </Button>
          </div>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default FestivalAnalytics;
