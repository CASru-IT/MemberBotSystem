let active = false;

function tryStartQrOperation() {
    if (active) return false;
    active = true;
    return true;
}

function finishQrOperation() {
    active = false;
}

module.exports = {
    tryStartQrOperation,
    finishQrOperation,
    busyMessage: 'QRコードを生成・送信中、またはリセット中です。完了後にもう一度実行してください。',
};
