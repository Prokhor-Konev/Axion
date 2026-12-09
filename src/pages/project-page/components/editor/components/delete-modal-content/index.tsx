import { useState } from 'react';

import { Radio } from '@components/radio';

import { DeleteChoises, DeleteVariant } from '../../types';


type Props = {
    variant: DeleteVariant;
    onChange: (choices: DeleteChoises) => void;
}

export const DeleteModalContent: React.FC<Props> = ({ variant, onChange }) => {
    const [selected, setSelected] = useState(variant);

    const handleChange = (value: DeleteVariant) => {
        setSelected(value);
        onChange({ variant: value });
    };

    return (
        <Radio.Group
            value={selected}
            onChange={handleChange}
        >
            <Radio.Button value='merge-bars'>Удалить только узел</Radio.Button>
            <Radio.Button value='merge-nodes'>Удалить вместе со стержнями</Radio.Button>
        </Radio.Group>
    );
};