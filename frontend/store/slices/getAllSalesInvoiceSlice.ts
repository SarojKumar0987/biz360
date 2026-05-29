import { authApi } from "@/utility/axiosConfig";
import siteConfig, { BASE_URL } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AxiosError } from "axios";

// ---------------------- Types -------------------------
export interface Invoice {
  invoice_id: string;
  business_id: string;
  customer_id: string;
  program_id: string;
  invoice_number: string;
  program_reference_no: string;
  invoice_type: string;
  invoice_date: string;
  due_date: string;
  place_of_supply: string;
  credit_period_days: number;
  subtotal: string;
  tax_amount: string;
  total_amount: string;
  payment_status: string;
  current_status: string;
  created_at: string;
  updated_at: string;

  seller_info: any;
  buyer_info: any;
  bank_details: any;
}

// ---------------------- Params -------------------------
export interface GetAllSalesInvoiceParams {
  page?: number;
  per_page?: number;
  search?: string | any;
  status?: string;
  payment_status?: string;
  invoice_type?: string;
  filter?: string | any;
  businessId?: string;
}

// ---------------------- Pagination ---------------------
export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number | null;
  to: number | null;
}

// ---------------------- API Response -------------------
interface GetAllSalesInvoiceResponse {
  status: boolean;
  message: string;
  data: {
    data: Invoice[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
  };
}

// ---------------------- State --------------------------
interface GetAllSalesInvoiceState {
  loading: boolean;
  invoices: Invoice[];
  pagination: PaginationMeta | null;
  error: string | null;
}

// ---------------------- Initial State ------------------
const initialState: GetAllSalesInvoiceState = {
  loading: false,
  invoices: [],
  pagination: null,
  error: null,
};

// ---------------------- Async Thunk ---------------------
export const getAllSalesInvoice = createAsyncThunk<
  GetAllSalesInvoiceResponse,
  GetAllSalesInvoiceParams | undefined,
  { rejectValue: string }
>("salesInvoice/getAll", async (params, { rejectWithValue }) => {
  try {
    const { businessId, ...restParams } = params || {};
    const response = await authApi.get(
      `${BASE_URL}${siteConfig.GET_ALL_SALES_INVOICE}/${businessId}`,
      {
        params: restParams,
      },
    );

    if (response.status === 200 || response.status === 201) {
      return response.data;
    }

    return rejectWithValue(
      response.data?.message || "Failed to fetch sales invoices",
    );
  } catch (err: unknown) {
    const axiosError = err as AxiosError<{ message: string }>;
    return rejectWithValue(
      axiosError.response?.data?.message || "Something went wrong",
    );
  }
});

// ---------------------- Slice --------------------------
const getAllSalesInvoiceSlice = createSlice({
  name: "getAllSalesInvoice",
  initialState,
  reducers: {
    clearSalesInvoices: (state) => {
      state.invoices = [];
      state.pagination = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAllSalesInvoice.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAllSalesInvoice.fulfilled, (state, action) => {
        state.loading = false;
        state.invoices = action.payload.data.data;
        state.pagination = {
          current_page: action.payload.data.current_page,
          last_page: action.payload.data.last_page,
          per_page: action.payload.data.per_page,
          total: action.payload.data.total,
          from: action.payload.data.from,
          to: action.payload.data.to,
        };
      })
      .addCase(getAllSalesInvoice.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to fetch sales invoices";
      });
  },
});

// ---------------------- Exports ------------------------
export const { clearSalesInvoices } = getAllSalesInvoiceSlice.actions;

export default getAllSalesInvoiceSlice.reducer;
