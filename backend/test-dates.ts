import { DataSource } from 'typeorm';
import { Sleep } from './src/database/entities/sleep.entity';
import { SleepStage } from './src/database/entities/sleep-stage.entity';

async function testDateFiltering() {
  const dataSource = new DataSource({
    type: 'sqlite',
    database: './data.sqlite',
    entities: [Sleep, SleepStage],
    synchronize: false,
  });

  await dataSource.initialize();
  console.log('Connected to database\n');

  const sleepRepo = dataSource.getRepository(Sleep);

  // Test 1: Get all records
  const allRecords = await sleepRepo.find({ order: { startTime: 'DESC' } });
  console.log(`Total records in DB: ${allRecords.length}`);
  console.log(`Date range: ${allRecords[allRecords.length - 1]?.startTime} to ${allRecords[0]?.startTime}\n`);

  // Test 2: 30-day filter
  const to = new Date();
  to.setHours(23, 59, 59, 999);
  const from = new Date(to);
  from.setDate(from.getDate() - 30 + 1);
  from.setHours(0, 0, 0, 0);

  const fromStr = from.toISOString();
  const toStr = to.toISOString();

  console.log('=== 30-DAY FILTER TEST ===');
  console.log(`From: ${fromStr}`);
  console.log(`To:   ${toStr}`);

  // Query using ISO string (our fix)
  const filteredRecords = await sleepRepo
    .createQueryBuilder('s')
    .where('s.startTime >= :from', { from: fromStr })
    .andWhere('s.startTime <= :to', { to: toStr })
    .orderBy('s.startTime', 'DESC')
    .getMany();

  console.log(`\nRecords returned: ${filteredRecords.length}`);

  // Check for out-of-range records
  const outOfRange = filteredRecords.filter(r => {
    const recordDate = new Date(r.startTime);
    return recordDate < from || recordDate > to;
  });

  if (outOfRange.length > 0) {
    console.log('\n!!! OUT OF RANGE RECORDS !!!');
    outOfRange.forEach(r => {
      console.log(`  ${r.startTime}`);
    });
  }

  // Count unique days
  const uniqueDays = new Set(filteredRecords.map(r => {
    const d = new Date(r.startTime);
    return d.toISOString().split('T')[0];
  }));
  console.log(`\nUnique days: ${uniqueDays.size}`);

  // Check for multiple records per day
  const dayCount: Record<string, number> = {};
  filteredRecords.forEach(r => {
    const day = new Date(r.startTime).toISOString().split('T')[0];
    dayCount[day] = (dayCount[day] || 0) + 1;
  });

  const multipleDays = Object.entries(dayCount).filter(([_, count]) => count > 1);
  if (multipleDays.length > 0) {
    console.log('\nDays with MULTIPLE sleep records:');
    multipleDays.forEach(([day, count]) => {
      console.log(`  ${day}: ${count} records`);
    });
  }

  // Show all records with times
  console.log('\n=== ALL FILTERED RECORDS ===');
  filteredRecords.forEach(r => {
    const d = new Date(r.startTime);
    console.log(`  ${d.toISOString()} - Duration: ${r.duration}min`);
  });

  // Test raw SQL to compare
  console.log('\n=== RAW SQL TEST ===');
  const rawResult = await dataSource.query(
    `SELECT * FROM sleep WHERE startTime >= ? AND startTime <= ? ORDER BY startTime DESC`,
    [fromStr, toStr]
  );
  console.log(`Raw SQL returned: ${rawResult.length} records`);

  await dataSource.destroy();
}

testDateFiltering().catch(console.error);
