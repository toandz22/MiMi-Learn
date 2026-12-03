import { createContext, type ReactNode, useContext } from 'react';

import { type PlayStyleDef, playStyleVars, resolvePlayStyle } from './play-styles';

const PlayStyleContext = createContext<PlayStyleDef>(resolvePlayStyle(null));

/** Style đang áp cho màn chơi (khung nền đọc nó để chọn cảnh nền). */
export function usePlayStyle(): PlayStyleDef {
    return useContext(PlayStyleContext);
}

/**
 * Phạm vi của một style: đặt token (biến CSS) và `data-play-style` cho mọi thứ bên trong (kể cả hộp thoại, confetti).
 * `display: contents` để không thêm khung bố cục nào; biến CSS và bộ chọn con cháu vẫn hoạt động.
 */
export function StyleScope({ code, children }: { code: string; children: ReactNode }) {
    const style = resolvePlayStyle(code);

    return (
        <PlayStyleContext.Provider value={style}>
            <div data-play-style={style.code} data-play-shape={style.shape} className="contents" style={playStyleVars(style.code)}>
                {children}
            </div>
        </PlayStyleContext.Provider>
    );
}
