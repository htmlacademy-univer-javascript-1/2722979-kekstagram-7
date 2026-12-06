import { isEscapeKey } from './util.js';

const uploadForm = document.querySelector('.img-upload__form');
const uploadInput = uploadForm.querySelector('.img-upload__input');
const uploadOverlay = uploadForm.querySelector('.img-upload__overlay');
const cancelButton = uploadForm.querySelector('.img-upload__cancel');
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
  if (uploadInput.files.length > 0) {
    substituteImage(uploadInput.files[0]);
    openUploadForm();
  }
};

const initUploadForm = () => {
  uploadInput.addEventListener('change', onUploadInputChange);
  scaleSmallerButton.addEventListener('click', onScaleSmallerClick);
  scaleBiggerButton.addEventListener('click', onScaleBiggerClick);
  effectRadios.forEach((radio) => radio.addEventListener('change', onEffectChange));
  setScale(SCALE_DEFAULT);
  setEffect(DEFAULT_EFFECT);
};

export { initUploadForm, pristine, closeUploadForm, resetEditing };
