import constructorReducer, {
  addIngredient,
  removeIngredient,
  moveIngredient,
  clearConstructor
} from '../constructorSlice';
import { TIngredient } from '@utils-types';

describe('constructorSlice', () => {
  const mockBun: TIngredient = {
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
  };

  const mockMain: TIngredient = {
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
  };

  const mockSauce: TIngredient = {
    _id: '3',
    name: 'Соус',
    type: 'sauce',
    proteins: 5,
    fat: 5,
    carbohydrates: 5,
    calories: 50,
    price: 50,
    image: '',
    image_large: '',
    image_mobile: ''
  };

  test('начальное состояние (undefined)', () => {
    expect(constructorReducer(undefined, { type: 'UNKNOWN' })).toEqual({
      bun: null,
      ingredients: []
    });
  });

  test('добавление булки', () => {
    const state = constructorReducer(undefined, addIngredient(mockBun));
    expect(state.bun).not.toBeNull();
    expect(state.bun?.name).toBe('Булка');
    expect(state.bun?.type).toBe('bun');
  });

  test('добавление начинки', () => {
    const state = constructorReducer(undefined, addIngredient(mockMain));
    expect(state.ingredients).toHaveLength(1);
    expect(state.ingredients[0].name).toBe('Котлета');
  });

  test('добавление нескольких ингредиентов', () => {
    let state = constructorReducer(undefined, addIngredient(mockMain));
    state = constructorReducer(state, addIngredient(mockSauce));
    expect(state.ingredients).toHaveLength(2);
  });

  test('удаление ингредиента', () => {
    let state = constructorReducer(undefined, addIngredient(mockMain));
    state = constructorReducer(state, addIngredient(mockSauce));
    expect(state.ingredients).toHaveLength(2);

    state = constructorReducer(state, removeIngredient(0));
    expect(state.ingredients).toHaveLength(1);
    expect(state.ingredients[0].name).toBe('Соус');
  });

  test('перемещение ингредиента вниз', () => {
    let state = constructorReducer(undefined, addIngredient(mockMain));
    state = constructorReducer(state, addIngredient(mockSauce));
    // Исходный порядок: Котлета, Соус

    state = constructorReducer(state, moveIngredient({ from: 0, to: 1 }));
    // Должно стать: Соус, Котлета
    expect(state.ingredients[0].name).toBe('Соус');
    expect(state.ingredients[1].name).toBe('Котлета');
  });

  test('перемещение ингредиента вверх', () => {
    let state = constructorReducer(undefined, addIngredient(mockMain));
    state = constructorReducer(state, addIngredient(mockSauce));
    // Исходный порядок: Котлета, Соус

    state = constructorReducer(state, moveIngredient({ from: 1, to: 0 }));
    // Должно стать: Соус, Котлета
    expect(state.ingredients[0].name).toBe('Соус');
    expect(state.ingredients[1].name).toBe('Котлета');
  });

  test('очистка конструктора', () => {
    let state = constructorReducer(undefined, addIngredient(mockBun));
    state = constructorReducer(state, addIngredient(mockMain));
    expect(state.bun).not.toBeNull();
    expect(state.ingredients).toHaveLength(1);

    state = constructorReducer(state, clearConstructor());
    expect(state.bun).toBeNull();
    expect(state.ingredients).toHaveLength(0);
  });
});
