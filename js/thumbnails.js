const picturesContainer = document.querySelector('.pictures');
const pictureTemplate = document.querySelector('#picture')
  .content
  .querySelector('.picture');

const createThumbnail = (photo, onThumbnailClick) => {
  const { url, description, likes, comments } = photo;
  const thumbnail = pictureTemplate.cloneNode(true);
  const image = thumbnail.querySelector('.picture__img');

  image.src = url;
  image.alt = description;
  thumbnail.querySelector('.picture__likes').textContent = likes;
  thumbnail.querySelector('.picture__comments').textContent = comments.length;

  thumbnail.addEventListener('click', (evt) => {
    evt.preventDefault();
    onThumbnailClick(photo);
  });

  return thumbnail;
};

const renderThumbnails = (photos, onThumbnailClick) => {
  const fragment = document.createDocumentFragment();

  photos.forEach((photo) => {
    fragment.append(createThumbnail(photo, onThumbnailClick));
  });

  picturesContainer.append(fragment);
};

const clearThumbnails = () => {
  picturesContainer.querySelectorAll('.picture').forEach((thumbnail) => thumbnail.remove());
};

export { renderThumbnails, clearThumbnails };
