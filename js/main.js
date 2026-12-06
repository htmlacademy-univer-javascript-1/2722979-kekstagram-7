import { createPhotos } from './data.js';
import { renderThumbnails } from './thumbnails.js';
import { openBigPicture } from './big-picture.js';
import { initUploadForm } from './form.js';

renderThumbnails(createPhotos(), openBigPicture);
initUploadForm();
