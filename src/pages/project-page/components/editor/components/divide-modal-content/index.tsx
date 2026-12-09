import { clamp } from 'lodash';
import React, { useState } from 'react';

import { Input } from '@components/input';
import { Radio } from '@components/radio';

import { DivideChoices, DivideMode } from '../../types';
import s from './styles.module.scss';


type Props = {
    choices: DivideChoices;
    onChange: (choices: DivideChoices) => void;
}

type DivideParameter = {
    key: Exclude<keyof DivideChoices, 'count'>;
    title: string;
};

const parameters: DivideParameter[] = [
    { key: 'length', title: 'Длина' },
    { key: 'area', title: 'Площадь сечения' },
    { key: 'elastic', title: 'Модуль упругости' },
    { key: 'stress', title: 'Допускаемое напряжение' }
];

export const DivideModalContent: React.FC<Props> = ({ choices: initialChoices, onChange }) => {
    const [choices, setChoices] = useState(initialChoices);

    const updateChoices = (updated: DivideChoices) => {
        setChoices(updated);
        onChange(updated);
    };

    const updateMode = (key: DivideParameter['key'], mode: DivideMode) => updateChoices({
        ...choices, [key]: mode
    });

    return (
        <div className={s.container}>
            <Input
                label='Количество стержней'
                type='number'
                placeholder='Введите число подразделений'
                width={'auto'}
                value={choices.count || 2}
                onChange={v => updateChoices({ ...choices, count: v })}
                min={2}
                step={1}
                max={10}
                labelWidth={240}
                inputStyles={{ background: 'none' }}
                onBlur={() => updateChoices({ ...choices, count: clamp(choices.count, 2, 10) })}
            />

            <div className={s.props}>
                {parameters.map(parameter => (
                    <Radio.Group
                        key={parameter.key}
                        value={choices[parameter.key]}
                        onChange={v => updateMode(parameter.key, v)}
                        label={parameter.title}
                        labelClassName={s.label}
                    >
                        <Radio.Button value='divide'>Разделить</Radio.Button>
                        <Radio.Button value='keep'>Сохранить исходное</Radio.Button>
                    </Radio.Group>
                ))}
            </div>
        </div>
    );
};