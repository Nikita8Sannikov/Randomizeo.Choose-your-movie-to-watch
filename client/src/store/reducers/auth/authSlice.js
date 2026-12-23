import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { SERVER_API_URL } from '../../../serverApiUrl';

const initialState = {
    user: null,
    error: null,
    isAuth: false,
    status: "idle",
    guestError: false,
}

export const signIn = createAsyncThunk(
    "auth/signIn",
    async (data) => {
        const response = await fetch(`${SERVER_API_URL}/api/auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
            credentials: "include"
        })
        if (!response.ok) {
            throw new Error(`Ошибка: ${response.status}`);
        }
        const json = await response.json()

        return json
    }
)

export const signInAsGuest = createAsyncThunk(
  "auth/signInAsGuest",
  async () => {
    const response = await fetch(`${SERVER_API_URL}/api/auth/guest`, {
      method: "POST",
      credentials: "include",
    });

    if (!response.ok) {
      throw new Error(`Guest login failed: ${response.status}`);
    }

    return response.json();
  }
);

export const signOut = createAsyncThunk(
    "auth/signOut",
    async () => {
        const response = await fetch(`${SERVER_API_URL}/api/auth/logout`, {
            method: "POST",
            credentials: "include"
        })
        if (!response.ok) {
            throw new Error(`Ошибка: ${response.status}`);
        }
        const json = await response.json()
        console.log(json);
        return json
    }
)

export const register = createAsyncThunk(
    "auth/register",
    async (data) => {
        const response = await fetch(`${SERVER_API_URL}/api/auth/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
            credentials: "include",
        })
        if (!response.ok) {
            throw new Error(`Ошибка: ${response.status}`);
        }
        const json = await response.json()
        console.log(json);
        return json
    }
)

export const upgradeGuest = createAsyncThunk(
    "auth/upgradeGuest",
    async (data) => {
      const response = await fetch(`${SERVER_API_URL}/api/auth/upgrade`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(data),
      });
  
      if (!response.ok) {
        throw new Error(
          response.status === 409 ? "EMAIL_TAKEN" : "SAVE_FAILED"
        );
      }
  
      return response.json();
    }
  );

export const remind = createAsyncThunk(
    "auth/remind",
    async () => {

        const response = await fetch(`${SERVER_API_URL}/api/auth/me`, {
            method: "GET",
            credentials: "include"
        })
        if (!response.ok) {
            throw new Error(`Ошибка: ${response.status}`);
        }
        const json = await response.json()
        // console.log(json);
        return json
    }
)

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        forceLogout: (state) => {
            state.user = null
            state.isAuth = false
            state.error = null
            state.status = "idle"
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(signIn.pending, (state) => {
                state.status = "loading"
                state.error = null
            })
            .addCase(signIn.fulfilled, (state, action) => {
                state.user = action.payload
                state.status = "succeeded"
                state.isAuth = true
            })
            .addCase(signIn.rejected, (state, action) => {
                state.status = 'failed'
                state.error = action.error.message || "failed"
            })
            .addCase(signInAsGuest.pending, (state) => {
                state.status = "loading";
                state.error = null;
                state.guestError = false;
              })
              .addCase(signInAsGuest.fulfilled, (state, action) => {
                state.user = action.payload;
                state.isAuth = true;
                state.status = "succeeded";
                state.guestError = false;
              })
              .addCase(signInAsGuest.rejected, (state, action) => {
                state.status = "failed";
                state.error = action.error.message;
                state.guestError = true;
              })
            .addCase(signOut.fulfilled, (state) => {
                state.user = null
                state.isAuth = false
                state.token = null
                state.error = null
            })
            .addCase(signOut.rejected, (state, action) => {
                state.status = 'failed'
                state.error = action.error.message || "failed"
            })
            .addCase(register.fulfilled, (state, action) => {
                state.user = action.payload
                state.status = "succeeded"
                state.isAuth = true

            })
            .addCase(register.rejected, (state, action) => {
                state.status = 'failed'
                state.error = action.error.message || "failed"
            })
            .addCase(upgradeGuest.fulfilled, (state, action) => {
                state.user = action.payload;
                state.isAuth = true;
                state.status = "succeeded";
                state.error = null;
              })
              .addCase(upgradeGuest.rejected, (state, action) => {
                state.error = action.error.message;
              })
            .addCase(remind.pending, (state) => {
                state.status = "loading"
                state.error = null
            })
            .addCase(remind.fulfilled, (state, action) => {
                state.user = action.payload
                state.status = "succeeded"
                state.isAuth = true
            })
            .addCase(remind.rejected, (state, action) => {
                state.status = 'failed'
                state.isAuth = false
                state.user = null;
                state.error = action.error.message || "failed"
            })
    }
})

export const { forceLogout } = authSlice.actions
export default authSlice.reducer