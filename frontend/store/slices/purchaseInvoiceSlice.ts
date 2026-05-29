import { authApi } from "@/utility/axiosConfig";
import { getbusinessId } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

/* ================= CREATE / UPDATE INVOICE ================= */

export const createManualPurchaseInvoice: any = createAsyncThunk(
  "purchaseInvoice/create",
  async (payload: FormData, { rejectWithValue }) => {
    try {
      const finalpayload = {
        buyer_business_id: await getbusinessId(),
        ...payload,
      };
      const res = await authApi.post(
        "/user/invoice/create-seller",
        finalpayload,
      );
      return res.data;
    } catch (e: any) {
      return rejectWithValue(e?.response?.data);
    }
  },
);

export const updateManualPurchaseInvoice = createAsyncThunk(
  "purchaseInvoice/update",
  async (
    { id, payload }: { id: number | string; payload: FormData },
    { rejectWithValue },
  ) => {
    try {
      const finalpayload = {
        buyer_business_id: await getbusinessId(),
        ...payload,
      };
      const res = await authApi.post(
        "/user/invoice/create-seller",
        finalpayload,
      );
      return res.data;
    } catch (e: any) {
      return rejectWithValue(e?.response?.data);
    }
  },
);

/* ================= LIST ================= */

export const getPurchaseInvoices: any = createAsyncThunk(
  "purchaseInvoice/list",
  async (params: any = {}, { rejectWithValue }) => {
    try {
      const businessId = await getbusinessId();
      const finalParams = {
        business_id: businessId,
        ...params,
      };

      const res = await authApi.get("/user/invoice/listing", {
        params: finalParams,
      });
      return res.data;
    } catch (e: any) {
      return rejectWithValue(e?.response?.data);
    }
  },
);

/* ================= DRAFT ================= */

export const getDraftPurchaseInvoices = createAsyncThunk(
  "purchaseInvoice/draftList",
  async (params: any = {}, { rejectWithValue }) => {
    try {
      const res = await authApi.get("/user/invoice/draft", { params });
      return res.data;
    } catch (e: any) {
      return rejectWithValue(e?.response?.data);
    }
  },
);

export const getSinglePurchaseInvoice = createAsyncThunk(
  "purchaseInvoice/single",
  async (id: number | string, { rejectWithValue }) => {
    try {
      const businessId = await getbusinessId();
      const config: any = {
        params: { business_id: businessId },
      };
      const res = await authApi.get(`/user/invoice/draft/${id}`, config);
      return res.data;
    } catch (e: any) {
      return rejectWithValue(e?.response?.data);
    }
  },
);

/* ================= ITEMS ================= */

export const addPurchaseInvoiceItems = createAsyncThunk(
  "purchaseInvoice/addItems",
  async (payload: any, { rejectWithValue }) => {
    try {
      const res = await authApi.post("/user/invoice/draft/add-item", payload);
      return res.data;
    } catch (e: any) {
      return rejectWithValue(e?.response?.data);
    }
  },
);

/* Delete Item */
export const deletePurchaseInvoiceItem = createAsyncThunk(
  "purchaseInvoice/deleteItem",
  async (id: number | string, { rejectWithValue }) => {
    try {
      const res = await authApi.delete(`/user/invoice/purchase-items/${id}`);
      return res.data;
    } catch (e: any) {
      return rejectWithValue(e?.response?.data);
    }
  },
);

/* ================= SUPPLIER SEARCH ================= */

export const searchSuppliers = createAsyncThunk(
  "purchaseInvoice/searchSuppliers",
  async (search: string, { rejectWithValue }) => {
    try {
      const res = await authApi.post(
        `/user/invoice/search-suppliers?search=${search}`,
      );

      // API gives seller_info directly
      return res?.data;
    } catch (e: any) {
      return rejectWithValue(e?.response?.data);
    }
  },
);

/* ================= SLICE ================= */

const purchaseInvoiceSlice = createSlice({
  name: "purchaseInvoice",
  initialState: {
    loading: false,
    draftList: null,
    singlePurchaseInvoice: null,

    purchaseInvoiceList: [],
    purchaseInvoiceSummary: null,
    purchaseInvoicePagination: null,

    supplierSearchList: [],
  } as any,

  reducers: {
    clearSinglePurchaseInvoice: (state) => {
      state.singlePurchaseInvoice = null;
    },

    clearPurchaseInvoiceList: (state) => {
      state.purchaseInvoiceList = [];
      state.purchaseInvoiceSummary = null;
      state.purchaseInvoicePagination = null;
    },

    clearSupplierSearch: (state) => {
      state.supplierSearchList = [];
    },
  },

  extraReducers: (builder) => {
    /* ================= DRAFT LIST ================= */

    builder.addCase(getDraftPurchaseInvoices.fulfilled, (s: any, a: any) => {
      s.draftList = a.payload?.data || [];
    });

    /* ================= SINGLE ================= */

    builder.addCase(getSinglePurchaseInvoice.fulfilled, (s: any, a: any) => {
      s.singlePurchaseInvoice = a.payload?.data || null;
    });

    /* ================= PURCHASE LIST ================= */

    builder.addCase(getPurchaseInvoices.fulfilled, (s: any, a: any) => {
      s.purchaseInvoiceList = a.payload?.data?.data || [];
      s.purchaseInvoiceSummary = a.payload?.summary || null;
      s.purchaseInvoicePagination = a.payload?.pagination || null;
    });

    /* ================= SUPPLIER SEARCH ================= */

    builder.addCase(searchSuppliers.fulfilled, (s: any, a: any) => {
      s.supplierSearchList = Array.isArray(a.payload)
        ? a.payload.filter(Boolean)
        : [];
    });

    /* ================= COMMON LOADING (MUST BE LAST) ================= */

    builder.addMatcher(
      (a) =>
        a.type.startsWith("purchaseInvoice") && a.type.endsWith("/pending"),
      (s: any) => {
        s.loading = true;
      },
    );

    builder.addMatcher(
      (a) =>
        a.type.startsWith("purchaseInvoice") &&
        (a.type.endsWith("/fulfilled") || a.type.endsWith("/rejected")),
      (s: any) => {
        s.loading = false;
      },
    );
  },
});

export const {
  clearSinglePurchaseInvoice,
  clearPurchaseInvoiceList,
  clearSupplierSearch,
} = purchaseInvoiceSlice.actions;

export default purchaseInvoiceSlice.reducer;
