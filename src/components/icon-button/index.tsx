import { merge } from 'lodash';
import React, { CSSProperties, useMemo, useState } from 'react';

import { RoughSurface } from '@components/rough-surface';
import { AvailableIcons } from '@icons/icons-config';
import { Icon } from '@icons/index';
import { AvailableColors } from '@themes';


type StateProps = {
    /** Цвет заполнения*/
    fill?: AvailableColors;
    /** Цвет строки */
    stroke?: AvailableColors;
    /** Цвет иконки */
    iconColor?: AvailableColors;
    /** Альтернативная иконка. По умолчанию: `undefined` */
    anotherType?: AvailableIcons | undefined;
    /** Стили для иконки */
    style?: CSSProperties;
}

type Props = {
    /** Вид иконки */
    iconType: AvailableIcons;
    /** Размер иконки. По умолчанию: `32px`*/
    iconSize?: 16 | 24 | 32 | 48 | 64 | 96;
    /** Размер кнопки. По умолчанию: `iconSize + 16px`*/
    size?: number;
    /** Коллбэк при нажатии */
    onClick?: () => void;
    /** Настройки базового состояния */
    base?: StateProps;
    /** Настройки активного состояния */
    active?: StateProps;
    /** Настройки выбранного состояния (для toggle-кнопок) */
    select?: StateProps;
    /** Является ли кнопка выбранной (для toggle-кнопок) */
    selected?: boolean;
    /** Является ли кнопка выключенной */
    disabled?: boolean;
}

const DEFAULT_BASE_STATE: StateProps = { fill: 'transparent', stroke: 'stroke', iconColor: 'stroke' };
const DEFAULT_ACTIVE_STATE: StateProps = { fill: 'accent', stroke: 'stroke', iconColor: 'stroke' };
const DEFAULT_SELECT_STATE: StateProps = { fill: 'accent', stroke: 'stroke', iconColor: 'stroke' };

export const IconButton: React.FC<Props> = ({
    iconType,
    iconSize = 32,
    size,
    active = {},
    base = {},
    select = {},
    selected = false,
    disabled = false,
    onClick
}) => {
    const [hoverFocus, setHoverFocus] = useState<{ hovered: boolean, focused: boolean }>({ hovered: false, focused: false });

    const [stateType, state] = useMemo<['active' | 'base' | 'select', StateProps]>(() => {
        const isActive = [hoverFocus.focused, hoverFocus.hovered].includes(true);
        if (selected) return ['select', merge({ ...DEFAULT_SELECT_STATE }, { ...select ?? active ?? base })];
        if (isActive) return ['active', merge({ ...DEFAULT_ACTIVE_STATE }, { ...active ?? base })];
        return ['base', merge({ ...DEFAULT_BASE_STATE }, { ...base })];
    }, [hoverFocus, selected, base, active])

    return (
        <RoughSurface
            renderPath={'rect'}
            baseSize={{
                width: size && ((size || 0) > iconSize + 16) ? size : iconSize + 16,
                height: size && ((size || 0) > iconSize + 16) ? size : iconSize + 16
            }}
            style={{
                background: 'none',
                cursor: disabled ? 'not-allowed' : 'pointer',
                opacity: disabled ? 0.35 : 1
            }}
            states={{
                normal: { fill: state.fill, stroke: state.stroke },
            }}
            on={{
                click: !disabled ? onClick : undefined,
                hovered: () => setHoverFocus(p => ({ ...p, hovered: true })),
                unhovered: () => setHoverFocus(p => ({ ...p, hovered: false })),
                focused: () => setHoverFocus(p => ({ ...p, focused: true })),
                blured: () => setHoverFocus(p => ({ ...p, focused: false })),
            }}
            needFocus={!disabled && !selected}
            needHover={!disabled && !selected}
        >
            <Icon
                type={stateType === 'active' ? state.anotherType ?? iconType : iconType}
                size={iconSize}
                randomSeed={stateType === 'active'}
                borderColor='bg'
                color={state.iconColor
                    ? state.iconColor === 'transparent'
                        ? 'transparent' : `var(--${state.iconColor})`
                    : 'var(--stroke)'
                }
                style={state.style}
            />
        </RoughSurface>
    )
}