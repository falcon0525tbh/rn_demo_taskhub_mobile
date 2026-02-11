import { authApi } from '@api/authApi';
import { taskApi } from '@api/taskApi';
import { userApi } from '@api/userApi';
import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../slices/authSlice';


export const store = configureStore({
    reducer: {
        auth: authReducer,
        [authApi.reducerPath]: authApi.reducer,
        [userApi.reducerPath]: userApi.reducer,
        [taskApi.reducerPath]: taskApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware().concat(authApi.middleware, userApi.middleware, taskApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
