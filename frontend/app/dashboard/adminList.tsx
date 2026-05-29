import CustomButton from "@/components/custom/CustomButton";
import CustomPagination from "@/components/custom/CustomPagination";
import CustomTable from "@/components/custom/CustomTable";
import { deleteAdmin, getAllAdmins } from "@/store/slices/admin/adminSlice";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { useAppAlert } from "../context/AlertContext";

interface AdminData {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
  is_verified: boolean;
  created_at: string;
}

const AdminList: React.FC = () => {
  const dispatch = useDispatch<any>();
  const router = useRouter();
  const { showAlert } = useAppAlert();
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const {
    list,
    loading: adminListLoading,
    success,
    error,
  } = useSelector((state: any) => state.admin);

  const tableData: AdminData[] = (list || []).map((item: any) => ({
    id: item.admin_id,
    name: item.name,
    email: item.email,
    phone: item.phone,
    role: item.user_role,
    is_verified: item.is_enabled_2fa === 1,
    created_at: item.created_at,
  }));

  const pagination = { total: 1 };
  const totalPages = pagination.total || 1;

  const formatDate = (isoDate: string): string => {
    const date = new Date(isoDate);
    const day = String(date.getUTCDate()).padStart(2, "0");
    const month = String(date.getUTCMonth() + 1).padStart(2, "0");
    const year = date.getUTCFullYear();
    return `${day}-${month}-${year}`;
  };

  useEffect(() => {
    dispatch(getAllAdmins());
  }, []);

  const handleNavigate = (id?: number) => {
    if (id) {
      // EDIT
      router.push(`/dashboard/createAdmin?id=${id}&mode=edit`);
    } else {
      // CREATE
      router.push("/dashboard/createAdmin?mode=create");
    }
  };

  const handleDelete = async (row: any) => {
    const res: any = await dispatch(deleteAdmin(row.id));

    if (res.meta.requestStatus === "fulfilled") {
      showAlert({
        type: "success",
        message: "Admin deleted successfully",
      });

      // ✅ REFRESH LIST
      dispatch(getAllAdmins());
    } else {
      showAlert({
        type: "error",
        message: res.payload || "Failed to delete admin",
      });
    }
  };

  // TABLE COLUMNS
  const columns = [
    {
      header: "Actions",
      accessor: "id",
    },
    { header: "Name", accessor: "name" },
    { header: "Email", accessor: "email" },
    { header: "Phone", accessor: "phone" },
    {
      header: "Role",
      accessor: "role",
      render: (value: string) =>
        value === "super_admin"
          ? "Super Admin"
          : value === "manager"
            ? "Manager"
            : "Admin",
    },
    {
      header: "Joining Date",
      accessor: "created_at",
      render: (_: string, row: AdminData) => formatDate(row.created_at),
    },
    {
      header: "2FA Enabled",
      accessor: "is_verified",
      render: (value: boolean) => (
        <Text
          className={`font-medium ${value ? "text-green-600" : "text-red-600"}`}
        >
          {value ? "Yes" : "No"}
        </Text>
      ),
    },
  ];

  return (
    <>
      <ScrollView className="flex-1">
        {/* HEADER */}
        <View className="flex-row justify-between items-center mb-4">
          <Text className="text-2xl font-semibold text-gray-900">
            Admin List
          </Text>
          <CustomButton
            title="Add New"
            iconName="add"
            gradient
            onPress={() => handleNavigate()}
          />
        </View>

        {/* Pagination Top */}
        <CustomPagination
          currentPage={currentPage}
          totalPages={totalPages}
          pageSize={pageSize}
          onPageChange={(page: any) => setCurrentPage(page)}
          onPageSizeChange={(size: any) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
        />

        <View
          className={`bg-white rounded-xl shadow-sm border border-gray-200 ${
            isTablet ? "p-6 mt-6" : "p-4 mt-4"
          }`}
        >
          {adminListLoading ? (
            <ActivityIndicator size="large" color="#3b82f6" />
          ) : tableData.length > 0 ? (
            <CustomTable
              columns={columns}
              data={tableData}
              onView={(row) => {
                router.push(`/dashboard/createAdmin?id=${row.id}&mode=view`);
              }}
              onEdit={(row) => {
                router.push(`/dashboard/createAdmin?id=${row.id}&mode=edit`);
              }}
              onDelete={(row) => {
                showAlert({
                  type: "info",
                  message:
                    "Confirm Delete Are you sure you want to delete this admin?",
                  onConfirm: () => handleDelete(row),
                });
              }}
            />
          ) : (
            <Text className="text-center text-gray-500 py-6">
              No records found
            </Text>
          )}
        </View>
      </ScrollView>
    </>
  );
};

export default AdminList;
