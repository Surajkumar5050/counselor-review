// Every day limit the ranking uses. Change a number here and the rules follow.
// A limit includes the day itself: 7 also matches exactly 7 days.

// Rule 1: a school deadline this close is urgent.
export const deadlineSoonDays = 7;

// Rule 1: an MCAT or interview this close with no prep booked is urgent.
export const urgentPrepDays = 3;

// Rule 3: an MCAT or interview this close needs a prep session booked.
export const prepNeededDays = 14;

// Rules 1 and 3: a session held this recently still counts as prep.
export const recentPrepDays = 7;

// Rule 4: a session booked this soon means we don't warn about no contact.
export const sessionSoonDays = 7;

// Rule 4: this long without contact is too long.
export const noContactDays = 21;

// Rule 5: MCAT scores take about a month. After this long, a missing score is worth asking about.
export const mcatScoreExpectedDays = 35;
