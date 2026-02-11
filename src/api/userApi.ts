import AsyncStorage from '@react-native-async-storage/async-storage';
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { User } from '../types/user';
import { API_BASE_URL } from './config';


export const userApi = createApi({
    reducerPath: 'userApi',
    tagTypes: ['User'],
    baseQuery: fetchBaseQuery({
        baseUrl: API_BASE_URL,
        prepareHeaders: async headers => {
            const token = await AsyncStorage.getItem('authToken');
            if (token) {
                headers.set('Authorization', `Bearer ${token}`);
            }
            return headers;
        },
    }),
    endpoints: (builder) => ({
        //get users list
        getUsers: builder.query<User[], void>({
            query: () => ({ url: 'api/user/users', method: 'GET' }),
            providesTags: (result) =>
                result
                ? [...result.map(({ id }) => ({ type: 'User' as const, id })), 
                    { type: 'User', id: 'LIST' }] 
                    : [{type: 'User', id: 'LIST'}],
        })
        
  }),
});

export const { useGetUsersQuery } = userApi;