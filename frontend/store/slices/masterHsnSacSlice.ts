import { authApi } from "@/utility/axiosConfig";
import siteConfig, { BASE_URL } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AxiosError } from "axios";

// ---------------------- Types -------------------------
interface MasterHsnSacResponse {
    status: boolean;
    message: string;
    data: any; // agar structure pata ho to yahan proper type bana sakte ho
}

interface MasterHsnSacState {
    loading: boolean;
    status: boolean | null;
    message: string | null;
    data: any | null;
    error: string | null;
}

// ---------------------- Initial State ------------------
const initialState: MasterHsnSacState = {
    loading: false,
    status: null,
    message: null,
    data: null,
    error: null,
};

// ---------------------- Async Thunk --------------------
export const getMasterHsnSac = createAsyncThunk<
    MasterHsnSacResponse,
    void,
    { rejectValue: string }
>("invoice/getMasterHsnSac", async (_, { rejectWithValue }) => {
    try {
        const response = await authApi.get(
            `${BASE_URL}${siteConfig.MASTER_HSN_SAC}`
        );

        return response.data;
    } catch (err) {
        const error = err as AxiosError<{ message: string }>;
        return rejectWithValue(
            error.response?.data?.message || "Failed to fetch HSN/SAC master"
        );
    }
});

// ---------------------- Slice --------------------------
const masterHsnSacSlice = createSlice({
    name: "masterHsnSac",
    initialState,
    reducers: {
        clearMasterHsnSacState: () => initialState,
    },
    extraReducers: (builder) => {
        builder
            .addCase(getMasterHsnSac.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getMasterHsnSac.fulfilled, (state, action) => {
                state.loading = false;
                state.status = action.payload.status;
                state.message = action.payload.message;
                state.data = action.payload.data;
            })
            .addCase(getMasterHsnSac.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || "HSN/SAC fetch failed";
            });
    },
});

// ---------------------- Exports ------------------------
export const { clearMasterHsnSacState } = masterHsnSacSlice.actions;
export default masterHsnSacSlice.reducer;