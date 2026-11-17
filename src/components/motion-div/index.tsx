import { HTMLMotionProps, motion } from 'motion/react';
import React from 'react';


type Props = {
    /** Включить появление с "выпрыгиванием". По умолчанию: `true` */
    withScale?: boolean;
} & Omit<HTMLMotionProps<'div'>, 'ref'>

export const MotionDiv: React.FC<Props> = ({ withScale = true, children, ...props }) => {
    return <motion.div
        initial={{ opacity: 0, scale: withScale ? 0 : 1 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: withScale ? 0 : 1 }}
        transition={{ duration: 0.2 }}
        {...props}
    >
        {children}
    </motion.div>
}