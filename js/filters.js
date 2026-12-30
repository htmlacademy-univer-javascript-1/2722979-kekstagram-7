import { debounce } from './util.js';
import { renderThumbnails, clearThumbnails } from './thumbnails.js';

const filterSection = document.querySelector('.img-filters');
const filterForm = filterSection.querySelector('.img-filters__form');
const filterButtons = filterForm.querySelectorAll('.img-filters__button');

const RANDOM_PHOTOS_COUNT = 10;
const DEBOUNCE_DELAY = 500;

const filterDefault = (photos) => photos.slice();

const filterRandom = (photos) => photos
  .slice()
  .sort(() => Math.random() - 0.5)
  .slice(0, RANDOM_PHOTOS_COUNT);

const filterDiscussed = (photos) => photos
  .slice()
  .sort((first, second) => second.comments.length - first.comments.length);

const FILTERS = {
  'filter-default': filterDefault,
  'filter-random': filterRandom,
  'filter-discussed': filterDiscussed,
};

let sourcePhotos = [];
let thumbnailClickHandler = null;

const renderFiltered = (filterId) => {
  clearThumbnails();
  renderThumbnails(FILTERS[filterId](sourcePhotos), thumbnailClickHandler);
};

const debouncedRender = debounce(renderFiltered, DEBOUNCE_DELAY);

const onFilterFormClick = (evt) => {
  const button = evt.target.closest('.img-filters__button');

  if (!button) {
    return;
  }

  filterButtons.forEach((item) => {
    item.classList.toggle('img-filters__button--active', item === button);
  });

  debouncedRender(button.id);
};

const initFilters = (photos, onThumbnailClick) => {
  sourcePhotos = photos;
  thumbnailClickHandler = onThumbnailClick;

  filterSection.classList.remove('img-filters--inactive');
  filterForm.addEventListener('click', onFilterFormClick);

  renderFiltered('filter-default');
};

export { initFilters };
