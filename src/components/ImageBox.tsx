import { useState } from "react";
import { Image as ImageIcon } from "lucide-react";

export function ImageBox({ src, alt = "", className = "", rounded = "rounded-xl" }: { src?: string | null; alt?: string; className?: string; rounded?: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={`relative aspect-square overflow-hidden bg-bg-2 ${rounded} ${className}`}>
      {src && !failed ? (
        <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-hint"><ImageIcon size={24} /></div>
      )}
    </div>
  );
}
