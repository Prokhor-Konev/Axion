import React, { useLayoutEffect, useRef, useState } from 'react';

import { AvailableColors, useTheme } from '@themes';


type Props = {
    x: number;
    y: number
    text: string;
    fontSize: number;
    maxWidth: number;
    color?: Exclude<AvailableColors, 'transparent'>;
    anchor?: 'end' | 'middle' | 'start';
}

/** Компонент адаптивного текста. Если его ширина больше максимальной - уменьшает свой размер */
export const AdaptiveText = React.memo<Props>(({ x, y, text, maxWidth, color = 'stroke', fontSize: baseFontSize, anchor = 'middle' }) => {
    const { theme } = useTheme();
    const [fontSize, setFontSize] = useState(baseFontSize);
    const ref = useRef<SVGTextElement>(null);

    useLayoutEffect(() => {
        if (!ref.current) return;
        const width = ref.current.getBBox().width;
        const next = width > maxWidth ? baseFontSize * maxWidth / width : baseFontSize;
        setFontSize(p => (Math.abs(p - next) < 0.1 ? p : next));
    }, [text, maxWidth, baseFontSize]);

    return <text
        x={x}
        y={y}
        ref={ref}
        textAnchor={anchor}
        dominantBaseline="middle"
        style={{ fontSize }}
        strokeWidth={0}
        stroke={theme.colors[color]}
        fill={theme.colors[color]}
        filter='url(#outline)'
    >
        {text}
    </text>
})