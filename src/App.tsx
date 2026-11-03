import { useState } from 'react';

import { Button } from '@components/button';
import { Input } from '@components/input';
import { RoughSurface } from '@components/rough-surface';
import { Loader } from '@components/spinner';

import { Icon } from './icons';


import type React from 'react';
export const App: React.FC = () => {
	const [value, setValue] = useState('');
	const [isVisible, setIsVisble] = useState(false);
	return (
		<main style={{ padding: 32, fontFamily: "sans-serif", display: 'flex', gap: 8, flexWrap: 'wrap' }}>
			<h1>Axion</h1>
			<Icon type='home' />
			<Button onClick={() => setIsVisble(p => !p)}>Акцентная кнопка</Button>
			<Button color='warning'>Предупреждающая кнопка</Button>
			<Button color='danger'>Опасная кнопка</Button>
			<Button type='secondary'>Акцентная 2-ая кнопка</Button>
			<Button type='secondary' color='warning'>Предупреждающая 2-ая кнопка</Button>
			<Button type='secondary' color='danger'>Опасная 2-ая кнопка</Button>
			<Input
				type='text'
				value={value}
				onChange={setValue}
				label='Поле ввода:'
				labelWidth={250}
				placeholder='Введите данные...'
			/>
			<RoughSurface renderPath='rect' baseSize={{ width: 100, height: 200 }} padding={32}>
				{value}
			</RoughSurface>

			<Loader loading={isVisible} />
		</main>
	);
}
