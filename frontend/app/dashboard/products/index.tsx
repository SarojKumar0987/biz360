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
import { getAllProducts } from "@/store/slices/productSlice";
import { getbusinessId, getLoginSource } from "@/utility/siteConfig";
import FilterBar from "../sales-invoices/components/FilterBar";

interface ProductData {
  id: string;
  name: string;
  sku: string;
  item_type: string;
  category: string;
  status: string;
  price: number;
  created_at: string;
}

const ProductList: React.FC = () => {
  const dispatch = useDispatch<any>();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  /* -------------------- Local State -------------------- */
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [filters, setFilters] = useState<Record<string, any>>({});
  const [loginSource, setLoginSource] = React.useState<string | null>(null);
  const [businessId, setBusinessId] = useState<string | null>(null);

  /* -------------------- Redux State -------------------- */
  const { list, pagination, loading, error } = useSelector(
    (state: any) => state.product,
  );

  console.log(list, "ttttttttttttttttttt");

  /* -------------------- Filter Config -------------------- */
  const filtersConfig: any = [
    { key: "search", label: "Search Product", type: "search" },
    {
      key: "item_type",
      label: "Item Type",
      type: "select",
      options: [
        { label: "Goods", value: "goods" },
        { label: "Services", value: "services" },
      ],
    },
    {
      key: "status",
      label: "Status",
      type: "select",
      options: [
        { label: "Active", value: "active" },
        { label: "Inactive", value: "inactive" },
      ],
    },
  ];

  /* -------------------- API CALL -------------------- */
  const fetchProducts = useCallback(() => {
    const apiFilters = buildApiFilters(filters);

    dispatch(
      getAllProducts({
        page: currentPage,
        perPage: pageSize,
        ...apiFilters,
      }),
    );
  }, [dispatch, currentPage, pageSize, filters]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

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

  /* -------------------- Pagination Data -------------------- */
  const rawList = list || [];
  const totalPages = pagination?.last_page || 1;

  /* -------------------- Table Data Mapping -------------------- */
  const tableData: ProductData[] = [];

  rawList.forEach((business: any) => {
    (business.products || []).forEach((product: any) => {
      tableData.push({
        id: product.id,
        name: product.name,
        sku: product.sku || "-",
        item_type: product.item_type || "-",
        category: product.category || "-",
        status: product.status || "active",
        price: Number(product.min_price || 0),
        created_at: product.created_at,
      });
    });
  });

  const formatDate = (date?: string | null) => {
    if (!date) return "-";
    const d = new Date(date);
    return `${String(d.getDate()).padStart(2, "0")}-${String(
      d.getMonth() + 1,
    ).padStart(2, "0")}-${d.getFullYear()}`;
  };

  /* -------------------- Navigation -------------------- */
  const handleNavigate = (
    id?: string,
    mode: "create" | "edit" | "view" = "create",
  ) => {
    if (!id && mode === "create") {
      router.push("/dashboard/product-create?mode=create");
      return;
    }
    if (!id) return;

    if (mode === "view") {
      router.push(`/dashboard/product-create?id=${id}&mode=view`);
      return;
    }

    if (mode === "edit") {
      router.push(`/dashboard/product-create?id=${id}&mode=edit`);
    }
  };

  const buildApiFilters: any = (filters: Record<string, any>) => {
    const params: Record<string, any> = {};

    if (filters.search) params.search = filters.search;
    if (filters.item_type) params.item_type = filters.item_type;
    if (filters.status) params.status = filters.status;

    return params;
  };

  /* -------------------- Table Actions -------------------- */
  const getCustomActions = useCallback((row: ProductData) => {
    return [
      {
        label: "View",
        icon: "eye-outline",
        onPress: () => handleNavigate(row.id, "view"),
      },
      {
        label: "Edit",
        icon: "create-outline",
        onPress: () => handleNavigate(row.id, "edit"),
      },
    ];
  }, []);

  /* -------------------- Table Columns -------------------- */
  const columns = [
    { header: "Actions", accessor: "id" },
    { header: "Product Name", accessor: "name" },
    { header: "SKU", accessor: "sku" },
    {
      header: "Type",
      accessor: "item_type",
      render: (value: string) => (
        <Text className="capitalize text-gray-700">{value}</Text>
      ),
    },
    { header: "Category", accessor: "category" },
    {
      header: "Price",
      accessor: "price",
      render: (value: number) => (
        <Text className="font-medium text-gray-900">₹{value}</Text>
      ),
    },
    {
      header: "Status",
      accessor: "status",
      render: (value: string) => (
        <Text
          className={`font-medium capitalize ${
            value === "active" ? "text-green-600" : "text-red-600"
          }`}
        >
          {value}
        </Text>
      ),
    },
  ];

  /* -------------------- UI -------------------- */
  return (
    <ScrollView className="flex-1">
      {/* ERROR STATE */}
      {/* {error && (
        <View className="bg-red-50 border border-red-200 p-4 rounded-lg mb-4">
          <Text className="text-red-600 text-center font-medium">{error}</Text>
        </View>
      )} */}

      {/* HEADER */}
      <View className="flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
        <View className="flex-row items-center gap-2 mt-1">
          <Text className="text-2xl font-semibold text-gray-900">
            Product List
          </Text>
        </View>

        <CustomButton
          title="Add New"
          iconName="add"
          gradient
          onPress={() => handleNavigate()}
        />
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
            No products found
          </Text>
        )}
      </View>
    </ScrollView>
  );
};

export default ProductList;
