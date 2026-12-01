import type React from "react";
import { useEffect, useMemo, useState } from 'react';
import { BrowserRouter, HashRouter, Route, Routes } from 'react-router-dom';

import { AppLayout } from '@layouts/app-layout';
import { HomePage } from '@pages/home-page';
import { ProjectPage } from '@pages/project-page';
import { useTheme } from '@themes';


export const AppRouter: React.FC = () => {
    const { variables } = useTheme();

    const routes = useMemo(() => (
        <Routes>
            <Route element={<AppLayout />}>
                <Route index path="/" element={<HomePage />} />
                <Route path="/projects/:id" element={<ProjectPage />} />
                <Route path="*" element={'Не нашлось :('} />
            </Route>
        </Routes>
    ), [])

    const [isPackaged, setIsPackaged] = useState<boolean | null>(null);

    useEffect(() => void window.app.isPackaged().then(setIsPackaged), [])

    if (isPackaged === null) return <div>Загрузка...</div>;

    return <div style={{
        ...variables,
        width: '100vw',
        height: '100vh',
        minWidth: 0,
        color: 'var(--stroke)'
    }}>
        {isPackaged
            ? <HashRouter>{routes}</HashRouter>
            : <BrowserRouter>{routes}</BrowserRouter>
        }
    </div >
}