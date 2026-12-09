import React, { CSSProperties, useMemo } from 'react';
import { WCRoughSVG } from 'react-rough-fiber';
import { useShallow } from 'zustand/shallow';

import { useEditorStore } from '@src/store/editor.store';
import { useTheme } from '@themes';

import { EDITOR_CONFIG } from '../../../config';
import { useLengthRank, useLengthRanks } from '../../../hooks/useElementRanking';
import { EditorLayerProps, EditorTool } from '../../../types';
import { getStructureLayout } from '../../../utils/structure-layout';
import { getViewportTransform } from '../../../utils/viewport';
import { BarElement } from '../../elements/Bar';
import { DistributedLoadElement } from '../../elements/DistributedLoad';
import { ForceElement } from '../../elements/Force';
import { NodeElement } from '../../elements/Node';
import { SupportElement } from '../../elements/Support';
import s from './styles.module.scss';


export const RenderLayer: React.FC<EditorLayerProps> = ({ width, height, viewBox, viewport }) => {
    const { theme } = useTheme();
    const { model, layoutAnchor, hoveredElement, activeTool } = useEditorStore(useShallow(s => ({ ...s })));
    const barLengths = useLengthRanks();
    const barLength = useLengthRank(EDITOR_CONFIG.defaults.bar.length);

    const transform = useMemo(() => getViewportTransform(viewport, height), [viewport, height]);

    const layout = useMemo(() => getStructureLayout(
        model, width, height, barLengths
    ), [model, width, height, barLengths]);

    return (
        <WCRoughSVG
            className={s.container}
            options={{
                roughness: 1,
                bowing: 1,
                strokeWeight: 2,
                fillWeight: 1,
            }}
        >
            <svg
                width={width}
                height={height}
                className={s.canvas}
                style={{
                    '--opacity-transition': hoveredElement
                        && [EditorTool.DELETE, EditorTool.DIVIDE].includes(activeTool)
                        ? '.2s linear opacity'
                        : '.8s ease opacity'
                } as CSSProperties}
                viewBox={viewBox}
                preserveAspectRatio="none"
                xmlns='http://www.w3.org/2000/svg'
                stroke={theme.colors.stroke}
                fill={theme.colors.stroke}
                opacity={1}
                overflow='visible'
            >
                <defs>
                    <filter id="outline" x="-50%" y="-50%" width="200%" height="200%">
                        <feMorphology
                            in="SourceAlpha"
                            operator="dilate"
                            radius="1"
                            result="expanded"
                        />
                        <feFlood floodColor="var(--bg)" result="color" />
                        <feComposite in="color" in2="expanded" operator="in" result="outline" />
                        <feMerge>
                            <feMergeNode in="outline" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>

                <g transform={transform}>
                    {layout.bars.map(b => <BarElement key={b.id} data={b} />)}
                    {layout.supports.map(s => <SupportElement key={s.id} data={s} />)}
                    {layout.distributedLoads.map(d => <DistributedLoadElement key={d.id} data={d} />)}
                    {layout.forces.map(f => <ForceElement key={f.id} data={f} />)}
                    {layout.nodes.map(n => <NodeElement key={n.id} data={n} />)}

                    {layoutAnchor?.connectable === 'bar'
                        ? <BarElement
                            data={{
                                id: layoutAnchor.id,
                                number: 0,
                                y: layoutAnchor.y,
                                x1: (layoutAnchor.x1),
                                x2: layoutAnchor.x1 + barLength * (layoutAnchor.side === 'left' ? -1 : 1),
                                ...EDITOR_CONFIG.defaults.bar,
                                startNodeId: layoutAnchor.id,
                                endNodeId: layoutAnchor.id
                            }}
                            preview
                        />
                        : null
                    }
                    {layoutAnchor?.connectable === 'support'
                        ? <SupportElement data={{ ...layoutAnchor, nodeId: layoutAnchor.id }} preview />
                        : null
                    }
                    {layoutAnchor?.connectable === 'force'
                        ? <ForceElement data={{ ...layoutAnchor, nodeId: layoutAnchor.id, value: layoutAnchor.side === 'right' ? 1 : -1 }} preview />
                        : null
                    }
                    {layoutAnchor?.connectable === 'distributedLoad'
                        ? <DistributedLoadElement data={{ ...layoutAnchor, barId: layoutAnchor.id, value: layoutAnchor.side === 'right' ? 1 : -1 }} preview />
                        : null
                    }
                </g>
            </svg>
        </WCRoughSVG>
    )
}