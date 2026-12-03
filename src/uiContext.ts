import { createContext, useContext } from 'react';

export interface Ui {
  openModal: () => void;
  closeModal: () => void;
  openMenu: () => void;
  closeMenu: () => void;
}

export const UiContext = createContext<Ui>({
  openModal: () => {},
  closeModal: () => {},
  openMenu: () => {},
  closeMenu: () => {},
});

export const useUi = () => useContext(UiContext);
