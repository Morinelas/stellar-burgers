import { RootState } from '../store';
import { TIngredient, TOrder } from '@utils-types';
import { createSelector } from '@reduxjs/toolkit';

// ingredients
export const selectIngredients = (state: RootState): TIngredient[] =>
  state.ingredients.items;
export const selectIngredientsLoading = (state: RootState): boolean =>
  state.ingredients.loading;
export const selectIngredientById = (id: string) => (state: RootState) =>
  state.ingredients.items.find((item) => item._id === id);

// feed
export const selectFeedOrders = (state: RootState): TOrder[] =>
  state.feed.orders;
export const selectFeedLoading = (state: RootState): boolean =>
  state.feed.loading;
export const selectFeedTotal = (state: RootState): number => state.feed.total;
export const selectFeedTotalToday = (state: RootState): number =>
  state.feed.totalToday;
export const selectOrderByNumber = (number: number) => (state: RootState) =>
  state.feed.orders.find((order) => order.number === number);

// user
export const selectUser = (state: RootState) => state.user.user;
export const selectIsAuthChecked = (state: RootState) =>
  state.user.isAuthChecked;
export const selectUserLoading = (state: RootState) => state.user.loading;
export const selectUserError = (state: RootState) => state.user.error;

// order
export const selectOrderData = (state: RootState) => state.order.orderData;
export const selectOrderLoading = (state: RootState) => state.order.loading;

// orders
export const selectUserOrders = (state: RootState): TOrder[] =>
  state.orders.orders;
export const selectOrdersLoading = (state: RootState): boolean =>
  state.orders.loading;
export const selectCurrentOrder = (state: RootState) =>
  state.orders.currentOrder;

// constructor
export const selectConstructorItems = (state: RootState) =>
  state.constructorBurger;

// Мемоизированные селекторы для ингредиентов по типам
export const selectBuns = createSelector(selectIngredients, (ingredients) =>
  ingredients.filter((item) => item.type === 'bun')
);

export const selectMains = createSelector(selectIngredients, (ingredients) =>
  ingredients.filter((item) => item.type === 'main')
);

export const selectSauces = createSelector(selectIngredients, (ingredients) =>
  ingredients.filter((item) => item.type === 'sauce')
);
