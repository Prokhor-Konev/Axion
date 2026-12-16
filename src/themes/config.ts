import type { Themes } from "@themes";
import lightBackground from '@assets/backgrounds/brushes-background-light.svg';
import darkBackground from '@assets/backgrounds/brushes-background.svg';


export const THEMES: Themes = {
    dark: {
        colors: {
            "bg": '#1F2A37',
            "bg-2": '#253241',
            "accent": '#4A8DFF',
            "accent-1": '#BFD7FF',
            "stroke": '#E8EEF7',
            "stroke-1": '#F8FAFF',
            "gray": '#485563',
            "gray-1": '#7A8CA3',
            "gray-2": '#D6E3F8',
            "warning": '#F1955C',
            "danger": '#FF4A4D',
            "success": '#6EC448',
            'distributed': '#1454C4',
            'nx': '#3767B9',
            'sigmaX': '#2AA367',
            'ux': '#A3712A'
        },
        assets: {
            "home-background": darkBackground
        }
    },
    light: {
        colors: {
            "bg": "#E8EEF7",
            "bg-2": '#D0D5DD',
            "accent": "#4A8DFF",
            "accent-1": "#BFD7FF",
            "stroke": "#141b24",
            "stroke-1": "#1F2A37",
            "gray": "#8b9fb9",
            "gray-1": "#7A8CA3",
            "gray-2": "#485563",
            "warning": "#F1955C",
            "danger": "#FF4A4D",
            "success": '#6EC448',
            'distributed': '#1045a1',
            'nx': '#2A4E8C',
            'sigmaX': '#207E4F',
            'ux': '#785320'
        },
        assets: {
            "home-background": lightBackground
        }
    }
}