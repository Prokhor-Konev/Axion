import { SVGIconProps } from './types';


export const SupportIcon = ({
    size = 24,
    color = 'var(--stroke)',
    ...props
}: SVGIconProps) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        {...props}
    >
        <path d="M15 4C15 5.65685 13.6569 7 12 7C10.3431 7 9 5.65685 9 4C9 2.34315 10.3431 1 12 1C13.6569 1 15 2.34315 15 4Z" />
        <path d="M2.9 19L12 4L21.1 19H2.9Z" />
        <path d="M1 18H23" />
        <path d="M2 22L6 18" />
        <path d="M7 22L11 18" />
        <path d="M12 22L16 18" />
        <path d="M17 22L21 18" />
    </svg>
);