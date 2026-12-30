import { loadData } from './api.js';
import { openBigPicture } from './big-picture.js';
import { initUploadForm } from './form.js';
import { initFilters } from './filters.js';
import { showLoadError } from './messages.js';

initUploadForm();

loadData(
  (photos) => initFilters(photos, openBigPicture),
  () => showLoadError(),
);
