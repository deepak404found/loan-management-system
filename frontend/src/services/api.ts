import { baseApi } from '@/services/baseApi';
import type {
  ApiResponse,
  AuthResponse,
  BorrowerProfile,
  Loan,
  Payment,
  StaffUser,
} from '@/types';

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<ApiResponse<AuthResponse>, { email: string; password: string }>({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
    }),
    register: builder.mutation<
      ApiResponse<AuthResponse>,
      { name: string; email: string; password: string }
    >({
      query: (body) => ({ url: '/auth/register', method: 'POST', body }),
    }),
  }),
});

export const borrowerApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProfile: builder.query<ApiResponse<BorrowerProfile>, void>({
      query: () => '/borrower/profile',
      providesTags: ['Profile'],
    }),
    saveProfile: builder.mutation<
      ApiResponse<{ profile: BorrowerProfile; bre: { eligible: boolean; reason?: string } }>,
      Record<string, unknown>
    >({
      query: (body) => ({ url: '/borrower/profile', method: 'POST', body }),
      invalidatesTags: ['Profile'],
    }),
    uploadSalarySlip: builder.mutation<ApiResponse<BorrowerProfile>, FormData>({
      query: (body) => ({
        url: '/borrower/upload',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Profile'],
    }),
  }),
});

export const loanApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getLoans: builder.query<ApiResponse<Loan[]>, void>({
      query: () => '/loans',
      providesTags: ['Loans'],
    }),
    getLoan: builder.query<ApiResponse<Loan>, string>({
      query: (id) => `/loans/${id}`,
      providesTags: (_r, _e, id) => [{ type: 'Loans', id }],
    }),
    applyLoan: builder.mutation<ApiResponse<Loan>, { amount: number; tenureDays: number }>({
      query: (body) => ({ url: '/loans', method: 'POST', body }),
      invalidatesTags: ['Loans', 'Dashboard'],
    }),
    approveLoan: builder.mutation<ApiResponse<Loan>, string>({
      query: (id) => ({ url: `/loans/${id}/approve`, method: 'PATCH' }),
      invalidatesTags: ['Loans', 'Dashboard'],
    }),
    rejectLoan: builder.mutation<ApiResponse<Loan>, { id: string; rejectionReason: string }>({
      query: ({ id, rejectionReason }) => ({
        url: `/loans/${id}/reject`,
        method: 'PATCH',
        body: { rejectionReason },
      }),
      invalidatesTags: ['Loans', 'Dashboard'],
    }),
    disburseLoan: builder.mutation<ApiResponse<Loan>, string>({
      query: (id) => ({ url: `/loans/${id}/disburse`, method: 'PATCH' }),
      invalidatesTags: ['Loans', 'Dashboard'],
    }),
  }),
});

export const paymentApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPayments: builder.query<ApiResponse<Payment[]>, string>({
      query: (loanId) => `/payments/${loanId}`,
      providesTags: (_r, _e, loanId) => [{ type: 'Payments', id: loanId }],
    }),
    createPayment: builder.mutation<
      ApiResponse<Payment>,
      { loanId: string; utrNumber: string; amount: number; paymentDate: string }
    >({
      query: (body) => ({ url: '/payments', method: 'POST', body }),
      invalidatesTags: ['Payments', 'Loans', 'Dashboard'],
    }),
  }),
});

export const dashboardApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminDashboard: builder.query<ApiResponse<Record<string, unknown>>, void>({
      query: () => '/dashboard/admin',
      providesTags: ['Dashboard'],
    }),
    getOperationsDashboard: builder.query<ApiResponse<Record<string, unknown>>, void>({
      query: () => '/dashboard/operations',
      providesTags: ['Dashboard'],
    }),
  }),
});

export const usersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getStaffUsers: builder.query<ApiResponse<StaffUser[]>, void>({
      query: () => '/admin/users',
      providesTags: ['Users'],
    }),
    createStaffUser: builder.mutation<
      ApiResponse<StaffUser>,
      { name: string; email: string; password: string; role: string }
    >({
      query: (body) => ({ url: '/admin/users', method: 'POST', body }),
      invalidatesTags: ['Users'],
    }),
    updateStaffUser: builder.mutation<
      ApiResponse<StaffUser>,
      { id: string; name?: string; role?: string; isActive?: boolean }
    >({
      query: ({ id, ...body }) => ({ url: `/admin/users/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['Users'],
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
} = authApi;

export const {
  useGetProfileQuery,
  useSaveProfileMutation,
  useUploadSalarySlipMutation,
} = borrowerApi;

export const {
  useGetLoansQuery,
  useGetLoanQuery,
  useApplyLoanMutation,
  useApproveLoanMutation,
  useRejectLoanMutation,
  useDisburseLoanMutation,
} = loanApi;

export const {
  useGetPaymentsQuery,
  useCreatePaymentMutation,
} = paymentApi;

export const {
  useGetAdminDashboardQuery,
  useGetOperationsDashboardQuery,
} = dashboardApi;

export const {
  useGetStaffUsersQuery,
  useCreateStaffUserMutation,
  useUpdateStaffUserMutation,
} = usersApi;
