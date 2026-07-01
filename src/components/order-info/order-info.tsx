import { FC, useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { useSelector, useDispatch } from '../../services/store';
import { fetchFeeds } from '../../services/slices/feedSlice';
import { fetchIngredients } from '../../services/slices/ingredientsSlice';
import {
  fetchOrderByNumber,
  clearCurrentOrder
} from '../../services/slices/ordersSlice';
import { Preloader } from '../ui/preloader';
import { OrderInfoUI } from '../ui/order-info';
import { TIngredient } from '@utils-types';

export const OrderInfo: FC = () => {
  const { number } = useParams<{ number: string }>();
  const dispatch = useDispatch();

  const { orders: feedOrders, loading: feedLoading } = useSelector(
    (state) => state.feed
  );
  const {
    orders: userOrders,
    currentOrder,
    loading: ordersLoading
  } = useSelector((state) => state.orders);
  const { items: ingredients, loading: ingredientsLoading } = useSelector(
    (state) => state.ingredients
  );

  const orderNumber = Number(number);

  // Ищем заказ во всех возможных местах
  let orderData =
    feedOrders.find((order) => order.number === orderNumber) ||
    userOrders.find((order) => order.number === orderNumber) ||
    currentOrder;

  useEffect(() => {
    if (!orderData) {
      dispatch(fetchOrderByNumber(orderNumber));
    }
    if (!ingredients.length) {
      dispatch(fetchIngredients());
    }
    if (!feedOrders.length && !userOrders.length) {
      dispatch(fetchFeeds());
    }

    return () => {
      dispatch(clearCurrentOrder());
    };
  }, [
    dispatch,
    orderNumber,
    ingredients.length,
    feedOrders.length,
    userOrders.length
  ]);

  // Если currentOrder загрузился — используем его
  if (!orderData && currentOrder && currentOrder.number === orderNumber) {
    orderData = currentOrder;
  }

  const orderInfo = useMemo(() => {
    if (!orderData || !ingredients.length) return null;

    const date = new Date(orderData.createdAt);

    type TIngredientsWithCount = {
      [key: string]: TIngredient & { count: number };
    };

    const ingredientsInfo = orderData.ingredients.reduce(
      (acc: TIngredientsWithCount, item) => {
        if (!acc[item]) {
          const ingredient = ingredients.find((ing) => ing._id === item);
          if (ingredient) {
            acc[item] = {
              ...ingredient,
              count: 1
            };
          }
        } else {
          acc[item].count++;
        }
        return acc;
      },
      {}
    );

    const total = Object.values(ingredientsInfo).reduce(
      (acc, item) => acc + item.price * item.count,
      0
    );

    return {
      ...orderData,
      ingredientsInfo,
      date,
      total
    };
  }, [orderData, ingredients]);

  if (feedLoading || ordersLoading || ingredientsLoading || !orderInfo) {
    return <Preloader />;
  }

  return <OrderInfoUI orderInfo={orderInfo} />;
};
