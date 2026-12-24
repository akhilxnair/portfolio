import { useRef } from "react";
export const brands = ["paypay", "moxie", "fampay", "zuru"] as const;
export const models = [
  "paypay-logo",
  "robot",
  "fampay-logo",
  "zuru-logo",
] as const;

type Props = {
  name: string;
  company: string;
  angle: number;
  rotate: (angle: number) => void;
  live: boolean;
};
export function Exhibit({ name, company, angle, rotate, live }: Props) {
  const start = useRef({ x: 0, angle: 0 });
  function turn(value: number) {
    rotate(Math.max(-Math.PI, Math.min(Math.PI, value)));
  }
  return (
    <div className="miniature">
      <div
        className="stage"
        style={{ backgroundImage: "url(/posters/" + name + ".webp)" }}
      >
        {live && (
          <canvas
            id="exhibit"
            width={600}
            height={600}
            tabIndex={0}
            role="slider"
            aria-label={company + " model rotation"}
            aria-valuemin={-180}
            aria-valuemax={180}
            aria-valuenow={Math.round((angle * 180) / Math.PI)}
            onKeyDown={(e) => {
              switch (e.key) {
                case "ArrowLeft":
                case "ArrowDown":
                  turn(angle - 0.25);
                  break;
                case "ArrowRight":
                case "ArrowUp":
                  turn(angle + 0.25);
                  break;
                case "Home":
                case "Escape":
                  turn(0);
                  break;
                case "End":
                  turn(Math.PI);
                  break;
                default:
                  return;
              }
              e.preventDefault();
            }}
            onPointerDown={(e) => {
              if (e.isPrimary && e.button === 0) {
                start.current = { x: e.clientX, angle };
                e.currentTarget.setPointerCapture(e.pointerId);
              }
            }}
            onPointerMove={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId))
                turn(
                  start.current.angle +
                    ((e.clientX - start.current.x) * 5) /
                      e.currentTarget.clientWidth,
                );
            }}
          />
        )}
      </div>
    </div>
  );
}
