// services/useAdminProgramList.ts

import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { useAppAlert } from "@/app/context/AlertContext";
import { getAllProgram } from "@/store/slices/admin/programSlice";
import { inviteUsearInProgram } from "@/store/slices/programInviteSlice";
import { getbusinessId, getLoginSource } from "@/utility/siteConfig";
import { getProgramActions } from "../config/adminGetActions";

export const useAdminProgram = () => {
  const dispatch = useDispatch<any>();
  const router = useRouter();
  const { showAlert } = useAppAlert();

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [filters, setFilters] = useState<Record<string, any>>({});
  const [loginSource, setLoginSource] = useState<string | null>(null);
  const [businessId, setBusinessId] = useState<string | null>(null);
  const [modal, setModal] = useState<any>({ type: null });

  const { list, pagination, loading, error } = useSelector(
    (state: any) => state.program,
  );

  const isAdmin = loginSource === "admin_login";

  const buildApiFilters = (filters: any) => {
    const params: any = {};

    if (filters.search) params.search = filters.search;
    if (filters.program_type) params.program_type = filters.program_type;
    if (filters.status) params.status = filters.status;

    if (filters.fromDate?.from instanceof Date) {
      params.start_date = formatLocalDate(filters.fromDate.from);
    }

    if (filters.toDate?.from instanceof Date) {
      params.end_date = formatLocalDate(filters.toDate.from);
    }

    return params;
  };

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

  useEffect(() => {
    fetchPrograms();
  }, [fetchPrograms]);

  useEffect(() => {
    (async () => {
      const loginSrc = await getLoginSource();
      setLoginSource(loginSrc);

      if (loginSrc === "user_login") {
        const bizId = await getbusinessId();
        setBusinessId(bizId);
      }
    })();
  }, []);

  const getCustomActions = (row: any) => {
    return getProgramActions({
      row,
      isAdmin,
      businessId,
      router,
      openModal,
    });
  };

  const formatDate = (date?: string | null) => {
    if (!date) return "-";
    const d = new Date(date);
    return `${String(d.getDate()).padStart(2, "0")}-${String(
      d.getMonth() + 1,
    ).padStart(2, "0")}-${d.getFullYear()}`;
  };

  const formatLocalDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const openModal = (type: any, programId?: string, schemeType?: string) => {
    if (!type) return setModal({ type: null });

    if (type === "invite") setModal({ type, programId });
    if (type === "details") setModal({ type, programId });
    if (type === "scheme") setModal({ type, programId, schemeType });
  };

  const handleNavigate = (id?: string, mode: any = "create") => {
    if (!id && mode === "create") {
      router.push("/dashboard/createProgram?mode=create");
      return;
    }

    if (!id) return;

    if (mode === "invite") return openModal("invite", id);
    if (mode === "view") return openModal("details", id);

    if (mode === "edit") {
      router.push(`/dashboard/createProgram?id=${id}&mode=edit`);
    }
  };

  const handleSendInvite = async (data: any) => {
    if (modal.type !== "invite") return;

    const payload: any = {
      program_id: modal.programId,
      email: data.email,
      phone: data.phone,
      expiry_date: new Date(data.expiryDate).toISOString(),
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

  return {
    list,
    pagination,
    loading,
    error,
    isAdmin,
    businessId,
    modal,

    currentPage,
    pageSize,
    filters,

    setCurrentPage,
    setPageSize,
    setFilters,
    openModal,

    formatDate,
    handleNavigate,
    getCustomActions,
    handleSendInvite,
  };
};
