import { SVGIconProps } from './types';


export const BarIcon = ({
    size = 24,
    color = 'var(--stroke)',
    ...props
}: SVGIconProps) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
        <path d="M7 15L17 9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" stroke={color} />
        <path d="M23 7C23 8.65685 21.6569 10 20 10C18.3431 10 17 8.65685 17 7C17 5.34315 18.3431 4 20 4C21.6569 4 23 5.34315 23 7Z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" stroke={color} />
        <path d="M7 17C7 18.6569 5.65685 20 4 20C2.34315 20 1 18.6569 1 17C1 15.3431 2.34315 14 4 14C5.65685 14 7 15.3431 7 17Z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" stroke={color} />
    </svg>
);