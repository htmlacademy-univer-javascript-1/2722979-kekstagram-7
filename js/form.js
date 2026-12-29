import { isEscapeKey } from './util.js';
import { sendData } from './api.js';
import { showSuccess, showError, isMessageShown } from './messages.js';

const uploadForm = document.querySelector('.img-upload__form');
const uploadInput = uploadForm.querySelector('.img-upload__input');
const uploadOverlay = uploadForm.querySelector('.img-upload__overlay');
const cancelButton = uploadForm.querySelector('.img-upload__cancel');
const submitButton = uploadForm.querySelector('.img-upload__submit');
const hashtagsInput = uploadForm.querySelector('.text__hashtags');
const commentInput = uploadForm.querySelector('.text__description');
const previewImage = uploadForm.querySelector('.img-upload__preview img');
const effectsPreviews = uploadForm.querySelectorAll('.effects__preview');
const effectRadios = uploadForm.querySelectorAll('.effects__radio');
const effectLevelContainer = uploadForm.querySelector('.img-upload__effect-level');
const effectLevelValue = uploadForm.querySelector('.effect-level__value');
const sliderElement = uploadForm.querySelector('.effect-level__slider');
const scaleValue = uploadForm.querySelector('.scale__control--value');
const scaleSmallerButton = uploadForm.querySelector('.scale__control--smaller');
const scaleBiggerButton = uploadForm.querySelector('.scale__control--bigger');

const HASHTAGS_MAX_COUNT = 5;
const HASHTAG_MAX_LENGTH = 20;
const COMMENT_MAX_LENGTH = 140;
const HASHTAG_PATTERN = /^#[a-zа-яё0-9]{1,19}$/i;

const SCALE_STEP = 25;
const SCALE_MIN = 25;
const SCALE_MAX = 100;
const SCALE_DEFAULT = 100;

const FILE_TYPES = ['jpg', 'jpeg', 'png', 'gif', 'webp'];

const DEFAULT_EFFECT = 'none';

const EFFECTS = {
  none: null,
  chrome: {
    range: { min: 0, max: 1 },
    start: 1,
    step: 0.1,
    filter: (value) => `grayscale(${value})`,
  },
  sepia: {
    range: { min: 0, max: 1 },
    start: 1,
    step: 0.1,
    filter: (value) => `sepia(${value})`,
  },
  marvin: {
    range: { min: 0, max: 100 },
    start: 100,
    step: 1,
    filter: (value) => `invert(${value}%)`,
  },
  phobos: {
    range: { min: 0, max: 3 },
    start: 3,
    step: 0.1,
    filter: (value) => `blur(${value}px)`,
  },
  heat: {
    range: { min: 1, max: 3 },
    start: 3,
    step: 0.1,
    filter: (value) => `brightness(${value})`,
  },
};

let currentEffect = DEFAULT_EFFECT;
let objectUrl = null;

const getHashtags = (value) => value.trim().split(/\s+/).filter(Boolean);

const isHashtagValid = (hashtag) => HASHTAG_PATTERN.test(hashtag) && hashtag.length <= HASHTAG_MAX_LENGTH;

const validateHashtagsFormat = (value) => getHashtags(value).every(isHashtagValid);

const validateHashtagsCount = (value) => getHashtags(value).length <= HASHTAGS_MAX_COUNT;

const validateHashtagsUniqueness = (value) => {
  const lowercased = getHashtags(value).map((tag) => tag.toLowerCase());
  return new Set(lowercased).size === lowercased.length;
};

const validateComment = (value) => value.length <= COMMENT_MAX_LENGTH;

const pristine = new Pristine(uploadForm, {
  classTo: 'img-upload__field-wrapper',
  errorClass: 'img-upload__field-wrapper--error',
  errorTextParent: 'img-upload__field-wrapper',
  errorTextClass: 'img-upload__error',
}, false);

pristine.addValidator(hashtagsInput, validateHashtagsFormat, `Введён невалидный хэш-тег: решётка, затем буквы и цифры, не длиннее ${HASHTAG_MAX_LENGTH} символов`, 3, false);
pristine.addValidator(hashtagsInput, validateHashtagsCount, `Нельзя указать больше ${HASHTAGS_MAX_COUNT} хэш-тегов`, 2, false);
pristine.addValidator(hashtagsInput, validateHashtagsUniqueness, 'Хэш-теги не должны повторяться', 1, false);
pristine.addValidator(commentInput, validateComment, `Комментарий не может быть длиннее ${COMMENT_MAX_LENGTH} символов`, 1, false);

// Масштаб изображения
const setScale = (percent) => {
  const bounded = Math.min(SCALE_MAX, Math.max(SCALE_MIN, percent));
  scaleValue.value = `${bounded}%`;
  previewImage.style.transform = `scale(${bounded / 100})`;
};

const onScaleSmallerClick = () => {
  setScale(parseInt(scaleValue.value, 10) - SCALE_STEP);
};

const onScaleBiggerClick = () => {
  setScale(parseInt(scaleValue.value, 10) + SCALE_STEP);
};

// Эффекты и слайдер глубины эффекта
noUiSlider.create(sliderElement, {
  range: EFFECTS.chrome.range,
  start: EFFECTS.chrome.start,
  step: EFFECTS.chrome.step,
  connect: 'lower',
});

const applyEffect = () => {
  const effect = EFFECTS[currentEffect];

  if (!effect) {
    effectLevelValue.value = '';
    previewImage.style.filter = '';
    return;
  }

  const value = Number(sliderElement.noUiSlider.get());
  effectLevelValue.value = value;
  previewImage.style.filter = effect.filter(value);
};

const onSliderUpdate = () => {
  applyEffect();
};

sliderElement.noUiSlider.on('update', onSliderUpdate);

const setEffect = (effectName) => {
  currentEffect = effectName;
  const effect = EFFECTS[effectName];

  if (!effect) {
    effectLevelContainer.classList.add('hidden');
    applyEffect();
    return;
  }

  effectLevelContainer.classList.remove('hidden');
  sliderElement.noUiSlider.updateOptions({
    range: effect.range,
    start: effect.start,
    step: effect.step,
  });
  sliderElement.noUiSlider.set(effect.start);
  applyEffect();
};

const onEffectChange = (evt) => {
  setEffect(evt.target.value);
};

const isImageFile = (file) => {
  const fileName = file.name.toLowerCase();
  return FILE_TYPES.some((type) => fileName.endsWith(`.${type}`));
};

// Подстановка выбранного изображения в превью
const substituteImage = (file) => {
  if (objectUrl) {
    URL.revokeObjectURL(objectUrl);
  }

  objectUrl = URL.createObjectURL(file);
  previewImage.src = objectUrl;
  effectsPreviews.forEach((preview) => {
    preview.style.backgroundImage = `url(${objectUrl})`;
  });
};

// Сброс редактирования к исходному состоянию
const resetEditing = () => {
  setScale(SCALE_DEFAULT);
  const noneRadio = uploadForm.querySelector(`.effects__radio[value="${DEFAULT_EFFECT}"]`);
  noneRadio.checked = true;
  setEffect(DEFAULT_EFFECT);
  hashtagsInput.value = '';
  commentInput.value = '';
  pristine.reset();
};

const isTextFieldFocused = () => document.activeElement === hashtagsInput || document.activeElement === commentInput;

const onDocumentKeydown = (evt) => {
  if (isEscapeKey(evt) && !isTextFieldFocused() && !isMessageShown()) {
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
  resetEditing();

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
  const file = uploadInput.files[0];

  if (!file) {
    return;
  }

  if (!isImageFile(file)) {
    uploadInput.value = '';
    return;
  }

  substituteImage(file);
  openUploadForm();
};

const onFormSubmit = (evt) => {
  evt.preventDefault();

  if (!pristine.validate()) {
    return;
  }

  submitButton.disabled = true;

  sendData(
    new FormData(uploadForm),
    () => {
      submitButton.disabled = false;
      closeUploadForm();
      showSuccess();
    },
    () => {
      submitButton.disabled = false;
      showError();
    },
  );
};

const initUploadForm = () => {
  uploadInput.addEventListener('change', onUploadInputChange);
  scaleSmallerButton.addEventListener('click', onScaleSmallerClick);
  scaleBiggerButton.addEventListener('click', onScaleBiggerClick);
  effectRadios.forEach((radio) => radio.addEventListener('change', onEffectChange));
  uploadForm.addEventListener('submit', onFormSubmit);
  setScale(SCALE_DEFAULT);
  setEffect(DEFAULT_EFFECT);
};

export { initUploadForm, pristine, closeUploadForm, resetEditing };
