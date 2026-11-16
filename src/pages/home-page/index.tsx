import React, { useEffect } from 'react';

import { ProjectsApi } from '@api/projects-api';

import s from './styles.module.scss';


export const HomePage: React.FC = () => {

    useEffect(() => {
        ProjectsApi.fetch().then(res => {
            console.log(res);
            if (res.success) {
                console.log("Data: ", res.data.projects);
            } else {
                console.log("Error: ", res.error);
            }
        });
    }, [])

    return (
        <div className={s.container}>

        </div>
    )
}