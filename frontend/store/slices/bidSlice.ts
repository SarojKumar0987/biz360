import { authApi } from "@/utility/axiosConfig";
import siteConfig, { getbusinessId } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

// ---------------------- Params -------------------------
export interface GetAllBidsParams {
    page?: number;
    per_page?: number;
    search?: string;
    status?: string;
    filter?: any;
}

/* ================= GET BIDS LIST ================= */

export const getBids = createAsyncThunk<
    any,
    GetAllBidsParams | undefined,
    { rejectValue: any }
>(
    "bid/getBids",
    async (params, { rejectWithValue }) => {
        try {
            const {
                page = 1,
                per_page = 10,
                ...filters
            } = params || {};

            const buyer_business_id = await getbusinessId();

            const res = await authApi.get(
                `${siteConfig.BID_LISTING}/${buyer_business_id}`,
                {
                    params: {
                        page,
                        per_page,
                        ...filters, // filters in query
                    },
                }
            );
            console.log("ressssssssss: ", res);
            if (res?.status === 200 || res?.status) {
                return res?.data || {};
            }
        } catch (e: any) {
            return rejectWithValue(e?.response?.data);
        }
    }
);

/* ================= NEGOTIATE BID / QUOTATION INVOICE ================= */

export const negotiateBid = createAsyncThunk<
    any,
    any,
    { rejectValue: any }
>(
    "bid/negotiateBid",
    async (payload, { rejectWithValue }) => {
        try {
            const buyer_business_id = await getbusinessId();

            const res = await authApi.post(
                `${siteConfig.BID_NEGOTIATE}`,
                {
                    ...payload,
                    buyer_business_id, // attach automatically
                }
            );

            if (res?.status === 200 || res?.status) {
                return res?.data || {};
            }
        } catch (e: any) {
            return rejectWithValue(e?.response?.data);
        }
    }
);

export const acceptBid = createAsyncThunk<
    any,
    {
        quotation_id: string;
        buyer_business_id: string;
        remarks?: string;
    },
    { rejectValue: any }
>(
    "bid/acceptBid",
    async (payload, { rejectWithValue }) => {
        try {
            const res = await authApi.post(
                `${siteConfig.QUOTATION_BID_ACCEPT}`,
                payload // send everything directly
            );

            if (res?.status === 200 || res?.status) {
                return res?.data || {};
            }
        } catch (e: any) {
            return rejectWithValue(e?.response?.data);
        }
    }
);

export const rejectBid = createAsyncThunk<
    any,
    {
        quotation_id: string;
        buyer_business_id: string;
        remarks?: string;
    },
    { rejectValue: any }
>(
    "bid/rejectBid",
    async (payload, { rejectWithValue }) => {
        try {
            const res = await authApi.post(
                `${siteConfig.QUOTATION_BID_REJECT}`,
                payload // send everything directly
            );

            if (res?.status === 200 || res?.status) {
                return res?.data || {};
            }
        } catch (e: any) {
            return rejectWithValue(e?.response?.data);
        }
    }
);

/* ================= SLICE ================= */

const bidSlice = createSlice({
    name: "bid",
    initialState: {
        loading: false,
        bidList: [],
        bidPagination: null,
    } as any,

    reducers: {
        clearBidList: (state) => {
            state.bidList = [];
            state.bidPagination = null;
        },
    },

    extraReducers: (builder) => {
        /* ================= GET BIDS ================= */

        builder.addCase(getBids.fulfilled, (s: any, a: any) => {
            s.bidList = a.payload?.data || [];
            s.bidPagination = a.payload?.pagination || null;
        });
        // negotiate
        builder.addCase(negotiateBid.fulfilled, (s: any, a: any) => {
            const updatedQuotationId = a.payload?.quotation_id;

            if (!updatedQuotationId) return;

            s.bidList = s.bidList.map((bid: any) => {
                if (bid.quotation_id === updatedQuotationId) {
                    return {
                        ...bid,
                        current_status: a.payload?.current_status || "NEGOTIATION",
                        items: a.payload?.updated_requested_items || bid.items, // update items if needed
                    };
                }
                return bid;
            });
        });
        // accept bid
        builder.addCase(acceptBid.fulfilled, (s: any, a: any) => {
            const quotationId = a.payload?.quotation_id;

            if (!quotationId) return;

            s.bidList = s.bidList.map((bid: any) => {
                if (bid.quotation_id === quotationId) {
                    return {
                        ...bid,
                        current_status: a.payload?.current_status || "ACCEPTED",
                        purchase_order_id: a.payload?.purchase_order_id,
                    };
                }
                return bid;
            });
        });
        // reject bid
        builder.addCase(rejectBid.fulfilled, (s: any, a: any) => {
            const quotationId = a.payload?.quotation_id;

            if (!quotationId) return;

            s.bidList = s.bidList.map((bid: any) => {
                if (bid.quotation_id === quotationId) {
                    return {
                        ...bid,
                        current_status: a.payload?.current_status || "REJECTED",
                        purchase_order_id: a.payload?.purchase_order_id,
                    };
                }
                return bid;
            });
        });

        /* ================= COMMON LOADING ================= */

        builder.addMatcher(
            (a) =>
                a.type.startsWith("bid") && a.type.endsWith("/pending"),
            (s: any) => {
                s.loading = true;
            }
        );

        builder.addMatcher(
            (a) =>
                a.type.startsWith("bid") &&
                (a.type.endsWith("/fulfilled") ||
                    a.type.endsWith("/rejected")),
            (s: any) => {
                s.loading = false;
            }
        );
    },
});

export const {
    clearBidList,
} = bidSlice.actions;

export default bidSlice.reducer;