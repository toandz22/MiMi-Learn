import { type SVGProps } from 'react';

/**
 * Icon của các màn soạn bài, vẽ đúng nét của canvas thiết kế (D1, D6, D7): viền 2.2, đầu nét tròn.
 * Dùng `currentColor` nên đổi màu bằng class chữ.
 */
function Icon({ children, size = 24, ...props }: SVGProps<SVGSVGElement> & { size?: number }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="shrink-0"
            {...props}
        >
            {children}
        </svg>
    );
}

type IconProps = { size?: number };

export const ArrowLeftIcon = (p: IconProps) => (
    <Icon {...p}>
        <path d="M19 12H5M11 6l-6 6 6 6" />
    </Icon>
);
export const ArrowRightIcon = (p: IconProps) => (
    <Icon {...p}>
        <path d="M5 12h14M13 6l6 6-6 6" />
    </Icon>
);
export const SparklesIcon = (p: IconProps) => (
    <Icon {...p}>
        <path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3z" />
        <path d="M18 15l.8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8L18 15z" />
    </Icon>
);
export const GridIcon = (p: IconProps) => (
    <Icon {...p}>
        <rect x="4" y="4" width="7" height="7" rx="1.5" />
        <rect x="13" y="4" width="7" height="7" rx="1.5" />
        <rect x="4" y="13" width="7" height="7" rx="1.5" />
        <rect x="13" y="13" width="7" height="7" rx="1.5" />
    </Icon>
);
export const BookIcon = (p: IconProps) => (
    <Icon {...p}>
        <path d="M4 5h12a4 4 0 0 1 4 4v10H8a4 4 0 0 1-4-4V5z" />
        <path d="M8 9h8M8 13h5" />
    </Icon>
);
export const SpeakerIcon = (p: IconProps) => (
    <Icon {...p}>
        <path d="M4 9v6h4l5 4V5L8 9H4z" />
        <path d="M16.5 8.5a5 5 0 0 1 0 7" />
        <path d="M19 6a8.5 8.5 0 0 1 0 12" />
    </Icon>
);
export const TickIcon = (p: IconProps) => (
    <Icon {...p}>
        <path d="M5 12l5 5 9-10" />
    </Icon>
);
export const LinkIcon = (p: IconProps) => (
    <Icon {...p}>
        <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
        <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
    </Icon>
);
export const PrintIcon = (p: IconProps) => (
    <Icon {...p}>
        <path d="M7 9V4h10v5" />
        <path d="M6 18H4v-8h16v8h-2" />
        <path d="M7 14h10v6H7z" />
    </Icon>
);
export const PlayIcon = (p: IconProps) => (
    <Icon {...p}>
        <path d="M8 5l11 7-11 7z" />
    </Icon>
);
