import { authApi } from "@/utility/axiosConfig";
import siteConfig, { getbusinessId } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

// ---------------------- Params -------------------------
export interface GetAllQuotationInvoiceParams {
    page?: number;
    per_page?: number;
    search?: string | any;
    status?: string;
    invoice_type?: string;
    filter?: string | any;
}

/* ================= CREATE QUOTATION DRAFT ================= */

export const createQuotationDraft: any = createAsyncThunk(
    "quotation/createDraft",
    async (payload: any, { rejectWithValue }) => {
        try {
            const finalPayload = {
                business_id: await getbusinessId(),
                ...payload,
            };

            const res = await authApi.post(
                `${siteConfig.CREATE_QUOTATION_DRAFT}`,
                finalPayload
            );

            return res.data;
        } catch (e: any) {
            return rejectWithValue(e?.response?.data);
        }
    }
);

/* ================= GET QUOTATION DRAFT LIST ================= */

export const getQuotationDrafts = createAsyncThunk<
    any,
    GetAllQuotationInvoiceParams | undefined,
    { rejectValue: any }
>(
    "quotation/getDrafts",
    async (params, { rejectWithValue }) => {
        try {
            const {
                page = 1,
                per_page = 10,
                ...filters // capture all filters
            } = params || {};

            const business_id = await getbusinessId();

            const res = await authApi.post(
                `${siteConfig.GET_QUOTATION_DRAFT}`,
                {
                    business_id, // body
                },
                {
                    params: {
                        page,
                        per_page,
                        ...filters, // send filters here
                    },
                }
            );

            return res.data;
        } catch (e: any) {
            return rejectWithValue(e?.response?.data);
        }
    }
);

/* ================= DELETE QUOTATION ================= */

export const deleteQuotation = createAsyncThunk(
    "quotation/deleteQuotation",
    async (quotationId: string, { rejectWithValue }) => {
        try {
            const business_id = await getbusinessId();

            const res = await authApi.delete(
                `${siteConfig.DELETE_QUOTATION}/${quotationId}`,
                {
                    data: {
                        business_id, // DELETE body goes inside data
                    },
                }
            );

            return res.data;
        } catch (e: any) {
            return rejectWithValue(e?.response?.data);
        }
    }
);

/* ================= GET QUOTATION DRAFT BY ID ================= */

export const getQuotationDraftById = createAsyncThunk(
    "quotation/getDraftById",
    async (quotationId: string, { rejectWithValue }) => {
        try {
            const payload = {
                business_id: await getbusinessId(),

            };

            const res = await authApi.post(
                `${siteConfig.GET_QUOTATION_DRAFT_BY_ID}/${quotationId}`,
                payload
            );

            return res.data;
        } catch (e: any) {
            return rejectWithValue(e?.response?.data);
        }
    }
);

/* ================= ADD QUOTATION ITEM ================= */

export const addQuotationItem = createAsyncThunk(
    "quotation/addItem",
    async (payload: any, { rejectWithValue }) => {
        try {
            const res = await authApi.post(
                `${siteConfig.CREATE_QUOTATION_ADD_ITEM}`,
                payload
            );

            return res.data;
        } catch (e: any) {
            return rejectWithValue(e?.response?.data);
        }
    }
);

/* ================= GET QUOTATION ITEMS BY QUOTATION ID ================= */

export const getQuotationItemsByQuotationId = createAsyncThunk(
    "quotation/getItemsByQuotationId",
    async (quotationId: string, { rejectWithValue }) => {
        try {
            const payload = {
                business_id: await getbusinessId(),
            };

            const res = await authApi.post(
                `${siteConfig.GET_QUOTATION_ITEM_BY_QUOTATION_ID}/${quotationId}`,
                payload
            );

            return res.data;
        } catch (e: any) {
            return rejectWithValue(e?.response?.data);
        }
    }
);

/* ================= GET QUOTATION LIFECYCLE ================= */

export const getQuotationLifecycle = createAsyncThunk(
    "quotation/getLifecycle",
    async (quotationId: string, { rejectWithValue }) => {
        try {
            const res = await authApi.get(
                `${siteConfig.GET_QUOTATION_LIFECYCLE}/${quotationId}`);

            return res.data;
        } catch (e: any) {
            return rejectWithValue(e?.response?.data);
        }
    }
);

/* ================= SAVE QUOTATION DRAFT ================= */

export const saveQuotationDraft = createAsyncThunk(
    "quotation/saveDraft",
    async (
        { quotationId, payload }: { quotationId: string; payload: any },
        { rejectWithValue }
    ) => {
        try {
            const res = await authApi.post(
                `${siteConfig.QUOTATION_SAVE_DRAFT}/${quotationId}`,
                payload
            );

            return res.data;
        } catch (e: any) {
            return rejectWithValue(e?.response?.data);
        }
    }
);

/* ================= GET QUOTATION PAYMENT TERMS ================= */

export const getQuotationPaymentTerms = createAsyncThunk(
    "quotation/getPaymentTerms",
    async (_, { rejectWithValue }) => {
        try {
            const business_id: any = await getbusinessId();

            const res = await authApi.get(
                `${siteConfig.QUOTATION_GET_QUOTATION_PAYMENT_TERM}/${business_id}`
            );
            return res.data;
        } catch (e: any) {
            return rejectWithValue(e?.response?.data);
        }
    }
);

/* ================= PUBLISH QUOTATION ================= */

export const publishQuotation = createAsyncThunk(
    "quotation/publishQuotation",
    async (
        { quotationId, payload }: { quotationId: string; payload: any },
        { rejectWithValue }
    ) => {
        try {
            const finalPayload = {
                business_id: await getbusinessId(),
                ...payload,
            };

            const res = await authApi.post(
                `${siteConfig.QUOTATION_PUBLISH}/${quotationId}`,
                finalPayload
            );

            return res.data;
        } catch (e: any) {
            return rejectWithValue(e?.response?.data);
        }
    }
);
/* ================= REVERT TO QUOTATION DRAFT ================= */

export const revertToQuotationDraft = createAsyncThunk(
    "quotation/revertToQuotationDraft",
    async (
        { quotationId }: { quotationId: string },
        { rejectWithValue }
    ) => {
        try {
            const business_id = await getbusinessId();

            const res = await authApi.post(
                `${siteConfig.QUOTATION_REVERT_TO_DRAFT}/${quotationId}`,
                { business_id } // ✅ send as object
            );

            return res.data;
        } catch (e: any) {
            return rejectWithValue(e?.response?.data);
        }
    }
);
/* ================= SEND QUOTATION ================= */

export const quotationSend = createAsyncThunk(
    "quotation/sendQuotation",
    async (payload, { rejectWithValue }) => {
        try {
            const res = await authApi.post(
                `${siteConfig.QUOTATION_SEND}`,
                payload // send as object
            );

            return res.data;
        } catch (e: any) {
            return rejectWithValue(e?.response?.data);
        }
    }
);


/* ================= SLICE ================= */

const quotationSlice = createSlice({
    name: "quotation",
    initialState: {
        loading: false,

        quotationDraft: null,
        quotationDraftList: [],
        quotationDraftById: null,
        quotationPagination: null,
        quotationItems: [],
        quotationItemList: [],
        quotationLifecycle: [],
        quotationPaymentTerms: [],
        quotationPublished: null,
    } as any,

    reducers: {
        clearQuotationDraft: (state) => {
            state.quotationDraft = null;
        },
        clearQuotationDraftList: (state) => {
            state.quotationDraftList = [];
            state.quotationPagination = null;
        },
        clearQuotationDraftById: (state) => {
            state.quotationDraftById = null;
        },
        clearQuotationItems: (state) => {
            state.quotationItems = [];
        },
        clearQuotationItemList: (state) => {
            state.quotationItemList = [];
        },
        clearQuotationLifecycle: (state) => {
            state.quotationLifecycle = [];
        },
        clearQuotationPaymentTerms: (state) => {
            state.quotationPaymentTerms = [];
        },
    },

    extraReducers: (builder) => {
        /* ================= CREATE DRAFT ================= */

        builder.addCase(createQuotationDraft.fulfilled, (s: any, a: any) => {
            s.quotationDraft = a.payload?.data || null;
        });

        /* ================= GET DRAFT LIST ================= */

        builder.addCase(getQuotationDrafts.fulfilled, (s: any, a: any) => {
            s.quotationDraftList = a.payload?.data?.items || [];
            s.quotationPagination = a.payload?.data?.pagination || null;
        });

        /* ================= GET DRAFT BY ID ================= */

        builder.addCase(getQuotationDraftById.fulfilled, (s: any, a: any) => {
            s.quotationDraftById = a.payload?.data || null;
            s.quotationItems = a.payload?.data?.items || [];
        });

        /* ================= ADD ITEM ================= */

        builder.addCase(addQuotationItem.fulfilled, (s: any, a: any) => {
            if (a.payload?.data) {
                s.quotationItems.push(a.payload.data);
            }
        })

        /* ================= GET ITEM BY QUOTATION ID ================= */

        builder.addCase(getQuotationItemsByQuotationId.fulfilled, (s: any, a: any) => {
            s.quotationItems = a.payload?.data || [];
        });

        /* ================= GET QUOTATION LIFECYCLE ================= */
        builder.addCase(getQuotationLifecycle.fulfilled, (s: any, a: any) => {
            s.quotationLifecycle = a.payload?.data || [];
        });

        /* ================= SAVE QUOTATION DRAFT ================= */
        builder.addCase(saveQuotationDraft.fulfilled, (s: any, a: any) => {
            // update draft data after save
            if (a.payload?.data) {
                s.quotationDraftById = {
                    ...s.quotationDraftById,
                    payment_term_id: a.payload.data.payment_term_id,
                };
            }
        });

        /* ================= GET QUOTATION PAYMENT TERMS ================= */
        builder.addCase(getQuotationPaymentTerms.fulfilled, (s: any, a: any) => {
            s.quotationPaymentTerms = a.payload?.data || [];
        });

        /* ================= PUBLISH QUOTATION ================= */
        builder.addCase(publishQuotation.fulfilled, (s: any, a: any) => {
            s.quotationPublished = a.payload?.data || null;

            // Optional: update lifecycle or status locally
            if (s.quotationDraftById) {
                s.quotationDraftById.status = "PUBLISHED";
            }
        });

        /* ================= REVERT TO QUOTATION DRAFT ================= */
        builder.addCase(revertToQuotationDraft.fulfilled, (s: any, a: any) => {
            if (s.quotationDraftById) {
                s.quotationDraftById.current_status = "DRAFT";
            }
        });
        /* ================= SEND QUOTATION  ================= */
        builder.addCase(quotationSend.fulfilled, (s: any, a: any) => {
            if (s.quotationDraftById) {
                s.quotationDraftById.current_status = "SEND";
            }
        });


        /* ================= COMMON LOADING ================= */

        builder.addMatcher(
            (a) =>
                a.type.startsWith("quotation") && a.type.endsWith("/pending"),
            (s: any) => {
                s.loading = true;
            }
        );

        builder.addMatcher(
            (a) =>
                a.type.startsWith("quotation") &&
                (a.type.endsWith("/fulfilled") || a.type.endsWith("/rejected")),
            (s: any) => {
                s.loading = false;
            }
        );
    },
});

export const {
    clearQuotationDraft,
    clearQuotationDraftList,
    clearQuotationDraftById,
    clearQuotationItems,
    clearQuotationItemList,
    clearQuotationLifecycle,
    clearQuotationPaymentTerms,
} = quotationSlice.actions;

export default quotationSlice.reducer;