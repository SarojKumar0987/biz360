import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";

import CustomButton from "@/components/custom/CustomButton";
import CustomPagination from "@/components/custom/CustomPagination";
import CustomTable from "@/components/custom/CustomTable";
import { getAllProgram } from "@/store/slices/admin/programSlice";
import { inviteUsearInProgram } from "@/store/slices/programInviteSlice";
import {
  getbusinessId,
  getLoginSource,
  PROGRAM_TYPE_OPTIONS,
} from "@/utility/siteConfig";
import { useAppAlert } from "../context/AlertContext";
import InviteProgramModal from "./program/InviteProgramModal";
import ProgramDetailsModal from "./program/ProgramDetailsModal";
import ProgramSchemeModal from "./program/ProgramSchemeModal";
import FilterBar from "./sales-invoices/components/FilterBar";
import ReusableModal from "./sales-invoices/components/modal/ReusableModal";

interface ProgramData {
  id: string;
  anchor_id: string;
  program_code: string;
  program_name: string;
  program_type: string;
  visibility: string;
  status: string;
  start_date: string;
  end_date: string | null;
  is_default: boolean;
  created_at: string;
}

type ModalState =
  | { type: null }
  | { type: "invite"; programId: string }
  | { type: "details"; programId: string }
  | { type: "scheme"; programId: string; schemeType: string };

const ProgramList: React.FC = () => {
  const dispatch = useDispatch<any>();
  const router = useRouter();
  const { showAlert } = useAppAlert();
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  /* -------------------- Local State -------------------- */
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [filters, setFilters] = useState<Record<string, any>>({});
  const [loginSource, setLoginSource] = React.useState<string | null>(null);
  const [businessId, setBusinessId] = useState<string | null>(null);
  const [modal, setModal] = useState<ModalState>({ type: null });

  /* -------------------- Redux State -------------------- */
  const { list, pagination, loading, error } = useSelector(
    (state: any) => state.program,
  );

  /* -------------------- Filter Config -------------------- */
  const filtersConfig: any = [
    { key: "search", label: "Search Program", type: "search" },
    {
      key: "program_type",
      label: "Program Type",
      type: "select",
      options: PROGRAM_TYPE_OPTIONS,
    },
    {
      key: "status",
      label: "Status",
      type: "select",
      options: [
        { label: "Active", value: "ACTIVE" },
        { label: "Inactive", value: "INACTIVE" },
      ],
    },
    {
      key: "fromDate",
      label: "Start Date From",
      type: "dateRange",
    },
    {
      key: "toDate",
      label: "Start Date To",
      type: "dateRange",
    },
  ];

  const fetchPrograms = useCallback(() => {
    const apiFilters = buildApiFilters(filters);

    dispatch(
      getAllProgram({
        page: currentPage,
        perPage: pageSize,
        ...apiFilters,
      }),
    );
  }, [dispatch, currentPage, pageSize, filters]);

  /* -------------------- API CALL -------------------- */
  useEffect(() => {
    fetchPrograms();
  }, [fetchPrograms]);

  /* -------------------- Pagination Data -------------------- */
  const rawList = list || [];
  const totalPages = pagination?.last_page || 1;

  /* -------------------- Table Data Mapping -------------------- */
  const tableData: ProgramData[] = rawList.map((item: any) => ({
    id: item.program_id,
    anchor_id: item.anchor_id,
    program_code: item.program_code,
    program_name: item.program_name,
    program_type: item.program_type,
    visibility: item.visibility,
    status: item.program_status,
    is_anchor: (item.anchor_id === businessId) === true,
    start_date: item.start_date,
    end_date: item.end_date,
    created_at: item.created_at,
  }));

  const formatDate = (date?: string | null) => {
    if (!date) return "-";
    const d = new Date(date);
    return `${String(d.getDate()).padStart(2, "0")}-${String(
      d.getMonth() + 1,
    ).padStart(2, "0")}-${d.getFullYear()}`;
  };

  const handleNavigate = (
    id?: string,
    mode: "create" | "invite" | "edit" | "view" = "create",
  ) => {
    if (!id && mode === "create") {
      router.push("/dashboard/createProgram?mode=create");
      return;
    }

    if (!id) return;

    if (mode === "invite") {
      openModal("invite", id);
      return;
    }

    if (mode === "view") {
      openModal("details", id);
      return;
    }

    if (mode === "edit") {
      router.push(`/dashboard/createProgram?id=${id}&mode=edit`);
    }
  };

  const buildApiFilters: any = (filters: Record<string, any>) => {
    const params: Record<string, any> = {};

    if (filters.search) params.search = filters.search;
    if (filters.program_type) params.program_type = filters.program_type;
    if (filters.status) params.status = filters.status;

    // start_date
    if (filters.fromDate?.from instanceof Date) {
      params.start_date = formatLocalDate(filters.fromDate.from);
    }

    // end_date
    if (filters.toDate?.from instanceof Date) {
      params.end_date = formatLocalDate(filters.toDate.from);
    }

    return params;
  };

  const formatLocalDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  /* -------------------- Table Columns -------------------- */
  const columns = [
    { header: "Actions", accessor: "id" },
    { header: "Program Code", accessor: "program_code" },
    { header: "Program Name", accessor: "program_name" },
    { header: "Type", accessor: "program_type" },
    {
      header: "Anchor",
      accessor: "is_anchor",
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
    { header: "Visibility", accessor: "visibility" },
    {
      header: "Status",
      accessor: "status",
      render: (value: string) => (
        <Text
          className={`font-medium ${
            value === "ACTIVE" ? "text-green-600" : "text-red-600"
          }`}
        >
          {value}
        </Text>
      ),
    },
    {
      header: "Start Date",
      accessor: "start_date",
      render: (_: any, row: ProgramData) => formatDate(row.start_date),
    },
    {
      header: "End Date",
      accessor: "end_date",
      render: (_: any, row: ProgramData) => formatDate(row.end_date),
    },
  ];

  const isAdmin = loginSource === "admin_login";

  useEffect(() => {
    (async () => {
      const [loginSrc, bizId] = await Promise.all([
        getLoginSource(),
        getbusinessId(),
      ]);
      setLoginSource(loginSrc);
      setBusinessId(bizId);
    })();
  }, []);

  const openModal = (
    type: ModalState["type"],
    programId?: string,
    schemeType?: string,
  ) => {
    if (!type) return setModal({ type: null });

    if (type === "invite") setModal({ type, programId: programId! });
    if (type === "details") setModal({ type, programId: programId! });
    if (type === "scheme")
      setModal({ type, programId: programId!, schemeType: schemeType! });
  };

  const getCustomActions = useCallback(
    (row: ProgramData) => {
      const canEdit =
        isAdmin ||
        (row.anchor_id && businessId && row.anchor_id === businessId);

      return [
        {
          label: "View",
          icon: "eye-outline",
          onPress: () => openModal("details", row.id),
        },
        ...(canEdit
          ? [
              {
                label: "Edit",
                icon: "create-outline",
                onPress: () =>
                  router.push(
                    `/dashboard/createProgram?id=${row.id}&mode=edit`,
                  ),
              },
              {
                label: "Invite Member",
                icon: "person-add-outline",
                onPress: () => openModal("invite", row.id),
              },
            ]
          : []),
      ];
    },
    [isAdmin, businessId],
  );

  const formatDateTime = (date: Date) => {
    const pad = (n: number) => String(n).padStart(2, "0");

    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
      date.getDate(),
    )} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(
      date.getSeconds(),
    )}`;
  };

  const handleSendInvite = async (data: any) => {
    if (modal.type !== "invite") return;

    const payload: any = {
      program_id: modal.programId,
      email: data.email,
      phone: data.phone,
      expiry_date: formatDateTime(data.expiryDate),
      max_usage: Number(data.maxUsage),
      auto_approve: data.autoApprove,
      status: "ACTIVE",
    };

    const res = await dispatch(inviteUsearInProgram(payload));

    setModal({ type: null });
    fetchPrograms();

    setTimeout(() => {
      showAlert({
        type: res.payload.status ? "success" : "error",
        message: res.payload.status
          ? res.payload.message
          : "Invite failed. Please try again.",
      });
    }, 100);
  };

  /* -------------------- UI -------------------- */
  return (
    <ScrollView className="flex-1">
      {/* ERROR STATE */}
      {error && (
        <View className="bg-red-50 border border-red-200 p-4 rounded-lg mb-4">
          <Text className="text-red-600 text-center font-medium">{error}</Text>
        </View>
      )}

      {/* HEADER */}
      <View className="flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
        <View className="flex-row items-center gap-2 mt-1">
          <Text className="text-2xl font-semibold text-gray-900">
            Program List
          </Text>
        </View>

        {isAdmin && (
          <CustomButton
            title="Add New"
            iconName="add"
            gradient
            onPress={() => handleNavigate()}
          />
        )}
      </View>

      {/* FILTER BAR */}
      <FilterBar
        isMoreFilter={false}
        filters={filtersConfig}
        values={filters}
        onChange={(key: any, value: any) => {
          setCurrentPage(1);
          setFilters((prev) => ({ ...prev, [key]: value }));
        }}
      />

      {/* PAGINATION */}
      <CustomPagination
        currentPage={currentPage}
        totalPages={totalPages}
        pageSize={pageSize}
        onPageChange={(page) => setCurrentPage(page)}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setCurrentPage(1);
        }}
      />

      {/* TABLE */}
      <View
        className={`bg-white rounded-xl shadow-sm border border-gray-200 ${
          isTablet ? "p-6 mt-6" : "p-4 mt-4"
        }`}
      >
        {loading ? (
          <ActivityIndicator size="large" color="#3b82f6" />
        ) : tableData.length > 0 ? (
          <CustomTable
            columns={columns}
            data={tableData}
            getCustomActions={getCustomActions}
          />
        ) : (
          <Text className="text-center text-gray-500 py-6">
            No programs found
          </Text>
        )}
      </View>

      {/* INVITE MODAL */}
      {modal.type === "invite" && (
        <InviteProgramModal
          visible
          onClose={() => setModal({ type: null })}
          onSubmit={handleSendInvite}
        />
      )}

      {/* DETAILS MODAL */}
      {modal.type === "details" && (
        <ProgramDetailsModal
          id={modal.programId}
          visible
          onClose={() => setModal({ type: null })}
          formatDate={formatDate}
          handleAdd={(type, id) =>
            openModal("scheme", id, type === "SCHEMES" ? "schemes" : "campaign")
          }
        />
      )}

      {/* SCHEME / CAMPAIGN MODAL */}
      {modal.type === "scheme" && (
        <ReusableModal visible onClose={() => setModal({ type: null })}>
          <ProgramSchemeModal
            visible
            onClose={() => setModal({ type: null })}
            onSuccess={fetchPrograms}
            mode="create"
            type={modal.schemeType}
            program_id={modal.programId}
          />
        </ReusableModal>
      )}
    </ScrollView>
  );
};

export default ProgramList;
