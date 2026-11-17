import React, { useEffect, useState } from 'react';

import { RoughSurface } from '@components/rough-surface';
import { Loader } from '@components/spinner';

import s from './styles.module.scss';


type AppMetaProps = {
    version: string | null;
}

export const StatusBar: React.FC = () => {
    const [appMeta, setAppMeta] = useState<AppMetaProps>({ version: null });

    useEffect(() => {
        window.app.getAppVersion().then(version => setAppMeta(p => ({ ...p, version })))
    }, [])

    return (
        <div className={s.container}>
            <RoughSurface
                baseSize={{ width: 100, height: 2 }}
                renderPath={s => <path d={`M 0 0 L ${s.width} 0F`} />}
                className={s.divider}
                backgroundClassName={s['divider-line-container']}
                needHover={false}
            >
                <div style={{ width: 'calc(100vw - 24px)', height: 2 }} />
            </RoughSurface>
            <div className={s['app-meta']}>
                <div className={s['app-version']}>
                    <Loader
                        loading={appMeta.version === null}
                        size={16}
                    >
                        Axion {appMeta.version}
                    </Loader>
                </div>
            </div>
        </div>
    )
}