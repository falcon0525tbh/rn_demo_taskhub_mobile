import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { LoginRequest, LoginResponse } from './auth';
import { API_BASE_URL } from './config';

const rawBaseQuery = fetchBaseQuery({baseUrl: API_BASE_URL});

const loggingBaseQuery = async (args, api, extraOptions) => {
  const url = typeof args === 'string' ? args : args.url;
  console.log('[authApi] request →', `${API_BASE_URL}${url}`, args);
  const result = await rawBaseQuery(args, api, extraOptions);
  console.log('[authApi] response ←', result);
  return result;
};

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: loggingBaseQuery,
  endpoints: builder => ({
    login: builder.mutation<LoginResponse, LoginRequest>({
      query: body => ({url: 'auth/login', method: 'POST', body}),
    }),
  }),
});

export const {useLoginMutation} = authApi;
