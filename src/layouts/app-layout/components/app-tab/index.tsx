import React, { useEffect, useState } from 'react';

import { RoughSurface } from '@components/rough-surface';
import { Text } from '@components/text';
import { Icon } from '@icons/index';

import { AppTabType } from '../app-tabs';
import s from './styles.module.scss';


type Props = {
    data: AppTabType;
    selected: boolean;
    onClose?: () => void;
    onClick?: () => void;
    onResize?: (size: { width: number, height: number }) => void;
}

export const AppTab: React.FC<Props> = ({ data, selected, onClick, onClose, onResize }) => {
    const [closeHover, setCloseHover] = useState(false);

    useEffect(() => {
        if (!selected) return;
        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [selected])

    const handleKeyDown = (e: KeyboardEvent) => {
        console.log(data.title, e.key, e.ctrlKey);
        if (['w', 'W', 'ц', 'Ц'].includes(e.key) && e.ctrlKey) {
            e.preventDefault();
            e.stopPropagation();
            onClose?.();
        }
    }

    return (
        <RoughSurface
            baseSize={{ width: 32, height: 32 }}
            renderPath={'rect'}
            states={{
                normal: {
                    fill: selected ? 'accent' : 'gray',
                    stroke: selected ? 'accent' : 'gray'
                },
                hover: {
                    fill: selected ? 'accent' : 'gray',
                    stroke: selected ? 'accent' : 'gray'
                },
                focused: {
                    fill: selected ? 'accent' : 'gray',
                    stroke: selected ? 'accent' : 'gray'
                }
            }}
            padding={'0 8px'}
            className={s.container}
            contentClassName={s['tab-content']}
            on={{
                click: () => onClick?.(),
                resize: onResize
            }}
        >
            {data.icon
                ? <div className={s['tab-icon']}>{data.icon}</div>
                : null
            }
            {data.title
                ? <div className={s['tab-title']}>
                    <Text borderColor='bg'>
                        {data.title}
                    </Text>
                </div>
                : null
            }
            {data.closable
                ? <RoughSurface
                    renderPath={'circle'}
                    baseSize={{ width: 24, height: 24 }}
                    on={{
                        hovered: () => setCloseHover(true),
                        unhovered: () => setCloseHover(false),
                        click: () => onClose?.()
                    }}
                    rough={{
                        fillWeight: 4
                    }}
                    states={{
                        normal: {
                            fill: 'transparent',
                            stroke: 'transparent'
                        },
                        hover: {
                            fill: selected ? 'bg' : 'transparent',
                            stroke: selected ? 'bg' : 'transparent',
                        },
                        focused: {
                            fill: 'transparent',
                            stroke: 'transparent'
                        }
                    }}
                    style={{ background: 'transparent' }}
                    needFocus={false}
                >
                    <Icon
                        type='caption-close'
                        borderColor='bg'
                        size={24}
                        color={closeHover ? 'var(--accent)' : 'var(--stroke)'}
                        randomSeed={closeHover}
                    />
                </RoughSurface>
                : null
            }
        </RoughSurface>
    )
}