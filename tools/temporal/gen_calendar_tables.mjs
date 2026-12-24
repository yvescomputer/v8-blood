// Writes src/temporal/calendar_tables.blood: the years of the calendars that follow observations or official tables, as ICU4X has them.
// Run it with a Node that has Temporal: node tools/temporal/gen_calendar_tables.mjs > src/temporal/calendar_tables.blood
const epochDays = (d) => Temporal.PlainDate.from('1970-01-01').until(d.withCalendar('iso8601'), { largestUnit: 'days' }).days;
const isoDays = (y, m, d) => Date.UTC(y, m - 1, d) / 864e5;
function table(name, doc, calendar, first, last, start) {
  const v = [];
  for (let year = first; year <= last; year++) {
    const d = Temporal.PlainDate.from({ calendar, year, month: 1, day: 1 });
    let long = 0, leap = 0;
    for (let m = 1; m <= d.monthsInYear; m++) {
      const x = d.with({ month: m });
      if (x.daysInMonth === 30) long |= 1 << (m - 1);
      if (x.monthCode.endsWith('L')) leap = m;
    }
    v.push(long | leap << 13 | (epochDays(d) - start(year)) << 17);
  }
  const lines = [];
  for (let i = 0; i < v.length; i += 16) lines.push('    ' + v.slice(i, i + 16).join(', '));
  console.log(`/// ${doc}\nconst ${name}_FIRST: i64 = ${first}\nconst ${name}: [u32; ${v.length}] = [\n${lines.join(',\n')},\n]`);
}
console.log(`/// Written by tools/temporal/gen_calendar_tables.mjs. Every number is a year: the bits of the months with 30 days, the number of the leap month
/// from bit 13, and from bit 17 how many days after a day that is easy to find the year starts.
namespace v8.temporal
`);
table('CHINESE_YEARS', 'The Chinese calendar. The days count from January 1.', 'chinese', 1900, 2102, (y) => isoDays(y, 1, 1));
table('DANGI_YEARS', 'The Korean calendar. The days count from January 1.', 'dangi', 1900, 2102, (y) => isoDays(y, 1, 1));
const civil = (y) => -492148 + 354 * (y - 1) + Math.floor((3 + 11 * y) / 30);
table('UMALQURA_YEARS', 'The calendar of Umm al-Qura. The days count from the day before the year of the civil calendar starts.', 'islamic-umalqura', 1300, 1600, (y) => civil(y) - 1);
