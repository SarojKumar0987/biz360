import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";

import FilterBar from "@/app/dashboard/sales-invoices/components/FilterBar";
import CustomPagination from "@/components/custom/CustomPagination";
import CustomTable from "@/components/custom/CustomTable";
import { getAllProgram } from "@/store/slices/admin/programSlice";
import { fetchInviteList } from "@/store/slices/programInviteSlice";
import { PROGRAM_TYPE_OPTIONS } from "@/utility/siteConfig";

interface InviteData {
  invite_id: string;
  token: string;
  email: string;
  phone: string;
  expiry_date: string;
  max_usage: number;
  used_count: number;
  auto_approve: boolean;
  status: string;
  created_at: string;
}

const InviteList = () => {
  const dispatch = useDispatch<any>();
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  const [filters, setFilters] = useState<Record<string, any>>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const { inviteList, pagination, listLoading, error } = useSelector(
    (state: any) => state.programInvite,
  );
  const { list: programList } = useSelector((state: any) => state.program);

  const programOptions = useMemo(() => {
    if (!programList?.length) return [];
    return programList.map((p: any) => ({
      label: p.program_name,
      value: p.program_id,
    }));
  }, [programList]);

  const filtersConfig: any = [
    {
      key: "program_type",
      label: "Program Type",
      type: "select",
      options: PROGRAM_TYPE_OPTIONS,
    },
    {
      key: "program_id",
      label: "Program Name",
      type: "single_select",
      options: programOptions || [],
    },
  ];

  /* ---------------- DATE FORMAT ---------------- */
  const formatLocalDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const formatDate = (date?: string | null) => {
    if (!date) return "-";
    const d = new Date(date);
    return `${String(d.getDate()).padStart(2, "0")}-${String(
      d.getMonth() + 1,
    ).padStart(2, "0")}-${d.getFullYear()}`;
  };

  /* ---------------- FILTER CHANGE HANDLER ---------------- */
  const handleFilterChange = (key: string, value: any) => {
    setFilters((prev) => {
      if (key === "program_type") {
        return { ...prev, program_type: value, program_id: undefined };
      }
      return { ...prev, [key]: value };
    });

    setCurrentPage(1);
  };

  /* ---------------- BUILD API FILTERS ---------------- */
  const buildApiFilters = (filters: Record<string, any>) => {
    const params: Record<string, any> = {};

    if (filters.search) params.search = filters.search;
    if (filters.status) params.status = filters.status;

    if (filters.auto_approve !== undefined) {
      params.auto_approve = filters.auto_approve;
    }

    if (filters.expiry_from instanceof Date) {
      params.expiry_from = formatLocalDate(filters.expiry_from);
    }

    if (filters.expiry_to instanceof Date) {
      params.expiry_to = formatLocalDate(filters.expiry_to);
    }

    return params;
  };

  /* ---------------- FETCH INVITES ---------------- */
  useEffect(() => {
    if (!filters.program_id) return;

    const apiFilters = buildApiFilters(filters);

    dispatch(
      fetchInviteList({
        program_id: filters.program_id,
        params: {
          page: currentPage,
          per_page: pageSize,
          ...apiFilters,
        },
      }),
    );
  }, [currentPage, pageSize, filters]);

  useEffect(() => {
    if (!filters.program_type) return;

    dispatch(getAllProgram({ program_type: filters.program_type }));
  }, [filters.program_type]);

  /* ---------------- TABLE DATA ---------------- */
  const tableData: InviteData[] = inviteList || [];

  /* ---------------- TABLE COLUMNS ---------------- */
  const columns = [
    { header: "Token", accessor: "token" },
    { header: "Email", accessor: "email" },
    { header: "Phone", accessor: "phone" },

    {
      header: "Usage",
      accessor: "used_count",
      render: (_: any, row: InviteData) => (
        <Text className="font-medium">
          {row.used_count} / {row.max_usage}
        </Text>
      ),
    },
    {
      header: "Auto Approve",
      accessor: "auto_approve",
      render: (value: boolean) => (
        <Text
          className={`font-medium ${
            value ? "text-green-600" : "text-gray-500"
          }`}
        >
          {value ? "Yes" : "No"}
        </Text>
      ),
    },
    {
      header: "Expiry Date",
      accessor: "expiry_date",
      render: (_: any, row: InviteData) => formatDate(row.expiry_date),
    },
    {
      header: "Status",
      accessor: "status",
      render: (value: string) => (
        <Text
          className={`font-semibold ${
            value === "ACTIVE" ? "text-green-600" : "text-red-600"
          }`}
        >
          {value}
        </Text>
      ),
    },
    {
      header: "Created",
      accessor: "created_at",
      render: (_: any, row: InviteData) => formatDate(row.created_at),
    },
  ];

  /* ---------------- UI ---------------- */
  return (
    <ScrollView className="flex-1">
      <View className="mb-6">
        <Text className="text-2xl font-semibold text-gray-900">
          Invite List
        </Text>
      </View>

      <FilterBar
        isMoreFilter={false}
        filters={filtersConfig}
        values={filters}
        onChange={handleFilterChange}
      />

      <CustomPagination
        currentPage={currentPage}
        totalPages={pagination?.last_page || 1}
        pageSize={pageSize}
        onPageChange={(page) => setCurrentPage(page)}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setCurrentPage(1);
        }}
      />

      <View
        className={`bg-white rounded-xl shadow-sm border border-gray-200 ${
          isTablet ? "p-6 mt-6" : "p-4 mt-4"
        }`}
      >
        {listLoading ? (
          <ActivityIndicator size="large" color="#3b82f6" />
        ) : filters.program_id ? (
          tableData.length > 0 ? (
            <CustomTable columns={columns} data={tableData} />
          ) : (
            <Text className="text-center text-gray-500 py-6">
              No invites found
            </Text>
          )
        ) : (
          <Text className="text-center text-gray-500 py-6">
            Please select program filters
          </Text>
        )}
      </View>
    </ScrollView>
  );
};

export default InviteList;
