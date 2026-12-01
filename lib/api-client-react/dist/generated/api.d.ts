import type { DataTag, DefinedInitialDataOptions, DefinedUseQueryResult, QueryClient, QueryKey, UndefinedInitialDataOptions, UseMutationOptions, UseMutationResult, UseQueryOptions, UseQueryResult } from '@tanstack/react-query';
import type { Coa, CoaInput, CoaSummary, DashboardSummary, Error, HealthStatus, ListCoasParams, ListSamplesParams, Sample, SampleInput, SampleUpdate } from './api.schemas';
import { customFetch } from '../custom-fetch';
import type { ErrorType, BodyType } from '../custom-fetch';
type AwaitedInput<T> = PromiseLike<T> | T;
type Awaited<O> = O extends AwaitedInput<infer T> ? T : never;
type SecondParameter<T extends (...args: never) => unknown> = Parameters<T>[1];
export declare const getHealthCheckUrl: () => string;
/**
 * Returns server health status
 * @summary Health check
 */
export declare const healthCheck: (options?: Parameters<typeof customFetch>[1]) => Promise<HealthStatus>;
export declare const getHealthCheckQueryKey: () => readonly ["/api/healthz"];
export declare const getHealthCheckQueryOptions: <TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export type HealthCheckQueryResult = NonNullable<Awaited<ReturnType<typeof healthCheck>>>;
export type HealthCheckQueryError = ErrorType<unknown>;
export declare function useHealthCheck<TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options: {
    query: Partial<UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>> & Pick<DefinedInitialDataOptions<Awaited<ReturnType<typeof healthCheck>>, TError, Awaited<ReturnType<typeof healthCheck>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): DefinedUseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useHealthCheck<TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>> & Pick<UndefinedInitialDataOptions<Awaited<ReturnType<typeof healthCheck>>, TError, Awaited<ReturnType<typeof healthCheck>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useHealthCheck<TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare const getGetDashboardSummaryUrl: () => string;
/**
 * @summary Get sample and COA dashboard totals
 */
export declare const getDashboardSummary: (options?: Parameters<typeof customFetch>[1]) => Promise<DashboardSummary>;
export declare const getGetDashboardSummaryQueryKey: () => readonly ["/api/dashboard/summary"];
export declare const getGetDashboardSummaryQueryOptions: <TData = Awaited<ReturnType<typeof getDashboardSummary>>, TError = ErrorType<unknown>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getDashboardSummary>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getDashboardSummary>>, TError, TData> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export type GetDashboardSummaryQueryResult = NonNullable<Awaited<ReturnType<typeof getDashboardSummary>>>;
export type GetDashboardSummaryQueryError = ErrorType<unknown>;
export declare function useGetDashboardSummary<TData = Awaited<ReturnType<typeof getDashboardSummary>>, TError = ErrorType<unknown>>(options: {
    query: Partial<UseQueryOptions<Awaited<ReturnType<typeof getDashboardSummary>>, TError, TData>> & Pick<DefinedInitialDataOptions<Awaited<ReturnType<typeof getDashboardSummary>>, TError, Awaited<ReturnType<typeof getDashboardSummary>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): DefinedUseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useGetDashboardSummary<TData = Awaited<ReturnType<typeof getDashboardSummary>>, TError = ErrorType<unknown>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getDashboardSummary>>, TError, TData>> & Pick<UndefinedInitialDataOptions<Awaited<ReturnType<typeof getDashboardSummary>>, TError, Awaited<ReturnType<typeof getDashboardSummary>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useGetDashboardSummary<TData = Awaited<ReturnType<typeof getDashboardSummary>>, TError = ErrorType<unknown>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getDashboardSummary>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare const getListSamplesUrl: (params?: ListSamplesParams) => string;
/**
 * @summary Search and filter samples
 */
export declare const listSamples: (params?: ListSamplesParams, options?: Parameters<typeof customFetch>[1]) => Promise<Sample[]>;
export declare const getListSamplesQueryKey: (params?: ListSamplesParams) => readonly ["/api/samples", ...ListSamplesParams[]];
export declare const getListSamplesQueryOptions: <TData = Awaited<ReturnType<typeof listSamples>>, TError = ErrorType<unknown>>(params?: ListSamplesParams, options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof listSamples>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof listSamples>>, TError, TData> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export type ListSamplesQueryResult = NonNullable<Awaited<ReturnType<typeof listSamples>>>;
export type ListSamplesQueryError = ErrorType<unknown>;
export declare function useListSamples<TData = Awaited<ReturnType<typeof listSamples>>, TError = ErrorType<unknown>>(params: undefined | ListSamplesParams, options: {
    query: Partial<UseQueryOptions<Awaited<ReturnType<typeof listSamples>>, TError, TData>> & Pick<DefinedInitialDataOptions<Awaited<ReturnType<typeof listSamples>>, TError, Awaited<ReturnType<typeof listSamples>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): DefinedUseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useListSamples<TData = Awaited<ReturnType<typeof listSamples>>, TError = ErrorType<unknown>>(params?: ListSamplesParams, options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof listSamples>>, TError, TData>> & Pick<UndefinedInitialDataOptions<Awaited<ReturnType<typeof listSamples>>, TError, Awaited<ReturnType<typeof listSamples>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useListSamples<TData = Awaited<ReturnType<typeof listSamples>>, TError = ErrorType<unknown>>(params?: ListSamplesParams, options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof listSamples>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare const getCreateSampleUrl: () => string;
/**
 * @summary Create a sample with its test results
 */
export declare const createSample: (sampleInput: SampleInput, options?: Parameters<typeof customFetch>[1]) => Promise<Sample>;
export declare const getCreateSampleMutationKey: () => readonly ["createSample"];
export declare const getCreateSampleMutationOptions: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createSample>>, TError, CreateSampleMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof createSample>>, TError, CreateSampleMutationVariables, TContext>;
export type CreateSampleMutationResult = NonNullable<Awaited<ReturnType<typeof createSample>>>;
export type CreateSampleMutationBody = BodyType<SampleInput>;
export type CreateSampleMutationError = ErrorType<Error>;
export type CreateSampleMutationVariables = {
    data: BodyType<SampleInput>;
};
/**
* @summary Create a sample with its test results
*/
export declare const useCreateSample: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createSample>>, TError, CreateSampleMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient) => UseMutationResult<Awaited<ReturnType<typeof createSample>>, TError, CreateSampleMutationVariables, TContext>;
export declare const getGetSampleUrl: (id: number) => string;
/**
 * @summary Get a sample and its test results
 */
export declare const getSample: (id: number, options?: Parameters<typeof customFetch>[1]) => Promise<Sample>;
export declare const getGetSampleQueryKey: (id: number) => readonly [`/api/samples/${number}`];
export declare const getGetSampleQueryOptions: <TData = Awaited<ReturnType<typeof getSample>>, TError = ErrorType<Error>>(id: number, options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getSample>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getSample>>, TError, TData> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export type GetSampleQueryResult = NonNullable<Awaited<ReturnType<typeof getSample>>>;
export type GetSampleQueryError = ErrorType<Error>;
export declare function useGetSample<TData = Awaited<ReturnType<typeof getSample>>, TError = ErrorType<Error>>(id: number, options: {
    query: Partial<UseQueryOptions<Awaited<ReturnType<typeof getSample>>, TError, TData>> & Pick<DefinedInitialDataOptions<Awaited<ReturnType<typeof getSample>>, TError, Awaited<ReturnType<typeof getSample>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): DefinedUseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useGetSample<TData = Awaited<ReturnType<typeof getSample>>, TError = ErrorType<Error>>(id: number, options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getSample>>, TError, TData>> & Pick<UndefinedInitialDataOptions<Awaited<ReturnType<typeof getSample>>, TError, Awaited<ReturnType<typeof getSample>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useGetSample<TData = Awaited<ReturnType<typeof getSample>>, TError = ErrorType<Error>>(id: number, options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getSample>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare const getUpdateSampleUrl: (id: number) => string;
/**
 * @summary Update a sample and its test results
 */
export declare const updateSample: (id: number, sampleUpdate: SampleUpdate, options?: Parameters<typeof customFetch>[1]) => Promise<Sample>;
export declare const getUpdateSampleMutationKey: () => readonly ["updateSample"];
export declare const getUpdateSampleMutationOptions: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updateSample>>, TError, UpdateSampleMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof updateSample>>, TError, UpdateSampleMutationVariables, TContext>;
export type UpdateSampleMutationResult = NonNullable<Awaited<ReturnType<typeof updateSample>>>;
export type UpdateSampleMutationBody = BodyType<SampleUpdate>;
export type UpdateSampleMutationError = ErrorType<Error>;
export type UpdateSampleMutationVariables = {
    id: number;
    data: BodyType<SampleUpdate>;
};
/**
* @summary Update a sample and its test results
*/
export declare const useUpdateSample: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updateSample>>, TError, UpdateSampleMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient) => UseMutationResult<Awaited<ReturnType<typeof updateSample>>, TError, UpdateSampleMutationVariables, TContext>;
export declare const getDeleteSampleUrl: (id: number) => string;
/**
 * @summary Delete a sample without issued COAs
 */
export declare const deleteSample: (id: number, options?: Parameters<typeof customFetch>[1]) => Promise<void>;
export declare const getDeleteSampleMutationKey: () => readonly ["deleteSample"];
export declare const getDeleteSampleMutationOptions: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof deleteSample>>, TError, DeleteSampleMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof deleteSample>>, TError, DeleteSampleMutationVariables, TContext>;
export type DeleteSampleMutationResult = NonNullable<Awaited<ReturnType<typeof deleteSample>>>;
export type DeleteSampleMutationError = ErrorType<Error>;
export type DeleteSampleMutationVariables = {
    id: number;
};
/**
* @summary Delete a sample without issued COAs
*/
export declare const useDeleteSample: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof deleteSample>>, TError, DeleteSampleMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient) => UseMutationResult<Awaited<ReturnType<typeof deleteSample>>, TError, DeleteSampleMutationVariables, TContext>;
export declare const getListCoasUrl: (params?: ListCoasParams) => string;
/**
 * @summary Search generated certificates
 */
export declare const listCoas: (params?: ListCoasParams, options?: Parameters<typeof customFetch>[1]) => Promise<CoaSummary[]>;
export declare const getListCoasQueryKey: (params?: ListCoasParams) => readonly ["/api/coas", ...ListCoasParams[]];
export declare const getListCoasQueryOptions: <TData = Awaited<ReturnType<typeof listCoas>>, TError = ErrorType<unknown>>(params?: ListCoasParams, options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof listCoas>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof listCoas>>, TError, TData> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export type ListCoasQueryResult = NonNullable<Awaited<ReturnType<typeof listCoas>>>;
export type ListCoasQueryError = ErrorType<unknown>;
export declare function useListCoas<TData = Awaited<ReturnType<typeof listCoas>>, TError = ErrorType<unknown>>(params: undefined | ListCoasParams, options: {
    query: Partial<UseQueryOptions<Awaited<ReturnType<typeof listCoas>>, TError, TData>> & Pick<DefinedInitialDataOptions<Awaited<ReturnType<typeof listCoas>>, TError, Awaited<ReturnType<typeof listCoas>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): DefinedUseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useListCoas<TData = Awaited<ReturnType<typeof listCoas>>, TError = ErrorType<unknown>>(params?: ListCoasParams, options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof listCoas>>, TError, TData>> & Pick<UndefinedInitialDataOptions<Awaited<ReturnType<typeof listCoas>>, TError, Awaited<ReturnType<typeof listCoas>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useListCoas<TData = Awaited<ReturnType<typeof listCoas>>, TError = ErrorType<unknown>>(params?: ListCoasParams, options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof listCoas>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare const getGetCoaUrl: (id: number) => string;
/**
 * @summary Get a stored certificate snapshot
 */
export declare const getCoa: (id: number, options?: Parameters<typeof customFetch>[1]) => Promise<Coa>;
export declare const getGetCoaQueryKey: (id: number) => readonly [`/api/coas/${number}`];
export declare const getGetCoaQueryOptions: <TData = Awaited<ReturnType<typeof getCoa>>, TError = ErrorType<Error>>(id: number, options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getCoa>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getCoa>>, TError, TData> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export type GetCoaQueryResult = NonNullable<Awaited<ReturnType<typeof getCoa>>>;
export type GetCoaQueryError = ErrorType<Error>;
export declare function useGetCoa<TData = Awaited<ReturnType<typeof getCoa>>, TError = ErrorType<Error>>(id: number, options: {
    query: Partial<UseQueryOptions<Awaited<ReturnType<typeof getCoa>>, TError, TData>> & Pick<DefinedInitialDataOptions<Awaited<ReturnType<typeof getCoa>>, TError, Awaited<ReturnType<typeof getCoa>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): DefinedUseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useGetCoa<TData = Awaited<ReturnType<typeof getCoa>>, TError = ErrorType<Error>>(id: number, options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getCoa>>, TError, TData>> & Pick<UndefinedInitialDataOptions<Awaited<ReturnType<typeof getCoa>>, TError, Awaited<ReturnType<typeof getCoa>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useGetCoa<TData = Awaited<ReturnType<typeof getCoa>>, TError = ErrorType<Error>>(id: number, options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof getCoa>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare const getGenerateCoaUrl: (id: number) => string;
/**
 * @summary Generate and store a certificate snapshot for a sample
 */
export declare const generateCoa: (id: number, coaInput: CoaInput, options?: Parameters<typeof customFetch>[1]) => Promise<Coa>;
export declare const getGenerateCoaMutationKey: () => readonly ["generateCoa"];
export declare const getGenerateCoaMutationOptions: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof generateCoa>>, TError, GenerateCoaMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof generateCoa>>, TError, GenerateCoaMutationVariables, TContext>;
export type GenerateCoaMutationResult = NonNullable<Awaited<ReturnType<typeof generateCoa>>>;
export type GenerateCoaMutationBody = BodyType<CoaInput>;
export type GenerateCoaMutationError = ErrorType<Error>;
export type GenerateCoaMutationVariables = {
    id: number;
    data: BodyType<CoaInput>;
};
/**
* @summary Generate and store a certificate snapshot for a sample
*/
export declare const useGenerateCoa: <TError = ErrorType<Error>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof generateCoa>>, TError, GenerateCoaMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient) => UseMutationResult<Awaited<ReturnType<typeof generateCoa>>, TError, GenerateCoaMutationVariables, TContext>;
export {};
//# sourceMappingURL=api.d.ts.map