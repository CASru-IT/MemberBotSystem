// Discord REST errors can include webhook tokens and attachment contents.
function errorDiagnostics(error) {
    const details = {};
    for (const key of ['status', 'code', 'errno']) {
        if (Number.isInteger(error?.[key])) details[key] = error[key];
    }
    return details;
}

module.exports = { errorDiagnostics };
