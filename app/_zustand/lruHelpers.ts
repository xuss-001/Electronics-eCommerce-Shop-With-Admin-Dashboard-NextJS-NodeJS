export interface LruState<T> {
  data: Record<string, T>;
  order: string[];
}

export const createLruHelpers = <T>(maxEntries: number) => {
  const touchAndEvict = (
    state: LruState<T>,
    key: string,
    newValue?: T
  ): LruState<T> => {
    const newOrder = state.order.filter((k) => k !== key);
    newOrder.push(key);

    const newData = newValue !== undefined
      ? { ...state.data, [key]: newValue }
      : { ...state.data };

    let evictedData = { ...newData };
    let evictedOrder = [...newOrder];

    while (evictedOrder.length > maxEntries) {
      const oldestKey = evictedOrder.shift();
      if (oldestKey && oldestKey in evictedData) {
        delete evictedData[oldestKey];
      }
    }

    return { data: evictedData, order: evictedOrder };
  };

  const getValue = (state: LruState<T>, key: string, defaultValue: T): T => {
    return state.data[key] ?? defaultValue;
  };

  const setValue = (state: LruState<T>, key: string, value: T): LruState<T> => {
    return touchAndEvict(state, key, value);
  };

  const resetKey = (state: LruState<T>, key: string): LruState<T> => {
    const newData = { ...state.data };
    delete newData[key];
    const newOrder = state.order.filter((k) => k !== key);
    return { data: newData, order: newOrder };
  };

  const resetAll = (): LruState<T> => {
    return { data: {}, order: [] };
  };

  return {
    touchAndEvict,
    getValue,
    setValue,
    resetKey,
    resetAll,
  };
};
