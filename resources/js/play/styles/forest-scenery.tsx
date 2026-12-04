import { type CSSProperties, type ReactNode } from 'react';

/**
 * Cảnh nền Rừng xanh (canvas K1): đồi, hai cây ở mép, lá bay, và vài con vật đi ngang (cáo, thỏ, bướm).
 * Chỉ SVG/CSS, vài KB. Công tắc Hiệu ứng tắt (`<html data-fx="off">`) thì CSS dừng mọi chuyển động; con vật đứng yên ở `--rx`.
 */
function Fox() {
    return (
        <g transform="scale(1.5 1.5)">
            <ellipse cx="-30" cy="-18" rx="13" ry="6" transform="rotate(-25 -30 -18)" fill="#F2A65A" />
            <circle cx="-38" cy="-24" r="3.5" fill="#fff" />
            <ellipse cx="0" cy="-16" rx="22" ry="11" fill="#F2A65A" />
            <circle cx="22" cy="-24" r="10" fill="#F2A65A" />
            <polygon points="15,-31 17,-44 24,-32" fill="#F2A65A" />
            <polygon points="24,-32 31,-42 31,-29" fill="#F2A65A" />
            <ellipse cx="29" cy="-21" rx="6" ry="4" fill="#fff" />
            <circle cx="34" cy="-22" r="2" fill="#1B2430" />
            <circle cx="23" cy="-26" r="1.8" fill="#1B2430" />
            <g fill="#A55E1E">
                <rect x="-14" y="-8" width="4" height="8" />
                <rect x="-6" y="-8" width="4" height="8" />
                <rect x="8" y="-8" width="4" height="8" />
                <rect x="15" y="-8" width="4" height="8" />
            </g>
        </g>
    );
}

function Rabbit() {
    return (
        <g transform="scale(-1.4 1.4)">
            <circle cx="-17" cy="-14" r="5" fill="#fff" />
            <ellipse cx="0" cy="-12" rx="17" ry="11" fill="#fff" stroke="#C9B8C0" strokeWidth="2" />
            <circle cx="16" cy="-20" r="9" fill="#fff" stroke="#C9B8C0" strokeWidth="2" />
            <ellipse cx="13" cy="-38" rx="3.5" ry="10" fill="#fff" stroke="#C9B8C0" strokeWidth="2" />
            <ellipse cx="21" cy="-37" rx="3.5" ry="10" fill="#fff" stroke="#C9B8C0" strokeWidth="2" />
            <ellipse cx="13" cy="-38" rx="1.6" ry="7" fill="#FFB3CF" />
            <circle cx="20" cy="-22" r="1.8" fill="#1B2430" />
            <circle cx="25" cy="-19" r="1.6" fill="#FF8FB8" />
            <ellipse cx="8" cy="-2" rx="7" ry="3" fill="#fff" stroke="#C9B8C0" strokeWidth="2" />
        </g>
    );
}

function Butterfly() {
    return (
        <g transform="scale(-1.4 1.4)">
            <g className="play-flap">
                <ellipse cx="-8" cy="-9" rx="9" ry="12" transform="rotate(-25 -8 -9)" fill="#FF9EC8" />
                <ellipse cx="8" cy="-9" rx="9" ry="12" transform="rotate(25 8 -9)" fill="#FF9EC8" />
                <ellipse cx="-6" cy="5" rx="6" ry="8" fill="#B89BFF" />
                <ellipse cx="6" cy="5" rx="6" ry="8" fill="#B89BFF" />
            </g>
            <rect x="-1.5" y="-12" width="3" height="22" rx="1.5" fill="#1B2430" />
        </g>
    );
}

function Tree({ className, trunk, crown }: { className: string; trunk: string; crown: ReactNode }) {
    return (
        <svg aria-hidden="true" viewBox="0 0 70 110" className={className}>
            <rect x="28" y="56" width="14" height="54" rx="5" fill={trunk} />
            {crown}
        </svg>
    );
}

export function ForestScenery() {
    return (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden" data-testid="play-backdrop">
            {/* Đồi dưới đáy */}
            <svg viewBox="0 0 390 120" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[13%] w-full">
                <ellipse cx="60" cy="130" rx="230" ry="80" fill="#8FD07A" />
                <ellipse cx="340" cy="140" rx="220" ry="90" fill="#6DBB63" />
            </svg>
            <Tree
                className="absolute bottom-[7%] -left-1 h-[110px] w-[70px] lg:h-[200px] lg:w-[128px]"
                trunk="#8A5A3B"
                crown={
                    <>
                        <circle cx="35" cy="34" r="30" fill="#4CAF50" />
                        <circle cx="14" cy="52" r="20" fill="#3E9B5A" />
                    </>
                }
            />
            <Tree
                className="absolute right-0 bottom-[6%] h-[96px] w-[60px] lg:h-[180px] lg:w-[112px]"
                trunk="#8A5A3B"
                crown={<circle cx="35" cy="34" r="26" fill="#4CAF50" />}
            />
            {/* Lá bay */}
            <svg viewBox="0 0 48 30" className="animate-mimi-float absolute top-[18%] right-[10%] w-10 lg:w-14">
                <path d="M2 18 q18 -26 40 0 q-18 20 -40 0z" fill="#8FD07A" />
            </svg>
            <svg viewBox="0 0 40 26" className="animate-mimi-float absolute top-[66%] left-[8%] w-8 [animation-delay:-2s] lg:w-12">
                <path d="M2 20 q14 -20 32 0 q-14 16 -32 0z" fill="#6DBB63" />
            </svg>
            {/* Con vật đi ngang (mỗi con một đường, tốc độ riêng) */}
            <div
                className="play-walk absolute bottom-[8%] left-0 w-[110px]"
                style={{ '--d': '48s', '--dl': '-10s', '--rx': '40px' } as CSSProperties}
            >
                <svg viewBox="-50 -60 110 70" className="play-step w-full" style={{ '--dl': '-3.7s' } as CSSProperties}>
                    <Fox />
                </svg>
            </div>
            <div
                className="play-walkr absolute bottom-[11%] left-0 w-[80px]"
                style={{ '--d': '56s', '--dl': '-34s', '--rx': '300px' } as CSSProperties}
            >
                <svg viewBox="-40 -60 80 70" className="play-hop w-full" style={{ '--dl': '-12.6s' } as CSSProperties}>
                    <Rabbit />
                </svg>
            </div>
            <div className="play-walkr absolute top-[58%] left-0 w-[60px]" style={{ '--d': '42s', '--dl': '-8s', '--rx': '200px' } as CSSProperties}>
                <svg viewBox="-30 -30 60 50" className="play-bob w-full" style={{ '--dl': '-3s' } as CSSProperties}>
                    <Butterfly />
                </svg>
            </div>
        </div>
    );
}
