import { FACE, LETTERS } from "./logo-paths";
import { cx } from "./ui";

/** Escala de las letras respecto a la altura de la cara en el logo horizontal. */
const LETTER_SCALE = 0.86;
const GAP = 46;
const LOCKUP_W = FACE.w + GAP + LETTERS.w * LETTER_SCALE;
const LETTER_Y = (FACE.h - LETTERS.h * LETTER_SCALE) / 2;

type LogoProps = {
  className?: string;
  /** Grosor extra de las letras en píxeles de pantalla. Las letras del logo son finas; a tamaño pequeño necesitan un poco más. */
  weight?: number;
  title?: string;
};

function Letters({ weight }: { weight: number }) {
  return (
    <path
      d={LETTERS.d}
      fillRule="evenodd"
      stroke="currentColor"
      strokeWidth={weight}
      strokeLinejoin="round"
      vectorEffect="non-scaling-stroke"
    />
  );
}

/** Logo horizontal: cara y nombre en una línea. Se dimensiona por la altura (por ejemplo h-9). */
export function Wordmark({ className, weight = 0.9, title }: LogoProps) {
  return (
    <svg
      viewBox={`0 0 ${LOCKUP_W.toFixed(2)} ${FACE.h}`}
      fill="currentColor"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      className={cx("block h-9 w-auto flex-none", className)}
    >
      <path d={FACE.d} fillRule="evenodd" />
      <g transform={`translate(${FACE.w + GAP} ${LETTER_Y.toFixed(2)}) scale(${LETTER_SCALE})`}>
        <Letters weight={weight} />
      </g>
    </svg>
  );
}

/** Logo completo: cara arriba y nombre abajo, como el original. */
export function LogoStacked({ className, weight = 0.6, title }: LogoProps) {
  const gap = 34;
  const faceX = (LETTERS.w - FACE.w) / 2;
  return (
    <svg
      viewBox={`0 0 ${LETTERS.w} ${(FACE.h + gap + LETTERS.h).toFixed(2)}`}
      fill="currentColor"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      className={cx("block h-40 w-auto flex-none", className)}
    >
      <path d={FACE.d} fillRule="evenodd" transform={`translate(${faceX.toFixed(2)} 0)`} />
      <g transform={`translate(0 ${FACE.h + gap})`}>
        <Letters weight={weight} />
      </g>
    </svg>
  );
}

/** Solo la cara: para el ícono, avatares y espacios pequeños. */
export function LogoMark({ className, title }: Omit<LogoProps, "weight">) {
  return (
    <svg
      viewBox={`0 0 ${FACE.w} ${FACE.h}`}
      fill="currentColor"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      className={cx("block h-8 w-auto flex-none", className)}
    >
      <path d={FACE.d} fillRule="evenodd" />
    </svg>
  );
}
