import type { ComponentType, ReactNode, SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement> & { size?: number }
export type Icon = ComponentType<IconProps>

// Desenhos enviados pelo usuário (pacote de imagens de 22/12/2026). Para trocar um, mude só o miolo dele.
function Svg({ size = 24, ...props }: IconProps & { children: ReactNode }) {
  return <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.35" strokeLinecap="round" strokeLinejoin="round" {...props} />
}

export const Archive = (props: IconProps) => <Svg {...props}><rect x="3" y="4" width="26" height="7" rx="2"/><path d="M6 11v14q0 3 3 3h14q3 0 3-3V11M11 16h10"/></Svg>
export const ArrowDown = (props: IconProps) => <Svg {...props}><g transform="rotate(90 16 16)"><path d="M5 16h21M18 8l8 8-8 8"/></g></Svg>
export const ArrowDownLeft = (props: IconProps) => <Svg {...props}><path d="M26 6 6 26M6 13v13h13"/></Svg>
export const ArrowLeft = (props: IconProps) => <Svg {...props}><g transform="rotate(180 16 16)"><path d="M5 16h21M18 8l8 8-8 8"/></g></Svg>
export const ArrowUp = (props: IconProps) => <Svg {...props}><g transform="rotate(-90 16 16)"><path d="M5 16h21M18 8l8 8-8 8"/></g></Svg>
export const ArrowUpDown = (props: IconProps) => <Svg {...props}><path d="M9 27V5l-5 6M9 5l5 6M23 5v22l-5-6m5 6 5-6"/></Svg>
export const ArrowUpRight = (props: IconProps) => <Svg {...props}><path d="M6 26 26 6M13 6h13v13"/></Svg>
export const Backpack = (props: IconProps) => <Svg {...props}><rect x="7" y="8" width="18" height="21" rx="5"/><path d="M12 8V5q4-5 8 0v3M7 16h18"/><rect x="11" y="19" width="10" height="6" rx="2"/></Svg>
export const Bell = (props: IconProps) => <Svg {...props}><g transform="translate(16 16) scale(0.98827) translate(-16.00000 -15.25000)"><g><path d="M5 23q4-4 4-9V11a7 7 0 0 1 14 0v3q0 5 4 9ZM12 26q4 6 8 0M16 3V1.5"/></g></g></Svg>
export const Bold = (props: IconProps) => <Svg {...props}><path d="M10 5h9q6 0 6 5.5T19 16h-9V5 27h10q7 0 7-5.5T20 16h-10"/></Svg>
export const BookOpen = (props: IconProps) => <Svg {...props}><path d="M16 8Q8 3 3 6v21q6-3 13 1 7-4 13-1V6Q24 3 16 8Zm0 0v20"/></Svg>
export const Brain = (props: IconProps) => <Svg {...props}><g transform="translate(16 16) scale(0.94788) translate(-15.81339 -15.17588)"><g><path d="M16 6q-4-5-8-1-4 1-3 6-5 2-3 8 1 5 6 5 2 5 8 2 6 3 8-2 6 0 6-6 1-5-3-7 1-5-3-6-4-4-8 1Zm0 0v20M10 9q-3 3 0 6m-2 7q3 0 3-4m11-9q3 3 0 6m2 7q-3 0-3-4"/></g></g></Svg>
export const Bug = (props: IconProps) => <Svg {...props}><g transform="translate(16 16) scale(1.00000) translate(-16.00000 -17.00000)"><g><ellipse cx="16" cy="18" rx="8" ry="10"/><path d="M16 11v17M11 9 7 4m14 5 4-5M8 14H3m5 7H3m21-7h5m-5 7h5M10 26l-5 4m17-4 5 4"/></g></g></Svg>
export const Cake = (props: IconProps) => <Svg {...props}><rect x="4" y="17" width="24" height="11" rx="3"/><path d="M4 20q3 5 6 0t6 0 6 0 6 0M9 17v-6m7 6v-6m7 6v-6M9 4v3m7-3v3m7-3v3"/></Svg>
export const Calculator = (props: IconProps) => <Svg {...props}><rect x="7" y="2.5" width="18" height="27" rx="3"/><rect x="10" y="6" width="12" height="6" rx="1.5"/><circle cx="13" cy="17" r="1.25" stroke="none" fill="currentColor"/><circle cx="13" cy="22" r="1.25" stroke="none" fill="currentColor"/><circle cx="13" cy="26" r="1.25" stroke="none" fill="currentColor"/><circle cx="19" cy="17" r="1.25" stroke="none" fill="currentColor"/><circle cx="19" cy="22" r="1.25" stroke="none" fill="currentColor"/><circle cx="19" cy="26" r="1.25" stroke="none" fill="currentColor"/></Svg>
export const CalendarArrowDown = (props: IconProps) => <Svg {...props}><rect x="4" y="7" width="24" height="22" rx="3.5"/><path d="M4 14h24M10 3.5v7M22 3.5v7"/><path d="M16 17v9m-4-4 4 4 4-4"/></Svg>
export const CalendarDays = (props: IconProps) => <Svg {...props}><rect x="4" y="7" width="24" height="22" rx="3.5"/><path d="M4 14h24M10 3.5v7M22 3.5v7"/><circle cx="10" cy="19" r="1.2" stroke="none" fill="currentColor"/><circle cx="10" cy="24" r="1.2" stroke="none" fill="currentColor"/><circle cx="16" cy="19" r="1.2" stroke="none" fill="currentColor"/><circle cx="16" cy="24" r="1.2" stroke="none" fill="currentColor"/><circle cx="22" cy="19" r="1.2" stroke="none" fill="currentColor"/><circle cx="22" cy="24" r="1.2" stroke="none" fill="currentColor"/></Svg>
export const CalendarX = (props: IconProps) => <Svg {...props}><rect x="4" y="7" width="24" height="22" rx="3.5"/><path d="M4 14h24M10 3.5v7M22 3.5v7"/><path d="m12 18 8 7m0-7-8 7"/></Svg>
export const Camera = (props: IconProps) => <Svg {...props}><g transform="translate(16 16) scale(0.97199) translate(-16.00000 -16.50000)"><g><path d="M4 10h6l3-5h6l3 5h6q2 0 2 2v13q0 3-3 3H5q-3 0-3-3V12q0-2 2-2Z"/><circle cx="16" cy="18.5" r="5.7"/><circle cx="25" cy="13" r="1.3" stroke="none" fill="currentColor"/></g></g></Svg>
export const CaseSensitive = (props: IconProps) => <Svg {...props}><path d="M3 25 10 6l7 19M6 19h8M20 17q7-5 8 2v6m0-6q-9-1-8 4 1 4 8 0"/></Svg>
export const Check = (props: IconProps) => <Svg {...props}><path d="M5 16l7 7L27 8"/></Svg>
export const ChevronDown = (props: IconProps) => <Svg {...props}><g transform="rotate(90 16 16)"><path d="M12 7l8 9-8 9"/></g></Svg>
export const ChevronLeft = (props: IconProps) => <Svg {...props}><g transform="rotate(180 16 16)"><path d="M12 7l8 9-8 9"/></g></Svg>
export const ChevronRight = (props: IconProps) => <Svg {...props}><g transform="rotate(0 16 16)"><path d="M12 7l8 9-8 9"/></g></Svg>
export const CircleHelp = (props: IconProps) => <Svg {...props}><circle cx="16" cy="16" r="12"/><path d="M12 11q1-5 5-5 5 0 4 4-1 3-5 5v3"/><circle cx="16" cy="23" r="1.5" stroke="none" fill="currentColor"/></Svg>
export const Clapperboard = (props: IconProps) => <Svg {...props}><rect x="4" y="12" width="24" height="16" rx="2.5"/><path d="M4 12 2.5 7 26 2.5l1.5 5Z M8 6l5 4m4-6 5 4M4 18h24"/></Svg>
export const ClipboardCheck = (props: IconProps) => <Svg {...props}><rect x="5" y="7" width="22" height="22" rx="3"/><rect x="10" y="3" width="12" height="7" rx="2"/><g transform="translate(16 19) scale(1)"><path d="M-6 0 -1 5 7 -5"/></g></Svg>
export const Cloud = (props: IconProps) => <Svg {...props}><path d="M9 23a6 6 0 0 1-2-11.7 8 8 0 0 1 15.2-1.7 6.8 6.8 0 0 1 .3 13.4Z"/></Svg>
export const CloudRain = (props: IconProps) => <Svg {...props}><g transform="translate(16 16) scale(0.99776) translate(-15.43328 -14.39194)"><g><g transform="translate(0 -4)"><path d="M9 23a6 6 0 0 1-2-11.7 8 8 0 0 1 15.2-1.7 6.8 6.8 0 0 1 .3 13.4Z"/></g><path d="m10 23-3 5m9-5-3 5m9-5-3 5"/></g></g></Svg>
export const CloudSun = (props: IconProps) => <Svg {...props}><g transform="translate(16 16) scale(0.96245) translate(-15.84952 -12.79200)"><g><circle cx="23" cy="10" r="5"/><path d="M23 2v2m7 6h-2m-1-6 2-2"/><g transform="translate(-1 3) scale(.9)"><path d="M9 23a6 6 0 0 1-2-11.7 8 8 0 0 1 15.2-1.7 6.8 6.8 0 0 1 .3 13.4Z"/></g></g></g></Svg>
export const Code2 = (props: IconProps) => <Svg {...props}><path d="m11 7-8 9 8 9m10-18 8 9-8 9m-3-22-4 26"/></Svg>
export const Coins = (props: IconProps) => <Svg {...props}><g transform="translate(16 16) scale(1.00000) translate(-16.50000 -15.70000)"><g><ellipse cx="13" cy="7" rx="9" ry="4.6"/><path d="M4 7v11q0 5 9 5M4 13q0 4.6 9 4.6M22 7v4"/><ellipse cx="22" cy="17" rx="7" ry="4"/><path d="M15 17v7q0 5 7 5t7-5v-7M15 21q0 4 7 4t7-4"/></g></g></Svg>
export const Copy = (props: IconProps) => <Svg {...props}><rect x="11" y="11" width="17" height="17" rx="3"/><path d="M22 7V5q0-2-3-2H7q-4 0-4 4v12q0 3 3 3h2"/></Svg>
export const Delete = (props: IconProps) => <Svg {...props}><g transform="translate(16 16) scale(1.00000) translate(-15.50004 -16.00000)"><g><path d="M10 7h16q3 0 3 3v12q0 3-3 3H10L2 16Z M16 12l8 8m0-8-8 8"/></g></g></Svg>
export const Dices = (props: IconProps) => <Svg {...props}><g transform="translate(16 16) scale(0.99215) translate(-15.97138 -15.88457)"><g><g transform="rotate(-10 10 10)"><rect x="3" y="3" width="15" height="15" rx="3"/><circle cx="7" cy="7" r="1.3" stroke="none" fill="currentColor"/><circle cx="14" cy="14" r="1.3" stroke="none" fill="currentColor"/></g><g transform="rotate(9 22 22)"><rect x="15" y="15" width="14" height="14" rx="3"/><circle cx="19" cy="19" r="1.3" stroke="none" fill="currentColor"/><circle cx="25" cy="25" r="1.3" stroke="none" fill="currentColor"/><circle cx="22" cy="22" r="1.3" stroke="none" fill="currentColor"/></g></g></g></Svg>
export const Download = (props: IconProps) => <Svg {...props}><path d="M16 3v19m-7-7 7 7 7-7M5 21v6q0 2 2 2h18q2 0 2-2v-6"/></Svg>
export const Dumbbell = (props: IconProps) => <Svg {...props}><g transform="translate(16 16) scale(0.97199) translate(-16.00000 -16.00000)"><g><rect x="4" y="9" width="5.5" height="14" rx="1.6"/><rect x="22.5" y="9" width="5.5" height="14" rx="1.6"/><path d="M9.5 13h13m-13 6h13M2 13v6m28-6v6"/></g></g></Svg>
export const Ellipsis = (props: IconProps) => <Svg {...props}><circle cx="6" cy="16" r="2.2" stroke="none" fill="currentColor"/><circle cx="16" cy="16" r="2.2" stroke="none" fill="currentColor"/><circle cx="26" cy="16" r="2.2" stroke="none" fill="currentColor"/></Svg>
export const Eraser = (props: IconProps) => <Svg {...props}><g transform="translate(16 16) scale(1.00000) translate(-17.00005 -16.00000)"><g><path d="M4 19 17 5q2-2 4 0l7 7q2 2 0 4L17 28h-4Z M10 13l12 12M17 28h13"/></g></g></Svg>
export const ExternalLink = (props: IconProps) => <Svg {...props}><path d="M17 5H8q-4 0-4 4v15q0 4 4 4h15q4 0 4-4v-9M16 16 28 4M19 4h9v9"/></Svg>
export const FileText = (props: IconProps) => <Svg {...props}><path d="M7 3.5h12L26 10v16q0 3-3 3H9q-3 0-3-3V6q0-2.5 1-2.5Z M19 4v6h7"/><path d="M11 15h10m-10 5h10m-10 5h7"/></Svg>
export const FileUp = (props: IconProps) => <Svg {...props}><path d="M7 3.5h12L26 10v16q0 3-3 3H9q-3 0-3-3V6q0-2.5 1-2.5Z M19 4v6h7"/><path d="M16 25v-11m-4 4 4-4 4 4"/></Svg>
export const Film = (props: IconProps) => <Svg {...props}><rect x="4" y="4" width="24" height="24" rx="3"/><path d="M10 4v24M22 4v24M4 11h6M4 21h6m12-10h6m-6 10h6M10 16h12"/></Svg>
export const Flag = (props: IconProps) => <Svg {...props}><path d="M6 29V4M6 6q6-4 12 0 5 3 9 0v15q-4 3-9 0-6-4-12 0"/></Svg>
export const Flame = (props: IconProps) => <Svg {...props}><path d="M16 29C5 29 3 20 7 14q0 4 5 5C9 11 17 9 17 3c5 4 10 9 10 17s-6 9-11 9ZM16 29q-7-6 0-11 7 5 0 11Z"/></Svg>
export const FolderKanban = (props: IconProps) => <Svg {...props}><path d="M4 10V7q0-3 3-3h7l3 4h8q3 0 3 3v13q0 3-3 3H7q-3 0-3-3Z"/><rect x="8" y="12" width="4.8" height="11" rx="1.4"/><rect x="14" y="12" width="4.8" height="6" rx="1.4"/><rect x="20" y="12" width="4.8" height="9" rx="1.4"/></Svg>
export const FolderPen = (props: IconProps) => <Svg {...props}><path d="M4 10V7q0-3 3-3h7l3 4h8q3 0 3 3v13q0 3-3 3H7q-3 0-3-3Z"/><g transform="translate(15 14) scale(.85)"><path d="M1 10 11 0l4 4L5 14H1Z M9 2l4 4"/></g></Svg>
export const Gamepad2 = (props: IconProps) => <Svg {...props}><path d="M9 9h14q4 0 6 11 0 5-4 5l-5-5h-8l-5 5q-4 0-4-5 2-11 6-11ZM8 12v8m-4-4h8"/><circle cx="22" cy="13" r="1.7" stroke="none" fill="currentColor"/><circle cx="25" cy="17" r="1.7" stroke="none" fill="currentColor"/></Svg>
export const Gift = (props: IconProps) => <Svg {...props}><rect x="4" y="10" width="24" height="6" rx="2"/><rect x="6" y="16" width="20" height="12" rx="2"/><path d="M16 10v18M16 10Q6 11 8 5q5-5 8 5 3-10 8-5 2 6-8 5Z"/></Svg>
export const GraduationCap = (props: IconProps) => <Svg {...props}><path d="M3 12 16 5l13 7-13 7Z M8 15v7q8 6 16 0v-7M28 12v10"/><circle cx="28" cy="24" r="1.3" stroke="none" fill="currentColor"/></Svg>
export const HandCoins = (props: IconProps) => <Svg {...props}><g transform="translate(16 16) scale(1.00000) translate(-16.50000 -15.50000)"><g><circle cx="23" cy="8" r="5"/><path d="M23 5v6M3 18h6l6-4h5q4 0 4 3t-4 3h-3M3 25h6l9 3 10-8q4-4 0-5l-4 3M3 16v12"/></g></g></Svg>
export const Heading2 = (props: IconProps) => <Svg {...props}><path d="M4 6v20M15 6v20M4 16h11M20 17q0-3.5 4-3.5 4.5 0 4 4-1 3-7 7h8"/></Svg>
export const HeartPulse = (props: IconProps) => <Svg {...props}><path d="M16 28 5 17C-2 8 9 2 16 10c7-8 18-2 11 7Z M3 16h7l3-5 4 10 4-5h8"/></Svg>
export const Hourglass = (props: IconProps) => <Svg {...props}><path d="M7 4h18M7 28h18M10 4v5q0 3 6 7-6 4-6 7v5M22 4v5q0 3-6 7 6 4 6 7v5M11 24l5-4 5 4"/></Svg>
export const House = (props: IconProps) => <Svg {...props}><path d="M3.5 15 14 5q2-2 4 0L28.5 15M7 13v12q0 3 3 3h12q3 0 3-3V13M13 28V19h6v9"/></Svg>
export const HousePlug = (props: IconProps) => <Svg {...props}><path d="M3 15 16 4l13 11M7 13v14h18V13M12 17h8v3q0 4-4 4t-4-4ZM13.5 14v3m5-3v3M16 24v3"/></Svg>
export const ImageDown = (props: IconProps) => <Svg {...props}><rect x="3" y="3" width="26" height="23" rx="4"/><circle cx="10" cy="9" r="2.2"/><path d="m4 22 6-7 5 5"/><path d="M23 16v13m-5-5 5 5 5-5"/></Svg>
export const ImageUp = (props: IconProps) => <Svg {...props}><rect x="3" y="3" width="26" height="23" rx="4"/><circle cx="10" cy="9" r="2.2"/><path d="m4 22 6-7 5 5"/><path d="M23 29V16m-5 5 5-5 5 5"/></Svg>
export const KeyRound = (props: IconProps) => <Svg {...props}><circle cx="11" cy="10" r="7"/><path d="m16 15 13 13m-5-5 4-4m-8 0 4-4"/></Svg>
export const Layers = (props: IconProps) => <Svg {...props}><path d="M3 10 16 3l13 7-13 7ZM3 16l13 7 13-7M3 22l13 7 13-7"/></Svg>
export const Lightbulb = (props: IconProps) => <Svg {...props}><g transform="translate(16 16) scale(0.91190) translate(-15.99998 -14.00000)"><g><path d="M11 22v-3q-6-5-5-10a10 10 0 0 1 20 0q1 5-5 10v3ZM11 26h10m-8 3h6"/></g></g></Svg>
export const Link2 = (props: IconProps) => <Svg {...props}><g transform="translate(16 16) scale(0.91190) translate(-16.00000 -15.99997)"><g><path d="M11 20l10-10M13 9 9 5 3 11q-4 4 0 8t8 0l3-3M19 23l4 4 6-6q4-4 0-8t-8 0l-3 3"/></g></g></Svg>
export const List = (props: IconProps) => <Svg {...props}><circle cx="6" cy="8" r="1.6" stroke="none" fill="currentColor"/><path d="M12 8h16"/><circle cx="6" cy="16" r="1.6" stroke="none" fill="currentColor"/><path d="M12 16h16"/><circle cx="6" cy="24" r="1.6" stroke="none" fill="currentColor"/><path d="M12 24h16"/></Svg>
export const ListChecks = (props: IconProps) => <Svg {...props}><g transform="translate(8 8) scale(0.58)"><path d="M-6 0 -1 5 7 -5"/></g><path d="M14 8h14"/><g transform="translate(8 16) scale(0.58)"><path d="M-6 0 -1 5 7 -5"/></g><path d="M14 16h14"/><g transform="translate(8 24) scale(0.58)"><path d="M-6 0 -1 5 7 -5"/></g><path d="M14 24h14"/></Svg>
export const LockKeyhole = (props: IconProps) => <Svg {...props}><rect x="7" y="13" width="18" height="15" rx="3.5"/><path d="M11 13V9a5 5 0 0 1 10 0v4"/><circle cx="16" cy="19" r="1.7"/><path d="M16 21v3"/></Svg>
export const Map = (props: IconProps) => <Svg {...props}><path d="M4 8 12 4l8 4 8-4v20l-8 4-8-4-8 4ZM12 4v20M20 8v20"/></Svg>
export const MapPin = (props: IconProps) => <Svg {...props}><g transform="translate(16 16) scale(0.94099) translate(-16.00000 -15.50000)"><g><path d="M16 30C12 25 5 19 5 12a11 11 0 0 1 22 0c0 7-7 13-11 18Z"/><circle cx="16" cy="12" r="4"/></g></g></Svg>
export const Medal = (props: IconProps) => <Svg {...props}><circle cx="16" cy="21" r="8"/><path d="M10 15 5 3h8l3 8 3-8h8l-5 12"/><path d="m16 17-3 5h6Z"/></Svg>
export const MessageCircle = (props: IconProps) => <Svg {...props}><path d="M28.5 15a12 12 0 0 1-12.5 12q-3 0-6-1.5L3 28l2.5-7A12 12 0 1 1 28.5 15Z"/></Svg>
export const Mic = (props: IconProps) => <Svg {...props}><g transform="translate(16 16) scale(0.97199) translate(-16.00000 -16.00000)"><g><rect x="12" y="2" width="8" height="18" rx="4"/><path d="M7.5 13v3.5a8.5 8.5 0 0 0 17 0V13M16 25v5m-5 0h10"/></g></g></Svg>
export const Minus = (props: IconProps) => <Svg {...props}><path d="M5 16h22"/></Svg>
export const Moon = (props: IconProps) => <Svg {...props}><path d="M27 20A12 12 0 0 1 12 4a12 12 0 1 0 15 16Z"/></Svg>
export const NotebookPen = (props: IconProps) => <Svg {...props}><path d="M10 4h15q3 0 3 3v20H8V6q0-2 2-2Z M11 4v23M5 9h5M5 15h5M5 21h5"/><path d="M15 9h8M15 14h5m-5 5h1"/><g transform="translate(17 16) scale(.85)"><path d="M1 9 10 0l4 4-9 9-5 1ZM8 2l4 4"/></g></Svg>
export const NotebookText = (props: IconProps) => <Svg {...props}><path d="M10 4h15q3 0 3 3v20H8V6q0-2 2-2Z M11 4v23M5 9h5M5 15h5M5 21h5"/><path d="M15 10h9m-9 6h9m-9 6h6"/></Svg>
export const Package = (props: IconProps) => <Svg {...props}><path d="M4 9 16 3l12 6v14l-12 6-12-6ZM4 9l12 6 12-6M16 15v14M10 6l12 6v5"/></Svg>
export const PanelLeft = (props: IconProps) => <Svg {...props}><rect x="3" y="5" width="26" height="22" rx="3"/><path d="M12 5v22M7 11h1M7 16h1"/></Svg>
export const Pause = (props: IconProps) => <Svg {...props}><rect x="7" y="5" width="6" height="22" rx="2"/><rect x="19" y="5" width="6" height="22" rx="2"/></Svg>
export const PawPrint = (props: IconProps) => <Svg {...props}><g transform="translate(7 12) rotate(-22)"><ellipse cx="0" cy="0" rx="3.2" ry="4"/></g><g transform="translate(13 7.5) rotate(-8)"><ellipse cx="0" cy="0" rx="3" ry="4.4"/></g><g transform="translate(20 7.5) rotate(8)"><ellipse cx="0" cy="0" rx="3" ry="4.4"/></g><g transform="translate(26 12) rotate(22)"><ellipse cx="0" cy="0" rx="3.2" ry="4"/></g><path d="M7 23q0-4 4-6 3-5 5-5 4 0 7 5 5 3 3 7-1 5-6 4-4-3-8 0-6 1-5-5Z"/></Svg>
export const PenLine = (props: IconProps) => <Svg {...props}><path d="M4 21 21 4l7 7-17 16-8 1Z M18 7l7 7M4 21l7 6M18 29h11"/></Svg>
export const Pencil = (props: IconProps) => <Svg {...props}><path d="M5 21 20.5 5.5q2-2 4 0l2 2q2 2 0 4L11 27l-7 1ZM18 8l6 6M5 21l6 6"/></Svg>
export const Pill = (props: IconProps) => <Svg {...props}><g transform="rotate(39 16 16)"><rect x="10" y="3" width="12" height="26" rx="6"/><path d="M10 16h12"/></g></Svg>
export const Play = (props: IconProps) => <Svg {...props}><path d="M9 5q0-1 2 0l15 10q1 1 0 2L11 27q-2 1-2-1Z"/></Svg>
export const Plus = (props: IconProps) => <Svg {...props}><path d="M16 5v22M5 16h22"/></Svg>
export const QrCode = (props: IconProps) => <Svg {...props}><rect x="3" y="3" width="8" height="8" rx="1"/><rect x="21" y="3" width="8" height="8" rx="1"/><rect x="3" y="21" width="8" height="8" rx="1"/><circle cx="7" cy="7" r="1.7" stroke="none" fill="currentColor"/><circle cx="25" cy="7" r="1.7" stroke="none" fill="currentColor"/><circle cx="7" cy="25" r="1.7" stroke="none" fill="currentColor"/><path d="M16 3v7m0 6h6v6h7v7h-7m-6-9v9M3 16h8m18 0h-3"/></Svg>
export const RefreshCw = (props: IconProps) => <Svg {...props}><path d="M27 13A11 11 0 0 0 8 7L5 11M27 4v9h-9M5 19a11 11 0 0 0 19 6l3-4M5 28v-9h9"/></Svg>
export const Repeat = (props: IconProps) => <Svg {...props}><g transform="translate(16 16) scale(0.97199) translate(-16.00000 -16.00000)"><g><path d="M4 13q0-6 6-6h17m-5-5 5 5-5 5M28 19q0 6-6 6H5m5-5-5 5 5 5"/></g></g></Svg>
export const Repeat2 = (props: IconProps) => <Svg {...props}><path d="M4 13V9h23m-5-5 5 5-5 5M28 19v4H5m5-5-5 5 5 5"/></Svg>
export const RotateCcw = (props: IconProps) => <Svg {...props}><path d="M5 15a11 11 0 1 1 4 10M5 6v9h9"/></Svg>
export const Ruler = (props: IconProps) => <Svg {...props}><g transform="rotate(-42 16 16)"><rect x="3" y="11" width="26" height="10" rx="2"/><path d="M8 11v5m5-5v3m5-3v5m5-5v3"/></g></Svg>
export const Search = (props: IconProps) => <Svg {...props}><circle cx="13.5" cy="13.5" r="8.5"/><path d="m20 20 8 8"/></Svg>
export const Share2 = (props: IconProps) => <Svg {...props}><g transform="translate(16 16) scale(0.97199) translate(-15.50000 -16.00000)"><g><circle cx="7" cy="16" r="4"/><circle cx="24" cy="6" r="4"/><circle cx="24" cy="26" r="4"/><path d="m10.5 14 10-6m-10 10 10 6"/></g></g></Svg>
export const Shuffle = (props: IconProps) => <Svg {...props}><path d="M3 8h5l16 16h5m-5-5 5 5-5 5M3 24h5l5-5m5-6 6-5h5m-5-5 5 5-5 5"/></Svg>
export const SkipForward = (props: IconProps) => <Svg {...props}><path d="M5 6 22 16 5 26ZM27 6v20"/></Svg>
export const SlidersHorizontal = (props: IconProps) => <Svg {...props}><path d="M4 7h5M15 7h13"/><circle cx="12" cy="7" r="3"/><path d="M4 16h15M25 16h3"/><circle cx="22" cy="16" r="3"/><path d="M4 25h3M13 25h15"/><circle cx="10" cy="25" r="3"/></Svg>
export const Sparkles = (props: IconProps) => <Svg {...props}><g transform="translate(16 16) scale(0.94103) translate(-16.50031 -16.50031)"><g><path d="M13 2q1 10 11 11-10 1-11 11Q12 14 2 13 12 12 13 2ZM25 19q1 5 6 6-5 1-6 6-1-5-6-6 5-1 6-6Z"/></g></g></Svg>
export const Square = (props: IconProps) => <Svg {...props}><rect x="6" y="6" width="20" height="20" rx="3.5"/></Svg>
export const Star = (props: IconProps) => <Svg {...props}><path d="m16 3 4 8.4 9.2 1.1-6.7 6.5 1.7 9.3-8.2-4.6-8.2 4.6 1.7-9.3-6.7-6.5 9.2-1.1Z"/></Svg>
export const Stethoscope = (props: IconProps) => <Svg {...props}><path d="M5 4v8q0 7 7 7t7-7V4M3 4h4m10 0h4M12 19v3a6 6 0 0 0 12 0v-3"/><circle cx="24" cy="16" r="3"/></Svg>
export const Sun = (props: IconProps) => <Svg {...props}><g transform="translate(16 16) scale(0.97199) translate(-16.00000 -16.00000)"><g><circle cx="16" cy="16" r="7"/><g transform="rotate(0 16 16)"><path d="M16 2v3.2"/></g><g transform="rotate(45 16 16)"><path d="M16 2v3.2"/></g><g transform="rotate(90 16 16)"><path d="M16 2v3.2"/></g><g transform="rotate(135 16 16)"><path d="M16 2v3.2"/></g><g transform="rotate(180 16 16)"><path d="M16 2v3.2"/></g><g transform="rotate(225 16 16)"><path d="M16 2v3.2"/></g><g transform="rotate(270 16 16)"><path d="M16 2v3.2"/></g><g transform="rotate(315 16 16)"><path d="M16 2v3.2"/></g></g></g></Svg>
export const Table2 = (props: IconProps) => <Svg {...props}><rect x="3.5" y="5" width="25" height="22" rx="2.8"/><path d="M3.5 12h25m-25 7h25M12 5v22m8-22v22"/></Svg>
export const Target = (props: IconProps) => <Svg {...props}><circle cx="16" cy="16" r="12"/><circle cx="16" cy="16" r="8"/><circle cx="16" cy="16" r="4"/></Svg>
export const Trash2 = (props: IconProps) => <Svg {...props}><path d="M5 8h22M10 8V4h12v4M8 8l1.5 17q0 3 3 3h7q3 0 3-3L24 8M13 13v10M19 13v10"/></Svg>
export const TriangleAlert = (props: IconProps) => <Svg {...props}><g transform="translate(16 16) scale(0.97200) translate(-16.00000 -16.00003)"><g><path d="M16 4 30 28H2ZM16 12v7"/><circle cx="16" cy="24" r="1.5" stroke="none" fill="currentColor"/></g></g></Svg>
export const Tv = (props: IconProps) => <Svg {...props}><g transform="translate(16 16) scale(1.00000) translate(-16.00000 -16.50000)"><g><rect x="3" y="8" width="26" height="19" rx="4"/><path d="m10 3 6 5 6-5M11 30h10"/></g></g></Svg>
export const Undo2 = (props: IconProps) => <Svg {...props}><path d="M6 11h13q9 0 9 8t-9 8h-4M13 4l-7 7 7 7"/></Svg>
export const UserRound = (props: IconProps) => <Svg {...props}><circle cx="16" cy="9" r="5.5"/><path d="M5 28v-2q0-9 11-9t11 9v2Z"/></Svg>
export const Users = (props: IconProps) => <Svg {...props}><circle cx="11" cy="10" r="4.2"/><circle cx="23" cy="11" r="3.5"/><path d="M2.5 27v-2q0-7 8.5-7t8.5 7v2M20 18q8.5 0 9 7v2"/></Svg>
export const Wallet = (props: IconProps) => <Svg {...props}><path d="M4 9V7q0-2 3-3l16-1 2 6"/><rect x="3.5" y="9" width="25" height="19" rx="4"/><path d="M28 15h-8q-4 0-4 3.5t4 3.5h8"/><circle cx="21" cy="18.5" r="1.4" stroke="none" fill="currentColor"/></Svg>
export const Wrench = (props: IconProps) => <Svg {...props}><g transform="translate(16 16) scale(0.98497) translate(-14.80008 -15.08970)"><g><path d="M27 4q4 7-2 11-3 2-8 1L7 27q-3 3-5 0-2-2 0-5l11-10Q10 6 16 3q3-2 6-1l-6 5 2 5 5 1Z"/></g></g></Svg>
export const X = (props: IconProps) => <Svg {...props}><path d="M7 7l18 18M25 7 7 25"/></Svg>
export const Zap = (props: IconProps) => <Svg {...props}><g transform="translate(16 16) scale(0.97201) translate(-16.00005 -16.00001)"><g><path d="M18 2 5 18h10l-1 12 13-17H17Z"/></g></g></Svg>
