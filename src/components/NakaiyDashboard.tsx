import { useEffect, useState } from 'react';
import {
	CalendarDays, CircleArrowLeft, CircleArrowRight, CloudRain, Clouds, Droplets, Info, Sun,
	Thermometer, ThermometerSnowflake, Windsock,
} from '@keyline-icons/react/duotone';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { formatDate, getNakaiy, getNakaiyCycle } from '@/lib/nakaiy';
import { getClimate } from '@/lib/nakaiy-climate';

const dayLength = 86_400_000;
const seasons = [
	{
		id: 'iruvai',
		label: 'އިރުވައި',
		swatch: 'bg-iruvai',
		segment: 'bg-iruvai-track hover:bg-iruvai-hover',
		active: 'bg-iruvai hover:bg-iruvai',
		grid: '[&>button:first-child]:rounded-s-xl max-md:[&>button:last-child]:rounded-e-xl',
	},
	{
		id: 'hulhangu',
		label: 'ހުޅަނގު',
		swatch: 'bg-hulhangu',
		segment: 'bg-hulhangu-track hover:bg-hulhangu-hover',
		active: 'bg-hulhangu hover:bg-hulhangu',
		grid: 'max-md:[&>button:first-child]:rounded-ss-xl max-md:[&>button:nth-child(9)]:rounded-se-xl max-md:[&>button:nth-child(10)]:rounded-es-xl max-md:[&>button:last-child]:rounded-ee-xl md:grid-cols-[repeat(18,minmax(0,1fr))] md:[&>button:last-child]:rounded-e-xl',
	},
] as const;

export default function NakaiyDashboard({ initialTime }: { initialTime: number }) {
	const [now, setNow] = useState(initialTime);
	const [selectedStart, setSelectedStart] = useState<number | null>(null);

	useEffect(() => {
		const refresh = () => setNow(Date.now());
		refresh();
		const timer = window.setInterval(refresh, 15_000);
		window.addEventListener('pageshow', refresh);
		document.addEventListener('visibilitychange', refresh);
		return () => {
			window.clearInterval(timer);
			window.removeEventListener('pageshow', refresh);
			document.removeEventListener('visibilitychange', refresh);
		};
	}, []);

	const current = getNakaiy(new Date(now));
	const selected = selectedStart === null ? current : getNakaiy(new Date(selectedStart));
	const isCurrent = selected.start === current.start;
	const isIruvai = selected.season === 'iruvai';
	const MonsoonIcon = isIruvai ? Sun : CloudRain;
	const completedDays = isCurrent ? selected.day - 1 : selected.end < current.today ? selected.length : 0;
	const crossesYear = new Date(selected.start).getUTCFullYear() !== new Date(selected.end).getUTCFullYear();
	const dateRange = `${formatDate(selected.start, crossesYear)} އިން ${formatDate(selected.end, crossesYear)} އަށް`;
	const cycle = getNakaiyCycle(selected.start);
	const next = selected.next;
	const climate = getClimate(selected.start);
	const metrics = [
		{ icon: Thermometer, label: 'ދުވާލުގެ ހޫނުމިން', value: climate.high.toFixed(1), unit: '°C' },
		{ icon: ThermometerSnowflake, label: 'ރޭގަނޑުގެ ހޫނުމިން', value: climate.low?.toFixed(1), unit: '°C' },
		{ icon: Droplets, label: 'ވާރޭ', value: climate.rain, unit: 'މިލިމީޓަރު' },
		{ icon: Windsock, label: 'ވައި', value: climate.wind, unit: 'ގަޑިއަކު މޭލު' },
		{ icon: Sun, label: 'އިރުއަލި', value: climate.sun, unit: 'ގަޑިއިރު' },
		{ icon: Clouds, label: 'ވިލާ', value: `${climate.cloud}/8` },
	];

	function selectPeriod(start: number) {
		setSelectedStart(start === current.start ? null : start);
	}

	function resetToToday() {
		setNow(Date.now());
		setSelectedStart(null);
	}

	return (
		<main className="mx-auto max-w-6xl px-4 pt-7 pb-12 leading-[1.85] text-foreground sm:px-8 sm:pt-12" dir="rtl">
			<div className="mb-4 flex items-center gap-2.5 text-base text-muted-foreground">
				<CalendarDays className="size-icon shrink-0" aria-hidden="true" />
				<time className="translate-y-0.5" dateTime={new Date(current.today).toISOString().slice(0, 10)}>{formatDate(current.today, true)}</time>
			</div>

			<div className="grid gap-4 lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]">
				<Card className="min-w-0 rounded-[1.75rem] border-0 bg-card py-0 shadow-none">
					<CardContent className="grid flex-1 items-center gap-6 p-4 md:grid-cols-[minmax(0,1fr)_auto] md:p-9">
						<div className="min-w-0" aria-live="polite" aria-atomic="true">
							<p className="text-lg text-muted-foreground">{isCurrent ? 'މިހާރުގެ ނަކަތް' : 'ނަކަތް'}</p>
							<h1 className="my-2 text-[clamp(2.5rem,6vw,4.8rem)] leading-[1.48] font-bold [overflow-wrap:anywhere]">
								{selected.name}
							</h1>
							<p className="text-muted-foreground">
								{dateRange}
							</p>
							<Badge variant="secondary" className={`mt-5 gap-2 rounded-full px-3 py-1 text-sm font-normal ${isIruvai ? 'bg-iruvai-track' : 'bg-slate-200'}`}>
								<MonsoonIcon className="shrink-0" aria-hidden="true" />
								<span className="translate-y-px">{selected.monsoon} މޫސުން</span>
							</Badge>
						</div>
						<div className="flex min-w-0 items-center justify-start gap-3 md:flex-col md:justify-center md:gap-2">
							<svg
								viewBox="0 0 160 160"
								className={`pointer-events-none size-28 shrink-0 overflow-visible min-[360px]:size-32 md:size-40 ${isIruvai ? 'text-iruvai' : 'text-hulhangu'}`}
								aria-hidden="true"
							>
								{Array.from({ length: selected.length }, (_, index) => {
									const isToday = isCurrent && index === completedDays;
									const remainingFill = isIruvai ? 'fill-iruvai-track' : 'fill-hulhangu-track';
									const beadStyle = index < completedDays ? 'fill-current' : remainingFill;

									return (
										<g key={index} transform={`rotate(${360 * index / selected.length} 80 80)`}>
											{isToday && (
												<circle
													cx="80"
													cy="9"
													r="6.5"
													strokeWidth="1.25"
													vectorEffect="non-scaling-stroke"
													className="origin-center fill-none stroke-current opacity-0 [transform-box:fill-box] motion-safe:animate-day-ripple"
												/>
											)}
											<circle cx="80" cy="9" r="6.5" className={isToday ? 'fill-none stroke-current stroke-2' : beadStyle} />
										</g>
									);
								})}
							</svg>
							<div className="grid min-w-0 text-start text-sm leading-relaxed tabular-nums md:text-center">
								{isCurrent && <span>{`ނަކަތުގެ ${selected.day} ވަނަ ދުވަސް`}</span>}
								<span className="text-muted-foreground">{`ޖުމްލަ ${selected.length} ދުވަސް`}</span>
							</div>
						</div>
					</CardContent>
				</Card>

				<Card className="min-w-0 justify-between gap-4 rounded-[1.75rem] border-0 bg-card py-0 shadow-none">
					<CardHeader className="block px-4 pt-4 md:px-7 md:pt-7">
						<p className="text-base text-muted-foreground">ދެން އޮތް ނަކަތް</p>
						<h2 className="mt-1 text-3xl leading-[1.65] font-semibold [overflow-wrap:anywhere]">{next.name}</h2>
						<p className="text-base text-muted-foreground">{formatDate(next.start, true)} އިން</p>
					</CardHeader>
					<CardContent className="px-4 pb-4 md:px-7 md:pb-7">
						<Button className="h-10 w-full justify-between rounded-[8px] text-base font-semibold" onClick={() => selectPeriod(next.start)}>
							<span className="translate-y-0.5">ދެން އޮތް ނަކަތް ބަލާ</span>
							<CircleArrowLeft aria-hidden="true" />
						</Button>
						<div className="mt-2 grid grid-cols-2 gap-2">
							<Button variant="secondary" className="h-10 min-w-0 rounded-[8px] font-semibold" onClick={() => selectPeriod(getNakaiy(new Date(selected.start - dayLength)).start)}>
								<CircleArrowRight aria-hidden="true" />
								<span className="translate-y-0.5">ކުރީގެ ނަކަތް</span>
							</Button>
							<Button variant="secondary" className="h-10 min-w-0 rounded-[8px] font-semibold" onClick={resetToToday}>
								<span className="translate-y-0.5">މިއަދު</span>
							</Button>
						</div>
					</CardContent>
				</Card>
			</div>

			<Card className="mt-4 gap-5 rounded-[1.75rem] border-0 bg-card py-4 shadow-none md:py-7">
				<CardHeader className="block px-4 md:px-7">
					<h2 className="text-xl font-semibold">އުތުރުގެ އެވަރެޖު މޫސުން</h2>
					<p className="text-sm text-muted-foreground">މި ނަކަތުގެ ފާއިތުވި މޫސުމުގެ ރެކޯޑުތައް</p>
				</CardHeader>
				<CardContent className="px-4 md:px-7">
					<dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
						{metrics.map(({ icon: Icon, label, value, unit }) => (
							<div key={label} className="flex min-w-0 flex-col gap-1 rounded-2xl bg-secondary p-3 sm:p-4">
								<Icon className="mb-1 size-icon text-muted-foreground" aria-hidden="true" />
								<dt className="text-base text-muted-foreground">{label}</dt>
								<dd className="flex flex-wrap items-baseline gap-x-1.5">
									{value === undefined ? (
										<span className="text-sm text-muted-foreground">މަޢުލޫމާތު ނެތް</span>
									) : (
										<>
											<bdi dir="ltr" className="text-xl tabular-nums">{value}{unit === '°C' ? '°C' : ''}</bdi>
											{unit && unit !== '°C' && <span className="text-xs text-muted-foreground">{unit}</span>}
										</>
									)}
								</dd>
							</div>
						))}
					</dl>
				</CardContent>
			</Card>

			<Card className="mt-4 gap-4 rounded-[1.75rem] border-0 bg-card py-4 shadow-none md:py-7">
				<CardHeader className="flex flex-wrap items-center justify-between gap-3 px-4 md:px-7">
					<h2 id="nakaiy-timeline" className="text-xl font-semibold">ނަކަތުގެ ކަލަންޑަރު</h2>
					<Button variant="secondary" className="h-10 rounded-[8px] font-semibold" onClick={resetToToday}>
						<span className="translate-y-0.5">މިއަދު</span>
					</Button>
				</CardHeader>
				<CardContent className="px-4 md:px-7">
					<nav aria-labelledby="nakaiy-timeline" className="grid gap-3 md:grid-cols-[1fr_2fr] md:gap-1.5">
						{seasons.map((season) => (
							<div key={season.id} role="group" aria-label={season.label} className="min-w-0">
								<p className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
									<span aria-hidden="true" className={`size-2 rounded-full ${season.swatch}`} />
									{season.label}
								</p>
								<div className={`grid grid-cols-9 gap-1 ${season.grid}`}>
									{cycle.filter((period) => period.season === season.id).map((period) => {
										const active = period.start === selected.start;
										const label = `${period.name}، ${formatDate(period.start, true)}`;
										return (
											<Button
												key={period.start}
												type="button"
												variant="plain"
												aria-label={label}
												aria-current={active ? 'true' : undefined}
												title={label}
												className={`h-10 min-w-0 rounded-sm p-0 transition-colors md:h-7 ${active ? season.active : season.segment}`}
												onClick={() => selectPeriod(period.start)}
											/>
										);
									})}
								</div>
							</div>
						))}
					</nav>
					<p className="mt-3 flex flex-wrap items-baseline gap-x-3 text-sm text-muted-foreground" aria-live="polite">
						<span className="font-semibold text-foreground">{selected.name}</span>
						<span>{dateRange}</span>
					</p>
				</CardContent>
			</Card>
			<p className="mt-4 flex items-start gap-2.5 px-1 text-sm leading-[1.9] text-muted-foreground">
				<Info className="mt-1 size-icon shrink-0" aria-hidden="true" />
				<span>
					މިތަނުގައި ދައްކާ މޫސުމުގެ އަދަދުތަކަކީ ފާއިތުވި ރެކޯޑުތަކުގެ އެވަރެޖުތަކެކެވެ.
					އެ އަދަދުތައް މިހާރުގެ މޫސުމާ ތަފާތުވެދާނެ, އަދި މަޢުލޫމާތުގައި ކުށް ހުރެދާނެއެވެ.
				</span>
			</p>
		</main>
	);
}
