import { groupBy } from 'lodash';
import React, { useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { useShallow } from 'zustand/shallow';

import { PanelPositon, PanelSetting } from '@api/settings-api/types';
import { useEditorStore } from '@src/store/editor.store';
import { useProjectsStore } from '@src/store/projects.store';
import { useSettingsStore } from '@src/store/settings.store';
import { useAppTabsStore } from '@src/store/tabs.store';
import { useEditorResultsStore } from '@store/editor-results.store';

import { DiagrammData } from './components/diagramm-data';
import { Editor } from './components/editor';
import { Panel } from './components/panel';
import s from './styles.module.scss';


export const ProjectPage: React.FC = () => {
    const { id } = useParams();

    const { get: getProject, currentProject } = useProjectsStore(useShallow(s => ({ ...s })));
    const { setModel } = useEditorStore(useShallow(s => ({ ...s })));
    const { updateResults } = useEditorResultsStore(useShallow(s => ({ ...s })));
    const { closeTab, currentTabId } = useAppTabsStore(useShallow(s => ({ ...s })));
    const { config, initialized } = useSettingsStore(useShallow(s => ({ ...s })))

    const [leftPanels, rightPanels] = useMemo<[PanelSetting[], PanelSetting[]]>(() => {
        if (!initialized) return [[], []] as [PanelSetting[], PanelSetting[]];
        const groups = groupBy(config.panels, { position: PanelPositon.LEFT });
        return [
            groups.true.sort((a, b) => a.order - b.order),
            groups.false.sort((a, b) => a.order - b.order)
        ];
    }, [config, initialized])

    useEffect(() => {
        if (!id) return currentTabId ? closeTab(currentTabId) : undefined;
        getProject(id);
    }, [id])

    useEffect(() => {
        if (!currentProject?.model) return;
        setModel(currentProject.model);
    }, [id, currentProject?.id, currentProject?.model, setModel]);

    useEffect(() => {
        if (!currentProject?.id) return;
        updateResults(currentProject.id, currentProject.results, currentProject.model);
    }, [id, currentProject?.id, currentProject?.results, updateResults]);

    return (
        <div className={s.container}>
            <div className={`${s['panels-container']} ${s.left}`}>
                {leftPanels.map((panel, i) => (
                    <Panel
                        key={i}
                        data={panel}
                        sideCount={leftPanels.length}
                    />
                ))}
            </div>
            <div className={s.workspace}>
                <Editor />
                <DiagrammData />
            </div>
            <div className={`${s['panels-container']} ${s.right}`}>
                {rightPanels.map((panel, i) => (
                    <Panel
                        key={i}
                        data={panel}
                        sideCount={rightPanels.length}
                    />
                ))}
            </div>
        </div>
    )
}