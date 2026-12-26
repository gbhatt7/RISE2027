import Modal from "../ui/Modal"

/** Full-resolution gallery image preview modal. */
export default function GalleryLightboxModal({ photo, onClose }) {
  return (
    <Modal
      open={Boolean(photo)}
      onClose={onClose}
      ariaLabel={photo?.alt || "Gallery image preview"}
      className="w-auto max-w-5xl"
    >
      {photo ? (
        <div className="relative overflow-hidden rounded-2xl border border-rule bg-[#1d1726] p-2 shadow-2xl">
          <button
            type="button"
            onClick={onClose}
            autoFocus
            aria-label="Close image preview"
            className="absolute top-4 right-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#1d1726]/85 text-2xl text-white hover:bg-accent"
          >
            ×
          </button>
          <img src={photo.src} alt={photo.alt} className="max-h-[82vh] max-w-full rounded-xl object-contain" />
        </div>
      ) : null}
    </Modal>
  )
}
