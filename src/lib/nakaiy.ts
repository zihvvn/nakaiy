// Start dates follow the Elysian Maldives calendar. Deriving the end from
// the next start includes October 31 in Hei, as in Nakaiy Nevi.
const periods = [
	[1, 6, 'އުތުރަހަޅަ'],
	[1, 19, 'ހުވަން'],
	[2, 1, 'ދިނަށަ'],
	[2, 14, 'ހިޔަވިހާ'],
	[2, 27, 'ފުރަބަދުރުވަ'],
	[3, 12, 'ފަސްބަދުރުވަ'],
	[3, 26, 'ރޭވަ'],
	[4, 8, 'އައްސިދަ'],
	[4, 22, 'ބުރުނު'],
	[5, 6, 'ކެތި'],
	[5, 20, 'ރޯނު'],
	[6, 3, 'މިޔަހެލި'],
	[6, 17, 'އަދަ'],
	[7, 1, 'ފުނޯސް'],
	[7, 15, 'ފުސް'],
	[7, 29, 'އަހުލިހަ'],
	[8, 11, 'މާ'],
	[8, 24, 'ފުރަ'],
	[9, 7, 'އުތުރަ'],
	[9, 21, 'އަތަ'],
	[10, 4, 'ހިތަ'],
	[10, 18, 'ހޭ'],
	[11, 1, 'ވިހާ'],
	[11, 14, 'ނޯރަ'],
	[11, 27, 'ދޮށަ'],
	[12, 10, 'މުލަ'],
	[12, 23, 'ފުރަހަޅަ'],
] as const;

const months = [
	'ޖެނުއަރީ', 'ފެބުރުއަރީ', 'މާރިޗު', 'އޭޕްރީލު', 'މެއި', 'ޖޫން',
	'ޖުލައި', 'އޯގަސްޓު', 'ސެޕްޓެމްބަރު', 'އޮކްޓޯބަރު', 'ނޮވެމްބަރު', 'ޑިސެމްބަރު',
];

const dayLength = 86_400_000;
const maldivesDate = new Intl.DateTimeFormat('en-GB', {
	timeZone: 'Indian/Maldives', year: 'numeric', month: '2-digit', day: '2-digit',
});

export function formatDate(timestamp: number, includeYear = false) {
	const date = new Date(timestamp);
	const label = `${date.getUTCDate()} ${months[date.getUTCMonth()]}`;
	return includeYear ? `${label} ${date.getUTCFullYear()}` : label;
}

function getStarts(year: number) {
	return periods.map(([month, day, name]) => {
		const monthDay = month * 100 + day;
		return {
			name,
			start: Date.UTC(year, month - 1, day),
			season: monthDay >= 408 && monthDay < 1210 ? 'hulhangu' : 'iruvai',
		} as const;
	});
}

export function getNakaiyCycle(selectedStart: number) {
	const year = new Date(selectedStart).getUTCFullYear();
	const cycleYear = selectedStart >= Date.UTC(year, 11, 10) ? year : year - 1;
	const cycleStart = Date.UTC(cycleYear, 11, 10);
	const cycleEnd = Date.UTC(cycleYear + 1, 11, 10);
	const starts = [cycleYear, cycleYear + 1].flatMap(getStarts);
	return starts.filter(({ start }) => start >= cycleStart && start < cycleEnd);
}

export function getCalendarMonths(year: number) {
	const starts = [year - 1, year, year + 1].flatMap(getStarts);

	return months.map((name, month) => {
		const start = Date.UTC(year, month, 1);
		const end = Date.UTC(year, month + 1, 1);
		const periodsInMonth = starts.slice(0, -1).flatMap((period, index) => {
			const first = Math.max(start, period.start);
			const next = Math.min(end, starts[index + 1].start);
			if (first >= next) return [];

			return [{
				...period,
				firstDay: new Date(first).getUTCDate(),
				lastDay: new Date(next - dayLength).getUTCDate(),
			}];
		});

		return {
			name,
			start,
			weekday: new Date(start).getUTCDay(),
			periods: periodsInMonth,
			days: periodsInMonth.flatMap((period) =>
				Array.from({ length: period.lastDay - period.firstDay + 1 }, (_, index) => ({
					day: period.firstDay + index,
					name: period.name,
					season: period.season,
				})),
			),
		};
	});
}

export function getNakaiy(now = new Date()) {
	const [day, month, year] = maldivesDate.format(now).split('/').map(Number);
	// Use UTC timestamps as civil day numbers after finding today's date in the Maldives.
	const today = Date.UTC(year, month - 1, day);
	const starts = [year - 1, year, year + 1].flatMap(getStarts);
	const nextIndex = starts.findIndex((period) => period.start > today);
	const current = starts[nextIndex - 1];
	const next = starts[nextIndex];
	return {
		...current,
		today,
		end: next.start - dayLength,
		next,
		monsoon: current.season === 'iruvai' ? 'އިރުވައި' : 'ހުޅަނގު',
		day: (today - current.start) / dayLength + 1,
		length: (next.start - current.start) / dayLength,
	};
}
