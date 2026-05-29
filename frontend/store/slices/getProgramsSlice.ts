import { authApi } from "@/utility/axiosConfig";
import siteConfig, { BASE_URL } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AxiosError } from "axios";

// ---------------------- Types -------------------------
export interface Program {
    program_id: string;
    program_code: string;
    program_name: string;
}

interface GetProgramsResponse {
    status: boolean;
    message: string;
    data: Program[];
}

interface GetProgramsState {
    loading: boolean;
    programs: Program[];
    error: string | null;
}

// ---------------------- Initial State ------------------
const initialState: GetProgramsState = {
    loading: false,
    programs: [],
    error: null,
};

// ---------------------- Async Thunk ---------------------
export const getPrograms = createAsyncThunk<
    GetProgramsResponse,
    void,
    { rejectValue: string }
>("programs/getPrograms", async (_, { rejectWithValue }) => {
    try {
        const response = await authApi.get(
            `${BASE_URL}${siteConfig.GET_PROGRAMS}`
        );

        if (response.status === 200) {
            return response.data;
        } else {
            return rejectWithValue(
                response.data?.message || "Failed to fetch programs"
            );
        }
    } catch (err: unknown) {
        const axiosError = err as AxiosError<{ message: string }>;
        return rejectWithValue(
            axiosError.response?.data?.message || "Something went wrong"
        );
    }
});

// ---------------------- Slice --------------------------
const getProgramsSlice = createSlice({
    name: "getPrograms",
    initialState,
    reducers: {
        clearPrograms: (state) => {
            state.programs = [];
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(getPrograms.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getPrograms.fulfilled, (state, action) => {
                state.loading = false;
                state.programs = action.payload.data;
            })
            .addCase(getPrograms.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload ?? "Failed to fetch programs";
            });
    },
});

// ---------------------- Exports ------------------------
export const { clearPrograms } = getProgramsSlice.actions;
export default getProgramsSlice.reducer;