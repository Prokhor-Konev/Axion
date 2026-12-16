import React from 'react';

import { useTheme } from '@themes';

import { EDITOR_CONFIG } from '../../../config';
import { useDiagrammBars } from '../../../hooks/useDiagrammBars';
import { DiagrammInteractionProps, LayoutModel } from '../../../types';
import { DiagrammElement, DiagrammInteraction } from '../../elements/Diagramm';


type Props = {
    layout: LayoutModel;
}

export const DiagrammsLayer: React.FC<Props> = ({ layout }) => {
    const { theme } = useTheme();
    const { positionedBars, maxDiagrammY } = useDiagrammBars(layout);

    return (
        <g>
            {layout.nodes.map(n => (
                <path
                    key={n.id}
                    d={`M ${n.x1} ${n.y} L ${n.x1} ${maxDiagrammY + EDITOR_CONFIG.diagramms.gap}`}
                    stroke={theme.colors['gray-1']}
                    strokeWidth={1}
                />
            ))}
            {positionedBars.map(d => (
                <DiagrammElement
                    key={d.type}
                    {...d}
                />
            ))}
        </g>
    )
}

export const DiagrammInteractionLayer: React.FC<DiagrammInteractionProps & Props> = ({
    layout, onHoverAction, onSelect
}) => {
    const { positionedBars } = useDiagrammBars(layout);
    return positionedBars.map(d => (
        <DiagrammInteraction
            key={d.type}
            {...d}
            onHoverAction={onHoverAction}
            onSelect={onSelect}
        />
    ))
}