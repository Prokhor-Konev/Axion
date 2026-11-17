import { create, StoreApi, UseBoundStore } from 'zustand';

import { ApiError } from '@api/types';


type AnyMethod = (...args: any[]) => Promise<any>;

type StoreShape<S, M> = S & {
    loading: {
        [K in keyof M]: boolean;
    };
} & M


type WrappedMethods<M> = {
    [K in keyof M]: M[K] extends (...args: infer A) => infer R
    ? (...args: A) => Promise<Awaited<R>>
    : never
}

type StoreSetter<T> = StoreApi<T>['setState'];
type StoreGetter<T> = StoreApi<T>['getState'];

type DispatchApiErrorsType = (errors: ApiError | ApiError[]) => void;

type MethodsConstraint = {
    [K in string]: AnyMethod;
};

export const createStoreHook = <S extends object>() => <M extends MethodsConstraint>(
    states: (
        set: StoreSetter<S>,
        get: StoreGetter<S>
    ) => S,
    methods: (
        store: {
            set: StoreSetter<S>,
            get: StoreGetter<S>
        },
        dispatch: {
            errors: DispatchApiErrorsType,
            warnings: DispatchApiErrorsType
        }
    ) => M
): UseBoundStore<StoreApi<StoreShape<S, WrappedMethods<M>>>> => {
    return create<StoreShape<S, WrappedMethods<M>>>()((set, get) => {
        const errors: DispatchApiErrorsType = (errors) => (Array.isArray(errors) ? errors : [errors])
            .forEach(e => console.error(`[ERROR]: ${e}`))

        const warnings: DispatchApiErrorsType = (errors) => (Array.isArray(errors) ? errors : [errors])
            .forEach(e => console.warn(`[WARNING]: ${e}`))

        const setLoading = (methodName: keyof M, value: boolean) => {
            set(state => ({ ...state, loading: { ...state.loading, [methodName]: value } }));
        }

        const state = states(set, get);
        const rawMethods = methods({ set, get }, { errors, warnings });

        const loading = Object.fromEntries(
            Object.keys(rawMethods).map(key => [key, false])
        ) as StoreShape<S, M>['loading'];

        const wrappedMethods = Object.fromEntries(Object.entries(rawMethods).map(([key, method]) => [
            key,
            async (...args: unknown[]) => {
                const tkey = key as keyof M;
                const tmethod = method as AnyMethod;
                setLoading(tkey, true);
                try {
                    return await tmethod(...args);
                } finally {
                    setLoading(tkey, false);
                }
            }
        ])) as WrappedMethods<M>;

        return {
            ...state,
            loading,
            ...wrappedMethods
        }
    });
}