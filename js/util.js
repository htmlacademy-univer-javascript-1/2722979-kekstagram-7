const isEscapeKey = (evt) => evt.key === 'Escape';

// Устранение дребезга: вызов callback не чаще, чем раз в timeoutDelay
const debounce = (callback, timeoutDelay = 500) => {
  let timeoutId;

  return (...rest) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => callback.apply(this, rest), timeoutDelay);
  };
};

export { isEscapeKey, debounce };
