function isValidBookingPeriod(start, end) {
    const startTime = Date.parse(start);
    const endTime = Date.parse(end);

    return Number.isFinite(startTime)
        && Number.isFinite(endTime)
        && endTime > startTime;
}

function bookingsOverlap(startA, endA, startB, endB) {
    return Date.parse(startA) < Date.parse(endB)
        && Date.parse(endA) > Date.parse(startB);
}

module.exports = {
    isValidBookingPeriod,
    bookingsOverlap
};