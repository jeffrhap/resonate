import { platformBgClass, type Platform } from "@/lib/data";

export const PlatformDots = ({
  platforms,
  size = 7,
}: {
  platforms: Platform[];
  size?: number;
}) => (
  <span aria-hidden className="flex items-center gap-1">
    {platforms.map((platform) => (
      <span
        key={platform}
        className={`rounded-full ${platformBgClass[platform]}`}
        style={{ width: size, height: size }}
      />
    ))}
  </span>
);
