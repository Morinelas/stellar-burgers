import ingredientsReducer, { fetchIngredients } from '../ingredientsSlice';
import { TIngredient } from '@utils-types';

describe('ingredientsSlice', () => {
  const mockIngredients: TIngredient[] = [
    {
      _id: '1',
      name: 'Булка',
      type: 'bun',
      proteins: 10,
      fat: 10,
      carbohydrates: 10,
      calories: 100,
      price: 100,
      image: '',
      image_large: '',
      image_mobile: ''
    },
    {
      _id: '2',
      name: 'Котлета',
      type: 'main',
      proteins: 20,
      fat: 20,
      carbohydrates: 20,
      calories: 200,
      price: 200,
      image: '',
      image_large: '',
      image_mobile: ''
    }
  ];

  test('начальное состояние (undefined)', () => {
    expect(ingredientsReducer(undefined, { type: 'UNKNOWN' })).toEqual({
      items: [],
      loading: false,
      error: null
    });
  });

  test('fetchIngredients.pending', () => {
    const state = ingredientsReducer(
      { items: [], loading: false, error: null },
      fetchIngredients.pending('', undefined)
    );
    expect(state.loading).toBe(true);
    expect(state.error).toBeNull();
  });

  test('fetchIngredients.fulfilled', () => {
    const state = ingredientsReducer(
      { items: [], loading: true, error: null },
      fetchIngredients.fulfilled(mockIngredients, '', undefined)
    );
    expect(state.loading).toBe(false);
    expect(state.items).toEqual(mockIngredients);
  });

  test('fetchIngredients.rejected', () => {
    const state = ingredientsReducer(
      { items: [], loading: true, error: null },
      fetchIngredients.rejected(new Error('Ошибка'), '', undefined)
    );
    expect(state.loading).toBe(false);
    expect(state.error).toBe('Ошибка');
  });
});
