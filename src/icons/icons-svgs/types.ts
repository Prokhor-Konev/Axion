import { SVGProps } from 'react';


export interface SVGIconProps extends SVGProps<SVGSVGElement> {
    size?: number | string;
    color?: string;
}