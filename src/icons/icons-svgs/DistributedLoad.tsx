import { SVGIconProps } from './types';


export const DistributedLoadIcon = ({
    size = 24,
    color = 'var(--stroke)',
    ...props
}: SVGIconProps) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
        <path d="M7 18L17 18" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" stroke={color} />
        <path d="M1 5L23 5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" stroke={color} />
        <path d="M17 1L23 5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" stroke={color} />
        <path d="M23 5L17 9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" stroke={color} />
        <path d="M5 1L11 5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" stroke={color} />
        <path d="M11 5L5 9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" stroke={color} />
        <path d="M23 18C23 19.6569 21.6569 21 20 21C18.3431 21 17 19.6569 17 18C17 16.3431 18.3431 15 20 15C21.6569 15 23 16.3431 23 18Z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" stroke={color} />
        <path d="M7 18C7 19.6569 5.65685 21 4 21C2.34315 21 1 19.6569 1 18C1 16.3431 2.34315 15 4 15C5.65685 15 7 16.3431 7 18Z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" stroke={color} />
    </svg>
);