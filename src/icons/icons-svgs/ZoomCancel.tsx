import { SVGIconProps } from './types';


export const ZoomCancelIcon = ({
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
        <path d="M19 11C19 15.4183 15.4183 19 11 19C6.58172 19 3 15.4183 3 11C3 6.58172 6.58172 3 11 3C15.4183 3 19 6.58172 19 11Z" />
        <path d="M21 21L16.65 16.65" />
        <path d="M14 8L8 14" />
        <path d="M8 8L14 14" />
    </svg>
);