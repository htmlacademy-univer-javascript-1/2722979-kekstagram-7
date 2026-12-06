import { isEscapeKey } from './util.js';

const uploadForm = document.querySelector('.img-upload__form');
const uploadInput = uploadForm.querySelector('.img-upload__input');
const uploadOverlay = uploadForm.querySelector('.img-upload__overlay');
const cancelButton = uploadForm.querySelector('.img-upload__cancel');
const hashtagsInput = uploadForm.querySelector('.text__hashtags');
const commentInput = uploadForm.querySelector('.text__description');

const HASHTAGS_MAX_COUNT = 5;
const HASHTAG_MAX_LENGTH = 20;
const COMMENT_MAX_LENGTH = 140;
const HASHTAG_PATTERN = /^#[a-zа-яё0-9]{1,19}$/i;

const getHashtags = (value) => value.trim().split(/\s+/).filter(Boolean);

const isHashtagValid = (hashtag) => HASHTAG_PATTERN.test(hashtag) && hashtag.length <= HASHTAG_MAX_LENGTH;

const validateHashtags = (value) => {
  const hashtags = getHashtags(value);

  if (hashtags.length === 0) {
    return true;
  }

  if (hashtags.length > HASHTAGS_MAX_COUNT) {
    return false;
  }

  const lowercased = hashtags.map((tag) => tag.toLowerCase());

  if (new Set(lowercased).size !== lowercased.length) {
    return false;
  }

  return hashtags.every(isHashtagValid);
};

const validateComment = (value) => value.length <= COMMENT_MAX_LENGTH;

const pristine = new Pristine(uploadForm, {
  classTo: 'img-upload__field-wrapper',
  errorTextParent: 'img-upload__field-wrapper',
  errorTextClass: 'img-upload__error',
}, false);

pristine.addValidator(hashtagsInput, validateHashtags, 'Хэш-теги введены неверно: проверьте формат, длину (до 20 символов), количество (до 5) и отсутствие повторов', 1, false);
pristine.addValidator(commentInput, validateComment, `Комментарий не может быть длиннее ${COMMENT_MAX_LENGTH} символов`, 1, false);

const isTextFieldFocused = () => document.activeElement === hashtagsInput || document.activeElement === commentInput;

const onDocumentKeydown = (evt) => {
  if (isEscapeKey(evt) && !isTextFieldFocused()) {
    evt.preventDefault();
    closeUploadForm();
  }
};

const onCancelButtonClick = () => {
  closeUploadForm();
};

function closeUploadForm () {
  uploadOverlay.classList.add('hidden');
  document.body.classList.remove('modal-open');
  uploadInput.value = '';

  document.removeEventListener('keydown', onDocumentKeydown);
  cancelButton.removeEventListener('click', onCancelButtonClick);
}

const openUploadForm = () => {
  uploadOverlay.classList.remove('hidden');
  document.body.classList.add('modal-open');

  document.addEventListener('keydown', onDocumentKeydown);
  cancelButton.addEventListener('click', onCancelButtonClick);
};

const onUploadInputChange = () => {
  if (uploadInput.files.length > 0) {
    openUploadForm();
  }
};

const initUploadForm = () => {
  uploadInput.addEventListener('change', onUploadInputChange);
};

export { initUploadForm, pristine, closeUploadForm };
