const SERVER_URL = 'https://29.javascript.htmlacademy.pro/kekstagram';

const checkResponse = (response) => {
  if (!response.ok) {
    throw new Error(`Ошибка запроса: ${response.status}`);
  }

  return response.json();
};

// Получение фотографий других пользователей с сервера
const loadData = (onSuccess, onError) => {
  fetch(`${SERVER_URL}/data`)
    .then(checkResponse)
    .then(onSuccess)
    .catch(onError);
};

// Отправка данных формы нового изображения на сервер
const sendData = (formData, onSuccess, onError) => {
  fetch(SERVER_URL, {
    method: 'POST',
    body: formData,
  })
    .then(checkResponse)
    .then(onSuccess)
    .catch(onError);
};

export { loadData, sendData };
