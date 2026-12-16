import { AnimatePresence } from 'motion/react';
import React, { useMemo, useState } from 'react';
import { useShallow } from 'zustand/shallow';

import { Input } from '@components/input';
import { MotionDiv } from '@components/motion-div';
import { RoughSurface } from '@components/rough-surface';
import { Select } from '@components/select';
import { formatNumber } from '@src/utils/number';
import { DiagrammType, useEditorResultsStore } from '@store/editor-results.store';
import { EditorMode, useEditorToolbarStore } from '@store/editor-toolbar.store';

import { getDiagrammTableRows, getDiagrammValueAtPoint } from '../editor/utils/diagramms-data';
import s from './styles.module.scss';


const TYPE_LABELS = {
    nx: 'Nₓ',
    sigmaX: 'σₓ',
    ux: 'uₓ',
};

export const DiagrammData: React.FC = () => {
    const { selectedDiagramm, results, model } = useEditorResultsStore(
        useShallow(s => ({ selectedDiagramm: s.selectedDiagramm, results: s.results, model: s.model, }))
    );
    const mode = useEditorToolbarStore(useShallow(s => s.mode))

    const [step, setStep] = useState(1);
    const [pointX, setPointX] = useState(1);
    const [tableMode, setTableMode] = useState<'table-data' | 'point'>('table-data');

    const rows = useMemo(() => {
        if (!results || !model || !selectedDiagramm) return [];
        if (tableMode === 'point') {
            const row = getDiagrammValueAtPoint(model, results, selectedDiagramm, pointX);
            return row ? [row] : [];
        }
        if (step <= 0) return [];
        return getDiagrammTableRows(model, results, selectedDiagramm, step);
    }, [model, results, selectedDiagramm, step, pointX, tableMode]);

    const isInvalidStep = tableMode === 'table-data' && step <= 0;

    const isSigma = selectedDiagramm === DiagrammType.SIGMA_X;

    return (
        <AnimatePresence>
            {mode === EditorMode.RESULTS && selectedDiagramm
                ? <MotionDiv className={s.container}>
                    <RoughSurface
                        renderPath='rect'
                        baseSize={{ width: 32, height: 32 }}
                        className={s.surface}
                        needHover={false}
                        states={{ normal: { fill: 'bg-2', stroke: 'stroke' } }}
                        contentClassName={s['surface-content']}
                    >
                        <div className={s['table-settings']}>
                            <Select
                                options={[
                                    { title: 'Таблица значений', value: 'table-data' as const },
                                    { title: 'Значение в точке', value: 'point' as const }
                                ]}
                                value={tableMode}
                                onSelect={v => setTableMode(v)}
                                width={300}
                            />
                            {tableMode === 'table-data'
                                ? <Input
                                    type='number'
                                    value={step}
                                    onChange={setStep}
                                    label='Шаг значений'
                                    width={320}
                                />
                                : null
                            }
                            {tableMode === 'point'
                                ? <Input
                                    type='number'
                                    value={pointX}
                                    onChange={setPointX}
                                    label='В точке X'
                                    width={320}
                                />
                                : null
                            }
                        </div>
                        <div className={s['table-container']}>
                            <AnimatePresence>
                                {isInvalidStep
                                    ? <div className={s['step-empty']}>
                                        Введите корректный шаг. Шаг значений должен быть больше нуля.
                                    </div>
                                    : tableMode === 'point' && rows.length === 0
                                        ? <div className={s['step-empty']}>
                                            Точка находится за пределами конструкции.
                                        </div>
                                        : <MotionDiv className={s.table} key={tableMode}>
                                            <div className={`${s['table-row']} ${isSigma ? s['has-sigma'] : ''} ${s['table-header']}`}>
                                                <div>X</div>
                                                <div>Стержень</div>
                                                <div>{TYPE_LABELS[selectedDiagramm]}</div>
                                                {isSigma
                                                    ? <div>[σ]</div>
                                                    : null
                                                }
                                            </div>

                                            <div className={s['table-data']}>
                                                <AnimatePresence>
                                                    {rows.map((row, i) => (
                                                        <MotionDiv key={row.key}>
                                                            <div className={`${s['table-row']} ${isSigma ? s['has-sigma'] : ''} ${row.status ? s[row.status] : ''}`}>
                                                                <div>{formatNumber(row.x)}</div>
                                                                <div>{row.barNumber}</div>
                                                                <div>{formatNumber(row.value)}</div>
                                                                {isSigma
                                                                    ? <div>{formatNumber(row.limit ?? 0)}</div>
                                                                    : null
                                                                }
                                                            </div>

                                                            {i !== rows.length - 1 && (
                                                                <RoughSurface
                                                                    renderPath="line"
                                                                    baseSize={{ width: 32, height: 1 }}
                                                                    className={s['table-divider']}
                                                                    needHover={false}
                                                                    states={{
                                                                        normal: {
                                                                            fill: 'transparent',
                                                                            stroke: 'stroke'
                                                                        }
                                                                    }}
                                                                    contentClassName={s['table-divider-content']}
                                                                >
                                                                    <div />
                                                                </RoughSurface>
                                                            )}
                                                        </MotionDiv>
                                                    ))}
                                                </AnimatePresence>
                                            </div>
                                        </MotionDiv>
                                }
                            </AnimatePresence>
                        </div>
                    </RoughSurface>
                </MotionDiv>
                : null
            }
        </AnimatePresence>
    )
}