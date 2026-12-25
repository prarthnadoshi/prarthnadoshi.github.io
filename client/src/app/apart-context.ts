import { createContext, useContext } from "react";

/** Opens "How AI sees this page" (components/apart) from anywhere in a page. Layout.tsx provides it. */
export const ApartContext = createContext<{ open: () => void; /** Somebody is about to use it: load its code. */ warm: () => void }>({ open: () => {}, warm: () => {} });
export const useApart = () => useContext(ApartContext);
