import React, { useEffect, useState } from 'react';
import { useShallow } from 'zustand/shallow';

import { Button } from '@components/button';
import { Input } from '@components/input';
import { Loader } from '@components/loader';
import { Option, Select } from '@components/select';
import { Icon } from '@icons/index';
import { useEditorStore } from '@store/editor.store';
import { usePreviewStore } from '@store/preview.store';
import { useProjectsStore } from '@store/projects.store';
import { useAppTabsStore } from '@store/tabs.store';

import s from './styles.module.scss';
import templates from './templates.json';


const templateOptions: Option<string>[] = templates.map(t => ({ title: t.title, value: t.value }))

export const PanelProject: React.FC = () => {
    const {
        currentProject, updateModel, updateMeta,
        loading: { updateModel: updateModelLoading, updateMeta: updateMetaLoading }
    } = useProjectsStore(useShallow(s => ({ ...s })))
    const { editorModel, setModel } = useEditorStore(useShallow(s => ({ editorModel: s.model, setModel: s.setModel })));
    const { generatedPreviews, generatePreview } = usePreviewStore(useShallow(s => ({ ...s })));
    const { updateTabTitle } = useAppTabsStore(useShallow(s => ({ updateTabTitle: s.updateTabTitle })));

    const [projectName, setProjectName] = useState(currentProject?.name ?? '');
    const [template, setTemplate] = useState<string | null>(null);

    useEffect(() => {
        setProjectName(currentProject?.name ?? '');
        setTemplate(null);
    }, [currentProject?.id])

    useEffect(() => {
        if (!template) return;
        const temp = templates.find(t => t.value === template);
        if (!temp) return;
        setModel(temp.model);
        setTemplate(null);
    }, [template])

    const handleSaveModel = async () => {
        if (!editorModel || !currentProject) return;
        const previewData = generatedPreviews.get(currentProject.id);
        if (previewData) await updateMeta({ id: currentProject.id, previewData });
        else {
            const data = await generatePreview(currentProject.id);
            await updateMeta({ id: currentProject.id, previewData: data });
        };
        await updateModel({ id: currentProject.id, model: editorModel });
    }

    const handleSaveName = async (name?: string) => {
        if (!currentProject?.id) return;
        if (!(name ?? projectName)) return setProjectName(currentProject.name);
        await updateMeta({ id: currentProject.id, name: name ?? projectName });
        updateTabTitle(`/projects/${currentProject.id}`, name ?? projectName);
    }

    return (
        <div className={s.container}>
            <Input
                type='text'
                value={projectName}
                onChange={v => setProjectName(v)}
                label='Название проекта'
                layout='vertical'
                onBlur={() => handleSaveName()}
            />
            <Button
                color='stroke'
                type='secondary'
                className={s.button}
                contentClassName={s['button-content']}
                onClick={handleSaveModel}
            >
                Сохранить проект
                <Loader
                    loading={updateModelLoading || updateMetaLoading}
                >
                    <Icon type='save' size={24} />
                </Loader>
            </Button>
            <Select
                options={[
                    { title: 'Не задано', value: null },
                    ...templateOptions
                ]}
                value={template}
                onSelect={v => setTemplate(v)}
                placeholder='Выберите шаблон'
                // addOptionButton={{
                //     content: '123',
                //     onClick: () => console.log(JSON.stringify(editorModel))
                // }}
            />
        </div>
    )
}