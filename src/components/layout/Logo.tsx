
import { Link } from "react-router-dom";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function Logo({ size = "md", className = "" }: LogoProps) {
  const sizeHeights = {
    sm: 24,
    md: 32,
    lg: 48,
  } as const;

  return (
    <Link to="/" className={`flex items-center ${className}`}>
      <img
        src="/assets/isodoc-logo.png"
        alt="ISODOC"
        height={sizeHeights[size]}
        style={{ height: sizeHeights[size], width: 'auto' }}
      />
    </Link>
  );
}
