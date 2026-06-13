export const tourSlideImages = [
  "/slides/tour.png",
  "/slides/tour1.png",
  "/slides/tour2.png",
  "/slides/tour3.png",
  "/slides/tour4.png",
  "/slides/tour5.png",
  "/slides/tour6.png"
];

const getStoredImage = (item) => {
  const image = item?.image || item?.imageUrl;
  return typeof image === "string" && image.trim() ? image.trim() : "";
};

export const getTourSlideImage = (itemOrId, index = 0) => {
  if (typeof itemOrId === "object") {
    const storedImage = getStoredImage(itemOrId);
    if (storedImage) return storedImage;
  }

  const rawId = typeof itemOrId === "object" ? itemOrId?.id : itemOrId;
  const numericId = Number(rawId);
  const imageIndex = Number.isFinite(numericId) && numericId > 0
    ? (numericId - 1) % tourSlideImages.length
    : index % tourSlideImages.length;

  return tourSlideImages[imageIndex];
};

export const getItemDisplayImage = (item, index = 0, fallback = "/slides/h3.png") => {
  const storedImage = getStoredImage(item);
  if (storedImage) return storedImage;

  if (item?.item_type === "tour") {
    return getTourSlideImage(item.item_id || item.id, index);
  }

  return fallback;
};
