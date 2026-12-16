import { AnimatePresence } from 'motion/react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useShallow } from 'zustand/shallow';

import {
    StructureBar, StructureDistributedLoad, StructureForce, StructureModel, StructureNode,
    StructureSupport
} from '@api/projects-api/types';
import { IconButton } from '@components/icon-button';
import { Input } from '@components/input';
import { MotionDiv } from '@components/motion-div';
import { useModeModel } from '@hooks/useModeModel';
import { EditorMode, useEditorToolbarStore } from '@store/editor-toolbar.store';
import { useEditorStore } from '@store/editor.store';
import { useSendToast } from '@store/toasts.store';

import s from './styles.module.scss';
import {
    DirectionProperty, ElementProperty, NumberProperty, PropertyDrafts, PropertyErrors,
    SelectedElement
} from './types';


const ELEMENT_LABELS: Record<SelectedElement['type'], string> = {
    node: 'Узел',
    bar: 'Стержень',
    support: 'Опора',
    force: 'Продольная сила',
    distributedLoad: 'Погонная нагрузка'
};

const getPropertyKey = (elementId: string, field: string) =>
    `${elementId}:${field}`;

const getElement = (
    model: StructureModel,
    selected: SelectedElement
):
    | StructureNode
    | StructureBar
    | StructureSupport
    | StructureForce
    | StructureDistributedLoad
    | undefined => {
    switch (selected.type) {
        case 'node':
            return model.nodes.find(e => e.id === selected.id);
        case 'bar':
            return model.bars.find(e => e.id === selected.id);
        case 'support':
            return model.supports.find(e => e.id === selected.id);
        case 'force':
            return model.forces.find(e => e.id === selected.id);
        case 'distributedLoad':
            return model.distributedLoads.find(e => e.id === selected.id);
    }
};

export const PanelProperties: React.FC = () => {
    const model = useModeModel();
    const mode = useEditorToolbarStore(useShallow(s => s.mode));
    const { selectedElement, updateElementField } = useEditorStore(useShallow(s => ({
        selectedElement: s.selectedElement,
        updateElementField: s.updateElementField
    })));

    const sendToast = useSendToast();

    const [drafts, setDrafts] = useState<PropertyDrafts>({});
    const [errors, setErrors] = useState<PropertyErrors>({});

    useEffect(() => {
        setDrafts({});
        setErrors({});
    }, [selectedElement?.id, selectedElement?.type]);

    const properties = useMemo<ElementProperty[]>(() => {
        if (!model || !selectedElement) return [];

        const element = getElement(model, selectedElement);
        if (!element) return [];

        switch (selectedElement.type) {
            case 'node': {
                const node = element as StructureNode;
                return [
                    {
                        kind: 'readonly',
                        elementType: 'node',
                        element: node,
                        label: 'Координата X',
                        value: node.x
                    },
                    {
                        kind: 'readonly',
                        elementType: 'node',
                        element: node,
                        label: 'Номер',
                        value: node.number
                    }
                ];
            }

            case 'bar': {
                const bar = element as StructureBar;
                return [
                    {
                        kind: 'readonly',
                        elementType: 'bar',
                        element: bar,
                        label: 'Номер',
                        value: bar.number
                    },
                    {
                        kind: 'number',
                        elementType: 'bar',
                        element: bar,
                        label: 'Длина',
                        field: 'length',
                        value: bar.length,
                        min: 0,
                        step: 0.1,
                        invalid: value => value <= 0,
                        invalidText: 'Длина должна быть больше нуля',
                        innerText: 'L'
                    },
                    {
                        kind: 'number',
                        elementType: 'bar',
                        element: bar,
                        label: 'Площадь сечения',
                        field: 'area',
                        value: bar.area,
                        min: 0,
                        step: 0.01,
                        invalid: value => value <= 0,
                        invalidText: 'Площадь сечения должна быть больше нуля',
                        innerText: 'A'
                    },
                    {
                        kind: 'number',
                        elementType: 'bar',
                        element: bar,
                        label: 'Модуль упругости',
                        field: 'elastic',
                        value: bar.elastic,
                        min: 0,
                        step: 1,
                        invalid: value => value <= 0,
                        invalidText: 'Модуль упругости должен быть больше нуля',
                        innerText: 'E'
                    },
                    {
                        kind: 'number',
                        elementType: 'bar',
                        element: bar,
                        label: 'Предельное напряжение',
                        field: 'stress',
                        value: bar.stress,
                        min: 0,
                        step: 1,
                        invalid: value => value <= 0,
                        invalidText: 'Предельное напряжение должно быть больше нуля',
                        innerText: 'σ'
                    }
                ];
            }

            case 'support':
                return [];

            case 'force': {
                const force = element as StructureForce;

                const otherForces = model.forces.filter(f => f.nodeId === force.nodeId && f.id !== force.id);

                return [
                    {
                        kind: 'direction',
                        elementType: 'force',
                        element: force,
                        label: 'Направление',
                        value: force.value,
                        directions: {
                            left: force.value < 0 || !otherForces.some(f => f.value < 0),
                            right: force.value > 0 || !otherForces.some(f => f.value > 0)
                        }
                    },
                    {
                        kind: 'number',
                        elementType: 'force',
                        element: force,
                        label: 'Значение',
                        field: 'value',
                        value: Math.abs(force.value),
                        min: 0,
                        // max: 100,
                        step: 0.1,
                        invalid: value => value <= 0,
                        invalidText: 'Сила должна быть больше нуля',
                        innerText: 'qL'
                    }
                ];
            }

            case 'distributedLoad': {
                const load = element as StructureDistributedLoad;

                return [
                    {
                        kind: 'direction',
                        elementType: 'distributedLoad',
                        element: load,
                        label: 'Направление',
                        value: load.value,
                        directions: {
                            left: true,
                            right: true
                        }
                    },
                    {
                        kind: 'number',
                        elementType: 'distributedLoad',
                        element: load,
                        label: 'Значение',
                        field: 'value',
                        value: Math.abs(load.value),
                        min: 0,
                        // max: 100,
                        step: 0.1,
                        invalid: value => value <= 0,
                        invalidText: 'Погонная нагрузка должна быть больше нуля',
                        innerText: 'q'
                    }
                ];
            }
        }
    }, [model, selectedElement]);

    const handleNumberChange = useCallback((property: NumberProperty, value: number) => {
        const key = getPropertyKey(property.element.id, property.field);
        setDrafts(prev => ({ ...prev, [key]: value }));

        const invalid = !Number.isFinite(value) || property.invalid(value);

        if (invalid) {
            if (errors[key] !== property.invalidText) sendToast({
                title: 'Некорректное значение',
                type: 'error',
                description: property.invalidText
            });

            return setErrors(prev => ({
                ...prev,
                [key]: property.invalidText
            }));
        }

        setErrors(prev => {
            const next = { ...prev };
            delete next[key];
            return next;
        });
    }, [errors, sendToast]);

    const handleNumberBlur = useCallback((property: NumberProperty) => {
        const key = getPropertyKey(property.element.id, property.field);
        const value = drafts[key];

        if (value === undefined) return;

        const invalid = !Number.isFinite(value) || property.invalid(value);

        if (invalid) {
            setDrafts(prev => {
                const next = { ...prev };
                delete next[key];
                return next;
            });

            return setErrors(prev => {
                const next = { ...prev };
                delete next[key];
                return next;
            });
        }

        let nextValue = value;

        if (property.elementType === 'force' || property.elementType === 'distributedLoad') {
            nextValue = property.element.value < 0 ? -value : value;
        }

        switch (property.elementType) {
            case 'bar':
                updateElementField({
                    type: 'bar',
                    id: property.element.id,
                    field: property.field,
                    value: nextValue
                });
                break;
            case 'force':
            case 'distributedLoad':
                updateElementField({
                    type: property.elementType,
                    id: property.element.id,
                    field: 'value',
                    value: nextValue
                });
                break;
        }

        setDrafts(prev => {
            const next = { ...prev };
            delete next[key];
            return next;
        });

        setErrors(prev => {
            const next = { ...prev };
            delete next[key];
            return next;
        });
    }, [drafts, updateElementField]);

    const handleDirectionChange = useCallback((property: DirectionProperty, direction: 'left' | 'right') => {
        if (!property.directions[direction]) return;

        const value = Math.abs(property.value);
        const nextValue = direction === 'right' ? value : -value;

        updateElementField({
            type: property.elementType,
            id: property.element.id,
            field: 'value',
            value: nextValue
        });

        const key = getPropertyKey(property.element.id, 'value');

        setDrafts(prev => {
            const next = { ...prev };
            delete next[key];
            return next;
        });

        setErrors(prev => {
            const next = { ...prev };
            delete next[key];
            return next;
        });
    }, [updateElementField]);

    const hasProperties = properties.length > 0;

    return (
        <AnimatePresence mode="wait">
            {!selectedElement ? (
                <MotionDiv
                    key="empty-selection"
                    className={s['empty-properties']}
                >
                    <span>
                        <b>Выберите</b> элемент конструкции для отображения его свойств
                    </span>
                </MotionDiv>
            ) : (
                <MotionDiv
                    key={`${selectedElement.type}-${selectedElement.id}`}
                    className={s.container}
                >
                    <div className={s.title}>
                        {ELEMENT_LABELS[selectedElement.type]}
                    </div>

                    {hasProperties ? (
                        <div className={s.properties}>
                            {properties.map(property => {
                                switch (property.kind) {
                                    case 'readonly':
                                        return (
                                            <div
                                                key={`${property.element.id}:${property.label}`}
                                                className={s.property}
                                            >
                                                <span className={s.label}>
                                                    {property.label}:
                                                </span>
                                                <span className={s.readonly}>
                                                    {property.value}
                                                </span>
                                            </div>
                                        );

                                    case 'number': {
                                        const key = getPropertyKey(
                                            property.element.id,
                                            property.field
                                        );

                                        const value = drafts[key] ?? property.value;
                                        const error = errors[key];

                                        return (
                                            <div
                                                key={key}
                                                className={s.property}
                                            >
                                                <Input
                                                    type="number"
                                                    layout='vertical'
                                                    label={property.label}
                                                    value={value}
                                                    min={property.min}
                                                    max={property.max}
                                                    step={property.step}
                                                    invalid={!!error}
                                                    onChange={nextValue => handleNumberChange(property, nextValue)}
                                                    onBlur={() => handleNumberBlur(property)}
                                                    innerText={property.innerText}
                                                    readonly={mode === EditorMode.RESULTS}
                                                />

                                                {error ? (
                                                    <span className={s.error}>
                                                        {error}
                                                    </span>
                                                ) : null}
                                            </div>
                                        );
                                    }

                                    case 'direction':
                                        return (
                                            <div
                                                key={`${property.element.id}:direction`}
                                                className={s.property}
                                            >
                                                <span className={s.label}>
                                                    {property.label}:
                                                </span>

                                                <div className={s['direction-buttons']}>
                                                    <IconButton
                                                        iconType="arrow-left"
                                                        selected={property.value < 0}
                                                        disabled={!property.directions.left || mode === EditorMode.RESULTS}
                                                        onClick={() => handleDirectionChange(property, 'left')}
                                                    />

                                                    <IconButton
                                                        iconType="arrow-right"
                                                        selected={property.value > 0}
                                                        disabled={!property.directions.right || mode === EditorMode.RESULTS}
                                                        onClick={() => handleDirectionChange(property, 'right')}
                                                    />
                                                </div>
                                            </div>
                                        );
                                }
                            })}
                        </div>
                    ) : (
                        <div className={s['empty-properties']}>
                            У выбранного элемента нет свойств
                        </div>
                    )}
                </MotionDiv>
            )}
        </AnimatePresence>
    );
};