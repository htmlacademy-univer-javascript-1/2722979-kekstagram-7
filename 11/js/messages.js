import { isEscapeKey } from './util.js';

const successTemplate = document.querySelector('#success').content.querySelector('.success');
const errorTemplate = document.querySelector('#error').content.querySelector('.error');
const picturesContainer = document.querySelector('.pictures');

let activeMessage = null;

const onMessageKeydown = (evt) => {
  if (isEscapeKey(evt)) {
    evt.preventDefault();
    closeMessage();
  }
};

const onMessageClick = (evt) => {
  const isButton = evt.target.closest('.success__button, .error__button');
  const isOutside = evt.target === activeMessage;

  if (isButton || isOutside) {
    closeMessage();
  }
};

function closeMessage () {
  if (!activeMessage) {
    return;
  }

  activeMessage.remove();
  activeMessage = null;

  document.removeEventListener('keydown', onMessageKeydown);
  document.removeEventListener('click', onMessageClick);
}

const showMessage = (template) => {
  closeMessage();

  activeMessage = template.cloneNode(true);
  document.body.append(activeMessage);

  document.addEventListener('keydown', onMessageKeydown);
  document.addEventListener('click', onMessageClick);
};

const isMessageShown = () => Boolean(activeMessage);

const showSuccess = () => showMessage(successTemplate);
const showError = () => showMessage(errorTemplate);

// Сообщение об ошибке загрузки данных с сервера (произвольный дизайн)
const showLoadError = () => {
  const block = document.createElement('div');
  block.classList.add('data-error');
  block.style.cssText = 'padding:20px;margin:20px 0;text-align:center;color:#ffffff;background:#ff4d4d;border-radius:6px;font-size:16px;';
  block.textContent = 'Не удалось загрузить фотографии с сервера. Попробуйте обновить страницу.';
  picturesContainer.prepend(block);
};

export { showSuccess, showError, showLoadError, isMessageShown };
