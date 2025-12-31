"use client";

import { StoreContext } from "./store-context";
import { useContext, useEffect, useCallback, useState } from "react";

const useStore = <T>(
	key: string,
	initialValue?: T | null,
	storeInLocalStorage: boolean = true
): [T, (value: T) => void, boolean, () => void] => {
	const { store, setStore } = useContext(StoreContext);

	const initializeState = useCallback((): T | undefined => {
		if (storeInLocalStorage && typeof window !== "undefined") {
			const storedValue = localStorage.getItem(key);
			if (storedValue === null) return (initialValue ?? undefined) as T | undefined;
			try {
				const parsed = JSON.parse(storedValue);
				return parsed as T;
			} catch (e) {
				console.log("Error parsing stored value:", e);
				return (initialValue ?? undefined) as T | undefined;
			}
		}

		return (initialValue ?? undefined) as T | undefined;
	}, [key, initialValue, storeInLocalStorage]);

	const [isLoading, setIsLoading] = useState<boolean>(true);
	const [localValue, setLocalValue] = useState<T | undefined>(initializeState);

	useEffect(() => {
		(async () => {
			setIsLoading(true);

			if (storeInLocalStorage && localValue !== undefined) {
				await localStorage.setItem(key, JSON.stringify(localValue));
			}

			await setStore(prevStore => ({
				...prevStore,
				[key]: localValue,
			}));

			setIsLoading(false);
		})();
	}, [key, localValue, storeInLocalStorage, setStore]);

	const setValue = useCallback(
		(value: T) => {
			setLocalValue(value);
			setStore(prevStore => ({
				...prevStore,
				[key]: value,
			}));

			if (storeInLocalStorage) {
				localStorage.setItem(key, JSON.stringify(value));
			}
		},
		[key, storeInLocalStorage, setStore]
	);

	const removeValue = useCallback(() => {
		setLocalValue(undefined);
		setStore(prevStore => ({
			...prevStore,
			[key]: undefined,
		}));

		if (storeInLocalStorage) {
			localStorage.removeItem(key);
		}
	}, [key, storeInLocalStorage, setStore]);

	const value = store[key] !== undefined ? (store[key] as T) : (localValue as T);
	return [value, setValue, isLoading, removeValue];
};

export { useStore };
