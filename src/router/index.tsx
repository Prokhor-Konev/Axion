import type React from "react";
import { useEffect, useMemo, useState } from 'react';
import { BrowserRouter, HashRouter, Route, Routes } from 'react-router-dom';

import { AppLayout } from '@layouts/app-layout';
import { App } from '@src/App';


export const AppRouter: React.FC = () => {
    const routes = useMemo(() => (
        <Routes>
            <Route element={<AppLayout />}>
                <Route index path="/" element={<App />} />
                <Route path="*" element={'Не нашлось :('}/>
            </Route>
        </Routes>
    ), [])

    const [isPackaged, setIsPackaged] = useState<boolean | null>(null);

    useEffect(() => void window.app.isPackaged().then(setIsPackaged), [])

    if (isPackaged === null) return <div>Загрузка...</div>;

    return isPackaged
        ? <HashRouter>{routes}</HashRouter>
        : <BrowserRouter>{routes}</BrowserRouter>
}