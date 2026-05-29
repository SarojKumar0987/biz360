// services/useUserProgramList.ts

import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { useAppAlert } from "@/app/context/AlertContext";
import { getAllProgram } from "@/store/slices/admin/programSlice";
import { getbusinessId, getLoginSource } from "@/utility/siteConfig";
import { handleJoinProgram } from "../../program/handleJoinProgram";

export const useUserProgram = () => {
  const dispatch = useDispatch<any>();
  const router = useRouter();
  const { showAlert } = useAppAlert();

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchText, setSearchText] = useState("");
  const [loginSource, setLoginSource] = useState<string | null>(null);
  const [businessId, setBusinessId] = useState<string | null>(null);
  const [detailsVisible, setDetailsVisible] = useState(false);
  const [selectedId, setSelectedId] = useState<any>(null);

  const [isLoading, setIsLoading] = useState(false);
  const { list, pagination, loading, error } = useSelector(
    (state: any) => state.program,
  );

  const isAdmin = loginSource === "admin_login";

  useEffect(() => {
    dispatch(
      getAllProgram({
        page: currentPage,
        perPage: pageSize,
        search: searchText,
      }),
    );
  }, [dispatch, currentPage, pageSize, searchText]);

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

  const handleJoin = (id: string) => {
    handleJoinProgram({
      id,
      dispatch,
      showAlert,
      router,
      setLoading: setIsLoading,
    });
  };

  return {
    list,
    pagination,
    loading,
    error,
    isAdmin,
    businessId,

    currentPage,
    pageSize,
    searchText,

    setCurrentPage,
    setPageSize,
    setSearchText,

    handleJoin,
    setSelectedId,
    setDetailsVisible,
    selectedId,
    detailsVisible,
  };
};
