import { AnimatePresence, motion } from 'motion/react';
import React, { useEffect, useState } from 'react';

import { RoughSurface } from '@components/rough-surface';


type Props = {
    loading: boolean;
    type?: 'spin' | 'logo-spin';
    size?: 16 | 24 | 32;
    children?: React.ReactNode;
}

export const Loader: React.FC<Props> = ({ loading, type = 'spin', size = 24, children = null }) => {
    const [exitComplete, setExitComplete] = useState(!loading);

    useEffect(() => {
        if (loading) setExitComplete(false);
    }, [loading]);

    if (!loading && exitComplete) return children;

    return (
        <AnimatePresence onExitComplete={() => setExitComplete(true)}>
            {loading
                ? type === 'spin'
                    ? <motion.div
                        style={{ width: size, height: size, transformOrigin: 'center' }}
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0 }}
                        transition={{
                            duration: 0.2
                        }}
                    >
                        <motion.div
                            animate={{ scale: [0.9, 1, 0.9], rotate: '360deg' }}
                            transition={{
                                scale: {
                                    duration: 0.8,
                                    repeat: Infinity,
                                    ease: 'easeInOut'
                                },
                                rotate: {
                                    duration: 0.8,
                                    repeat: Infinity,
                                    ease: 'linear'
                                }
                            }}
                        >
                            <RoughSurface
                                baseSize={{ width: size, height: size }}
                                rough={{ fillWeight: 0 }}
                                states={{
                                    normal: { randomSeed: true },
                                }}
                                needHover={false}
                                renderPath={({ width, height }) => (
                                    <path
                                        stroke='var(--accent)'
                                        strokeWidth={2}
                                        d={`M 0 ${height / 2} Q 0 0 ${width / 2} 0 Q ${width} 0 ${width} ${height / 2} Q ${width} ${height} ${width / 2} ${height}`}
                                    />
                                )}
                            />
                        </motion.div>
                    </motion.div>
                    : type === 'logo-spin'
                        ? <motion.div>

                        </motion.div>
                        : null
                : null
            }
        </AnimatePresence >


    )
}