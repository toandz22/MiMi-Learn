/**
 * Nhớ style bé chọn ở F3b theo tên bé (P1.10). Gửi một lần, không cần hàng đợi: nếu mất mạng thì lần sau bé chọn lại,
 * ván chơi không bị ảnh hưởng. Chỉ gửi id bé (nội bộ) và khóa style; không tên, không dữ liệu cá nhân.
 */
export async function saveStyle(endpoint: string, studentId: number, style: string, send: typeof fetch = fetch): Promise<boolean> {
    try {
        const response = await send(endpoint, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ student_id: studentId, style }),
            credentials: 'same-origin',
            referrerPolicy: 'no-referrer',
        });

        return response.ok;
    } catch {
        return false;
    }
}
