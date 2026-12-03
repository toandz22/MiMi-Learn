import { describe, expect, it } from 'vitest';

import { isCorrectChoice, isCorrectPair } from './proof';
import { sha256Hex } from './sha256';

describe('sha256Hex', () => {
    it('khớp các vector chuẩn của SHA-256', () => {
        expect(sha256Hex('')).toBe('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
        expect(sha256Hex('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
        expect(sha256Hex('abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq')).toBe(
            '248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1',
        );
    });

    it('xử lý chữ có dấu tiếng Việt (UTF-8) và độ dài sát ranh giới khối 64 byte', () => {
        expect(sha256Hex('con mèo')).toBe('4d7c18630fd35ce8a21e030162f09561bf550b3df2e2a91026067604f0e84015'); // tính bằng PHP hash('sha256', ...)
        expect(sha256Hex('a'.repeat(55))).toHaveLength(64);
        expect(sha256Hex('a'.repeat(56))).toHaveLength(64);
        expect(sha256Hex('a'.repeat(64))).toBe('ffe054fe7ae0cb6dc65c3af9b61d5209f439851db43d0ba5997337df154668eb');
    });
});

describe('isCorrectChoice', () => {
    // Giá trị tính bằng PHP: hash('sha256', 'a1b2c3d4e5f60718:12'); giữ hai bên (AnswerProof.php và proof.ts) khớp nhau.
    const question = { salt: 'a1b2c3d4e5f60718', proof: 'd9b4a957c3bbe3041386aaa2ff6bfc0bb25338ad56b70b8f8d66d3ca1efa948d' };

    it('chỉ ô đúng khớp dấu băm', () => {
        expect(isCorrectChoice(question, 12)).toBe(true);
        expect(isCorrectChoice(question, 13)).toBe(false);
        expect(isCorrectChoice(question, 1)).toBe(false);
    });
});

describe('isCorrectPair (M1)', () => {
    // Giá trị tính bằng PHP: hash('sha256', 'a1b2c3d4e5f60718:12:12') = AnswerProof::pairProof(salt, 12, 12).
    const question = {
        salt: 'a1b2c3d4e5f60718',
        pairs: [{ wordId: 12, headword: 'cat', ipa: '', meaningVi: '', proof: '93c31e6e7d6245ef0a0bf8a0ffcb31ec18dfb4e49f1d701f69102e2f9ef113b8' }],
    };

    it('chỉ hình đúng của từ đó khớp; từ không có trong vòng thì không bao giờ đúng', () => {
        expect(isCorrectPair(question, 12, 12)).toBe(true);
        expect(isCorrectPair(question, 12, 13)).toBe(false);
        expect(isCorrectPair(question, 13, 13)).toBe(false);
    });
});
