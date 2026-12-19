import type { ReviewImage } from "../../../models/review.model";

type ReviewImageGalleryProps = {
  images?: ReviewImage[];
};

const ReviewImageGallery = ({ images }: ReviewImageGalleryProps) => {
  if (!images || images.length === 0) return null;

  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {images.map((image) => (
        <a
          key={image.id || image.url}
          href={image.url}
          target="_blank"
          rel="noreferrer"
          className="block h-20 w-20 overflow-hidden rounded-lg border border-gray-200"
        >
          <img
            src={image.url}
            alt="Ảnh đánh giá sản phẩm"
            className="h-full w-full object-cover"
          />
        </a>
      ))}
    </div>
  );
};

export default ReviewImageGallery;
