import { SVGIconProps } from './types';


export const ForceIcon = ({
    size = 24,
    color = 'var(--stroke)',
    ...props
}: SVGIconProps) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
        <path d="M1 12L15 12" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" stroke={color} />
        <path d="M10 8L16 12" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" stroke={color} />
        <path d="M16 12L10 16" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" stroke={color} />
        <path d="M23 12C23 13.6569 21.6569 15 20 15C18.3431 15 17 13.6569 17 12C17 10.3431 18.3431 9 20 9C21.6569 9 23 10.3431 23 12Z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" stroke={color} />
    </svg>
);
