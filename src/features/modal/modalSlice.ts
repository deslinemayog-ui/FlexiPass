import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface ModalAttr {
  headerText: string;
  message?: string;
  status?: boolean;
  [key: string]: any;
}

export interface ModalState {
  isVisible: boolean;
  attr: ModalAttr;
  isFetching: { state: boolean; text: string };
}

const initialState: ModalState = {
  isVisible: false,
  attr: { headerText: 'SUCCESS STATUS', message: '', status: false },
  isFetching: { state: false, text: '' },
};

export const modalSlice = createSlice({
  name: 'modalState',
  initialState,
  reducers: {
    setModalState: (state, action: PayloadAction<Partial<ModalState>>) => {
      if (action.payload.isVisible !== undefined) {
        state.isVisible = action.payload.isVisible;
      }
      if (action.payload.attr !== undefined) {
        state.attr = { ...state.attr, ...action.payload.attr };
      }
      if (action.payload.isFetching !== undefined) {
        state.isFetching = action.payload.isFetching;
      }
    },
    setIsFetching: (state, action: PayloadAction<{ state: boolean; text: string }>) => {
      state.isFetching = action.payload;
    },
  },
});

export const { setModalState, setIsFetching } = modalSlice.actions;
export default modalSlice.reducer;
