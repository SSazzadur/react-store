"use client";

import { createContext, Dispatch, SetStateAction } from "react";

export type StoreContextType = {
	[key: PropertyKey]: unknown;
};

type StoreContextProps = {
	store: StoreContextType;
	setStore: Dispatch<SetStateAction<StoreContextType>>;
};

export const StoreContext = createContext<StoreContextProps>({
	store: {},
	setStore: () => {},
});
