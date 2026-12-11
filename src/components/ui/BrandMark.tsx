import Image from "next/image";
import clsx from "clsx";

/** The client's real logo mark (turtle with दि). */
export function BrandMark({ size = 40, className, priority }: { size?: number; className?: string; priority?: boolean }) {
  return (
    <Image
      src="/brand/dincharyaa-mark.png"
      alt=""
      aria-hidden
      width={size}
      height={size}
      priority={priority}
      className={clsx("shrink-0 object-contain", className)}
      style={{ width: size, height: size }}
    />
  );
}
