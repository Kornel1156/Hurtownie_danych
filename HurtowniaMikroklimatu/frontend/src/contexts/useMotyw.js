import { createContext, useContext } from "react";

// wspolny kontekst i odczyt ustawien motywu
export const KontekstMotywu = createContext(null);

export function useMotyw() {
    return useContext(KontekstMotywu);
}
