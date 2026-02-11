import AsyncStorage from '@react-native-async-storage/async-storage';
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { Task } from '../types/task';
import { API_BASE_URL } from './config';


export const taskApi = createApi({
    reducerPath: 'taskApi',
    tagTypes: ['Task'],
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
        //get all tasks list
        getAllTasks: builder.query<
            {list: Task[]; page: number; totalPages: number},
            {page?:number; pageSize?:number; orderByDesc?:boolean | void}
        >({
            query: (args) => {
                const { page = 1, pageSize = 20, orderByDesc = true } = args || {};
                return{
                    url: 'api/tasks/all',
                    method: 'GET',
                    params: {
                        page, pageSize, orderByDesc
                    },
                };
            },
            providesTags: (result) =>
                result
                ? [...result.list.map(({ id }) => ({ type: 'Task' as const, id })), 
                    { type: 'Task', id: 'LIST' }] 
                    : [{type: 'Task', id: 'LIST'}],
        }),
        //create task
        createTask: builder.mutation<
            Task,
            { 
                title: string; 
                description?: string; 
                priority?: number;
                dueDate: string; 
                assigneeId?: string }
            >({
            query: (body) => ({
                url: `api/tasks/create`,
                method: 'POST',
                body,
            }),
            invalidatesTags:[
                { type: 'Task', id: 'LIST' },
            ],
        }),
        //update task
        updateTask: builder.mutation<
            Task,
            { id: string; 
                title?: string; 
                description?: string; 
                status?: number;
                priority?: number;
                dueDate?: string; 
                assigneeId?: string }
            >({
            query: ({ id, ...body }) => ({
                url: `api/tasks/update/${id}`,
                method: 'PATCH',
                body,
            }),
            invalidatesTags: (_res, _err, arg) => [
                { type: 'Task', id: arg.id },
                { type: 'Task', id: 'LIST' },
            ],
        }),
  }),
});

export const { useGetAllTasksQuery, useCreateTaskMutation, useUpdateTaskMutation } = taskApi;
