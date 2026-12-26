import { useEffect, useRef } from 'react';
import Icon from '@/components/ui/Icon';

type CreditsDialogProps = {
  open: boolean;
  onClose: () => void;
};

/**
 * Always mounted, opened with showModal() and closed with close(), so the
 * browser returns focus to the control that opened it.
 */
export default function CreditsDialog({ open, onClose }: CreditsDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (open && !node.open) node.showModal();
    if (!open && node.open) node.close();
  }, [open]);

  return (
    <dialog
      ref={dialog}
      className="credits-dialog"
      aria-labelledby="credits-title"
      onClose={onClose}
      // A click on the backdrop lands on the dialog element itself.
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="credits-body">
        <button className="close-dialog" onClick={onClose}>
          Close <Icon name="close" />
        </button>
        <h2 id="credits-title">Model &amp; credits</h2>
        <p>
          <strong>Materials Variants Shoe</strong>
          <br />© 2021 Shopify. Distributed by Khronos Group.
        </p>
        <p>
          Licensed under Creative Commons Attribution 4.0 International. Geometry and textures are
          re-encoded for web delivery (WebP textures, meshopt-compressed geometry) with no intended
          visual change; lighting, framing and motion are created for this independent showcase. The
          original Midnight, Beach and Street material variants are used.
        </p>
        <p>
          Logos and associated trademarks are excluded from the asset license. This personal,
          noncommercial concept is not affiliated with or endorsed by any depicted brand, Shopify or
          Khronos.
        </p>
        <p>
          Typefaces: Barlow and Barlow Condensed by The Barlow Project Authors, SIL Open Font
          License 1.1.
        </p>
        <div className="credit-links">
          <a
            href="https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/MaterialsVariantsShoe"
            target="_blank"
            rel="noreferrer"
          >
            Asset source <Icon />
          </a>
          <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
            CC BY 4.0 license <Icon />
          </a>
        </div>
        <button className="primary-cta" onClick={onClose}>
          Return to the study <Icon />
        </button>
      </div>
    </dialog>
  );
}
