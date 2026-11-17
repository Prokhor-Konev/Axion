import React, { useEffect, useState } from 'react';

import { IconButton } from '@components/icon-button';
import { RoughSurface } from '@components/rough-surface';


type ViewTypes = 'grid' | 'list';
type Props = {
    type: ViewTypes;
    onChange: (value: ViewTypes) => void;
}

const TYPES = ['list', 'grid'] as ViewTypes[];

export const ProjectsViewPicker: React.FC<Props> = ({ type, onChange }) => {
    const [view, setView] = useState<ViewTypes>(type);

    useEffect(() => setView(type), [type]);

    return (
        <RoughSurface
            renderPath={'rect'}
            baseSize={{ width: 48, height: 48 }}
            states={{
                normal: { fill: 'transparent', stroke: 'stroke', randomSeed: false },
            }}
            padding={0}
            needHover={false}
        >
            {TYPES.map((type, i) => (
                <React.Fragment key={i}>
                    <IconButton
                        iconType={type}
                        base={{ fill: type === view ? 'accent' : 'transparent', stroke: 'transparent', iconColor: 'stroke' }}
                        onClick={() => onChange(type)}
                    />
                    {i !== TYPES.length - 1
                        ? <RoughSurface
                            renderPath={'rect'}
                            baseSize={{ width: 2, height: 48 }}
                            states={{
                                normal: { fill: 'transparent', stroke: 'stroke' },
                            }}
                            needHover={false}
                        />
                        : null
                    }
                </React.Fragment>
            ))}
        </RoughSurface>
    )
}