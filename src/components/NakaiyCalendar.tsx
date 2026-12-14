import { useEffect, useMemo, useState } from 'react';
import { CircleArrowLeft, CircleArrowRight } from '@keyline-icons/react/duotone';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { formatDate, getCalendarMonths, getNakaiy } from '@/lib/nakaiy';

const weekdays = [
	'އާދީއްތަ', 'ހޯމަ', 'އަންގާރަ', 'ބުދަ', 'ބުރާސްފަތި', 'ހުކުރު', 'ހޮނިހިރު',
];

const seasons = {
	iruvai: { name: 'އިރުވައި', dot: 'bg-iruvai', bead: 'bg-iruvai-track', todayBead: 'bg-iruvai-today' },
	hulhangu: { name: 'ހުޅަނގު', dot: 'bg-hulhangu', bead: 'bg-hulhangu-track', todayBead: 'bg-hulhangu-today' },
};

export default function NakaiyCalendar({ initialTime }: { initialTime: number }) {
	const [now, setNow] = useState(initialTime);
	const [selectedYear, setSelectedYear] = useState<number | null>(null);

	useEffect(() => {
		const refresh = () => setNow(Date.now());
		refresh();
		const timer = window.setInterval(refresh, 60_000);
		window.addEventListener('pageshow', refresh);
		document.addEventListener('visibilitychange', refresh);
		return () => {
			window.clearInterval(timer);
			window.removeEventListener('pageshow', refresh);
			document.removeEventListener('visibilitychange', refresh);
		};
	}, []);

	const today = new Date(getNakaiy(new Date(now)).today);
	const currentYear = today.getUTCFullYear();
	const year = selectedYear ?? currentYear;
	const months = useMemo(() => getCalendarMonths(year), [year]);

	return (
		<main className="mx-auto max-w-6xl px-4 pt-7 pb-12 leading-[1.85] text-foreground sm:px-8 sm:pt-12" dir="rtl">
			<div className="mb-5 flex flex-wrap items-center justify-between gap-4">
				<div>
					<h1 className="text-3xl font-bold sm:text-4xl">ނަކަތުގެ ކަލަންޑަރު</h1>
					<ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
						{Object.values(seasons).map(({ name, dot }) => (
							<li key={name} className="flex items-center gap-2">
								<span className={`size-2 rounded-full ${dot}`} aria-hidden="true" />
								{name}
							</li>
						))}
					</ul>
				</div>

				<div className="flex items-center gap-2">
					<Button type="button" variant="secondary" size="icon" aria-label="ކުރީގެ އަހަރު" disabled={year <= 100} onClick={() => setSelectedYear(year - 1)}>
						<CircleArrowRight aria-hidden="true" />
					</Button>
					<output className="min-w-16 text-center text-xl font-semibold tabular-nums" aria-live="polite">{year}</output>
					<Button type="button" variant="secondary" size="icon" aria-label="ދެން އޮތް އަހަރު" disabled={year >= 9999} onClick={() => setSelectedYear(year + 1)}>
						<CircleArrowLeft aria-hidden="true" />
					</Button>
					<Button type="button" variant="secondary" onClick={() => {
						setNow(Date.now());
						setSelectedYear(null);
					}}>
						<span className="translate-y-0.5">މި އަހަރު</span>
					</Button>
				</div>
			</div>

			<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
				{months.map((month, index) => {
					const isCurrentMonth = year === currentYear && index === today.getUTCMonth();
					return (
						<Card key={month.name} className="min-w-0 gap-3 rounded-[1.75rem] border-0 bg-card py-4 shadow-none sm:row-span-3 sm:grid sm:grid-rows-subgrid md:py-5">
							<CardHeader className="block px-4 md:px-5">
								<h2 className="text-xl font-semibold">{month.name}</h2>
							</CardHeader>
							<CardContent className="@container px-4 md:px-5">
								<div className="mb-2 grid grid-cols-7 justify-items-center gap-1 text-center text-[clamp(0.625rem,4cqi,0.875rem)] whitespace-nowrap text-muted-foreground" aria-hidden="true">
									{weekdays.map((day) => <span key={day}>{day}</span>)}
								</div>
								<div className="grid grid-cols-7 justify-items-center gap-1">
									{month.days.map(({ day, season, name }) => {
										const isToday = isCurrentMonth && day === today.getUTCDate();
										const date = Date.UTC(year, index, day);
										return (
											<time
												key={day}
												dateTime={new Date(date).toISOString().slice(0, 10)}
												title={`${formatDate(date, true)}، ${name}، ${seasons[season].name}`}
												aria-current={isToday ? 'date' : undefined}
												style={day === 1 ? { gridColumnStart: month.weekday + 1 } : undefined}
												className={`flex aspect-square w-full max-w-9 items-center justify-center rounded-full text-sm leading-none tabular-nums ${isToday ? `${seasons[season].todayBead} font-semibold` : seasons[season].bead}`}
											>
												<span className="translate-y-0.5">{day}</span>
												<span className="sr-only"> {month.name}، {weekdays[(month.weekday + day - 1) % 7]}، {name}</span>
											</time>
										);
									})}
								</div>

							</CardContent>
							<CardContent className="px-4 md:px-5">
								<dl className="space-y-1 border-t border-muted pt-3 text-sm">
									{month.periods.map((period) => (
										<div key={period.start} className="flex items-baseline justify-between gap-2">
											<dt className="flex items-baseline gap-2">
												<span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${seasons[period.season].dot}`} />
												{period.name}
											</dt>
											<dd className="shrink-0 text-muted-foreground tabular-nums">
												<bdi dir="ltr">{period.firstDay === period.lastDay ? period.firstDay : `${period.firstDay}–${period.lastDay}`}</bdi>
											</dd>
										</div>
									))}
								</dl>
							</CardContent>
						</Card>
					);
				})}
			</div>
		</main>
	);
}
